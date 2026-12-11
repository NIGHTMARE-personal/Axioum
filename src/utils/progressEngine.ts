import type {
  ActivityLogRecord,
  CourseDefinition,
  LearnerState,
  SubjectCategory,
  UserProfileData,
} from '../types/learning';

export const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const VALID_DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const ALLOWED_DAILY_GOALS = [50, 100, 150, 200] as const;
export const SUBJECT_LIST: SubjectCategory[] = [
  'Logic',
  'Math',
  'Computer Science',
  'Data & Science',
];

export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetDateKey(baseDate: Date, dayOffset: number): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  d.setDate(d.getDate() + dayOffset);
  return formatDateKey(d);
}

export function parseDateKeyToUtcMidnight(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function daysBetweenDateKeys(earlierKey: string, laterKey: string): number {
  const diffMs = parseDateKeyToUtcMidnight(laterKey) - parseDateKeyToUtcMidnight(earlierKey);
  return Math.round(diffMs / 86_400_000);
}

export function computeUpdatedStreak(
  currentStreak: number,
  longestStreak: number,
  lastActiveDate: string,
  todayKey: string
): { currentStreak: number; longestStreak: number; lastActiveDate: string } {
  if (!VALID_DATE_KEY_REGEX.test(lastActiveDate)) {
    return {
      currentStreak: 1,
      longestStreak: Math.max(longestStreak, 1),
      lastActiveDate: todayKey,
    };
  }

  const gap = daysBetweenDateKeys(lastActiveDate, todayKey);
  if (gap <= 0) {
    // Same day (or clock drift): preserve streak (minimum 1)
    const next = Math.max(1, currentStreak);
    return {
      currentStreak: next,
      longestStreak: Math.max(longestStreak, next),
      lastActiveDate: todayKey,
    };
  }

  if (gap === 1) {
    const next = currentStreak + 1;
    return {
      currentStreak: next,
      longestStreak: Math.max(longestStreak, next),
      lastActiveDate: todayKey,
    };
  }

  // Streak broken (>1 day gap): start fresh at 1
  return {
    currentStreak: 1,
    longestStreak: Math.max(longestStreak, 1),
    lastActiveDate: todayKey,
  };
}

export function computeTodayXp(activityLog: ActivityLogRecord[], todayKey: string): number {
  return activityLog
    .filter((entry) => entry.dateKey === todayKey)
    .reduce((sum, entry) => sum + entry.xpEarned, 0);
}

export function computeDailyGoalProgress(todayXp: number, dailyGoalXp: number): {
  percentage: number;
  remainingXp: number;
  goalMet: boolean;
} {
  const safeGoal = Math.max(1, dailyGoalXp);
  const percentage = Math.min(100, Math.round((todayXp / safeGoal) * 100));
  const remainingXp = Math.max(0, safeGoal - todayXp);
  return {
    percentage,
    remainingXp,
    goalMet: todayXp >= safeGoal,
  };
}

export function computeCourseCompletion(
  course: CourseDefinition,
  lessonProgress: LearnerState['lessonProgress']
): {
  completedCount: number;
  totalCount: number;
  percentage: number;
  nextLessonId: string;
} {
  const totalCount = course.lessons.length;
  let completedCount = 0;
  let nextLessonId = course.lessons[0]?.id ?? '';

  for (const lesson of course.lessons) {
    if (lessonProgress[lesson.id]?.completed) {
      completedCount += 1;
    } else if (nextLessonId === course.lessons[0]?.id && lessonProgress[nextLessonId]?.completed) {
      nextLessonId = lesson.id;
    }
  }

  const firstIncomplete = course.lessons.find((l) => !lessonProgress[l.id]?.completed);
  if (firstIncomplete) {
    nextLessonId = firstIncomplete.id;
  }

  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  return { completedCount, totalCount, percentage, nextLessonId };
}

export interface SubjectMasterySummary {
  subject: SubjectCategory;
  completedLessons: number;
  totalLessons: number;
  percentage: number;
  xpEarned: number;
}

export function computeSubjectMastery(
  courses: CourseDefinition[],
  lessonProgress: LearnerState['lessonProgress']
): SubjectMasterySummary[] {
  return SUBJECT_LIST.map((subject) => {
    const subjectCourses = courses.filter((c) => c.subject === subject);
    let completedLessons = 0;
    let totalLessons = 0;
    let xpEarned = 0;

    for (const course of subjectCourses) {
      for (const lesson of course.lessons) {
        totalLessons += 1;
        const rec = lessonProgress[lesson.id];
        if (rec?.completed) {
          completedLessons += 1;
          xpEarned += rec.xpEarned;
        }
      }
    }

    return {
      subject,
      completedLessons,
      totalLessons,
      percentage: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
      xpEarned,
    };
  });
}

export interface DailyXpPoint {
  dateKey: string;
  shortLabel: string;
  xp: number;
  goalMet: boolean;
}

export function computeDailyXpSeries(
  activityLog: ActivityLogRecord[],
  dailyGoalXp: number,
  days: number,
  todayDate: Date = new Date()
): DailyXpPoint[] {
  const xpByDate: Record<string, number> = {};
  for (const entry of activityLog) {
    xpByDate[entry.dateKey] = (xpByDate[entry.dateKey] ?? 0) + entry.xpEarned;
  }

  const points: DailyXpPoint[] = [];
  const weekdayFmt = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let offset = -(days - 1); offset <= 0; offset += 1) {
    const d = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    d.setDate(d.getDate() + offset);
    const dateKey = formatDateKey(d);
    const xp = xpByDate[dateKey] ?? 0;
    const shortLabel = days <= 7 ? weekdayFmt[d.getDay()] : `${d.getMonth() + 1}/${d.getDate()}`;
    points.push({
      dateKey,
      shortLabel,
      xp,
      goalMet: xp >= dailyGoalXp,
    });
  }
  return points;
}

export function computeAverageAccuracy(activityLog: ActivityLogRecord[]): number {
  if (activityLog.length === 0) return 0;
  const total = activityLog.reduce((sum, item) => sum + item.accuracy, 0);
  return Math.round(total / activityLog.length);
}

/**
 * Sanitize learner profile updates to strictly honor firebase-blueprint.json boundaries.
 */
export function sanitizeProfilePatch(patch: Partial<UserProfileData>): Partial<UserProfileData> {
  const result: Partial<UserProfileData> = {};

  if (typeof patch.displayName === 'string') {
    const trimmed = patch.displayName.trim().slice(0, 80);
    if (trimmed.length >= 1) {
      result.displayName = trimmed;
    }
  }

  if (typeof patch.dailyGoalXp === 'number' && Number.isFinite(patch.dailyGoalXp)) {
    const nearest = ALLOWED_DAILY_GOALS.reduce((prev, curr) =>
      Math.abs(curr - patch.dailyGoalXp!) < Math.abs(prev - patch.dailyGoalXp!) ? curr : prev
    );
    result.dailyGoalXp = nearest;
  }

  if (patch.focusTrack && SUBJECT_LIST.includes(patch.focusTrack)) {
    result.focusTrack = patch.focusTrack;
  }

  if (
    typeof patch.activeCourseId === 'string' &&
    patch.activeCourseId.length >= 1 &&
    patch.activeCourseId.length <= 64 &&
    VALID_ID_REGEX.test(patch.activeCourseId)
  ) {
    result.activeCourseId = patch.activeCourseId;
  }

  return result;
}

/**
 * Deterministic initial seed state for first-time guest learners so the dashboard,
 * streak chart, and roadmap feel rich and immediately inspectable while remaining 100% interactive.
 */
export function createStarterLearnerState(todayDate: Date = new Date()): LearnerState {
  const todayKey = formatDateKey(todayDate);
  const yesterdayKey = getOffsetDateKey(todayDate, -1);
  const twoDaysAgoKey = getOffsetDateKey(todayDate, -2);
  const fourDaysAgoKey = getOffsetDateKey(todayDate, -4);

  return {
    profile: {
      uid: 'guest-learner',
      displayName: 'Alex Rivera',
      dailyGoalXp: 100,
      focusTrack: 'Logic',
      activeCourseId: 'logic-circuits',
      totalXp: 365,
      currentStreak: 3,
      longestStreak: 6,
      lastActiveDate: yesterdayKey,
    },
    lessonProgress: {
      'logic-1-gates': {
        lessonId: 'logic-1-gates',
        courseId: 'logic-circuits',
        completed: true,
        bestAccuracy: 100,
        xpEarned: 60,
        attempts: 1,
        completedAt: `${yesterdayKey}T17:20:00.000Z`,
      },
      'algebra-1-balance': {
        lessonId: 'algebra-1-balance',
        courseId: 'visual-algebra',
        completed: true,
        bestAccuracy: 92,
        xpEarned: 60,
        attempts: 1,
        completedAt: `${twoDaysAgoKey}T14:15:00.000Z`,
      },
      'cs-1-binary': {
        lessonId: 'cs-1-binary',
        courseId: 'computer-science',
        completed: true,
        bestAccuracy: 100,
        xpEarned: 65,
        attempts: 1,
        completedAt: `${fourDaysAgoKey}T11:30:00.000Z`,
      },
    },
    dailyCompletions: {
      'daily-prev-1': {
        challengeId: 'daily-prev-1',
        solved: true,
        xpEarned: 50,
        attempts: 1,
        completedAt: `${yesterdayKey}T18:00:00.000Z`,
      },
      'daily-prev-2': {
        challengeId: 'daily-prev-2',
        solved: true,
        xpEarned: 50,
        attempts: 1,
        completedAt: `${twoDaysAgoKey}T16:40:00.000Z`,
      },
    },
    activityLog: [
      {
        id: 'seed-act-1',
        kind: 'lesson',
        itemId: 'logic-1-gates',
        title: 'Foundations of Boolean Gates',
        subject: 'Logic',
        xpEarned: 60,
        accuracy: 100,
        dateKey: yesterdayKey,
        createdAt: `${yesterdayKey}T17:20:00.000Z`,
      },
      {
        id: 'seed-act-2',
        kind: 'daily_challenge',
        itemId: 'daily-prev-1',
        title: 'The Balanced Beam',
        subject: 'Math',
        xpEarned: 50,
        accuracy: 100,
        dateKey: yesterdayKey,
        createdAt: `${yesterdayKey}T18:00:00.000Z`,
      },
      {
        id: 'seed-act-3',
        kind: 'lesson',
        itemId: 'algebra-1-balance',
        title: 'Equations as Physical Balance',
        subject: 'Math',
        xpEarned: 60,
        accuracy: 92,
        dateKey: twoDaysAgoKey,
        createdAt: `${twoDaysAgoKey}T14:15:00.000Z`,
      },
      {
        id: 'seed-act-4',
        kind: 'daily_challenge',
        itemId: 'daily-prev-2',
        title: 'Minimum Cost Courier',
        subject: 'Computer Science',
        xpEarned: 50,
        accuracy: 100,
        dateKey: twoDaysAgoKey,
        createdAt: `${twoDaysAgoKey}T16:40:00.000Z`,
      },
      {
        id: 'seed-act-5',
        kind: 'lesson',
        itemId: 'cs-1-binary',
        title: 'Counting in Base 2',
        subject: 'Computer Science',
        xpEarned: 65,
        accuracy: 100,
        dateKey: fourDaysAgoKey,
        createdAt: `${fourDaysAgoKey}T11:30:00.000Z`,
      },
      {
        id: 'seed-act-6',
        kind: 'daily_challenge',
        itemId: 'daily-prev-3',
        title: 'Parity Bit Check',
        subject: 'Logic',
        xpEarned: 40,
        accuracy: 85,
        dateKey: getOffsetDateKey(todayDate, -5),
        createdAt: `${getOffsetDateKey(todayDate, -5)}T10:15:00.000Z`,
      },
      {
        id: 'seed-act-7',
        kind: 'daily_challenge',
        itemId: 'daily-prev-4',
        title: 'Symmetric Odds',
        subject: 'Data & Science',
        xpEarned: 40,
        accuracy: 90,
        dateKey: todayKey,
        createdAt: `${todayKey}T09:05:00.000Z`,
      },
    ],
  };
}
