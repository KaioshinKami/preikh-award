-- Rounds of the snowball game. A round starts on the server, so a score is only taken once a
-- round has really been played for its full time.
create table game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id integer not null references users (id) on delete cascade,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  score integer check (score between -1000 and 1000)
);

create index game_sessions_user_id_idx on game_sessions (user_id);
create index game_sessions_score_idx on game_sessions (score desc) where score is not null;
