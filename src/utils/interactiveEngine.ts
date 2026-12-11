import type {
  BinaryRegisterConfig,
  GateType,
  GraphEdgeDef,
  LinearBalanceConfig,
  LogicCircuitConfig,
  ProbabilityLabConfig,
  ShortestPathConfig,
  SortingLabConfig,
} from '../types/learning';

export function evaluateGate(type: GateType, inputValues: boolean[]): boolean {
  switch (type) {
    case 'AND':
      return inputValues.length > 0 && inputValues.every(Boolean);
    case 'OR':
      return inputValues.some(Boolean);
    case 'XOR':
      return inputValues.reduce((acc, v) => acc !== v, false);
    case 'NOT':
      return !Boolean(inputValues[0]);
    case 'NAND':
      return !(inputValues.length > 0 && inputValues.every(Boolean));
  }
}

export interface CircuitEvaluationResult {
  nodeValues: Record<string, boolean>;
  outputValue: boolean;
  activeInputCount: number;
  meetsTarget: boolean;
  constraintViolation: string | null;
}

export function evaluateLogicCircuit(
  config: LogicCircuitConfig,
  inputStates: Record<string, boolean>
): CircuitEvaluationResult {
  const nodeValues: Record<string, boolean> = { ...inputStates };

  // Evaluate gates in topological order (curriculum guarantees DAG order, loop up to N passes for safety)
  for (let pass = 0; pass < config.gates.length; pass += 1) {
    for (const gate of config.gates) {
      if (gate.inputs.every((id) => id in nodeValues)) {
        const vals = gate.inputs.map((id) => Boolean(nodeValues[id]));
        nodeValues[gate.id] = evaluateGate(gate.type, vals);
      }
    }
  }

  const outputValue = Boolean(nodeValues[config.outputGateId]);
  const activeInputCount = config.inputLabels.filter((lbl) => Boolean(inputStates[lbl])).length;

  let constraintViolation: string | null = null;
  if (typeof config.maxActiveInputs === 'number' && activeInputCount > config.maxActiveInputs) {
    constraintViolation = `Use at most ${config.maxActiveInputs} active input${config.maxActiveInputs === 1 ? '' : 's'} (currently ${activeInputCount}).`;
  }

  const meetsTarget = outputValue === config.targetOutput && constraintViolation === null;

  return {
    nodeValues,
    outputValue,
    activeInputCount,
    meetsTarget,
    constraintViolation,
  };
}

export function evaluateBinaryRegister(bits: number[], config: BinaryRegisterConfig): {
  decimalValue: number;
  hexValue: string;
  meetsTarget: boolean;
} {
  let decimalValue = 0;
  for (let i = 0; i < bits.length; i += 1) {
    const power = bits.length - 1 - i;
    if (bits[i] === 1) {
      decimalValue += 2 ** power;
    }
  }
  const hexValue = `0x${decimalValue.toString(16).toUpperCase().padStart(Math.ceil(config.bitCount / 4), '0')}`;
  return {
    decimalValue,
    hexValue,
    meetsTarget: decimalValue === config.targetDecimal,
  };
}

export function evaluateLinearBalance(
  config: LinearBalanceConfig,
  mVal: number,
  bVal: number
): {
  leftTotal: number;
  rightTotal: number;
  tiltAngleDeg: number;
  meetsTarget: boolean;
} {
  if (config.mode === 'balance') {
    const slope = config.leftSlope ?? 1;
    const leftConst = config.leftConst ?? 0;
    const rightConst = config.rightConst ?? 0;
    const leftTotal = Number((slope * mVal + leftConst).toFixed(2));
    const rightTotal = Number(rightConst.toFixed(2));
    const diff = rightTotal - leftTotal;
    const clampedTilt = Math.max(-18, Math.min(18, diff * 1.8));
    return {
      leftTotal,
      rightTotal,
      tiltAngleDeg: clampedTilt,
      meetsTarget: Math.abs(leftTotal - rightTotal) < 0.01,
    };
  }

  // Slope-intercept line fitting mode
  const targetM = config.targetSlope ?? 1;
  const targetB = config.targetIntercept ?? 0;
  const meetsTarget = Math.abs(mVal - targetM) < 0.01 && Math.abs(bVal - targetB) < 0.01;
  return {
    leftTotal: mVal,
    rightTotal: bVal,
    tiltAngleDeg: 0,
    meetsTarget,
  };
}

export function getEdgeWeight(edges: GraphEdgeDef[], a: string, b: string): number | null {
  const edge = edges.find(
    (e) => (e.from === a && e.to === b) || (e.from === b && e.to === a)
  );
  return edge ? edge.weight : null;
}

export function evaluateShortestPath(
  path: string[],
  config: ShortestPathConfig
): {
  isValidWalk: boolean;
  reachesEnd: boolean;
  totalCost: number;
  meetsTarget: boolean;
} {
  if (path.length === 0 || path[0] !== config.startId) {
    return { isValidWalk: false, reachesEnd: false, totalCost: 0, meetsTarget: false };
  }

  let totalCost = 0;
  for (let i = 0; i < path.length - 1; i += 1) {
    const w = getEdgeWeight(config.edges, path[i], path[i + 1]);
    if (w === null) {
      return { isValidWalk: false, reachesEnd: false, totalCost, meetsTarget: false };
    }
    totalCost += w;
  }

  const reachesEnd = path[path.length - 1] === config.endId;
  const meetsTarget = reachesEnd && totalCost <= config.optimalCost;
  return {
    isValidWalk: true,
    reachesEnd,
    totalCost,
    meetsTarget,
  };
}

export function isArraySorted(arr: number[], order: 'asc' | 'desc'): boolean {
  for (let i = 0; i < arr.length - 1; i += 1) {
    if (order === 'asc' && arr[i] > arr[i + 1]) return false;
    if (order === 'desc' && arr[i] < arr[i + 1]) return false;
  }
  return true;
}

export function evaluateSortingLab(
  arr: number[],
  swapsUsed: number,
  config: SortingLabConfig
): {
  sorted: boolean;
  withinSwapBudget: boolean;
  meetsTarget: boolean;
} {
  const sorted = isArraySorted(arr, config.order);
  const withinSwapBudget = swapsUsed <= config.maxSwaps;
  return {
    sorted,
    withinSwapBudget,
    meetsTarget: sorted && withinSwapBudget,
  };
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function evaluateProbabilityLab(
  countA: number,
  config: ProbabilityLabConfig
): {
  numerator: number;
  denominator: number;
  reducedNum: number;
  reducedDen: number;
  percentage: number;
  meetsTarget: boolean;
} {
  const total = config.totalItems;
  const safeA = Math.max(0, Math.min(total, Math.round(countA)));
  let num = 0;
  let den = 1;

  if (config.draws === 1 || config.questionTarget === 'singleA') {
    num = safeA;
    den = total;
  } else if (config.withReplacement) {
    num = safeA * safeA;
    den = total * total;
  } else {
    num = safeA * Math.max(0, safeA - 1);
    den = total * Math.max(1, total - 1);
  }

  const divisor = gcd(num, den);
  const reducedNum = num / divisor;
  const reducedDen = den / divisor;

  const targetDiv = gcd(config.targetNumerator, config.targetDenominator);
  const targetNum = config.targetNumerator / targetDiv;
  const targetDen = config.targetDenominator / targetDiv;

  return {
    numerator: num,
    denominator: den,
    reducedNum,
    reducedDen,
    percentage: den > 0 ? Number(((num / den) * 100).toFixed(1)) : 0,
    meetsTarget: reducedNum === targetNum && reducedDen === targetDen,
  };
}
