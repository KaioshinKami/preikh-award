-- The nominations are shown last to first from now on: the last one moves to the top and the
-- first (Preikh King) to the bottom, each with its own nominees.
update nominations n set position = reversed.position
from (
  select id, row_number() over (order by position desc, id desc)::int as position
  from nominations
) reversed
where n.id = reversed.id;

-- New nominations still go to the end.
select setval(
  'nominations_position_seq',
  coalesce((select max(position) from nominations), 0) + 1,
  false
);
