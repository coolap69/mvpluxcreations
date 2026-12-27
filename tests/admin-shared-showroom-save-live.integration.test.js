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
const CATALOG_STAGE = 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg';
const GRID_TRANSFORM = { x: 18, y: -12, scale: 1.2, rotate: 4 };

function catalogProducts() {
  return [{
    slug: 'kobe-bryant',
    title: 'Kobe Bryant',
    description: 'Catalog description',
    cutoutImage: 'images/kobe.png',
    backgroundImage: CATALOG_STAGE,
    originalHeight: 78,
    categories: ['sports'],
    visible: true
  }];
}

function sparseSavedProducts() {
  return {
    'kobe-bryant': {
      slug: 'kobe-bryant',
      title: 'Kobe Bryant',
      cutoutImage: 'images/kobe.png',
      categories: ['sports'],
      originalHeight: 78,
      displayOverrides: {
        standeeSizePercent: 92,
        imageTransform: { ...GRID_TRANSFORM }
      }
    },
    'clean-hero': {
      slug: 'clean-hero',
      title: 'Clean Hero',
      cutoutImage: 'images/clean.png',
      categories: ['sports'],
      originalHeight: 70,
      approvalStatus: 'approved'
    }
  };
}

function fullAdminEdits(products = sparseSavedProducts()) {
  return {
    adminArchitectureV2: { enabled: true },
    products,
    customProducts: [],
    categories: { sports: { key: 'sports', title: 'Sports Legends' } },
    lastPublishedSnapshot: {
      version: 1,
      products: structuredClone(products),
      categoryDisplayCards: {},
      globalDisplaySettings: {
        productShowrooms: { default: { stageHeightPx: 560 } },
        collectionGridCards: { default: { backgroundSizePercent: 100 } }
      }
    },
    liveContentEnabled: true,
    liveContentRevision: LIVE_REVISION,
    livePublishedAt: '2026-12-01T00:00:00.000Z',
    globalDisplaySettings: {
      productShowrooms: { default: { stageHeightPx: 560 } },
      collectionGridCards: { default: { backgroundSizePercent: 100 } }
    }
  };
}

function publishedBaseline(products = sparseSavedProducts()) {
  return {
    version: 1,
    products: structuredClone(products),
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

function showroomForm() {
  return designForm({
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
}

async function loadShowroomHelpers({ products = sparseSavedProducts() } = {}) {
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
    edits: fullAdminEdits(products),
    revision: SITE_REVISION,
    publicSnapshot: structuredClone(publishedBaseline(products)),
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
    MVPLUX_PRODUCT_CATALOG: catalogProducts(),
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
    confirm: () => { throw new Error('Shared Product Showroom Save Live must not open a confirmation popup'); },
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
        __setArchitectureState(settings, published = {}) {
          adminArchitectureState = { feature: { enabled: true }, diagnostics: {} };
          adminLiveSettings = structuredClone(settings);
          adminLiveRevision = ${SITE_REVISION};
          adminPublishedBaseline = structuredClone(published);
          adminPublishedSettingsDocument = { snapshot: structuredClone(published), liveRevision: ${LIVE_REVISION} };
        },
        __getLive() { return structuredClone(adminLiveSettings); }
      };
    `
  );

  const helpers = factory(adminUtils, window, document, memoryStorage(), undefined, publisherFetch, TestFormData, { escape: (value) => String(value) });
  helpers.__setArchitectureState(fullAdminEdits(products), publishedBaseline(products));
  return { helpers, publisherCalls, server };
}

Deno.test('Shared Product Showroom Save Draft stays private and does not rewrite Product overrides', async () => {
  const { helpers, publisherCalls, server } = await loadShowroomHelpers();
  const form = showroomForm();
  const saved = await helpers.saveSharedProductShowroomDesign(form);
  assert(saved === true, `Save Draft must succeed, status=${form.status.textContent}`);
  assert(form.status.textContent === 'DRAFT SAVED — PRIVATE', 'Save Draft must keep the shared showroom design private');
  assert(!publisherCalls.some((call) => call.action === 'save-live'), 'Save Draft must not publish');
  assert(server.edits.globalDisplaySettings.productShowrooms.default.stageHeightPx === 580, 'Save Draft must store the shared showroom design');
  assert(server.edits.products['kobe-bryant'].displayOverrides.standeeSizePercent === 92, 'Save Draft must leave Product showroom overrides unchanged');
  assert(JSON.stringify(server.edits.products['kobe-bryant'].displayOverrides.imageTransform) === JSON.stringify(GRID_TRANSFORM), 'Save Draft must leave Collection Grid Card drags unchanged');
});

Deno.test('Shared Product Showroom Save Live clears scoped overrides without false conflicts and publishes once', async () => {
  const { helpers, publisherCalls, server } = await loadShowroomHelpers();
  const form = showroomForm();
  const saved = await helpers.saveSharedProductShowroomDesign(form, { live: true });
  const liveCalls = publisherCalls.filter((call) => call.action === 'save-live');
  const productWrites = publisherCalls.filter((call) => call.action === 'save-working-state' && call.edits?.products);
  const overrideCleanupWrites = productWrites.filter((call) => (
    call.edits.products['kobe-bryant']?.backgroundImage === ''
    && call.edits.products['kobe-bryant']?.approvalStatus === 'draft'
  ));
  const live = helpers.__getLive();
  const kobe = server.edits.products['kobe-bryant'];
  const clean = server.edits.products['clean-hero'];

  assert(saved === true, `shared showroom Save Live must succeed without false conflicts, status=${form.status.textContent}`);
  assert(live.globalDisplaySettings.productShowrooms.default.stageHeightPx === 580, 'Save Live must persist the shared showroom design');
  assert(kobe.backgroundImage === '' && kobe.displayOverrides.standeeSizePercent === undefined, 'Save Live must clear old showroom background and placement overrides');
  assert(JSON.stringify(kobe.displayOverrides.imageTransform) === JSON.stringify(GRID_TRANSFORM), 'Save Live must preserve Collection Grid Card imageTransform drags');
  assert(kobe.title === 'Kobe Bryant' && kobe.cutoutImage === 'images/kobe.png' && kobe.originalHeight === 78, 'Save Live must keep Product photos, text, and original heights');
  assert(JSON.stringify(kobe.categories) === JSON.stringify(['sports']), 'Save Live must keep Product assignments');
  assert(clean.approvalStatus === 'approved' && clean.draftStatus === undefined && clean.backgroundImage === undefined, 'Save Live must skip Products that have no showroom overrides');
  assert(overrideCleanupWrites.length === 1, `Save Live must clear Product showroom overrides in one batched working-state save, got ${overrideCleanupWrites.length}`);
  assert(Object.keys(overrideCleanupWrites[0].edits.products).includes('kobe-bryant'), 'the batched Product save must include the overridden Product');
  assert(overrideCleanupWrites[0].edits.products['clean-hero']?.approvalStatus === 'approved', 'the batched Product save must leave untouched Products unchanged');
  assert(liveCalls.length === 1, `Save Live must publish in one batched save-live call, got ${liveCalls.length}`);
  assert(liveCalls[0].expectedLiveRevision === LIVE_REVISION, `Save Live must send the real expectedLiveRevision ${LIVE_REVISION}, got ${liveCalls[0].expectedLiveRevision}`);
  assert(live.liveContentRevision === LIVE_REVISION + 1, 'Save Live must keep the published live revision instead of wiping it');
});

Deno.test('Shared Product Showroom Save Live skips Product writes when the selected scope has no showroom overrides', async () => {
  const products = {
    'clean-hero': {
      slug: 'clean-hero',
      title: 'Clean Hero',
      cutoutImage: 'images/clean.png',
      categories: ['sports'],
      originalHeight: 70,
      approvalStatus: 'approved'
    }
  };
  const { helpers, publisherCalls, server } = await loadShowroomHelpers({ products });
  const form = showroomForm();
  const saved = await helpers.saveSharedProductShowroomDesign(form, { live: true });
  const productWrites = publisherCalls.filter((call) => call.action === 'save-working-state' && call.edits?.products);
  const liveCalls = publisherCalls.filter((call) => call.action === 'save-live');
  assert(saved === true, `Save Live must succeed when no Product overrides need clearing, status=${form.status.textContent}`);
  assert(productWrites.length === 0, 'Save Live must skip Product patches when no showroom overrides are set');
  assert(server.edits.products['clean-hero'].approvalStatus === 'approved', 'skipping Product patches must leave the clean Product unchanged');
  assert(liveCalls.length === 1 && liveCalls[0].expectedLiveRevision === LIVE_REVISION, 'Save Live must still publish the shared showroom design once with the real live revision');
});
