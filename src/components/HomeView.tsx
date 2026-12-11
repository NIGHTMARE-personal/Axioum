import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Mic,
  Play,
  Plus,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { COURSES, DAILY_CHALLENGES, findLessonById } from '../data/curriculum';
import { useLearner } from '../context/LearnerContext';
import { computeCourseCompletion } from '../utils/progressEngine';
import { LessonTileIllustration } from './TopicIcons';
import { Mascot3D, type MascotMood } from './Mascot3D';
import { soundEngine } from '../utils/soundEngine';
import { preferencesStore } from '../utils/preferencesStore';
import {
  requestTutorReply,
  voicePlayer,
  type TutorMessage,
} from '../services/tutorClient';

interface HomeViewProps {
  onLaunchLesson: (courseId: string, lessonId: string) => void;
  onOpenCourse: (courseId: string) => void;
  onOpenDailyChallenge: (challengeId?: string) => void;
  onOpenCourses: () => void;
}

const STARTER_CHIPS = [
  'Homework help',
  'Study for a test',
  'Learn something new',
];

const SUBJECT_VISUALS: Record<
  string,
  { accent: string; glow: string; dot: string }
> = {
  Math: {
    accent: '#7C9CFF',
    glow: 'radial-gradient(60% 42% at 50% 100%, rgba(96, 133, 255, 0.24) 0%, rgba(15, 15, 15, 0) 100%)',
    dot: '#3B66FF',
  },
  'Data & Science': {
    accent: '#FB923C',
    glow: 'radial-gradient(60% 42% at 50% 100%, rgba(234, 138, 46, 0.24) 0%, rgba(15, 15, 15, 0) 100%)',
    dot: '#F97316',
  },
  Logic: {
    accent: '#FACC15',
    glow: 'radial-gradient(60% 42% at 50% 100%, rgba(202, 165, 48, 0.23) 0%, rgba(15, 15, 15, 0) 100%)',
    dot: '#EAB308',
  },
  'Computer Science': {
    accent: '#C084FC',
    glow: 'radial-gradient(60% 42% at 50% 100%, rgba(168, 85, 247, 0.22) 0%, rgba(15, 15, 15, 0) 100%)',
    dot: '#A855F7',
  },
};

export function HomeView({
  onLaunchLesson,
  onOpenCourse,
  onOpenDailyChallenge,
}: HomeViewProps) {
  const { state, setActiveCourse } = useLearner();

  // Floating chapter cards linked to curriculum topics
  const chapterCards = useMemo(
    () =>
      COURSES.map((course) => {
        const comp = computeCourseCompletion(course, state.lessonProgress);
        const nextLesson =
          course.lessons.find((l) => l.id === comp.nextLessonId) ??
          course.lessons[0];
        return {
          course,
          comp,
          nextLesson,
          visual: SUBJECT_VISUALS[course.subject] ?? SUBJECT_VISUALS.Math,
        };
      }),
    [state.lessonProgress]
  );

  const initialIdx = Math.max(
    0,
    chapterCards.findIndex((c) => c.course.id === state.profile.activeCourseId)
  );
  const [cardIndex, setCardIndex] = useState(initialIdx);
  const [slideDir, setSlideDir] = useState(1);
  const [carouselHovered, setCarouselHovered] = useState(false);

  // Focus / AI Tutor Chat state (matches Brilliant Home Screenshots 4 & 5)
  const [isChatMode, setIsChatMode] = useState(false);
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(
    () => preferencesStore.getPreferences().tutorVoiceAutoRead
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingLevel, setSpeakingLevel] = useState(0);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [isListeningMic, setIsListeningMic] = useState(false);

  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const chatScrollEndRef = useRef<HTMLDivElement | null>(null);

  const activeCard = chapterCards[cardIndex % chapterCards.length];
  const prevCard =
    chapterCards[(cardIndex - 1 + chapterCards.length) % chapterCards.length];
  const nextCard = chapterCards[(cardIndex + 1) % chapterCards.length];

  // Stop any playing voice audio on unmount
  useEffect(() => {
    return () => {
      voicePlayer.stop();
    };
  }, []);

  // Scroll latest message into view smoothly
  useEffect(() => {
    if (isChatMode && messages.length > 0) {
      chatScrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [isChatMode, messages, isThinking]);

  const handleSlide = (delta: number) => {
    soundEngine.playSlide();
    setSlideDir(delta >= 0 ? 1 : -1);
    setCardIndex(
      (prev) => (prev + delta + chapterCards.length) % chapterCards.length
    );
  };

  const enterChatFocus = () => {
    if (!isChatMode) {
      soundEngine.playFocus();
      setIsChatMode(true);
    }
    window.setTimeout(() => {
      chatInputRef.current?.focus();
    }, 60);
  };

  const exitChatFocus = () => {
    soundEngine.playTap();
    voicePlayer.stop();
    setIsSpeaking(false);
    setSpeakingLevel(0);
    setSpeakingMsgId(null);
    setIsChatMode(false);
    setChatError(null);
  };

  const speakMessage = async (msgId: string, text: string) => {
    if (speakingMsgId === msgId && isSpeaking) {
      voicePlayer.stop();
      setIsSpeaking(false);
      setSpeakingLevel(0);
      setSpeakingMsgId(null);
      return;
    }

    setSpeakingMsgId(msgId);
    setIsSpeaking(true);
    try {
      const voiceName = preferencesStore.getPreferences().tutorVoiceName;
      await voicePlayer.speak(
        text,
        (level, active) => {
          setSpeakingLevel(level);
          setIsSpeaking(active);
          if (!active) {
            setSpeakingMsgId(null);
          }
        },
        voiceName
      );
    } catch (err) {
      setIsSpeaking(false);
      setSpeakingLevel(0);
      setSpeakingMsgId(null);
      console.warn('TTS playback unavailable:', err);
    }
  };

  const toggleVoiceAutoRead = () => {
    soundEngine.playTap();
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next) {
        voicePlayer.stop();
        setIsSpeaking(false);
        setSpeakingLevel(0);
        setSpeakingMsgId(null);
      }
      return next;
    });
  };

  const handleSendMessage = async (rawPrompt: string) => {
    const text = rawPrompt.trim();
    if (!text || isThinking) return;

    if (!isChatMode) {
      setIsChatMode(true);
    }
    soundEngine.playTap();
    setChatError(null);
    setInputText('');
    voicePlayer.stop();
    setIsSpeaking(false);
    setSpeakingLevel(0);
    setSpeakingMsgId(null);

    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setIsThinking(true);

    try {
      const replyData = await requestTutorReply(
        nextHistory.map((m) => ({ role: m.role, text: m.text })),
        activeCard.course.title
      );

      const aiMsg: TutorMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: replyData.reply,
        followUpChips: replyData.followUpChips,
        recommendedLessonId: replyData.recommendedLessonId || undefined,
        recommendedCourseId: replyData.recommendedCourseId || undefined,
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsThinking(false);

      if (voiceEnabled) {
        void speakMessage(aiMsg.id, aiMsg.text);
      }
    } catch (err: unknown) {
      setIsThinking(false);
      const errMsg =
        err instanceof Error ? err.message : 'Unable to reach AI tutor.';
      setChatError(errMsg);
    }
  };

  const handleVoiceDictation = () => {
    soundEngine.playTap();
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;

    if (!SpeechRec) {
      enterChatFocus();
      return;
    }

    if (!isChatMode) {
      setIsChatMode(true);
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = false;
      setIsListeningMic(true);
      rec.onresult = (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        setIsListeningMic(false);
        if (transcript.trim()) {
          void handleSendMessage(transcript);
        }
      };
      rec.onerror = () => setIsListeningMic(false);
      rec.onend = () => setIsListeningMic(false);
      rec.start();
    } catch {
      setIsListeningMic(false);
    }
  };

  const mascotMood: MascotMood = isSpeaking
    ? 'speaking'
    : isThinking
      ? 'thinking'
      : isListeningMic
        ? 'listening'
        : isChatMode
          ? 'happy'
          : 'idle';

  const latestAssistantMsg = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant');

  const ambientGlow = isChatMode
    ? 'radial-gradient(60% 38% at 50% 100%, rgba(168, 146, 86, 0.22) 0%, rgba(15, 15, 15, 0) 100%)'
    : activeCard.visual.glow;

  return (
    <main
      className="relative min-h-[calc(100vh-56px)] flex flex-col justify-between overflow-hidden px-4 sm:px-6 pt-7 pb-7 transition-all duration-500"
      style={{ backgroundImage: ambientGlow }}
    >
      {/* Top-right floating Focus Mode controls (Close X + Voice Read-Aloud Toggle, matches Screenshots 4 & 5) */}
      {isChatMode && (
        <div className="max-w-[580px] w-full mx-auto flex justify-end gap-2 mb-2 relative z-20">
          <div className="flex flex-col gap-2 fixed right-4 sm:right-[max(1.5rem,calc(50%-340px))] top-[76px] z-30">
            <button
              type="button"
              onClick={exitChatFocus}
              aria-label="Close AI chat and return to topics"
              className="w-9 h-9 rounded-full bg-[#1C1C1C] border border-[#363636] text-[#D4D4D8] hover:text-white hover:border-[#525252] flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={toggleVoiceAutoRead}
              aria-label={voiceEnabled ? 'Mute tutor voice' : 'Enable tutor voice'}
              aria-pressed={voiceEnabled}
              title={voiceEnabled ? 'Natural Voice: ON' : 'Natural Voice: OFF'}
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
                voiceEnabled
                  ? 'bg-[#1C1C1C] border-[#4A4A4A] text-white'
                  : 'bg-[#141414] border-[#2A2A2A] text-[#737373]'
              }`}
            >
              {voiceEnabled ? (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* MAIN CENTER CONTENT */}
      <div className="flex-1 flex flex-col justify-center w-full max-w-[960px] mx-auto relative z-10">
        {!isChatMode ? (
          /* STATE A: BRILLIANT DEFAULT HOME — "What should we do today?" + Hover Floating Chapter Carousel */
          <div className="w-full flex flex-col items-center">
            <div className="w-full max-w-[540px] mb-5">
              <h1 className="text-[24px] sm:text-[26px] font-bold text-white tracking-tight">
                What should we do today?
              </h1>
            </div>

            {/* Floating Chapter Card Carousel with Hover Left/Right Arrows */}
            <div
              className="relative w-full flex items-center justify-center"
              onMouseEnter={() => setCarouselHovered(true)}
              onMouseLeave={() => setCarouselHovered(false)}
            >
              {/* Left Dimmed Ghost Card (Desktop) */}
              <button
                type="button"
                aria-label={`Previous chapter: ${prevCard.course.title}`}
                onClick={() => handleSlide(-1)}
                className="hidden lg:flex flex-col items-center justify-center w-[220px] h-[258px] rounded-[22px] bg-[#161616]/80 border border-[#242424] opacity-35 hover:opacity-55 transition-opacity mr-4 shrink-0 overflow-hidden px-4 select-none"
              >
                <LessonTileIllustration
                  lessonId={prevCard.nextLesson.id}
                  className="w-12 h-12 opacity-60"
                />
                <span className="text-xs font-semibold text-[#8A8A8A] mt-3 truncate max-w-full">
                  {prevCard.course.title}
                </span>
              </button>

              {/* Left Circular Hover Arrow (appears smoothly on hover over card carousel, matches Screenshot 2) */}
              <button
                type="button"
                aria-label="Previous chapter card"
                onClick={() => handleSlide(-1)}
                className={`absolute left-1 sm:left-[calc(50%-320px)] z-20 w-10 h-10 rounded-full bg-[#1C1C1C]/95 border border-[#3A3A3A] text-white hover:bg-[#2A2A2A] hover:border-[#666666] flex items-center justify-center transition-all duration-200 ${
                  carouselHovered
                    ? 'opacity-100 scale-100'
                    : 'opacity-70 sm:opacity-0 sm:pointer-events-none sm:scale-95'
                }`}
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              {/* CENTER ACTIVE FLOATING CHAPTER CARD */}
              <div className="w-full max-w-[540px] relative">
                <AnimatePresence mode="wait" initial={false} custom={slideDir}>
                  <motion.article
                    key={activeCard.course.id}
                    custom={slideDir}
                    initial={{ opacity: 0, x: slideDir * 28, scale: 0.985 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -slideDir * 24, scale: 0.985 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full rounded-[22px] bg-[#242424]/92 border border-[#3A3A3A] px-6 sm:px-8 py-6 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
                  >
                    <div className="flex items-center justify-between text-xs text-[#B5B5B5]">
                      <span>
                        {activeCard.comp.completedCount > 0
                          ? `You’ve completed ${activeCard.comp.completedCount} of ${activeCard.comp.totalCount} concepts`
                          : 'Recommended for today'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playTap();
                          setActiveCourse(activeCard.course.id);
                          onOpenCourse(activeCard.course.id);
                        }}
                        className="font-semibold text-[11px] text-[#9A9A9A] hover:text-white transition-colors"
                      >
                        View path →
                      </button>
                    </div>

                    <div className="flex flex-col items-center text-center pt-5 pb-2">
                      <LessonTileIllustration
                        lessonId={activeCard.nextLesson.id}
                        className="w-16 h-16 drop-shadow-[0_10px_20px_rgba(0,0,0,0.4)]"
                      />

                      <h2 className="text-xl sm:text-[22px] font-bold text-white mt-4 tracking-tight">
                        {activeCard.course.title}
                      </h2>

                      <div
                        className="text-[11px] font-extrabold uppercase tracking-wider mt-1"
                        style={{ color: activeCard.visual.accent }}
                      >
                        UNIT {activeCard.nextLesson.index}
                      </div>

                      <p className="text-xs text-[#B5B5B5] mt-1">
                        Next up: {activeCard.nextLesson.title}
                      </p>

                      {/* Iconic Lavender-to-Gold Gradient Pill CTA Button */}
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => {
                          soundEngine.playTap();
                          setActiveCourse(activeCard.course.id);
                          onLaunchLesson(
                            activeCard.course.id,
                            activeCard.nextLesson.id
                          );
                        }}
                        className="mt-6 w-full py-3.5 px-6 rounded-full text-sm font-bold text-[#111111] transition-[filter] duration-150 hover:brightness-105 shadow-[0_6px_22px_rgba(167,139,250,0.22)]"
                        style={{
                          background:
                            'linear-gradient(92deg, #7C9CFF 0%, #B794F6 44%, #F4C27A 78%, #FFE066 100%)',
                        }}
                      >
                        {activeCard.comp.completedCount > 0
                          ? 'Continue concept'
                          : 'Start interactive concept'}
                      </motion.button>
                    </div>
                  </motion.article>
                </AnimatePresence>
              </div>

              {/* Right Circular Hover Arrow */}
              <button
                type="button"
                aria-label="Next chapter card"
                onClick={() => handleSlide(1)}
                className={`absolute right-1 sm:right-[calc(50%-320px)] z-20 w-10 h-10 rounded-full bg-[#1C1C1C]/95 border border-[#3A3A3A] text-white hover:bg-[#2A2A2A] hover:border-[#666666] flex items-center justify-center transition-all duration-200 ${
                  carouselHovered
                    ? 'opacity-100 scale-100'
                    : 'opacity-70 sm:opacity-0 sm:pointer-events-none sm:scale-95'
                }`}
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>

              {/* Right Dimmed Ghost Card (Desktop) */}
              <button
                type="button"
                aria-label={`Next chapter: ${nextCard.course.title}`}
                onClick={() => handleSlide(1)}
                className="hidden lg:flex flex-col items-center justify-center w-[220px] h-[258px] rounded-[22px] bg-[#161616]/80 border border-[#242424] opacity-35 hover:opacity-55 transition-opacity ml-4 shrink-0 overflow-hidden px-4 select-none"
              >
                <LessonTileIllustration
                  lessonId={nextCard.nextLesson.id}
                  className="w-12 h-12 opacity-60"
                />
                <span className="text-xs font-semibold text-[#8A8A8A] mt-3 truncate max-w-full">
                  {nextCard.course.title}
                </span>
              </button>
            </div>

            {/* Carousel Pagination Dots */}
            <div
              className="flex items-center justify-center gap-2 mt-4"
              role="tablist"
              aria-label="Featured chapter cards"
            >
              {chapterCards.map((item, idx) => {
                const isActive = idx === cardIndex;
                return (
                  <button
                    key={item.course.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={item.course.title}
                    onClick={() => {
                      soundEngine.playSlide();
                      setSlideDir(idx >= cardIndex ? 1 : -1);
                      setCardIndex(idx);
                    }}
                    className="w-2 h-2 rounded-full transition-all"
                    style={{
                      backgroundColor: isActive ? item.visual.dot : '#484848',
                      transform: isActive ? 'scale(1.25)' : 'scale(1)',
                    }}
                  />
                );
              })}
            </div>

            {/* 3 Stacked Quick Action Chips (left-aligned to 540px column, matching Screenshots 1-3) */}
            <div className="w-full max-w-[540px] flex flex-col items-start gap-2.5 mt-7">
              {STARTER_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void handleSendMessage(chip)}
                  className="px-4 py-2.5 rounded-2xl bg-[#2B2B2B]/90 hover:bg-[#363636] border border-[#3E3E3E] text-sm font-medium text-[#F0F0F0] transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* STATE B & C: FOCUSED AI TUTOR WORKSPACE (matches Screenshots 4 & 5) */
          <div className="w-full max-w-[540px] mx-auto flex flex-col justify-end min-h-[54vh] pb-4">
            {messages.length === 0 ? (
              <div className="space-y-4 my-auto py-8">
                <h1 className="text-2xl sm:text-[26px] font-bold text-white tracking-tight">
                  What’s on your mind?
                </h1>
                <div className="flex flex-col items-start gap-2.5">
                  {STARTER_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => void handleSendMessage(chip)}
                      className="px-4 py-2.5 rounded-2xl bg-[#2B2B2B] hover:bg-[#383838] border border-[#3E3E3E] text-sm font-medium text-[#F5F5F5] transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4 max-h-[56vh] overflow-y-auto pr-1 pb-2">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const recBundle = msg.recommendedLessonId
                    ? findLessonById(msg.recommendedLessonId)
                    : undefined;
                  const thisMsgSpeaking = isSpeaking && speakingMsgId === msg.id;

                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className={`flex flex-col ${
                        isUser ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[88%] px-4 py-3 text-sm leading-relaxed ${
                          isUser
                            ? 'rounded-2xl bg-[#1E1E1E] border border-[#363636] text-white'
                            : 'b-quip text-[#F1F5F9]'
                        }`}
                      >
                        <p>{msg.text}</p>

                        {!isUser && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void speakMessage(msg.id, msg.text)}
                              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5EEAD4] hover:text-white transition-colors"
                            >
                              {thisMsgSpeaking ? (
                                <>
                                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                                  Stop voice
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  Listen
                                </>
                              )}
                            </button>

                            {recBundle && (
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playTap();
                                  voicePlayer.stop();
                                  setActiveCourse(recBundle.course.id);
                                  onLaunchLesson(
                                    recBundle.course.id,
                                    recBundle.lesson.id
                                  );
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#22C55E] text-[#052E16] text-[11px] font-bold hover:brightness-105 transition-all"
                              >
                                <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                                Practice: {recBundle.lesson.title}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}

                {isThinking && (
                  <div className="flex items-start">
                    <div className="b-quip px-4 py-3 text-xs font-medium text-[#99F6E4]">
                      Axiom Tutor is thinking...
                    </div>
                  </div>
                )}

                {chatError && (
                  <div className="rounded-2xl bg-[#2C0B0E] border border-[#EF4444] px-4 py-3 text-xs text-[#FECACA]">
                    {chatError}
                  </div>
                )}

                {/* Dynamic Follow-Up Topic Chips (matches Screenshot 5!) */}
                {!isThinking &&
                  latestAssistantMsg?.followUpChips &&
                  latestAssistantMsg.followUpChips.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {latestAssistantMsg.followUpChips.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => void handleSendMessage(chip)}
                          className="px-4 py-2.5 rounded-2xl bg-[#2A2A2A] hover:bg-[#383838] border border-[#3E3E3E] text-xs font-medium text-white transition-colors text-left"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  )}

                <div ref={chatScrollEndRef} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* BOTTOM AI CHAT BAR WITH INTERACTIVE 3D MASCOT */}
      <div className="w-full max-w-[540px] mx-auto pt-4 relative z-20">
        {/* In Focused Chat Mode (Screenshots 4 & 5), the 3D Mascot perches right on top of the left side of the chat bar */}
        {isChatMode && (
          <div className="flex items-end justify-between pl-2 -mb-3 relative z-20 pointer-events-none">
            <div className="pointer-events-auto">
              <Mascot3D
                mood={mascotMood}
                speakingLevel={speakingLevel}
                size={68}
              />
            </div>
            {isSpeaking && (
              <span className="mb-4 mr-2 text-[11px] font-semibold text-[#86EFAC]">
                Speaking...
              </span>
            )}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSendMessage(inputText);
          }}
          className={`flex items-center gap-2.5 rounded-full border transition-all duration-200 ${
            isChatMode
              ? 'bg-[#2C281F]/90 border-white/20 px-4 py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
              : 'bg-white/[0.08] border-white/[0.14] hover:border-white/25 pl-1.5 pr-3.5 py-1.5'
          }`}
        >
          {/* In Default Home Mode (Screenshots 1-3), the 3D Mascot sits nestled on the left edge of the pill */}
          {!isChatMode && (
            <Mascot3D
              mood={mascotMood}
              speakingLevel={speakingLevel}
              size={48}
              onPoke={enterChatFocus}
            />
          )}

          <label htmlFor="home-ai-chat-input" className="sr-only">
            Ask Axiom AI anything
          </label>
          <input
            ref={chatInputRef}
            id="home-ai-chat-input"
            type="text"
            value={inputText}
            onFocus={enterChatFocus}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isChatMode ? 'Reply here...' : 'Ask me something else...'}
            className="flex-1 bg-transparent text-sm text-white placeholder:text-[#A1A1AA] focus:outline-none min-h-[34px]"
          />

          {inputText.trim().length > 0 && isChatMode && (
            <button
              type="button"
              onClick={() => setInputText('')}
              aria-label="Clear input"
              className="w-7 h-7 rounded-full border border-white/20 text-[#A1A1AA] hover:text-white flex items-center justify-center shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onOpenDailyChallenge(DAILY_CHALLENGES[0].id);
            }}
            aria-label="Open Today's Daily Puzzle"
            title="Jump to Today's Daily Puzzle"
            className="w-8 h-8 rounded-full text-[#B5B5B5] hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>

          {inputText.trim().length > 0 ? (
            <button
              type="submit"
              disabled={isThinking}
              aria-label="Send message"
              className="w-9 h-9 rounded-full bg-[#38A3A5] hover:bg-[#49BCBE] text-[#042F2E] flex items-center justify-center transition-colors shrink-0 disabled:opacity-50"
            >
              <ArrowUp className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleVoiceDictation}
              aria-label={isListeningMic ? 'Listening...' : 'Speak a question'}
              title="Speak a question"
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                isListeningMic
                  ? 'bg-[#22C55E] text-[#052E16]'
                  : 'text-[#B5B5B5] hover:text-white hover:bg-white/10'
              }`}
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </form>
      </div>
    </main>
  );
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}
