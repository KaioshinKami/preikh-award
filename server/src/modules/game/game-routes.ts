import type { FastifyInstance } from 'fastify';
import { ApiError } from '../../api-error.ts';
import { findSessionUser, getCurrentUser, requireUser } from '../auth/session.ts';

// A round lasts 30 seconds in the browser; a score is taken only after nearly that long,
// and only within a while of starting.
const MIN_ROUND_SECONDS = 28;
const MAX_ROUND_MINUTES = 15;
// Far above anything a real round can reach.
const MAX_SCORE = 500;
const LEADERBOARD_SIZE = 10;
const UUID_PATTERN =
  '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$';

const START_RATE_LIMIT = { rateLimit: { max: 120, timeWindow: '1 hour' } };

const finishSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: { id: { type: 'string', pattern: UUID_PATTERN } },
  },
  body: {
    type: 'object',
    required: ['score'],
    additionalProperties: false,
    properties: { score: { type: 'integer', minimum: -MAX_SCORE, maximum: MAX_SCORE } },
  },
};

type LeaderRow = { userId: number; name: string; best: number };

// The snowball game: rounds are started and finished here, and everyone's best score makes the
// leaderboard. Anyone can play; only signed-in players get onto the board.
export async function gameRoutes(app: FastifyInstance) {
  app.get('/leaderboard', async (request, reply) => {
    const user = await findSessionUser(request);
    const leaders = await app.sql<LeaderRow[]>`
      select u.id as user_id, u.name, max(s.score)::int as best
      from game_sessions s
      join users u on u.id = s.user_id
      where s.score is not null
      group by u.id
      order by best desc, u.name
      limit ${LEADERBOARD_SIZE}
    `;

    let me: { best: number; rank: number } | null = null;
    if (user) {
      const [mine] = await app.sql<{ best: number | null }[]>`
        select max(score)::int as best from game_sessions
        where user_id = ${user.id} and score is not null
      `;
      if (mine.best !== null) {
        // Equal scores share a place.
        const [{ rank }] = await app.sql<{ rank: number }[]>`
          select count(*)::int + 1 as rank from (
            select max(score) as best from game_sessions
            where score is not null
            group by user_id
          ) others
          where others.best > ${mine.best}
        `;
        me = { best: mine.best, rank };
      }
    }

    reply.header('Cache-Control', 'private, no-store');
    return {
      leaders: leaders.map(({ userId, name, best }) => ({ name, best, isMe: userId === user?.id })),
      me,
    };
  });

  app.post(
    '/rounds',
    { preHandler: requireUser, config: START_RATE_LIMIT },
    async (request, reply) => {
      const [round] = await app.sql<{ id: string }[]>`
        insert into game_sessions (user_id) values (${getCurrentUser(request).id}) returning id
      `;
      return reply.code(201).send({ id: round.id });
    },
  );

  // A round counts once: it must be the player's own, unfinished, and played for its full time.
  app.post<{ Params: { id: string }; Body: { score: number } }>(
    '/rounds/:id/finish',
    { preHandler: requireUser, schema: finishSchema },
    async (request) => {
      const [round] = await app.sql<{ score: number }[]>`
        update game_sessions set score = ${request.body.score}, finished_at = now()
        where id = ${request.params.id}
          and user_id = ${getCurrentUser(request).id}
          and finished_at is null
          and now() - started_at
            between make_interval(secs => ${MIN_ROUND_SECONDS})
            and make_interval(mins => ${MAX_ROUND_MINUTES})
        returning score
      `;
      if (!round) {
        throw new ApiError(409, 'Этот раунд не засчитан', 'round_not_accepted');
      }
      return { score: round.score };
    },
  );
}
