import type { Sql } from '../../db/sql.ts';
import { listNominations } from '../nominations/nominations-repository.ts';

type StatsTotals = {
  votes: number;
  voters: number;
  users: number;
  pendingApplications: number;
};

// Days are counted in Moscow time, the time zone of the ceremony. Votes of users an admin has
// ticked off are left out, as they are from the results.
export async function getStats(sql: Sql) {
  const countedVotes = sql`
    select v.* from votes v join users u on u.id = v.user_id where not u.votes_excluded
  `;
  const [totals] = await sql<StatsTotals[]>`
    select
      (select count(*) from (${countedVotes}) counted)::int as votes,
      (select count(distinct user_id) from (${countedVotes}) counted)::int as voters,
      (select count(*) from users)::int as users,
      (select count(*) from applications where status = 'pending')::int as pending_applications
  `;
  const votesByDay = await sql<{ day: string; votes: number }[]>`
    select to_char(created_at at time zone 'Europe/Moscow', 'YYYY-MM-DD') as day, count(*)::int as votes
    from (${countedVotes}) counted
    group by day
    order by day
  `;
  const nominations = await listNominations(sql);

  return { totals, votesByDay, nominations };
}
