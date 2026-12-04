import { Window } from 'npm:happy-dom@18.0.1';

function assert(condition, message = 'assertion failed') {
  if (!condition) throw new Error(message);
}

const source = await Deno.readTextFile(new URL('../admin.js', import.meta.url));

function sourceRange(start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  assert(from >= 0 && to > from, `missing source range ${start}`);
  return source.slice(from, to);
}

function parentProductPicker() {
  const pickerSource = sourceRange('function parentProductPickerMarkup', 'function bindParentProductPicker');
  const factory = new Function(
    'effectiveAdminProducts',
    'productCategoryNames',
    'escapeAdminHtml',
    `${pickerSource}; return parentProductPickerMarkup;`
  );
  return factory(
    () => [{ slug: 'kevin', title: 'Kevin', description: 'Home Alone', categories: ['movie-characters'] }],
    () => 'Movie Characters',
    (value) => String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  );
}

Deno.test('the move-product panel omits required while other parent pickers keep it', () => {
  const markup = parentProductPicker();
  const movePicker = markup('', 'buddy-the-elf', 'moveParentProductSlug', false);
  const imageInboxPicker = markup('kevin');
  assert(movePicker.includes('name="moveParentProductSlug"'), 'the move panel must keep its own select name');
  assert(!/\srequired(?:=|\s|>)/.test(movePicker), 'the closed move panel select must not be a required form control');
  assert(/\srequired(?:=|\s|>)/.test(imageInboxPicker), 'image inbox and other parent pickers must stay required');
  assert(imageInboxPicker.includes('name="parentProductSlug"'), 'the default picker name must stay unchanged');
  assert(source.includes("parentProductPickerMarkup('', value.slug, 'moveParentProductSlug', false)"), 'only the custom-product move panel drops required');
  assert(source.includes('parentProductPickerMarkup(draft.parentProductSlug || \'\')'), 'the image inbox picker must keep the default required argument');
});

Deno.test('an empty move-product select does not block Save Draft, and the move button still refuses it', async () => {
  const window = new Window();
  const markup = parentProductPicker();
  const movePicker = markup('', 'buddy-the-elf', 'moveParentProductSlug', false);
  const requiredPicker = markup('', 'buddy-the-elf', 'moveParentProductSlug', true);
  window.document.body.innerHTML = `
    <form id="draft">${movePicker}<button type="submit">Save Draft</button></form>
    <form id="blocked">${requiredPicker}<button type="submit">Save Draft</button></form>
  `;
  const draft = window.document.getElementById('draft');
  const blocked = window.document.getElementById('blocked');
  let draftSubmits = 0;
  draft.addEventListener('submit', (event) => {
    event.preventDefault();
    draftSubmits += 1;
  });
  draft.requestSubmit();
  assert(draft.checkValidity() === true, 'Save Draft must be valid when the move select is empty and not required');
  assert(draftSubmits === 1, 'Save Draft must submit when the move select is empty');
  assert(blocked.checkValidity() === false, 'the same select still blocks submit when required');

  const moveSource = sourceRange('async function moveCustomProductToExistingProduct', 'function productImageChoicesMarkup');
  const factory = new Function(
    'readCustomProducts',
    'setStatus',
    'effectiveAdminProduct',
    'normalizeImageChoices',
    'findProductImageOwner',
    'readAdminProducts',
    'readArchivedProducts',
    'getAdminLiveValue',
    'saveProductWorkflowPatch',
    'renderAdminProducts',
    'renderImageDrafts',
    'localStorage',
    'window',
    `${moveSource}; return moveCustomProductToExistingProduct;`
  );
  let status = '';
  let continued = false;
  const move = factory(
    () => [{ slug: 'buddy-the-elf', title: 'Buddy the Elf', cutoutImage: 'images/buddy.png', custom: true }],
    (message) => { status = message; },
    () => { continued = true; return null; },
    () => { continued = true; return []; },
    () => { continued = true; return null; },
    () => { continued = true; return {}; },
    () => { continued = true; return []; },
    () => { continued = true; return []; },
    async () => { continued = true; return { ok: true }; },
    () => { continued = true; },
    () => { continued = true; },
    { setItem() { continued = true; } },
    window
  );
  const form = {
    dataset: { slug: 'buddy-the-elf' },
    querySelector(selector) {
      if (selector === '[name="moveParentProductSlug"]') return { value: '' };
      if (selector === '[name="moveImageChoiceLabel"]') return { value: 'Buddy' };
      return null;
    }
  };
  await move(form);
  assert(status === 'Choose an existing product card before moving this product.', 'an empty move choice must show a clear message');
  assert(continued === false, 'an empty move choice must not continue into the move save');
});

Deno.test('Save Live bounds the publisher body read and does not send a second write after a timeout', () => {
  const publisher = sourceRange('async function callAdminPublisher', 'async function undeployedLiveSnapshotImages');
  assert(publisher.includes('saveLive ? saveLiveRemainingMs() : 0'), 'Save Live must stop a stuck publisher request with the click deadline');
  assert(publisher.indexOf('setTimeout') < publisher.indexOf('await fetch('), 'the publisher deadline must be armed before the save-live fetch starts');
  assert(publisher.indexOf('response.json()') < publisher.lastIndexOf('Promise.race'), 'the body read must stay inside the Save Live deadline');
  assert(publisher.includes('client.auth.getSession()'), 'Save Live must still read the session before publishing');
  assert(publisher.includes('ADMIN_SAVE_LIVE_TIMEOUT'), 'a stuck Save Live request must use the existing timeout error');
  const timeoutCatch = sourceRange('if (saveLiveStopRequested() || (error?.code === \'ADMIN_SAVE_LIVE_TIMEOUT\' && !adminSaveLiveOperation)) return false;', 'verified ||= await loadPublicLivePublishBaseline');
  assert(timeoutCatch.includes("action: 'working-state'"), 'an already-sent Save Live that only misses its own response may still verify');
  assert(!timeoutCatch.includes("action: 'save-live'"), 'a timed-out Save Live must not submit the write again');
  const gate = sourceRange('async function runAdminSaveLiveOperation', 'async function verifyTimedOutAdminLiveSave');
  assert(gate.includes('if (adminSaveLiveOperation)') && gate.includes('SAVE ALREADY IN PROGRESS'), 'the in-tab Save Live lock must still reject an overlapping click');
  assert(gate.indexOf('setTimeout') < gate.indexOf('Promise.resolve().then(operation)'), 'the 45 second deadline must cover the whole Save Live click, before its awaits');
  assert(gate.includes('showSaveLiveDeadlineFailure') && gate.includes('adminSaveLiveOperation = null'), 'a timed-out click must show the failure and release the singleflight guard');
});

Deno.test('a Save Live click that never finishes shows the failure and allows a retry', async () => {
  const helpers = sourceRange('function saveLiveDeadlineError()', 'const adminSaveLiveControlStates');
  const gate = sourceRange('async function runAdminSaveLiveOperation', 'async function verifyTimedOutAdminLiveSave');
  const factory = new Function('reportAdminSaveLiveState', 'readAdminSaveLiveLease', 'writeAdminSaveLiveLease', 'setAdminSaveLiveControlsBusy', 'releaseAdminSaveLiveLease', 'window', `
    let adminSaveLiveOperation = null;
    let adminSaveLiveRetryAt = 0;
    let adminSaveLiveAbortController = null;
    let adminSaveLiveDeadlineAt = 0;
    const ADMIN_SAVE_LIVE_DEADLINE_MS = 45000;
    const adminTabId = 'tab';
    ${helpers}
    ${gate}
    return { runAdminSaveLiveOperation, busy: () => adminSaveLiveOperation };
  `);
  const status = { textContent: '', dataset: {} };
  const page = { textContent: '' };
  globalThis.document = { getElementById: (id) => id === 'adminStatus' ? page : null };
  const runner = factory(
    () => {},
    () => null,
    () => {},
    () => {},
    () => {},
    { setInterval: () => 1, clearInterval: () => {} }
  );
  const originalSetTimeout = globalThis.setTimeout;
  globalThis.setTimeout = (callback) => originalSetTimeout(callback, 1);
  let runs = 0;
  try {
    const first = await runner.runAdminSaveLiveOperation(() => {
      runs += 1;
      return new Promise(() => {});
    }, { statusTarget: status });
    assert(first === false, 'a hung Save Live click must finish as a failure');
    assert(page.textContent.includes('SAVE FAILED — WEBSITE NOT CHANGED'), 'the page status must show the timeout without waiting on another save');
    assert(status.textContent.includes('45 seconds') && status.dataset.state === 'failed', 'the product status must show the same failure');
    assert(runner.busy() === null, 'the singleflight guard must be released after the timeout');
    let secondStarted = false;
    const second = runner.runAdminSaveLiveOperation(() => {
      secondStarted = true;
      return Promise.resolve(true);
    });
    const secondResult = await second;
    assert(secondStarted && secondResult === true, 'a retry must be able to start after the timed-out click');
  } finally {
    globalThis.setTimeout = originalSetTimeout;
    delete globalThis.document;
  }
});
