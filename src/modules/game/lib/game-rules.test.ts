import assert from 'node:assert/strict';
import { test } from 'node:test';
import { maxTargets, pickKind, ROUND_MS, scoreHit, spawnGapMs, upTimeMs } from './game-rules.ts';

test('the round speeds up towards its end', () => {
  assert.equal(spawnGapMs(0), 850);
  assert.equal(spawnGapMs(ROUND_MS), 420);
  assert.ok(spawnGapMs(ROUND_MS / 2) < spawnGapMs(0));
  assert.equal(upTimeMs('friend', 0), 1150);
  assert.equal(upTimeMs('friend', ROUND_MS), 620);
  assert.ok(upTimeMs('gold', 0) < upTimeMs('friend', 0));
  assert.ok(upTimeMs('snowman', 0) > upTimeMs('friend', 0));
});

test('more faces pop up at once as the round goes on', () => {
  assert.deepEqual([maxTargets(0), maxTargets(10_000), maxTargets(25_000)], [1, 2, 3]);
});

test('golden faces are rare, and snowmen only come after the first seconds', () => {
  assert.equal(pickKind(0.01, 0), 'gold');
  assert.equal(pickKind(0.1, 1_000), 'friend');
  assert.equal(pickKind(0.1, 10_000), 'snowman');
  assert.equal(pickKind(0.9, 10_000), 'friend');
});

test('five hits in a row score double, and the snowman breaks the streak', () => {
  let combo = 0;
  const points: number[] = [];
  for (let hit = 0; hit < 6; hit++) {
    const result = scoreHit('friend', combo);
    points.push(result.points);
    combo = result.combo;
  }
  assert.deepEqual(points, [1, 1, 1, 1, 2, 2]);
  assert.deepEqual(scoreHit('gold', combo), { points: 10, combo: 7 });
  assert.deepEqual(scoreHit('snowman', combo), { points: -3, combo: 0 });
});
