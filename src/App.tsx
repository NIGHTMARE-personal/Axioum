import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LearnerProvider } from './context/LearnerContext';
import { TopNav } from './components/TopNav';
import { HomeView } from './components/HomeView';
import { CoursesView } from './components/CoursesView';
import { CourseGameboardView } from './components/CourseGameboardView';
import { DailyChallengeView } from './components/DailyChallengeView';
import { ProgressDashboardView } from './components/ProgressDashboardView';
import { LeaguesView } from './components/LeaguesView';
import { SettingsView } from './components/SettingsView';
import { LessonPlayer } from './components/LessonPlayer';
import { COURSES, findCourseById, findLessonById } from './data/curriculum';
import {
  buildChapterSlug,
  parseAppRoute,
  routeToNavTab,
  serializeAppRoute,
  type AppRoute,
} from './types/brilliantContract';
import { preferencesStore } from './utils/preferencesStore';
import type { NavTab } from './types/learning';

const PAGE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function AxiomShell() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseAppRoute(window.location.pathname, window.location.search)
  );
  const [reducedMotion, setReducedMotion] = useState(
    () => preferencesStore.getPreferences().reducedMotion
  );

  // Hydrate Brilliant [data-theme] and [data-reduced-motion] tokens immediately
  useEffect(() => {
    preferencesStore.applyToDom();
    return preferencesStore.subscribe((prefs) => {
      setReducedMotion(prefs.reducedMotion);
    });
  }, []);

  // Keep client route synchronized with browser Back / Forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRoute(parseAppRoute(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const nextUrl = serializeAppRoute(nextRoute);
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl !== nextUrl) {
      window.history.pushState(null, '', nextUrl);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleLaunchLesson = useCallback(
    (courseId: string, lessonId: string) => {
      const bundle = findLessonById(lessonId);
      const courseSlug = bundle?.course.id ?? courseId;
      const chapterSlug = bundle ? buildChapterSlug(bundle.lesson) : 'unit-1';
      navigate({
        kind: 'lesson',
        courseSlug,
        chapterSlug,
        lessonSlug: lessonId,
      });
    },
    [navigate]
  );

  const handleOpenCourse = useCallback(
    (courseId: string) => {
      navigate({ kind: 'course', courseSlug: courseId });
    },
    [navigate]
  );

  const handleOpenPractice = useCallback(
    (challengeId?: string) => {
      navigate({ kind: 'practice', challengeId });
    },
    [navigate]
  );

  const handleSelectTab = useCallback(
    (tab: NavTab) => {
      if (tab === 'home') navigate({ kind: 'home' });
      else if (tab === 'courses') navigate({ kind: 'courses' });
      else if (tab === 'daily') navigate({ kind: 'practice' });
      else navigate({ kind: 'you' });
    },
    [navigate]
  );

  const handleOpenLeagues = useCallback(() => {
    navigate({ kind: 'leagues' });
  }, [navigate]);

  const handleOpenSettings = useCallback(() => {
    navigate({ kind: 'settings' });
  }, [navigate]);

  const activeLessonBundle =
    route.kind === 'lesson' ? findLessonById(route.lessonSlug) : undefined;

  const activeCourseForGameboard =
    route.kind === 'course'
      ? findCourseById(route.courseSlug) ?? COURSES[0]
      : undefined;

  const activeTab = routeToNavTab(route);
  const routeKey = serializeAppRoute(route);

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div className="min-h-screen flex flex-col bg-[#0F0F0F] text-[#F5F5F5]">
        {/* Hide main top nav when inside Brilliant's full-focus interactive lesson workspace */}
        {!activeLessonBundle && (
          <TopNav
            activeTab={activeTab}
            isLeaguesActive={route.kind === 'leagues'}
            isSettingsActive={route.kind === 'settings'}
            onSelectTab={handleSelectTab}
            onOpenLeagues={handleOpenLeagues}
            onOpenSettings={handleOpenSettings}
          />
        )}

        <div className="flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={routeKey}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.17, ease: PAGE_EASE }}
            >
              {activeLessonBundle ? (
                <LessonPlayer
                  course={activeLessonBundle.course}
                  lesson={activeLessonBundle.lesson}
                  onExit={() => handleOpenCourse(activeLessonBundle.course.id)}
                  onLaunchLesson={handleLaunchLesson}
                />
              ) : route.kind === 'home' ? (
                <HomeView
                  onLaunchLesson={handleLaunchLesson}
                  onOpenCourse={handleOpenCourse}
                  onOpenDailyChallenge={handleOpenPractice}
                  onOpenCourses={() => handleSelectTab('courses')}
                />
              ) : route.kind === 'courses' ? (
                <CoursesView
                  onLaunchLesson={handleLaunchLesson}
                  onOpenCourse={handleOpenCourse}
                />
              ) : route.kind === 'course' && activeCourseForGameboard ? (
                <CourseGameboardView
                  course={activeCourseForGameboard}
                  onBackToTopics={() => handleSelectTab('courses')}
                  onLaunchLesson={handleLaunchLesson}
                  onOpenPracticeChallenge={handleOpenPractice}
                />
              ) : route.kind === 'practice' ? (
                <DailyChallengeView initialChallengeId={route.challengeId} />
              ) : route.kind === 'leagues' ? (
                <LeaguesView
                  onOpenTopics={() => handleSelectTab('courses')}
                  onOpenDaily={() => handleOpenPractice()}
                />
              ) : route.kind === 'settings' ? (
                <SettingsView />
              ) : (
                <ProgressDashboardView />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

      {/* Quiet Footer (hidden on single-screen Home & full-focus LessonPlayer) */}
      {!activeLessonBundle && route.kind !== 'home' && (
        <footer className="border-t border-[#222222] bg-[#0F0F0F] mt-16">
          <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#808080]">
            <span className="font-semibold text-[#B5B5B5]">Axiom Interactive Learning</span>
            <div className="flex items-center gap-6 font-medium">
              <button
                type="button"
                onClick={() => handleSelectTab('courses')}
                className="hover:text-white transition-colors"
              >
                Topics
              </button>
              <button
                type="button"
                onClick={() => handleSelectTab('daily')}
                className="hover:text-white transition-colors"
              >
                Daily Challenges
              </button>
              <button
                type="button"
                onClick={handleOpenLeagues}
                className="hover:text-white transition-colors"
              >
                Leagues
              </button>
              <button
                type="button"
                onClick={() => handleSelectTab('progress')}
                className="hover:text-white transition-colors"
              >
                You
              </button>
              <button
                type="button"
                onClick={handleOpenSettings}
                className="hover:text-white transition-colors"
              >
                Settings
              </button>
            </div>
          </div>
        </footer>
      )}
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LearnerProvider>
        <AxiomShell />
      </LearnerProvider>
    </ErrorBoundary>
  );
}
