import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateBinaryRegister,
  evaluateGate,
  evaluateLinearBalance,
  evaluateLogicCircuit,
  evaluateProbabilityLab,
  evaluateShortestPath,
  evaluateSortingLab,
} from './interactiveEngine';
import { COURSES, DAILY_CHALLENGES } from '../data/curriculum';

test('boolean gate truth tables evaluate accurately', () => {
  assert.equal(evaluateGate('AND', [true, true]), true);
  assert.equal(evaluateGate('AND', [true, false]), false);
  assert.equal(evaluateGate('OR', [false, true]), true);
  assert.equal(evaluateGate('OR', [false, false]), false);
  assert.equal(evaluateGate('XOR', [true, false]), true);
  assert.equal(evaluateGate('XOR', [true, true]), false);
  assert.equal(evaluateGate('NOT', [false]), true);
  assert.equal(evaluateGate('NOT', [true]), false);
  assert.equal(evaluateGate('NAND', [true, true]), false);
  assert.equal(evaluateGate('NAND', [true, false]), true);
});

test('multi-gate logic circuit enforces maxActiveInputs constraint', () => {
  const vault = DAILY_CHALLENGES[0];
  assert.equal(vault.widget.type, 'logic-circuit');
  if (vault.widget.type !== 'logic-circuit') return;

  // Initial state (all true) fails both target and active input constraint
  const initialRes = evaluateLogicCircuit(vault.widget, vault.widget.initialInputs);
  assert.equal(initialRes.meetsTarget, false);
  assert.ok(initialRes.constraintViolation !== null);

  // Solution: A=true, B=false, C=false -> (1 XOR 0) AND NOT(0) = 1 with 1 active input
  const solvedRes = evaluateLogicCircuit(vault.widget, { A: true, B: false, C: false });
  assert.equal(solvedRes.outputValue, true);
  assert.equal(solvedRes.constraintViolation, null);
  assert.equal(solvedRes.meetsTarget, true);
});

test('binary register computes decimal and hex accurately', () => {
  const res = evaluateBinaryRegister([0, 0, 1, 0, 1, 0, 1, 0], {
    type: 'binary-register',
    bitCount: 8,
    targetDecimal: 42,
    showHex: true,
  });
  assert.equal(res.decimalValue, 42);
  assert.equal(res.hexValue, '0x2A');
  assert.equal(res.meetsTarget, true);
});

test('linear balance and slope modes detect equilibrium and exact line fit', () => {
  const bal = evaluateLinearBalance(
    {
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
    5,
    0
  );
  assert.equal(bal.leftTotal, 14);
  assert.equal(bal.rightTotal, 14);
  assert.equal(bal.meetsTarget, true);

  const line = evaluateLinearBalance(
    {
      type: 'linear-balance',
      mode: 'slope',
      targetSlope: 2,
      targetIntercept: 1,
      minVal: -4,
      maxVal: 5,
      stepVal: 1,
      initialM: 0,
      initialB: 0,
    },
    2,
    1
  );
  assert.equal(line.meetsTarget, true);
});

test('shortest path graph validates adjacency and optimal total cost', () => {
  const config = {
    type: 'shortest-path' as const,
    startId: 'S',
    endId: 'T',
    optimalCost: 7,
    nodes: [],
    edges: [
      { from: 'S', to: 'A', weight: 4 },
      { from: 'A', to: 'T', weight: 5 },
      { from: 'S', to: 'B', weight: 2 },
      { from: 'B', to: 'C', weight: 2 },
      { from: 'C', to: 'T', weight: 3 },
    ],
  };

  const subOptimal = evaluateShortestPath(['S', 'A', 'T'], config);
  assert.equal(subOptimal.isValidWalk, true);
  assert.equal(subOptimal.totalCost, 9);
  assert.equal(subOptimal.meetsTarget, false);

  const optimal = evaluateShortestPath(['S', 'B', 'C', 'T'], config);
  assert.equal(optimal.isValidWalk, true);
  assert.equal(optimal.totalCost, 7);
  assert.equal(optimal.meetsTarget, true);
});

test('sorting lab validates ascending order and swap budget', () => {
  const config = {
    type: 'sorting-lab' as const,
    initialArray: [12, 5, 29, 18, 34],
    maxSwaps: 2,
    order: 'asc' as const,
  };
  assert.equal(evaluateSortingLab([5, 12, 18, 29, 34], 2, config).meetsTarget, true);
  assert.equal(evaluateSortingLab([5, 12, 18, 29, 34], 3, config).meetsTarget, false);
  assert.equal(evaluateSortingLab([12, 5, 18, 29, 34], 1, config).meetsTarget, false);
});

test('probability lab handles both with-replacement and without-replacement draws', () => {
  const withRep = evaluateProbabilityLab(4, {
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
  });
  assert.equal(withRep.reducedNum, 1);
  assert.equal(withRep.reducedDen, 4);
  assert.equal(withRep.meetsTarget, true);

  const withoutRep = evaluateProbabilityLab(3, {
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
  });
  assert.equal(withoutRep.reducedNum, 1);
  assert.equal(withoutRep.reducedDen, 5);
  assert.equal(withoutRep.meetsTarget, true);
});

test('all curriculum courses have valid non-empty lessons and steps', () => {
  assert.ok(COURSES.length >= 5);
  for (const course of COURSES) {
    assert.ok(course.lessons.length >= 1, `Course ${course.id} must have lessons`);
    for (const lesson of course.lessons) {
      assert.ok(lesson.steps.length >= 1, `Lesson ${lesson.id} must have steps`);
    }
  }
});
