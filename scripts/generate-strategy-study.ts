import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { generateStudy, studyInputsHash } from './strategy-study';
import type { StrategyStudy } from '../src/lib/studyTypes';

const checking = process.argv.includes('--check');
const path = 'src/data/strategyStudy.json';
const published = process.argv.find(value => value.startsWith('--date='))?.slice(7);
if (!checking && (!published || !/^\d{4}-\d{2}-\d{2}$/.test(published))) throw Error('Pass --date=YYYY-MM-DD for the date this experiment is published.');
const existing: StrategyStudy | undefined = checking ? JSON.parse(readFileSync(path, 'utf8')) : undefined;
if (existing) assert.equal(existing.inputsHash, studyInputsHash(), 'Study inputs changed. Regenerate and review the report before publishing.');
const { report, csv } = generateStudy(existing?.published ?? published!);
const json = JSON.stringify(report, null, 2) + '\n';
if (checking) {
  assert.equal(readFileSync(path, 'utf8'), json, 'The published summary and replays must reproduce exactly');
  assert.equal(readFileSync('public/strategy-study.json', 'utf8'), json);
  assert.equal(readFileSync('public/strategy-study.csv', 'utf8'), csv);
  console.log('Published strategy experiment: exact reproduction PASS');
} else {
  writeFileSync(path, json);
  writeFileSync('public/strategy-study.json', json);
  writeFileSync('public/strategy-study.csv', csv);
  console.log(`Published experiment generated: ${report.totalPairs} paired comparisons`);
}
