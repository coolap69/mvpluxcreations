import * as adminUtils from '../admin-state-utils.js';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
    snapshot: () => Object.fromEntries(values)
  };
}

class TestFormData {
  constructor(form) { this.form = form; }
  control(name) { return this.form?.elements?.namedItem?.(name) || null; }
  has(name) {
    const control = this.control(name);
    if (!control || control.disabled) return false;
    return control.type === 'checkbox' ? control.checked === true : true;
  }
  get(name) {
    const control = this.control(name);
    if (!control || control.disabled || (control.type === 'checkbox' && !control.checked)) return null;
    return control.type === 'checkbox' ? (control.value || 'on') : (control.value ?? '');
  }
  getAll(name) {
    const control = this.control(name);
    if (!control) return [];
    const controls = Array.isArray(control) ? control : [control];
    return controls.filter((item) => !item.disabled && (item.type !== 'checkbox' || item.checked)).map((item) => item.value ?? '');
  }
}

function input(value = '') {
  return { type: 'text', value: String(value), disabled: false, dataset: {} };
}

function productForm(values = {}, dirty = []) {
  const controls = {
    title: input(values.title ?? 'Performer'),
    description: input(values.description ?? 'On stage'),
    funFact: input(values.funFact ?? 'Fact'),
    cutoutImage: input(values.cutoutImage ?? 'images/main.png'),
    backgroundImage: input(values.backgroundImage ?? 'images/stage.png'),
    originalHeight: input(values.originalHeight ?? '78'),
    priceOverride: input(values.priceOverride ?? ''),
    cutoutHeight: input(values.cutoutHeight ?? ''),
    cutoutLeft: input(values.cutoutLeft ?? ''),
    cutoutBottom: input(values.cutoutBottom ?? ''),
    logoWidth: input(values.logoWidth ?? ''),
    logoTop: input(values.logoTop ?? ''),
    stageBackgroundPosition: input(values.stageBackgroundPosition ?? '')
  };
  const status = { textContent: '', dataset: {} };
  const button = { disabled: false };
  return {
    dataset: { slug: values.slug || 'performer' },
    elements: { namedItem: (name) => controls[name] || null },
    querySelector(selector) {
      if (selector === '[data-publish-product]') return button;
      if (selector === '[data-product-save-state]') return status;
      return null;
    },
    querySelectorAll() { return []; },
    _adminDirtyFields: new Set(dirty),
    _adminDirtyVersions: new Map(dirty.map((field, index) => [field, index + 1])),
    _adminBaseRecord: structuredClone(values.baseRecord || null),
    status,
    button
  };
}

function storedProduct(overrides = {}) {
  return {
    slug: 'performer',
    title: 'Performer',
    description: 'On stage',
    funFact: 'Fact',
    cutoutImage: 'images/old.png',
    backgroundImage: 'images/stage.png',
    imageChoices: [{ label: 'Alt', image: 'images/alt.png' }],
    originalHeight: '70',
    categories: ['music'],
    visible: true,
    logoVisible: true,
    categoryOrder: { music: 1 },
    displayOverrides: { standeeSizePercent: 88, standeeLeftPercent: 12 },
    approvalStatus: 'draft',
    ...overrides
  };
}

async function loadProductSaveHarness({ storage = memoryStorage(), onPublish = async () => ({ ok: true, status: 200 }) } = {}) {
  let source = await Deno.readTextFile(new URL('../admin.js', import.meta.url));
  source = source.replace(
    "const adminStateUtilsPromise = import('./admin-state-utils.js?v=20261007-subcollection-key-collision');",
    'const adminStateUtilsPromise = Promise.resolve(adminUtils);'
  );
  source = source.replace(
    "const adminArchitecturePromise = import('./admin-architecture.js');",
    'const adminArchitecturePromise = Promise.resolve({});'
  );
  const actions = [];
  const rpcCalls = [];
  let lastSnapshot = null;
  const document = {
    body: { addEventListener() {} },
    addEventListener() {},
    getElementById() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement() { return { dataset: {}, style: {}, classList: { add() {}, remove() {} } }; }
  };
  const window = {
    MVPLUX_PRODUCT_CATALOG: [],
    MVPLUX_PRODUCT_CATEGORIES: [],
    MVPLUX_SUPABASE: { url: 'https://example.supabase.co', publishableKey: 'test-key' },
    MVPLUX_PRICING: {
      normalizePriceSettings: (value) => ({ ...(value || {}) }),
      parseHeight: (value) => {
        const number = Number(value);
        return Number.isFinite(number) ? number : null;
      },
      resolveMerchandiseHeight: () => 72,
      calculateHeightPrice: () => 0,
      formatHeight: (value) => String(value)
    },
    addEventListener() {},
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
    setInterval: globalThis.setInterval.bind(globalThis),
    clearInterval: globalThis.clearInterval.bind(globalThis),
    location: { hash: '', search: '', pathname: '/admin.html' }
  };
  const client = {
    from() { return this; },
    auth: {
      getSession: async () => ({ data: { session: { access_token: 'test-token', user: { id: 'admin' } } }, error: null })
    },
    rpc: async (name) => {
      rpcCalls.push(name);
      if (name === 'get_public_site_snapshot') {
        return {
          data: lastSnapshot
            ? { snapshot: lastSnapshot, liveRevision: 4, publishedAt: '2026-12-04T00:00:00.000Z' }
            : null,
          error: lastSnapshot ? null : { message: 'No live snapshot was submitted.' }
        };
      }
      return { data: null, error: { message: `Unexpected rpc ${name}` } };
    }
  };
  window.getMvpluxSupabaseClient = () => client;
  const publisherFetch = async (_url, init = {}) => {
    const payload = JSON.parse(init.body || '{}');
    actions.push(payload);
    if (payload.action === 'save-live') lastSnapshot = payload.snapshot;
    return onPublish(payload, { actions, rpcCalls });
  };
  const factory = new Function(
    'adminUtils', 'window', 'document', 'localStorage', 'BroadcastChannel', 'fetch', 'FormData',
    `${source}
      return {
        publishExistingProductForm,
        saveProductForm,
        readAdminProducts,
        __ready: () => adminStateUtilsPromise,
        __configure(edits, revision, baseline, images) {
          adminArchitectureState = { feature: { enabled: true }, diagnostics: {} };
          adminLiveSettings = structuredClone(edits);
          adminLiveRevision = revision;
          adminPublishedBaseline = structuredClone(baseline);
          imageInventoryLoaded = true;
          repositoryImagePaths = new Set(images);
          localOnlyImagePaths = new Set();
        }
      };`
  );
  const helpers = factory(adminUtils, window, document, storage, undefined, publisherFetch, TestFormData);
  await helpers.__ready();
  return { helpers, actions, rpcCalls, storage, client };
}

Deno.test('existing Product Save Live publishes the open form without a draft working-state save', async () => {
  const product = storedProduct();
  const { helpers, actions, rpcCalls } = await loadProductSaveHarness({
    onPublish: async (payload) => ({
      ok: payload.action === 'save-live',
      status: payload.action === 'save-live' ? 200 : 500,
      json: async () => (payload.action === 'save-live'
        ? { siteRevision: payload.expectedRevision + 1, liveRevision: payload.expectedLiveRevision + 1, snapshotFingerprint: 'verified' }
        : { error: `Unexpected publisher action ${payload.action}` })
    })
  });
  helpers.__configure(
    { products: { performer: product }, liveContentRevision: 3 },
    11,
    {
      version: 1,
      schemaVersion: 2,
      products: { performer: { ...product, originalHeight: '70', cutoutImage: 'images/old.png' } },
      categoryDisplayCards: {},
      categories: {},
      deletedProducts: [],
      deletedCategories: [],
      globalDisplaySettings: {},
      priceSettings: {}
    },
    ['images/main.png', 'images/stage.png', 'images/alt.png', 'images/old.png']
  );
  const form = productForm({
    baseRecord: product,
    originalHeight: '78',
    cutoutImage: 'images/main.png'
  }, ['originalHeight', 'cutoutImage']);
  const published = await helpers.publishExistingProductForm(form);
  assert(published === true, 'Save Live must report success after the public snapshot is verified');
  assert(actions.map((payload) => payload.action).join(',') === 'save-live', `Save Live must not call draft endpoints first, called: ${actions.map((payload) => payload.action).join(',') || 'nothing'}`);
  const saved = actions[0];
  assert(saved.expectedRevision === 11, 'Save Live must keep the current Admin revision optimistic lock');
  assert(saved.expectedLiveRevision === 3, 'Save Live must keep the current public live revision optimistic lock');
  const liveProduct = saved.snapshot?.products?.performer;
  assert(liveProduct.originalHeight === '78', 'Save Live must publish the height from the open form');
  assert(liveProduct.cutoutImage === 'images/main.png', 'Save Live must publish the image from the open form');
  assert(liveProduct.backgroundImage === 'images/stage.png', 'Save Live must keep the product background that was not edited');
  assert(liveProduct.imageChoices?.[0]?.image === 'images/alt.png', 'Save Live must keep alternate images that were not edited');
  assert(liveProduct.displayOverrides?.standeeSizePercent === 88 && liveProduct.displayOverrides?.standeeLeftPercent === 12, 'Save Live must keep display overrides that were not edited');
  assert(!('approvalStatus' in liveProduct), 'the public product must not carry the private approval flag');
  assert(rpcCalls.includes('get_public_site_snapshot'), 'Save Live must still verify the public read-back');
  const remembered = helpers.readAdminProducts().performer;
  assert(remembered.originalHeight === '78' && remembered.displayOverrides.standeeSizePercent === 88, 'the open Admin session must remember the product that was just published');
  assert(form._adminDirtyFields.size === 0, 'fields included in the successful live save are no longer unsaved');
});

Deno.test('another Admin tab lease blocks Product Save Live before any publish request', async () => {
  const product = storedProduct();
  const storage = memoryStorage({
    mvpluxAdminSaveLiveLease: JSON.stringify({ owner: 'other-tab', expiresAt: Date.now() + 60000 })
  });
  const { helpers, actions } = await loadProductSaveHarness({ storage });
  helpers.__configure({ products: { performer: product }, liveContentRevision: 3 }, 11, { version: 1, schemaVersion: 2, products: {}, categoryDisplayCards: {} }, []);
  const form = productForm({ baseRecord: product, originalHeight: '78' }, ['originalHeight']);
  const published = await helpers.publishExistingProductForm(form);
  assert(published === false, 'a live lease held by another Admin tab must stop this Save Live');
  assert(actions.length === 0, 'a blocked Save Live must not call the publisher');
  assert(helpers.readAdminProducts().performer.originalHeight === '70', 'a blocked Save Live must restore the private product');
  assert(form._adminDirtyFields.has('originalHeight'), 'the form stays unsaved when Save Live does not publish');
});

Deno.test('a failed Product Save Live restores the private product and does not clear the form', async () => {
  const product = storedProduct();
  const { helpers, actions } = await loadProductSaveHarness({
    onPublish: async () => ({ ok: false, status: 504, json: async () => ({ error: 'gateway timeout', code: 'LIVE_SAVE_FAILED' }) })
  });
  helpers.__configure(
    { products: { performer: product }, liveContentRevision: 3 },
    11,
    { version: 1, schemaVersion: 2, products: { performer: product }, categoryDisplayCards: {}, categories: {}, deletedProducts: [], deletedCategories: [], globalDisplaySettings: {}, priceSettings: {} },
    ['images/main.png', 'images/stage.png', 'images/alt.png', 'images/old.png']
  );
  const form = productForm({ baseRecord: product, originalHeight: '78', cutoutImage: 'images/main.png' }, ['originalHeight', 'cutoutImage']);
  const published = await helpers.publishExistingProductForm(form);
  assert(published === false, 'a failed publisher response must not report the product live');
  assert(actions.length === 1 && actions[0].action === 'save-live', 'the failed attempt must still be the direct live request');
  const remembered = helpers.readAdminProducts().performer;
  assert(remembered.originalHeight === '70' && remembered.cutoutImage === 'images/old.png' && remembered.approvalStatus === 'draft', 'the private product must return to its pre-save record');
  assert(form._adminDirtyFields.has('originalHeight') && form._adminDirtyFields.has('cutoutImage'), 'the open form must keep the unsaved edits');
});

Deno.test('Product Save Draft still uses the private working-state endpoints', async () => {
  const product = storedProduct();
  let revision = 9;
  let edits = { products: { performer: structuredClone(product) } };
  const { helpers, actions } = await loadProductSaveHarness({
    onPublish: async (payload) => {
      if (payload.action === 'working-state') {
        return { ok: true, status: 200, json: async () => ({ rows: [{ page_key: 'admin-global', edits, revision }] }) };
      }
      if (payload.action === 'save-working-state') {
        if (payload.expectedRevision !== revision) {
          return { ok: false, status: 409, json: async () => ({ error: 'Admin state changed', code: '40001' }) };
        }
        edits = { ...edits, ...payload.edits };
        revision += 1;
        return { ok: true, status: 200, json: async () => ({ edits: payload.edits, revision }) };
      }
      return { ok: false, status: 500, json: async () => ({ error: `Unexpected publisher action ${payload.action}` }) };
    }
  });
  helpers.__configure({ products: { performer: structuredClone(product) }, liveContentRevision: 3 }, revision, { version: 1, products: {}, categoryDisplayCards: {} }, []);
  const form = productForm({ baseRecord: product, originalHeight: '78', cutoutImage: 'images/main.png' }, ['originalHeight', 'cutoutImage']);
  const saved = await helpers.saveProductForm(form);
  assert(saved === true, 'Save Draft must still persist the private product');
  assert(actions.map((payload) => payload.action).join(',') === 'working-state,save-working-state', `Save Draft must keep its private save, called: ${actions.map((payload) => payload.action).join(',')}`);
  const drafted = actions[1].edits.products.performer;
  assert(drafted.originalHeight === '78' && drafted.cutoutImage === 'images/main.png', 'Save Draft must write the edited form fields');
  assert(drafted.displayOverrides.standeeSizePercent === 88 && drafted.imageChoices[0].image === 'images/alt.png', 'Save Draft must keep unedited product data');
  assert(drafted.approvalStatus === 'draft', 'Save Draft must remain private');
  assert(actions[1].expectedRevision === 9, 'Save Draft must keep its revision check');
});
