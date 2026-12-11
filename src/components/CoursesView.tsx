import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Search, SlidersHorizontal, Star, X } from 'lucide-react';
import { COURSES } from '../data/curriculum';
import type { CourseDefinition } from '../types/learning';
import { useLearner } from '../context/LearnerContext';
import { computeCourseCompletion } from '../utils/progressEngine';
import {
  countCoursesByDifficulty,
  DIFFICULTY_FILTERS,
  filterCourses,
  type DifficultyFilter,
} from '../utils/courseFilter';
import { LessonTileIllustration, TopicCategoryEmblem } from './TopicIcons';
import { soundEngine } from '../utils/soundEngine';

interface CoursesViewProps {
  onLaunchLesson: (courseId: string, lessonId: string) => void;
  onOpenCourse: (courseId: string) => void;
}

/** Exact default starred rows matching Brilliant's "Your topics" layout */
const DEFAULT_PINNED_IDS = [
  'visual-algebra',
  'probability-data',
  'physics-motion',
];

/** Exact category directory sections matching Brilliant's /courses catalog */
const TOPIC_DIRECTORY_SECTIONS: Array<{
  title: string;
  courseIds: string[];
}> = [
  {
    title: 'Math',
    courseIds: ['visual-algebra', 'graph-theory'],
  },
  {
    title: 'Programming & CS',
    courseIds: ['computer-science', 'python-track', 'logic-circuits'],
  },
  {
    title: 'Data & Science',
    courseIds: ['probability-data', 'physics-motion'],
  },
];

const ARCHIVED_TOPICS: Array<{
  id: string;
  title: string;
  tagline: string;
  targetCourseId: string;
  targetLessonId: string;
}> = [
  {
    id: 'archive-mechanics',
    title: 'Classical Mechanics Classics',
    tagline: 'Legacy torque, equilibrium, and motion lab sequence',
    targetCourseId: 'physics-motion',
    targetLessonId: 'phys-2-torque',
  },
  {
    id: 'archive-number-theory',
    title: 'Number Theory & Modular Math',
    tagline: 'Wrap-around arithmetic and proportional puzzles from the archive',
    targetCourseId: 'visual-algebra',
    targetLessonId: 'algebra-3-modular',
  },
];

const SETTLE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function CoursesView({ onLaunchLesson, onOpenCourse }: CoursesViewProps) {
  const { state, setActiveCourse } = useLearner();
  const [pinnedIds, setPinnedIds] = useState<string[]>(DEFAULT_PINNED_IDS);
  const [expandedDirIds, setExpandedDirIds] = useState<Record<string, boolean>>({});
  const [archivedOpen, setArchivedOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('All');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Keyboard shortcut: "/" focuses the topic search bar cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const togglePin = (courseId: string) => {
    soundEngine.playTap();
    setPinnedIds((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const toggleExpandDir = (courseId: string) => {
    soundEngine.playTap();
    setExpandedDirIds((prev) => ({ ...prev, [courseId]: !prev[courseId] }));
  };

  const isFiltering = searchTerm.trim().length > 0 || difficultyFilter !== 'All';

  const difficultyCounts = useMemo(() => countCoursesByDifficulty(COURSES), []);

  const matchResults = useMemo(
    () =>
      filterCourses(COURSES, {
        query: searchTerm,
        difficulty: difficultyFilter,
      }),
    [searchTerm, difficultyFilter]
  );

  const filteredCourses = useMemo(
    () => matchResults.map((r) => r.course),
    [matchResults]
  );

  const matchedLessonsByCourse = useMemo(() => {
    const map: Record<string, Set<string>> = {};
    for (const r of matchResults) {
      map[r.course.id] = new Set(r.matchedLessonIds);
    }
    return map;
  }, [matchResults]);

  const pinnedCourses = useMemo(
    () =>
      pinnedIds
        .map((id) => filteredCourses.find((c) => c.id === id))
        .filter((c): c is CourseDefinition => Boolean(c)),
    [pinnedIds, filteredCourses]
  );

  const clearFilters = () => {
    soundEngine.playTap();
    setSearchTerm('');
    setDifficultyFilter('All');
    searchInputRef.current?.focus();
  };

  const renderConnectedTrackTray = (course: CourseDefinition) => {
    const barAccent =
      course.id === 'visual-algebra' || course.id === 'graph-theory'
        ? '#3B66FF'
        : course.id === 'probability-data'
          ? '#F97316'
          : course.id === 'physics-motion'
            ? '#EAB308'
            : '#A855F7';

    const highlightedLessons = matchedLessonsByCourse[course.id];

    return (
      <div className="b-track-tray px-5 sm:px-7 py-6 mt-3.5 overflow-x-auto">
        <div className="flex items-start min-w-max">
          {course.lessons.map((lesson, idx) => {
            const rec = state.lessonProgress[lesson.id];
            const isDone = Boolean(rec?.completed);
            const isFirstUnstarted =
              !isDone &&
              idx ===
                course.lessons.findIndex(
                  (l) => !state.lessonProgress[l.id]?.completed
                );
            const tilePercent = isDone ? 100 : isFirstUnstarted ? 26 : 0;
            const showNewBadge =
              lesson.id === 'math-fractions' || lesson.id === 'py-1-variables';
            const isSearchHit =
              searchTerm.trim().length > 0 &&
              Boolean(highlightedLessons?.has(lesson.id));

            return (
              <React.Fragment key={lesson.id}>
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: Math.min(idx * 0.03, 0.15),
                    ease: SETTLE_EASE,
                  }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    soundEngine.playTap();
                    setActiveCourse(course.id);
                    onLaunchLesson(course.id, lesson.id);
                  }}
                  className="group flex flex-col items-center w-[124px] shrink-0 text-center focus:outline-none"
                >
                  {/* Square Dark Connected Course Tile (matches Brilliant Topics tiles) */}
                  <div
                    className={`b-tile relative w-[116px] h-[116px] flex flex-col items-center justify-center p-3 group-focus-visible:ring-2 group-focus-visible:ring-[#3B66FF] ${
                      isSearchHit ? 'ring-2 ring-[#60A5FA]' : ''
                    }`}
                  >
                    {showNewBadge && (
                      <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-[#22C55E] text-[#052E16] text-[9px] font-extrabold tracking-wide uppercase">
                        NEW
                      </span>
                    )}

                    <LessonTileIllustration
                      lessonId={lesson.id}
                      className="w-14 h-14 transition-transform duration-150 group-hover:scale-105"
                    />

                    {/* Subtle Slim Inner Progress Bar */}
                    <div className="absolute bottom-2.5 left-3.5 right-3.5 h-[3.5px] rounded-full bg-[#2A2A2A] overflow-hidden">
                      {tilePercent > 0 && (
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${tilePercent}%`,
                            backgroundColor: isDone ? '#22C55E' : barAccent,
                          }}
                        />
                      )}
                    </div>
                  </div>

                  {/* Clean Centered White Title Underneath */}
                  <span
                    className={`mt-2.5 text-[12px] font-semibold leading-snug px-1 transition-colors ${
                      isSearchHit
                        ? 'text-[#60A5FA]'
                        : 'text-[#F0F0F0] group-hover:text-white'
                    }`}
                  >
                    {lesson.title}
                  </span>
                </motion.button>

                {/* Horizontal Hairline Connector Between Square Tiles */}
                {idx < course.lessons.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="w-5 sm:w-6 h-[1.5px] bg-[#303030] mt-[58px] shrink-0"
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Top Header + Search Bar + Difficulty Filter Toolbar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Your topics
            </h1>
            {isFiltering && (
              <p
                role="status"
                aria-live="polite"
                className="text-xs text-[#9A9A9A]"
              >
                Showing{' '}
                <span className="font-mono font-bold tabular-nums text-white">
                  {filteredCourses.length}
                </span>{' '}
                of{' '}
                <span className="font-mono tabular-nums">{COURSES.length}</span>{' '}
                {filteredCourses.length === 1 ? 'topic' : 'topics'}
                {difficultyFilter !== 'All' ? ` · ${difficultyFilter}` : ''}
                {searchTerm.trim() ? ` · “${searchTerm.trim()}”` : ''}
              </p>
            )}
          </div>

          {/* Enhanced Search Input (Title, Keywords, or Difficulty) */}
          <div className="relative w-full sm:w-80">
            <Search
              className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="topic-search-input" className="sr-only">
              Search courses by title, keywords, or difficulty level
            </label>
            <input
              ref={searchInputRef}
              id="topic-search-input"
              type="text"
              role="searchbox"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && searchTerm) {
                  setSearchTerm('');
                }
              }}
              placeholder="Search title, keyword, or level..."
              className="w-full pl-10 pr-9 py-2 text-xs font-medium bg-[#141414] border border-[#2B2B2B] rounded-full text-white placeholder:text-[#737373] focus:border-[#60A5FA] focus:outline-none min-h-[40px] transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setSearchTerm('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full text-[#8A8A8A] hover:text-white hover:bg-[#242424] inline-flex items-center justify-center transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Interactive Difficulty Level Segmented Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filter courses by difficulty level"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-[#141414] border border-[#262626] max-w-full"
          >
            <span className="pl-2.5 pr-1 text-[#737373] hidden sm:inline-flex items-center">
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            {DIFFICULTY_FILTERS.map((level) => {
              const isSelected = difficultyFilter === level;
              const label = level === 'All' ? 'All levels' : level;
              return (
                <button
                  key={level}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    soundEngine.playTap();
                    setDifficultyFilter(level);
                  }}
                  className={`relative px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[32px] ${
                    isSelected
                      ? 'text-white b-keep-white'
                      : 'text-[#9A9A9A] hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="course-difficulty-active"
                      transition={{
                        type: 'spring',
                        stiffness: 460,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-full bg-[#3B66FF]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <span>{label}</span>
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        isSelected ? 'text-white/85' : 'text-[#737373]'
                      }`}
                    >
                      {difficultyCounts[level]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {isFiltering && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-[#60A5FA] hover:underline whitespace-nowrap shrink-0"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* GLOBAL EMPTY STATE WHEN NO COURSES MATCH ACTIVE SEARCH / DIFFICULTY */}
      {filteredCourses.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: SETTLE_EASE }}
          className="b-card p-10 text-center space-y-3"
        >
          <p className="text-base font-bold text-white">
            No courses match your filters
          </p>
          <p className="text-xs text-[#9A9A9A] max-w-md mx-auto">
            Try searching a broader keyword like “Python”, “fractions”, “logic”, or “probability”, or switch back to all difficulty levels.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={clearFilters}
              className="b-btn b-btn-outline px-5 py-2.5 text-xs"
            >
              Clear search & filters
            </button>
          </div>
        </motion.div>
      ) : (
        <>
          {/* SECTION 1: YOUR TOPICS (Starred Courses with Horizontal Connected Square Tile Trays) */}
          {pinnedCourses.length > 0 ? (
            <div className="space-y-10">
              {pinnedCourses.map((course, sectionIdx) => {
                const comp = computeCourseCompletion(
                  course,
                  state.lessonProgress
                );
                return (
                  <motion.section
                    key={course.id}
                    aria-label={course.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.22,
                      delay: Math.min(sectionIdx * 0.04, 0.14),
                      ease: SETTLE_EASE,
                    }}
                  >
                    {/* Topic Header Row (Emblem + Title/Tagline + Gold Star) */}
                    <div className="flex items-center justify-between gap-4 px-1">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playTap();
                          setActiveCourse(course.id);
                          onOpenCourse(course.id);
                        }}
                        className="group flex items-center gap-4 min-w-0 text-left focus:outline-none"
                      >
                        <TopicCategoryEmblem
                          courseId={course.id}
                          className="w-11 h-11 shrink-0 transition-transform duration-150 group-hover:scale-105"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h2 className="text-base font-bold text-white group-hover:text-[#60A5FA] transition-colors leading-tight">
                              {course.title}
                            </h2>
                            <span className="font-mono text-[11px] tabular-nums text-[#8A8A8A]">
                              {comp.completedCount}/{comp.totalCount}
                            </span>
                            <span
                              aria-hidden="true"
                              className="text-[#525252] text-[11px]"
                            >
                              ·
                            </span>
                            <span className="text-[11px] font-medium text-[#9A9A9A]">
                              {course.difficulty}
                            </span>
                            <span
                              aria-hidden="true"
                              className="text-[#525252] text-[11px]"
                            >
                              ·
                            </span>
                            <span className="text-[11px] font-semibold text-[#60A5FA] opacity-85 group-hover:opacity-100">
                              View path →
                            </span>
                          </div>
                          <p className="text-xs text-[#9A9A9A] mt-0.5 truncate">
                            {course.tagline}
                          </p>
                        </div>
                      </button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.86 }}
                        onClick={() => togglePin(course.id)}
                        aria-label={`Unstar ${course.title}`}
                        aria-pressed={true}
                        className="p-2 rounded-full text-[#FACC15] hover:bg-[#1C1C1C] transition-colors shrink-0"
                      >
                        <Star
                          className="w-4 h-4 fill-current"
                          aria-hidden="true"
                        />
                      </motion.button>
                    </div>

                    {/* Horizontal Connected Square Tile Track */}
                    {renderConnectedTrackTray(course)}
                  </motion.section>
                );
              })}
            </div>
          ) : !isFiltering ? (
            <div className="b-card p-8 text-center">
              <p className="text-sm font-semibold text-white">
                Star any topic below to pin it to Your topics.
              </p>
            </div>
          ) : null}

          {/* SECTION 2: ALL TOPICS DIRECTORY BY CATEGORY (Matches Brilliant Browse List) */}
          <div className="space-y-9 pt-4 border-t border-[#222222]">
            {TOPIC_DIRECTORY_SECTIONS.map((group) => {
              const groupCourses = group.courseIds
                .map((id) => filteredCourses.find((c) => c.id === id))
                .filter((c): c is CourseDefinition => Boolean(c));

              if (groupCourses.length === 0) return null;

              return (
                <section key={group.title} className="space-y-4">
                  <h2 className="text-sm font-bold text-white tracking-tight">
                    {group.title}
                  </h2>

                  <div className="space-y-3">
                    {groupCourses.map((course) => {
                      const isPinned = pinnedIds.includes(course.id);
                      // When filtering and a matched course is not pinned above, expand it automatically so learners can jump straight to lessons
                      const isExpanded =
                        Boolean(expandedDirIds[course.id]) ||
                        (isFiltering && !isPinned);

                      return (
                        <div key={course.id}>
                          <div className="flex items-center justify-between gap-4 py-2 px-1 rounded-xl hover:bg-[#151515] transition-colors">
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() => toggleExpandDir(course.id)}
                              className="flex items-center gap-4 min-w-0 flex-1 text-left"
                            >
                              <TopicCategoryEmblem
                                courseId={course.id}
                                className="w-10 h-10 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="inline-flex items-center gap-2 flex-wrap">
                                  <span className="text-sm font-bold text-white">
                                    {course.title}
                                  </span>
                                  {course.id === 'python-track' && (
                                    <span className="px-1.5 py-0.5 rounded-full bg-[#22C55E] text-[#052E16] text-[9px] font-extrabold uppercase">
                                      NEW
                                    </span>
                                  )}
                                  <span className="text-[11px] font-medium text-[#8A8A8A]">
                                    · {course.difficulty}
                                  </span>
                                  <ChevronDown
                                    className={`w-3.5 h-3.5 text-[#8A8A8A] transition-transform duration-200 ${
                                      isExpanded ? 'rotate-180' : ''
                                    }`}
                                    aria-hidden="true"
                                  />
                                </div>
                                <p className="text-xs text-[#8E8E8E] truncate mt-0.5">
                                  {course.tagline}
                                </p>
                              </div>
                            </button>

                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.86 }}
                              onClick={() => togglePin(course.id)}
                              aria-label={
                                isPinned
                                  ? `Unstar ${course.title}`
                                  : `Star ${course.title}`
                              }
                              aria-pressed={isPinned}
                              className={`p-2 rounded-full transition-colors shrink-0 ${
                                isPinned
                                  ? 'text-[#FACC15] hover:bg-[#1F1F1F]'
                                  : 'text-[#666666] hover:text-[#B5B5B5] hover:bg-[#1F1F1F]'
                              }`}
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  isPinned ? 'fill-current' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </motion.button>
                          </div>

                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.18, ease: SETTLE_EASE }}
                              >
                                {renderConnectedTrackTray(course)}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {/* SECTION 3: ARCHIVED TOPICS COLLAPSIBLE DIVIDER (Matches Screenshot 1 bottom) */}
            {!isFiltering && (
              <section className="pt-2">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTap();
                      setArchivedOpen((prev) => !prev);
                    }}
                    aria-expanded={archivedOpen}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A9A9A] hover:text-white transition-colors shrink-0"
                  >
                    <span>Archived topics</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        archivedOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <div className="flex-1 h-px bg-[#262626]" aria-hidden="true" />
                </div>

                <AnimatePresence initial={false}>
                  {archivedOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: SETTLE_EASE }}
                      className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
                    >
                      {ARCHIVED_TOPICS.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playTap();
                            setActiveCourse(item.targetCourseId);
                            onLaunchLesson(
                              item.targetCourseId,
                              item.targetLessonId
                            );
                          }}
                          className="b-card-interactive p-4 text-left flex items-center gap-3.5"
                        >
                          <LessonTileIllustration
                            lessonId={item.targetLessonId}
                            className="w-11 h-11 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">
                              {item.title}
                            </div>
                            <p className="text-[11px] text-[#8E8E8E] truncate mt-0.5">
                              {item.tagline}
                            </p>
                          </div>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            )}
          </div>
        </>
      )}
    </main>
  );
}
