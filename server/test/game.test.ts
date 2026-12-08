import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createTestApp } from './test-app.ts';

type TestApp = Awaited<ReturnType<typeof createTestApp>>;
type Leaderboard = {
  leaders: { name: string; best: number; isMe: boolean }[];
  me: { best: number; rank: number } | null;
};

let testApp: TestApp;
const players: Record<'alice' | 'bob', string> = { alice: '', bob: '' };

async function register(name: string): Promise<string> {
  const response = await testApp.app.inject({
    method: 'POST',
    url: '/api/auth/register',
    payload: { name, email: `${name.toLowerCase()}@example.com`, password: 'long-enough-password' },
  });
  const session = response.cookies.find((cookie) => cookie.name === 'preikh_session');
  assert.ok(session);
  return `preikh_session=${session.value}`;
}

async function startRound(cookie: string): Promise<string> {
  const response = await testApp.app.inject({
    method: 'POST',
    url: '/api/game/rounds',
    headers: { cookie },
  });
  assert.equal(response.statusCode, 201);
  return response.json<{ id: string }>().id;
}

// Rounds last 30 seconds; the tests move the start back instead of waiting.
async function playFullTime(roundId: string): Promise<void> {
  await testApp.sql`
    update game_sessions set started_at = now() - interval '31 seconds' where id = ${roundId}
  `;
}

function finish(roundId: string, score: number, cookie: string) {
  return testApp.app.inject({
    method: 'POST',
    url: `/api/game/rounds/${roundId}/finish`,
    headers: { cookie },
    payload: { score },
  });
}

async function leaderboard(cookie?: string): Promise<Leaderboard> {
  const response = await testApp.app.inject({
    method: 'GET',
    url: '/api/game/leaderboard',
    headers: cookie ? { cookie } : {},
  });
  assert.equal(response.statusCode, 200);
  return response.json<Leaderboard>();
}

before(async () => {
  testApp = await createTestApp();
  players.alice = await register('Alice');
  players.bob = await register('Bob');
});

after(() => testApp.close());

test('guests see the board but need an account to play for it', async () => {
  assert.deepEqual(await leaderboard(), { leaders: [], me: null });
  const response = await testApp.app.inject({ method: 'POST', url: '/api/game/rounds' });
  assert.equal(response.statusCode, 401);
});

test('a score is not taken before the round has been played for its full time', async () => {
  const roundId = await startRound(players.alice);
  const response = await finish(roundId, 20, players.alice);
  assert.equal(response.statusCode, 409);
  assert.equal(response.json<{ code: string }>().code, 'round_not_accepted');
});

test('a full round counts once, and only for its own player', async () => {
  const roundId = await startRound(players.alice);
  await playFullTime(roundId);
  assert.equal((await finish(roundId, 25, players.bob)).statusCode, 409);
  assert.equal((await finish(roundId, 25, players.alice)).statusCode, 200);
  assert.equal((await finish(roundId, 99, players.alice)).statusCode, 409);
});

test('an impossible score is refused', async () => {
  const roundId = await startRound(players.alice);
  await playFullTime(roundId);
  assert.equal((await finish(roundId, 100000, players.alice)).statusCode, 400);
});

test('the board shows each player once, with their best score, best first', async () => {
  for (const [cookie, score] of [
    [players.bob, 40],
    [players.alice, 12],
    [players.bob, 31],
  ] as const) {
    const roundId = await startRound(cookie);
    await playFullTime(roundId);
    assert.equal((await finish(roundId, score, cookie)).statusCode, 200);
  }

  const board = await leaderboard(players.alice);
  assert.deepEqual(
    board.leaders.map((leader) => [leader.name, leader.best, leader.isMe]),
    [
      ['Bob', 40, false],
      ['Alice', 25, true],
    ],
  );
  assert.deepEqual(board.me, { best: 25, rank: 2 });
});
