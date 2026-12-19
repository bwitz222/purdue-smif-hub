-- Rename the "Energy & Real Estate" coverage team to "Real Estate, Energy &
-- Materials". The team now also covers Materials (Steel Dynamics moved over from
-- Industrials). The seed migration (20260804000001) is an upsert keyed on slug and
-- is left as-is, so this updates rows it already inserted.

update public.team_members
set team = 'Real Estate, Energy & Materials'
where team = 'Energy & Real Estate';
