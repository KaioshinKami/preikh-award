import { useEffect, useRef, useState } from 'react';
import {
  HOLE_COUNT,
  maxTargets,
  pickKind,
  ROUND_MS,
  scoreHit,
  spawnGapMs,
  upTimeMs,
  type TargetKind,
} from '../lib/game-rules';

export type GamePhase = 'ready' | 'countdown' | 'playing' | 'over';

// "up" while it can be hit; "hit" while it shows the splat; "gone" while it ducks away unhit.
export type Target = { id: number; hole: number; kind: TargetKind; state: 'up' | 'hit' | 'gone' };

// The "+1", "+5" or "−3" that floats up from a hole.
export type Floater = { id: number; hole: number; points: number };

type GameEvents = {
  onCountdown?: () => void;
  onStart?: () => void;
  onHit?: (kind: TargetKind, streak: number) => void;
  onEnd?: (score: number) => void;
};

const COUNTDOWN_FROM = 3;
const COUNTDOWN_STEP_MS = 700;
const TICK_MS = 100;
const FIRST_SPAWN_MS = 350;
const HIT_SHOW_MS = 420;
const DUCK_MS = 220;
const FLOATER_MS = 800;

const HOLES = Array.from({ length: HOLE_COUNT }, (_, index) => index);

// One round of the snowball game. Everything that the timers read lives in refs, so a timer set
// in one render always sees the latest state.
export function useSnowballGame(events: GameEvents) {
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [countdown, setCountdown] = useState(COUNTDOWN_FROM);
  const [timeLeftMs, setTimeLeftMs] = useState(ROUND_MS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [targets, setTargets] = useState<Target[]>([]);
  const [floaters, setFloaters] = useState<Floater[]>([]);

  const eventsRef = useRef(events);
  eventsRef.current = events;
  const timers = useRef(new Set<number>());
  const isRunning = useRef(false);
  const startedAt = useRef(0);
  const nextId = useRef(1);
  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const targetsRef = useRef<Target[]>([]);

  const later = (action: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      action();
    }, ms);
    timers.current.add(id);
  };

  const clearTimers = () => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current.clear();
  };

  useEffect(() => clearTimers, []);

  const updateTargets = (update: (list: Target[]) => Target[]) => {
    targetsRef.current = update(targetsRef.current);
    setTargets(targetsRef.current);
  };

  const setStreakValue = (value: number) => {
    streakRef.current = value;
    setStreak(value);
  };

  const removeTarget = (id: number) =>
    updateTargets((list) => list.filter((target) => target.id !== id));

  // A face that wasn't hit in time ducks back down and breaks the streak; a snowman left alone
  // is exactly right.
  const duck = (id: number) => {
    const target = targetsRef.current.find((item) => item.id === id);
    if (!target || target.state !== 'up') return;
    updateTargets((list) =>
      list.map((item) => (item.id === id ? { ...item, state: 'gone' } : item)),
    );
    if (target.kind !== 'snowman') setStreakValue(0);
    later(() => removeTarget(id), DUCK_MS);
  };

  const spawn = () => {
    if (!isRunning.current) return;
    const elapsed = performance.now() - startedAt.current;
    const upCount = targetsRef.current.filter((target) => target.state === 'up').length;
    const busy = new Set(targetsRef.current.map((target) => target.hole));
    const free = HOLES.filter((hole) => !busy.has(hole));

    if (upCount < maxTargets(elapsed) && free.length > 0) {
      const hole = free[Math.floor(Math.random() * free.length)];
      const kind = pickKind(Math.random(), elapsed);
      const id = nextId.current++;
      updateTargets((list) => [...list, { id, hole, kind, state: 'up' }]);
      later(() => duck(id), upTimeMs(kind, elapsed));
    }
    later(spawn, spawnGapMs(elapsed));
  };

  const finish = () => {
    isRunning.current = false;
    clearTimers();
    setTimeLeftMs(0);
    updateTargets(() => []);
    setPhase('over');
    eventsRef.current.onEnd?.(scoreRef.current);
  };

  const tick = () => {
    if (!isRunning.current) return;
    const left = ROUND_MS - (performance.now() - startedAt.current);
    if (left <= 0) {
      finish();
      return;
    }
    setTimeLeftMs(left);
    later(tick, TICK_MS);
  };

  const start = () => {
    clearTimers();
    isRunning.current = false;
    scoreRef.current = 0;
    setScore(0);
    setStreakValue(0);
    updateTargets(() => []);
    setFloaters([]);
    setTimeLeftMs(ROUND_MS);
    setCountdown(COUNTDOWN_FROM);
    setPhase('countdown');
    eventsRef.current.onCountdown?.();

    for (let step = 1; step < COUNTDOWN_FROM; step++) {
      later(() => {
        setCountdown(COUNTDOWN_FROM - step);
        eventsRef.current.onCountdown?.();
      }, step * COUNTDOWN_STEP_MS);
    }
    later(() => {
      setPhase('playing');
      isRunning.current = true;
      startedAt.current = performance.now();
      eventsRef.current.onStart?.();
      later(spawn, FIRST_SPAWN_MS);
      tick();
    }, COUNTDOWN_FROM * COUNTDOWN_STEP_MS);
  };

  const hit = (id: number) => {
    if (!isRunning.current) return;
    const target = targetsRef.current.find((item) => item.id === id);
    if (!target || target.state !== 'up') return;

    const result = scoreHit(target.kind, streakRef.current);
    scoreRef.current += result.points;
    setScore(scoreRef.current);
    setStreakValue(result.combo);
    updateTargets((list) =>
      list.map((item) => (item.id === id ? { ...item, state: 'hit' } : item)),
    );
    eventsRef.current.onHit?.(target.kind, result.combo);

    const floaterId = nextId.current++;
    setFloaters((list) => [...list, { id: floaterId, hole: target.hole, points: result.points }]);
    later(() => setFloaters((list) => list.filter((item) => item.id !== floaterId)), FLOATER_MS);
    later(() => removeTarget(id), HIT_SHOW_MS);
  };

  return { phase, countdown, timeLeftMs, score, streak, targets, floaters, start, hit };
}
