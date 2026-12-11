import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Mic, Volume2, VolumeX, X } from 'lucide-react';
import { Mascot3D, type MascotMood } from './Mascot3D';
import { soundEngine } from '../utils/soundEngine';
import { preferencesStore } from '../utils/preferencesStore';
import {
  requestTutorReply,
  voicePlayer,
  type LessonTutorContext,
  type TutorMessage,
} from '../services/tutorClient';

interface LessonTutorSidebarProps {
  stepKey: string;
  lessonContext: LessonTutorContext;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

const LESSON_QUICK_CHIPS = [
  'Give me a gentle nudge',
  'Why does this work?',
  'Explain with an analogy',
];

export function LessonTutorSidebar({
  stepKey,
  lessonContext,
  isOpen,
  onOpen,
  onClose,
}: LessonTutorSidebarProps) {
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

  const inputRef = useRef<HTMLInputElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  // Reset sidebar conversation cleanly when moving to a new lesson step
  useEffect(() => {
    voicePlayer.stop();
    setMessages([]);
    setInputText('');
    setIsThinking(false);
    setChatError(null);
    setIsSpeaking(false);
    setSpeakingLevel(0);
    setSpeakingMsgId(null);
  }, [stepKey]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
    } else {
      voicePlayer.stop();
      setIsSpeaking(false);
      setSpeakingLevel(0);
      setSpeakingMsgId(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && messages.length > 0) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [isOpen, messages, isThinking]);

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
    } catch {
      setIsSpeaking(false);
      setSpeakingLevel(0);
      setSpeakingMsgId(null);
    }
  };

  const handleSend = async (rawPrompt: string) => {
    const text = rawPrompt.trim();
    if (!text || isThinking) return;

    soundEngine.playTap();
    setChatError(null);
    setInputText('');
    voicePlayer.stop();
    setIsSpeaking(false);
    setSpeakingLevel(0);
    setSpeakingMsgId(null);

    const userMsg: TutorMessage = {
      id: `lu-${Date.now()}`,
      role: 'user',
      text,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setIsThinking(true);

    try {
      const replyData = await requestTutorReply(
        nextHistory.map((m) => ({ role: m.role, text: m.text })),
        lessonContext.courseTitle,
        lessonContext
      );

      const aiMsg: TutorMessage = {
        id: `la-${Date.now()}`,
        role: 'assistant',
        text: replyData.reply,
        followUpChips: replyData.followUpChips,
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsThinking(false);

      if (voiceEnabled) {
        void speakMessage(aiMsg.id, aiMsg.text);
      }
    } catch (err: unknown) {
      setIsThinking(false);
      setChatError(
        err instanceof Error ? err.message : 'Unable to reach AI tutor right now.'
      );
    }
  };

  const handleVoiceDictation = () => {
    soundEngine.playTap();
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SidebarSpeechRec })
        .SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => SidebarSpeechRec;
        }
      ).webkitSpeechRecognition;

    if (!SpeechRec) {
      inputRef.current?.focus();
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = false;
      setIsListeningMic(true);
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        setIsListeningMic(false);
        if (transcript.trim()) {
          void handleSend(transcript);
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
        : 'happy';

  const latestAssistant = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant');

  if (!isOpen) {
    return (
      <div
        className="fixed bottom-24 right-4 sm:right-6 flex items-center gap-2.5"
        style={{ zIndex: 'var(--br-z-mobile-tutor-trigger, 56)' }}
      >
        <button
          type="button"
          onClick={() => {
            soundEngine.playFocus();
            onOpen();
          }}
          aria-label="Open AI Voice Tutor Sidebar"
          className="group flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full bg-[#1E1E1E] hover:bg-[#262626] border border-[#343434] hover:border-[#4ADE80]/50 shadow-[0_12px_32px_rgba(0,0,0,0.55)] transition-all"
        >
          <span className="pointer-events-none flex items-center justify-center">
            <Mascot3D size={42} mood="idle" interactive={false} />
          </span>
          <span className="text-xs font-bold text-[#F5F5F5] group-hover:text-white whitespace-nowrap">
            Ask Koji
          </span>
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Mobile dim backdrop */}
      <div
        className="fixed inset-0 bg-black/55 lg:hidden"
        style={{ zIndex: 44 }}
        onClick={() => {
          soundEngine.playTap();
          onClose();
        }}
        aria-hidden="true"
      />

      {/* Brilliant In-Lesson Voice Tutor Sidebar (Right dock on desktop, bottom sheet on mobile) */}
      <aside
        aria-label="Lesson AI Voice Tutor"
        className="fixed bottom-0 right-0 left-0 lg:left-auto lg:top-16 lg:w-[376px] h-[72vh] lg:h-[calc(100vh-64px)] bg-[#141414] border-t lg:border-t-0 lg:border-l border-[#2B2B2B] rounded-t-3xl lg:rounded-none flex flex-col shadow-[0_-16px_50px_rgba(0,0,0,0.6)] lg:shadow-[-14px_0_40px_rgba(0,0,0,0.45)]"
        style={{ zIndex: 'var(--br-z-tutor-sidebar, 45)' }}
      >
        {/* Top Sidebar Header with Interactive 3D Mascot & Voice Toggle */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#262626] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Mascot3D
              size={48}
              mood={mascotMood}
              speakingLevel={speakingLevel}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white truncate">
                  Koji Tutor
                </h2>
                {isSpeaking && (
                  <span className="text-[10px] font-semibold text-[#6EE7B7]">
                    Speaking
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#9A9A9A] truncate">
                {lessonContext.stepTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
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
              }}
              aria-label={voiceEnabled ? 'Mute tutor voice' : 'Enable tutor voice'}
              aria-pressed={voiceEnabled}
              title={voiceEnabled ? 'Natural Voice: ON' : 'Natural Voice: OFF'}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                voiceEnabled
                  ? 'bg-[#1E1E1E] border-[#3F3F46] text-white'
                  : 'bg-[#141414] border-[#262626] text-[#737373]'
              }`}
            >
              {voiceEnabled ? (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onClose();
              }}
              aria-label="Close AI Tutor Sidebar"
              className="w-8 h-8 rounded-full bg-[#1E1E1E] border border-[#2F2F2F] text-[#A1A1AA] hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Socratic Conversation Thread */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
          {/* Opening Quip Bubble in Brilliant's exact #172326e0 surface */}
          <div className="b-quip px-4 py-3 text-xs sm:text-sm text-[#E2E8F0] leading-relaxed">
            <p>
              Stuck on <span className="font-semibold text-white">{lessonContext.stepTitle}</span>? Ask me anything and I’ll guide you step by step with voice — without spoiling the answer.
            </p>
            <button
              type="button"
              onClick={() =>
                void speakMessage(
                  'intro-quip',
                  `Working on ${lessonContext.stepTitle}? Ask me anything and I will guide you step by step without spoiling the answer.`
                )
              }
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5EEAD4] hover:text-white transition-colors"
            >
              {isSpeaking && speakingMsgId === 'intro-quip' ? (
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
          </div>

          {messages.length === 0 && (
            <div className="flex flex-col items-start gap-2 pt-1">
              {LESSON_QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void handleSend(chip)}
                  className="px-3.5 py-2 rounded-2xl bg-[#1E1E1E] hover:bg-[#2A2A2A] border border-[#343434] text-xs font-medium text-[#F5F5F5] transition-colors text-left"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const thisSpeaking = isSpeaking && speakingMsgId === msg.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'rounded-2xl bg-[#1E1E1E] border border-[#363636] text-white'
                      : 'b-quip text-[#F1F5F9]'
                  }`}
                >
                  <p>{msg.text}</p>
                  {!isUser && (
                    <button
                      type="button"
                      onClick={() => void speakMessage(msg.id, msg.text)}
                      className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5EEAD4] hover:text-white transition-colors"
                    >
                      {thisSpeaking ? (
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
                  )}
                </div>
              </div>
            );
          })}

          {isThinking && (
            <div className="b-quip inline-block px-3.5 py-2.5 text-xs text-[#99F6E4]">
              Koji is thinking...
            </div>
          )}

          {chatError && (
            <div className="rounded-2xl bg-[#2C0B0E] border border-[#EF4444] px-3.5 py-2.5 text-xs text-[#FECACA]">
              {chatError}
            </div>
          )}

          {!isThinking &&
            latestAssistant?.followUpChips &&
            latestAssistant.followUpChips.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {latestAssistant.followUpChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => void handleSend(chip)}
                    className="px-3 py-1.5 rounded-2xl bg-[#1E1E1E] hover:bg-[#2A2A2A] border border-[#343434] text-[11px] font-medium text-white transition-colors text-left"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

          <div ref={endRef} />
        </div>

        {/* Sticky Sidebar Footer Chat Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend(inputText);
          }}
          className="p-3 border-t border-[#262626] bg-[#141414] shrink-0"
        >
          <div className="flex items-center gap-2 rounded-full bg-[#1E1E1E] border border-[#363636] focus-within:border-[#5EEAD4]/60 pl-4 pr-2 py-1.5 transition-colors">
            <label htmlFor="lesson-tutor-input" className="sr-only">
              Ask Koji Tutor about this step
            </label>
            <input
              ref={inputRef}
              id="lesson-tutor-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask about this puzzle..."
              className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-[#8E8E8E] focus:outline-none min-h-[32px]"
            />

            {inputText.trim().length > 0 ? (
              <button
                type="submit"
                disabled={isThinking}
                aria-label="Send tutor question"
                className="w-8 h-8 rounded-full bg-[#38A3A5] hover:bg-[#49BCBE] text-[#042F2E] flex items-center justify-center transition-colors shrink-0 disabled:opacity-50"
              >
                <ArrowUp className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleVoiceDictation}
                aria-label={isListeningMic ? 'Listening...' : 'Speak a question'}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                  isListeningMic
                    ? 'bg-[#22C55E] text-[#052E16]'
                    : 'text-[#A1A1AA] hover:text-white hover:bg-white/10'
                }`}
              >
                <Mic className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </form>
      </aside>
    </>
  );
}

interface SidebarSpeechRec {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}
