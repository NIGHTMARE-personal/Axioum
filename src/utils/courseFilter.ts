import type { CourseDefinition, DifficultyLevel } from '../types/learning';

export type DifficultyFilter = 'All' | DifficultyLevel;

export const DIFFICULTY_FILTERS: readonly DifficultyFilter[] = [
  'All',
  'Foundational',
  'Intermediate',
  'Advanced',
] as const;

export interface CourseFilterOptions {
  query: string;
  difficulty: DifficultyFilter;
}

export interface CourseMatchResult {
  course: CourseDefinition;
  matchedLessonIds: string[];
  matchedDifficulty: boolean;
  score: number;
}

/**
 * Curated keyword synonyms so learners searching domain concepts (e.g. "algebra",
 * "coding", "ml", "circuits", "stats", "beginner") find the right courses immediately.
 */
const COURSE_KEYWORD_INDEX: Record<string, string[]> = {
  'visual-algebra': [
    'algebra',
    'equations',
    'fractions',
    'percents',
    'negative numbers',
    'slope',
    'coordinate plane',
    'ratios',
    'proportional',
    'arithmetic',
    'pre-algebra',
    'beginner',
  ],
  'probability-data': [
    'probability',
    'statistics',
    'stats',
    'data',
    'bayes',
    'regression',
    'clustering',
    'charts',
    'machine learning',
    'ml',
    'prediction',
    'distributions',
  ],
  'physics-motion': [
    'physics',
    'science',
    'mechanics',
    'torque',
    'velocity',
    'circuits',
    'digital circuits',
    'quantum',
    'qubits',
    'electricity',
    'puzzles',
    'gears',
  ],
  'computer-science': [
    'cs',
    'coding',
    'programming',
    'algorithms',
    'binary',
    'sorting',
    'shortest path',
    'dijkstra',
    'bits',
    'hex',
    'data structures',
  ],
  'python-track': [
    'python',
    'code',
    'coding',
    'programming',
    'variables',
    'loops',
    'functions',
    'slicing',
    'lists',
    'beginner',
  ],
  'logic-circuits': [
    'logic',
    'boolean',
    'gates',
    'and',
    'or',
    'xor',
    'nand',
    'truth table',
    'hardware',
    'technology',
    'transistors',
  ],
  'graph-theory': [
    'graphs',
    'networks',
    'infinity',
    'hilbert',
    'euler',
    'paths',
    'nodes',
    'edges',
    'paradox',
    'mind-bending',
    'advanced',
  ],
};

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Pure course filter supporting multi-word search across titles, keywords,
 * subjects, descriptions, lessons, and difficulty levels, plus explicit difficulty tabs.
 */
export function filterCourses(
  courses: readonly CourseDefinition[],
  options: CourseFilterOptions
): CourseMatchResult[] {
  const tokens = normalize(options.query)
    .split(/\s+/)
    .filter(Boolean);

  const results: CourseMatchResult[] = [];

  for (const course of courses) {
    if (options.difficulty !== 'All' && course.difficulty !== options.difficulty) {
      continue;
    }

    if (tokens.length === 0) {
      results.push({
        course,
        matchedLessonIds: [],
        matchedDifficulty: options.difficulty !== 'All',
        score: 0,
      });
      continue;
    }

    const titleLower = course.title.toLowerCase();
    const taglineLower = course.tagline.toLowerCase();
    const descLower = course.description.toLowerCase();
    const subjectLower = course.subject.toLowerCase();
    const difficultyLower = course.difficulty.toLowerCase();
    const extraKeywords = (COURSE_KEYWORD_INDEX[course.id] ?? []).join(' ');

    const lessonBlobs = course.lessons.map((lesson) => ({
      id: lesson.id,
      titleLower: lesson.title.toLowerCase(),
      text: [
        lesson.title,
        lesson.subtitle,
        ...lesson.steps.map((s) => `${s.title} ${s.prompt}`),
      ]
        .join(' ')
        .toLowerCase(),
    }));

    const fullCourseBlob = [
      titleLower,
      taglineLower,
      descLower,
      subjectLower,
      difficultyLower,
      extraKeywords,
      ...lessonBlobs.map((l) => l.text),
    ].join(' ');

    // Every whitespace-separated search token must match somewhere in the course
    const matchesAllTokens = tokens.every((token) =>
      fullCourseBlob.includes(token)
    );
    if (!matchesAllTokens) {
      continue;
    }

    let score = 0;
    let matchedDifficulty = options.difficulty !== 'All';
    const matchedLessonSet = new Set<string>();

    for (const token of tokens) {
      if (titleLower.includes(token)) score += 10;
      if (subjectLower.includes(token)) score += 6;
      if (difficultyLower.includes(token)) {
        score += 5;
        matchedDifficulty = true;
      }
      if (taglineLower.includes(token) || extraKeywords.includes(token)) {
        score += 4;
      }
      if (descLower.includes(token)) score += 2;

      for (const lb of lessonBlobs) {
        if (lb.titleLower.includes(token)) {
          score += 5;
          matchedLessonSet.add(lb.id);
        } else if (lb.text.includes(token)) {
          score += 1;
          matchedLessonSet.add(lb.id);
        }
      }
    }

    results.push({
      course,
      matchedLessonIds: Array.from(matchedLessonSet),
      matchedDifficulty,
      score,
    });
  }

  if (tokens.length > 0) {
    results.sort((a, b) => b.score - a.score);
  }

  return results;
}

export function countCoursesByDifficulty(
  courses: readonly CourseDefinition[]
): Record<DifficultyFilter, number> {
  const counts: Record<DifficultyFilter, number> = {
    All: courses.length,
    Foundational: 0,
    Intermediate: 0,
    Advanced: 0,
  };
  for (const c of courses) {
    counts[c.difficulty] += 1;
  }
  return counts;
}
