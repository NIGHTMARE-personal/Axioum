import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../data/curriculum';
import { countCoursesByDifficulty, filterCourses } from './courseFilter';

test('filterCourses returns all courses when query is empty and difficulty is All', () => {
  const results = filterCourses(COURSES, { query: '', difficulty: 'All' });
  assert.equal(results.length, COURSES.length);
});

test('filterCourses filters accurately by difficulty level button and typed difficulty', () => {
  const advancedOnly = filterCourses(COURSES, {
    query: '',
    difficulty: 'Advanced',
  });
  assert.ok(advancedOnly.length > 0);
  assert.ok(advancedOnly.every((r) => r.course.difficulty === 'Advanced'));

  const typedFoundational = filterCourses(COURSES, {
    query: 'foundational',
    difficulty: 'All',
  });
  assert.ok(typedFoundational.length > 0);
  assert.ok(
    typedFoundational.some((r) => r.course.id === 'visual-algebra')
  );
  assert.ok(typedFoundational.every((r) => r.matchedDifficulty || r.score > 0));
});

test('filterCourses matches by course title, lesson title, and deep domain keywords', () => {
  const byTitle = filterCourses(COURSES, { query: 'Python', difficulty: 'All' });
  assert.equal(byTitle[0]?.course.id, 'python-track');

  const byKeyword = filterCourses(COURSES, {
    query: 'xor gate',
    difficulty: 'All',
  });
  assert.ok(byKeyword.some((r) => r.course.id === 'logic-circuits'));

  const byLesson = filterCourses(COURSES, {
    query: 'Quantum Computing',
    difficulty: 'All',
  });
  assert.equal(byLesson.length, 1);
  assert.equal(byLesson[0].course.id, 'physics-motion');
  assert.ok(byLesson[0].matchedLessonIds.includes('sci-quantum'));
});

test('filterCourses combines query and difficulty intersection cleanly', () => {
  const combined = filterCourses(COURSES, {
    query: 'math',
    difficulty: 'Advanced',
  });
  assert.equal(combined.length, 1);
  assert.equal(combined[0].course.id, 'graph-theory');

  const noMatch = filterCourses(COURSES, {
    query: 'python',
    difficulty: 'Advanced',
  });
  assert.equal(noMatch.length, 0);
});

test('countCoursesByDifficulty totals match curriculum length', () => {
  const counts = countCoursesByDifficulty(COURSES);
  assert.equal(counts.All, COURSES.length);
  assert.equal(
    counts.Foundational + counts.Intermediate + counts.Advanced,
    COURSES.length
  );
});
