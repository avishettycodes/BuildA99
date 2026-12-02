import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { StrategyStudy } from '../src/lib/studyTypes';

// Historical reports remain valid when later roster updates land. Full reproduction
// uses study:reproduce at the Git revision that published the report.
const report: StrategyStudy = JSON.parse(readFileSync('src/data/strategyStudy.json', 'utf8'));
assert.deepEqual(JSON.parse(readFileSync('public/strategy-study.json', 'utf8')), report);
const rows = readFileSync('public/strategy-study.csv', 'utf8').trim().split('\n').slice(1).map(line => line.split(','));
assert.equal(rows.length, report.totalPairs);
assert.equal(report.cases.length, 8);
assert.equal(new Set(rows.map(row => row[0])).size, rows.length);
assert(/^[a-f0-9]{64}$/.test(report.inputsHash));
const median = (values: number[]) => { const sorted = [...values].sort((a,b) => a-b); return (sorted[Math.floor((sorted.length-1)/2)] + sorted[Math.floor(sorted.length/2)])/2; };
for (const item of report.cases) {
  const group = rows.filter(row => row[1] === item.era && row[2] === item.position);
  assert.equal(group.length, item.pairs);
  assert.equal(item.higher + item.tied + item.lower, item.pairs);
  const diffs = group.map(row => Number(row[5]));
  assert.equal(diffs.filter(value => value > 0).length, item.higher);
  assert.equal(diffs.filter(value => value === 0).length, item.tied);
  assert.equal(diffs.filter(value => value < 0).length, item.lower);
  assert.equal(Number((diffs.reduce((sum,value) => sum+value,0)/group.length).toFixed(3)), item.meanDifference);
  for (const [key, column] of [['largest', 3], ['forecast', 4]] as const) {
    const values = group.map(row => Number(row[column])).sort((a,b) => a-b);
    assert(values.every(value => Number.isInteger(value) && value >= 0 && value <= 99));
    assert.equal(median(values), item[key].median);
    assert.equal(Number((values.reduce((sum,value) => sum+value,0)/values.length).toFixed(3)), item[key].mean);
    assert.equal(values[Math.ceil(values.length*.1)-1], item[key].p10);
    assert.equal(values[Math.ceil(values.length*.9)-1], item[key].p90);
  }
  assert.equal(Math.min(...diffs), item.minDifference);
  assert.equal(Math.max(...diffs), item.maxDifference);
  for (const row of group) assert.equal(Number(row[4]) - Number(row[3]), Number(row[5]));
}
assert.equal(report.examples[0].comparison.forecast.overall - report.examples[0].comparison.largest.overall, Math.max(...rows.map(row => Number(row[5]))));
assert.equal(report.examples[1].comparison.forecast.overall - report.examples[1].comparison.largest.overall, Math.min(...rows.map(row => Number(row[5]))));
for (const { comparison } of report.examples) {
  const row = rows.find(row => row[0] === comparison.seed);
  assert(row);
  assert.equal(Number(row[3]), comparison.largest.overall);
  assert.equal(Number(row[4]), comparison.forecast.overall);
  assert.deepEqual(comparison.largest.picks.map(pick => pick.teamId), comparison.forecast.picks.map(pick => pick.teamId));
  for (const run of [comparison.largest, comparison.forecast]) {
    assert.equal(run.picks.length, 7);
    assert.equal(new Set(run.picks.map(pick => pick.teamId)).size, 7);
    assert.equal(new Set(run.picks.map(pick => pick.playerId)).size, 7);
    assert.equal(new Set(run.picks.map(pick => pick.attribute)).size, 7);
    assert.equal(Math.min(...run.picks.map(pick => pick.value)), run.weakest);
  }
}
console.log('Historical strategy report, raw CSV and paired replays: PASS');
