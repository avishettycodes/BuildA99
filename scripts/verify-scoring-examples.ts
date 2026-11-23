import assert from 'node:assert/strict';
import { computeOverall } from '../src/lib/scoring';
import { LAB_POSITIONS, fivePointChanges, scoringExamples, uniformBuild } from '../src/lib/scoringExamples';

// Fixed QB sheets catch a disconnect between the public explanation and the game.
assert.deepEqual(scoringExamples('QB').map(example => example.result.overall), [88, 72, 80, 82]);
for (const position of LAB_POSITIONS) {
  const examples = scoringExamples(position);
  assert(examples[2].result.overall > examples[1].result.overall);
  assert(examples[3].result.overall > examples[1].result.overall);
  const build = uniformBuild(position);
  const before = JSON.stringify(build);
  const changes = fivePointChanges(position, build);
  assert.equal(JSON.stringify(build), before, 'Inspecting an improvement must not mutate the original sheet');
  for (const change of changes) {
    assert.equal(change.gain, computeOverall(position, { ...build, [change.key]: change.to }).overall - computeOverall(position, build).overall);
    assert(change.gain >= 0);
  }
  assert.equal(computeOverall(position, uniformBuild(position, 99)).overall, 99);
  assert(fivePointChanges(position, uniformBuild(position, 99)).every(change => change.to === 99 && change.gain === 0));
}
console.log('Public scoring examples and calculator comparisons: PASS');
