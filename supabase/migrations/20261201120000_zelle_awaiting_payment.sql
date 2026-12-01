-- Hold manual Zelle checkout orders until the owner confirms the money arrived.
-- Run this in the Supabase SQL editor. It does not change existing order rows.
-- Orders already in production, shipped, or completed keep their current status.
-- After this is applied, new Zelle checkouts are inserted as awaiting_payment.
-- Admin can move an order back, including in_production -> awaiting_payment.
-- Start Production is rejected while the order is still awaiting_payment.
-- customer_claim_order_payment only records that the customer says they paid.

alter table public.order_requests add column if not exists payment_submitted_at timestamptz;
alter table public.order_requests add column if not exists payment_confirmed_at timestamptz;

-- Existing rows are not rewritten. Awaiting Payment applies only to new manual Zelle inserts
-- and to orders an admin explicitly moves there. Widen a pre-existing status check if one
-- would reject the new status, and leave the table unconstrained if live data uses another status.
do $$
declare
  constraint_row record;
  extra_status text;
  allowed_sql text := '''new'',''awaiting_payment'',''payment_submitted'',''paid'',''in_production'',''sent_to_production'',''shipped'',''completed'',''rejected'',''archived''';
begin
  select status into extra_status
  from public.order_requests
  where status not in (
    'new', 'awaiting_payment', 'payment_submitted', 'paid', 'in_production',
    'sent_to_production', 'shipped', 'completed', 'rejected', 'archived'
  )
  limit 1;

  for constraint_row in
    select c.conname, pg_get_constraintdef(c.oid) as definition
    from pg_constraint c
    where c.conrelid = 'public.order_requests'::regclass
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ilike '%status%'
  loop
    if position(quote_literal('awaiting_payment') in constraint_row.definition) > 0 then
      continue;
    end if;
    if extra_status is not null then
      raise exception 'Cannot widen order status constraint % because existing status % is outside the known list. Definition: %',
        constraint_row.conname, extra_status, constraint_row.definition;
    end if;
    execute format('alter table public.order_requests drop constraint %I', constraint_row.conname);
    execute format(
      'alter table public.order_requests add constraint %I check (status in (%s))',
      constraint_row.conname,
      allowed_sql
    );
  end loop;
end $$;

create or replace function public.submit_order_request(
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_shipping_address jsonb,
  p_items jsonb,
  p_payment_method text,
  p_original_amount numeric,
  p_notes text,
  p_discount_code text default null,
  p_is_negotiated_offer boolean default false,
  p_is_test boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  selected public.discount_codes;
  validation jsonb;
  new_order public.order_requests;
  effective_customer_id uuid;
  test_profile public.admin_profiles;
  product_names text[];
  categories text[];
  discount numeric(10,2) := 0;
  final_amount numeric(10,2);
  items_amount numeric(10,2);
  item_value jsonb;
  selected_height numeric;
  submitted_price numeric;
  expected_price numeric;
  price_settings jsonb;
  two_foot_price numeric;
  three_foot_price numeric;
  full_height numeric;
  full_price numeric;
  extra_inch_price numeric;
  initial_status text := 'new';
begin
  if coalesce(p_original_amount, 0) < 0 then raise exception 'Original amount cannot be negative.'; end if;
  if jsonb_typeof(coalesce(p_items, '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_items, '[]'::jsonb)) = 0 then raise exception 'At least one order item is required.'; end if;
  if p_is_test then
    select * into test_profile from public.admin_profiles where user_id = auth.uid() and test_mode_enabled for update;
    if test_profile.user_id is null then raise exception 'Admin Test Mode is not enabled.'; end if;
    effective_customer_id := case when test_profile.test_customer_type = 'member' then auth.uid() else null end;
  else
    effective_customer_id := auth.uid();
  end if;

  select edits #> '{lastPublishedSnapshot,priceSettings}' into price_settings
  from public.site_edits where page_key = 'admin-global';
  two_foot_price := coalesce(nullif((price_settings->>'twoFootPrice')::numeric, 0), 35.00);
  three_foot_price := coalesce(nullif((price_settings->>'threeFootPrice')::numeric, 0), 50.00);
  full_height := coalesce(nullif((price_settings->>'fullHeight')::numeric, 0), 78);
  full_price := coalesce(nullif((price_settings->>'fullPrice')::numeric, 0), 129.99);
  extra_inch_price := coalesce(nullif((price_settings->>'extraInchPrice')::numeric, 0), 2.00);

  items_amount := 0;
  for item_value in select value from jsonb_array_elements(p_items) as entries(value)
  loop
    if jsonb_typeof(item_value) <> 'object' then raise exception 'Every order item must be an object.'; end if;
    selected_height := (item_value->>'selected_height')::numeric;
    submitted_price := (item_value->>'price')::numeric;
    if selected_height < 24 or selected_height > 120 then raise exception 'Order item height must be between 24 and 120 inches.'; end if;
    if coalesce((item_value->>'finish_extra')::numeric, 0) <> 0 then raise exception 'Unsupported finish price.'; end if;
    expected_price := case
      when selected_height <= 36 then two_foot_price + ((selected_height - 24) * ((three_foot_price - two_foot_price) / 12))
      when selected_height <= full_height then three_foot_price + ((selected_height - 36) * ((full_price - three_foot_price) / greatest(1, full_height - 36)))
      else full_price + ((selected_height - full_height) * extra_inch_price)
    end;
    expected_price := round(expected_price, 2);
    if round(submitted_price, 2) <> expected_price then raise exception 'Order item price does not match the published server price.'; end if;
    items_amount := items_amount + expected_price;
  end loop;

  select
    coalesce(array_agg(value->>'name'), array[]::text[]),
    coalesce(array_agg(value->>'category') filter (where nullif(value->>'category', '') is not null), array[]::text[])
  into product_names, categories
  from jsonb_array_elements(p_items) as item(value);
  if round(items_amount, 2) <> round(p_original_amount, 2) then raise exception 'Order subtotal does not match the submitted items.'; end if;

  if nullif(trim(coalesce(p_discount_code, '')), '') is not null then
    select * into selected from public.discount_codes where upper(code) = upper(trim(p_discount_code)) for update;
    if selected.id is null then raise exception 'Discount code not found.'; end if;
    validation := public.validate_discount_code(selected.code, p_original_amount, p_customer_email, product_names, categories, p_is_negotiated_offer);
    if not coalesce((validation->>'valid')::boolean, false) then raise exception '%', validation->>'message'; end if;
    discount := (validation->>'discount_amount')::numeric;
  end if;
  final_amount := greatest(round(coalesce(p_original_amount, 0) - discount, 2), 0);

  if not coalesce(p_is_test, false) and (
    position('zelle' in lower(coalesce(p_payment_method, ''))) > 0
    or position('payment method key: zelle' in lower(coalesce(p_notes, ''))) > 0
  ) then
    initial_status := 'awaiting_payment';
  end if;

  insert into public.order_requests (
    customer_id, customer_name, customer_email, customer_phone, shipping_address, items,
    payment_method, subtotal, original_amount, customer_fee, applied_discount_code,
    discount_amount, total, status, notes, is_test
  ) values (
    effective_customer_id, nullif(trim(p_customer_name), ''), nullif(trim(p_customer_email), ''),
    nullif(trim(coalesce(p_customer_phone, '')), ''), coalesce(p_shipping_address, '{}'::jsonb), p_items,
    case when p_is_test then 'TEST - no real payment' else p_payment_method end,
    p_original_amount, p_original_amount, 0, selected.code, discount, final_amount, initial_status, p_notes, p_is_test
  ) returning * into new_order;

  insert into public.order_events (order_request_id, event_type, actor_user_id, is_test)
  values (new_order.id, 'order_submitted', auth.uid(), p_is_test);

  if selected.id is not null then
    insert into public.discount_redemptions (
      discount_code_id, customer_id, guest_email, order_request_id,
      original_amount, discount_amount, final_amount, is_test
    ) values (
      selected.id, effective_customer_id, case when effective_customer_id is null then lower(trim(p_customer_email)) else null end,
      new_order.id, p_original_amount, discount, final_amount, p_is_test
    );
  end if;

  return jsonb_build_object(
    'order_id', new_order.id,
    'discount_code', new_order.applied_discount_code,
    'discount_amount', new_order.discount_amount,
    'original_amount', new_order.original_amount,
    'final_amount', new_order.total,
    'status', new_order.status,
    'is_test', new_order.is_test
  );
end;
$$;

create or replace function public.confirm_offer_payment(p_offer_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  current_offer public.offers;
  related_order public.order_requests;
  accepted_amount numeric(10,2);
  created_order boolean := false;
begin
  if not public.is_current_user_admin() then raise exception 'Admin access is required.'; end if;
  select * into current_offer from public.offers where id = p_offer_id for update;
  if current_offer.id is null then raise exception 'Offer not found.'; end if;

  select * into related_order from public.order_requests where source_offer_id = p_offer_id;
  if current_offer.status = 'paid' and related_order.id is not null then
    return jsonb_build_object('offer_id', current_offer.id, 'order_id', related_order.id, 'created', false, 'already_confirmed', true);
  end if;
  if current_offer.status <> 'payment_submitted' then raise exception 'Payment has not been submitted for this offer.'; end if;
  if current_offer.payment_items is null or current_offer.payment_method is null then raise exception 'Payment details are incomplete.'; end if;

  accepted_amount := round(coalesce(current_offer.buyer_final_amount, current_offer.seller_counter_amount, current_offer.amount), 2);
  insert into public.order_requests (
    source_offer_id, customer_id, customer_name, customer_email, customer_phone,
    shipping_address, items, payment_method, subtotal, original_amount, customer_fee,
    discount_amount, total, status, notes, is_test, payment_confirmed_at
  ) values (
    current_offer.id, current_offer.customer_id, current_offer.customer_name, current_offer.customer_email,
    current_offer.payment_customer_phone, coalesce(current_offer.payment_shipping_address, '{}'::jsonb),
    current_offer.payment_items, current_offer.payment_method, accepted_amount, accepted_amount, 0,
    0, accepted_amount, 'new', current_offer.payment_notes, current_offer.is_test, now()
  ) on conflict (source_offer_id) where source_offer_id is not null do nothing
  returning * into related_order;

  if related_order.id is null then
    select * into related_order from public.order_requests where source_offer_id = p_offer_id;
  else
    created_order := true;
    insert into public.order_events (order_request_id, event_type, actor_user_id, is_test)
    values (related_order.id, 'payment_confirmed_order_created', auth.uid(), current_offer.is_test);
  end if;
  if related_order.id is null then raise exception 'Could not create the related order.'; end if;

  update public.offers set status = 'paid' where id = p_offer_id returning * into current_offer;
  return jsonb_build_object('offer_id', current_offer.id, 'order_id', related_order.id, 'created', created_order, 'already_confirmed', false);
end;
$$;

create or replace function public.admin_update_order_status(p_order_id uuid, p_status text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_order public.order_requests;
  updated public.order_requests;
begin
  if not public.is_current_user_admin() then raise exception 'Admin access is required.'; end if;
  if p_status not in ('new', 'awaiting_payment', 'in_production', 'shipped', 'completed', 'rejected', 'archived') then
    raise exception 'Unsupported order status.';
  end if;

  select * into current_order from public.order_requests where id = p_order_id for update;
  if current_order.id is null then raise exception 'Order not found.'; end if;

  -- Payment confirmation is the only forward path out of Awaiting Payment.
  -- Moving back (for example in_production -> awaiting_payment or new, or shipped -> in_production)
  -- stays allowed. Orders already in production, shipped, or completed are not rewritten.
  if current_order.status = 'awaiting_payment' and p_status in ('in_production', 'shipped', 'completed') then
    raise exception 'Confirm that payment was received before starting production.';
  end if;

  update public.order_requests
  set status = p_status,
      updated_at = now(),
      archived_at = case when p_status = 'archived' then now() else archived_at end,
      payment_confirmed_at = case
        when p_status = 'new' and current_order.status = 'awaiting_payment' then now()
        when p_status = 'awaiting_payment' then null
        else payment_confirmed_at
      end
  where id = p_order_id
  returning * into updated;

  if updated.id is null then raise exception 'Order not found.'; end if;
  insert into public.order_events (order_request_id, event_type, actor_user_id, is_test)
  values (
    updated.id,
    case
      when p_status = 'new' and current_order.status = 'awaiting_payment' then 'payment_confirmed'
      else p_status
    end,
    auth.uid(),
    updated.is_test
  );
  return to_jsonb(updated);
end;
$$;

create or replace function public.customer_claim_order_payment(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_order public.order_requests;
begin
  if p_order_id is null then raise exception 'Order not found.'; end if;
  select * into current_order from public.order_requests where id = p_order_id for update;
  if current_order.id is null then raise exception 'Order not found.'; end if;
  if current_order.customer_id is not null and current_order.customer_id is distinct from auth.uid() then
    raise exception 'This order cannot be updated.';
  end if;
  if current_order.status <> 'awaiting_payment' then
    raise exception 'This order is not awaiting a payment claim.';
  end if;
  if current_order.payment_submitted_at is not null then
    return jsonb_build_object(
      'order_id', current_order.id,
      'status', current_order.status,
      'payment_submitted_at', current_order.payment_submitted_at,
      'already_recorded', true
    );
  end if;

  update public.order_requests
  set payment_submitted_at = now(),
      updated_at = now()
  where id = p_order_id
  returning * into current_order;

  insert into public.order_events (order_request_id, event_type, actor_user_id, is_test)
  values (current_order.id, 'payment_submitted', auth.uid(), current_order.is_test);

  return jsonb_build_object(
    'order_id', current_order.id,
    'status', current_order.status,
    'payment_submitted_at', current_order.payment_submitted_at,
    'already_recorded', false
  );
end;
$$;

revoke all on function public.submit_order_request(text, text, text, jsonb, jsonb, text, numeric, text, text, boolean, boolean) from public;
revoke all on function public.confirm_offer_payment(uuid) from public;
revoke all on function public.admin_update_order_status(uuid, text) from public;
revoke all on function public.customer_claim_order_payment(uuid) from public;
grant execute on function public.submit_order_request(text, text, text, jsonb, jsonb, text, numeric, text, text, boolean, boolean) to anon, authenticated;
grant execute on function public.confirm_offer_payment(uuid) to authenticated;
grant execute on function public.admin_update_order_status(uuid, text) to authenticated;
grant execute on function public.customer_claim_order_payment(uuid) to anon, authenticated;
