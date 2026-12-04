import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createTestApp } from './test-app.ts';

type TestApp = Awaited<ReturnType<typeof createTestApp>>;
type Nomination = { id: number; nominees: { id: number; name: string; votes: number }[] };

let testApp: TestApp;
let adminCookie: string;
let first: Nomination;
const voters: { id: number; cookie: string }[] = [];

async function register(name: string): Promise<{ id: number; cookie: string }> {
  const response = await testApp.app.inject({
    method: 'POST',
    url: '/api/auth/register',
    payload: { name, email: `${name.toLowerCase()}@example.com`, password: 'long-enough-password' },
  });
  const session = response.cookies.find((cookie) => cookie.name === 'preikh_session');
  assert.ok(session);
  const [{ id }] = await testApp.sql<{ id: number }[]>`
    select id from users where email = ${`${name.toLowerCase()}@example.com`}
  `;
  return { id, cookie: `preikh_session=${session.value}` };
}

async function adminGet<T>(url: string): Promise<T> {
  const response = await testApp.app.inject({
    method: 'GET',
    url,
    headers: { cookie: adminCookie },
  });
  assert.equal(response.statusCode, 200);
  return response.json<T>();
}

async function votesFor(nomineeName: string): Promise<number> {
  const { nominations } = await adminGet<{ nominations: Nomination[] }>('/api/admin/nominations');
  const nominee = nominations
    .find((nomination) => nomination.id === first.id)!
    .nominees.find((item) => item.name === nomineeName)!;
  return nominee.votes;
}

function setExcluded(userId: number, excluded: boolean, cookie = adminCookie) {
  return testApp.app.inject({
    method: 'PUT',
    url: `/api/admin/users/${userId}/votes-excluded`,
    headers: { cookie },
    payload: { excluded },
  });
}

before(async () => {
  testApp = await createTestApp();
  adminCookie = (await register('Admin')).cookie;
  await testApp.sql`update users set role = 'admin' where email = 'admin@example.com'`;
  for (const name of ['Alice', 'Bob', 'Carol']) voters.push(await register(name));

  [first] = (await adminGet<{ nominations: Nomination[] }>('/api/admin/nominations')).nominations;
  // Alice and Bob vote for "One", Carol for "Two".
  const choices = ['One', 'One', 'Two'];
  for (const [index, voter] of voters.entries()) {
    const nominee = first.nominees.find((item) => item.name === choices[index])!;
    const response = await testApp.app.inject({
      method: 'POST',
      url: '/api/votes',
      headers: { cookie: voter.cookie },
      payload: { nominationId: first.id, nomineeId: nominee.id },
    });
    assert.equal(response.statusCode, 201);
  }
});

after(() => testApp.close());

test('every vote counts until someone is ticked off', async () => {
  assert.equal(await votesFor('One'), 2);
  assert.equal(await votesFor('Two'), 1);
});

test("a ticked-off user's votes leave the results and the statistics", async () => {
  assert.equal((await setExcluded(voters[0].id, true)).statusCode, 200);

  assert.equal(await votesFor('One'), 1);
  const stats = await adminGet<{
    totals: { votes: number; voters: number };
    votesByDay: { votes: number }[];
  }>('/api/admin/stats');
  assert.equal(stats.totals.votes, 2);
  assert.equal(stats.totals.voters, 2);
  assert.equal(
    stats.votesByDay.reduce((sum, day) => sum + day.votes, 0),
    2,
  );

  const { users } = await adminGet<{
    users: { id: number; votes: number; votesExcluded: boolean }[];
  }>('/api/admin/users');
  const alice = users.find((user) => user.id === voters[0].id)!;
  // The vote is still stored, only no longer counted.
  assert.deepEqual([alice.votes, alice.votesExcluded], [1, true]);

  const { votes } = await adminGet<{ votes: { userId: number; excluded: boolean }[] }>(
    '/api/admin/votes',
  );
  assert.equal(votes.find((vote) => vote.userId === voters[0].id)?.excluded, true);
  assert.equal(votes.find((vote) => vote.userId === voters[1].id)?.excluded, false);
});

test('taking the tick away counts the votes again', async () => {
  assert.equal((await setExcluded(voters[0].id, false)).statusCode, 200);
  assert.equal(await votesFor('One'), 2);
});

test('only an admin can tick votes off', async () => {
  assert.equal((await setExcluded(voters[0].id, true, voters[1].cookie)).statusCode, 403);
  assert.equal((await setExcluded(999999, true)).statusCode, 404);
});
