import type { CourseDefinition, DailyChallengeDefinition } from '../types/learning';

export const COURSES: CourseDefinition[] = [
  {
    id: 'visual-algebra',
    title: 'Math Foundations',
    tagline: 'Strengthen pre-algebra skills in later elementary and early middle school',
    description:
      'Build rock-solid intuition for fractions, equations, negative numbers, coordinate planes, percents, and proportional reasoning with live visual models.',
    subject: 'Math',
    difficulty: 'Foundational',
    imageUrl: '/src/assets/images/course_visual_algebra_1796699042903.jpg',
    accentColor: '#3B66FF',
    lessons: [
      {
        id: 'math-fractions',
        courseId: 'visual-algebra',
        index: 1,
        title: 'Fractions',
        subtitle: 'Visualize equivalent parts, ratios, and reduced fractions',
        durationMinutes: 5,
        xpReward: 55,
        steps: [
          {
            id: 'mf-s1',
            title: 'Building Equivalent Fractions',
            prompt:
              'A canvas is partitioned into 8 equal tiles. Set the number of Emerald tiles so that the Emerald fraction equals exactly 3/4 of the whole.',
            hint: 'Multiply numerator and denominator of 3/4 by 2: 3/4 = 6/8.',
            explanation:
              '6 out of 8 tiles simplifies cleanly by dividing top and bottom by 2, yielding 3/4 (75%).',
            widget: {
              type: 'probability-lab',
              totalItems: 8,
              targetNumerator: 3,
              targetDenominator: 4,
              itemALabel: 'Emerald',
              itemBLabel: 'Marigold',
              initialCountA: 2,
              draws: 1,
              withReplacement: true,
              questionTarget: 'singleA',
            },
          },
          {
            id: 'mf-s2',
            title: 'Comparing Benchmark Fractions',
            prompt:
              'Which fraction sits strictly closest to 1/2 on the number line?',
            hint: 'Convert each fraction to a common denominator or compare how far each numerator is from half its denominator.',
            explanation:
              '5/9 is only 0.5/9 (1/18) away from 1/2, much closer than 3/8 (1/8 away), 2/3 (1/6 away), or 3/4 (1/4 away).',
            widget: {
              type: 'concept-check',
              visualDiagram: 'parabola',
              options: [
                { id: '5-9', label: '5 / 9', detail: 'Only 1/18 above 1/2' },
                { id: '3-8', label: '3 / 8', detail: '1/8 below 1/2' },
                { id: '2-3', label: '2 / 3', detail: '1/6 above 1/2' },
                { id: '3-4', label: '3 / 4', detail: '1/4 above 1/2' },
              ],
              correctOptionId: '5-9',
            },
          },
        ],
      },
      {
        id: 'algebra-1-balance',
        courseId: 'visual-algebra',
        index: 2,
        title: 'Solving Equations',
        subtitle: 'Solve linear equations by leveling a physical fulcrum scale',
        durationMinutes: 6,
        xpReward: 60,
        steps: [
          {
            id: 'a1-s1',
            title: 'Level the Scale',
            prompt:
              'The left pan holds 2 mystery blocks of weight x plus 4 unit weights. The right pan holds 14 units. Adjust x until the beam reaches exact equilibrium.',
            hint: 'Subtract 4 from both pans to get 2x = 10, then divide by 2.',
            explanation:
              'When x = 5, the left side totals 2(5) + 4 = 14, perfectly balancing the 14 units on the right pan.',
            widget: {
              type: 'linear-balance',
              mode: 'balance',
              leftSlope: 2,
              leftConst: 4,
              rightConst: 14,
              minVal: 0,
              maxVal: 10,
              stepVal: 1,
              initialM: 2,
            },
          },
          {
            id: 'a1-s2',
            title: 'Three Blocks & Offset',
            prompt:
              'Now the left pan carries 3 blocks of weight x plus 2 units, opposed by 17 units on the right. Dial in the exact value of x.',
            hint: 'Remove 2 from both sides: 3x = 15. Divide 15 evenly across 3 blocks.',
            explanation:
              'At x = 5, 3(5) + 2 = 17. Maintaining equality means whatever operation you apply to one side must preserve the balance on the other.',
            widget: {
              type: 'linear-balance',
              mode: 'balance',
              leftSlope: 3,
              leftConst: 2,
              rightConst: 17,
              minVal: 0,
              maxVal: 10,
              stepVal: 1,
              initialM: 1,
            },
          },
        ],
      },
      {
        id: 'math-negatives',
        courseId: 'visual-algebra',
        index: 3,
        title: 'Negative Numbers',
        subtitle: 'Navigate below zero with signed directions and slopes',
        durationMinutes: 6,
        xpReward: 60,
        steps: [
          {
            id: 'mn-s1',
            title: 'Descending Below Zero',
            prompt:
              'A submarine starts at depth y = -1 and descends 2 units for every 1 unit forward, passing through (0, -1) and (2, -5) — wait, tune the sonar line through (0, 2) and (2, -2) using a negative slope!',
            hint: 'It crosses the y-axis at (0, 2) so b = 2, and drops 4 units over 2 horizontal units so m = -2.',
            explanation:
              'A negative slope m = -2 means y decreases by 2 every time x increases by 1: y = -2(2) + 2 = -2.',
            widget: {
              type: 'linear-balance',
              mode: 'slope',
              targetSlope: -2,
              targetIntercept: 2,
              targetPoints: [
                { x: 0, y: 2 },
                { x: 2, y: -2 },
              ],
              minVal: -4,
              maxVal: 5,
              stepVal: 1,
              initialM: 1,
              initialB: 0,
            },
          },
          {
            id: 'mn-s2',
            title: 'Ordering Signed Values',
            prompt:
              'Sort these signed temperatures from coldest (smallest) to warmest (largest) using at most 2 swaps.',
            hint: 'Remember: -12 is colder (smaller) than -4.',
            explanation:
              'On the number line, more negative numbers sit further left: -12 < -4 < 0 < 7.',
            widget: {
              type: 'sorting-lab',
              initialArray: [-4, -12, 7, 0],
              maxSwaps: 2,
              order: 'asc',
            },
          },
        ],
      },
      {
        id: 'algebra-2-slope',
        courseId: 'visual-algebra',
        index: 4,
        title: 'Coordinate Plane',
        subtitle: 'Steer y = mx + b directly through target coordinate landmarks',
        durationMinutes: 8,
        xpReward: 75,
        steps: [
          {
            id: 'a2-s1',
            title: 'Hit Both Waypoints',
            prompt:
              'Adjust slope (m) and y-intercept (b) so the line y = mx + b passes precisely through both highlighted points: (0, 1) and (2, 5).',
            hint: 'Since the line crosses the y-axis at (0, 1), b = 1. Moving right by 2 raises y by 4, so slope m = 4 / 2 = 2.',
            explanation:
              'Slope measures rise over run: (5 - 1) / (2 - 0) = 2. Combined with intercept b = 1, the unique line is y = 2x + 1.',
            widget: {
              type: 'linear-balance',
              mode: 'slope',
              targetSlope: 2,
              targetIntercept: 1,
              targetPoints: [
                { x: 0, y: 1 },
                { x: 2, y: 5 },
              ],
              minVal: -4,
              maxVal: 5,
              stepVal: 1,
              initialM: 0,
              initialB: 0,
            },
          },
          {
            id: 'a2-s2',
            title: 'Negative Rate of Change',
            prompt:
              'A descending drone passes through (0, 4) and lands at (4, 0). Tune m and b to chart its linear descent path.',
            hint: 'It starts at height 4 on the y-axis (b = 4) and drops 1 unit for every 1 unit forward (m = -1).',
            explanation:
              'With m = -1 and b = 4, the equation y = -x + 4 connects (0, 4) directly to (4, 0).',
            widget: {
              type: 'linear-balance',
              mode: 'slope',
              targetSlope: -1,
              targetIntercept: 4,
              targetPoints: [
                { x: 0, y: 4 },
                { x: 4, y: 0 },
              ],
              minVal: -4,
              maxVal: 5,
              stepVal: 1,
              initialM: 1,
              initialB: 1,
            },
          },
          {
            id: 'a2-s3',
            title: 'Vertex Symmetry of a Parabola',
            prompt:
              'The parabola y = (x - 3)² + 2 opens upward. At what x-coordinate does it reach its minimum height?',
            hint: 'A squared real number (x - 3)² can never be negative; its smallest possible value is 0.',
            explanation:
              'Setting (x - 3)² = 0 occurs at x = 3, giving the minimum vertex at (3, 2).',
            widget: {
              type: 'concept-check',
              visualDiagram: 'parabola',
              options: [
                { id: 'x3', label: 'x = 3', detail: 'Vertex sits at (3, 2)' },
                { id: 'xm3', label: 'x = -3', detail: 'Reflected across y-axis' },
                { id: 'x2', label: 'x = 2', detail: 'Matches vertical shift' },
                { id: 'x0', label: 'x = 0', detail: 'Origin symmetry' },
              ],
              correctOptionId: 'x3',
            },
          },
        ],
      },
      {
        id: 'math-percents',
        courseId: 'visual-algebra',
        index: 5,
        title: 'Percents',
        subtitle: 'Convert percentages into visual shares and scaling multipliers',
        durationMinutes: 6,
        xpReward: 65,
        steps: [
          {
            id: 'mp-s1',
            title: 'Visualizing 40%',
            prompt:
              'Out of 10 budget tokens, allocate Emerald tokens so they represent exactly 40% (2/5) of the total pool.',
            hint: '40% means 40 out of 100, which scales down to 4 out of 10.',
            explanation:
              '4 out of 10 tokens equals 4/10 = 2/5 = 40%.',
            widget: {
              type: 'probability-lab',
              totalItems: 10,
              targetNumerator: 2,
              targetDenominator: 5,
              itemALabel: 'Emerald',
              itemBLabel: 'Marigold',
              initialCountA: 1,
              draws: 1,
              withReplacement: true,
              questionTarget: 'singleA',
            },
          },
          {
            id: 'mp-s2',
            title: 'Successive Discounts Trap',
            prompt:
              'A jacket is discounted by 20%, and then an extra 25% off the reduced price is applied at checkout. What is the total combined discount?',
            hint: 'Multiply the remaining fractions: 0.80 × 0.75 = 0.60 remaining.',
            explanation:
              'Paying 80% then 75% of that leaves 0.80 × 0.75 = 0.60 (60% of the original price), which is a 40% total discount — not 45%!',
            widget: {
              type: 'concept-check',
              visualDiagram: 'bayes-grid',
              options: [
                { id: '40', label: '40% off', detail: '0.80 × 0.75 = 0.60 paid' },
                { id: '45', label: '45% off', detail: 'Adding percentages directly' },
                { id: '35', label: '35% off', detail: 'Underestimating compounding' },
                { id: '50', label: '50% off', detail: 'Half off' },
              ],
              correctOptionId: '40',
            },
          },
        ],
      },
      {
        id: 'algebra-3-modular',
        courseId: 'visual-algebra',
        index: 6,
        title: 'Proportional Reasoning',
        subtitle: 'Scale ratios, cycles, and balanced relationships effortlessly',
        durationMinutes: 7,
        xpReward: 70,
        steps: [
          {
            id: 'a3-s1',
            title: '12-Hour Clock Arithmetic',
            prompt:
              'If a clock reads 9:00 now, what hour will it show after 29 hours have passed? Compute (9 + 29) mod 12.',
            hint: '29 hours is two full 12-hour cycles (24 hours) plus 5 extra hours. Advance 5 hours from 9.',
            explanation:
              '9 + 29 = 38. Dividing 38 by 12 leaves a remainder of 2, so the clock reads 2:00.',
            widget: {
              type: 'concept-check',
              visualDiagram: 'modular-clock',
              options: [
                { id: '2', label: '2:00', detail: '38 ≡ 2 (mod 12)' },
                { id: '5', label: '5:00', detail: 'Remainder of 29 alone' },
                { id: '11', label: '11:00', detail: '2 hours past 9' },
                { id: '4', label: '4:00', detail: 'Off by 2 hours' },
              ],
              correctOptionId: '2',
            },
          },
          {
            id: 'a3-s2',
            title: 'Proportional Balance Scale',
            prompt:
              'Solve for the single-unit weight x where 4x + 1 = 29 on our balance beam.',
            hint: 'Subtract 1 from 29 to get 28, then divide 28 by 4.',
            explanation:
              '4(7) + 1 = 29, so x = 7 restores perfect equilibrium.',
            widget: {
              type: 'linear-balance',
              mode: 'balance',
              leftSlope: 4,
              leftConst: 1,
              rightConst: 29,
              minVal: 0,
              maxVal: 10,
              stepVal: 1,
              initialM: 3,
            },
          },
        ],
      },
    ],
  },
  {
    id: 'probability-data',
    title: 'Data Analysis',
    tagline: 'Know your stuff in probability and data analysis',
    description:
      'Explore distributions, probability in data, clustering, regression lines, and Bayesian prediction by manipulating live data models.',
    subject: 'Data & Science',
    difficulty: 'Intermediate',
    imageUrl: '/src/assets/images/course_probability_data_1796699043372.jpg',
    accentColor: '#F97316',
    lessons: [
      {
        id: 'data-visual',
        courseId: 'probability-data',
        index: 1,
        title: 'Exploring Data Visually',
        subtitle: 'Spot medians, order distributions, and read visual charts',
        durationMinutes: 6,
        xpReward: 60,
        steps: [
          {
            id: 'dv-s1',
            title: 'Ordering Samples to Find the Median',
            prompt:
              'To read the exact median of a dataset, sort these 5 daily measurements from smallest to largest in at most 2 swaps.',
            hint: 'Swap 18 with 9, then place 24 before 31.',
            explanation:
              'Once sorted as [9, 14, 18, 24, 31], the middle value (median = 18) pops out immediately.',
            widget: {
              type: 'sorting-lab',
              initialArray: [18, 14, 9, 31, 24],
              maxSwaps: 2,
              order: 'asc',
            },
          },
          {
            id: 'dv-s2',
            title: 'Outliers: Mean vs. Median',
            prompt:
              'Five startups have revenues [$1M, $2M, $2M, $3M, $92M]. Which summary statistic best represents a typical startup in this sample?',
            hint: 'The mean is $20M, higher than 4 of the 5 companies!',
            explanation:
              'The median ($2M) resists extreme outliers, whereas the arithmetic mean ($20M) is heavily skewed by the single $92M outlier.',
            widget: {
              type: 'concept-check',
              visualDiagram: 'bayes-grid',
              options: [
                { id: 'median', label: 'Median ($2M)', detail: 'Robust against extreme outliers' },
                { id: 'mean', label: 'Mean ($20M)', detail: 'Pulled upward by $92M' },
                { id: 'max', label: 'Maximum ($92M)', detail: 'Only reflects the largest point' },
                { id: 'range', label: 'Range ($91M)', detail: 'Measures spread, not center' },
              ],
              correctOptionId: 'median',
            },
          },
        ],
      },
      {
        id: 'prob-1-urns',
        courseId: 'probability-data',
        index: 2,
        title: 'Probability in Data',
        subtitle: 'Tune an interactive urn to hit exact compound probability targets',
        durationMinutes: 7,
        xpReward: 70,
        steps: [
          {
            id: 'p1-s1',
            title: 'Independent Draws With Replacement',
            prompt:
              'An urn contains 8 spheres (Emerald and Marigold). You draw 2 spheres WITH replacement. Adjust the number of Emerald spheres so the probability of drawing Emerald twice in a row is exactly 1/4 (25%).',
            hint: 'With replacement, P(two Emerald) = (E / 8)². For (E / 8)² = 1/4, you need E / 8 = 1/2.',
            explanation:
              'With 4 Emerald spheres out of 8, each independent draw has probability 1/2. Multiplying gives (1/2) × (1/2) = 1/4.',
            widget: {
              type: 'probability-lab',
              totalItems: 8,
              targetNumerator: 1,
              targetDenominator: 4,
              itemALabel: 'Emerald',
              itemBLabel: 'Marigold',
              initialCountA: 2,
              draws: 2,
              withReplacement: true,
              questionTarget: 'bothA',
            },
          },
          {
            id: 'p1-s2',
            title: 'Dependent Draws Without Replacement',
            prompt:
              'Now draw 2 spheres WITHOUT putting the first back from a jar of 6 spheres. Set the Emerald count so P(both Emerald) equals exactly 1/5 (20%).',
            hint: 'Without replacement, P = (E/6) × ((E-1)/5). Try E = 3: (3/6) × (2/5) = 6/30 = 1/5.',
            explanation:
              'Because the first Emerald is removed, only 2 Emerald remain among 5 spheres. Thus (3/6) × (2/5) = 6/30 = 1/5 (20%).',
            widget: {
              type: 'probability-lab',
              totalItems: 6,
              targetNumerator: 1,
              targetDenominator: 5,
              itemALabel: 'Emerald',
              itemBLabel: 'Marigold',
              initialCountA: 1,
              draws: 2,
              withReplacement: false,
              questionTarget: 'bothA',
            },
          },
        ],
      },
      {
        id: 'data-clustering',
        courseId: 'probability-data',
        index: 3,
        title: 'Clustering & Classification',
        subtitle: 'Group nearby observations and trace nearest-neighbor paths',
        durationMinutes: 7,
        xpReward: 75,
        steps: [
          {
            id: 'dc-s1',
            title: 'Minimum-Distance Cluster Chain',
            prompt:
              'In single-linkage clustering, we connect data points along the lowest-distance bridges. Trace the minimum-cost path from S to T (optimal distance = 6).',
            hint: 'Route along S → B → C → T rather than taking the long jump through A.',
            explanation:
              'S → B (1) → C (2) → T (3) sums to 6, capturing the tightest cluster bridge.',
            widget: {
              type: 'shortest-path',
              startId: 'S',
              endId: 'T',
              optimalCost: 6,
              nodes: [
                { id: 'S', label: 'S', x: 70, y: 120 },
                { id: 'A', label: 'A', x: 240, y: 48 },
                { id: 'B', label: 'B', x: 185, y: 190 },
                { id: 'C', label: 'C', x: 335, y: 170 },
                { id: 'T', label: 'T', x: 450, y: 112 },
              ],
              edges: [
                { from: 'S', to: 'A', weight: 4 },
                { from: 'A', to: 'T', weight: 4 },
                { from: 'S', to: 'B', weight: 1 },
                { from: 'B', to: 'C', weight: 2 },
                { from: 'C', to: 'T', weight: 3 },
                { from: 'B', to: 'A', weight: 4 },
              ],
            },
          },
        ],
      },
      {
        id: 'data-regression',
        courseId: 'probability-data',
        index: 4,
        title: 'Regression',
        subtitle: 'Fit linear trend lines directly through observed scatter points',
        durationMinutes: 7,
        xpReward: 75,
        steps: [
          {
            id: 'dr-s1',
            title: 'Fitting a Linear Trend',
            prompt:
              'Fit the regression line y = mx + b directly through the two observed cluster centroids at (0, 2) and (2, 4).',
            hint: 'The baseline intercept at x = 0 is b = 2, and y grows by 1 for each unit of x (m = 1).',
            explanation:
              'With slope m = 1 and intercept b = 2, y = x + 2 passes cleanly through both centroids with zero residual error.',
            widget: {
              type: 'linear-balance',
              mode: 'slope',
              targetSlope: 1,
              targetIntercept: 2,
              targetPoints: [
                { x: 0, y: 2 },
                { x: 2, y: 4 },
              ],
              minVal: -4,
              maxVal: 5,
              stepVal: 1,
              initialM: 0,
              initialB: 0,
            },
          },
        ],
      },
      {
        id: 'prob-2-bayes',
        courseId: 'probability-data',
        index: 5,
        title: 'Predicting with Probability',
        subtitle: 'Why rare events flip intuition when testing imperfect signals',
        durationMinutes: 8,
        xpReward: 80,
        steps: [
          {
            id: 'p2-s1',
            title: 'The Rare Condition Paradox',
            prompt:
              'In a population of 1,000 people, 10 actually have a rare trait. A sensor detects all 10 true cases, but also triggers false positives on 50 of the 990 healthy people. If a random person tests positive, what is the chance they actually have the trait?',
            hint: 'Count total positive results: 10 true positives + 50 false positives = 60 total positives.',
            explanation:
              'Out of 60 positive results, only 10 are true positives: 10 / 60 = 1/6 (about 16.7%). Base rates matter enormously!',
            widget: {
              type: 'concept-check',
              visualDiagram: 'bayes-grid',
              options: [
                { id: '16', label: '10 / 60 (16.7%)', detail: 'True positives divided by all positives' },
                { id: '95', label: '95.0%', detail: 'Confusing sensitivity with posterior' },
                { id: '50', label: '50.0%', detail: 'Equal chance either way' },
                { id: '1', label: '1.0%', detail: 'Ignoring the positive test result' },
              ],
              correctOptionId: '16',
            },
          },
          {
            id: 'p2-s2',
            title: 'Calibrating Prior Odds',
            prompt:
              'Configure this 10-sphere jar for a single draw so the prior probability of drawing Emerald is exactly 3/5 (60%).',
            hint: '3/5 of 10 spheres equals 6 Emerald spheres.',
            explanation:
              '6 out of 10 reduces directly to 3/5 (60%). Visual frequency counts make priors effortless to reason about.',
            widget: {
              type: 'probability-lab',
              totalItems: 10,
              targetNumerator: 3,
              targetDenominator: 5,
              itemALabel: 'Emerald',
              itemBLabel: 'Marigold',
              initialCountA: 3,
              draws: 1,
              withReplacement: true,
              questionTarget: 'singleA',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'physics-motion',
    title: 'Science',
    tagline: 'See the science in the world around you',
    description:
      'Analyze motion, gears, electrical circuits, digital logic, science puzzles, and quantum states through tactile physical models.',
    subject: 'Data & Science',
    difficulty: 'Foundational',
    svgMotif: 'physics',
    accentColor: '#EAB308',
    lessons: [
      {
        id: 'phys-1-velocity',
        courseId: 'physics-motion',
        index: 1,
        title: 'Scientific Thinking',
        subtitle: 'Interpret velocity, gears, and inertia on live axes',
        durationMinutes: 6,
        xpReward: 65,
        steps: [
          {
            id: 'ph1-s1',
            title: 'Chart Constant Velocity',
            prompt:
              'A glider starts at position y = 2 meters at t = 0 and travels at a steady velocity of 1 m/s, reaching (3, 5). Set slope (velocity m) and starting position (b) to match its trajectory.',
            hint: 'Starting position at t = 0 is b = 2. Velocity is rise/run = (5 - 2)/3 = 1.',
            explanation:
              'On a position-time graph, the slope m is literally velocity (1 m/s) and the vertical intercept b is initial position (2 m).',
            widget: {
              type: 'linear-balance',
              mode: 'slope',
              targetSlope: 1,
              targetIntercept: 2,
              targetPoints: [
                { x: 0, y: 2 },
                { x: 3, y: 5 },
              ],
              minVal: -4,
              maxVal: 5,
              stepVal: 1,
              initialM: 0,
              initialB: 0,
            },
          },
          {
            id: 'ph1-s2',
            title: 'Net Force & Constant Speed',
            prompt:
              'A deep-space probe drifts frictionlessly at 12 km/s in a straight line. What net force is required to keep it moving at that exact velocity?',
            hint: 'Recall Newton’s First Law: acceleration requires net force, not constant velocity.',
            explanation:
              'Zero net force! Without friction or drag, inertia maintains constant velocity indefinitely unless an external net force accelerates it.',
            widget: {
              type: 'concept-check',
              visualDiagram: 'force-vector',
              options: [
                { id: 'zero', label: '0 N (Zero net force)', detail: 'Constant velocity means zero acceleration' },
                { id: 'const', label: '12 N forward', detail: 'Proportional to speed' },
                { id: 'inc', label: 'Steadily increasing thrust', detail: 'To overcome vacuum' },
                { id: 'rev', label: '12 N backward', detail: 'To prevent speeding up' },
              ],
              correctOptionId: 'zero',
            },
          },
        ],
      },
      {
        id: 'phys-2-torque',
        courseId: 'physics-motion',
        index: 2,
        title: 'Circuits',
        subtitle: 'Balance voltage, torque, and electrical current pathways',
        durationMinutes: 7,
        xpReward: 70,
        steps: [
          {
            id: 'ph2-s1',
            title: 'Series Switch Circuit',
            prompt:
              'Two switches wired in series behave like an AND circuit: current reaches the lamp (1) only when both switches are closed. Light up the lamp!',
            hint: 'Close both Switch A and Switch B so current completes the loop.',
            explanation:
              'In a series circuit, electricity has only one path, so every switch in series must be ON (1) to complete the circuit.',
            widget: {
              type: 'logic-circuit',
              inputLabels: ['A', 'B'],
              initialInputs: { A: true, B: false },
              gates: [{ id: 'G1', type: 'AND', inputs: ['A', 'B'], label: 'AND' }],
              outputGateId: 'G1',
              targetOutput: true,
            },
          },
          {
            id: 'ph2-s2',
            title: 'Balancing Torque & Loads',
            prompt:
              'A lever applies 3× leverage to counterweight mass x plus a 5 N bracket on the left, countering a 23 N load on the right. Find mass x for zero net torque.',
            hint: 'Set 3x + 5 = 23 → 3x = 18 → x = 6.',
            explanation:
              'At x = 6, left torque equals 3(6) + 5 = 23 N·m, matching the 23 N·m load on the right side for rotational equilibrium.',
            widget: {
              type: 'linear-balance',
              mode: 'balance',
              leftSlope: 3,
              leftConst: 5,
              rightConst: 23,
              minVal: 0,
              maxVal: 10,
              stepVal: 1,
              initialM: 2,
            },
          },
        ],
      },
      {
        id: 'sci-digital-circuits',
        courseId: 'physics-motion',
        index: 3,
        title: 'Digital Circuits',
        subtitle: 'Wire binary gates to power switches and control logic',
        durationMinutes: 7,
        xpReward: 75,
        steps: [
          {
            id: 'sdc-s1',
            title: 'Two-Way Hallway Light (XOR)',
            prompt:
              'A hallway light controlled by downstairs switch A and upstairs switch B turns ON whenever the two switches are in opposite positions (A XOR B = 1). Turn the lamp ON using at most 1 active switch.',
            hint: 'Leave one switch ON and turn the other OFF so A and B disagree.',
            explanation:
              'Real two-way hallway switches implement XOR logic: flipping either switch always toggles the light state.',
            widget: {
              type: 'logic-circuit',
              inputLabels: ['A', 'B'],
              initialInputs: { A: true, B: true },
              gates: [{ id: 'G1', type: 'XOR', inputs: ['A', 'B'], label: 'XOR' }],
              outputGateId: 'G1',
              targetOutput: true,
              maxActiveInputs: 1,
            },
          },
        ],
      },
      {
        id: 'sci-puzzles',
        courseId: 'physics-motion',
        index: 4,
        title: 'Science Puzzles',
        subtitle: 'Solve surprising everyday physics and equilibrium mysteries',
        durationMinutes: 6,
        xpReward: 70,
        steps: [
          {
            id: 'sp-s1',
            title: 'The Counterweight Riddle',
            prompt:
              'Four identical bronze weights plus a 3-unit hook balance against 27 units on the opposing pan. What is the weight x of one bronze block?',
            hint: 'Subtract 3 from 27 to get 24, then divide across 4 blocks.',
            explanation:
              '4(6) + 3 = 27, so each bronze block weighs exactly 6 units.',
            widget: {
              type: 'linear-balance',
              mode: 'balance',
              leftSlope: 4,
              leftConst: 3,
              rightConst: 27,
              minVal: 0,
              maxVal: 10,
              stepVal: 1,
              initialM: 2,
            },
          },
        ],
      },
      {
        id: 'sci-quantum',
        courseId: 'physics-motion',
        index: 5,
        title: 'Quantum Computing',
        subtitle: 'Encode qubits, measurement probabilities, and reversible gates',
        durationMinutes: 8,
        xpReward: 90,
        steps: [
          {
            id: 'sq-s1',
            title: 'Measuring a Qubit State',
            prompt:
              'A qubit in equal superposition collapses to |0⟩ or |1⟩ with 50% probability each. Configure an 8-outcome probability register so the chance of measuring |1⟩ twice in a row (with replacement) is 1/4.',
            hint: 'Set 4 of the 8 outcomes to Emerald (|1⟩) so each measurement has probability 1/2.',
            explanation:
              'Two independent measurements of a 50/50 qubit produce |11⟩ with probability (1/2)² = 1/4 = 25%.',
            widget: {
              type: 'probability-lab',
              totalItems: 8,
              targetNumerator: 1,
              targetDenominator: 4,
              itemALabel: '|1⟩ State',
              itemBLabel: '|0⟩ State',
              initialCountA: 2,
              draws: 2,
              withReplacement: true,
              questionTarget: 'bothA',
            },
          },
          {
            id: 'sq-s2',
            title: 'Encoding a 4-Qubit Basis State',
            prompt:
              'A 4-qubit quantum register collapses to the classical basis state |1011⟩. Encode decimal 11 in this 4-bit register.',
            hint: '11 = 8 + 2 + 1, which corresponds to bits 1-0-1-1.',
            explanation:
              '8 + 0 + 2 + 1 = 11 (binary 1011). Quantum algorithms interfere amplitudes across all 2⁴ = 16 basis states simultaneously before measurement.',
            widget: {
              type: 'binary-register',
              bitCount: 4,
              targetDecimal: 11,
              initialBits: [0, 0, 0, 0],
              showHex: true,
              contextLabel: '4-Qubit Measurement Register',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'computer-science',
    title: 'Programming & CS',
    tagline: 'Speak the language of computers',
    description:
      'Step inside the machine: flip bits in live hardware registers, sort arrays within strict swap budgets, and trace shortest-path routing.',
    subject: 'Computer Science',
    difficulty: 'Intermediate',
    imageUrl: '/src/assets/images/course_computer_science_1796699043075.jpg',
    accentColor: '#A855F7',
    lessons: [
      {
        id: 'cs-1-binary',
        courseId: 'computer-science',
        index: 1,
        title: 'Counting in Base 2',
        subtitle: 'Encode decimal numbers directly in an interactive 8-bit register',
        durationMinutes: 6,
        xpReward: 65,
        steps: [
          {
            id: 'cs1-s1',
            title: 'Encode the Number 42',
            prompt:
              'Each bit position represents a power of 2 (from 128 down to 1). Toggle the bits in this 8-bit register so its decimal value equals exactly 42.',
            hint: 'Break 42 into powers of 2: 32 + 8 + 2 = 42.',
            explanation:
              'Turning on the 32, 8, and 2 bits yields 00101010 in binary (0x2A in hexadecimal), totaling 42.',
            widget: {
              type: 'binary-register',
              bitCount: 8,
              targetDecimal: 42,
              initialBits: [0, 0, 0, 0, 0, 0, 0, 0],
              showHex: true,
              contextLabel: '8-Bit Unsigned Integer',
            },
          },
          {
            id: 'cs1-s2',
            title: 'Power-of-Two Boundary (127)',
            prompt:
              'What happens when every bit below 128 is turned ON? Configure the register to represent 127 — the largest positive 8-bit signed integer.',
            hint: '127 is 128 - 1, which means the 128 bit is 0 and all seven lower bits (64, 32, 16, 8, 4, 2, 1) are 1.',
            explanation:
              'The sum of 2⁰ + 2¹ + ... + 2⁶ always equals 2⁷ - 1 = 127 (01111111 in binary, 0x7F in hex).',
            widget: {
              type: 'binary-register',
              bitCount: 8,
              targetDecimal: 127,
              initialBits: [1, 0, 0, 0, 0, 0, 0, 0],
              showHex: true,
              contextLabel: 'Signed Int8 Max (0x7F)',
            },
          },
        ],
      },
      {
        id: 'cs-2-sorting',
        courseId: 'computer-science',
        index: 2,
        title: 'Sorting & Swap Efficiency',
        subtitle: 'Sort arrays interactively inside minimal swap budgets',
        durationMinutes: 8,
        xpReward: 80,
        steps: [
          {
            id: 'cs2-s1',
            title: 'Minimal-Swap Ordering',
            prompt:
              'Click any two tiles to swap their positions. Sort this array into ascending order (smallest to largest) using at most 3 swaps.',
            hint: 'Place the smallest element (3) in slot 0 first, then fix the remaining out-of-place pair.',
            explanation:
              'Selection sort finds each minimum and places it in one direct swap. With 4 items, at most 3 swaps are ever needed to sort any permutation.',
            widget: {
              type: 'sorting-lab',
              initialArray: [14, 3, 21, 8],
              maxSwaps: 3,
              order: 'asc',
            },
          },
          {
            id: 'cs2-s2',
            title: 'Asymptotic Scaling (Big-O)',
            prompt:
              'An algorithm splits a sorted list of 1,024 items in half at every step (Binary Search). Roughly how many comparisons are needed in the worst case?',
            hint: 'Count how many times you can divide 1,024 by 2 before reaching 1: 2¹⁰ = 1,024.',
            explanation:
              'Binary search runs in O(log₂ n) time. Because log₂(1024) = 10, it takes at most 10–11 steps instead of 1,024!',
            widget: {
              type: 'concept-check',
              visualDiagram: 'big-o',
              options: [
                { id: '10', label: 'About 10 steps', detail: 'O(log₂ n) halving' },
                { id: '32', label: 'About 32 steps', detail: 'O(√n) scaling' },
                { id: '512', label: 'About 512 steps', detail: 'Half of linear scan' },
                { id: '1024', label: '1,024 steps', detail: 'O(n) linear scan' },
              ],
              correctOptionId: '10',
            },
          },
        ],
      },
      {
        id: 'cs-3-paths',
        courseId: 'computer-science',
        index: 3,
        title: 'Shortest-Path Routing',
        subtitle: 'Discover Dijkstra’s greedy frontier on weighted networks',
        durationMinutes: 9,
        xpReward: 85,
        steps: [
          {
            id: 'cs3-s1',
            title: 'Minimum Latency Route',
            prompt:
              'Click connected router nodes step by step from S to T to find the route with the lowest total latency (optimal cost = 7).',
            hint: 'Compare the upper hop S → A → T against the central relay S → B → C → T.',
            explanation:
              'Even though S → B → C → T has more hops (3 edges), its total weight 2 + 2 + 3 = 7 beats the direct 2-hop path S → A → T (4 + 5 = 9).',
            widget: {
              type: 'shortest-path',
              startId: 'S',
              endId: 'T',
              optimalCost: 7,
              nodes: [
                { id: 'S', label: 'S', x: 70, y: 120 },
                { id: 'A', label: 'A', x: 220, y: 50 },
                { id: 'B', label: 'B', x: 185, y: 185 },
                { id: 'C', label: 'C', x: 330, y: 175 },
                { id: 'T', label: 'T', x: 450, y: 115 },
              ],
              edges: [
                { from: 'S', to: 'A', weight: 4 },
                { from: 'S', to: 'B', weight: 2 },
                { from: 'A', to: 'T', weight: 5 },
                { from: 'A', to: 'C', weight: 4 },
                { from: 'B', to: 'C', weight: 2 },
                { from: 'C', to: 'T', weight: 3 },
              ],
            },
          },
          {
            id: 'cs3-s2',
            title: 'Avoid the Greedy Trap',
            prompt:
              'Find the shortest path from S to T in this weighted network (optimal cost = 9). Watch out for cheap first edges that lead into costly bottlenecks!',
            hint: 'S → A costs only 1, but A → T costs 10. Check S → B → C → T instead.',
            explanation:
              'Dijkstra’s algorithm always expands the node with the smallest cumulative distance from S, guaranteeing it finds S → B → C → T (3 + 2 + 4 = 9) instead of the greedy trap.',
            widget: {
              type: 'shortest-path',
              startId: 'S',
              endId: 'T',
              optimalCost: 9,
              nodes: [
                { id: 'S', label: 'S', x: 65, y: 125 },
                { id: 'A', label: 'A', x: 225, y: 45 },
                { id: 'B', label: 'B', x: 190, y: 195 },
                { id: 'C', label: 'C', x: 335, y: 145 },
                { id: 'T', label: 'T', x: 455, y: 105 },
              ],
              edges: [
                { from: 'S', to: 'A', weight: 1 },
                { from: 'A', to: 'T', weight: 10 },
                { from: 'S', to: 'B', weight: 3 },
                { from: 'B', to: 'C', weight: 2 },
                { from: 'C', to: 'T', weight: 4 },
                { from: 'A', to: 'C', weight: 8 },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'python-track',
    title: 'Python',
    tagline: 'Translate ideas into powerful code',
    description:
      'Master Python conditionals, list transformations, loops, and algorithmic problem solving by tracing live logic and data mutations.',
    subject: 'Computer Science',
    difficulty: 'Foundational',
    accentColor: '#A855F7',
    lessons: [
      {
        id: 'py-1-variables',
        courseId: 'python-track',
        index: 1,
        title: 'Variables & Conditionals',
        subtitle: 'Evaluate boolean expressions and if/else guards in Python',
        durationMinutes: 6,
        xpReward: 65,
        steps: [
          {
            id: 'py1-s1',
            title: 'Python Boolean Guard',
            prompt:
              'A Python access check reads: `if is_admin and not is_locked:`. Configure inputs A (is_admin) and B (is_locked) so the guard evaluates to True (1).',
            hint: 'is_admin (A) must be True (1), and is_locked (B) must be False (0) so `not is_locked` is True.',
            explanation:
              'In Python, `True and not False` evaluates to `True`. Short-circuit boolean guards are the backbone of clean control flow.',
            widget: {
              type: 'logic-circuit',
              inputLabels: ['A', 'B'],
              initialInputs: { A: false, B: true },
              gates: [
                { id: 'G1', type: 'NOT', inputs: ['B'], label: 'NOT' },
                { id: 'G2', type: 'AND', inputs: ['A', 'G1'], label: 'AND' },
              ],
              outputGateId: 'G2',
              targetOutput: true,
            },
          },
          {
            id: 'py1-s2',
            title: 'Trace List Slicing',
            prompt:
              'Given `nums = [10, 20, 30, 40, 50]`, what does `nums[1:4]` return in Python?',
            hint: 'Python slices include the start index (1) and stop right BEFORE the end index (4).',
            explanation:
              'Index 1 is 20, index 2 is 30, index 3 is 40, and index 4 is excluded — producing `[20, 30, 40]`.',
            widget: {
              type: 'concept-check',
              visualDiagram: 'big-o',
              options: [
                { id: '20-40', label: '[20, 30, 40]', detail: 'Indices 1, 2, 3 (half-open slice)' },
                { id: '10-40', label: '[10, 20, 30, 40]', detail: 'Starts at index 0' },
                { id: '20-50', label: '[20, 30, 40, 50]', detail: 'Includes end index 4' },
                { id: '10-30', label: '[10, 20, 30]', detail: 'First three items' },
              ],
              correctOptionId: '20-40',
            },
          },
        ],
      },
      {
        id: 'py-2-loops',
        courseId: 'python-track',
        index: 2,
        title: 'Loops & Lists',
        subtitle: 'Reorder Python lists in-place and trace iteration counts',
        durationMinutes: 7,
        xpReward: 70,
        steps: [
          {
            id: 'py2-s1',
            title: 'In-Place List Swap',
            prompt:
              'Python lets you swap list elements in one line: `arr[i], arr[j] = arr[j], arr[i]`. Sort this list ascending using at most 2 tuple swaps.',
            hint: 'Swap (9, 2) and (15, 6) in two clean moves.',
            explanation:
              'Two disjoint swaps sort `[9, 2, 15, 6]` into `[2, 6, 9, 15]` without needing any temporary variable in Python.',
            widget: {
              type: 'sorting-lab',
              initialArray: [9, 2, 15, 6],
              maxSwaps: 3,
              order: 'asc',
            },
          },
        ],
      },
      {
        id: 'py-3-functions',
        courseId: 'python-track',
        index: 3,
        title: 'Functions & Algorithms',
        subtitle: 'Encode flags and model recursive & linear functions',
        durationMinutes: 8,
        xpReward: 80,
        steps: [
          {
            id: 'py3-s1',
            title: 'Bitmask Permission Flags',
            prompt:
              'Python bitwise flags pack READ (4), WRITE (2), and EXEC (1) into one integer. Flip bits in this 4-bit register to encode `READ | EXEC` (decimal 5).',
            hint: 'Turn on the 4-bit and the 1-bit: 4 + 1 = 5.',
            explanation:
              '0101 in binary equals 5 (`0b0101`), representing `READ | EXEC` cleanly in a single integer.',
            widget: {
              type: 'binary-register',
              bitCount: 4,
              targetDecimal: 5,
              initialBits: [0, 0, 0, 0],
              showHex: true,
              contextLabel: 'Python Bitmask (0b0101)',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'logic-circuits',
    title: 'Technology',
    tagline: 'Deepen your knowledge of how things work',
    description:
      'Build intuition for deductive logic, truth tables, and multi-gate digital architectures inside real silicon processors.',
    subject: 'Logic',
    difficulty: 'Foundational',
    imageUrl: '/src/assets/images/course_logic_circuits_1796699040545.jpg',
    accentColor: '#9333EA',
    lessons: [
      {
        id: 'logic-1-gates',
        courseId: 'logic-circuits',
        index: 1,
        title: 'Foundations of Boolean Gates',
        subtitle: 'Explore AND, OR, and NOT signals in live circuits',
        durationMinutes: 6,
        xpReward: 60,
        steps: [
          {
            id: 'l1-s1',
            title: 'Signal Conjunction (AND)',
            prompt:
              'An AND gate only emits a HIGH (1) signal when every input connected to it is active. Flip the switches below so the final lamp lights up.',
            hint: 'Both Input A and Input B must be switched ON (1) for the AND gate to pass a HIGH signal.',
            explanation:
              'Because the AND gate requires all inputs to be true simultaneously, turning both A and B ON produces 1 AND 1 = 1.',
            widget: {
              type: 'logic-circuit',
              inputLabels: ['A', 'B'],
              initialInputs: { A: true, B: false },
              gates: [{ id: 'G1', type: 'AND', inputs: ['A', 'B'], label: 'AND' }],
              outputGateId: 'G1',
              targetOutput: true,
            },
          },
          {
            id: 'l1-s2',
            title: 'Inverting a Signal (NOT)',
            prompt:
              'This safety interlock runs Input A into an AND gate alongside NOT(B). Configure A and B so the output activates (1).',
            hint: 'NOT(B) outputs 1 only when B is OFF (0). Keep A ON and turn B OFF.',
            explanation:
              'With A = 1 and B = 0, the NOT gate inverts B to 1. The final AND gate receives (1, 1) and outputs 1.',
            widget: {
              type: 'logic-circuit',
              inputLabels: ['A', 'B'],
              initialInputs: { A: false, B: true },
              gates: [
                { id: 'G1', type: 'NOT', inputs: ['B'], label: 'NOT' },
                { id: 'G2', type: 'AND', inputs: ['A', 'G1'], label: 'AND' },
              ],
              outputGateId: 'G2',
              targetOutput: true,
            },
          },
          {
            id: 'l1-s3',
            title: 'De Morgan Equivalence',
            prompt:
              'A warning alarm sounds unless BOTH sensors A and B are offline. Which logical expression matches "NOT (A OR B)"?',
            hint: 'Think about what must be true for neither A nor B to trigger: A must be false AND B must be false.',
            explanation:
              'By De Morgan’s Law, NOT(A OR B) is logically identical to (NOT A) AND (NOT B). Negating a union flips OR into AND.',
            widget: {
              type: 'concept-check',
              visualDiagram: 'venn-logic',
              options: [
                { id: 'opt-a', label: '(NOT A) AND (NOT B)', detail: 'Both A and B must be false' },
                { id: 'opt-b', label: '(NOT A) OR (NOT B)', detail: 'At least one is false' },
                { id: 'opt-c', label: 'A XOR B', detail: 'Exactly one input is true' },
                { id: 'opt-d', label: 'A AND (NOT B)', detail: 'Only A is true' },
              ],
              correctOptionId: 'opt-a',
            },
          },
        ],
      },
      {
        id: 'logic-2-xor',
        courseId: 'logic-circuits',
        index: 2,
        title: 'Exclusive Logic & Parity',
        subtitle: 'Combine XOR and AND gates to construct a binary half-adder',
        durationMinutes: 8,
        xpReward: 75,
        steps: [
          {
            id: 'l2-s1',
            title: 'Exclusive Disjunction (XOR)',
            prompt:
              'An XOR gate outputs 1 only when its two inputs disagree. Toggle the switches using at most 1 active input so the output lamp turns ON.',
            hint: 'Since XOR triggers when inputs differ, turn exactly one of A or B ON while leaving the other OFF.',
            explanation:
              'XOR stands for Exclusive OR: (1, 0) and (0, 1) both yield 1, while matching inputs (0, 0) and (1, 1) yield 0.',
            widget: {
              type: 'logic-circuit',
              inputLabels: ['A', 'B'],
              initialInputs: { A: true, B: true },
              gates: [{ id: 'G1', type: 'XOR', inputs: ['A', 'B'], label: 'XOR' }],
              outputGateId: 'G1',
              targetOutput: true,
              maxActiveInputs: 1,
            },
          },
          {
            id: 'l2-s2',
            title: 'Three-Input Parity Cascade',
            prompt:
              'Two chained XOR gates detect odd parity across A, B, and C. Switch inputs so the cascade outputs 1 while using at most 1 active switch.',
            hint: 'An odd number of active inputs (1 or 3) activates a chained XOR tree. Turn on just one switch.',
            explanation:
              'Chained XOR gates compute parity: 1 active input makes (A XOR B) XOR C evaluate to 1. CPUs use this exact circuit for error checking.',
            widget: {
              type: 'logic-circuit',
              inputLabels: ['A', 'B', 'C'],
              initialInputs: { A: true, B: true, C: false },
              gates: [
                { id: 'G1', type: 'XOR', inputs: ['A', 'B'], label: 'XOR' },
                { id: 'G2', type: 'XOR', inputs: ['G1', 'C'], label: 'XOR' },
              ],
              outputGateId: 'G2',
              targetOutput: true,
              maxActiveInputs: 1,
            },
          },
          {
            id: 'l2-s3',
            title: 'Half-Adder Carry Signal',
            prompt:
              'When adding two single bits A + B in binary, XOR gives the Sum bit. Which gate computes the Carry bit (1 only when both A and B are 1)?',
            hint: '1 + 1 = 10 in binary: Sum is 0 and Carry is 1. Every other combination has Carry = 0.',
            explanation:
              'Only 1 + 1 overflows a single bit column, so Carry = A AND B. Pairing an XOR gate with an AND gate forms a complete binary half-adder.',
            widget: {
              type: 'concept-check',
              visualDiagram: 'venn-logic',
              options: [
                { id: 'and', label: 'AND gate', detail: 'Outputs 1 only when A = 1 and B = 1' },
                { id: 'or', label: 'OR gate', detail: 'Outputs 1 when A = 1 or B = 1' },
                { id: 'nand', label: 'NAND gate', detail: 'Outputs 0 only when both are 1' },
                { id: 'not', label: 'NOT gate', detail: 'Inverts a single input' },
              ],
              correctOptionId: 'and',
            },
          },
        ],
      },
      {
        id: 'logic-3-universal',
        courseId: 'logic-circuits',
        index: 3,
        title: 'Universal NAND Architecture',
        subtitle: 'See why every modern processor can be built from NAND gates alone',
        durationMinutes: 9,
        xpReward: 85,
        steps: [
          {
            id: 'l3-s1',
            title: 'NAND Behavior Lab',
            prompt:
              'A NAND gate outputs 1 unless ALL inputs are 1. Here two NAND gates feed a final OR gate. Configure A, B, and C so the final output drops to 0.',
            hint: 'For an OR gate to output 0, BOTH of its inputs must be 0. Make both NAND gates output 0 by turning all inputs ON.',
            explanation:
              'Turning A, B, and C all ON forces both NAND gates to output 0. With (0, 0) entering the OR gate, the output finally becomes 0.',
            widget: {
              type: 'logic-circuit',
              inputLabels: ['A', 'B', 'C'],
              initialInputs: { A: true, B: false, C: false },
              gates: [
                { id: 'G1', type: 'NAND', inputs: ['A', 'B'], label: 'NAND' },
                { id: 'G2', type: 'NAND', inputs: ['B', 'C'], label: 'NAND' },
                { id: 'G3', type: 'OR', inputs: ['G1', 'G2'], label: 'OR' },
              ],
              outputGateId: 'G3',
              targetOutput: false,
            },
          },
          {
            id: 'l3-s2',
            title: 'Constructing NOT from NAND',
            prompt:
              'If you wire the same input signal X into BOTH terminals of a two-input NAND gate, what logical function does it perform?',
            hint: 'Test both cases: when X = 1, NAND(1, 1) = 0. When X = 0, NAND(0, 0) = 1.',
            explanation:
              'NAND(X, X) flips 1 to 0 and 0 to 1 — it behaves identically to a NOT gate. From NOT and NAND, you can synthesize AND, OR, and XOR.',
            widget: {
              type: 'concept-check',
              visualDiagram: 'venn-logic',
              options: [
                { id: 'not', label: 'NOT(X)', detail: 'Inverts X every time' },
                { id: 'id', label: 'Identity (X)', detail: 'Passes X unchanged' },
                { id: 'zero', label: 'Constant 0', detail: 'Always outputs LOW' },
                { id: 'one', label: 'Constant 1', detail: 'Always outputs HIGH' },
              ],
              correctOptionId: 'not',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'graph-theory',
    title: 'Mind-Bending Math',
    tagline: 'Stretch your mind to infinity',
    description:
      'Explore graph networks, spanning tree invariants, Hilbert’s Hotel, and surprising mathematical paradoxes.',
    subject: 'Math',
    difficulty: 'Advanced',
    svgMotif: 'graphs',
    accentColor: '#3B66FF',
    lessons: [
      {
        id: 'graph-1-routes',
        courseId: 'graph-theory',
        index: 1,
        title: 'Weighted Network Optimization',
        subtitle: 'Trace optimal paths across branching weighted graphs',
        durationMinutes: 8,
        xpReward: 85,
        steps: [
          {
            id: 'g1-s1',
            title: 'Optimal Freight Corridor',
            prompt:
              'Trace the lowest-cost freight corridor from hub S to destination T (optimal cost = 8). Click adjacent nodes to extend or backtrack your route.',
            hint: 'Try routing through the lower-middle bridge S → B → C → T.',
            explanation:
              'S → B (2) → C (3) → T (3) totals 8, outperforming both the northern route S → A → T (5 + 4 = 9) and the diagonal detour.',
            widget: {
              type: 'shortest-path',
              startId: 'S',
              endId: 'T',
              optimalCost: 8,
              nodes: [
                { id: 'S', label: 'S', x: 70, y: 120 },
                { id: 'A', label: 'A', x: 245, y: 45 },
                { id: 'B', label: 'B', x: 185, y: 190 },
                { id: 'C', label: 'C', x: 335, y: 165 },
                { id: 'T', label: 'T', x: 455, y: 110 },
              ],
              edges: [
                { from: 'S', to: 'A', weight: 5 },
                { from: 'A', to: 'T', weight: 4 },
                { from: 'S', to: 'B', weight: 2 },
                { from: 'B', to: 'A', weight: 4 },
                { from: 'B', to: 'C', weight: 3 },
                { from: 'C', to: 'T', weight: 3 },
              ],
            },
          },
          {
            id: 'g1-s2',
            title: 'Spanning Tree Edge Invariant',
            prompt:
              'Any connected tree spanning N vertices without forming a single cycle always has exactly how many edges?',
            hint: 'Test small cases: 2 vertices need 1 edge; 3 vertices need 2 edges; 4 vertices need 3 edges.',
            explanation:
              'A tree on N vertices always has exactly N - 1 edges. Adding even one extra edge necessarily closes a cycle.',
            widget: {
              type: 'concept-check',
              visualDiagram: 'big-o',
              options: [
                { id: 'nm1', label: 'N - 1 edges', detail: 'Minimum edges for full connectivity' },
                { id: 'n', label: 'N edges', detail: 'Creates exactly one cycle' },
                { id: 'n2', label: 'N(N - 1) / 2 edges', detail: 'Complete graph (all pairs)' },
                { id: '2n', label: '2N edges', detail: 'Over-connected mesh' },
              ],
              correctOptionId: 'nm1',
            },
          },
        ],
      },
      {
        id: 'math-infinity',
        courseId: 'graph-theory',
        index: 2,
        title: 'Infinity & Paradoxes',
        subtitle: 'Compare countable infinities and Hilbert’s Grand Hotel',
        durationMinutes: 7,
        xpReward: 85,
        steps: [
          {
            id: 'mi-s1',
            title: 'Hilbert’s Grand Hotel',
            prompt:
              'A hotel with infinitely many rooms (1, 2, 3, …) is completely full, and one new guest arrives. How can the manager fit the new guest without turning anyone away?',
            hint: 'Every guest can move forward by 1 room simultaneously.',
            explanation:
              'Moving every guest from room n to room n + 1 frees Room 1 for the new arrival — demonstrating that ∞ + 1 = ∞ for countable sets.',
            widget: {
              type: 'concept-check',
              visualDiagram: 'parabola',
              options: [
                { id: 'shift', label: 'Move room n → n + 1', detail: 'Frees Room 1 while housing everyone' },
                { id: 'full', label: 'Impossible — no room left', detail: 'Only true for finite hotels' },
                { id: 'double', label: 'Move room n → n / 2', detail: 'Odd rooms have no integer target' },
                { id: 'last', label: 'Put them in the last room', detail: 'Infinity has no last room' },
              ],
              correctOptionId: 'shift',
            },
          },
        ],
      },
    ],
  },
];

export const DAILY_CHALLENGES: DailyChallengeDefinition[] = [
  {
    id: 'daily-today',
    dateLabel: 'Today',
    dayOffset: 0,
    title: 'The Vault Interlock',
    subject: 'Logic',
    difficulty: 'Intermediate',
    xpReward: 75,
    prompt:
      'A three-key vault opens (Output = 1) when (A XOR B) AND NOT(C) evaluates to HIGH. Unlock the vault using at most 1 active switch!',
    hint: 'NOT(C) needs C = 0 so it passes 1. Then (A XOR B) needs exactly one of A or B turned ON.',
    explanation:
      'Turning C OFF sends 1 into the final AND gate, while flipping either A or B alone satisfies A XOR B = 1 within the 1-switch power budget.',
    widget: {
      type: 'logic-circuit',
      inputLabels: ['A', 'B', 'C'],
      initialInputs: { A: true, B: true, C: true },
      gates: [
        { id: 'G1', type: 'XOR', inputs: ['A', 'B'], label: 'XOR' },
        { id: 'G2', type: 'NOT', inputs: ['C'], label: 'NOT' },
        { id: 'G3', type: 'AND', inputs: ['G1', 'G2'], label: 'AND' },
      ],
      outputGateId: 'G3',
      targetOutput: true,
      maxActiveInputs: 1,
    },
  },
  {
    id: 'daily-prev-1',
    dateLabel: 'Yesterday',
    dayOffset: -1,
    title: 'The Balanced Beam',
    subject: 'Math',
    difficulty: 'Foundational',
    xpReward: 50,
    prompt:
      'Four identical bronze cubes plus a 3-unit counterweight balance against 27 units on the opposite pan. Find the exact weight x of one cube.',
    hint: 'Remove 3 units from both sides: 4x = 24.',
    explanation: '4(6) + 3 = 27. Each bronze cube weighs exactly 6 units.',
    widget: {
      type: 'linear-balance',
      mode: 'balance',
      leftSlope: 4,
      leftConst: 3,
      rightConst: 27,
      minVal: 0,
      maxVal: 10,
      stepVal: 1,
      initialM: 2,
    },
  },
  {
    id: 'daily-prev-2',
    dateLabel: '2 days ago',
    dayOffset: -2,
    title: 'Minimum Cost Courier',
    subject: 'Computer Science',
    difficulty: 'Intermediate',
    xpReward: 50,
    prompt:
      'A delivery drone flies from depot S to hub T. Click adjacent waypoints to assemble the minimum-energy path (optimal cost = 6).',
    hint: 'Follow the lower wind corridor S → B → C → T instead of flying directly into the headwind via A.',
    explanation:
      'S → B (1) → C (2) → T (3) sums to 6, beating S → A → T (4 + 4 = 8).',
    widget: {
      type: 'shortest-path',
      startId: 'S',
      endId: 'T',
      optimalCost: 6,
      nodes: [
        { id: 'S', label: 'S', x: 70, y: 120 },
        { id: 'A', label: 'A', x: 240, y: 48 },
        { id: 'B', label: 'B', x: 185, y: 190 },
        { id: 'C', label: 'C', x: 335, y: 170 },
        { id: 'T', label: 'T', x: 450, y: 112 },
      ],
      edges: [
        { from: 'S', to: 'A', weight: 4 },
        { from: 'A', to: 'T', weight: 4 },
        { from: 'S', to: 'B', weight: 1 },
        { from: 'B', to: 'C', weight: 2 },
        { from: 'C', to: 'T', weight: 3 },
        { from: 'B', to: 'A', weight: 4 },
      ],
    },
  },
  {
    id: 'daily-prev-3',
    dateLabel: '3 days ago',
    dayOffset: -3,
    title: 'ASCII Letter "A" (65)',
    subject: 'Computer Science',
    difficulty: 'Foundational',
    xpReward: 55,
    prompt:
      'In ASCII encoding, the uppercase letter "A" is represented by decimal 65. Flip the bits in this 8-bit register to encode "A".',
    hint: '65 is simply 64 + 1 (just two bits turned ON!).',
    explanation:
      '01000001 (0x41) equals 64 + 1 = 65, the classic binary code for uppercase "A".',
    widget: {
      type: 'binary-register',
      bitCount: 8,
      targetDecimal: 65,
      initialBits: [0, 0, 0, 0, 0, 0, 0, 0],
      showHex: true,
      contextLabel: 'ASCII Character Register',
    },
  },
  {
    id: 'daily-prev-4',
    dateLabel: '4 days ago',
    dayOffset: -4,
    title: 'Double Emerald Odds',
    subject: 'Data & Science',
    difficulty: 'Intermediate',
    xpReward: 60,
    prompt:
      'A bag holds 10 marbles. You draw 2 marbles WITH replacement. Set the number of Emerald marbles so the chance of drawing two Emeralds is exactly 9/25 (36%).',
    hint: 'Take the square root of 9/25: √(9/25) = 3/5 = 6/10.',
    explanation:
      'With 6 Emerald marbles out of 10, each draw has probability 3/5, giving (3/5)² = 9/25 = 36%.',
    widget: {
      type: 'probability-lab',
      totalItems: 10,
      targetNumerator: 9,
      targetDenominator: 25,
      itemALabel: 'Emerald',
      itemBLabel: 'Marigold',
      initialCountA: 3,
      draws: 2,
      withReplacement: true,
      questionTarget: 'bothA',
    },
  },
  {
    id: 'daily-prev-5',
    dateLabel: '5 days ago',
    dayOffset: -5,
    title: 'Two-Swap Telemetry Sort',
    subject: 'Computer Science',
    difficulty: 'Intermediate',
    xpReward: 60,
    prompt:
      'Order these five sensor readings from smallest to largest using at most 2 swaps!',
    hint: 'Notice that 12 and 5 are swapped, and 29 and 18 are swapped. Fix each pair in one move.',
    explanation:
      'Swapping (12, 5) and (29, 18) restores [5, 12, 18, 29, 34] in just 2 swaps — matching the number of disjoint 2-cycles in the permutation.',
    widget: {
      type: 'sorting-lab',
      initialArray: [12, 5, 29, 18, 34],
      maxSwaps: 2,
      order: 'asc',
    },
  },
];

export function findCourseById(courseId: string): CourseDefinition | undefined {
  return COURSES.find((c) => c.id === courseId);
}

export function findLessonById(lessonId: string): {
  course: CourseDefinition;
  lesson: CourseDefinition['lessons'][number];
} | undefined {
  for (const course of COURSES) {
    const lesson = course.lessons.find((l) => l.id === lessonId);
    if (lesson) {
      return { course, lesson };
    }
  }
  return undefined;
}
