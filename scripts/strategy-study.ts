import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ATTRIBUTE_SETS, ERAS, ROSTERS, TEAMS, getPool, getTeam } from '../src/data';
import type { AttributeKey, Era, Position } from '../src/data/types';
import { ROSTER_UPDATED } from '../src/data/current/rosterUpdates';
import { computeOverall } from '../src/lib/scoring';
import type { Build } from '../src/lib/scoring';
import type { StrategyStudy, StudyCase, StudyComparison, StudyDistribution, StudyPick, StudyRun } from '../src/lib/studyTypes';
import { useGame } from '../src/store/gameStore';

export const STUDY_VERSION = 'pick-study-v1';
export const PAIRS_PER_CASE = 1000;
const POSITIONS: Position[] = ['QB', 'RB', 'WR', 'TE'];
const round = (value: number) => Number(value.toFixed(3));
const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  return (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2;
};

export function studyInputsHash() {
  const hash = createHash('sha256').update(JSON.stringify({ version: STUDY_VERSION, rosters: ROSTERS, attributes: ATTRIBUTE_SETS }));
  for (const file of ['src/lib/scoring.ts', 'src/lib/rng.ts', 'src/store/gameStore.ts', 'scripts/strategy-study.ts']) hash.update(readFileSync(file));
  return hash.digest('hex');
}

function forecastFill(era: Era, position: Position, open: AttributeKey[], visited: string[], used: string[]): Build {
  const pools = TEAMS.filter(team => !visited.includes(team.id)).map(team => getPool(position, team.id, era).filter(player => !used.includes(player.id))).filter(pool => pool.length > 0);
  assert(pools.length > 0);
  return Object.fromEntries(open.map(key => [key, median(pools.map(pool => Math.max(...pool.map(player => player.attributes[key] ?? 0))))]));
}

export function studyRun(era: Era, position: Position, seed: string, policy: 'largest' | 'forecast'): StudyRun {
  useGame.getState().abandonRun();
  useGame.getState().startRun({ era, position, seed, hardMode: false });
  const picks: StudyPick[] = [];
  const keys = ATTRIBUTE_SETS[position];
  for (let turn = 0; turn < keys.length; turn++) {
    useGame.getState().spin();
    useGame.getState().landSpin();
    const game = useGame.getState();
    assert.equal(game.phase, 'picking');
    const open = keys.filter(key => !game.slots[key]);
    const pool = [...game.currentPool()].sort((a, b) => a.id.localeCompare(b.id));
    assert(pool.length > 0);
    const filled = Object.fromEntries(keys.filter(key => game.slots[key]).map(key => [key, game.slots[key]!.value]));
    const typical = policy === 'forecast' ? forecastFill(era, position, open, game.visitedTeamIds, game.usedPlayerIds) : {};
    let choice: { player: typeof pool[number]; key: AttributeKey; grade: number; detail: number; value: number } | undefined;
    for (const player of pool) for (const key of open) {
      const value = player.attributes[key];
      if (typeof value !== 'number') continue;
      const result = policy === 'forecast' ? computeOverall(position, { ...filled, ...typical, [key]: value }, era) : null;
      const grade = result ? result.overall : value;
      const detail = result ? result.weightedMean + result.weakAnchor : 0;
      if (!choice || grade > choice.grade || grade === choice.grade && (detail > choice.detail || detail === choice.detail && value > choice.value)) choice = { player, key, grade, detail, value };
    }
    assert(choice);
    const team = getTeam(game.currentTeamId!);
    picks.push({ teamId: team.id, team: `${team.city} ${team.name}`, playerId: choice.player.id, player: choice.player.name, attribute: choice.key, value: choice.value });
    game.takeAttribute(choice.player.id, choice.key);
    assert.equal(useGame.getState().pickOrder.length, turn + 1, 'The real store must accept every study pick');
  }
  const game = useGame.getState();
  assert.equal(game.phase, 'complete');
  assert.equal(new Set(picks.map(pick => pick.teamId)).size, 7);
  assert.equal(new Set(picks.map(pick => pick.playerId)).size, 7);
  const build = Object.fromEntries(picks.map(pick => [pick.attribute, pick.value]));
  return { overall: computeOverall(position, build, era).overall, weakest: Math.min(...picks.map(pick => pick.value)), picks };
}

function distribution(values: number[]): StudyDistribution {
  const sorted = [...values].sort((a, b) => a - b);
  return { mean: round(values.reduce((sum, value) => sum + value, 0) / values.length), median: median(values), p10: sorted[Math.ceil(values.length * .1) - 1], p90: sorted[Math.ceil(values.length * .9) - 1] };
}

export function generateStudy(published: string) {
  const cases: StudyCase[] = [];
  const csv = ['seed,era,position,largest_overall,forecast_overall,difference'];
  let strongest: StudyComparison | undefined;
  let weakest: StudyComparison | undefined;
  for (const era of ERAS) for (const position of POSITIONS) {
    const largest: number[] = [];
    const forecast: number[] = [];
    let higher = 0, tied = 0, lower = 0;
    const differences: number[] = [];
    for (let index = 0; index < PAIRS_PER_CASE; index++) {
      const seed = `${STUDY_VERSION}:${era}:${position}:${index}`;
      const comparison: StudyComparison = { era, position, seed, largest: studyRun(era, position, seed, 'largest'), forecast: studyRun(era, position, seed, 'forecast') };
      assert.deepEqual(comparison.largest.picks.map(pick => pick.teamId), comparison.forecast.picks.map(pick => pick.teamId), 'A pair must see exactly the same seven franchises');
      const difference = comparison.forecast.overall - comparison.largest.overall;
      largest.push(comparison.largest.overall); forecast.push(comparison.forecast.overall); differences.push(difference);
      if (difference > 0) higher++; else if (difference < 0) lower++; else tied++;
      if (!strongest || difference > strongest.forecast.overall - strongest.largest.overall) strongest = comparison;
      if (!weakest || difference < weakest.forecast.overall - weakest.largest.overall) weakest = comparison;
      csv.push([seed, era, position, comparison.largest.overall, comparison.forecast.overall, difference].join(','));
    }
    cases.push({ era, position, pairs: PAIRS_PER_CASE, largest: distribution(largest), forecast: distribution(forecast), higher, tied, lower, meanDifference: round(differences.reduce((sum, value) => sum + value, 0) / differences.length), minDifference: Math.min(...differences), maxDifference: Math.max(...differences) });
    console.log(`${era} ${position}: largest median ${median(largest)}, forecast median ${median(forecast)}; higher/tied/lower ${higher}/${tied}/${lower}`);
  }
  assert(strongest && weakest);
  useGame.getState().abandonRun();
  const report: StrategyStudy = { version: STUDY_VERSION, published, rosterDate: ROSTER_UPDATED, inputsHash: studyInputsHash(), pairsPerCase: PAIRS_PER_CASE, totalPairs: PAIRS_PER_CASE * cases.length, cases, examples: [{ label: 'Largest forecast advantage in the sample', comparison: strongest }, { label: 'Largest forecast disadvantage in the sample', comparison: weakest }] };
  return { report, csv: csv.join('\n') + '\n' };
}
