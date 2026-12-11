import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Award,
  Check,
  Clock,
  Flame,
  Play,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import type { CourseDefinition } from '../types/learning';
import {
  buildCourseGameboard,
  type GameboardNodeV2,
} from '../types/brilliantContract';
import { DAILY_CHALLENGES } from '../data/curriculum';
import { useLearner } from '../context/LearnerContext';
import { LessonTileIllustration, TopicCategoryEmblem } from './TopicIcons';
import { soundEngine } from '../utils/soundEngine';

interface CourseGameboardViewProps {
  course: CourseDefinition;
  onBackToTopics: () => void;
  onLaunchLesson: (courseId: string, lessonId: string) => void;
  onOpenPracticeChallenge: (challengeId: string) => void;
}

const COURSE_TO_CHALLENGE: Record<string, string> = {
  'logic-circuits': 'daily-today',
  'visual-algebra': 'daily-prev-1',
  'graph-theory': 'daily-prev-2',
  'computer-science': 'daily-prev-3',
  'python-track': 'daily-prev-3',
  'probability-data': 'daily-prev-4',
  'physics-motion': 'daily-prev-5',
};

const NODE_OFFSET_CLASSES = [
  '',
  'sm:-translate-x-12',
  'sm:translate-x-11',
  'sm:-translate-x-9',
  'sm:translate-x-9',
];

export function CourseGameboardView({
  course,
  onBackToTopics,
  onLaunchLesson,
  onOpenPracticeChallenge,
}: CourseGameboardViewProps) {
  const { state, setActiveCourse } = useLearner();

  const matchingChallengeId =
    COURSE_TO_CHALLENGE[course.id] ?? DAILY_CHALLENGES[0].id;

  const gameboard = useMemo(
    () =>
      buildCourseGameboard(
        course,
        state.lessonProgress,
        state.dailyCompletions,
        matchingChallengeId
      ),
    [course, state.lessonProgress, state.dailyCompletions, matchingChallengeId]
  );

  const primaryLevel = gameboard.levels[0];
  const nextActiveNode =
    primaryLevel.nodesV2.find((n) => n.status === 'active') ??
    primaryLevel.nodesV2[0];

  const handleActivateNode = (node: GameboardNodeV2) => {
    soundEngine.playTap();
    setActiveCourse(course.id);
    if (node.__typename === 'GameboardLessonNode') {
      onLaunchLesson(course.id, node.lessonId);
    } else if (node.__typename === 'GameboardLevelReviewNode') {
      onOpenPracticeChallenge(node.challengeId);
    } else {
      onLaunchLesson(course.id, node.targetLessonId);
    }
  };

  return (
    <main className="max-w-[920px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Top Breadcrumb Back to /courses */}
      <div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onBackToTopics();
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#9A9A9A] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Topics</span>
        </button>
      </div>

      {/* Course Hero Summary Card (matches GetNewIndividualCoursePage header) */}
      <section className="b-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-5 min-w-0">
          <div className="w-16 h-16 rounded-2xl bg-[#141414] border border-[#2E2E2E] flex items-center justify-center shrink-0">
            <TopicCategoryEmblem courseId={course.id} className="w-12 h-12" />
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">
              <span>{course.subject}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#9A9A9A]">{course.difficulty}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {course.title}
            </h1>
            <p className="text-sm text-[#A1A1AA] max-w-xl leading-relaxed">
              {course.description}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-stretch md:items-end gap-3 shrink-0 md:min-w-[210px]">
          <div className="w-full space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#9A9A9A] font-medium">Path mastery</span>
              <span className="font-mono font-bold tabular-nums text-white">
                {gameboard.completedNodes}/{gameboard.totalNodes} ({gameboard.percentComplete}%)
              </span>
            </div>
            <div
              className="w-full h-2.5 rounded-full bg-[#242424] overflow-hidden"
              role="progressbar"
              aria-label={`${course.title} mastery`}
              aria-valuenow={gameboard.percentComplete}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-[#22C55E] rounded-full transition-all duration-300"
                style={{ width: `${gameboard.percentComplete}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleActivateNode(nextActiveNode)}
            className="b-btn b-btn-green px-6 py-3 text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap min-h-[44px]"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>
              {gameboard.completedNodes > 0 ? 'Continue Path' : 'Start Level 1'}
            </span>
          </button>
        </div>
      </section>

      {/* Brilliant Vertical Stepping-Stone Gameboard (gameboardV2) */}
      <section
        aria-label={primaryLevel.title}
        className="b-track-tray px-5 sm:px-8 py-8 sm:py-10"
      >
        {/* Level Header Banner */}
        <div className="max-w-lg mx-auto text-center space-y-1.5 pb-8 border-b border-[#2A2A2A]">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#4ADE80]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>LEVEL {primaryLevel.levelNumber}</span>
          </div>
          <h2 className="text-xl font-bold text-white">{course.title}</h2>
          <p className="text-xs text-[#9A9A9A]">{primaryLevel.subtitle}</p>
        </div>

        {/* Stepping-Stone Nodes Spine */}
        <ol className="relative max-w-xl mx-auto pt-10 pb-4 flex flex-col items-center gap-8">
          {/* Vertical Spine Connector Line */}
          <div
            aria-hidden="true"
            className="absolute top-14 bottom-14 left-1/2 -translate-x-1/2 w-[2px] border-l-2 border-dashed border-[#343434] pointer-events-none"
          />

          {primaryLevel.nodesV2.map((node, idx) => {
            const offsetClass =
              NODE_OFFSET_CLASSES[idx % NODE_OFFSET_CLASSES.length];
            const puckClass =
              node.status === 'completed'
                ? 'b-puck-done text-white'
                : node.status === 'active'
                  ? 'b-puck-active text-white'
                  : 'b-puck-upcoming text-[#D4D4D8]';

            const nodeBadge =
              node.__typename === 'GameboardLessonNode'
                ? `UNIT ${idx + 1}`
                : node.__typename === 'GameboardLevelReviewNode'
                  ? 'PRACTICE'
                  : 'CHECKPOINT';

            return (
              <motion.li
                key={node.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.2,
                  delay: Math.min(idx * 0.045, 0.22),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative z-10 w-full flex justify-center"
              >
                <div
                  className={`flex flex-col sm:flex-row items-center gap-4 sm:gap-5 w-full max-w-[460px] transition-transform ${offsetClass}`}
                >
                  {/* 3D Circular Stepping-Stone Puck */}
                  <button
                    type="button"
                    onClick={() => handleActivateNode(node)}
                    aria-label={`${node.title} (${node.status})`}
                    className={`${puckClass} relative w-[78px] h-[78px] rounded-full flex items-center justify-center shrink-0 focus:outline-none`}
                  >
                    {node.__typename === 'GameboardLessonNode' ? (
                      <LessonTileIllustration
                        lessonId={node.lessonId}
                        className="w-11 h-11 drop-shadow-[0_4px_8px_rgba(0,0,0,0.35)]"
                      />
                    ) : node.__typename === 'GameboardLevelReviewNode' ? (
                      <Flame className="w-8 h-8 text-[#FACC15]" aria-hidden="true" />
                    ) : (
                      <Trophy className="w-8 h-8 text-[#FACC15]" aria-hidden="true" />
                    )}

                    {node.status === 'completed' && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#22C55E] border-2 border-[#0F0F0F] text-[#052E16] flex items-center justify-center"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                  </button>

                  {/* Node Details Card */}
                  <button
                    type="button"
                    onClick={() => handleActivateNode(node)}
                    className={`flex-1 w-full text-left b-card-interactive px-5 py-4 ${
                      node.status === 'active'
                        ? 'ring-1 ring-[#3B66FF]/70'
                        : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider ${
                          node.status === 'completed'
                            ? 'text-[#4ADE80]'
                            : node.status === 'active'
                              ? 'text-[#60A5FA]'
                              : 'text-[#8A8A8A]'
                        }`}
                      >
                        {nodeBadge}
                      </span>

                      <div className="flex items-center gap-2.5 text-[11px] font-mono tabular-nums text-[#9A9A9A]">
                        {node.__typename === 'GameboardLessonNode' && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {node.durationMinutes}m
                          </span>
                        )}
                        <span className="inline-flex items-center gap-0.5 text-[#FACC15] font-bold">
                          <Zap className="w-3 h-3 fill-[#FACC15]" aria-hidden="true" />
                          +{node.xpReward}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-white mt-1 leading-snug">
                      {node.title}
                    </h3>
                    <p className="text-xs text-[#9A9A9A] mt-0.5 line-clamp-2">
                      {node.subtitle}
                    </p>

                    {node.__typename === 'GameboardLessonNode' &&
                      node.status === 'completed' &&
                      typeof node.bestAccuracy === 'number' && (
                        <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4ADE80]">
                          <Award className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Best accuracy: {node.bestAccuracy}%</span>
                        </div>
                      )}
                  </button>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
