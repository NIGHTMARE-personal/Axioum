import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAverageAccuracy,
  computeCourseCompletion,
  computeDailyGoalProgress,
  computeDailyXpSeries,
  computeSubjectMastery,
  computeUpdatedStreak,
  createStarterLearnerState,
  sanitizeProfilePatch,
} from './progressEngine';
import { COURSES } from '../data/curriculum';

test('streak updates properly for same-day, consecutive-day, and broken streaks', () => {
  // Consecutive day increments streak and updates longest
  const nextDay = computeUpdatedStreak(3, 3, '2026-12-06', '2026-12-07');
  assert.equal(nextDay.currentStreak, 4);
  assert.equal(nextDay.longestStreak, 4);
  assert.equal(nextDay.lastActiveDate, '2026-12-07');

  // Same day does not double-increment
  const sameDay = computeUpdatedStreak(4, 6, '2026-12-07', '2026-12-07');
  assert.equal(sameDay.currentStreak, 4);
  assert.equal(sameDay.longestStreak, 6);

  // 2+ day gap resets current streak to 1 while preserving longest
  const broken = computeUpdatedStreak(5, 8, '2026-12-04', '2026-12-07');
  assert.equal(broken.currentStreak, 1);
  assert.equal(broken.longestStreak, 8);
});

test('daily goal progress calculates capped percentage and remaining XP', () => {
  const partial = computeDailyGoalProgress(40, 100);
  assert.equal(partial.percentage, 40);
  assert.equal(partial.remainingXp, 60);
  assert.equal(partial.goalMet, false);

  const exceeded = computeDailyGoalProgress(145, 100);
  assert.equal(exceeded.percentage, 100);
  assert.equal(exceeded.remainingXp, 0);
  assert.equal(exceeded.goalMet, true);
});

test('starter learner state produces valid course completion, mastery, and 14-day series', () => {
  const fixedDate = new Date(2026, 11, 7);
  const starter = createStarterLearnerState(fixedDate);

  const logicCourse = COURSES.find((c) => c.id === 'logic-circuits')!;
  const completion = computeCourseCompletion(logicCourse, starter.lessonProgress);
  assert.equal(completion.completedCount, 1);
  assert.equal(completion.totalCount, 3);
  assert.equal(completion.nextLessonId, 'logic-2-xor');

  const mastery = computeSubjectMastery(COURSES, starter.lessonProgress);
  assert.equal(mastery.length, 4);
  const logicMastery = mastery.find((m) => m.subject === 'Logic')!;
  assert.equal(logicMastery.completedLessons, 1);

  const series = computeDailyXpSeries(starter.activityLog, starter.profile.dailyGoalXp, 14, fixedDate);
  assert.equal(series.length, 14);
  assert.equal(series[series.length - 1].xp, 40);

  const avgAcc = computeAverageAccuracy(starter.activityLog);
  assert.ok(avgAcc >= 85 && avgAcc <= 100);
});

test('sanitizeProfilePatch enforces blueprint length, regex, and goal allowlist', () => {
  const clean = sanitizeProfilePatch({
    displayName: '   ' + 'A'.repeat(120),
    dailyGoalXp: 135,
    focusTrack: 'Computer Science',
    activeCourseId: 'invalid course id with spaces!',
  });

  assert.equal(clean.displayName?.length, 80);
  assert.equal(clean.dailyGoalXp, 150);
  assert.equal(clean.focusTrack, 'Computer Science');
  assert.equal(clean.activeCourseId, undefined);
});
