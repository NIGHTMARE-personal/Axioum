import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCourseGameboard,
  buildLeagueStandings,
  parseAppRoute,
  serializeAppRoute,
} from '../types/brilliantContract';
import {
  DEFAULT_PREFERENCES,
  buildStreakActivity,
  sanitizePreferences,
} from './preferencesStore';
import { COURSES } from '../data/curriculum';
import { createStarterLearnerState, formatDateKey } from './progressEngine';

test('parseAppRoute and serializeAppRoute round-trip Brilliant learner URLs', () => {
  assert.deepEqual(parseAppRoute('/'), { kind: 'home' });
  assert.deepEqual(parseAppRoute('/home'), { kind: 'home' });
  assert.deepEqual(parseAppRoute('/courses'), { kind: 'courses' });
  assert.deepEqual(parseAppRoute('/courses/logic-circuits'), {
    kind: 'course',
    courseSlug: 'logic-circuits',
  });
  assert.deepEqual(parseAppRoute('/courses/logic-circuits/unit-2/logic-2-binary'), {
    kind: 'lesson',
    courseSlug: 'logic-circuits',
    chapterSlug: 'unit-2',
    lessonSlug: 'logic-2-binary',
  });
  assert.deepEqual(parseAppRoute('/practice', '?id=daily-today'), {
    kind: 'practice',
    challengeId: 'daily-today',
  });
  assert.deepEqual(parseAppRoute('/leagues'), { kind: 'leagues' });
  assert.deepEqual(parseAppRoute('/you'), { kind: 'you' });
  assert.deepEqual(parseAppRoute('/settings'), { kind: 'settings' });
  assert.deepEqual(parseAppRoute('/unknown/route'), { kind: 'home' });

  assert.equal(
    serializeAppRoute({
      kind: 'lesson',
      courseSlug: 'logic-circuits',
      chapterSlug: 'unit-1',
      lessonSlug: 'logic-1-gates',
    }),
    '/courses/logic-circuits/unit-1/logic-1-gates'
  );
  assert.equal(serializeAppRoute({ kind: 'leagues' }), '/leagues');
  assert.equal(serializeAppRoute({ kind: 'settings' }), '/settings');
});

test('sanitizePreferences guards invalid themes and voice names', () => {
  assert.deepEqual(sanitizePreferences(null), DEFAULT_PREFERENCES);
  assert.deepEqual(
    sanitizePreferences({
      theme: 'light',
      reducedMotion: true,
      enableSoundEffects: false,
      tutorVoiceName: 'Zephyr',
      tutorVoiceAutoRead: false,
    }),
    {
      theme: 'light',
      reducedMotion: true,
      enableSoundEffects: false,
      tutorVoiceName: 'Zephyr',
      tutorVoiceAutoRead: false,
    }
  );

  const fallback = sanitizePreferences({
    theme: 'neon' as never,
    tutorVoiceName: 'Robot' as never,
  });
  assert.equal(fallback.theme, 'dark');
  assert.equal(fallback.tutorVoiceName, 'Kore');
});

test('buildCourseGameboard constructs lesson, review, and level-check nodes with accurate status progression', () => {
  const logicCourse = COURSES.find((c) => c.id === 'logic-circuits');
  assert.ok(logicCourse, 'logic-circuits course should exist');

  const board = buildCourseGameboard(
    logicCourse,
    { [logicCourse.lessons[0].id]: { completed: true, bestAccuracy: 100 } },
    {},
    'daily-today'
  );

  assert.equal(board.courseSlug, 'logic-circuits');
  assert.equal(board.levels.length, 1);
  const nodes = board.levels[0].nodesV2;
  assert.equal(nodes.length, logicCourse.lessons.length + 2);
  assert.equal(nodes[0].__typename, 'GameboardLessonNode');
  assert.equal(nodes[0].status, 'completed');
  assert.equal(nodes[1].status, 'active');
  assert.equal(nodes[nodes.length - 2].__typename, 'GameboardLevelReviewNode');
  assert.equal(nodes[nodes.length - 1].__typename, 'GameboardLevelCheckNode');
});

test('buildStreakActivity produces 7 calendar days ending on today', () => {
  const state = createStarterLearnerState();
  const fixedNow = new Date('2026-12-08T12:00:00Z');
  const todayKey = formatDateKey(fixedNow);
  state.activityLog = [
    {
      id: 'test-today',
      kind: 'lesson',
      itemId: 'logic-1-gates',
      title: 'Logic Gates',
      subject: 'Logic',
      xpEarned: 65,
      accuracy: 100,
      dateKey: todayKey,
      createdAt: fixedNow.toISOString(),
    },
  ];

  const streak = buildStreakActivity(state, fixedNow);
  assert.equal(streak.calendar.length, 7);
  assert.equal(streak.calendar[6].dateKey, todayKey);
  assert.equal(streak.calendar[6].isToday, true);
  assert.equal(streak.calendar[6].completed, true);
  assert.equal(streak.xpEarnedToday, 65);
  assert.equal(streak.numAvailableStreakCharges, 2);
});

test('buildLeagueStandings ranks learner dynamically and computes promotion threshold', () => {
  const lowXp = buildLeagueStandings('Ada Lovelace', 110, 4);
  assert.equal(lowXp.tier, 'Silver');
  assert.equal(lowXp.nextTier, 'Gold');
  assert.equal(lowXp.standings.length, 10);
  assert.ok(lowXp.userRank > lowXp.promotionCutoff);
  assert.ok(lowXp.xpToPromote > 0);
  const userRow = lowXp.standings.find((s) => s.isCurrentUser);
  assert.equal(userRow?.initials, 'AL');

  const highXp = buildLeagueStandings('Ada Lovelace', 520, 12);
  assert.equal(highXp.tier, 'Obsidian');
  assert.equal(highXp.userRank, 1);
  assert.equal(highXp.xpToPromote, 0);
});
