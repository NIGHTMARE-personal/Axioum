export type SubjectCategory = 'Logic' | 'Math' | 'Computer Science' | 'Data & Science';

export type DifficultyLevel = 'Foundational' | 'Intermediate' | 'Advanced';

export type NavTab = 'home' | 'courses' | 'daily' | 'progress';

export type GateType = 'AND' | 'OR' | 'XOR' | 'NOT' | 'NAND';

export interface LogicGateNode {
  id: string;
  type: GateType;
  inputs: string[];
  label?: string;
}

export interface LogicCircuitConfig {
  type: 'logic-circuit';
  inputLabels: string[];
  initialInputs: Record<string, boolean>;
  gates: LogicGateNode[];
  outputGateId: string;
  targetOutput: boolean;
  /** Optional constraint: e.g. at most N switches ON, or specific switch locked */
  maxActiveInputs?: number;
  lockedInputs?: Record<string, boolean>;
}

export interface BinaryRegisterConfig {
  type: 'binary-register';
  bitCount: number;
  targetDecimal: number;
  initialBits?: number[];
  showHex?: boolean;
  contextLabel?: string;
}

export interface LinearBalanceConfig {
  type: 'linear-balance';
  mode: 'balance' | 'slope';
  /** For balance: leftSlope * x + leftConst = rightConst. For slope: y = m*x + b passing through targetPoints */
  leftSlope?: number;
  leftConst?: number;
  rightConst?: number;
  targetSlope?: number;
  targetIntercept?: number;
  targetPoints?: Array<{ x: number; y: number }>;
  minVal: number;
  maxVal: number;
  stepVal: number;
  initialM: number;
  initialB?: number;
}

export interface GraphNodeDef {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface GraphEdgeDef {
  from: string;
  to: string;
  weight: number;
}

export interface ShortestPathConfig {
  type: 'shortest-path';
  nodes: GraphNodeDef[];
  edges: GraphEdgeDef[];
  startId: string;
  endId: string;
  optimalCost: number;
}

export interface SortingLabConfig {
  type: 'sorting-lab';
  initialArray: number[];
  maxSwaps: number;
  order: 'asc' | 'desc';
}

export interface ProbabilityLabConfig {
  type: 'probability-lab';
  totalItems: number;
  targetNumerator: number;
  targetDenominator: number;
  itemALabel: string;
  itemBLabel: string;
  initialCountA: number;
  draws: 1 | 2;
  withReplacement: boolean;
  questionTarget: 'bothA' | 'singleA';
}

export interface ConceptChoiceOption {
  id: string;
  label: string;
  detail?: string;
}

export interface ConceptCheckConfig {
  type: 'concept-check';
  options: ConceptChoiceOption[];
  correctOptionId: string;
  visualDiagram?: 'venn-logic' | 'parabola' | 'big-o' | 'bayes-grid' | 'force-vector' | 'modular-clock';
}

export type InteractiveWidgetConfig =
  | LogicCircuitConfig
  | BinaryRegisterConfig
  | LinearBalanceConfig
  | ShortestPathConfig
  | SortingLabConfig
  | ProbabilityLabConfig
  | ConceptCheckConfig;

export interface LessonStep {
  id: string;
  title: string;
  prompt: string;
  hint: string;
  explanation: string;
  widget: InteractiveWidgetConfig;
}

export interface LessonDefinition {
  id: string;
  courseId: string;
  index: number;
  title: string;
  subtitle: string;
  durationMinutes: number;
  xpReward: number;
  steps: LessonStep[];
}

export interface CourseDefinition {
  id: string;
  title: string;
  tagline: string;
  description: string;
  subject: SubjectCategory;
  difficulty: DifficultyLevel;
  imageUrl?: string;
  svgMotif?: 'physics' | 'graphs';
  accentColor: string;
  lessons: LessonDefinition[];
}

export interface DailyChallengeDefinition {
  id: string;
  dateLabel: string;
  dayOffset: number; // 0 = Today, -1 = Yesterday, etc.
  title: string;
  subject: SubjectCategory;
  difficulty: DifficultyLevel;
  xpReward: number;
  prompt: string;
  hint: string;
  explanation: string;
  widget: InteractiveWidgetConfig;
}

export interface UserProfileData {
  uid: string;
  displayName: string;
  dailyGoalXp: number;
  focusTrack: SubjectCategory;
  activeCourseId: string;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string; // YYYY-MM-DD
}

export interface LessonProgressRecord {
  lessonId: string;
  courseId: string;
  completed: boolean;
  bestAccuracy: number; // 0-100
  xpEarned: number;
  attempts: number;
  completedAt: string; // ISO string
}

export interface DailyCompletionRecord {
  challengeId: string;
  solved: boolean;
  xpEarned: number;
  attempts: number;
  completedAt: string; // ISO string
}

export interface ActivityLogRecord {
  id: string;
  kind: 'lesson' | 'daily_challenge';
  itemId: string;
  title: string;
  subject: SubjectCategory;
  xpEarned: number;
  accuracy: number;
  dateKey: string; // YYYY-MM-DD
  createdAt: string; // ISO string
}

export interface LearnerState {
  profile: UserProfileData;
  lessonProgress: Record<string, LessonProgressRecord>;
  dailyCompletions: Record<string, DailyCompletionRecord>;
  activityLog: ActivityLogRecord[];
}
