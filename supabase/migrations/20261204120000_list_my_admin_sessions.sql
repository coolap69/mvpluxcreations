-- List the signed-in admin's own active login sessions.
-- The owner applies this file in the Supabase SQL editor. The website deploy does not run it.

begin;

create or replace function public.list_my_admin_sessions()
returns table (
  id uuid,
  user_agent text,
  ip text,
  created_at timestamptz,
  refreshed_at timestamptz,
  not_after timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_current_user_admin() then
    raise exception 'Admin access is required.';
  end if;

  return query
  select
    s.id,
    s.user_agent,
    pg_catalog.host(s.ip),
    s.created_at,
    case
      when s.refreshed_at is null then null
      else s.refreshed_at at time zone 'utc'
    end,
    s.not_after
  from auth.sessions as s
  where s.user_id = (select auth.uid())
    and (s.not_after is null or s.not_after > pg_catalog.now())
  order by s.refreshed_at desc nulls last, s.created_at desc;
end;
$$;

revoke all on function public.list_my_admin_sessions() from public, anon, authenticated;
grant execute on function public.list_my_admin_sessions() to authenticated;

commit;
