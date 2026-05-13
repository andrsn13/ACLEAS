/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type LearnerType = 'standard' | 'heritage';
export type WMInLoad = 'normal' | 'reduced';
export type ConstructionType = 'grammar' | 'discourse' | 'vocabulary' | 'pronunciation';
export type CardPhase = 'learning' | 'review';
export type ErrorType = 'A' | 'B' | 'C' | 'D';
export type AIConversationMode = 'drill' | 'conversation';

export interface Profile {
  l1: string;
  learnerType: LearnerType;
  onboardingComplete: boolean;
  aptitudeScores: {
    associativeMemory: number;
    soundDiscrimination: number;
    soundSymbol: number;
    analyticalAbility: number;
  };
  wmLoad: WMInLoad;
  createdAt: string;
}

export interface Construction {
  id: string;
  construction: string;
  function: string;
  example: string;
  variation: string;
  personalSentence: string;
  l1Translation: string;
  gestureNote: string;
  imageUrl: string;
  l1InterferenceFlag: boolean;
  explicitRule: string;
  morphCueHighlight: string;
  type: ConstructionType;
  addedAt: string;
  source: string;
}

export interface Card {
  id: string;
  constructionId: string;
  due: string;
  interval: number;
  easeFactor: number;
  reps: number;
  lapses: number;
  phase: CardPhase;
  lastReviewed: string;
  lastGrade: number;
  stabilityScore: number;
}

export interface Session {
  id: string;
  date: string;
  inputMinutes: number;
  inputComprehension: number;
  speakingMinutes: number;
  writingMinutes: number;
  shadowingMinutes: number;
  passiveMinutes: number;
  constructionsCaptured: number;
  cardsReviewed: number;
  cardsForgotten: number;
  aiConversationMinutes: number;
  pipelineStagesCompleted: number[];
  sessionNotes: string;
  sleepHours: number;
}

export interface AppError {
  id: string;
  date: string;
  type: ErrorType;
  description: string;
  constructionId: string;
  context: string;
  repairAction: string;
  resolved: boolean;
}

export interface WeeklyReview {
  weekOf: string;
  recurringErrors: string;
  hesitationPatterns: string;
  comprehensionBottlenecks: string;
  emotionalResistance: string;
  weakConstructions: string;
  priorities: string;
  deepSessionCompleted: boolean;
  deepSessionMinutes: number;
}

export interface Streak {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  totalDaysActive: number;
}

export interface AIConversationLog {
  id: string;
  date: string;
  mode: AIConversationMode;
  topic: string;
  transcript: { role: 'user' | 'model'; text: string }[];
  durationMinutes: number;
  delayedFeedback: string;
}

export const ERROR_TYPE_DEFINITIONS: Record<ErrorType, string> = {
  A: "Retrieval Failure (known but inaccessible)",
  B: "Knowledge Gap (construction absent)",
  C: "Processing Failure (understood too slowly)",
  D: "Fossilized Pattern (repeated stable incorrect form)"
};

export const ERROR_REPAIR_ACTIONS: Record<ErrorType, string> = {
  A: "Increase retrieval frequency. Review card daily.",
  B: "Add to Construction Journal immediately.",
  C: "Reduce audio speed temporarily. Replay this segment.",
  D: "High-frequency corrective production drills on this form."
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}


