/**
 * Authoritative client data contract modeled on Brilliant.org's GraphQL schema
 * and route map (GetHomePage, GetTopicsPage, GetNewIndividualCoursePage /
 * gameboardV2, GetLessonVersionAutosaveV2, GetAllSettingsData, UpdateSoundEffects,
 * UpdateMotionPreference, UpdateTutorPreferences).
 */

import type { CourseDefinition, LessonDefinition, NavTab } from './learning';

export type ThemeMode = 'dark' | 'light';
export type TutorVoiceName = 'Kore' | 'Puck' | 'Zephyr';

/** Mirrors Brilliant's UpdateSoundEffects + UpdateMotionPreference + UpdateTutorPreferences */
export interface LearnerPreferences {
  theme: ThemeMode;
  reducedMotion: boolean;
  enableSoundEffects: boolean;
  tutorVoiceName: TutorVoiceName;
  tutorVoiceAutoRead: boolean;
}

/** Mirrors GetHomePage -> session.activeUser.activity.streak */
export interface StreakCalendarDay {
  dateKey: string; // YYYY-MM-DD
  dayLabel: string; // M, T, W, T, F, S, S
  completed: boolean;
  isToday: boolean;
  streakChargeUsed: boolean;
  xpEarned: number;
}

export interface StreakActivity {
  currentStreakLength: number;
  longestStreakLength: number;
  problemsAttemptedToday: number;
  problemsRequiredToday: number;
  xpEarnedToday: number;
  dailyGoalXp: number;
  numAvailableStreakCharges: number;
  calendar: StreakCalendarDay[];
}

/** Mirrors GetHomePage -> recommendedCoursesV5.cards */
export interface RecommendedCourseCardV5 {
  courseName: string;
  courseSlug: string;
  currentChapterNumber: number;
  currentChapterPercentComplete: number;
  nextContentItem: {
    id: string;
    title: string;
    type: 'lesson' | 'practice';
  };
}

/** Mirrors GetCreatorCourseStructure / GetLevelInsertionGameboard -> gameboardV2 */
export type GameboardNodeStatus = 'completed' | 'active' | 'upcoming';

export interface GameboardLessonNode {
  __typename: 'GameboardLessonNode';
  id: string;
  lessonId: string;
  chapterSlug: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  xpReward: number;
  status: GameboardNodeStatus;
  bestAccuracy?: number;
}

export interface GameboardLevelReviewNode {
  __typename: 'GameboardLevelReviewNode';
  id: string;
  title: string;
  subtitle: string;
  challengeId: string;
  xpReward: number;
  status: GameboardNodeStatus;
}

export interface GameboardLevelCheckNode {
  __typename: 'GameboardLevelCheckNode';
  id: string;
  title: string;
  subtitle: string;
  targetLessonId: string;
  xpReward: number;
  status: GameboardNodeStatus;
}

export type GameboardNodeV2 =
  | GameboardLessonNode
  | GameboardLevelReviewNode
  | GameboardLevelCheckNode;

export interface GameboardLevel {
  id: string;
  levelNumber: number;
  title: string;
  subtitle: string;
  percentComplete: number;
  nodesV2: GameboardNodeV2[];
}

export interface GameboardV2 {
  courseSlug: string;
  courseTitle: string;
  totalNodes: number;
  completedNodes: number;
  percentComplete: number;
  levels: GameboardLevel[];
}

/** Mirrors GetLessonVersionAutosaveV2 -> lessonContent.glossary */
export interface LessonGlossaryTerm {
  term: string;
  label: string;
  definition: string;
  symbol?: string;
}

/** Authoritative Brilliant-aligned client route union */
export type AppRoute =
  | { kind: 'home' }
  | { kind: 'courses' }
  | { kind: 'course'; courseSlug: string }
  | { kind: 'lesson'; courseSlug: string; chapterSlug: string; lessonSlug: string }
  | { kind: 'practice'; challengeId?: string }
  | { kind: 'leagues' }
  | { kind: 'you' }
  | { kind: 'settings' };

export type LeagueTierName = 'Bronze' | 'Silver' | 'Gold' | 'Obsidian';

export interface LeagueStandingEntry {
  id: string;
  name: string;
  initials: string;
  weeklyXp: number;
  streakDays: number;
  isCurrentUser: boolean;
  rank: number;
  zone: 'promote' | 'safe' | 'demote';
}

export interface LeagueSummary {
  tier: LeagueTierName;
  nextTier: LeagueTierName | null;
  promotionCutoff: number;
  userRank: number;
  userWeeklyXp: number;
  xpToPromote: number;
  standings: LeagueStandingEntry[];
}

const LEAGUE_COHORT_PEERS: Array<{
  id: string;
  name: string;
  initials: string;
  weeklyXp: number;
  streakDays: number;
}> = [
  { id: 'peer-maya', name: 'Maya Lin', initials: 'ML', weeklyXp: 460, streakDays: 19 },
  { id: 'peer-arjun', name: 'Arjun Patel', initials: 'AP', weeklyXp: 395, streakDays: 14 },
  { id: 'peer-clara', name: 'Clara Rossi', initials: 'CR', weeklyXp: 340, streakDays: 11 },
  { id: 'peer-soren', name: 'Soren Lindqvist', initials: 'SL', weeklyXp: 285, streakDays: 9 },
  { id: 'peer-nadia', name: 'Nadia Okafor', initials: 'NO', weeklyXp: 230, streakDays: 8 },
  { id: 'peer-theo', name: 'Theo Morales', initials: 'TM', weeklyXp: 175, streakDays: 6 },
  { id: 'peer-hana', name: 'Hana Sato', initials: 'HS', weeklyXp: 120, streakDays: 5 },
  { id: 'peer-liam', name: 'Liam Brooks', initials: 'LB', weeklyXp: 75, streakDays: 3 },
  { id: 'peer-zoe', name: 'Zoe Vance', initials: 'ZV', weeklyXp: 40, streakDays: 2 },
];

export function buildLeagueStandings(
  displayName: string,
  userWeeklyXp: number,
  userStreakDays: number
): LeagueSummary {
  const safeName = displayName.trim() || 'Explorer';
  const parts = safeName.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : safeName.slice(0, 2).toUpperCase();

  const normalizedXp = Math.max(0, Math.round(userWeeklyXp));
  const promotionCutoff = 5;

  const combined = [
    ...LEAGUE_COHORT_PEERS.map((p) => ({ ...p, isCurrentUser: false })),
    {
      id: 'current-learner',
      name: safeName,
      initials,
      weeklyXp: normalizedXp,
      streakDays: Math.max(0, userStreakDays),
      isCurrentUser: true,
    },
  ].sort((a, b) => {
    if (b.weeklyXp !== a.weeklyXp) return b.weeklyXp - a.weeklyXp;
    if (a.isCurrentUser !== b.isCurrentUser) return a.isCurrentUser ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  const standings: LeagueStandingEntry[] = combined.map((entry, idx) => {
    const rank = idx + 1;
    const zone: LeagueStandingEntry['zone'] =
      rank <= promotionCutoff
        ? 'promote'
        : rank >= combined.length - 1
          ? 'demote'
          : 'safe';
    return {
      ...entry,
      rank,
      zone,
    };
  });

  const userRow = standings.find((s) => s.isCurrentUser) ?? standings[0];
  const cutoffRow = standings[promotionCutoff - 1];
  const xpToPromote =
    userRow.rank <= promotionCutoff
      ? 0
      : Math.max(1, (cutoffRow?.weeklyXp ?? 0) - normalizedXp + 5);

  const tier: LeagueTierName =
    normalizedXp >= 500
      ? 'Obsidian'
      : normalizedXp >= 300
        ? 'Gold'
        : 'Silver';
  const nextTier: LeagueTierName | null =
    tier === 'Silver' ? 'Gold' : tier === 'Gold' ? 'Obsidian' : null;

  return {
    tier,
    nextTier,
    promotionCutoff,
    userRank: userRow.rank,
    userWeeklyXp: normalizedXp,
    xpToPromote,
    standings,
  };
}

export function parseAppRoute(pathname: string, search = ''): AppRoute {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const segments = cleanPath.split('/').filter(Boolean);
  const params = new URLSearchParams(search);

  if (segments.length === 0 || segments[0] === 'home') {
    return { kind: 'home' };
  }

  if (segments[0] === 'courses') {
    if (segments.length === 1) {
      return { kind: 'courses' };
    }
    if (segments.length === 2) {
      return { kind: 'course', courseSlug: decodeURIComponent(segments[1]) };
    }
    if (segments.length >= 4) {
      return {
        kind: 'lesson',
        courseSlug: decodeURIComponent(segments[1]),
        chapterSlug: decodeURIComponent(segments[2]),
        lessonSlug: decodeURIComponent(segments[3]),
      };
    }
    return { kind: 'course', courseSlug: decodeURIComponent(segments[1]) };
  }

  if (segments[0] === 'practice' || segments[0] === 'daily') {
    const challengeId = params.get('id') || undefined;
    return { kind: 'practice', challengeId };
  }

  if (segments[0] === 'leagues') {
    return { kind: 'leagues' };
  }

  if (segments[0] === 'you' || segments[0] === 'progress') {
    return { kind: 'you' };
  }

  if (segments[0] === 'settings') {
    return { kind: 'settings' };
  }

  return { kind: 'home' };
}

export function serializeAppRoute(route: AppRoute): string {
  switch (route.kind) {
    case 'home':
      return '/home';
    case 'courses':
      return '/courses';
    case 'course':
      return `/courses/${encodeURIComponent(route.courseSlug)}`;
    case 'lesson':
      return `/courses/${encodeURIComponent(route.courseSlug)}/${encodeURIComponent(
        route.chapterSlug
      )}/${encodeURIComponent(route.lessonSlug)}`;
    case 'practice':
      return route.challengeId
        ? `/practice?id=${encodeURIComponent(route.challengeId)}`
        : '/practice';
    case 'leagues':
      return '/leagues';
    case 'you':
      return '/you';
    case 'settings':
      return '/settings';
  }
}

export function routeToNavTab(route: AppRoute): NavTab | null {
  switch (route.kind) {
    case 'home':
      return 'home';
    case 'courses':
    case 'course':
      return 'courses';
    case 'practice':
      return 'daily';
    case 'you':
      return 'progress';
    case 'leagues':
    case 'settings':
    case 'lesson':
      return null;
  }
}

export function buildChapterSlug(lesson: LessonDefinition): string {
  return `unit-${lesson.index}`;
}

export function buildCourseGameboard(
  course: CourseDefinition,
  lessonProgress: Record<string, { completed?: boolean; bestAccuracy?: number }>,
  dailyCompletions: Record<string, { solved?: boolean }>,
  matchingChallengeId: string
): GameboardV2 {
  const nodesV2: GameboardNodeV2[] = [];
  let foundActive = false;

  course.lessons.forEach((lesson) => {
    const rec = lessonProgress[lesson.id];
    const isCompleted = Boolean(rec?.completed);
    let status: GameboardNodeStatus;
    if (isCompleted) {
      status = 'completed';
    } else if (!foundActive) {
      status = 'active';
      foundActive = true;
    } else {
      status = 'upcoming';
    }

    nodesV2.push({
      __typename: 'GameboardLessonNode',
      id: `node-${lesson.id}`,
      lessonId: lesson.id,
      chapterSlug: buildChapterSlug(lesson),
      title: lesson.title,
      subtitle: lesson.subtitle,
      durationMinutes: lesson.durationMinutes,
      xpReward: lesson.xpReward,
      status,
      bestAccuracy: rec?.bestAccuracy,
    });
  });

  // Add Brilliant-style Level Review node (practice puzzle linked to the course)
  const reviewSolved = Boolean(dailyCompletions[matchingChallengeId]?.solved);
  const reviewStatus: GameboardNodeStatus = reviewSolved
    ? 'completed'
    : !foundActive
      ? 'active'
      : 'upcoming';
  if (reviewStatus === 'active') foundActive = true;

  nodesV2.push({
    __typename: 'GameboardLevelReviewNode',
    id: `review-${course.id}`,
    title: 'Level Practice & Review',
    subtitle: 'Apply core concepts in a timed daily challenge puzzle',
    challengeId: matchingChallengeId,
    xpReward: 60,
    status: reviewStatus,
  });

  // Add Brilliant-style Level Check mastery checkpoint
  const allLessonsDone = course.lessons.every((l) => Boolean(lessonProgress[l.id]?.completed));
  const checkStatus: GameboardNodeStatus =
    allLessonsDone && reviewSolved
      ? 'completed'
      : !foundActive
        ? 'active'
        : 'upcoming';

  const capstoneLesson = course.lessons[course.lessons.length - 1];
  nodesV2.push({
    __typename: 'GameboardLevelCheckNode',
    id: `check-${course.id}`,
    title: 'Level Check',
    subtitle: `Verify mastery of ${course.title}`,
    targetLessonId: capstoneLesson.id,
    xpReward: 100,
    status: checkStatus,
  });

  const completedNodes = nodesV2.filter((n) => n.status === 'completed').length;
  const totalNodes = nodesV2.length;
  const percentComplete = totalNodes > 0 ? Math.round((completedNodes / totalNodes) * 100) : 0;

  return {
    courseSlug: course.id,
    courseTitle: course.title,
    totalNodes,
    completedNodes,
    percentComplete,
    levels: [
      {
        id: `level-1-${course.id}`,
        levelNumber: 1,
        title: `Level 1 · ${course.title}`,
        subtitle: course.tagline,
        percentComplete,
        nodesV2,
      },
    ],
  };
}
