import type { LessonGlossaryTerm } from '../types/brilliantContract';

/**
 * Curated STEM glossary terms per course matching Brilliant's
 * GetLessonVersionAutosaveV2 -> lessonContent.glossary { term label definition }
 */
export const COURSE_GLOSSARY: Record<string, LessonGlossaryTerm[]> = {
  'logic-circuits': [
    {
      term: 'xor',
      label: 'XOR Gate (Exclusive OR)',
      symbol: '⊕',
      definition:
        'Outputs HIGH (1) only when its two inputs differ — one is ON and the other is OFF. If both inputs match (0,0 or 1,1), XOR outputs 0.',
    },
    {
      term: 'nand',
      label: 'NAND Gate',
      symbol: '⊼',
      definition:
        'Outputs LOW (0) only when all inputs are HIGH (1). NAND is functionally complete: any Boolean logic circuit can be built solely from NAND gates.',
    },
    {
      term: 'binary-register',
      label: 'Binary Register',
      symbol: '2ⁿ',
      definition:
        'A fixed-width row of bits where each slot represents a power of two (…, 16, 8, 4, 2, 1). Turning a bit ON adds its place value to the decimal total.',
    },
    {
      term: 'parity',
      label: 'Even / Odd Parity',
      symbol: 'mod 2',
      definition:
        'A lightweight error-checking rule counting whether the number of 1-bits in a message is even or odd, easily computed by chaining XOR gates.',
    },
  ],
  'visual-algebra': [
    {
      term: 'balance-invariant',
      label: 'Equation Balance Invariant',
      symbol: '=',
      definition:
        'Whatever operation you perform on one side of an equation (adding, subtracting, multiplying, or dividing by a nonzero value), applying the same operation to the other side preserves equality.',
    },
    {
      term: 'slope-intercept',
      label: 'Slope-Intercept Form',
      symbol: 'y = mx + b',
      definition:
        'Describes a straight line where m is the slope (vertical rise divided by horizontal run) and b is the y-intercept where the line crosses x = 0.',
    },
    {
      term: 'rate-of-change',
      label: 'Constant Rate of Change',
      symbol: 'Δy / Δx',
      definition:
        'For every 1-unit step to the right along a linear graph, the vertical value changes by exactly m units.',
    },
  ],
  'computer-science': [
    {
      term: 'swap-complexity',
      label: 'Minimum Swap Count',
      symbol: 'N − c',
      definition:
        'Any permutation of N items decomposes into c disjoint cycles. The minimum number of swaps needed to sort it is always N − c.',
    },
    {
      term: 'binary-encoding',
      label: 'ASCII & Byte Encoding',
      symbol: '8-bit',
      definition:
        'Computers store characters and sensor readings as 8-bit unsigned integers (0 to 255), often written compactly as two hexadecimal digits (0x00–0xFF).',
    },
    {
      term: 'big-o',
      label: 'Asymptotic Growth (Big-O)',
      symbol: 'O(n log n)',
      definition:
        'Describes how an algorithm’s runtime or memory scales as input size n grows large, ignoring constant multipliers.',
    },
  ],
  'probability-data': [
    {
      term: 'independent-events',
      label: 'Independent Draws (With Replacement)',
      symbol: 'P(A ∩ B) = P(A)·P(B)',
      definition:
        'When each drawn item is returned before the next draw, the probabilities remain identical across draws and multiply cleanly.',
    },
    {
      term: 'conditional-probability',
      label: 'Without Replacement',
      symbol: 'P(B | A)',
      definition:
        'Removing an item changes both the favorable count and the total pool size for the second draw: P(both A) = (k/N) · ((k−1)/(N−1)).',
    },
    {
      term: 'expected-value',
      label: 'Expected Value',
      symbol: 'E[X]',
      definition:
        'The probability-weighted average outcome you would observe over a large number of repeated independent trials.',
    },
  ],
  'physics-motion': [
    {
      term: 'newtons-second-law',
      label: 'Newton’s Second Law',
      symbol: 'F = m·a',
      definition:
        'Net force equals mass times acceleration. Doubling the net force doubles acceleration; doubling mass halves acceleration.',
    },
    {
      term: 'kinematics',
      label: 'Constant-Velocity Motion',
      symbol: 'x = v·t + x₀',
      definition:
        'When net force is zero, velocity stays constant and position forms a straight line with slope v against time t.',
    },
    {
      term: 'vector-sum',
      label: 'Net Force Vector',
      symbol: 'ΣF',
      definition:
        'Forces have both magnitude and direction. Opposing forces subtract, while aligned forces add to determine resulting motion.',
    },
  ],
  'graph-theory': [
    {
      term: 'shortest-path',
      label: 'Weighted Shortest Path',
      symbol: 'min Σw(e)',
      definition:
        'A path from start S to target T minimizing the sum of edge weights, not necessarily the fewest hops.',
    },
    {
      term: 'spanning-tree',
      label: 'Tree Edge Invariant',
      symbol: '|E| = |V| − 1',
      definition:
        'Every connected acyclic graph (tree) with N vertices has exactly N − 1 edges. Adding one more edge guarantees a cycle.',
    },
    {
      term: 'dijkstra',
      label: 'Greedy Relaxation',
      symbol: 'd[v] ≤ d[u] + w',
      definition:
        'Exploring the currently closest unvisited vertex guarantees optimal shortest paths whenever all edge weights are non-negative.',
    },
  ],
  'python-track': [
    {
      term: 'python-slice',
      label: 'Half-Open List Slice',
      symbol: 'a[i:j]',
      definition:
        'Extracts elements starting at index i up to (but not including) index j. The length of a[i:j] is always j − i.',
    },
    {
      term: 'tuple-swap',
      label: 'In-Place Tuple Swap',
      symbol: 'a, b = b, a',
      definition:
        'Python evaluates the right-hand tuple first before unpacking, allowing two variables or list slots to swap cleanly in one expression.',
    },
    {
      term: 'bitmask',
      label: 'Bitwise Flags',
      symbol: 'A | B',
      definition:
        'Packs multiple boolean options into distinct bit positions of one integer using bitwise OR (|) to combine and AND (&) to test.',
    },
  ],
};

export function getGlossaryForCourse(courseId: string): LessonGlossaryTerm[] {
  return COURSE_GLOSSARY[courseId] ?? COURSE_GLOSSARY['logic-circuits'];
}
