import type { AttributeKey, Era, Position } from '../data/types';

export type StudyPick = { teamId: string; team: string; playerId: string; player: string; attribute: AttributeKey; value: number };
export type StudyRun = { overall: number; weakest: number; picks: StudyPick[] };
export type StudyComparison = { era: Era; position: Position; seed: string; largest: StudyRun; forecast: StudyRun };
export type StudyDistribution = { mean: number; median: number; p10: number; p90: number };
export type StudyCase = {
  era: Era; position: Position; pairs: number;
  largest: StudyDistribution; forecast: StudyDistribution;
  higher: number; tied: number; lower: number;
  meanDifference: number; minDifference: number; maxDifference: number;
};
export type StrategyStudy = {
  version: string; published: string; rosterDate: string; inputsHash: string;
  pairsPerCase: number; totalPairs: number; cases: StudyCase[];
  examples: { label: string; comparison: StudyComparison }[];
};
