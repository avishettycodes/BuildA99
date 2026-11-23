import { ATTRIBUTE_SETS } from '../data/types';
import type { AttributeKey, Position } from '../data/types';
import { computeOverall, WEIGHTS } from './scoring';
import type { Build } from './scoring';

export const LAB_POSITIONS: Position[] = ['QB', 'RB', 'WR', 'TE'];

export function uniformBuild(position: Position, rating = 90): Build {
  return Object.fromEntries(ATTRIBUTE_SETS[position].map(key => [key, rating]));
}

export function positionExtremes(position: Position): { primary: AttributeKey; secondary: AttributeKey } {
  const ordered = [...ATTRIBUTE_SETS[position]].sort((a, b) => (WEIGHTS[position][b] ?? 1) - (WEIGHTS[position][a] ?? 1));
  return { primary: ordered[0], secondary: ordered[ordered.length - 1] };
}

/** Deliberately synthetic trait sheets, not promised player pools or career outcomes. */
export function scoringExamples(position: Position) {
  const baseline = uniformBuild(position);
  const { primary, secondary } = positionExtremes(position);
  return [
    { name: 'All seven traits at 90', build: baseline },
    { name: 'Primary trait at 60; the other six at 90', build: { ...baseline, [primary]: 60 } },
    { name: 'Primary trait repaired to 75; the other six at 90', build: { ...baseline, [primary]: 75 } },
    { name: 'Lowest-weight trait at 60; the other six at 90', build: { ...baseline, [secondary]: 60 } },
  ].map(example => ({ ...example, result: computeOverall(position, example.build) }));
}

export function fivePointChanges(position: Position, build: Build) {
  const overall = computeOverall(position, build).overall;
  return ATTRIBUTE_SETS[position].map(key => {
    const from = build[key] ?? 0;
    const to = Math.min(99, from + 5);
    return { key, from, to, gain: computeOverall(position, { ...build, [key]: to }).overall - overall };
  }).sort((a, b) => b.gain - a.gain);
}
