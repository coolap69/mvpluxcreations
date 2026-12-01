function memberAccountClient() {
  return window.getMvpluxSupabaseClient?.() || null;
}

function memberEscape(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function memberMoney(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? `$${amount.toFixed(2)}` : 'Not recorded';
}

function memberDate(value) {
  if (!value) return 'Not recorded';
  return new Date(value).toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

function memberCustomOrderItem(order) {
  return (Array.isArray(order?.items) ? order.items : []).find((item) => item?.type === 'custom-order') || null;
}

function memberCustomOrderMessagesMarkup(messages = []) {
  return messages.length
    ? `<ol class="member-custom-order-messages">${messages.map((entry) => `<li><p>${memberEscape(entry.message)}</p><time>${memberEscape(memberDate(entry.created_at))}</time></li>`).join('')}</ol>`
    : '<p class="member-custom-order-empty">No follow-up details added yet.</p>';
}

function memberCustomOrderMarkup(order, messages = []) {
  const item = memberCustomOrderItem(order);
  return `
    <article class="member-offer-card member-custom-order-card" data-member-custom-order="${memberEscape(order.id)}">
      <div class="member-offer-head">
        <h3>${memberEscape(item?.name || 'Custom standee request')}</h3>
        <span>${memberEscape(String(order.status || 'new').replace(/_/g, ' '))}</span>
      </div>
      <p><strong>Submitted:</strong> ${memberEscape(memberDate(order.created_at))}</p>
      <p><strong>Your request:</strong> ${memberEscape(item?.description || 'No description recorded')}</p>
      <p><strong>Desired height:</strong> ${memberEscape(window.MVPLUX_PRICING?.formatHeight?.(item?.selected_height) || item?.selected_height || 'Not recorded')}</p>
      <h4>Additional Details</h4>
      <div data-member-custom-order-messages>${memberCustomOrderMessagesMarkup(messages)}</div>
      <label>Add more information
        <textarea data-member-custom-order-message maxlength="3000" rows="4" placeholder="Add another detail about this request…"></textarea>
      </label>
      <div class="member-custom-order-actions">
        <button type="button" data-submit-custom-order-message>Add Timestamped Note</button>
        <span data-member-custom-order-message-status aria-live="polite"></span>
      </div>
    </article>`;
}

function memberOfferEffectiveStatus(offer) {
  const status = String(offer?.status || 'pending');
  if (status === 'countered' && offer?.expires_at && new Date(offer.expires_at).getTime() <= Date.now()) return 'expired';
  return status;
}

function memberOfferDeadline(offer) {
  if (memberOfferEffectiveStatus(offer) !== 'countered' || !offer?.expires_at) return '';
  return `Respond by ${memberDate(offer.expires_at)}. After that, this offer moves to Past Offers.`;
}

function memberOfferCountdownText(expiresAt) {
  const remaining = new Date(expiresAt).getTime() - Date.now();
  if (!Number.isFinite(remaining) || remaining <= 0) return 'Expired';
  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  return `${hours}h ${minutes}m ${seconds}s remaining`;
}

const memberOfferExpirationStates = new Map();
let memberOfferExpirationRpcInFlight = null;
let memberOfferExpirationReloadTimer = 0;
const MEMBER_OFFER_EXPIRATION_RETRY_BASE_MS = 15 * 1000;
const MEMBER_OFFER_EXPIRATION_RETRY_MAX_MS = 5 * 60 * 1000;

function scheduleMemberAccountExpirationReload() {
  if (memberOfferExpirationReloadTimer) return;
  memberOfferExpirationReloadTimer = window.setTimeout(async () => {
    memberOfferExpirationReloadTimer = 0;
    await loadMemberAccount();
  }, 500);
}

async function expireMemberOfferOnce(offerId) {
  const key = String(offerId || '');
  if (!key) return false;
  const current = memberOfferExpirationStates.get(key) || {
    handled: false,
    inFlight: false,
    attempts: 0,
    retryAt: 0,
    retryTimer: 0
  };
  if (current.handled || current.inFlight || current.retryAt > Date.now()) return false;

  current.inFlight = true;
  if (current.retryTimer) {
    window.clearTimeout(current.retryTimer);
    current.retryTimer = 0;
  }
  memberOfferExpirationStates.set(key, current);

  try {
    if (!memberOfferExpirationRpcInFlight) {
      const client = memberAccountClient();
      if (!client?.rpc) throw new Error('Account service unavailable.');
      memberOfferExpirationRpcInFlight = Promise.resolve(client.rpc('expire_stale_member_offers'))
        .then((response) => {
          if (response?.error) throw response.error;
          return response;
        })
        .finally(() => {
          memberOfferExpirationRpcInFlight = null;
        });
    }
    await memberOfferExpirationRpcInFlight;
    current.handled = true;
    current.attempts = 0;
    current.retryAt = 0;
    scheduleMemberAccountExpirationReload();
    return true;
  } catch (_error) {
    current.attempts += 1;
    const delay = Math.min(
      MEMBER_OFFER_EXPIRATION_RETRY_BASE_MS * (2 ** Math.max(0, current.attempts - 1)),
      MEMBER_OFFER_EXPIRATION_RETRY_MAX_MS
    );
    current.retryAt = Date.now() + delay;
    current.retryTimer = window.setTimeout(() => {
      current.retryTimer = 0;
      current.retryAt = 0;
      expireMemberOfferOnce(key);
    }, delay);
    return false;
  } finally {
    current.inFlight = false;
    memberOfferExpirationStates.set(key, current);
  }
}

function updateMemberOfferCountdowns() {
  document.querySelectorAll('[data-member-offer-countdown]').forEach((clock) => {
    const text = memberOfferCountdownText(clock.dataset.memberOfferCountdown);
    clock.textContent = text;
    if (text === 'Expired') expireMemberOfferOnce(clock.dataset.memberOfferId);
  });
}

function memberOfferDetails(message) {
  const details = {};
  String(message || '').split('\n').forEach((line) => {
    const separator = line.indexOf(':');
    if (separator < 0) return;
    details[line.slice(0, separator).trim().toLowerCase()] = line.slice(separator + 1).trim();
  });
  return details;
}

function memberTimelineMarkup(history, offer) {
  const events = history.length ? history : [{
    event_type: 'customer_offer',
    sender_type: offer.customer_id ? 'member' : 'guest',
    amount: offer.amount,
    message: memberOfferDetails(offer.message).message || '',
    created_at: offer.created_at
  }];
  return `
    <ol class="member-offer-timeline">
      ${events.map((event) => `
        <li>
          <strong>${memberEscape(String(event.event_type || event.message_type || 'update').replace(/_/g, ' '))}</strong>
          <span>${memberEscape(event.sender_type || 'system')} · ${memberDate(event.created_at)}</span>
          ${event.amount != null ? `<b>${memberMoney(event.amount)}</b>` : ''}
          ${event.message ? `<p>${memberEscape(event.message)}</p>` : ''}
        </li>
      `).join('')}
    </ol>
  `;
}

function memberOfferMarkup(offer, history) {
  const details = memberOfferDetails(offer.message);
  const status = memberOfferEffectiveStatus(offer);
  const awaitingResponse = status === 'countered';
  const awaitingPayment = ['accepted', 'accepted_awaiting_payment'].includes(status);
  const paymentSubmitted = status === 'payment_submitted';
  const statusLabels = {
    pending: 'Pending review',
    countered: 'Admin counteroffer — your response is needed',
    buyer_countered: 'Your counteroffer is awaiting Admin’s final decision',
    accepted: 'Accepted / awaiting payment',
    accepted_awaiting_payment: 'Accepted / awaiting payment',
    payment_submitted: 'Payment submitted / awaiting confirmation',
    paid: 'Completed / paid',
    declined: 'Declined',
    expired: 'Expired — response period ended',
    archived: 'Archived'
  };
  return `
    <article class="member-offer-card" data-member-offer="${memberEscape(offer.id)}">
      <div class="member-offer-head">
        <h3>${memberEscape(offer.product_name || 'Selected standee')}</h3>
        <span>${offer.is_test ? '<b class="test-record-badge">TEST</b> ' : ''}${memberEscape(statusLabels[status] || status.replace(/_/g, ' '))}</span>
      </div>
      <dl class="member-offer-details">
        <div><dt>Design</dt><dd>${memberEscape(details.design || 'Not recorded')}</dd></div>
        <div><dt>Description</dt><dd>${memberEscape(details.description || 'Not recorded')}</dd></div>
        <div><dt>Selected size</dt><dd>${memberEscape(details['selected size'] || 'Not recorded')}</dd></div>
        <div><dt>Original height</dt><dd>${memberEscape(details['original height'] || 'Not recorded')}</dd></div>
        <div><dt>Background/display</dt><dd>${memberEscape(details.background || 'Not recorded')}</dd></div>
        <div><dt>Asking price</dt><dd>${memberEscape(details['asking price'] || 'Not recorded')}</dd></div>
        <div><dt>Your original offer</dt><dd>${memberMoney(offer.amount)}</dd></div>
        <div><dt>Admin counteroffer</dt><dd>${memberMoney(offer.seller_counter_amount)}</dd></div>
        <div><dt>Your latest counteroffer</dt><dd>${memberMoney(offer.buyer_final_amount)}</dd></div>
        <div><dt>Created</dt><dd>${memberDate(offer.created_at)}</dd></div>
        <div><dt>Last updated</dt><dd>${memberDate(offer.updated_at || offer.created_at)}</dd></div>
      </dl>
      ${memberOfferDeadline(offer) ? `<p class="member-offer-deadline"><strong>48-hour response deadline:</strong> ${memberEscape(memberOfferDeadline(offer))}<br><time data-member-offer-countdown="${memberEscape(offer.expires_at)}" data-member-offer-id="${memberEscape(offer.id)}">${memberEscape(memberOfferCountdownText(offer.expires_at))}</time></p>` : ''}
      ${awaitingPayment ? `
        <div class="member-accepted-offer">
          ${details.image ? `<img src="${memberEscape(details.image)}" alt="${memberEscape(offer.product_name || 'Selected product')} preview">` : ''}
          <div>
            <strong>Offer accepted</strong>
            <p>Your offer has been accepted. Complete payment to confirm your order.</p>
            <p>${memberEscape(offer.product_name || 'Selected product')} · ${memberEscape(details['selected size'] || 'Original size')} · ${memberMoney(offer.buyer_final_amount || offer.seller_counter_amount || offer.amount)}</p>
            <a class="checkout-btn" href="index.html?resumeOffer=${encodeURIComponent(offer.id)}">Continue to Payment</a>
          </div>
        </div>
      ` : ''}
      ${paymentSubmitted ? '<p class="member-payment-status"><strong>Payment submitted — awaiting Admin confirmation.</strong></p>' : ''}
      ${awaitingResponse ? `
        <div class="member-offer-actions">
          <button type="button" data-member-offer-action="accept">Accept Counteroffer</button>
          <button type="button" data-member-offer-action="decline">Decline</button>
          <button type="button" data-member-offer-action="show-counter">Send Another Counteroffer</button>
        </div>
        <div class="member-counter-form" hidden>
          <label>Counteroffer amount<input type="text" inputmode="decimal" data-member-counter-amount></label>
          <label>Comment (optional)<textarea data-member-counter-message></textarea></label>
          <button type="button" data-member-offer-action="counter">Send Counteroffer</button>
        </div>
      ` : ''}
      <h4>Offer Messages & History</h4>
      ${memberTimelineMarkup(history, offer)}
    </article>
  `;
}

async function loadMemberAccount() {
  const client = memberAccountClient();
  const status = document.getElementById('memberAccountStatus');
  const content = document.getElementById('memberAccountContent');
  if (!client?.auth) {
    status.innerHTML = 'Account service unavailable. <a href="signin.html">Return to Sign In</a>.';
    return;
  }

  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  const user = sessionData?.session?.user;
  if (sessionError || !user) {
    status.innerHTML = 'Sign in to view your private account. <a href="signin.html">Sign In</a>';
    return;
  }

  const testModeResponse = await client.rpc('get_admin_test_mode');
  if (!testModeResponse.error && testModeResponse.data?.enabled && !document.getElementById('memberTestModeWarning')) {
    document.body.insertAdjacentHTML('afterbegin', '<div id="memberTestModeWarning" class="admin-test-mode-warning storefront-test-warning">TEST MODE — No real payment will be requested, sent, captured, or recorded.</div>');
  }

  const [offersResponse, ordersResponse, discountsResponse] = await Promise.all([
    client.from('offers').select('*').order('created_at', { ascending: false }),
    client.from('order_requests').select('*').order('created_at', { ascending: false }),
    client.rpc('list_eligible_discounts')
  ]);
  if (offersResponse.error || ordersResponse.error) {
    status.textContent = offersResponse.error?.message || ordersResponse.error?.message || 'Could not load your account.';
    return;
  }

  const offers = offersResponse.data || [];
  const orders = ordersResponse.data || [];
  const customOrders = orders.filter((order) => memberCustomOrderItem(order));
  let history = [];
  let historyError = null;
  if (offers.length) {
    const response = await client
      .from('offer_messages')
      .select('*')
      .in('offer_id', offers.map((offer) => offer.id))
      .order('created_at', { ascending: true });
    history = response.data || [];
    historyError = response.error;
  }

  const historyByOffer = new Map();
  history.forEach((event) => {
    if (!historyByOffer.has(event.offer_id)) historyByOffer.set(event.offer_id, []);
    historyByOffer.get(event.offer_id).push(event);
  });

  let customOrderMessages = [];
  let customOrderMessagesError = null;
  if (customOrders.length) {
    const response = await client
      .from('custom_order_messages')
      .select('id,order_request_id,sender_type,message,created_at')
      .in('order_request_id', customOrders.map((order) => order.id))
      .order('created_at', { ascending: true });
    customOrderMessages = response.data || [];
    customOrderMessagesError = response.error;
  }
  const messagesByCustomOrder = new Map();
  customOrderMessages.forEach((entry) => {
    if (!messagesByCustomOrder.has(entry.order_request_id)) messagesByCustomOrder.set(entry.order_request_id, []);
    messagesByCustomOrder.get(entry.order_request_id).push(entry);
  });

  const activeStatuses = new Set(['pending', 'countered', 'buyer_countered', 'accepted', 'accepted_awaiting_payment', 'payment_pending', 'payment_submitted']);
  const activeOffers = offers.filter((offer) => activeStatuses.has(memberOfferEffectiveStatus(offer)));
  const pastOffers = offers.filter((offer) => !activeStatuses.has(memberOfferEffectiveStatus(offer)));
  document.getElementById('memberActiveOffersList').innerHTML = activeOffers.length
    ? activeOffers.map((offer) => memberOfferMarkup(offer, historyByOffer.get(offer.id) || [])).join('')
    : '<p>No active offers.</p>';
  document.getElementById('memberPastOffersList').innerHTML = pastOffers.length
    ? pastOffers.map((offer) => memberOfferMarkup(offer, historyByOffer.get(offer.id) || [])).join('')
    : '<p>No past offers.</p>';
  const regularOrders = orders.filter((order) => !memberCustomOrderItem(order));
  document.getElementById('memberOrdersList').innerHTML = regularOrders.length
    ? regularOrders.map((order) => {
      const statusLabel = order.status === 'awaiting_payment'
        ? `Awaiting payment — not confirmed${order.payment_submitted_at ? ' · you reported payment sent' : ''}`
        : (order.status || 'new');
      return `<article class="member-order-card"><strong>${order.is_test ? '<b class="test-record-badge">TEST</b> ' : ''}${memberEscape(statusLabel)}</strong><span>${memberMoney(order.total)} · ${memberDate(order.created_at)}</span></article>`;
    }).join('')
    : '<p>No orders yet.</p>';
  document.getElementById('memberCustomOrdersList').innerHTML = customOrders.length
    ? customOrders.map((order) => memberCustomOrderMarkup(order, messagesByCustomOrder.get(order.id) || [])).join('')
    : '<p>No Custom Order requests yet.</p>';
  const discountList = document.getElementById('memberDiscountsList');
  if (discountList) {
    discountList.innerHTML = discountsResponse.error
      ? '<p>Discounts become available after the secure discount-code database migration is applied.</p>'
      : discountsResponse.data?.length
      ? discountsResponse.data.map((discount) => `<article class="member-order-card"><strong>${memberEscape(discount.code)}</strong><span>${memberEscape(discount.description || '')} · ${discount.discount_type === 'fixed' ? memberMoney(discount.discount_value) : `${Number(discount.discount_value)}%`} off</span></article>`).join('')
      : '<p>No member discounts are currently available.</p>';
  }
  document.getElementById('memberProfileSummary').textContent = user.user_metadata?.screen_name
    ? `${user.user_metadata.screen_name} · ${user.email || ''}`
    : user.email || 'Signed-in member';
  status.textContent = historyError || customOrderMessagesError
    ? 'Account loaded. Some conversation history is temporarily unavailable.'
    : 'Your private account is up to date.';
  content.hidden = false;
  updateMemberOfferCountdowns();
  offers
    .filter((offer) => String(offer.status || '') === 'countered' && memberOfferEffectiveStatus(offer) === 'expired')
    .forEach((offer) => expireMemberOfferOnce(offer.id));
}

async function handleCustomOrderMessage(event) {
  const button = event.target.closest?.('[data-submit-custom-order-message]');
  const card = button?.closest?.('[data-member-custom-order]');
  if (!button || !card) return;
  const input = card.querySelector('[data-member-custom-order-message]');
  const status = card.querySelector('[data-member-custom-order-message-status]');
  const message = String(input?.value || '').trim();
  if (!message) {
    status.textContent = 'Write a message before adding it.';
    return;
  }
  if (message.length > 3000) {
    status.textContent = 'Keep the additional information under 3,000 characters.';
    return;
  }
  const client = memberAccountClient();
  const session = (await client?.auth?.getSession())?.data?.session;
  if (!session?.user) {
    status.textContent = 'Sign in again before adding information.';
    return;
  }
  button.disabled = true;
  status.textContent = 'Saving your timestamped note…';
  const { error } = await client.from('custom_order_messages').insert({
    order_request_id: card.dataset.memberCustomOrder,
    sender_user_id: session.user.id,
    sender_type: 'customer',
    message
  });
  if (error) {
    button.disabled = false;
    status.textContent = `Your note was not saved. ${error.message || error}`;
    return;
  }
  await loadMemberAccount();
}

async function handleMemberOfferAction(event) {
  const button = event.target.closest?.('[data-member-offer-action]');
  const card = button?.closest?.('[data-member-offer]');
  if (!button || !card) return;
  const action = button.dataset.memberOfferAction;
  if (action === 'show-counter') {
    const form = card.querySelector('.member-counter-form');
    if (form) form.hidden = !form.hidden;
    return;
  }

  let amount = null;
  let message = '';
  if (action === 'counter') {
    amount = Number(String(card.querySelector('[data-member-counter-amount]')?.value || '').replace(/[^0-9.]/g, ''));
    message = card.querySelector('[data-member-counter-message]')?.value?.trim() || '';
    if (!Number.isFinite(amount) || amount <= 0) {
      document.getElementById('memberAccountStatus').textContent = 'Enter a valid counteroffer amount.';
      return;
    }
  } else if (!window.confirm(`${action === 'accept' ? 'Accept' : 'Decline'} this counteroffer?`)) {
    return;
  }

  button.disabled = true;
  const client = memberAccountClient();
  const { data, error } = await client.rpc('respond_to_member_offer', {
    p_offer_id: card.dataset.memberOffer,
    p_action: action,
    p_amount: amount,
    p_message: message || null
  });
  if (error) {
    button.disabled = false;
    document.getElementById('memberAccountStatus').textContent = error.message || 'Could not update the offer.';
    return;
  }
  if (data?.status === 'expired') {
    document.getElementById('memberAccountStatus').textContent = 'This counteroffer expired after 48 hours and moved to Past Offers.';
  }
  await loadMemberAccount();
}

async function signOutMemberAccount() {
  const client = memberAccountClient();
  await client?.auth?.signOut();
  window.location.assign('signin.html');
}

document.addEventListener('DOMContentLoaded', () => {
  document.addEventListener('click', handleMemberOfferAction);
  document.addEventListener('click', handleCustomOrderMessage);
  document.getElementById('accountSignOut')?.addEventListener('click', signOutMemberAccount);
  loadMemberAccount();
  window.setInterval(updateMemberOfferCountdowns, 1000);
});
