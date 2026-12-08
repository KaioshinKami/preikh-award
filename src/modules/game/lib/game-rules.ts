// The rules of the snowball game, kept apart from the screen so they can be tested.

export const ROUND_MS = 30_000;
export const HOLE_COUNT = 9;
// Hits in a row after which every hit scores double.
export const COMBO_FOR_DOUBLE = 5;

// friend: the face to hit; gold: the rare golden one; snowman: must not be hit.
export type TargetKind = 'friend' | 'gold' | 'snowman';

export const POINTS: Record<TargetKind, number> = { friend: 1, gold: 5, snowman: -3 };

const GOLD_CHANCE = 0.07;
const SNOWMAN_CHANCE = 0.16;
// No snowmen in the first seconds, while the player warms up.
const SNOWMAN_FROM_MS = 4_000;

// From `from` at the start of the round to `to` at its end.
function overRound(elapsedMs: number, from: number, to: number): number {
  const progress = Math.min(Math.max(elapsedMs / ROUND_MS, 0), 1);
  return from + (to - from) * progress;
}

// Time until the next face pops up: the round gets faster.
export function spawnGapMs(elapsedMs: number): number {
  return Math.round(overRound(elapsedMs, 850, 420));
}

// How long a face stays up. The golden one is quicker, the snowman lingers to tempt you.
export function upTimeMs(kind: TargetKind, elapsedMs: number): number {
  const base = overRound(elapsedMs, 1150, 620);
  const factor = kind === 'gold' ? 0.7 : kind === 'snowman' ? 1.25 : 1;
  return Math.round(base * factor);
}

// How many can be up at once.
export function maxTargets(elapsedMs: number): number {
  if (elapsedMs < 8_000) return 1;
  if (elapsedMs < 20_000) return 2;
  return 3;
}

// `random` is a number from 0 to 1.
export function pickKind(random: number, elapsedMs: number): TargetKind {
  if (random < GOLD_CHANCE) return 'gold';
  if (elapsedMs >= SNOWMAN_FROM_MS && random < GOLD_CHANCE + SNOWMAN_CHANCE) return 'snowman';
  return 'friend';
}

// Points for a hit and the new streak. Hitting the snowman costs points and breaks the streak.
export function scoreHit(kind: TargetKind, combo: number): { points: number; combo: number } {
  if (kind === 'snowman') return { points: POINTS.snowman, combo: 0 };
  const nextCombo = combo + 1;
  const multiplier = nextCombo >= COMBO_FOR_DOUBLE ? 2 : 1;
  return { points: POINTS[kind] * multiplier, combo: nextCombo };
}
