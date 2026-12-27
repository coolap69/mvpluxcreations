import * as adminUtils from '../admin-state-utils.js';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key)
  };
}

class TestFormData {
  constructor(form) { this.form = form; }
  control(name) { return this.form?.elements?.namedItem?.(name) || null; }
  get(name) {
    const control = this.control(name);
    if (!control || control.disabled || (control.type === 'checkbox' && !control.checked)) return null;
    return control.type === 'checkbox' ? (control.value || 'on') : (control.value ?? '');
  }
}

function emptyElement() {
  return {
    hidden: false,
    dataset: {},
    style: { setProperty() {}, getPropertyValue() { return ''; } },
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    appendChild() {},
    insertAdjacentElement() {},
    insertAdjacentHTML() {},
    addEventListener() {},
    setAttribute() {},
    removeAttribute() {},
    querySelector() { return null; },
    querySelectorAll() { return []; }
  };
}

function designForm(fields, statusSelector) {
  const controls = Object.fromEntries(Object.entries(fields).map(([name, value]) => [name, {
    type: 'text', value: String(value), disabled: false, dataset: {}
  }]));
  const status = { textContent: '', dataset: {} };
  return {
    dataset: {},
    elements: { namedItem: (name) => controls[name] || null },
    querySelector(selector) { return selector === statusSelector ? status : null; },
    status
  };
}

const LIVE_REVISION = 91;
const SITE_REVISION = 12;

function fullAdminEdits() {
  return {
    adminArchitectureV2: { enabled: true },
    products: { keep: { slug: 'keep', title: 'Keep Product', approvalStatus: 'approved' } },
    customProducts: [],
    categories: { sports: { key: 'sports', title: 'Sports Legends' } },
    lastPublishedSnapshot: { version: 1, products: { keep: { slug: 'keep', title: 'Keep Product' } }, categoryDisplayCards: {} },
    liveContentEnabled: true,
    liveContentRevision: LIVE_REVISION,
    livePublishedAt: '2026-12-01T00:00:00.000Z',
    globalDisplaySettings: {
      productShowrooms: { default: { stageHeightPx: 560 } },
      collectionGridCards: { default: { backgroundSizePercent: 100 } }
    }
  };
}

function publishedBaseline() {
  return {
    version: 1,
    products: { keep: { slug: 'keep', title: 'Keep Product' } },
    categoryDisplayCards: {},
    globalDisplaySettings: {
      productShowrooms: { default: { stageHeightPx: 560 } },
      collectionGridCards: { default: { backgroundSizePercent: 100 } }
    }
  };
}

function pickKeys(edits, keys) {
  if (!Array.isArray(keys) || !keys.length) return structuredClone(edits);
  return Object.fromEntries(keys.filter((key) => Object.prototype.hasOwnProperty.call(edits, key)).map((key) => [key, structuredClone(edits[key])]));
}

async function loadAdminRevisionHelpers({ conflictOnSave = false } = {}) {
  let source = await Deno.readTextFile(new URL('../admin.js', import.meta.url));
  source = source.replace(
    "const adminStateUtilsPromise = import('./admin-state-utils.js?v=20261007-subcollection-key-collision');",
    'const adminStateUtilsPromise = Promise.resolve(adminUtils);'
  );
  source = source.replace(
    "const adminArchitecturePromise = import('./admin-architecture.js');",
    'const adminArchitecturePromise = Promise.resolve({});'
  );

  const server = {
    edits: fullAdminEdits(),
    revision: SITE_REVISION,
    publicSnapshot: structuredClone(publishedBaseline()),
    liveRevision: LIVE_REVISION
  };
  const publisherCalls = [];

  const document = {
    body: emptyElement(),
    addEventListener() {},
    getElementById() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement() { return emptyElement(); }
  };
  const window = {
    MVPLUX_PRODUCT_CATALOG: [],
    MVPLUX_PRODUCT_CATEGORIES: [],
    MVPLUX_SUPABASE: { url: 'https://example.supabase.co', publishableKey: 'test-key' },
    MVPLUX_PRICING: {
      normalizePriceSettings: (value) => ({ ...(value || {}) }),
      parseHeight: (value) => Number(value),
      calculateHeightPrice: () => 0
    },
    getMvpluxSupabaseClient: () => client,
    addEventListener() {},
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    confirm: () => true,
    location: { hash: '' }
  };

  const client = {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'admin' }, access_token: 'test-token' } }, error: null }) },
    from() {
      return {
        select() { return this; },
        eq() { return this; },
        maybeSingle: async () => ({ data: { edits: structuredClone(server.edits), revision: server.revision }, error: null })
      };
    },
    rpc: async (name) => {
      if (name === 'get_public_site_snapshot') {
        return {
          data: {
            snapshot: structuredClone(server.publicSnapshot),
            liveRevision: server.liveRevision,
            publishedAt: '2026-12-01T00:00:00.000Z'
          },
          error: null
        };
      }
      return { data: null, error: { message: `Unsupported rpc ${name}` } };
    }
  };

  const publisherFetch = async (_url, init = {}) => {
    const payload = JSON.parse(init.body || '{}');
    publisherCalls.push(structuredClone(payload));
    if (payload.action === 'working-state') {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          rows: [{
            page_key: 'admin-global',
            edits: pickKeys(server.edits, payload.keys),
            revision: server.revision
          }]
        })
      };
    }
    if (payload.action === 'save-working-state') {
      if (conflictOnSave) {
        return {
          ok: false,
          status: 409,
          json: async () => ({ code: '40001', error: 'Admin state changed', message: 'Admin state changed' })
        };
      }
      Object.assign(server.edits, structuredClone(payload.edits || {}));
      server.revision += 1;
      return {
        ok: true,
        status: 200,
        json: async () => ({
          edits: pickKeys(server.edits, Object.keys(payload.edits || {})),
          revision: server.revision
        })
      };
    }
    if (payload.action === 'save-live') {
      if (Number(payload.expectedLiveRevision) !== Number(server.liveRevision)) {
        return {
          ok: false,
          status: 409,
          json: async () => ({
            code: 'LIVE_CONTENT_CHANGED',
            error: 'Public live content changed. Reload before saving live again.',
            message: 'Public live content changed. Reload before saving live again.'
          })
        };
      }
      server.publicSnapshot = structuredClone(payload.snapshot);
      server.liveRevision += 1;
      server.edits.liveContentRevision = server.liveRevision;
      server.edits.lastPublishedSnapshot = structuredClone(payload.snapshot);
      server.revision += 1;
      return {
        ok: true,
        status: 200,
        json: async () => ({ siteRevision: server.revision, liveRevision: server.liveRevision })
      };
    }
    return { ok: false, status: 400, json: async () => ({ error: 'Unsupported test publisher action.' }) };
  };

  const factory = new Function(
    'adminUtils', 'window', 'document', 'localStorage', 'BroadcastChannel', 'fetch', 'FormData', 'CSS',
    `${source}
      return {
        saveSharedProductShowroomDesign,
        saveCollectionGridCardDesign,
        saveAdminProductFieldPatch,
        saveAdminProductFieldPatches,
        saveAdminCollectionOperations,
        saveAdminSettingsLive,
        __setLive(edits, revision) { adminLiveSettings = structuredClone(edits); adminLiveRevision = revision; },
        __getLive() { return structuredClone(adminLiveSettings); },
        __setArchitectureState(settings, published = {}) {
          adminArchitectureState = { feature: { enabled: true }, diagnostics: {} };
          adminLiveSettings = structuredClone(settings);
          adminLiveRevision = ${SITE_REVISION};
          adminPublishedBaseline = structuredClone(published);
          adminPublishedSettingsDocument = { snapshot: structuredClone(published), liveRevision: ${LIVE_REVISION} };
        }
      };
    `
  );

  return {
    helpers: factory(adminUtils, window, document, memoryStorage(), undefined, publisherFetch, TestFormData, { escape: (value) => String(value) }),
    publisherCalls,
    server
  };
}

function assertPreservedLiveState(live, label) {
  assert(live?.liveContentRevision === LIVE_REVISION, `${label} must keep liveContentRevision ${LIVE_REVISION}`);
  assert(live?.products?.keep?.title === 'Keep Product', `${label} must keep unrelated products`);
  assert(live?.categories?.sports?.title === 'Sports Legends', `${label} must keep unrelated categories`);
  assert(live?.lastPublishedSnapshot?.products?.keep?.title === 'Keep Product', `${label} must keep lastPublishedSnapshot`);
}

Deno.test('shared Product Showroom Save Live keeps liveContentRevision after a partial globalDisplaySettings fetch', async () => {
  const { helpers, publisherCalls } = await loadAdminRevisionHelpers();
  helpers.__setArchitectureState(fullAdminEdits(), publishedBaseline());
  const form = designForm({
    scope: 'default',
    backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg',
    backgroundPositionX: 40,
    backgroundPositionY: 60,
    backgroundSizePercent: 110,
    backgroundWidthPercent: 100,
    backgroundHeightPercent: 100,
    stageHeightPx: 580,
    standeeSizePercent: 90,
    standeeLeftPercent: 48,
    standeeVerticalPercent: 4
  }, '[data-shared-product-showroom-status]');

  const saved = await helpers.saveSharedProductShowroomDesign(form, { live: true });
  const liveCall = publisherCalls.find((call) => call.action === 'save-live');
  const live = helpers.__getLive();
  assert(saved === true, `shared showroom Save Live must succeed, status=${form.status.textContent}`);
  assert(liveCall, 'shared showroom Save Live must call save-live');
  assert(liveCall.expectedLiveRevision === LIVE_REVISION, `shared showroom Save Live must send expectedLiveRevision ${LIVE_REVISION}, got ${liveCall.expectedLiveRevision}`);
  assert(live?.products?.keep?.title === 'Keep Product', 'shared showroom Save Live must keep unrelated products');
  assert(live?.categories?.sports?.title === 'Sports Legends', 'shared showroom Save Live must keep unrelated categories');
  assert(live?.liveContentRevision === LIVE_REVISION + 1, 'shared showroom Save Live must keep the published live revision instead of wiping it to 0');
  assert(live.globalDisplaySettings.productShowrooms.default.stageHeightPx === 580, 'shared showroom Save Live must keep the saved design');
});

Deno.test('Collection Grid Card Save Live keeps liveContentRevision after a partial globalDisplaySettings fetch', async () => {
  const { helpers, publisherCalls } = await loadAdminRevisionHelpers();
  helpers.__setArchitectureState(fullAdminEdits(), publishedBaseline());
  const form = designForm({
    scope: 'default',
    backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg',
    backgroundPositionX: 35,
    backgroundPositionY: 55,
    backgroundSizePercent: 120,
    imageSizePercent: 86,
    imagePositionX: 50,
    imagePositionY: 40
  }, '[data-collection-grid-card-status]');

  const saved = await helpers.saveCollectionGridCardDesign(form, { live: true });
  const liveCall = publisherCalls.find((call) => call.action === 'save-live');
  const live = helpers.__getLive();
  assert(saved === true, `collection grid card Save Live must succeed, status=${form.status.textContent}`);
  assert(liveCall, 'collection grid card Save Live must call save-live');
  assert(liveCall.expectedLiveRevision === LIVE_REVISION, `collection grid card Save Live must send expectedLiveRevision ${LIVE_REVISION}, got ${liveCall.expectedLiveRevision}`);
  assert(live?.products?.keep?.title === 'Keep Product', 'collection grid card Save Live must keep unrelated products');
  assert(live?.categories?.sports?.title === 'Sports Legends', 'collection grid card Save Live must keep unrelated categories');
  assert(live?.liveContentRevision === LIVE_REVISION + 1, 'collection grid card Save Live must keep the published live revision instead of wiping it to 0');
  assert(live.globalDisplaySettings.collectionGridCards.default.backgroundSizePercent === 120, 'collection grid card Save Live must keep the saved design');
});

Deno.test('partial product conflict retry keeps liveContentRevision and unrelated Admin keys', async () => {
  const { helpers } = await loadAdminRevisionHelpers({ conflictOnSave: true });
  helpers.__setLive(fullAdminEdits(), SITE_REVISION);
  const saved = await helpers.saveAdminProductFieldPatches(
    { keep: { title: 'Renamed Product' } },
    { keep: { slug: 'keep', title: 'Keep Product', approvalStatus: 'approved' } }
  );
  assert(saved === false, 'a 40001 product save must stop for review');
  assertPreservedLiveState(helpers.__getLive(), 'product conflict retry');
});

Deno.test('partial collection conflict retry keeps liveContentRevision and unrelated Admin keys', async () => {
  const { helpers } = await loadAdminRevisionHelpers({ conflictOnSave: true });
  helpers.__setLive(fullAdminEdits(), SITE_REVISION);
  const result = await helpers.saveAdminCollectionOperations([{
    type: 'record',
    collectionKey: 'globalDisplaySettings',
    entryKey: 'productShowrooms',
    baseRecord: { default: { stageHeightPx: 560 } },
    patch: { default: { stageHeightPx: 600 } }
  }]);
  assert(result.ok === false, 'a 40001 collection save must stop for review');
  assertPreservedLiveState(helpers.__getLive(), 'collection conflict retry');
});

Deno.test('partial settings conflict retry keeps liveContentRevision and unrelated Admin keys', async () => {
  const { helpers } = await loadAdminRevisionHelpers({ conflictOnSave: true });
  helpers.__setLive(fullAdminEdits(), SITE_REVISION);
  const saved = await helpers.saveAdminSettingsLive({
    globalDisplaySettings: { productShowrooms: { default: { stageHeightPx: 600 } } }
  });
  assert(saved === false, 'a 40001 settings save must stop for review');
  assertPreservedLiveState(helpers.__getLive(), 'settings conflict retry');
});
