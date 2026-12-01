const assert = (condition, message) => { if (!condition) throw new Error(message); };

const storefront = await Deno.readTextFile(new URL('../script.js', import.meta.url));
const admin = await Deno.readTextFile(new URL('../admin.js', import.meta.url));
const adminHtml = await Deno.readTextFile(new URL('../admin.html', import.meta.url));
const schema = await Deno.readTextFile(new URL('../supabase-schema.sql', import.meta.url));
const migration = await Deno.readTextFile(new URL('../supabase/migrations/20261201120000_zelle_awaiting_payment.sql', import.meta.url));
const oneOff = await Deno.readTextFile(new URL('../supabase/one-off-mvp-20261130-w4ec-awaiting-payment.sql', import.meta.url));

function sourceRange(source, startToken, endToken) {
  const start = source.indexOf(startToken);
  const end = source.indexOf(endToken, start + startToken.length);
  assert(start >= 0 && end > start, `missing source range ${startToken}`);
  return source.slice(start, end);
}

Deno.test('Zelle checkout is held for manual confirmation and other methods stay immediate', () => {
  assert(schema.includes("initial_status := 'awaiting_payment'"), 'schema must insert Zelle orders as awaiting payment');
  assert(migration.includes("initial_status := 'awaiting_payment'"), 'migration must insert Zelle orders as awaiting payment');
  assert(schema.includes("initial_status text := 'new'") && migration.includes("initial_status text := 'new'"), 'non-Zelle orders must still start as new');
  assert(schema.includes('not coalesce(p_is_test, false)') && migration.includes('not coalesce(p_is_test, false)'), 'test orders must not be forced into the Zelle hold');
  assert(storefront.includes('Payment method key: zelle'), 'checkout must mark a Zelle request so a renamed label is still held');
  assert(storefront.includes("client.rpc('customer_claim_order_payment'"), 'I\'ve Completed Payment must record a claim for Zelle orders');
  assert(storefront.includes('This is not confirmation that the money arrived'), 'the customer claim must not be described as paid');
  assert(storefront.includes('Thank you. Payment marked as completed'), 'non-Zelle payment reporting must keep its existing message');
  assert(storefront.includes('Put order number') && storefront.includes('Zelle memo') && storefront.includes('(508) 463-5910'), 'Zelle instructions must include the existing recipient and the order number memo');
  assert(!migration.includes('MVP-20261130-W4EC') && !schema.includes('Alexandra Scarpello'), 'the schema migration must not rewrite the existing unpaid order');
});

Deno.test('customer Zelle confirmation names the pending total and memo', () => {
  const code = [
    'function getAdminGlobalDisplaySettings() { return {}; }',
    sourceRange(storefront, 'const defaultCheckoutPaymentMethods', 'function ensureCartShell'),
    sourceRange(storefront, 'function isZellePaymentSelection', 'function getCommerceClient')
  ].join('\n');
  const runtime = new Function('formatMoney', 'window', 'structuredClone', `${code}; return { isZellePaymentSelection, zellePaymentInstructions, resolvedCheckoutPaymentMethod, defaultCheckoutPaymentMethods };`)(
    (price) => '$' + Number(price).toFixed(2),
    {},
    structuredClone
  );
  assert(runtime.isZellePaymentSelection('zelle'), 'the Zelle method key must be recognized');
  assert(!runtime.isZellePaymentSelection('paypal'), 'PayPal must not use the Zelle hold copy');
  const instructions = runtime.zellePaymentInstructions({
    orderNumber: 'MVP-20261130-W4EC',
    total: 129.99,
    method: runtime.defaultCheckoutPaymentMethods.zelle
  });
  assert(instructions.includes('Payment is pending'), 'confirmation must say payment is pending');
  assert(instructions.includes('$129.99'), 'confirmation must show the exact total');
  assert(instructions.includes('(508) 463-5910'), 'confirmation must use the existing Zelle phone');
  assert(instructions.includes('MVP-20261130-W4EC') && instructions.includes('Zelle memo'), 'confirmation must ask for the order number in the Zelle memo');
  assert(instructions.includes('does not mark this order paid'), 'confirmation must say the customer button is not payment confirmation');
});

Deno.test('admin board holds Zelle orders and can move an order back', () => {
  assert(adminHtml.includes('id="adminOrdersAwaitingPayment"') && adminHtml.includes('>Awaiting Payment<'), 'Orders must show an Awaiting Payment column');
  assert(adminHtml.includes('admin-orders-awaiting-payment'), 'the Awaiting Payment column must be visually marked');
  assert(admin.includes('Confirm Payment Received'), 'awaiting cards need a confirm action');
  assert(admin.includes('data-confirm-order-payment="true"') && admin.includes('data-order-status="new"'), 'confirming payment must move the order to New Orders');
  assert(admin.includes("status === 'new'") && admin.includes("label: 'Start Production'"), 'Start Production remains only for orders already in New Orders');
  assert(!admin.includes("awaiting_payment'\n    ? { status: 'in_production'"), 'Awaiting Payment must not offer Start Production');
  assert(admin.includes('Requested method:') && admin.includes('unverified') && admin.includes('payment confirmed'), 'Zelle must be labeled as a requested method until it is confirmed');
  assert(admin.includes('<strong>Pay:</strong>'), 'non-Zelle orders must keep the Pay label');
  assert(admin.includes('Customer says they paid') && admin.includes('not confirmation that the money arrived'), 'a customer payment claim must be visible and must not count as paid');
  assert(admin.includes('data-order-move-back') && admin.includes('Move Back'), 'each movable card needs a Move Back action');
  assert(admin.includes("value: 'awaiting_payment', label: 'Awaiting Payment'") && admin.includes("value: 'new', label: 'New Orders'"), 'production orders must be able to move back to Awaiting Payment or New Orders');
  assert(admin.includes("value: 'in_production', label: 'In Production'"), 'shipped orders must be able to move back to In Production');
  assert(admin.includes('Move this order back to Awaiting Payment?'), 'moving back requires a confirm prompt');

  const helpers = sourceRange(admin, 'function isZelleOrder', 'function rejectedOrderApologyEmail');
  const runtime = new Function(`function escapeAdminHtml(value) { return String(value ?? ''); }\n${helpers}\nreturn { isZelleOrder, orderPaymentLabel, orderMoveBackOptions, orderMoveBackMarkup };`)();
  const zelle = { id: 'order-1', payment_method: 'Zelle', notes: 'Order number: MVP-20261130-W4EC\nPayment method key: zelle' };
  assert(runtime.isZelleOrder(zelle), 'Zelle orders must be detected from the method or the stored key');
  assert(!runtime.isZelleOrder({ payment_method: 'PayPal' }), 'PayPal orders must stay on the normal path');
  assert(runtime.orderPaymentLabel(zelle).includes('Requested method:') && runtime.orderPaymentLabel(zelle).includes('unverified'), 'unconfirmed Zelle stays unverified');
  assert(runtime.orderPaymentLabel({ ...zelle, payment_confirmed_at: '2026-12-01T00:00:00Z' }).includes('payment confirmed'), 'confirmed Zelle is labeled confirmed');
  assert(runtime.orderPaymentLabel({ payment_method: 'PayPal' }).includes('Pay:'), 'PayPal keeps the original Pay label');
  const productionMoves = runtime.orderMoveBackOptions('in_production').map((option) => option.value);
  assert(productionMoves.includes('awaiting_payment') && productionMoves.includes('new'), 'an in-production order can return to Awaiting Payment or New Orders');
  assert(runtime.orderMoveBackOptions('shipped').map((option) => option.value).includes('in_production'), 'a shipped order can return to In Production');
  assert(runtime.orderMoveBackOptions('awaiting_payment').length === 0, 'Awaiting Payment is the first hold and has no earlier step');
  const markup = runtime.orderMoveBackMarkup({ id: 'order-1' }, 'in_production');
  assert(markup.includes('Move Back') && markup.includes('Awaiting Payment') && markup.includes('New Orders'), 'the in-production card must offer both previous columns');
});

Deno.test('Supabase status changes block production and allow the unpaid order to move back', () => {
  for (const source of [schema, migration]) {
    assert(source.includes("p_status not in ('new', 'awaiting_payment', 'in_production', 'shipped', 'completed', 'rejected', 'archived')"), 'awaiting_payment must be an allowed admin status');
    assert(source.includes("current_order.status = 'awaiting_payment' and p_status in ('in_production', 'shipped', 'completed')"), 'production cannot start from Awaiting Payment');
    assert(source.includes('Confirm that payment was received before starting production.'), 'the database must reject Start Production before confirmation');
    assert(source.includes("when p_status = 'awaiting_payment' then null"), 'moving back to Awaiting Payment clears a previous confirmation');
    assert(source.includes("when p_status = 'new' and current_order.status = 'awaiting_payment' then now()"), 'confirming payment records the confirmation time');
    assert(source.includes('payment_submitted_at = now()'), 'the customer claim must be stored without changing status');
    assert(source.includes("current_order.status <> 'awaiting_payment'"), 'a payment claim cannot be recorded as paid on another status');
    assert(source.includes('grant execute on function public.customer_claim_order_payment(uuid) to anon, authenticated'), 'guests and members must be able to record the claim');
  }
  assert(oneOff.includes('MVP-20261130-W4EC') && oneOff.includes('Alexandra Scarpello') && oneOff.includes('129.99'), 'the one-off must target the unpaid November 30 order');
  assert(oneOff.includes("status = 'awaiting_payment'") && oneOff.includes("status = 'in_production'"), 'the one-off must move that in-production order to awaiting payment');
  assert(oneOff.includes('match_count <> 1'), 'the one-off must stop if it does not match exactly one order');
  assert(!oneOff.includes('in_production') || oneOff.includes("status = 'in_production'"), 'the one-off must not move every in-production order');
});
