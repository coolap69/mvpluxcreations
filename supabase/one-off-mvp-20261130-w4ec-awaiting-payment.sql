-- One-off for the Supabase SQL editor.
-- Park unpaid Zelle order MVP-20261130-W4EC (Alexandra Scarpello, $129.99)
-- in Awaiting Payment immediately, before the website update is deployed.
-- This statement does not add columns or replace functions.
-- It changes that order only while it is still in production.
-- If it does not match exactly one row, nothing is saved.

do $$
declare
  match_count integer;
  updated_count integer;
begin
  select count(*) into match_count
  from public.order_requests
  where notes ilike '%MVP-20261130-W4EC%'
    and customer_name ilike '%Alexandra Scarpello%'
    and total = 129.99
    and status = 'in_production'
    and coalesce(payment_method, '') ilike '%zelle%';

  if match_count <> 1 then
    raise exception 'Expected exactly one in-production Zelle order for MVP-20261130-W4EC (Alexandra Scarpello, $129.99). Found %. No rows were changed.', match_count;
  end if;

  update public.order_requests
  set status = 'awaiting_payment',
      updated_at = now()
  where notes ilike '%MVP-20261130-W4EC%'
    and customer_name ilike '%Alexandra Scarpello%'
    and total = 129.99
    and status = 'in_production'
    and coalesce(payment_method, '') ilike '%zelle%';

  get diagnostics updated_count = row_count;
  if updated_count <> 1 then
    raise exception 'Expected to update one order, updated %.', updated_count;
  end if;
end $$;
