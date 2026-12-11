import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, BookOpen, PenTool, Volume2, VolumeX, X, Zap } from 'lucide-react';
import type { CourseDefinition, LessonDefinition } from '../types/learning';
import { InteractiveStage } from './labs/InteractiveStage';
import { useLearner } from '../context/LearnerContext';
import { soundEngine } from '../utils/soundEngine';
import { voicePlayer } from '../services/tutorClient';
import { Mascot3D } from './Mascot3D';
import { LessonTutorSidebar } from './LessonTutorSidebar';
import { LessonScratchpad } from './LessonScratchpad';
import { getGlossaryForCourse } from '../data/glossary';
import { preferencesStore } from '../utils/preferencesStore';

interface LessonPlayerProps {
  course: CourseDefinition;
  lesson: LessonDefinition;
  onExit: () => void;
  onLaunchLesson: (courseId: string, lessonId: string) => void;
}

export function LessonPlayer({
  course,
  lesson,
  onExit,
  onLaunchLesson,
}: LessonPlayerProps) {
  const { recordLessonCompletion } = useLearner();
  const [stepIndex, setStepIndex] = useState(0);
  const [stepAttempts, setStepAttempts] = useState<number[]>([]);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [completionSummary, setCompletionSummary] = useState<{
    xpAwarded: number;
    accuracy: number;
    newStreak: number;
  } | null>(null);
  const [isSpeakingPrompt, setIsSpeakingPrompt] = useState(false);
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);

  const glossaryTerms = useMemo(
    () => getGlossaryForCourse(course.id),
    [course.id]
  );

  useEffect(() => {
    voicePlayer.stop();
    setIsSpeakingPrompt(false);
    setIsGlossaryOpen(false);
    return () => {
      voicePlayer.stop();
    };
  }, [lesson.id, stepIndex]);

  const currentStep = lesson.steps[stepIndex];
  const totalSteps = lesson.steps.length;
  const isLastStep = stepIndex === totalSteps - 1;
  const progressPercent = Math.round(
    ((stepIndex + (solvedCurrent ? 1 : 0.25)) / totalSteps) * 100
  );

  const nextLesson = course.lessons.find((l) => l.index === lesson.index + 1);

  const handleStepSolved = (attempts: number) => {
    setSolvedCurrent(true);
    setStepAttempts((prev) => {
      const copy = [...prev];
      copy[stepIndex] = attempts;
      return copy;
    });
  };

  const handleAdvance = async () => {
    voicePlayer.stop();
    setIsSpeakingPrompt(false);

    if (!isLastStep) {
      soundEngine.playTap();
      setStepIndex((prev) => prev + 1);
      setSolvedCurrent(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const totalAttemptCount = stepAttempts.reduce(
      (sum, a) => sum + Math.max(1, a || 1),
      0
    );
    const perfectAttempts = totalSteps;
    const rawAccuracy = Math.round(
      (perfectAttempts / Math.max(1, totalAttemptCount)) * 100
    );
    const accuracy = Math.max(50, Math.min(100, rawAccuracy));

    const { xpAwarded, newStreak } = await recordLessonCompletion(
      lesson,
      course.subject,
      accuracy
    );

    soundEngine.playComplete();
    setCompletionSummary({ xpAwarded, accuracy, newStreak });
  };

  const handleTogglePromptVoice = () => {
    if (isSpeakingPrompt) {
      voicePlayer.stop();
      setIsSpeakingPrompt(false);
      return;
    }
    soundEngine.playTap();
    setIsSpeakingPrompt(true);
    const voiceName = preferencesStore.getPreferences().tutorVoiceName;
    void voicePlayer
      .speak(
        `${currentStep.title}. ${currentStep.prompt}`,
        (_lvl, speaking) => {
          setIsSpeakingPrompt(speaking);
        },
        voiceName
      )
      .catch(() => {
        setIsSpeakingPrompt(false);
      });
  };

  if (completionSummary) {
    return (
      <main className="min-h-screen bg-[#0F0F0F] flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-lg w-full text-center space-y-7"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24, delay: 0.06 }}
            className="w-28 h-28 mx-auto rounded-full bg-[#19281A] border border-[#2C472E] flex items-center justify-center shadow-[0_0_50px_rgba(125,222,74,0.2)]"
          >
            <Mascot3D size={96} mood="happy" />
          </motion.div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#60A5FA]">
              {course.title} · Lesson {lesson.index}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">
              Concept Mastered!
            </h1>
            <p className="text-sm text-[#A1A1AA] max-w-md mx-auto">
              You completed <span className="font-bold text-white">{lesson.title}</span> and saved your progress.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3.5">
            <div className="b-card p-4">
              <div className="text-xs text-[#8E8E8E]">XP Earned</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#4ADE80] mt-1">
                +{completionSummary.xpAwarded}
              </div>
            </div>
            <div className="b-card p-4">
              <div className="text-xs text-[#8E8E8E]">Accuracy</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#60A5FA] mt-1">
                {completionSummary.accuracy}%
              </div>
            </div>
            <div className="b-card p-4">
              <div className="text-xs text-[#8E8E8E]">Streak</div>
              <div className="inline-flex items-center justify-center gap-1 text-2xl font-bold font-mono tabular-nums text-[#FACC15] mt-1">
                <Zap className="w-5 h-5 fill-[#FACC15]" aria-hidden="true" />
                {completionSummary.newStreak}d
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={onExit}
              className="b-btn b-btn-outline w-full sm:w-auto px-6 py-3 text-sm min-h-[48px] whitespace-nowrap"
            >
              Back to Topics
            </button>
            {nextLesson && (
              <button
                type="button"
                onClick={() => {
                  setStepIndex(0);
                  setStepAttempts([]);
                  setSolvedCurrent(false);
                  setCompletionSummary(null);
                  onLaunchLesson(course.id, nextLesson.id);
                }}
                className="b-btn b-btn-green w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 text-sm min-h-[48px] whitespace-nowrap"
              >
                Next: {nextLesson.title}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0F0F0F] flex flex-col">
      {/* Dark Focus Top Progress Bar */}
      <header className="sticky top-0 z-30 bg-[#141414]/95 backdrop-blur-sm border-b border-[#262626]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              voicePlayer.stop();
              onExit();
            }}
            aria-label="Exit Lesson"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#9A9A9A] hover:text-white hover:bg-[#222222] transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          <div
            className="flex-1 h-3 bg-[#242424] rounded-full overflow-hidden"
            role="progressbar"
            aria-label={`Step ${stepIndex + 1} of ${totalSteps}`}
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-[#22C55E] rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setIsGlossaryOpen((prev) => {
                  const next = !prev;
                  if (next) setIsScratchpadOpen(false);
                  return next;
                });
              }}
              aria-label={isGlossaryOpen ? 'Close concept glossary' : 'Open concept glossary'}
              aria-expanded={isGlossaryOpen}
              title="Concept Glossary"
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                isGlossaryOpen
                  ? 'bg-[#1D2B4A] border-[#3B66FF]/70 text-[#93C5FD]'
                  : 'bg-[#1E1E1E] border-[#2E2E2E] text-[#9A9A9A] hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setIsScratchpadOpen((prev) => {
                  const next = !prev;
                  if (next) setIsGlossaryOpen(false);
                  return next;
                });
              }}
              aria-label={isScratchpadOpen ? 'Close scratchpad' : 'Open scratchpad'}
              aria-pressed={isScratchpadOpen}
              title="Scratchpad"
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                isScratchpadOpen
                  ? 'bg-[#3B2614] border-[#F97316]/70 text-[#FDBA74]'
                  : 'bg-[#1E1E1E] border-[#2E2E2E] text-[#9A9A9A] hover:text-white'
              }`}
            >
              <PenTool className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleTogglePromptVoice}
              aria-label={isSpeakingPrompt ? 'Stop reading prompt' : 'Read prompt aloud'}
              aria-pressed={isSpeakingPrompt}
              title={isSpeakingPrompt ? 'Stop voice' : 'Read question aloud'}
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                isSpeakingPrompt
                  ? 'bg-[#1D3B32] border-[#34D399]/60 text-[#6EE7B7]'
                  : 'bg-[#1E1E1E] border-[#2E2E2E] text-[#9A9A9A] hover:text-white'
              }`}
            >
              {isSpeakingPrompt ? (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <span className="font-mono text-xs font-bold tabular-nums text-[#9A9A9A] whitespace-nowrap shrink-0">
            {stepIndex + 1} / {totalSteps}
          </span>
        </div>

        {/* Floating In-Lesson Concept Glossary Card (panda-z-index-in-content-glossary-card) */}
        <AnimatePresence>
          {isGlossaryOpen && (
            <motion.div
              role="dialog"
              aria-label={`${course.title} concept glossary`}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-3xl mx-auto px-4 sm:px-6 pb-4"
              style={{ zIndex: 'var(--br-z-glossary-card, 40)' }}
            >
            <div className="b-card p-4 sm:p-5 shadow-[0_18px_45px_rgba(0,0,0,0.45)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
                  <h2 className="text-sm font-bold text-white">
                    Key Concepts · {course.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    setIsGlossaryOpen(false);
                  }}
                  aria-label="Close glossary card"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[#9A9A9A] hover:text-white hover:bg-[#2A2A2A] transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {glossaryTerms.map((item) => (
                  <div
                    key={item.term}
                    className="rounded-xl bg-[#141414] border border-[#2B2B2B] p-3 space-y-1"
                  >
                    <dt className="flex items-center justify-between gap-2 text-xs font-bold text-white">
                      <span>{item.label}</span>
                      {item.symbol && (
                        <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#1F2937] text-[#93C5FD]">
                          {item.symbol}
                        </span>
                      )}
                    </dt>
                    <dd className="text-xs text-[#A1A1AA] leading-relaxed">
                      {item.definition}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </header>

      {/* Dark Centered Interactive Learning Stage (shifts cleanly when desktop Tutor Sidebar opens) */}
      <div
        className={`flex-1 w-full transition-all duration-200 ${
          isTutorOpen ? 'lg:pr-[376px]' : ''
        }`}
      >
        <div className="w-full max-w-[700px] mx-auto px-4 sm:px-6 pt-8 pb-44 space-y-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${lesson.id}-${currentStep.id}`}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-[#60A5FA]">
                  {course.title} · Lesson {lesson.index}: {lesson.title}
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {currentStep.title}
                </h1>
                <p className="text-[16px] text-[#D4D4D8] leading-relaxed">
                  {currentStep.prompt}
                </p>
              </div>

              <InteractiveStage
                stepKey={`${lesson.id}-${currentStep.id}`}
                widget={currentStep.widget}
                hint={currentStep.hint}
                explanation={currentStep.explanation}
                onSolved={handleStepSolved}
                actionLabelWhenSolved={isLastStep ? 'Complete Lesson' : 'Continue'}
                onContinue={() => void handleAdvance()}
                stickyBottomBar
                rightSidebarOffset={isTutorOpen}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Brilliant In-Lesson Canvas Scratchpad */}
      <LessonScratchpad
        isOpen={isScratchpadOpen}
        onClose={() => setIsScratchpadOpen(false)}
      />

      {/* Brilliant In-Lesson Interactive 3D Voice Tutor Sidebar */}
      <LessonTutorSidebar
        stepKey={`${lesson.id}-${currentStep.id}`}
        lessonContext={{
          courseTitle: course.title,
          lessonTitle: lesson.title,
          stepTitle: currentStep.title,
          stepPrompt: currentStep.prompt,
          stepHint: currentStep.hint,
        }}
        isOpen={isTutorOpen}
        onOpen={() => setIsTutorOpen(true)}
        onClose={() => setIsTutorOpen(false)}
      />
    </main>
  );
}
