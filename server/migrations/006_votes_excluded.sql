-- An admin can tick a user's votes off: they stay stored, but no result, statistic or ceremony
-- counts them until the tick is taken away again.
alter table users add column votes_excluded boolean not null default false;
