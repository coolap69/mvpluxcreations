let adminStateUtils = null;
const adminStateUtilsPromise = import('./admin-state-utils.js?v=20261007-subcollection-key-collision');
adminStateUtilsPromise.then((module) => {
  adminStateUtils = module;
});
let adminArchitecture = null;
const adminArchitecturePromise = import('./admin-architecture.js');
adminArchitecturePromise.then((module) => {
  adminArchitecture = module;
});
const adminTabId = crypto.randomUUID?.()
  || `admin-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const adminSupportEmail = 'support@mvpluxcreations.com';

const adminProducts = [
  {
    slug: 'sport-legend-standee',
    title: 'Sport Legend Standees',
    description: 'Shop sports-inspired standee styles, then choose different players, sizes, and background options inside the category.',
    originalHeight: 78,
    page: 'sports-legends.html',
    cutoutImage: 'images/Sport Legends/Basketball/Kobe/KB1nobackground.png',
    backgroundImage: 'images/CardBackgrounds/Herobackgroundparts-backgroundforimages.jpg'
  },
  {
    slug: 'movie-character-standee',
    title: 'Movie Character Standees',
    description: 'Browse movie-style standee categories and see more character looks, poses, and display backgrounds inside.',
    originalHeight: 74,
    page: 'movie-inspired.html',
    cutoutImage: 'images/Movie Stars/Movie Characters/Endorskeleton/Endornobackground.png',
    backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg'
  },
  {
    slug: 'people-public-figure-standee',
    title: 'People & Public Figure Standees',
    description: 'Plan actor, creator, historical figure, public speaker, or lookalike-style display ideas.',
    originalHeight: 78,
    page: 'people-public-figures.html',
    cutoutImage: 'images/People-PublicFigure/President/Nobackgroubd.png',
    backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg'
  },
  {
    slug: 'music-artist-standee',
    title: 'Music Artist Standees',
    description: 'Explore concert-style standee categories with different performers, stage looks, and custom display choices.',
    originalHeight: 69,
    page: 'music-artists.html',
    cutoutImage: 'images/Music Artists/MichaelJackson/MJacksonTriller/MJTR/MJTR.png',
    backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg'
  },
  {
    slug: 'faith-celebration-standee',
    title: 'Faith & Celebration Standees',
    description: 'View inspirational and celebration display categories for churches, holidays, events, rooms, and plays.',
    originalHeight: 72,
    page: 'religious-cutouts.html',
    cutoutImage: 'images/Faith Celebration/Jesus1/J13D.png',
    backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg'
  },
  {
    slug: 'holiday-standee',
    title: 'Holiday Standees',
    description: 'Seasonal displays for Christmas, Halloween, Easter, Valentine events, parties, and storefronts.',
    originalHeight: 78,
    page: 'holiday-cutouts.html',
    cutoutImage: 'images/FrontPageWeb/Herobackgroundparts/Herobackgroundparts-hero8T.png',
    backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg'
  },
  {
    slug: 'fan-request-standee',
    title: 'Fan Request Standees',
    description: 'See fan-inspired ideas, mashups, and custom concepts that can become full-size display pieces.',
    originalHeight: 69,
    page: 'fan-inspired.html',
    cutoutImage: 'images/Music Artists/MichaelJackson/MJacksonTriller/MJTR2/MJzombie.png',
    backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg'
  },
  {
    slug: 'dinosaur-party-standee',
    title: 'Dinosaur & Creature Standees',
    description: 'Shop dinosaur and creature-style displays for birthdays, rooms, outdoor setups, and big party moments.',
    originalHeight: 96,
    page: 'dinosaur-cutouts.html',
    cutoutImage: 'images/Dinosaurs-Animals/Dinosaur/JPRex.png',
    backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg'
  },
  {
    slug: 'game-fantasy-standee',
    title: 'Game & Fantasy Standees',
    description: 'Browse game-room, fantasy, stream, and themed-event standee categories with custom scene options.',
    originalHeight: 72,
    page: 'videogame-cutouts.html',
    cutoutImage: 'images/FrontPageWeb/Herobackgroundparts/Herobackgroundparts-hero10E.png',
    backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg'
  },
  {
    slug: 'custom-photo-standee',
    title: 'Custom Photo Standees',
    description: 'Turn your own photo, family member, athlete, or guest of honor into a custom standee display.',
    originalHeight: 66,
    page: 'custom-photo-cutouts.html',
    cutoutImage: 'images/FrontPageWeb/Herobackgroundparts/Herobackgroundparts-hero7T.png',
    backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg'
  },
  {
    slug: 'small-standee-party-pack',
    title: 'Party Pack Standees',
    description: 'Shop smaller standee packs for tables, birthdays, rooms, gifts, and party displays.',
    originalHeight: 36,
    page: 'small-cutout-party-packs.html',
    cutoutImage: 'images/FrontPageWeb/Herobackgroundparts/Herobackgroundparts-hero8T.png',
    backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg'
  }
];

const adminCharacterProducts = (window.MVPLUX_PRODUCT_CATALOG || []).map((product) => ({ ...product }));

function clearLegacyAdminBrowserStorage() {
  localStorage.removeItem('mvpluxAdminAnywhereLegacy');
}

let adminLiveSettings = null;
let adminLiveRevision = 0;
let adminHomepageLiveEdits = {};
let adminPageLiveEdits = {};
let adminSiteEditRows = [];
let adminPublishedSettingsDocument = null;
let adminArchitectureState = null;
let adminSaveQueue = Promise.resolve(true);
let adminSaveLiveOperation = null;
let adminSaveLiveRetryAt = 0;
const ADMIN_SAVE_LIVE_LEASE_KEY = 'mvpluxAdminSaveLiveLease';
const ADMIN_SAVE_LIVE_LEASE_MS = 2 * 60 * 1000;
const ADMIN_SAVE_LIVE_RETRY_COOLDOWN_MS = 30 * 1000;
const adminSaveLiveControlStates = new WeakMap();
let adminSavePending = 0;
let adminLastSaveSucceeded = null;
let adminLastSaveError = '';
let adminLatestPublishError = '';
let adminPublishedFileState = { reachable: false, publishedAt: null, commitHash: '', source: '' };
let adminTestModeState = { enabled: false, customerType: 'guest' };
let adminPotentiallyStale = false;
let adminCrossTabRefreshTimer = null;
let adminAccessReady = false;
let adminCommerceLoaded = false;
let adminCustomOrdersLoaded = false;
let adminCustomOrderOffset = 0;
let adminNewCustomOrderCount = null;
const ADMIN_CUSTOM_ORDER_PAGE_SIZE = 50;
let adminDiscountCodesLoaded = false;
let adminTestModeLoaded = false;
let adminRecoveryBackupAvailable = false;
let adminRecoveryStateLoaded = false;
let imageInventoryLoaded = false;
const adminAreaLoadState = new Map();
const openedProductEditors = new Set();
let productBulkSelectionMode = false;
const selectedProductDeletionSlugs = new Set();
const openedCategoryEditors = new Set();
let categoryManagerAutoOpenedEditor = false;
const openedCategoryProductLists = new Set();
const openedImageInboxItems = new Set();
const categoryPublishOperations = new Map();
let categoryBulkSelectionMode = false;
const adminWorkingCollectionsLoaded = new Set();
const ADMIN_DASHBOARD_COLLECTIONS = [
  'adminArchitectureV2', 'adminArchitectureMigrationV2', 'customProducts', 'deletedProducts',
  'globalDisplaySettings', 'lastPublishedSnapshot', 'liveContentEnabled', 'liveContentRevision',
  'livePublishedAt', 'products', 'publishHistory', 'savedForLaterProducts', 'schemaVersion'
];

const adminSaveChannel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('mvplux-admin-saves-v1') : null;

function announceAdminSave(scope, revision, keys = []) {
  const message = { source: adminTabId, scope, revision, keys, savedAt: new Date().toISOString() };
  adminSaveChannel?.postMessage(message);
  try {
    localStorage.setItem('mvpluxAdminSaveNotice', JSON.stringify(message));
  } catch (_error) {
    // Cross-tab notification is best-effort; authoritative saves do not depend on it.
  }
}

function receiveAdminSaveNotice(message) {
  if (!message || message.source === adminTabId) return;
  adminPotentiallyStale = true;
  setStatus('Another Admin tab saved newer changes. Authoritative data will be refreshed before your next save.');
  document.querySelectorAll('[data-product-save-state]').forEach((status) => {
    status.textContent = 'Potentially stale — server refresh required before saving';
    status.dataset.state = 'conflict';
  });
  clearTimeout(adminCrossTabRefreshTimer);
  adminCrossTabRefreshTimer = setTimeout(async () => {
    try {
      const settings = await loadAdminLiveSettings([...adminWorkingCollectionsLoaded], { replace: true });
      if (!settings) return;
      adminArchitectureState = await buildAdminArchitectureState(settings);
      renderAdminProducts();
      if (adminWorkingCollectionsLoaded.has('categories')) renderCategoryManager();
      renderAdminDashboard();
      renderPublishSummary();
      adminPotentiallyStale = false;
      setStatus('Newer saved Admin changes loaded.');
    } catch (error) {
      setStatus(`Could not refresh newer Admin changes. ${error?.message || error}`);
    }
  }, 100);
}

adminSaveChannel?.addEventListener('message', (event) => receiveAdminSaveNotice(event.data));
window.addEventListener('storage', (event) => {
  if (event.key !== 'mvpluxAdminSaveNotice' || !event.newValue) return;
  try { receiveAdminSaveNotice(JSON.parse(event.newValue)); } catch (_error) { /* Ignore invalid notices. */ }
});

function logAdminInitializationException(section, error) {
  const stack = String(error?.stack || '');
  const location = stack.match(/((?:https?:\/\/|file:\/\/|\/)[^\s():]+):(\d+):(\d+)/);
  console.error('[ADMIN] Initialization exception', {
    section,
    file: location?.[1] || 'unknown',
    line: location ? Number(location[2]) : 'unknown',
    column: location ? Number(location[3]) : 'unknown',
    type: error?.name || error?.constructor?.name || typeof error,
    message: error?.message || String(error),
    stack
  });
}

function getAdminClient() {
  return window.getMvpluxSupabaseClient?.() || null;
}

function getAdminLiveValue(key, fallback) {
  if (adminLiveSettings !== null) {
    if (Object.prototype.hasOwnProperty.call(adminLiveSettings, key)) return adminLiveSettings[key];
    if (Array.isArray(fallback)) return [];
    if (fallback && typeof fallback === 'object') return {};
    return fallback;
  }
  return fallback;
}

function updateAdminLiveSettings(patch) {
  adminLiveSettings = { ...(adminLiveSettings || {}), ...(patch || {}) };
  return adminLiveSettings;
}

async function loadAdminLiveSettings(keys = ADMIN_DASHBOARD_COLLECTIONS, { replace = false } = {}) {
  const client = getAdminClient();
  if (!client?.from) return null;
  const requestedKeys = [...new Set((keys || []).filter(Boolean))];

  let data;
  try {
    const result = await callAdminPublisher({ action: 'working-state', keys: requestedKeys });
    data = Array.isArray(result.rows) ? result.rows : [];
    adminRecoveryBackupAvailable = result.recoveryBackupAvailable === true;
  } catch (workingStateError) {
    adminLastSaveError = `Reduced Admin state could not be loaded. The full admin-global record was not downloaded: ${workingStateError?.message || workingStateError}`;
    renderAdminDiagnostics();
    return null;
  }
  adminSiteEditRows = data || [];
  const globalRow = data?.find((row) => row.page_key === 'admin-global');
  adminLiveSettings = { ...(replace ? {} : adminLiveSettings || {}), ...(globalRow?.edits || {}) };
  adminLiveRevision = Number(globalRow?.revision) || 0;
  requestedKeys.forEach((key) => adminWorkingCollectionsLoaded.add(key));
  return adminLiveSettings;
}

async function ensureAdminWorkingCollections(keys = []) {
  const missing = [...new Set(keys)].filter((key) => !adminWorkingCollectionsLoaded.has(key));
  if (missing.length) await loadAdminLiveSettings(missing);
  return adminLiveSettings;
}

async function loadAdminRecoveryState() {
  if (adminRecoveryStateLoaded) return adminSiteEditRows;
  const result = await callAdminPublisher({ action: 'recovery-state' });
  const rows = Array.isArray(result.rows) ? result.rows : [];
  adminSiteEditRows = rows;
  const globalRow = rows.find((row) => row.page_key === 'admin-global');
  const recoveryRow = rows.find((row) => row.page_key === 'admin-recovery-v1');
  const recoveryBackup = recoveryRow?.edits?.adminPublishingMigrationBackupV1
    || globalRow?.edits?.adminPublishingMigrationBackupV1;
  if (globalRow?.edits) {
    adminLiveSettings = recoveryBackup
      ? { ...globalRow.edits, adminPublishingMigrationBackupV1: recoveryBackup }
      : globalRow.edits;
    adminLiveRevision = Number(globalRow.revision) || adminLiveRevision;
    adminRecoveryBackupAvailable = Boolean(recoveryBackup);
  }
  adminHomepageLiveEdits = rows.find((row) => row.page_key === 'index.html')?.edits || {};
  adminPageLiveEdits = Object.fromEntries(rows
    .filter((row) => !['admin-global', 'admin-recovery-v1'].includes(row.page_key) && row.edits && typeof row.edits === 'object')
    .map((row) => [String(row.page_key || '').toLowerCase(), row.edits]));
  adminRecoveryStateLoaded = true;
  return rows;
}

const ADMIN_CATEGORY_CARD_MAP = {
  'sport-legend-standee': 'sports',
  'movie-character-standee': 'movie-characters',
  'people-public-figure-standee': 'people-public-figures',
  'music-artist-standee': 'music-artists',
  'faith-celebration-standee': 'faith-celebration',
  'holiday-standee': 'holiday',
  'fan-request-standee': 'fan-requests',
  'dinosaur-party-standee': 'dinosaur-animal',
  'game-fantasy-standee': 'video-game-fantasy',
  'custom-photo-standee': 'custom-photo',
  'small-standee-party-pack': 'small-party-packs'
};

async function buildAdminArchitectureState(settings = adminLiveSettings || {}) {
  const architecture = await adminArchitecturePromise;
  const publishedSnapshot = adminPublishedSettingsDocument?.snapshot || adminLastSuccessfulSnapshot || {};
  const candidate = architecture.buildNormalizedAdminCandidate({
    adminGlobal: settings,
    fallbackCatalog: adminCharacterProducts,
    publishedSnapshot,
    categoryDefinitions: window.MVPLUX_PRODUCT_CATEGORIES || [],
    categoryCardDefaults: adminProducts,
    categoryCardMap: ADMIN_CATEGORY_CARD_MAP
  });
  return {
    feature: architecture.architectureFeature(settings),
    candidate,
    diagnostics: architecture.architectureDiagnostics({ settings, candidate, siteEditRows: adminSiteEditRows })
  };
}

async function fetchAuthoritativeSiteEditRows() {
  const client = getAdminClient();
  const { data, error } = await client.from('site_edits').select('page_key, edits, revision');
  if (error) throw error;
  return structuredClone(data || []);
}

function adminBackupInputs(adminGlobal, siteEditRows, architecture) {
  return {
    checkpointCommit: architecture.ADMIN_ARCHITECTURE_ROLLBACK_COMMIT,
    adminGlobal,
    siteEditRows,
    publishedSettings: adminPublishedSettingsDocument || {},
    fallbackCatalog: adminCharacterProducts,
    categoryCardDefaults: adminProducts
  };
}

async function verifyStoredAdminArchitectureBackup() {
  const architecture = await adminArchitecturePromise;
  const rows = await fetchAuthoritativeSiteEditRows();
  const globalRow = rows.find((row) => row.page_key === 'admin-global') || { edits: {}, revision: 0 };
  const recoveryRow = rows.find((row) => row.page_key === architecture.ADMIN_ARCHITECTURE_RECOVERY_PAGE_KEY);
  const backup = recoveryRow?.edits?.[architecture.ADMIN_ARCHITECTURE_BACKUP_KEY]
    || globalRow.edits?.[architecture.ADMIN_ARCHITECTURE_BACKUP_KEY];
  const result = await architecture.verifyMigrationBackup({
    backup,
    currentAdminGlobal: globalRow.edits,
    currentSiteEditRows: rows,
    publishedSettings: adminPublishedSettingsDocument || {},
    fallbackCatalog: adminCharacterProducts,
    categoryCardDefaults: adminProducts
  });
  return { ...result, backup, rows, globalRow };
}

async function createAndVerifyAdminArchitectureBackup() {
  const architecture = await adminArchitecturePromise;
  if (!adminPublishedSettingsDocument || adminPublishedFileState.reachable !== true) {
    throw new Error('Recovery backup blocked because the published website snapshot could not be read. Check the connection and try again.');
  }
  const sourceRows = await fetchAuthoritativeSiteEditRows();
  const sourceGlobal = sourceRows.find((row) => row.page_key === 'admin-global') || { edits: {}, revision: 0 };
  const recoveryRow = sourceRows.find((row) => row.page_key === architecture.ADMIN_ARCHITECTURE_RECOVERY_PAGE_KEY);
  const backup = await architecture.buildVerifiedMigrationBackup({
    ...adminBackupInputs(sourceGlobal.edits, sourceRows, architecture),
    sourceRevision: Number(sourceGlobal.revision) || 0
  });
  const { error } = await getAdminClient().rpc('save_site_edits', {
    p_page_key: architecture.ADMIN_ARCHITECTURE_RECOVERY_PAGE_KEY,
    p_edits: { [architecture.ADMIN_ARCHITECTURE_BACKUP_KEY]: backup },
    p_expected_revision: Number(recoveryRow?.revision) || 0,
    p_replace: true
  });
  if (error) throw error;
  const readBack = await verifyStoredAdminArchitectureBackup();
  if (!readBack.ok) throw new Error(`Backup verification failed: ${readBack.errors.join(' ')}`);
  const verification = {
    verified: true,
    verifiedAt: new Date().toISOString(),
    checksum: readBack.checksum,
    sourceDigest: readBack.sourceDigest,
    siteEditRowCount: readBack.siteEditRowCount,
    siteEditIdentifiers: readBack.siteEditIdentifiers
  };
  const { data, error: verificationError } = await getAdminClient().rpc('save_site_edits', {
    p_page_key: 'admin-global',
    p_edits: { [architecture.ADMIN_ARCHITECTURE_VERIFICATION_KEY]: verification },
    p_expected_revision: Number(readBack.globalRow.revision) || 0,
    p_replace: false
  });
  if (verificationError) throw verificationError;
  adminLiveSettings = data?.edits || { ...readBack.globalRow.edits, [architecture.ADMIN_ARCHITECTURE_VERIFICATION_KEY]: verification };
  adminLiveRevision = Number(data?.revision) || Number(readBack.globalRow.revision) + 1;
  adminSiteEditRows = await fetchAuthoritativeSiteEditRows();
  adminArchitectureState = await buildAdminArchitectureState(adminLiveSettings);
  announceAdminSave('admin-global', adminLiveRevision, [architecture.ADMIN_ARCHITECTURE_VERIFICATION_KEY]);
  return readBack;
}

async function acquireAdminArchitectureMigrationLock(architecture) {
  const latest = await fetchAuthoritativeAdminGlobal();
  const currentLock = latest.edits?.[architecture.ADMIN_ARCHITECTURE_LOCK_KEY];
  if (architecture.migrationLockActive(currentLock) && currentLock.owner !== adminTabId) throw new Error('Another Admin tab is already preparing the migration.');
  const lock = { owner: adminTabId, acquiredAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString() };
  const { error } = await getAdminClient().rpc('save_site_edits', {
    p_page_key: 'admin-global', p_edits: { [architecture.ADMIN_ARCHITECTURE_LOCK_KEY]: lock },
    p_expected_revision: latest.revision, p_replace: false
  });
  if (error) throw error;
  const readBack = await fetchAuthoritativeAdminGlobal();
  if (readBack.edits?.[architecture.ADMIN_ARCHITECTURE_LOCK_KEY]?.owner !== adminTabId) throw new Error('Migration lock could not be verified.');
  return readBack;
}

async function releaseAdminArchitectureMigrationLock(architecture) {
  const latest = await fetchAuthoritativeAdminGlobal();
  if (latest.edits?.[architecture.ADMIN_ARCHITECTURE_LOCK_KEY]?.owner !== adminTabId) return;
  await getAdminClient().rpc('save_site_edits', {
    p_page_key: 'admin-global', p_edits: { [architecture.ADMIN_ARCHITECTURE_LOCK_KEY]: null },
    p_expected_revision: latest.revision, p_replace: false
  });
}

async function prepareAdminArchitectureMigrationExplicitly() {
  const architecture = await adminArchitecturePromise;
  const verified = await verifyStoredAdminArchitectureBackup();
  if (!verified.ok) throw new Error(`Migration blocked: ${verified.errors.join(' ')}`);
  await acquireAdminArchitectureMigrationLock(architecture);
  try {
    const lockedVerification = await verifyStoredAdminArchitectureBackup();
    if (!lockedVerification.ok) throw new Error(`Migration blocked after lock: ${lockedVerification.errors.join(' ')}`);
    const state = await buildAdminArchitectureState(lockedVerification.globalRow.edits);
    const prepared = architecture.prepareAdminArchitectureMigration({ candidate: state.candidate, siteEditRows: lockedVerification.rows });
    const feature = {
      ...architecture.architectureFeature(lockedVerification.globalRow.edits),
      enabled: false,
      migrationPreparedAt: prepared.migration.preparedAt,
      migrationStatus: prepared.migration.status
    };
    const patch = {
      schemaVersion: architecture.ADMIN_ARCHITECTURE_SCHEMA_VERSION,
      products: prepared.products,
      categories: prepared.categories,
      globalDisplaySettings: prepared.globalDisplaySettings,
      [architecture.ADMIN_ARCHITECTURE_MIGRATION_KEY]: { ...prepared.migration, backupChecksum: lockedVerification.checksum },
      [architecture.ADMIN_ARCHITECTURE_FEATURE_KEY]: feature
    };
    const latest = await fetchAuthoritativeAdminGlobal([
      'products', 'customProducts', 'categories', 'globalDisplaySettings', 'schemaVersion',
      architecture.ADMIN_ARCHITECTURE_LOCK_KEY,
      architecture.ADMIN_ARCHITECTURE_MIGRATION_KEY,
      architecture.ADMIN_ARCHITECTURE_FEATURE_KEY
    ]);
    if (latest.edits?.[architecture.ADMIN_ARCHITECTURE_LOCK_KEY]?.owner !== adminTabId) throw new Error('Migration lock was lost before saving.');
    const { data, error } = await getAdminClient().rpc('save_site_edits', {
      p_page_key: 'admin-global', p_edits: patch, p_expected_revision: latest.revision, p_replace: false
    });
    if (error) throw error;
    adminLiveSettings = data?.edits || { ...latest.edits, ...patch };
    adminLiveRevision = Number(data?.revision) || latest.revision + 1;
    adminArchitectureState = await buildAdminArchitectureState(adminLiveSettings);
    announceAdminSave('admin-global', adminLiveRevision, ['products', 'categories', 'globalDisplaySettings', architecture.ADMIN_ARCHITECTURE_MIGRATION_KEY]);
    return prepared.migration;
  } finally {
    await releaseAdminArchitectureMigrationLock(architecture);
  }
}

async function checkpointExistingAdminArchitectureForBackup(verification) {
  const architecture = await adminArchitecturePromise;
  const latest = await fetchAuthoritativeAdminGlobal([
    'products', 'categories', 'globalDisplaySettings', 'schemaVersion',
    architecture.ADMIN_ARCHITECTURE_MIGRATION_KEY,
    architecture.ADMIN_ARCHITECTURE_VERIFICATION_KEY
  ]);
  const storedVerification = latest.edits?.[architecture.ADMIN_ARCHITECTURE_VERIFICATION_KEY];
  const migration = latest.edits?.[architecture.ADMIN_ARCHITECTURE_MIGRATION_KEY];
  if (storedVerification?.verified !== true || storedVerification.checksum !== verification?.checksum) {
    throw new Error('The recovery checkpoint could not be matched to the current Admin state.');
  }
  if (migration?.version !== 1 || !latest.edits?.products || !latest.edits?.categories) return false;
  if (migration.backupChecksum === verification.checksum) return true;
  const checkpointedMigration = {
    ...migration,
    backupChecksum: verification.checksum,
    checkpointedAt: new Date().toISOString()
  };
  const { data, error } = await getAdminClient().rpc('save_site_edits', {
    p_page_key: 'admin-global',
    p_edits: { [architecture.ADMIN_ARCHITECTURE_MIGRATION_KEY]: checkpointedMigration },
    p_expected_revision: latest.revision,
    p_replace: false
  });
  if (error) throw error;
  adminLiveSettings = data?.edits || {
    ...adminLiveSettings,
    ...latest.edits,
    [architecture.ADMIN_ARCHITECTURE_MIGRATION_KEY]: checkpointedMigration
  };
  adminLiveRevision = Number(data?.revision) || latest.revision + 1;
  adminArchitectureState = await buildAdminArchitectureState(adminLiveSettings);
  announceAdminSave('admin-global', adminLiveRevision, [architecture.ADMIN_ARCHITECTURE_MIGRATION_KEY]);
  return true;
}

async function ensureNormalizedAdminArchitectureForLive(report = () => {}) {
  if (newAdminArchitectureEnabled()) return true;
  const architecture = await adminArchitecturePromise;
  report('Preparing the one-time safety checkpoint for Save Live…', 'saving-live');
  let verified = await verifyStoredAdminArchitectureBackup();
  if (!verified.ok) {
    await createAndVerifyAdminArchitectureBackup();
    verified = await verifyStoredAdminArchitectureBackup();
  }
  if (!verified.ok) throw new Error(`Recovery checkpoint verification failed: ${verified.errors.join(' ')}`);

  const checkpointed = await checkpointExistingAdminArchitectureForBackup({ checksum: verified.checksum });
  if (!checkpointed) {
    report('Preparing the normalized Product and Collection records…', 'saving-live');
    await prepareAdminArchitectureMigrationExplicitly();
  }

  report('Activating the normalized Admin system and continuing Save Live…', 'saving-live');
  await setAdminArchitectureEnabled(true);
  if (!newAdminArchitectureEnabled()) throw new Error('The normalized Admin system could not be activated.');
  return true;
}

function newAdminArchitectureEnabled() {
  return adminArchitectureState?.feature?.enabled === true;
}

function normalizedAdminStateAvailable() {
  return Boolean(adminLiveSettings && (
    (adminLiveSettings.products && typeof adminLiveSettings.products === 'object')
    || (adminLiveSettings.categories && typeof adminLiveSettings.categories === 'object')
  ));
}

function readAdminCategories() {
  return structuredClone(getAdminLiveValue('categories', {}));
}

function readDeletedCategories() {
  return [...getAdminLiveValue('deletedCategories', [])];
}

function categoryDefinitionsForAdmin() {
  const categories = readAdminCategories();
  if (Object.keys(categories).length) return Object.values(categories);
  return Object.values(adminArchitectureState?.candidate?.categories || {});
}

function normalizedCategoryCardProducts() {
  return Object.values(readAdminCategories()).flatMap((category) => {
    if (!category?.card || (!category.title && !category.card.title)) return [];
    const slug = Object.entries(ADMIN_CATEGORY_CARD_MAP).find(([, key]) => key === category.key)?.[0]
      || `${category.key}-category-card`;
    return [{
      slug,
      categoryKey: category.key,
      categoryCard: true,
      title: category.title || category.card.title,
      description: category.description || category.card.description,
      cutoutImage: category.card.image,
      backgroundImage: category.card.backgroundImage,
      visible: category.card.visible !== false,
      productOrder: category.card.order
    }];
  });
}

async function fetchAuthoritativeAdminGlobal(keys = null) {
  const client = getAdminClient();
  if (!client?.from || !client?.auth) throw new Error('Supabase is not ready.');
  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  if (sessionError) throw sessionError;
  if (!sessionData?.session?.user) throw new Error('Sign in as admin to save live.');
  const requestedKeys = Array.isArray(keys) ? [...new Set(keys.filter(Boolean))] : [];
  if (requestedKeys.length) {
    try {
      const result = await callAdminPublisher({ action: 'working-state', keys: requestedKeys });
      const row = Array.isArray(result.rows) ? result.rows.find((item) => item.page_key === 'admin-global') : null;
      return { edits: row?.edits || {}, revision: Number(row?.revision) || 0 };
    } catch (workingStateError) {
      throw new Error(`Reduced Admin state request failed; the full admin-global record was not downloaded. ${workingStateError?.message || workingStateError}`);
    }
  }
  const { data, error } = await client
    .from('site_edits')
    .select('edits, revision')
    .eq('page_key', 'admin-global')
    .maybeSingle();
  if (error) throw error;
  return { edits: data?.edits || {}, revision: Number(data?.revision) || 0 };
}

function baseAdminProductForState(slug, settings = adminLiveSettings || {}) {
  const custom = (settings.customProducts || []).find((product) => product.slug === slug);
  return custom
    || adminProducts.find((product) => product.slug === slug)
    || adminCharacterProducts.find((product) => product.slug === slug)
    || {};
}

function setProductSaveState(form, message, state = '') {
  const status = form?.querySelector('[data-product-save-state]');
  if (!status) return;
  status.textContent = message;
  status.dataset.state = state;
}

function refreshUntouchedProductFormFields(form, latestRecord, dirtyFields = form?._adminDirtyFields || new Set()) {
  if (!form || !latestRecord) return;
  ['title', 'description', 'funFact', 'cutoutImage', 'backgroundImage', 'originalHeight', 'priceOverride', 'cutoutHeight', 'cutoutLeft', 'cutoutBottom', 'logoWidth', 'logoTop', 'stageBackgroundPosition']
    .forEach((fieldName) => {
      if (dirtyFields.has(fieldName)) return;
      const field = form.elements.namedItem(fieldName);
      if (field && 'value' in field) field.value = latestRecord[fieldName] ?? '';
    });
  if (!dirtyFields.has('categories')) {
    const selected = new Set(latestRecord.categories || []);
    form.querySelectorAll('[name="categories"]').forEach((checkbox) => {
      checkbox.checked = selected.has(checkbox.value);
    });
  }
  if (!dirtyFields.has('visible')) {
    const visible = form.elements.namedItem('visible');
    if (visible) visible.checked = latestRecord.visible !== false;
  }
  if (!dirtyFields.has('logoVisible')) {
    const logoVisible = form.elements.namedItem('logoVisible');
    if (logoVisible) logoVisible.checked = latestRecord.logoVisible !== false;
  }
  form._adminRemoteRecord = structuredClone(latestRecord);
  syncPreviewFromFields(form);
}

function showProductSaveConflict(form, details, reapply) {
  form?.querySelector('[data-product-save-conflict]')?.remove();
  const conflictVersions = new Map((details.localFields || []).map((field) => [field, form?._adminDirtyVersions?.get(field) || 0]));
  const panel = document.createElement('div');
  panel.className = 'admin-save-conflict';
  panel.dataset.productSaveConflict = 'true';
  const remote = details.remoteFields.length ? details.remoteFields.join(', ') : 'none';
  const local = details.localFields.length ? details.localFields.join(', ') : 'none';
  panel.innerHTML = `
    <strong>Conflict — review required</strong>
    <p>Another Admin session or tab saved newer changes.</p>
    <p>Changed remotely: ${escapeAdminHtml(remote)}<br>Waiting locally: ${escapeAdminHtml(local)}</p>
    <div class="admin-card-actions">
      <button type="button" data-conflict-latest>Keep latest server values</button>
      <button type="button" data-conflict-reapply>Reapply my changed fields</button>
      <button type="button" data-conflict-cancel>Cancel and review</button>
    </div>
  `;
  const heading = form?.querySelector('.admin-product-heading');
  if (heading) heading.insertAdjacentElement('afterend', panel);
  else (document.getElementById('adminStatus')?.parentElement || document.body).appendChild(panel);
  panel.querySelector('[data-conflict-latest]')?.addEventListener('click', () => {
    panel.remove();
    renderAdminProducts();
    setStatus('Latest server values loaded. The rejected local changes were not saved.');
  });
  panel.querySelector('[data-conflict-reapply]')?.addEventListener('click', async () => {
    panel.querySelectorAll('button').forEach((button) => { button.disabled = true; });
    const result = await reapply();
    if (!result?.ok) {
      panel.querySelectorAll('button').forEach((button) => { button.disabled = false; });
      return;
    }
    form._adminBaseRecord = structuredClone(result.record || form._adminRemoteRecord || form._adminBaseRecord || {});
    (details.localFields || []).forEach((field) => {
      if ((form._adminDirtyVersions?.get(field) || 0) === conflictVersions.get(field)) form._adminDirtyFields?.delete(field);
    });
    panel.remove();
    setProductSaveState(
      form,
      form._adminDirtyFields?.size ? `Unsaved changes: ${[...form._adminDirtyFields].join(', ')}` : 'Saved',
      form._adminDirtyFields?.size ? 'unsaved' : 'saved'
    );
  });
  panel.querySelector('[data-conflict-cancel]')?.addEventListener('click', () => {
    panel.remove();
    setProductSaveState(form, 'Conflict — local fields remain unsaved for review', 'conflict');
  });
}

async function saveAdminProductFieldPatch(slug, patch, baseRecord, form = null, force = false) {
  if (!slug || !Object.keys(patch || {}).length) return { ok: true, skipped: true };
  if (patch.approvalStatus === undefined) {
    patch = { ...patch, draftStatus: patch.draftStatus || 'ready', approvalStatus: 'draft', updatedAt: patch.updatedAt || new Date().toISOString() };
  }
  setProductSaveState(form, 'Saving', 'saving');
  try {
    const latest = await fetchAuthoritativeAdminGlobal(['products', 'customProducts']);
    const latestRecord = {
      ...baseAdminProductForState(slug, latest.edits),
      ...(latest.edits.products?.[slug] || {})
    };
    const utils = await adminStateUtilsPromise;
    const analysis = utils.analyzeRecordPatch(baseRecord || {}, latestRecord, patch);
    updateAdminLiveSettings(latest.edits);
    adminLiveRevision = latest.revision;
    adminPotentiallyStale = false;
    if (!force && !analysis.canRebase) {
      refreshUntouchedProductFormFields(form, latestRecord);
      setProductSaveState(form, 'Conflict — review required', 'conflict');
      showProductSaveConflict(form, analysis, () => saveAdminProductFieldPatch(slug, patch, latestRecord, form, true));
      return { ok: false, conflict: true, analysis };
    }

    const products = utils.applyRecordPatch(latest.edits.products || {}, slug, patch);
    const data = await callAdminPublisher({
      action: 'save-working-state',
      edits: { products },
      expectedRevision: latest.revision
    });
    if (data?.error) {
      if (String(data.code || '') === '40001' || String(data.error || '').includes('Admin state changed')) {
        const refreshed = await fetchAuthoritativeAdminGlobal(['products', 'customProducts']);
        const refreshedRecord = {
          ...baseAdminProductForState(slug, refreshed.edits),
          ...(refreshed.edits.products?.[slug] || {})
        };
        const conflict = utils.analyzeRecordPatch(latestRecord, refreshedRecord, patch);
        updateAdminLiveSettings(refreshed.edits);
        adminLiveRevision = refreshed.revision;
        refreshUntouchedProductFormFields(form, refreshedRecord);
        setProductSaveState(form, 'Conflict — review required', 'conflict');
        showProductSaveConflict(form, conflict, () => saveAdminProductFieldPatch(slug, patch, refreshedRecord, form, true));
        return { ok: false, conflict: true, analysis: conflict };
      }
      throw new Error(data.error);
    }
    adminLiveSettings = { ...(adminLiveSettings || {}), ...latest.edits, ...(data?.edits || { products }) };
    adminLiveRevision = Number(data?.revision) || (latest.revision + 1);
    localStorage.setItem('mvpluxAdminProducts', JSON.stringify(adminLiveSettings.products || products));
    announceAdminSave('admin-global', adminLiveRevision, [`products:${slug}`]);
    setProductSaveState(form, 'DRAFT SAVED — PRIVATE', 'saved');
    return { ok: true, record: { ...latestRecord, ...patch }, revision: adminLiveRevision };
  } catch (error) {
    adminLastSaveError = error?.message || 'Unknown Supabase error.';
    setProductSaveState(form, 'Error — not saved', 'error');
    setStatus(`Live save failed: ${adminLastSaveError}`);
    return { ok: false, error };
  }
}

async function saveAdminProductFieldPatches(recordPatches, baseRecords = {}) {
  const entries = Object.entries(recordPatches || {}).filter(([, patch]) => Object.keys(patch || {}).length);
  if (!entries.length) return true;
  try {
    const latest = await fetchAuthoritativeAdminGlobal(['products', 'customProducts']);
    const utils = await adminStateUtilsPromise;
    let products = { ...(latest.edits.products || {}) };
    const conflicts = [];
    entries.forEach(([slug, patch]) => {
      const latestRecord = { ...baseAdminProductForState(slug, latest.edits), ...(products[slug] || {}) };
      const analysis = utils.analyzeRecordPatch(baseRecords[slug] || latestRecord, latestRecord, patch);
      if (!analysis.canRebase) conflicts.push(`${slug}: ${analysis.conflictingFields.join(', ')}`);
      products = utils.applyRecordPatch(products, slug, patch);
    });
    updateAdminLiveSettings(latest.edits);
    adminLiveRevision = latest.revision;
    if (conflicts.length) {
      adminLastSaveError = `Conflict — review required. ${conflicts.join('; ')}`;
      setStatus(adminLastSaveError);
      return false;
    }
    const data = await callAdminPublisher({
      action: 'save-working-state',
      edits: { products },
      expectedRevision: latest.revision
    });
    adminLiveSettings = { ...(adminLiveSettings || {}), ...latest.edits, ...(data?.edits || { products }) };
    adminLiveRevision = Number(data?.revision) || latest.revision + 1;
    localStorage.setItem('mvpluxAdminProducts', JSON.stringify(adminLiveSettings.products || products));
    announceAdminSave('admin-global', adminLiveRevision, entries.map(([slug]) => `products:${slug}`));
    return true;
  } catch (error) {
    if (String(error?.code || '') === '40001' || String(error?.message || '').includes('Admin state changed')) {
      try {
        const refreshed = await fetchAuthoritativeAdminGlobal(['products', 'customProducts']);
        updateAdminLiveSettings(refreshed.edits);
        adminLiveRevision = refreshed.revision;
      } catch (_reloadError) { /* Keep the original conflict as the reported failure. */ }
      adminLastSaveError = 'Conflict — review required. Another Admin tab changed product ordering; reload before trying again.';
      setStatus(adminLastSaveError);
      return false;
    }
    adminLastSaveError = `Error — not saved. ${error?.message || error}`;
    setStatus(adminLastSaveError);
    return false;
  }
}

const ADMIN_COLLECTION_STORAGE_KEYS = {
  products: 'mvpluxAdminProducts',
  customProducts: 'mvpluxAdminCustomProducts',
  savedForLaterProducts: 'mvpluxAdminArchivedProducts',
  deletedProducts: 'mvpluxDeletedProducts',
  deletedCategories: 'mvpluxDeletedCategories',
  imageDrafts: 'mvpluxImageDrafts',
  dismissedImageDrafts: 'mvpluxDismissedImageDrafts',
  configuredImagePaths: 'mvpluxConfiguredImagePaths',
  ignoredImagePaths: 'mvpluxIgnoredImagePaths',
  extraImages: 'mvpluxAdminExtraImages',
  coupons: 'mvpluxAdminCoupons'
};

function collectionRecord(collection, operation) {
  if (operation.identityKey) {
    return (Array.isArray(collection) ? collection : []).find((record) => record?.[operation.identityKey] === operation.entryKey);
  }
  return collection?.[operation.entryKey];
}

function applyCollectionRecordOperation(collection, operation) {
  if (operation.identityKey) {
    const records = [...(Array.isArray(collection) ? collection : [])];
    const index = records.findIndex((record) => record?.[operation.identityKey] === operation.entryKey);
    if (operation.remove) return records.filter((_, recordIndex) => recordIndex !== index);
    const record = { ...(index >= 0 ? records[index] : { [operation.identityKey]: operation.entryKey }), ...(operation.patch || {}) };
    if (index >= 0) records[index] = record;
    else records.push(record);
    return records;
  }
  const records = { ...(collection || {}) };
  if (operation.remove) delete records[operation.entryKey];
  else records[operation.entryKey] = { ...(records[operation.entryKey] || {}), ...(operation.patch || {}) };
  return records;
}

async function saveAdminCollectionOperations(operations) {
  const requested = (operations || []).filter(Boolean);
  if (!requested.length) return { ok: true, skipped: true };
  const collectionKeys = [...new Set(requested.map((operation) => operation.collectionKey))];
  const valueAtPath = (value, path) => path.reduce((current, key) => current?.[key], value);
  const invalidImages = requested.flatMap((operation) => (adminStateUtils.invalidAdminCollectionImageReferences?.(
    operation.collectionKey,
    operation.type === 'value' ? operation.value : operation.patch,
    [operation.entryKey].filter(Boolean)
  ) || []).filter((failure) => {
    if (operation.type !== 'record' || !operation.baseRecord) return true;
    const relativePath = failure.path.split('.').slice(1);
    return valueAtPath(operation.baseRecord, relativePath) !== failure.value;
  }));
  if (invalidImages.length) {
    const fields = invalidImages.map((item) => item.path).join(', ');
    const message = `Save stopped. ${invalidImages[0].reason} Invalid field${invalidImages.length === 1 ? '' : 's'}: ${fields}.`;
    adminLastSaveSucceeded = false;
    adminLastSaveError = message;
    setStatus(message);
    return { ok: false, validation: true, invalidImages };
  }
  adminSavePending += 1;
  renderAdminDiagnostics();

  const save = async () => {
    try {
      const latest = await fetchAuthoritativeAdminGlobal(collectionKeys);
      const utils = await adminStateUtilsPromise;
      const collections = {};
      const conflicts = [];

      requested.forEach((operation) => {
        const source = Object.prototype.hasOwnProperty.call(collections, operation.collectionKey)
          ? collections[operation.collectionKey]
          : structuredClone(latest.edits?.[operation.collectionKey] ?? (operation.type === 'membership' ? [] : {}));

        if (operation.type === 'record') {
          const latestRecord = collectionRecord(source, operation);
          if (operation.remove) {
            const analysis = utils.analyzeValuePatch(operation.baseRecord, latestRecord, undefined);
            if (!analysis.canRebase) conflicts.push(`${operation.collectionKey}:${operation.entryKey}`);
          } else {
            const analysis = utils.analyzeRecordPatch(operation.baseRecord || {}, latestRecord || {}, operation.patch || {});
            if (!analysis.canRebase) conflicts.push(`${operation.collectionKey}:${operation.entryKey}:${analysis.conflictingFields.join(',')}`);
          }
          collections[operation.collectionKey] = applyCollectionRecordOperation(source, operation);
          return;
        }

        if (operation.type === 'value') {
          const latestValue = source?.[operation.entryKey];
          const intendedValue = operation.remove ? undefined : operation.value;
          const analysis = utils.analyzeValuePatch(operation.baseValue, latestValue, intendedValue);
          if (!analysis.canRebase) conflicts.push(`${operation.collectionKey}:${operation.entryKey}`);
          const next = { ...(source || {}) };
          if (operation.remove) delete next[operation.entryKey];
          else next[operation.entryKey] = intendedValue;
          collections[operation.collectionKey] = next;
          return;
        }

        if (operation.type === 'membership') {
          const analysis = utils.analyzeMembershipPatch(operation.baseValues || [], source || [], operation.entryKey, operation.present);
          if (!analysis.canRebase) conflicts.push(`${operation.collectionKey}:${operation.entryKey}`);
          collections[operation.collectionKey] = utils.applyMembershipPatch(source || [], operation.entryKey, operation.present);
        }
      });

      const { adminPublishingMigrationBackupV1: latestRecoveryBackup } = latest.edits || {};
      adminRecoveryBackupAvailable = adminRecoveryBackupAvailable || Boolean(latestRecoveryBackup);
      adminLiveSettings = { ...(adminLiveSettings || {}) };
      adminLiveRevision = latest.revision;
      adminPotentiallyStale = false;
      if (conflicts.length) {
        adminLastSaveSucceeded = false;
        adminLastSaveError = `Newer server changes overlap: ${conflicts.join('; ')}.`;
        setStatus(`Conflict — review required. Newer server changes overlap: ${conflicts.join('; ')}.`);
        return { ok: false, conflict: true, conflicts };
      }

      const data = await callAdminPublisher({
        action: 'save-working-state',
        edits: collections,
        expectedRevision: latest.revision
      });
      adminLiveSettings = { ...(adminLiveSettings || {}), ...collections };
      adminLiveRevision = Number(data?.revision) || latest.revision + 1;
      Object.keys(collections).forEach((key) => {
        const storageKey = ADMIN_COLLECTION_STORAGE_KEYS[key];
        if (storageKey) localStorage.setItem(storageKey, JSON.stringify(adminLiveSettings[key]));
      });
      adminLastSaveSucceeded = true;
      adminLastSaveError = '';
      announceAdminSave('admin-global', adminLiveRevision, requested.map((operation) => `${operation.collectionKey}:${operation.entryKey}`));
      return { ok: true, edits: adminLiveSettings, revision: adminLiveRevision };
    } catch (error) {
      if (String(error?.code || '') === '40001' || String(error?.message || '').includes('Admin state changed')) {
        try {
          const refreshed = await fetchAuthoritativeAdminGlobal(collectionKeys);
          updateAdminLiveSettings(refreshed.edits);
          adminLiveRevision = refreshed.revision;
        } catch (_reloadError) { /* Preserve the original conflict. */ }
        setStatus('Conflict — review required. Another Admin tab saved newer changes; reload and review before saving again.');
      } else {
        setStatus(`Error — not saved. ${error?.message || error}`);
      }
      adminLastSaveSucceeded = false;
      adminLastSaveError = error?.message || String(error);
      return { ok: false, error };
    } finally {
      adminSavePending = Math.max(0, adminSavePending - 1);
      renderAdminDiagnostics();
      renderPublishSummary();
    }
  };

  const result = adminSaveQueue.then(save, save);
  adminSaveQueue = result.then(() => true, () => true);
  return result;
}

function saveAdminCustomProductFieldPatch(slug, patch, baseRecord) {
  return saveAdminCollectionOperations([{
    type: 'record',
    collectionKey: 'customProducts',
    identityKey: 'slug',
    entryKey: slug,
    baseRecord: structuredClone(baseRecord),
    patch: withoutStoredProductPrice(patch || {})
  }]);
}

function saveAdminExtraImagePatch(key, value, baseValue, remove = false) {
  return saveAdminCollectionOperations([{
    type: 'value', collectionKey: 'extraImages', entryKey: key, baseValue, value, remove
  }]);
}

function saveAdminArchiveMembership(slug, present, baseValues = readArchivedProducts()) {
  return saveAdminCollectionOperations([{
    type: 'membership', collectionKey: 'savedForLaterProducts', entryKey: slug, present, baseValues
  }]);
}

function saveAdminImageDraftPatch(path, patch, baseRecord, remove = false) {
  return saveAdminCollectionOperations([{
    type: 'record', collectionKey: 'imageDrafts', entryKey: path, baseRecord, patch, remove
  }]);
}

async function saveAdminSettingsLive(patch) {
  const baseSettings = structuredClone(adminLiveSettings || {});
  const patchKeys = Object.keys(patch || {});
  adminSavePending += 1;
  renderAdminDiagnostics();

  const save = async () => {
    try {
      const latest = await fetchAuthoritativeAdminGlobal(patchKeys);
      const utils = await adminStateUtilsPromise;
      const conflictingKeys = Object.keys(patch || {}).filter((key) => (
        !utils.valuesEqual(baseSettings[key], latest.edits[key])
        && !utils.valuesEqual(patch[key], latest.edits[key])
      ));
      updateAdminLiveSettings(latest.edits);
      adminLiveRevision = latest.revision;
      adminPotentiallyStale = false;
      if (conflictingKeys.length) {
        throw new Error(`Conflict — review required. Newer server changes exist in: ${conflictingKeys.join(', ')}.`);
      }
      const data = await callAdminPublisher({
        action: 'save-working-state',
        edits: patch || {},
        expectedRevision: latest.revision
      });
      adminLiveSettings = { ...(adminLiveSettings || {}), ...latest.edits, ...(data?.edits || patch || {}) };
      adminLiveRevision = Number(data?.revision) || (latest.revision + 1);

      adminLastSaveSucceeded = true;
      adminLastSaveError = '';
      announceAdminSave('admin-global', adminLiveRevision, Object.keys(patch || {}));
      return true;
    } catch (error) {
      if (String(error?.code || '') === '40001' || String(error?.message || '').includes('Admin state changed')) {
        try {
          const refreshed = await fetchAuthoritativeAdminGlobal(patchKeys);
          updateAdminLiveSettings(refreshed.edits);
          adminLiveRevision = refreshed.revision;
        } catch (_reloadError) { /* Keep the original conflict as the reported failure. */ }
      }
      adminLastSaveSucceeded = false;
      adminLastSaveError = error?.message || 'Unknown Supabase error.';
      setStatus(`Live save failed: ${adminLastSaveError}`);
      return false;
    } finally {
      adminSavePending = Math.max(0, adminSavePending - 1);
      renderAdminDiagnostics();
      renderPublishSummary();
    }
  };

  const result = adminSaveQueue.then(save, save);
  adminSaveQueue = result.then(() => true, () => true);
  return result;
}

async function waitForAdminSaves() {
  await adminSaveQueue;
  return adminLastSaveSucceeded !== false;
}

async function requireSupabaseAdminAccess() {
  console.log('[ADMIN] Authorization started');
  try {
    const client = getAdminClient();
    if (!client?.auth) {
      setCommerceStatus('Supabase is not loaded yet.');
      return false;
    }

    const { data: sessionData } = await client.auth.getSession();
    const user = sessionData?.session?.user;
    if (!user) {
      window.location.href = 'signin.html';
      return false;
    }

    setAdminSignedInAs(`Signed in as ${user.email || 'admin user'}`);

    const { data, error } = await client
      .from('admin_profiles')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error || !data) {
      localStorage.removeItem('mvpluxAdminSignedIn');
      setCommerceStatus(`You are signed in as ${user.email || 'this account'}, but it is not admin yet. In Supabase, add this user ID to admin_profiles: ${user.id}`);
      return false;
    }

    localStorage.removeItem('mvpluxAdminSignedIn');
    localStorage.setItem('mvpluxCustomerSignedIn', 'true');
    localStorage.setItem('mvpluxSignedInName', user.user_metadata?.screen_name || user.email?.split('@')[0] || 'Admin');
    console.log('[ADMIN] Authorization passed');
    return true;
  } catch (error) {
    logAdminInitializationException('Authorization', error);
    throw error;
  }
}

function renderAdminTestMode() {
  const enabled = Boolean(adminTestModeState.enabled);
  const warning = document.getElementById('adminTestModeWarning');
  const checkbox = document.getElementById('adminTestModeEnabled');
  const customerType = document.getElementById('adminTestCustomerType');
  if (warning) warning.hidden = !enabled;
  if (checkbox) checkbox.checked = enabled;
  if (customerType) {
    customerType.value = adminTestModeState.customerType || 'guest';
    customerType.disabled = !enabled;
  }
  document.body.classList.toggle('admin-test-mode-active', enabled);
}

async function loadAdminTestMode() {
  const client = getAdminClient();
  if (!client) return;
  const { data, error } = await client.rpc('get_admin_test_mode');
  if (error) {
    setCommerceStatus(`Test Mode is unavailable until its database migration is applied. ${error.message || error}`);
    return;
  }
  adminTestModeState = {
    enabled: Boolean(data?.enabled),
    customerType: data?.customer_type === 'member' ? 'member' : 'guest'
  };
  adminTestModeLoaded = true;
  renderAdminTestMode();
}

function setupAdminTestMode() {
  const form = document.getElementById('adminTestModeForm');
  const checkbox = document.getElementById('adminTestModeEnabled');
  checkbox?.addEventListener('change', () => {
    const customerType = document.getElementById('adminTestCustomerType');
    if (customerType) customerType.disabled = !checkbox.checked;
  });
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const client = getAdminClient();
    const button = form.querySelector('button[type="submit"]');
    if (!client || !button) return;
    button.disabled = true;
    button.textContent = 'Saving...';
    const enabled = Boolean(checkbox?.checked);
    const customerType = document.getElementById('adminTestCustomerType')?.value === 'member' ? 'member' : 'guest';
    const { data, error } = await client.rpc('set_admin_test_mode', {
      p_enabled: enabled,
      p_customer_type: customerType
    });
    button.disabled = false;
    button.textContent = 'Save Test Mode';
    if (error) {
      setCommerceStatus(`Could not save Test Mode. ${error.message || error}`);
      await loadAdminTestMode();
      return;
    }
    adminTestModeState = { enabled: Boolean(data?.enabled), customerType: data?.customer_type || customerType };
    renderAdminTestMode();
    setCommerceStatus(enabled
      ? 'TEST MODE enabled. No real payment destinations or customer emails will be used for test records.'
      : 'Test Mode is off. Normal customer behavior is active.');
  });
}

const extraImageItems = [
  { key: 'wanted-basketball-cutout', group: 'Most Wanted', label: 'Sport Legend standee', fallback: 'images/Sport Legends/Basketball/Kobe/KB1nobackground.png' },
  { key: 'wanted-basketball-bg', group: 'Most Wanted', label: 'Basketball Legend background', fallback: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-premium.jpg' },
  { key: 'wanted-movie-cutout', group: 'Most Wanted', label: 'Movie Inspired standee', fallback: 'images/Movie Stars/Movie Characters/Endorskeleton/Endornobackground.png' },
  { key: 'wanted-movie-bg', group: 'Most Wanted', label: 'Movie Inspired background', fallback: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-premium.jpg' },
  { key: 'wanted-music-cutout', group: 'Most Wanted', label: 'Music Artist standee', fallback: 'images/Music Artists/MichaelJackson/MJacksonTriller/MJTR/MJTR.png' },
  { key: 'wanted-music-bg', group: 'Most Wanted', label: 'Music Artist background', fallback: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-premium.jpg' },
  { key: 'wanted-dinosaur-cutout', group: 'Most Wanted', label: 'Dinosaur Movie standee', fallback: 'images/Dinosaurs-Animals/Dinosaur/JPRex.png' },
  { key: 'wanted-dinosaur-bg', group: 'Most Wanted', label: 'Dinosaur Movie background', fallback: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-premium.jpg' },
  { key: 'wanted-custom-cutout', group: 'Most Wanted', label: 'Custom Mashup standee', fallback: 'images/Music Artists/MichaelJackson/MJacksonTriller/MJTR2/MJzombie.png' },
  { key: 'wanted-custom-bg', group: 'Most Wanted', label: 'Custom Mashup background', fallback: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-premium.jpg' },
  { key: 'gallery-hero-cutout', group: 'Gallery', label: 'Golden Hero standee', fallback: 'images/Faith Celebration/Jesus1/J13D.png' },
  { key: 'gallery-hero-bg', group: 'Gallery', label: 'Golden Hero background', fallback: 'images/CardBackgrounds/FanBackgrounds-gallery-poster-heroic.jpg' },
  { key: 'gallery-adventure-cutout', group: 'Gallery', label: 'Dinosaur Movie Night standee', fallback: 'images/Dinosaurs-Animals/Dinosaur/JPRex.png' },
  { key: 'gallery-adventure-bg', group: 'Gallery', label: 'Dinosaur Movie Night background', fallback: 'images/CardBackgrounds/FanBackgrounds-gallery-poster-adventure.jpg' },
  { key: 'gallery-vip-cutout', group: 'Gallery', label: 'VIP Spotlight standee', fallback: 'images/Music Artists/TaylorSwift/TSfinal.png' },
  { key: 'gallery-vip-bg', group: 'Gallery', label: 'VIP Spotlight background', fallback: 'images/CardBackgrounds/FanBackgrounds-gallery-poster-premium.jpg' }
];

function withoutStoredProductPrice(product = {}) {
  const { originalPrice, ...heightBasedProduct } = product;
  return heightBasedProduct;
}

function cleanAdminProductMap(products = {}) {
  return Object.fromEntries(
    Object.entries(products || {}).map(([slug, product]) => [slug, withoutStoredProductPrice(product)])
  );
}

function readAdminProducts() {
  return cleanAdminProductMap(getAdminLiveValue('products', readJsonStorage('mvpluxAdminProducts', {})));
}

function readCustomProducts() {
  if (newAdminArchitectureEnabled()) return [];
  return getAdminLiveValue('customProducts', readJsonStorage('mvpluxAdminCustomProducts', []))
    .map(withoutStoredProductPrice);
}

function normalizeImageChoices(choices = []) {
  const seen = new Set();
  return (Array.isArray(choices) ? choices : []).flatMap((choice) => {
    const image = String(choice?.image || '').trim();
    const stage = String(choice?.stage || '').trim();
    const identity = `${image}\u0000${stage}`;
    if (!image || seen.has(identity)) return [];
    seen.add(identity);
    const role = String(choice?.role || '').trim();
    const title = String(choice?.title || '').trim();
    const description = String(choice?.description || '').trim();
    return [{
      label: String(choice?.label || '').trim() || 'Alternate image',
      image,
      ...(stage ? { stage } : {}),
      ...(role ? { role } : {}),
      ...(title ? { title } : {}),
      ...(description ? { description } : {})
    }];
  });
}

function readArchivedProducts() {
  return [...getAdminLiveValue('savedForLaterProducts', readJsonStorage('mvpluxAdminArchivedProducts', []))];
}

function readDeletedProducts() {
  return [...getAdminLiveValue('deletedProducts', readJsonStorage('mvpluxDeletedProducts', []))];
}

function readPriceSettings() {
  return { ...getAdminLiveValue('priceSettings', readJsonStorage('mvpluxAdminPriceSettings', {})) };
}

function adminDefaultMerchandiseHeight(settings = readPriceSettings()) {
  return window.MVPLUX_PRICING.resolveMerchandiseHeight(settings.defaultMerchandiseHeight, settings);
}

async function writePriceSettings(settings) {
  const values = settings || {};
  if (!await saveAdminSettingsLive({ priceSettings: values })) return null;
  localStorage.setItem('mvpluxAdminPriceSettings', JSON.stringify(values));
  return values;
}

function readExtraImages() {
  return structuredClone(getAdminLiveValue('extraImages', readJsonStorage('mvpluxAdminExtraImages', {})));
}

async function writeExtraImages(images) {
  const values = images || {};
  if (!await saveAdminSettingsLive({ extraImages: values })) return null;
  localStorage.setItem('mvpluxAdminExtraImages', JSON.stringify(values));
  return values;
}

function readCoupons() {
  return getAdminLiveValue('coupons', readJsonStorage('mvpluxAdminCoupons', []));
}

async function writeCoupons(coupons) {
  const values = coupons || [];
  if (!await saveAdminSettingsLive({ coupons: values })) return null;
  localStorage.setItem('mvpluxAdminCoupons', JSON.stringify(values));
  return values;
}

function readJsonStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch (error) {
    return fallback;
  }
}

function buildAdminExport() {
  return {
    exportedAt: new Date().toISOString(),
    note: 'These edits are saved live when Supabase is available.',
    products: readAdminProducts(),
    customProducts: readCustomProducts(),
    savedForLaterProducts: readArchivedProducts(),
    deletedProducts: readDeletedProducts(),
    imageDrafts: readImageDraftEdits(),
    dismissedImageDrafts: readImageDraftPaths('dismissedImageDrafts'),
    configuredImagePaths: readImageDraftPaths('configuredImagePaths'),
    ignoredImagePaths: readImageDraftPaths('ignoredImagePaths'),
    priceSettings: readPriceSettings(),
    extraImages: readExtraImages(),
    coupons: readCoupons(),
    pageEdits: readJsonStorage('mvpluxInlineAdminEdits', {}),
    cardsSavedForLater: getAdminLiveValue('cardsSavedForLater', readJsonStorage('mvpluxInlineHiddenCards', {}))
  };
}

function renderAdminExportPreview(exportData = buildAdminExport()) {
  const preview = document.getElementById('adminExportPreview');
  const json = JSON.stringify(redactAdminEmbeddedImages(exportData), null, 2);
  if (preview) preview.value = json;
  return json;
}

function normalizedCategoryOrder(order = {}) {
  return Object.fromEntries(
    Object.entries(order || {})
      .filter(([, value]) => Number.isFinite(Number(value)))
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, value]) => [key, Number(value)])
  );
}

function publishImageReference(value) {
  const reference = String(value || '');
  if (!reference.startsWith('data:image/')) {
    const resolveImagePath = window.MVPLUX_RESOLVE_REPOSITORY_IMAGE_PATH || ((path) => path);
    return resolveImagePath(reference);
  }
  let hash = 2166136261;
  for (let index = 0; index < reference.length; index += 1) {
    hash ^= reference.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  const mime = reference.slice(5, reference.indexOf(';') > 5 ? reference.indexOf(';') : 32);
  return `admin-upload:${mime}:${reference.length}:${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function publishableNumber(value, fallback, min, max) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
}

function publishablePageVisualStates(baseline = {}) {
  const pages = structuredClone(baseline || {});
  Object.entries(adminPageLiveEdits || {}).forEach(([pageKey, edits]) => {
    const visualStates = { ...(pages[pageKey] || {}) };
    Object.entries(edits || {}).forEach(([elementKey, edit]) => {
      if (!edit || typeof edit !== 'object' || edit.type) return;
      if (edit.approvalStatus === 'draft') return;
      if (newAdminArchitectureEnabled() && /^product-.+-(?:title-link|title-heading|description|product-cutout|product-stage-bg|original-choice|original-size-label)$/i.test(elementKey)) return;
      const hasGeometry = ['x', 'y', 'scale', 'rotate'].some((field) => Number.isFinite(Number(edit[field])));
      if (!hasGeometry) return;
      visualStates[elementKey] = {
        x: publishableNumber(edit.x, 0, -140, 140),
        y: publishableNumber(edit.y, 0, -140, 140),
        scale: publishableNumber(edit.scale, 1, 0.45, 2.1),
        rotate: publishableNumber(edit.rotate, 0, -28, 28)
      };
    });
    if (Object.keys(visualStates).length) pages[pageKey] = visualStates;
  });
  return pages;
}

function publishableProduct(product = {}, archived = false) {
  return {
    slug: product.slug,
    ...(product.custom === true ? { custom: true } : {}),
    title: String(product.title || product.slug || 'Untitled product'),
    description: String(product.description || ''),
    funFact: String(product.funFact || ''),
    cutoutImage: publishImageReference(product.cutoutImage),
    backgroundImage: publishImageReference(product.backgroundImage),
    imageChoices: normalizeImageChoices(product.imageChoices).map((choice) => ({
      label: choice.label,
      image: publishImageReference(choice.image),
      ...(choice.stage ? { stage: publishImageReference(choice.stage) } : {}),
      ...(choice.role ? { role: choice.role } : {}),
      ...(choice.title ? { title: choice.title } : {}),
      ...(choice.description ? { description: choice.description } : {})
    })),
    originalHeight: String(product.originalHeight || ''),
    ...(Number.isFinite(Number(product.priceOverride)) && product.priceOverride !== '' && product.priceOverride !== null
      ? { priceOverride: Number(product.priceOverride) }
      : {}),
    cutoutHeight: String(product.cutoutHeight || ''),
    cutoutLeft: String(product.cutoutLeft || ''),
    cutoutBottom: String(product.cutoutBottom || ''),
    logoWidth: String(product.logoWidth || ''),
    logoTop: String(product.logoTop || ''),
    logoVisible: product.logoVisible !== false,
    stageBackgroundPosition: String(product.stageBackgroundPosition || ''),
    categories: [...new Set(product.categories || [])].sort(),
    visible: !archived && product.visible !== false,
    categoryOrder: normalizedCategoryOrder(product.categoryOrder),
    ...(Number.isFinite(Number(product.productOrder)) ? { productOrder: Number(product.productOrder) } : {}),
    displayOverrides: structuredClone(product.displayOverrides || {})
  };
}

function publishableCategory(category = {}) {
  return {
    key: String(category.key || ''),
    ...(category.parentKey ? { parentKey: String(category.parentKey) } : {}),
    title: String(category.title || category.key || 'Untitled category'),
    description: String(category.description || ''),
    funFact: String(category.funFact || ''),
    page: String(category.page || ''),
    visible: category.visible !== false,
    homepageVisible: category.homepageVisible !== false,
    order: Number(category.order || 0),
    card: {
      title: category.card?.titleOverride === true ? String(category.card.title || '') : '',
      description: category.card?.descriptionOverride === true ? String(category.card.description || '') : '',
      image: publishImageReference(category.card?.image || ''),
      imageVisible: category.card?.imageVisible !== false,
      backgroundImage: publishImageReference(category.card?.backgroundImage || ''),
      representativeProductSlug: String(category.card?.representativeProductSlug || '')
    },
    displaySettings: structuredClone(category.displaySettings || { backgroundPosition: 'center center' })
  };
}

function semanticComparisonContext() {
  return {
    globalDisplaySettings: adminLiveSettings?.globalDisplaySettings || adminPublishedBaseline?.globalDisplaySettings || {},
    categorySettings: Object.fromEntries(
      Object.entries(readAdminCategories()).map(([key, category]) => [key, category?.displaySettings || {}])
    )
  };
}

function semanticProductEqual(left, right) {
  if (!left || !right) return left === right;
  return adminStateUtils?.semanticProductEqual
    ? adminStateUtils.semanticProductEqual(left, right, semanticComparisonContext())
    : JSON.stringify(left) === JSON.stringify(right);
}

function semanticValuesEqual(left, right) {
  return adminStateUtils?.semanticValuesEqual
    ? adminStateUtils.semanticValuesEqual(left, right)
    : JSON.stringify(left) === JSON.stringify(right);
}

function semanticCategoryEqual(left, right) {
  if (!left || !right) return left === right;
  return adminStateUtils?.semanticCategoryEqual
    ? adminStateUtils.semanticCategoryEqual(left, right)
    : semanticValuesEqual(left, right);
}

function publishablePageContent(baseline = {}) {
  const pageContent = structuredClone(baseline || {});
  Object.entries(adminPageLiveEdits || {}).forEach(([pageKey, edits]) => {
    const entries = { ...(pageContent[pageKey] || {}) };
    Object.entries(edits || {}).forEach(([elementKey, edit]) => {
      if (!edit || typeof edit !== 'object' || edit.type) return;
      if (edit.approvalStatus === 'draft') return;
      if (newAdminArchitectureEnabled() && /^product-.+-(?:title-link|title-heading|description|product-cutout|product-stage-bg|original-choice|original-size-label)$/i.test(elementKey)) return;
      const content = {};
      if (typeof edit.text === 'string') content.text = edit.text;
      if (typeof edit.src === 'string' && validatePublishImagePath(edit.src)) content.src = edit.src;
      if (edit.visible === false) content.visible = false;
      if (Object.keys(content).length) entries[elementKey] = content;
    });
    if (Object.keys(entries).length) pageContent[pageKey] = entries;
  });
  return pageContent;
}

function publishableSnapshotProduct(baseProduct, value, archived) {
  const published = publishableProduct(value, archived);
  if (published.cutoutImage.startsWith('admin-upload:')) {
    published.cutoutImage = publishImageReference(baseProduct.cutoutImage);
  }
  if (published.backgroundImage.startsWith('admin-upload:')) {
    published.backgroundImage = publishImageReference(baseProduct.backgroundImage);
  }
  published.imageChoices = published.imageChoices.filter((choice) => (
    !choice.image.startsWith('admin-upload:') && !String(choice.stage || '').startsWith('admin-upload:')
  ));
  return published;
}

function buildDefaultPublishBaseline() {
  return {
    version: 1,
    schemaVersion: 1,
    priceSettings: window.MVPLUX_PRICING.normalizePriceSettings({}),
    products: Object.fromEntries(adminCharacterProducts.map((product) => [product.slug, publishableProduct(product)])),
    categoryDisplayCards: Object.fromEntries(adminProducts.map((product) => [product.slug, publishableProduct(product)])),
    deletedProducts: [],
    deletedCategories: [],
    homepageCategoryOrder: [],
    ignoredImagePaths: [],
    pageVisualStates: {},
    extraImages: {},
    categories: {},
    categorySettings: {},
    globalDisplaySettings: {},
    pageContent: {}
  };
}

function buildCurrentPublishSnapshot() {
  if (newAdminArchitectureEnabled()) return buildNormalizedPublishSnapshot();
  const saved = readAdminProducts();
  const archived = new Set(readArchivedProducts());
  const deleted = new Set(readDeletedProducts());
  const products = {};
  const categoryDisplayCards = {};

  allAdminProducts().forEach((product) => {
    if (!product?.slug || deleted.has(product.slug)) return;
    const value = { ...product, ...(saved[product.slug] || {}) };
    const target = product.categoryCard ? categoryDisplayCards : products;
    target[product.slug] = publishableSnapshotProduct(product, value, archived.has(product.slug));
  });

  const homepageOrder = adminHomepageLiveEdits?.['homepage-category-card-order'];

  return {
    version: 1,
    priceSettings: window.MVPLUX_PRICING.normalizePriceSettings(readPriceSettings()),
    products,
    categoryDisplayCards,
    deletedProducts: [...deleted].sort(),
    deletedCategories: readDeletedCategories().sort(),
    ignoredImagePaths: [...new Set(readImageDraftPaths('ignoredImagePaths'))].sort(),
    homepageCategoryOrder: homepageOrder?.type === 'homepageCategoryOrder' && Array.isArray(homepageOrder.rows)
      ? homepageOrder.rows.map((row) => [...row])
      : [],
    pageVisualStates: publishablePageVisualStates(),
    extraImages: Object.fromEntries(
      Object.entries(readExtraImages()).filter(([, path]) => validatePublishImagePath(String(path || '')))
    )
  };
}

function buildNormalizedPublishSnapshot() {
  const archived = new Set(readArchivedProducts());
  const deleted = new Set(readDeletedProducts());
  const deletedCategories = new Set(readDeletedCategories());
  const published = adminPublishedBaseline || buildDefaultPublishBaseline();
  const products = { ...(published.products || {}) };
  const privateProducts = readAdminProducts();
  Object.entries(privateProducts).forEach(([slug, product]) => {
    if (deleted.has(slug)) {
      delete products[slug];
      return;
    }
    if (product.approvalStatus === 'draft') return;
    products[slug] = publishableSnapshotProduct(product, product, archived.has(slug));
  });
  deleted.forEach((slug) => delete products[slug]);

  Object.keys(products).forEach((slug) => {
    const product = products[slug];
    const categories = (product.categories || []).filter((key) => !deletedCategories.has(key));
    product.categories = categories;
    product.categoryOrder = Object.fromEntries(Object.entries(product.categoryOrder || {}).filter(([key]) => categories.includes(key)));
  });

  const categories = { ...(published.categories || {}) };
  Object.entries(readAdminCategories()).forEach(([key, category]) => {
    if (category.approvalStatus === 'draft') return;
    categories[key] = publishableCategory({ ...category, key });
  });
  deletedCategories.forEach((key) => delete categories[key]);
  const categoryDisplayCards = { ...(published.categoryDisplayCards || {}) };
  deletedCategories.forEach((key) => {
    delete categoryDisplayCards[categoryCardSlugForKey(key)];
    delete categoryDisplayCards[`${key}-category-card`];
  });
  Object.values(categories).forEach((category) => {
    const slug = Object.entries(ADMIN_CATEGORY_CARD_MAP).find(([, key]) => key === category.key)?.[0]
      || `${category.key}-category-card`;
    if (!category.card?.image) {
      delete categoryDisplayCards[slug];
      return;
    }
    categoryDisplayCards[slug] = publishableProduct({
      slug,
      title: category.title || category.card?.title,
      description: category.description || category.card?.description,
      cutoutImage: category.card?.image || '',
      backgroundImage: category.card?.backgroundImage || '',
      visible: category.visible !== false && category.homepageVisible !== false,
      productOrder: category.order,
      categories: []
    });
  });
  const homepageOrder = adminHomepageLiveEdits?.['homepage-category-card-order'];
  return {
    version: 1,
    schemaVersion: 2,
    products,
    categories,
    deletedCategories: [...deletedCategories].sort(),
    categoryDisplayCards,
    categorySettings: Object.fromEntries(Object.entries(categories).map(([key, category]) => [key, structuredClone(category.displaySettings || {})])),
    globalDisplaySettings: structuredClone(adminLiveSettings?.globalDisplaySettings || {}),
    deletedProducts: [...deleted].sort(),
    ignoredImagePaths: [...new Set(readImageDraftPaths('ignoredImagePaths'))].sort(),
    homepageCategoryOrder: homepageOrder?.type === 'homepageCategoryOrder' && Array.isArray(homepageOrder.rows)
      ? homepageOrder.rows.map((row) => row.filter((value) => !deletedCategories.has(value)
        && !deletedCategories.has(ADMIN_CATEGORY_CARD_MAP[value])
        && ![...deletedCategories].some((key) => value === `${key}-category-card`))) : [],
    pageContent: publishablePageContent(published.pageContent),
    pageVisualStates: publishablePageVisualStates(published.pageVisualStates),
    extraImages: Object.fromEntries(Object.entries(readExtraImages()).filter(([, path]) => validatePublishImagePath(String(path || '')))),
    priceSettings: window.MVPLUX_PRICING.normalizePriceSettings(readPriceSettings())
  };
}

function categoryPublishLabel(key) {
  return (window.MVPLUX_PRODUCT_CATEGORIES || []).find((category) => category.key === key)?.label || key;
}

function productPublishTitle(product, fallbackSlug = '') {
  return product?.title || fallbackSlug.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatPublishedHeight(value) {
  const text = String(value || '').trim();
  if (!text) return 'not set';
  const formatted = window.MVPLUX_PRICING?.formatHeight?.(text);
  return formatted && formatted !== 'Size unavailable' ? formatted : text;
}

function formatEditableHeight(value) {
  return String(value || '').trim() ? formatPublishedHeight(value) : '';
}

function addPublishImageLine(lines, seenImages, prefix, path) {
  if (!path) return;
  lines.push(`${prefix}: ${path}`);
  seenImages.add(path);
}

function summarizeHomepageOrder(beforeRows = [], afterRows = []) {
  if (JSON.stringify(beforeRows) === JSON.stringify(afterRows)) return [];
  if (!beforeRows.length || !afterRows.length) return ['Changed homepage category card order'];

  const beforePositions = new Map();
  beforeRows.forEach((row, rowIndex) => row.forEach((slug, index) => beforePositions.set(slug, `${rowIndex}:${index}`)));
  const titles = new Map(adminProducts.map((product) => [product.slug, product.title]));
  const changes = [];
  afterRows.forEach((row, rowIndex) => row.forEach((slug, index) => {
    if (beforePositions.get(slug) === `${rowIndex}:${index}`) return;
    changes.push(`Moved ${titles.get(slug) || productPublishTitle(null, slug)} to row ${rowIndex + 1}, position ${index + 1}`);
  }));
  return changes.length ? changes : ['Changed homepage category card order'];
}

function generatePublishChanges(before, after) {
  const lines = [];
  const seenImages = new Set();
  if (!semanticValuesEqual(before?.priceSettings || {}, after?.priceSettings || {})) {
    lines.push('Updated published price settings');
  }
  const beforeProducts = { ...(before?.categoryDisplayCards || {}), ...(before?.products || {}) };
  const afterProducts = { ...(after?.categoryDisplayCards || {}), ...(after?.products || {}) };
  const slugs = [...new Set([...Object.keys(beforeProducts), ...Object.keys(afterProducts)])].sort();

  slugs.forEach((slug) => {
    const previous = beforeProducts[slug];
    const current = afterProducts[slug];
    const title = productPublishTitle(current || previous, slug);

    if (!previous && current) {
      lines.push(`Created product/card: ${title}`);
      addPublishImageLine(lines, seenImages, `Added cutout image for ${title}`, current.cutoutImage);
      addPublishImageLine(lines, seenImages, `Added background image for ${title}`, current.backgroundImage);
      normalizeImageChoices(current.imageChoices).forEach((choice) => {
        addPublishImageLine(lines, seenImages, `Added image choice ${choice.label} for ${title}`, choice.image);
      });
      if (current.categories.length) {
        lines.push(`Assigned ${title} to ${current.categories.map(categoryPublishLabel).join(' and ')}`);
      }
      if (!current.visible) lines.push(`Created ${title} as hidden`);
      return;
    }

    if (previous && !current) {
      lines.push(`Deleted product/card: ${title}`);
      return;
    }

    if (previous.title !== current.title) lines.push(`Changed title from ${previous.title} to ${current.title}`);
    if (previous.description !== current.description) lines.push(`Changed description for ${title}`);
    if (previous.originalHeight !== current.originalHeight) {
      lines.push(`Changed ${title} original height from ${formatPublishedHeight(previous.originalHeight)} to ${formatPublishedHeight(current.originalHeight)}`);
    }
    if (previous.cutoutImage !== current.cutoutImage) {
      lines.push(`Changed cutout image for ${title} from ${previous.cutoutImage || 'not set'} to ${current.cutoutImage || 'not set'}`);
      if (current.cutoutImage) seenImages.add(current.cutoutImage);
    }
    if (previous.backgroundImage !== current.backgroundImage) {
      lines.push(`Changed background image for ${title} from ${previous.backgroundImage || 'not set'} to ${current.backgroundImage || 'not set'}`);
      if (current.backgroundImage) seenImages.add(current.backgroundImage);
    }
    const placementFields = [
      ['cutoutHeight', 'standee size'],
      ['cutoutLeft', 'horizontal position'],
      ['cutoutBottom', 'vertical position'],
      ['logoWidth', 'logo size'],
      ['logoTop', 'logo position'],
      ['stageBackgroundPosition', 'background position']
    ];
    placementFields.forEach(([field, label]) => {
      if (String(previous[field] || '') !== String(current[field] || '')) {
        lines.push(`Changed ${label} for ${title}`);
      }
    });
    const previousChoices = new Map(normalizeImageChoices(previous.imageChoices).map((choice) => [choice.image, choice]));
    const currentChoices = new Map(normalizeImageChoices(current.imageChoices).map((choice) => [choice.image, choice]));
    currentChoices.forEach((choice, image) => {
      const oldChoice = previousChoices.get(image);
      if (!oldChoice) lines.push(`Added image choice ${choice.label} to ${title}: ${image}`);
      else if (oldChoice.label !== choice.label) lines.push(`Changed image choice label for ${title} from ${oldChoice.label} to ${choice.label}`);
      seenImages.add(image);
    });
    previousChoices.forEach((choice, image) => {
      if (!currentChoices.has(image)) lines.push(`Removed image choice ${choice.label} from ${title}: ${image}`);
    });
    if (previous.visible !== current.visible) lines.push(`${current.visible ? 'Showed' : 'Hid'} ${title}`);

    const previousCategories = new Set(previous.categories || []);
    const currentCategories = new Set(current.categories || []);
    const addedCategories = [...currentCategories].filter((category) => !previousCategories.has(category));
    const removedCategories = [...previousCategories].filter((category) => !currentCategories.has(category));
    if (addedCategories.length) lines.push(`Assigned ${title} to ${addedCategories.map(categoryPublishLabel).join(' and ')}`);
    if (removedCategories.length) lines.push(`Removed ${title} from ${removedCategories.map(categoryPublishLabel).join(' and ')}`);

    const orderedCategories = new Set([
      ...Object.keys(previous.categoryOrder || {}),
      ...Object.keys(current.categoryOrder || {})
    ]);
    orderedCategories.forEach((category) => {
      const oldOrder = previous.categoryOrder?.[category];
      const newOrder = current.categoryOrder?.[category];
      if (oldOrder === newOrder || !currentCategories.has(category)) return;
      lines.push(`Moved ${title} in ${categoryPublishLabel(category)} to position ${Number(newOrder) + 1}`);
    });
  });

  lines.push(...summarizeHomepageOrder(before?.homepageCategoryOrder, after?.homepageCategoryOrder));
  const beforeIgnored = new Set(before?.ignoredImagePaths || []);
  const afterIgnored = new Set(after?.ignoredImagePaths || []);
  afterIgnored.forEach((path) => {
    if (!beforeIgnored.has(path)) lines.push(`Ignored non-product image: ${path}`);
  });
  const beforeExtraImages = before?.extraImages || {};
  const afterExtraImages = after?.extraImages || {};
  [...new Set([...Object.keys(beforeExtraImages), ...Object.keys(afterExtraImages)])].sort().forEach((key) => {
    if (beforeExtraImages[key] === afterExtraImages[key]) return;
    lines.push(`Changed website image ${key} from ${beforeExtraImages[key] || 'not set'} to ${afterExtraImages[key] || 'not set'}`);
  });
  const beforeVisualStates = before?.pageVisualStates || {};
  const afterVisualStates = after?.pageVisualStates || {};
  [...new Set([...Object.keys(beforeVisualStates), ...Object.keys(afterVisualStates)])].sort().forEach((pageKey) => {
    if (!semanticValuesEqual(beforeVisualStates[pageKey] || {}, afterVisualStates[pageKey] || {})) {
      lines.push(`Updated saved image positioning on ${pageKey}`);
    }
  });
  const beforeCategories = before?.categories || {};
  const afterCategories = after?.categories || {};
  [...new Set([...Object.keys(beforeCategories), ...Object.keys(afterCategories)])].sort().forEach((key) => {
    if (!semanticCategoryEqual(beforeCategories[key] || null, afterCategories[key] || null)) {
      const action = beforeCategories[key] && !afterCategories[key] ? 'Deleted'
        : beforeCategories[key] ? 'Updated' : 'Created';
      lines.push(`${action} category: ${afterCategories[key]?.title || beforeCategories[key]?.title || key}`);
    }
  });
  const beforeDeletedCategories = new Set(before?.deletedCategories || []);
  (after?.deletedCategories || []).forEach((key) => {
    if (!beforeDeletedCategories.has(key)) lines.push(`Deleted category and removed its product assignments: ${key}`);
  });
  if (!semanticValuesEqual(before?.globalDisplaySettings || {}, after?.globalDisplaySettings || {})) {
    lines.push('Updated global display settings');
  }
  const beforePageContent = before?.pageContent || {};
  const afterPageContent = after?.pageContent || {};
  [...new Set([...Object.keys(beforePageContent), ...Object.keys(afterPageContent)])].sort().forEach((pageKey) => {
    if (!semanticValuesEqual(beforePageContent[pageKey] || {}, afterPageContent[pageKey] || {})) {
      lines.push(`Updated page content on ${pageKey}`);
    }
  });
  return [...new Set(lines)];
}

function defaultPublishTitle(changes) {
  if (changes.length && changes.every((line) => /image/i.test(line))) return 'Update product images';
  return 'Update product cards and categories';
}

let currentPublishReview = null;
let adminPublishedBaseline = null;
let adminLastSuccessfulSnapshot = null;
let imageImportPublishSelection = null;
let selectedPublishChangeIds = new Set();
let selectedPublishMode = false;
let publishAllSavedChangesPromise = null;

function buildSelectedImageImportSnapshot(paths) {
  const baseline = structuredClone(adminPublishedBaseline || buildDefaultPublishBaseline());
  const current = buildCurrentPublishSnapshot();
  const drafts = readImageDraftEdits();
  (paths || []).forEach((path) => {
    const draft = normalizeImageImportDraft(drafts[path] || {});
    if (draft.resultSlug && current.products[draft.resultSlug]) {
      baseline.products[draft.resultSlug] = current.products[draft.resultSlug];
    }
  });
  return baseline;
}

function normalizePublishedBaseline(snapshot) {
  const baseline = buildDefaultPublishBaseline();
  if (!snapshot || snapshot.version !== 1 || !snapshot.products || typeof snapshot.products !== 'object') return baseline;
  Object.entries(snapshot.products).forEach(([slug, product]) => {
    if (!product || typeof product !== 'object' || Array.isArray(product)) return;
    baseline.products[slug] = { ...(baseline.products[slug] || {}), ...product, slug };
  });
  Object.entries(snapshot.categoryDisplayCards || {}).forEach(([slug, product]) => {
    if (!product || typeof product !== 'object' || Array.isArray(product)) return;
    baseline.categoryDisplayCards[slug] = { ...(baseline.categoryDisplayCards[slug] || {}), ...product, slug };
  });
  (Array.isArray(snapshot.deletedProducts) ? snapshot.deletedProducts : []).forEach((slug) => {
    delete baseline.products[slug];
  });
  baseline.deletedProducts = Array.isArray(snapshot.deletedProducts) ? [...snapshot.deletedProducts] : [];
  baseline.deletedCategories = Array.isArray(snapshot.deletedCategories) ? [...snapshot.deletedCategories] : [];
  baseline.homepageCategoryOrder = Array.isArray(snapshot.homepageCategoryOrder)
    ? snapshot.homepageCategoryOrder.map((row) => Array.isArray(row) ? [...row] : [])
    : [];
  baseline.ignoredImagePaths = Array.isArray(snapshot.ignoredImagePaths) ? [...snapshot.ignoredImagePaths] : [];
  baseline.extraImages = snapshot.extraImages && typeof snapshot.extraImages === 'object' && !Array.isArray(snapshot.extraImages)
    ? { ...snapshot.extraImages }
    : {};
  baseline.pageVisualStates = snapshot.pageVisualStates && typeof snapshot.pageVisualStates === 'object'
    ? structuredClone(snapshot.pageVisualStates)
    : {};
  baseline.schemaVersion = Number(snapshot.schemaVersion) || 1;
  baseline.categories = snapshot.categories && typeof snapshot.categories === 'object' && !Array.isArray(snapshot.categories)
    ? structuredClone(snapshot.categories) : {};
  baseline.categorySettings = snapshot.categorySettings && typeof snapshot.categorySettings === 'object' && !Array.isArray(snapshot.categorySettings)
    ? structuredClone(snapshot.categorySettings) : {};
  baseline.globalDisplaySettings = snapshot.globalDisplaySettings && typeof snapshot.globalDisplaySettings === 'object' && !Array.isArray(snapshot.globalDisplaySettings)
    ? structuredClone(snapshot.globalDisplaySettings) : {};
  baseline.pageContent = snapshot.pageContent && typeof snapshot.pageContent === 'object' && !Array.isArray(snapshot.pageContent)
    ? structuredClone(snapshot.pageContent) : {};
  baseline.priceSettings = window.MVPLUX_PRICING.normalizePriceSettings(snapshot.priceSettings || {});
  return baseline;
}

const ADMIN_PUBLIC_LIVE_FAILURE_BACKOFF_MS = 15 * 1000;
let adminPublicLiveRequest = null;
let adminPublicLiveRetryAt = 0;

async function loadPublicLivePublishBaseline({ timeoutMs = 3500, force = false } = {}) {
  if (adminPublicLiveRequest) return adminPublicLiveRequest;
  if (!force && adminPublicLiveRetryAt > Date.now()) {
    throw new Error('Supabase public content is temporarily backed off after a failed request.');
  }
  const client = getAdminClient();
  if (!client?.rpc) throw new Error('Supabase public content is unavailable.');
  adminPublicLiveRequest = (async () => {
    const controller = new AbortController();
    let timeoutId = 0;
    const timeout = new Promise((_, reject) => {
      timeoutId = window.setTimeout(() => {
        controller.abort();
        reject(new Error('Supabase public content timed out.'));
      }, timeoutMs);
    });
    try {
      const rpcRequest = client.rpc('get_public_site_snapshot');
      const abortableRequest = typeof rpcRequest?.abortSignal === 'function'
        ? rpcRequest.abortSignal(controller.signal)
        : rpcRequest;
      const { data, error } = await Promise.race([abortableRequest, timeout]);
      if (error) throw error;
      if (!data?.snapshot || data.snapshot.version !== 1 || !data.snapshot.products || !data.snapshot.categoryDisplayCards) {
        throw new Error('Supabase returned no activated valid public snapshot.');
      }
      adminPublicLiveRetryAt = 0;
      return data;
    } catch (error) {
      adminPublicLiveRetryAt = Date.now() + ADMIN_PUBLIC_LIVE_FAILURE_BACKOFF_MS;
      throw error;
    } finally {
      window.clearTimeout(timeoutId);
    }
  })();
  try {
    return await adminPublicLiveRequest;
  } finally {
    adminPublicLiveRequest = null;
  }
}

async function loadStaticPublishedSnapshot() {
  const response = await fetch('published-admin-settings.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('The deployed static website snapshot is unavailable.');
  const document = await response.json();
  if (!document?.snapshot || document.snapshot.version !== 1 || !document.snapshot.products || !document.snapshot.categoryDisplayCards) {
    throw new Error('The deployed static website snapshot is invalid.');
  }
  return document.snapshot;
}

async function activateFastLiveContent() {
  const button = document.getElementById('activateFastLiveContent');
  const status = document.getElementById('fastLiveActivationStatus');
  const report = (message, state = '') => {
    if (status) {
      status.textContent = message;
      status.dataset.state = state;
    }
    setStatus(message);
  };
  if (!button || button.disabled) return false;
  if (!window.confirm('Activate Fast Live only after verifying the saved Supabase snapshot matches the current website? No content will be changed.')) return false;

  button.disabled = true;
  report('VERIFYING CURRENT WEBSITE SNAPSHOT…', 'saving-live');
  try {
    const staticSnapshot = await loadStaticPublishedSnapshot();
    const verification = await callAdminPublisher({ action: 'verify-live-baseline', snapshot: staticSnapshot });
    if (!verification.matches) {
      const keys = Array.isArray(verification.differingTopLevelKeys) && verification.differingTopLevelKeys.length
        ? ` Differences: ${verification.differingTopLevelKeys.join(', ')}.`
        : '';
      throw new Error(`Activation stopped because Supabase does not exactly match the current website.${keys}`);
    }

    report('ACTIVATING FAST LIVE…', 'saving-live');
    const result = await callAdminPublisher({ action: 'activate-live-content', snapshot: staticSnapshot });
    const publicState = await loadPublicLivePublishBaseline({ force: true });
    if (!semanticValuesEqual(normalizePublishedBaseline(publicState.snapshot), normalizePublishedBaseline(staticSnapshot))) {
      throw new Error('Activation completed but the customer read-back did not match the current website.');
    }

    adminLiveRevision = Number(result.siteRevision) || adminLiveRevision + 1;
    updateAdminLiveSettings({
      lastPublishedSnapshot: structuredClone(staticSnapshot),
      liveContentEnabled: true,
      liveContentRevision: Number(publicState.liveRevision) || Number(result.liveRevision) || 0,
      livePublishedAt: String(publicState.publishedAt || result.publishedAt || '')
    });
    adminPublishedSettingsDocument = structuredClone(publicState);
    adminPublishedBaseline = normalizePublishedBaseline(publicState.snapshot);
    adminLastSuccessfulSnapshot = structuredClone(publicState.snapshot);
    adminPublishedFileState = {
      reachable: true,
      publishedAt: String(publicState.publishedAt || ''),
      commitHash: '',
      source: 'supabase-live'
    };
    button.textContent = 'Fast Live Activated';
    report('FAST LIVE ACTIVATED — public customer content matches the current website.', 'published');
    return true;
  } catch (error) {
    button.disabled = false;
    report(`ACTIVATION FAILED — WEBSITE NOT CHANGED. ${error?.message || error}`, 'failed');
    return false;
  }
}

async function loadPublishedPublishBaseline() {
  try {
    let value;
    let source = 'supabase-live';
    try {
      value = await loadPublicLivePublishBaseline();
    } catch (_liveError) {
      const response = await fetch('published-admin-settings.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('Published settings file is unavailable.');
      value = await response.json();
      source = 'static-fallback';
    }
    adminPublishedSettingsDocument = structuredClone(value);
    adminPublishedBaseline = normalizePublishedBaseline(value?.snapshot);
    adminLastSuccessfulSnapshot = value?.publishedAt ? value?.snapshot || null : null;
    adminPublishedFileState = {
      reachable: true,
      publishedAt: value?.publishedAt || null,
      commitHash: String(value?.commitHash || ''),
      source
    };
  } catch (error) {
    adminPublishedSettingsDocument = null;
    adminPublishedBaseline = buildDefaultPublishBaseline();
    adminLastSuccessfulSnapshot = null;
    adminPublishedFileState = { reachable: false, publishedAt: null, commitHash: '', source: '' };
  }
  if (['loading', 'loaded'].includes(adminAreaLoadState.get('advanced')?.status)) renderAdminDiagnostics();
  return adminPublishedBaseline;
}

function missingProductMainCollectionAssignments(product, categories = readAdminCategories()) {
  const assigned = new Set(product?.categories || []);
  return [...assigned].flatMap((key) => {
    const child = categories?.[key];
    if (!child?.parentKey || assigned.has(child.parentKey)) return [];
    return [{
      childKey: key,
      childTitle: child.title || key,
      parentKey: child.parentKey,
      parentTitle: categories?.[child.parentKey]?.title || child.parentKey
    }];
  });
}

function productCategoriesWithRequiredMainCollections(categoryKeys, categories = readAdminCategories()) {
  const normalized = new Set((categoryKeys || []).filter(Boolean));
  let changed = true;
  while (changed) {
    changed = false;
    [...normalized].forEach((key) => {
      const parentKey = categories?.[key]?.parentKey;
      if (parentKey && !normalized.has(parentKey)) {
        normalized.add(parentKey);
        changed = true;
      }
    });
  }
  return [...normalized];
}

function productLifecycleState(product, saved, archived) {
  const privateRecord = saved[product.slug] || {};
  const current = publishableProduct({ ...product, ...privateRecord }, archived.has(product.slug));
  const publishedSnapshot = adminPublishedBaseline || adminLastSuccessfulSnapshot;
  const published = publishedSnapshot?.products?.[product.slug];
  if (!published) return { key: 'draft', label: 'DRAFT SAVED — PRIVATE' };
  if (semanticProductEqual(current, published)) {
    if (published.visible === false) return { key: 'live-warning', label: 'LIVE · HIDDEN FROM CUSTOMER SECTIONS' };
    const missingParents = missingProductMainCollectionAssignments(published);
    if (missingParents.length) {
      const placements = missingParents.map((item) => `To appear in ${item.childTitle}, add ${item.parentTitle}`).join(' · ');
      return { key: 'live-warning', label: `LIVE, BUT NOT SHOWN IN ALL ASSIGNED SECTIONS · ${placements}` };
    }
    return { key: 'published', label: 'LIVE' };
  }
  return { key: 'unpublished', label: 'PUBLISHED VERSION EXISTS · DRAFT HAS UNPUBLISHED CHANGES' };
}

function getProductLifecycleCounts() {
  const saved = readAdminProducts();
  const archived = new Set(readArchivedProducts());
  const deleted = new Set(readDeletedProducts());
  const products = allAdminProducts().filter((product) => !product.categoryCard && !archived.has(product.slug) && !deleted.has(product.slug));
  const states = products.map((product) => productLifecycleState(product, saved, archived));
  return {
    approved: products.length,
    waiting: states.filter((state) => ['draft', 'unpublished'].includes(state.key)).length,
    published: states.filter((state) => state.key === 'published').length
  };
}

function renderAdminDiagnostics() {
  const container = document.getElementById('adminPublishDiagnostics');
  if (!container) return;
  const counts = getProductLifecycleCounts();
  const history = getAdminLiveValue('publishHistory', []);
  const lastPublish = history.length ? history[history.length - 1] : null;
  const saveStatus = adminSavePending
    ? `Saving (${adminSavePending} queued)`
    : adminLastSaveSucceeded === true ? 'Saved privately' : adminLastSaveSucceeded === false ? 'Save failed' : 'Private changes loaded';
  container.innerHTML = `
    <dl>
      <div><dt>Private save status</dt><dd>${escapeAdminHtml(saveStatus)}</dd></div>
      <div><dt>Approved changes</dt><dd>${counts.approved}</dd></div>
      <div><dt>Waiting to publish</dt><dd>${counts.waiting}</dd></div>
      <div><dt>Already published</dt><dd>${counts.published}</dd></div>
      <div><dt>Last successful publish</dt><dd>${escapeAdminHtml(lastPublish?.date || adminPublishedFileState.publishedAt || 'Never')}</dd></div>
      <div><dt>Published version ID</dt><dd>${escapeAdminHtml(lastPublish?.commitHash || adminPublishedFileState.commitHash || 'None')}</dd></div>
      <div><dt>Latest save error</dt><dd>${escapeAdminHtml(adminLastSaveError || 'None')}</dd></div>
      <div><dt>Latest publish error</dt><dd>${escapeAdminHtml(adminLatestPublishError || 'None')}</dd></div>
      <div><dt>Published website data</dt><dd>${adminPublishedFileState.reachable ? `Available · ${adminPublishedFileState.source === 'supabase-live' ? 'Supabase live' : 'static emergency fallback'}` : 'Unavailable'}</dd></div>
    </dl>
  `;
}

function selectedPublishImagePaths() {
  const value = document.getElementById('adminPublishImagePaths')?.value || '';
  return [...new Set(value.split(/\r?\n/).map((path) => path.trim()).filter(Boolean))];
}

function validatePublishImagePath(path) {
  return /^images\/[A-Za-z0-9_./ '\-]+\.(?:png|jpe?g|webp|gif)$/i.test(path)
    && !path.includes('..')
    && !path.includes('\\');
}

function renderPublishSummary() {
  const before = adminPublishedBaseline || buildDefaultPublishBaseline();
  const selectedItems = selectedPublishMode
    ? architectureReviewItems().filter((item) => selectedPublishChangeIds.has(item.id) && item.approved)
    : [];
  const snapshot = selectedPublishMode
    ? buildSelectedArchitectureSnapshot(selectedItems)
    : imageImportPublishSelection
      ? buildSelectedImageImportSnapshot(imageImportPublishSelection)
      : structuredClone(before);
  const selectedImages = [...new Set([
    ...automaticPublishImagePaths(selectedItems, snapshot),
    ...selectedPublishImagePaths()
  ])];
  const invalidImages = selectedImages.filter((path) => !validatePublishImagePath(path));
  const changes = [
    ...generatePublishChanges(before, snapshot),
    ...selectedImages.filter(validatePublishImagePath).map((path) => `Added image file: ${path}`)
  ];
  if (invalidImages.length) changes.push(...invalidImages.map((path) => `Invalid image path (will not publish): ${path}`));
  const summary = changes.map((line) => `- ${line}`).join('\n');
  const titleInput = document.getElementById('adminCommitTitle');
  const summaryInput = document.getElementById('adminCommitSummary');
  const publishButton = document.getElementById('publishAdminChanges');
  if (titleInput && (!currentPublishReview || !titleInput.value.trim())) titleInput.value = defaultPublishTitle(changes);
  if (summaryInput) summaryInput.value = summary || 'No product changes since the previous publish.';
  if (publishButton) publishButton.disabled = changes.length === 0 || invalidImages.length > 0 || (selectedPublishMode && !selectedItems.length);
  currentPublishReview = { snapshot, changes, summary, selectedImages, invalidImages, selectedChangeIds: selectedItems.map((item) => item.id) };
  return currentPublishReview;
}

function escapeAdminHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderPublishHistory() {
  const container = document.getElementById('adminPublishHistory');
  if (!container) return;
  const history = getAdminLiveValue('publishHistory', []);
  if (!history.length) {
    container.innerHTML = '<p class="admin-note">No GitHub publishes have been recorded yet.</p>';
    return;
  }
  container.innerHTML = [...history].reverse().map((entry) => {
    const hash = /^[a-f0-9]{7,40}$/i.test(entry.commitHash || '') ? entry.commitHash : '';
    const commit = hash
      ? `<a href="https://github.com/coolap69/mvpluxcreations/commit/${hash}" target="_blank" rel="noopener">${hash.slice(0, 7)}</a>`
      : 'Unavailable';
    return `
      <article class="admin-publish-history-item">
        <h4>${escapeAdminHtml(entry.title || 'Admin publish')}</h4>
        <p>${escapeAdminHtml(entry.date || '')} · Commit ${commit} · Deployment: ${escapeAdminHtml(entry.deploymentResult || 'queued')}</p>
        <pre>${escapeAdminHtml(entry.changeSummary || '')}</pre>
      </article>
    `;
  }).join('');
}

async function callAdminPublisher(payload) {
  const client = getAdminClient();
  const projectUrl = window.MVPLUX_SUPABASE?.url;
  if (!client?.auth || !projectUrl) throw new Error('Supabase is unavailable.');
  const request = async (token) => {
    const controller = new AbortController();
    const timeoutMs = payload?.action === 'save-live' ? 45000 : 0;
    let timeoutId = 0;
    const timeoutError = () => {
      const error = new Error('Save Live timed out after 45 seconds before Supabase confirmed the result. Checking the customer website before reporting failure.');
      error.code = 'ADMIN_SAVE_LIVE_TIMEOUT';
      return error;
    };
    const operation = (async () => {
      try {
        const response = await fetch(`${projectUrl}/functions/v1/publish-admin-changes`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            apikey: window.MVPLUX_SUPABASE?.publishableKey || ''
          },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        const result = await response.json().catch(() => ({}));
        if (controller.signal.aborted) throw timeoutError();
        return { response, result };
      } catch (error) {
        if (error?.code === 'ADMIN_SAVE_LIVE_TIMEOUT' || controller.signal.aborted) throw timeoutError();
        throw error;
      }
    })();
    operation.catch(() => {});
    if (!timeoutMs) return operation;
    try {
      return await Promise.race([
        operation,
        new Promise((_, reject) => {
          timeoutId = setTimeout(() => {
            controller.abort();
            reject(timeoutError());
          }, timeoutMs);
        })
      ]);
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  };
  const { data } = await client.auth.getSession();
  let token = data?.session?.access_token;
  if (!token) throw new Error('Your Admin session expired. Sign in again before saving.');
  let { response, result } = await request(token);
  if (response.status === 401 && result?.code === 'INVALID_ADMIN_SESSION' && typeof client.auth.refreshSession === 'function') {
    const refreshed = await client.auth.refreshSession();
    token = refreshed?.data?.session?.access_token;
    if (token) ({ response, result } = await request(token));
  }
  if (!response.ok) {
    const stage = result.stage ? ` at ${result.stage}` : '';
    const detail = response.status === 401 && result?.code === 'INVALID_ADMIN_SESSION'
      ? 'Your Admin session expired. Sign out, sign in again, and retry. Your website was not changed.'
      : result.error || result.message || result.code || 'Unknown publisher error.';
    const error = new Error(`Publish failed${stage} (HTTP ${response.status}): ${detail}`);
    error.httpStatus = response.status;
    error.code = result.code || '';
    error.responseBody = result;
    throw error;
  }
  return { ...result, httpStatus: response.status };
}

async function undeployedLiveSnapshotImages(snapshot) {
  const previous = publishSnapshotImagePaths(adminPublishedBaseline || buildDefaultPublishBaseline());
  const changedPaths = [...publishSnapshotImagePaths(snapshot)].filter((path) => !previous.has(path));
  if (!changedPaths.length) return [];
  if (!imageInventoryLoaded) await loadImageDraftInventory({ renderInbox: false });
  return changedPaths.filter((path) => localOnlyImagePaths.has(path) || !repositoryImagePaths.has(path));
}

const ADMIN_SAVE_LIVE_CONTROL_SELECTOR = [
  '#saveAllLiveDashboard',
  '#saveAllLiveCollections',
  '#saveAllLiveSubcollections',
  '#saveAllLiveAdminChanges',
  '#saveAdminPaymentMethodsLive',
  '[data-publish-product]',
  '[data-publish-new-product]',
  '[data-publish-new-category]',
  '[data-publish-category-key]',
  '[data-publish-category-product]',
  '[data-publish-category-deletion]',
  '[data-save-live-product-showroom]',
  '[data-publish-image-box]'
].join(',');

function reportAdminSaveLiveState(message, state = '', statusTarget = null, onProgress = null) {
  if (statusTarget) {
    statusTarget.textContent = message;
    statusTarget.dataset.state = state;
  }
  setStatus(message);
  onProgress?.(message, state);
}

function setAdminSaveLiveControlsBusy(busy) {
  document.querySelectorAll(ADMIN_SAVE_LIVE_CONTROL_SELECTOR).forEach((button) => {
    if (busy) {
      if (!adminSaveLiveControlStates.has(button)) adminSaveLiveControlStates.set(button, button.disabled);
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      return;
    }
    if (!adminSaveLiveControlStates.has(button)) return;
    button.disabled = adminSaveLiveControlStates.get(button);
    button.removeAttribute('aria-busy');
    adminSaveLiveControlStates.delete(button);
  });
}

function readAdminSaveLiveLease() {
  try {
    const lease = JSON.parse(localStorage.getItem(ADMIN_SAVE_LIVE_LEASE_KEY) || 'null');
    return lease && Number(lease.expiresAt) > Date.now() ? lease : null;
  } catch (_error) {
    return null;
  }
}

function writeAdminSaveLiveLease(expiresAt = Date.now() + ADMIN_SAVE_LIVE_LEASE_MS) {
  try {
    localStorage.setItem(ADMIN_SAVE_LIVE_LEASE_KEY, JSON.stringify({ owner: adminTabId, expiresAt }));
  } catch (_error) {
    // The in-memory gate still protects this Admin tab when browser storage is unavailable.
  }
}

function releaseAdminSaveLiveLease({ preserveUntil = 0 } = {}) {
  try {
    const lease = JSON.parse(localStorage.getItem(ADMIN_SAVE_LIVE_LEASE_KEY) || 'null');
    if (lease?.owner !== adminTabId) return;
    if (preserveUntil > Date.now()) {
      writeAdminSaveLiveLease(preserveUntil);
    } else {
      localStorage.removeItem(ADMIN_SAVE_LIVE_LEASE_KEY);
    }
  } catch (_error) {
    // Nothing else is required when browser storage is unavailable.
  }
}

async function runAdminSaveLiveOperation(operation, { statusTarget = null, onProgress = null } = {}) {
  if (adminSaveLiveOperation) {
    reportAdminSaveLiveState('SAVE ALREADY IN PROGRESS — PLEASE WAIT.', 'saving-live', statusTarget, onProgress);
    return false;
  }
  if (adminSaveLiveRetryAt > Date.now()) {
    const seconds = Math.max(1, Math.ceil((adminSaveLiveRetryAt - Date.now()) / 1000));
    reportAdminSaveLiveState(`SAVE LIVE IS STILL BEING VERIFIED — retry in about ${seconds} seconds.`, 'saving-live', statusTarget, onProgress);
    return false;
  }
  const existingLease = readAdminSaveLiveLease();
  if (existingLease && existingLease.owner !== adminTabId) {
    reportAdminSaveLiveState('SAVE ALREADY IN PROGRESS IN ANOTHER ADMIN TAB — PLEASE WAIT.', 'saving-live', statusTarget, onProgress);
    return false;
  }

  writeAdminSaveLiveLease();
  setAdminSaveLiveControlsBusy(true);
  const heartbeat = window.setInterval(() => writeAdminSaveLiveLease(), 15000);
  const promise = Promise.resolve().then(operation);
  adminSaveLiveOperation = promise;
  try {
    return await promise;
  } finally {
    window.clearInterval(heartbeat);
    adminSaveLiveOperation = null;
    setAdminSaveLiveControlsBusy(false);
    releaseAdminSaveLiveLease({ preserveUntil: adminSaveLiveRetryAt });
  }
}

async function verifyTimedOutAdminLiveSave(snapshot, report) {
  const delays = [0, 2000, 5000, 10000];
  let lastError = null;
  for (let index = 0; index < delays.length; index += 1) {
    if (delays[index]) await new Promise((resolve) => window.setTimeout(resolve, delays[index]));
    report(`SAVE LIVE RESPONSE DELAYED — verification ${index + 1} of ${delays.length}…`, 'saving-live');
    try {
      const verified = await loadPublicLivePublishBaseline({ timeoutMs: 5000, force: true });
      if (semanticValuesEqual(normalizePublishedBaseline(verified.snapshot), normalizePublishedBaseline(snapshot))) {
        return verified;
      }
      lastError = new Error('The customer website has not received the requested snapshot yet.');
    } catch (error) {
      lastError = error;
    }
  }
  const error = new Error(`Supabase did not confirm the timed-out Save Live operation. ${lastError?.message || ''}`.trim());
  error.code = 'ADMIN_SAVE_LIVE_VERIFY_TIMEOUT';
  throw error;
}

async function savePublicLiveSnapshot(snapshot, label, statusTarget = null, { onProgress = null } = {}) {
  const report = (message, state = '') => {
    if (statusTarget) {
      statusTarget.textContent = message;
      statusTarget.dataset.state = state;
    }
    setStatus(message);
    onProgress?.(message, state);
  };
  report('SAVING LIVE…', 'saving-live');
  try {
    const undeployedImages = await undeployedLiveSnapshotImages(snapshot);
    if (undeployedImages.length) {
      report(`SAVE FAILED — WEBSITE NOT CHANGED. New physical image file requires the static asset publisher: ${undeployedImages[0]}`, 'failed');
      return false;
    }
    let result = {};
    let verified = null;
    try {
      result = await callAdminPublisher({
        action: 'save-live',
        title: String(label || 'Admin live content').slice(0, 120),
        snapshot,
        expectedRevision: adminLiveRevision,
        expectedLiveRevision: Number(adminLiveSettings?.liveContentRevision ?? adminPublishedSettingsDocument?.liveRevision) || 0
      });
    } catch (error) {
      if (error?.code !== 'ADMIN_SAVE_LIVE_TIMEOUT') throw error;
      verified = await verifyTimedOutAdminLiveSave(snapshot, report);
      const working = await callAdminPublisher({ action: 'working-state', keys: [] });
      result = { siteRevision: Number(working?.rows?.[0]?.revision) || 0 };
    }
    verified ||= await loadPublicLivePublishBaseline({ force: true });
    if (!semanticValuesEqual(normalizePublishedBaseline(verified.snapshot), normalizePublishedBaseline(snapshot))) {
      throw new Error('Public read-back did not match the saved normalized snapshot.');
    }
    adminLiveRevision = Number(result.siteRevision) || adminLiveRevision + 1;
    updateAdminLiveSettings({
      lastPublishedSnapshot: structuredClone(snapshot),
      liveContentEnabled: true,
      liveContentRevision: Number(verified.liveRevision) || Number(result.liveRevision) || 0,
      livePublishedAt: String(verified.publishedAt || result.publishedAt || new Date().toISOString())
    });
    adminPublishedSettingsDocument = structuredClone(verified);
    adminPublishedBaseline = normalizePublishedBaseline(verified.snapshot);
    adminLastSuccessfulSnapshot = structuredClone(verified.snapshot);
    adminPublishedFileState = {
      reachable: true,
      publishedAt: String(verified.publishedAt || ''),
      commitHash: '',
      source: 'supabase-live'
    };
    currentPublishReview = null;
    refreshVisibleAdminAreaAfterPublish();
    adminSaveLiveRetryAt = 0;
    report('LIVE — customer website content verified.', 'published');
    return true;
  } catch (error) {
    if (error?.code === 'ADMIN_SAVE_LIVE_VERIFY_TIMEOUT') {
      adminSaveLiveRetryAt = Date.now() + ADMIN_SAVE_LIVE_RETRY_COOLDOWN_MS;
    }
    const activationPending = ['UNKNOWN_ACTION', 'LIVE_CONTENT_NOT_ACTIVATED', 'PGRST202'].includes(String(error?.code || ''))
      || /not activated|unknown publisher action|function .* does not exist/i.test(String(error?.message || ''));
    const detail = activationPending
      ? 'Fast live content awaits the separately approved Supabase activation.'
      : String(error?.message || 'The public value could not be persisted.');
    report(`SAVE FAILED — WEBSITE NOT CHANGED. ${detail}`, 'failed');
    return false;
  }
}

async function prepareArchitectureItemsForLive(items, report) {
  const failed = [];
  const pending = items.filter((entry) => !entry.approved);
  const recordItems = pending.filter((item) => ['product', 'category'].includes(item.type));
  if (recordItems.length) {
    report(`Preparing ${recordItems.length} saved Product/Collection change${recordItems.length === 1 ? '' : 's'} in one batch…`, 'saving-live');
    const updatedAt = new Date().toISOString();
    const operations = recordItems.map((item) => ({
      type: 'record',
      collectionKey: item.type === 'product' ? 'products' : 'categories',
      entryKey: item.key,
      baseRecord: item.type === 'product' ? readAdminProducts()[item.key] || {} : readAdminCategories()[item.key] || {},
      patch: { approvalStatus: 'approved', draftStatus: 'ready', updatedAt }
    }));
    const result = await saveAdminCollectionOperations(operations);
    if (!result.ok) failed.push(...recordItems.map((item) => item.title || item.key));
  }
  for (const item of pending.filter((entry) => !['product', 'category'].includes(entry.type))) {
    report(`Preparing ${item.title || item.key} for live save…`, 'saving-live');
    try {
      if (!await setArchitectureReviewStatus(item, 'approved')) failed.push(item.title || item.key);
    } catch (error) {
      failed.push(`${item.title || item.key}: ${error?.message || error}`);
    }
  }
  return failed;
}

async function performSaveLiveChangeIds(changeIds, label = 'Saved Admin change', statusTarget = null, { onProgress = null, workingStateCurrent = false } = {}) {
  const report = (message, state = '') => {
    if (statusTarget) {
      statusTarget.textContent = message;
      statusTarget.dataset.state = state;
    }
    setStatus(message);
    onProgress?.(message, state);
  };
  if (!newAdminArchitectureEnabled()) {
    try {
      await ensureNormalizedAdminArchitectureForLive(report);
    } catch (error) {
      report(`SAVE FAILED — WEBSITE NOT CHANGED. One-step Save Live safety preparation was blocked: ${error?.message || error}`, 'failed');
      return false;
    }
  }
  if (!await waitForAdminSaves() || (!workingStateCurrent && !await loadAdminLiveSettings())) {
    report(`SAVE FAILED — WEBSITE NOT CHANGED. ${adminLastSaveError || 'Private state could not be reloaded.'}`, 'failed');
    return false;
  }
  let selected = architectureReviewItems().filter((item) => changeIds.includes(item.id));
  if (!selected.length) {
    report('LIVE — no newer saved changes for this item.', 'published');
    return true;
  }
  if (selected.some((item) => !item.approved)) {
    const failed = await prepareArchitectureItemsForLive(selected, report);
    if (failed.length) {
      report(`SAVE FAILED — WEBSITE NOT CHANGED. Could not prepare: ${failed.join('; ')}.`, 'failed');
      return false;
    }
    if (!await loadAdminLiveSettings()) {
      report('SAVE FAILED — WEBSITE NOT CHANGED. Prepared state could not be reloaded.', 'failed');
      return false;
    }
    selected = architectureReviewItems().filter((item) => changeIds.includes(item.id));
  }
  if (!selected.length) {
    report('LIVE — no newer saved changes for this item.', 'published');
    return true;
  }
  return savePublicLiveSnapshot(buildSelectedArchitectureSnapshot(selected), label, statusTarget, { onProgress });
}

async function saveLiveChangeIds(changeIds, label = 'Saved Admin change', statusTarget = null, options = {}) {
  return runAdminSaveLiveOperation(
    () => performSaveLiveChangeIds(changeIds, label, statusTarget, options),
    { statusTarget, onProgress: options.onProgress }
  );
}

async function saveAllOpenAdminChanges({ quiet = false } = {}) {
  if (!await saveAllOpenCollectionChanges({ quiet: true })) return false;
  const paymentMethodsForm = document.getElementById('adminPaymentMethodsForm');
  if (paymentMethodsForm?.dataset.editorDirty === 'true' && !await saveAdminPaymentMethods()) {
    if (!quiet) setStatus('Save All stopped at Customer Payment Methods.');
    return false;
  }
  const sharedShowroomForm = document.querySelector('[data-shared-product-showroom-form][data-editor-dirty="true"]');
  if (sharedShowroomForm && !await saveSharedProductShowroomDesign(sharedShowroomForm)) {
    if (!quiet) setStatus('Save All stopped at Shared Product Showroom Design.');
    return false;
  }
  const collectionGridCardForm = document.querySelector('[data-collection-grid-card-form][data-editor-dirty="true"]');
  if (collectionGridCardForm && !await saveCollectionGridCardDesign(collectionGridCardForm)) {
    if (!quiet) setStatus('Save All stopped at Collection Grid Card Design.');
    return false;
  }
  for (const form of document.querySelectorAll('.admin-product-card[data-slug]')) {
    if (!form._adminDirtyFields?.size) continue;
    if (!await saveProductForm(form)) {
      if (!quiet) setStatus(`Save All stopped at Product / Standee ${form.dataset.slug}.`);
      return false;
    }
  }
  for (const form of document.querySelectorAll('.admin-image-draft[data-image-box-dirty="true"]')) {
    if (!await saveImageBoxProductDraft(form)) {
      if (!quiet) setStatus(`Save All stopped at Image Box ${form.dataset.imagePath}.`);
      return false;
    }
  }
  return waitForAdminSaves();
}

async function performSaveAllLiveChanges(label = 'All intended Admin changes', statusTarget = null) {
  const report = (message, state = '') => {
    if (statusTarget) {
      statusTarget.textContent = message;
      statusTarget.dataset.state = state;
    }
    setStatus(message);
  };
  report('Saving every dirty open Admin editor privately…', 'saving-live');
  if (!await saveAllOpenAdminChanges({ quiet: true })) {
    report('SAVE FAILED — WEBSITE NOT CHANGED. An open editor could not be saved.', 'failed');
    return false;
  }
  if (!await loadAdminLiveSettings()) {
    report('SAVE FAILED — WEBSITE NOT CHANGED. Saved Admin state could not be reloaded.', 'failed');
    return false;
  }
  const items = architectureReviewItems();
  if (!items.length) {
    report('LIVE — there are no saved changes waiting to go live.', 'published');
    return true;
  }
  const failed = await prepareArchitectureItemsForLive(items, report);
  if (failed.length) {
    report(`SAVE FAILED — WEBSITE NOT CHANGED. Could not prepare: ${failed.join('; ')}.`, 'failed');
    return false;
  }
  if (!await loadAdminLiveSettings()) {
    report('SAVE FAILED — WEBSITE NOT CHANGED. Prepared Admin state could not be reloaded.', 'failed');
    return false;
  }
  const ready = architectureReviewItems();
  return savePublicLiveSnapshot(
    buildSelectedArchitectureSnapshot(ready),
    `${label} (${ready.length})`,
    statusTarget
  );
}

async function saveAllLiveChanges(label = 'All intended Admin changes', statusTarget = null) {
  return runAdminSaveLiveOperation(
    () => performSaveAllLiveChanges(label, statusTarget),
    { statusTarget }
  );
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(binary);
}

async function loadSelectedPublishImages(paths) {
  const files = [];
  for (const path of paths) {
    if (!validatePublishImagePath(path)) throw new Error(`Invalid image path: ${path}`);
    const response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Could not load selected image: ${path}`);
    const contentType = response.headers.get('content-type') || '';
    if (contentType && !contentType.startsWith('image/')) throw new Error(`Selected path is not an image: ${path}`);
    files.push({ path, content: arrayBufferToBase64(await response.arrayBuffer()) });
  }
  return files;
}

async function publishAdminChanges() {
  return publishAllSavedChanges('All saved Admin changes');
}

function refreshVisibleAdminAreaAfterPublish() {
  const area = document.querySelector('[data-admin-area]:not([hidden])')?.dataset.adminArea || '';
  if (area === 'dashboard') renderAdminDashboard();
  else if (area === 'products') renderAdminProducts();
  else if (area === 'image-inbox') {
    renderImageDrafts();
    renderImageImportPending();
  } else if (area === 'categories') renderCategoryManager();
  else if (area === 'advanced') {
    renderPublishHistory();
    renderAdminDiagnostics();
  }
}

function publishTimingSummary(timing = {}) {
  const parts = [
    ['prepare', timing.preparationMs],
    ['images', timing.imagePreparationMs],
    ['publish request', timing.requestMs],
    ['deployment wait', timing.deploymentWaitMs],
    ['sync', timing.syncMs],
    ['GitHub', timing.edge?.githubPublicationMs],
    ['deployment check', timing.edge?.deploymentLookupMs]
  ].filter(([, value]) => Number.isFinite(value));
  return parts.map(([label, value]) => `${label} ${Math.round(value)}ms`).join(' · ');
}

async function waitForPublishedDeployment(commitHash, {
  onProgress = null,
  timeoutMs = 120000,
  pollIntervalMs = 15000,
  now = () => globalThis.performance?.now?.() ?? Date.now(),
  wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds))
} = {}) {
  if (!/^[0-9a-f]{40}$/i.test(String(commitHash || ''))) {
    return { confirmed: false, failed: true, status: 'invalid-commit', checks: 0, waitMs: 0 };
  }
  const startedAt = now();
  let checks = 0;
  let status = 'queued';
  let lastError = '';
  let publishHistory = [];
  while (now() - startedAt <= timeoutMs) {
    onProgress?.('Waiting for website deployment…', 'publishing');
    try {
      const result = await callAdminPublisher({ action: 'deployment-status', commitHash });
      checks += 1;
      status = String(result?.deploymentResult || 'unknown').toLowerCase();
      publishHistory = Array.isArray(result?.publishHistory) ? result.publishHistory : publishHistory;
      lastError = '';
      if (['success', 'active'].includes(status)) {
        return { confirmed: true, failed: false, timeout: false, status, checks, waitMs: now() - startedAt, publishHistory };
      }
      if (['failure', 'error', 'inactive'].includes(status)) {
        return { confirmed: false, failed: true, timeout: false, status, checks, waitMs: now() - startedAt, publishHistory };
      }
    } catch (error) {
      checks += 1;
      status = 'unknown';
      lastError = error?.message || String(error);
    }
    const elapsed = now() - startedAt;
    if (elapsed >= timeoutMs) break;
    await wait(Math.min(pollIntervalMs, timeoutMs - elapsed));
  }
  return { confirmed: false, failed: false, timeout: true, status, checks, waitMs: now() - startedAt, publishHistory, ...(lastError ? { error: lastError } : {}) };
}

async function publishScopedChangeIds(changeIds, label, statusTarget = null, { onProgress = null } = {}) {
  const now = () => globalThis.performance?.now?.() ?? Date.now();
  const timing = { startedAt: now() };
  const setLocalStatus = (message, state = '') => {
    if (statusTarget) {
      statusTarget.textContent = message;
      statusTarget.dataset.state = state;
    }
    setStatus(message);
    onProgress?.(message, state, { ...timing });
  };
  setLocalStatus('Validating the latest private save…', 'publishing');
  if (!await waitForAdminSaves()) return false;
  const persisted = await loadAdminLiveSettings();
  if (!persisted) {
    setLocalStatus(`Publish stopped: ${adminLastSaveError || 'private state could not be reloaded.'}`, 'failed');
    return false;
  }
  const migration = adminLiveSettings?.adminArchitectureMigrationV2?.productPageOverrides;
  const unresolved = (migration?.conflicts?.length || 0) + (migration?.unsupported?.length || 0);
  if (newAdminArchitectureEnabled() && unresolved) {
    setLocalStatus(`Publish stopped: ${unresolved} conflict${unresolved === 1 ? '' : 's'} require attention in Advanced.`, 'failed');
    return false;
  }
  const selected = architectureReviewItems().filter((item) => changeIds.includes(item.id));
  if (!selected.length) {
    setLocalStatus('Published — there are no meaningful changes to publish.', 'published');
    refreshVisibleAdminAreaAfterPublish();
    return true;
  }
  const snapshot = buildSelectedArchitectureSnapshot(selected);
  const changes = generatePublishChanges(adminPublishedBaseline || buildDefaultPublishBaseline(), snapshot);
  const selectedImages = automaticPublishImagePaths(selected, snapshot);
  const invalidImages = selectedImages.filter((path) => !validatePublishImagePath(path));
  timing.preparationMs = now() - timing.startedAt;
  if (!changes.length || invalidImages.length) {
    setLocalStatus(invalidImages.length ? `Publish stopped: invalid image path ${invalidImages[0]}.` : 'Published — there are no meaningful changes to publish.', invalidImages.length ? 'failed' : 'published');
    return invalidImages.length === 0;
  }
  const summary = changes.map((change) => `- ${change}`).join('\n');
  if (!window.confirm(`Publish “${label}”?\n\nChanges:\n${changes.join('\n')}`)) {
    setLocalStatus('Publish canceled. Your private draft is still saved.', 'draft');
    return false;
  }
  try {
    setLocalStatus('Preparing approved images…', 'publishing');
    const imageStart = now();
    const imageFiles = await loadSelectedPublishImages(selectedImages);
    timing.imagePreparationMs = now() - imageStart;
    setLocalStatus('Publishing to GitHub…', 'publishing');
    const requestStart = now();
    const result = await callAdminPublisher({
      action: 'publish',
      title: `Publish ${String(label || 'Admin change').slice(0, 64)}`,
      body: summary,
      changeSummary: summary,
      snapshot,
      imageFiles
    });
    timing.requestMs = now() - requestStart;
    timing.edge = result.timing || null;
    if (!result.commitHash) throw new Error('GitHub accepted the publish request but did not return a commit hash.');
    setLocalStatus(`GitHub commit created: ${result.commitHash.slice(0, 7)}.`, 'publishing');
    const deployment = await waitForPublishedDeployment(result.commitHash, { onProgress: setLocalStatus });
    timing.deploymentWaitMs = deployment.waitMs;
    setLocalStatus('Synchronizing Admin…', 'publishing');
    const syncStart = now();
    const publishHistory = (deployment.publishHistory?.length ? deployment.publishHistory : result.publishHistory || []).map((entry) => entry.commitHash === result.commitHash
      ? { ...entry, deploymentResult: deployment.status }
      : entry);
    const tracked = await saveAdminSettingsLive({ lastPublishedSnapshot: snapshot, publishHistory });
    timing.syncMs = now() - syncStart;
    if (!tracked) throw new Error(`GitHub commit ${result.commitHash || ''} succeeded, but its published state could not be synchronized.`);
    adminPublishedBaseline = normalizePublishedBaseline(snapshot);
    adminLastSuccessfulSnapshot = snapshot;
    adminPublishedFileState = { reachable: true, publishedAt: result.publishedAt || new Date().toISOString(), commitHash: result.commitHash || '' };
    currentPublishReview = null;
    selectedPublishChangeIds.clear();
    selectedPublishMode = false;
    timing.totalMs = now() - timing.startedAt;
    const timingText = publishTimingSummary(timing);
    refreshVisibleAdminAreaAfterPublish();
    if (deployment.confirmed) {
      setLocalStatus(`LIVE — Published successfully. Commit ${result.commitHash.slice(0, 7)}.${timingText ? ` ${timingText}.` : ''}`, 'published');
      return true;
    }
    if (deployment.failed) {
      setLocalStatus(`Publish Failed — GitHub commit ${result.commitHash.slice(0, 7)} was created, but website deployment reported ${deployment.status}.${timingText ? ` ${timingText}.` : ''}`, 'failed');
      return false;
    }
    setLocalStatus(`Published to GitHub, but live deployment has not been confirmed yet. Commit ${result.commitHash.slice(0, 7)}.${timingText ? ` ${timingText}.` : ''}`, 'pending');
    return true;
  } catch (error) {
    adminLatestPublishError = error?.message || 'Publish failed.';
    renderAdminDiagnostics();
    setLocalStatus(`Publish Failed — ${adminLatestPublishError}`, 'failed');
    return false;
  }
}

async function publishSavedProductBySlug(slug, label, statusTarget = null, form = null, { workingStateCurrent = Boolean(form) } = {}) {
  const base = effectiveAdminProduct(slug) || form?._adminBaseRecord || {};
  return saveLiveChangeIds([`product:${slug}`], label || base.title || slug, statusTarget, { workingStateCurrent });
}

async function publishExistingProductForm(form) {
  const button = form.querySelector('[data-publish-product]');
  if (button) button.disabled = true;
  try {
    if (!await saveProductForm(form, 'Product prepared for Save Live.', { approvalStatus: 'approved' })) return false;
    const slug = form.dataset.slug;
    const title = effectiveAdminProduct(slug)?.title || slug;
    const published = await publishSavedProductBySlug(slug, title, form.querySelector('[data-product-save-state]'), form);
    if (published) setStatus(`LIVE — ${title} was saved and verified. Preview Live Product opens the exact customer page.`);
    return published;
  } finally {
    if (button) button.disabled = false;
  }
}

async function publishNewProductFromForm(form) {
  const formData = new FormData(form);
  const slug = makeSlug(formData.get('slug') || formData.get('title'));
  const title = String(formData.get('title') || slug);
  const button = form.querySelector('[data-publish-new-product]');
  if (button) button.disabled = true;
  try {
    if (!await saveNewProductFromForm(form, 'approved', { resetAfterSave: false })) return false;
    const published = await publishSavedProductBySlug(
      slug,
      title,
      form.querySelector('[data-create-product-status]'),
      null,
      { workingStateCurrent: true }
    );
    if (published) resetNewProductCreationForm(form);
    return published;
  } finally {
    if (button) button.disabled = false;
  }
}

async function publishNewCategoryFromForm(form) {
  const formData = new FormData(form);
  const key = makeSlug(formData.get('key') || formData.get('title'));
  const title = String(formData.get('title') || key);
  const button = form.querySelector('[data-publish-new-category]');
  if (button) button.disabled = true;
  try {
    if (!await saveNewCategoryFromForm(form, 'draft')) return false;
    return saveLiveChangeIds([`category:${key}`], title, form.querySelector('[data-create-category-status]'));
  } finally {
    if (button) button.disabled = false;
  }
}

async function refreshPublishHistory() {
  setStatus('Refreshing deployment results...');
  try {
    const result = await callAdminPublisher({ action: 'refresh-history' });
    updateAdminLiveSettings({ publishHistory: result.publishHistory || [] });
    renderPublishHistory();
    setStatus('Deployment results refreshed.');
  } catch (error) {
    setStatus(error.message || 'Could not refresh deployment results.');
  }
}

async function restoreImportedPageEdits(pageEdits = {}) {
  const client = getAdminClient();
  for (const [pageKey, edits] of Object.entries(pageEdits || {})) {
    const { data: current, error: loadError } = await client
      .from('site_edits')
      .select('revision')
      .eq('page_key', pageKey)
      .maybeSingle();
    if (loadError) throw loadError;
    const { error } = await client.rpc('save_site_edits', {
      p_page_key: pageKey,
      p_edits: edits || {},
      p_expected_revision: Number(current?.revision) || 0,
      p_replace: true
    });
    if (error) throw error;
  }
}

async function applyAdminExport(data) {
  if (!data || typeof data !== 'object') throw new Error('Invalid export');
  const globalPatch = {
    products: cleanAdminProductMap(data.products || {}),
    customProducts: (data.customProducts || []).map(withoutStoredProductPrice),
    savedForLaterProducts: data.savedForLaterProducts || [],
    deletedProducts: [...new Set(data.deletedProducts || [])],
    imageDrafts: data.imageDrafts || {},
    dismissedImageDrafts: [...new Set(data.dismissedImageDrafts || [])],
    configuredImagePaths: [...new Set(data.configuredImagePaths || [])],
    ignoredImagePaths: [...new Set(data.ignoredImagePaths || [])],
    priceSettings: data.priceSettings || {},
    extraImages: data.extraImages || {},
    coupons: data.coupons || [],
    cardsSavedForLater: data.cardsSavedForLater || {}
  };

  setStatus('Restoring export to authoritative Admin state…');
  if (!await saveAdminSettingsLive(globalPatch)) throw new Error(adminLastSaveError || 'The Admin export was not saved.');
  await restoreImportedPageEdits(data.pageEdits || {});

  Object.entries(ADMIN_COLLECTION_STORAGE_KEYS).forEach(([key, storageKey]) => {
    if (Object.prototype.hasOwnProperty.call(globalPatch, key)) localStorage.setItem(storageKey, JSON.stringify(globalPatch[key]));
  });
  localStorage.setItem('mvpluxAdminPriceSettings', JSON.stringify(globalPatch.priceSettings));
  localStorage.setItem('mvpluxInlineAdminEdits', JSON.stringify(data.pageEdits || {}));
  localStorage.setItem('mvpluxInlineHiddenCards', JSON.stringify(globalPatch.cardsSavedForLater));
  renderAdminProducts();
  fillPriceSettingsForm();
  renderExtraImages();
  renderAdminExportPreview();
  setStatus('Imported changes saved to authoritative Admin state.');
}

function importAdminChangesFromFile(file) {
  if (!file) return;
  const reader = new FileReader();

  reader.addEventListener('load', async () => {
    try {
      await applyAdminExport(JSON.parse(reader.result));
    } catch (error) {
      setStatus(`That export file could not be restored. ${error?.message || error}`);
    }
  });

  reader.addEventListener('error', () => {
    setStatus('That export file could not be opened.');
  });

  reader.readAsText(file);
}

function downloadAdminChanges() {
  const json = renderAdminExportPreview();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `mvplux-admin-changes-${date}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  setStatus('Exported changes file. This is the file to use when making edits permanent.');
}

async function copyAdminChanges() {
  const json = renderAdminExportPreview();
  try {
    await navigator.clipboard.writeText(json);
    setStatus('Copied changes. You can paste them when making the website permanent.');
  } catch (error) {
    setStatus('Changes are shown in the box. Select the box and copy them.');
  }
}

function setStatus(message) {
  const status = document.getElementById('adminStatus');
  if (status) status.textContent = message;
  if (document.getElementById('adminExportPreview')) renderAdminExportPreview();
}

function setCommerceStatus(message) {
  const status = document.getElementById('commerceAdminStatus');
  if (status) status.textContent = message || '';
}

function setAdminSignedInAs(message) {
  const status = document.getElementById('adminSignedInAs');
  if (status) status.textContent = message || '';
}

function adminMoney(value) {
  const amount = Number(value) || 0;
  return '$' + amount.toFixed(2);
}

function adminDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

function adminListItems(items) {
  if (!Array.isArray(items) || !items.length) return 'No item listed';
  return items.map((item) => `${escapeAdminHtml(item.name || 'Item')} (${adminMoney(item.price)})`).join(', ');
}

function adminAddressText(address) {
  if (!address || typeof address !== 'object') return 'No address yet';
  return [
    address.address1,
    address.address2,
    [address.city, address.state, address.zip].filter(Boolean).join(', '),
    address.country
  ].filter(Boolean).map(escapeAdminHtml).join(' | ') || 'No address yet';
}

function isInternationalOrderAddress(address) {
  const country = String(address?.country || '').trim().toLowerCase().replace(/[^a-z]/g, '');
  return Boolean(country) && !['us', 'usa', 'unitedstates', 'unitedstatesofamerica'].includes(country);
}

function orderReferenceNumber(order = {}) {
  return String(order.notes || '').match(/Order number:\s*([^\n]+)/i)?.[1]?.trim()
    || String(order.id || '').slice(0, 8).toUpperCase()
    || 'your order';
}

function isZelleOrder(order = {}) {
  return /zelle/i.test(String(order.payment_method || ''))
    || /payment method key:\s*zelle/i.test(String(order.notes || ''));
}

function orderPaymentLabel(order = {}) {
  const method = String(order.payment_method || '').trim();
  if (!isZelleOrder(order)) return `<strong>Pay:</strong> ${escapeAdminHtml(method || 'Not chosen')}`;
  const state = order.payment_confirmed_at ? 'payment confirmed' : 'unverified';
  return `<strong>Requested method:</strong> ${escapeAdminHtml(method || 'Zelle')} (${state})`;
}

function orderMoveBackOptions(status) {
  if (status === 'new') return [{ value: 'awaiting_payment', label: 'Awaiting Payment' }];
  if (status === 'in_production') {
    return [
      { value: 'awaiting_payment', label: 'Awaiting Payment' },
      { value: 'new', label: 'New Orders' }
    ];
  }
  if (status === 'shipped') return [{ value: 'in_production', label: 'In Production' }];
  if (status === 'completed') return [{ value: 'shipped', label: 'Shipped' }];
  return [];
}

function orderMoveBackMarkup(order, status) {
  const options = orderMoveBackOptions(status);
  if (!options.length || !order?.id) return '';
  return `
    <div class="admin-order-move-back">
      <label>Move back
        <select data-order-move-back-choice>
          ${options.map((option) => `<option value="${option.value}">${option.label}</option>`).join('')}
        </select>
      </label>
      <button class="admin-order-move-back-button" type="button" data-order-move-back data-id="${escapeAdminHtml(order.id)}">Move Back</button>
    </div>
  `;
}

function rejectedOrderApologyEmail(order = {}) {
  const customerName = String(order.customer_name || 'there').trim();
  const reference = orderReferenceNumber(order);
  const subject = `Important update about MVPLUXCREATIONS order ${reference}`;
  const body = `Hi ${customerName},

We are very sorry, but our production printer cannot ship your order directly to your international address, so we cannot complete the current direct website order as submitted.

We can offer two alternatives:

1. eBay: we can send you the matching eBay listing for this item so you can purchase it through eBay's international checkout. Please note that the eBay price may be different from our website price because eBay and marketplace fees apply.

2. Customer-provided shipping label: the printer sends the finished standee to MVPLUXCREATIONS first. We provide the packaged dimensions and weight, you purchase the international shipping label yourself, and you email the label to us for printing. A $15 handling fee applies. Please allow approximately 3–5 additional business days for us to handle the international shipment before giving it to the carrier. The carrier's delivery time is additional and depends on the shipping service you purchase.

Please reply and tell us whether you prefer the eBay option or the customer-provided-label option. We will send the matching eBay listing and its current price, or confirm the package measurements, $15 handling fee, label instructions, handling time, and carrier timing before proceeding. If you already sent payment, please mention that in your reply so we can confirm the appropriate refund or next step.

We apologize for the inconvenience and appreciate your understanding.

MVPLUXCREATIONS
${adminSupportEmail}`;
  return {
    subject,
    body,
    href: `mailto:${encodeURIComponent(String(order.customer_email || '').trim())}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  };
}

function commerceEmptyMarkup(text) {
  return `<div class="admin-commerce-empty">${text}</div>`;
}

function orderCardMarkup(order) {
  const status = order.status === 'sent_to_production' ? 'in_production' : String(order.status || 'new');
  const isTest = Boolean(order.is_test);
  const customItem = (Array.isArray(order.items) ? order.items : []).find((item) => item?.type === 'custom-order');
  const referencePaths = Array.isArray(customItem?.reference_images) ? customItem.reference_images.filter(Boolean) : [];
  const nextAction = status === 'new'
    ? { status: 'in_production', label: 'Start Production' }
    : status === 'in_production'
    ? { status: 'shipped', label: 'Mark Shipped' }
    : status === 'shipped'
    ? { status: 'completed', label: 'Mark Completed' }
    : status === 'completed'
    ? { status: 'archived', label: 'Archive Order' }
    : status === 'rejected'
    ? { status: 'archived', label: 'Archive Rejected Order' }
    : null;
  const canReject = ['awaiting_payment', 'new', 'in_production'].includes(status);
  const isInternational = isInternationalOrderAddress(order.shipping_address);
  const apologyEmail = rejectedOrderApologyEmail(order);
  const paymentClaim = order.payment_submitted_at
    ? `<p class="admin-payment-claim"><strong>Customer says they paid:</strong> ${escapeAdminHtml(adminDate(order.payment_submitted_at))}. This is not confirmation that the money arrived.</p>`
    : '';
  return `
    <article class="admin-commerce-card ${status === 'in_production' ? 'is-production-sent' : ''} ${status === 'awaiting_payment' ? 'is-awaiting-payment' : ''} ${isTest ? 'is-test-record' : ''}">
      <div class="admin-commerce-card-head">
        <strong>${escapeAdminHtml(order.customer_name || 'Customer')}</strong>
        <span>${isTest ? '<b class="test-record-badge">TEST</b> ' : ''}${escapeAdminHtml(status.replace(/_/g, ' '))}</span>
      </div>
      <p>${adminListItems(order.items)}</p>
      <p><strong>Original:</strong> ${adminMoney(order.original_amount ?? order.subtotal)}${order.applied_discount_code ? ` · <strong>Code:</strong> ${escapeAdminHtml(order.applied_discount_code)} · <strong>Discount:</strong> ${adminMoney(order.discount_amount)}` : ''}</p>
      <p><strong>Total:</strong> ${adminMoney(order.total)} · ${orderPaymentLabel(order)}</p>
      ${paymentClaim}
      <p><strong>Email:</strong> ${escapeAdminHtml(order.customer_email || 'Not provided')} · <strong>Phone:</strong> ${escapeAdminHtml(order.customer_phone || 'Not provided')}</p>
      <p><strong>Ship:</strong> ${adminAddressText(order.shipping_address)}</p>
      ${isInternational ? '<p class="admin-order-shipping-warning"><strong>International address:</strong> International checkout is not active yet. Reject and prepare the apology email to offer either a matching eBay listing (price may differ because of marketplace fees) or the manual option: customer-purchased shipping label, $15 handling fee, 3–5 business days of handling, plus carrier delivery time.</p>' : ''}
      ${order.notes ? `<p><strong>Notes:</strong> ${escapeAdminHtml(order.notes)}</p>` : ''}
      ${customItem ? `<section class="admin-custom-order" data-custom-order-request data-custom-order-id="${escapeAdminHtml(order.id)}">
        <h4>Custom Order Design Request</h4>
        <p data-custom-order-source><strong>Description:</strong> ${escapeAdminHtml(customItem.description || '')}<br><strong>Desired height:</strong> ${escapeAdminHtml(formatPublishedHeight(customItem.selected_height || ''))}<br><strong>Preferred contact:</strong> ${escapeAdminHtml(customItem.contact_preference || 'email')}</p>
        ${customItem.already_discussed ? `<p class="admin-custom-order-payment"><strong>Pre-discussed order — verify payment manually before production.</strong><br>Agreed price: ${adminMoney(customItem.agreed_price)}<br>Optional extra / tip: ${adminMoney(customItem.optional_tip)}<br>Expected total: ${adminMoney(order.total)}<br>Status: Awaiting manual payment verification. If the full agreed amount was not received, reject the order or contact the customer for the balance before starting production.</p>` : '<p><strong>Quote requested — no payment is expected yet.</strong></p>'}
        <div class="admin-custom-order-references">${referencePaths.map((path) => `<a data-custom-reference-path="${escapeAdminHtml(path)}"><span>Loading private reference…</span></a>`).join('')}</div>
        <h4>Customer Follow-up Messages</h4>
        <div class="admin-custom-order-messages" data-admin-custom-order-messages>Loading timestamped messages…</div>
        <label>Editable design brief<textarea data-custom-order-design-brief rows="8" placeholder="Generate a draft brief, then edit it here."></textarea></label>
        <div class="admin-card-actions"><button type="button" data-generate-custom-order-brief>Generate Design Brief with AI</button></div>
        <p data-custom-order-ai-status aria-live="polite">AI suggestions never approve artwork, save changes, or publish anything.</p>
      </section>` : ''}
      <small>${adminDate(order.created_at)}</small>
      ${status === 'awaiting_payment' ? `<button class="admin-production-toggle" type="button" data-order-status="new" data-confirm-order-payment="true" data-id="${escapeAdminHtml(order.id)}">Confirm Payment Received</button>` : ''}
      ${nextAction ? `<button class="admin-production-toggle" type="button" data-order-status="${nextAction.status}" data-id="${escapeAdminHtml(order.id)}">${nextAction.label}</button>` : ''}
      ${orderMoveBackMarkup(order, status)}
      ${canReject ? `<button class="admin-commerce-delete" type="button" data-order-status="rejected" data-id="${escapeAdminHtml(order.id)}" data-apology-email="${escapeAdminHtml(apologyEmail.href)}">${isInternational ? 'Reject & Prepare Apology Email' : 'Reject Order'}</button>` : ''}
      ${status === 'rejected' && order.customer_email ? `<a class="admin-button admin-button-secondary" href="${escapeAdminHtml(apologyEmail.href)}">Open Apology Email Again</a>` : ''}
      ${isTest ? `<button class="admin-commerce-delete" type="button" data-delete-commerce="order" data-id="${escapeAdminHtml(order.id)}">Delete Test Record</button>` : ''}
    </article>
  `;
}

async function hydrateCustomOrderReferences(root = document) {
  const client = getAdminClient();
  if (!client) return;
  await Promise.all([...root.querySelectorAll('[data-custom-reference-path]')].map(async (link) => {
    if (link.dataset.referenceLoaded) return;
    link.dataset.referenceLoaded = 'true';
    const path = link.dataset.customReferencePath;
    const { data, error } = await client.storage.from('custom-order-references').createSignedUrl(path, 3600);
    if (error || !data?.signedUrl) {
      link.textContent = 'Private reference unavailable';
      return;
    }
    link.href = data.signedUrl;
    link.target = '_blank';
    link.rel = 'noopener';
    link.innerHTML = `<img src="${escapeAdminHtml(data.signedUrl)}" alt="Private custom-order reference"><span>Open reference</span>`;
  }));
}

async function hydrateCustomOrderMessages(root = document) {
  const client = getAdminClient();
  const sections = [...root.querySelectorAll('[data-custom-order-id]')];
  if (!client || !sections.length) return;
  const ids = [...new Set(sections.map((section) => section.dataset.customOrderId).filter(Boolean))];
  const { data, error } = await client
    .from('custom_order_messages')
    .select('id,order_request_id,sender_type,message,created_at')
    .in('order_request_id', ids)
    .order('created_at', { ascending: true });
  const byOrder = new Map();
  (data || []).forEach((entry) => {
    if (!byOrder.has(entry.order_request_id)) byOrder.set(entry.order_request_id, []);
    byOrder.get(entry.order_request_id).push(entry);
  });
  sections.forEach((section) => {
    const target = section.querySelector('[data-admin-custom-order-messages]');
    if (!target) return;
    if (error) {
      target.textContent = `Timestamped messages unavailable. ${error.message || error}`;
      return;
    }
    const entries = byOrder.get(section.dataset.customOrderId) || [];
    target.innerHTML = entries.length
      ? `<ol>${entries.map((entry) => `<li><p>${escapeAdminHtml(entry.message)}</p><time>${escapeAdminHtml(adminDate(entry.created_at))}</time></li>`).join('')}</ol>`
      : '<p>No customer follow-up messages yet.</p>';
  });
}

async function generateCustomOrderDesignBrief(button) {
  const card = button.closest('[data-custom-order-request]');
  const output = card?.querySelector('[data-custom-order-design-brief]');
  const status = card?.querySelector('[data-custom-order-ai-status]');
  const source = card?.querySelector('[data-custom-order-source]')?.textContent?.trim() || '';
  if (!card || !output || !status || !source || button.dataset.aiBusy === 'true') return;
  button.dataset.aiBusy = 'true';
  button.disabled = true;
  const originalText = button.textContent;
  button.textContent = 'Generating…';
  status.textContent = 'Creating an editable suggestion from the submitted information…';
  try {
    const client = getAdminClient();
    const token = (await client?.auth?.getSession())?.data?.session?.access_token;
    if (!token) throw new Error('Sign in as Admin to use the design-brief helper.');
    const response = await fetch(`${window.MVPLUX_SUPABASE.url}/functions/v1/admin-content-assistant`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, apikey: window.MVPLUX_SUPABASE.publishableKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'designBrief',
        identity: 'Custom standee design request',
        category: 'Custom Order',
        context: { description: source }
      })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'The design brief could not be generated.');
    output.value = String(result.designBrief || result.description || '').trim();
    status.textContent = 'Editable suggestion added. Nothing was saved, approved, or published.';
  } catch (error) {
    status.textContent = error?.message || 'The design brief could not be generated.';
  } finally {
    button.disabled = false;
    button.textContent = originalText;
    delete button.dataset.aiBusy;
  }
}

function parseOfferDetails(message) {
  const details = {};
  String(message || '').split('\n').forEach((line) => {
    const separator = line.indexOf(':');
    if (separator < 0) return;
    const key = line.slice(0, separator).trim().toLowerCase();
    details[key] = line.slice(separator + 1).trim();
  });
  return details;
}

let adminOfferHistoryById = new Map();
let adminCustomerHistoryLoaded = false;

function adminOfferEffectiveStatus(offer) {
  const status = String(offer?.status || 'pending').toLowerCase();
  if (status === 'countered' && offer?.expires_at && new Date(offer.expires_at).getTime() <= Date.now()) return 'expired';
  return status;
}

function adminOfferDeadlineMarkup(offer) {
  if (adminOfferEffectiveStatus(offer) !== 'countered' || !offer?.expires_at) return '';
  return `<p class="admin-offer-deadline"><strong>Customer response deadline:</strong> ${escapeAdminHtml(adminDate(offer.expires_at))} (48 hours after your counteroffer).</p>`;
}

function adminOfferHistoryMarkup(offerId) {
  const history = adminOfferHistoryById.get(offerId) || [];
  if (!history.length) return '<p><strong>Offer history:</strong> No dedicated history recorded yet.</p>';
  return `
    <ol class="admin-offer-history">
      ${history.map((event) => `
        <li>
          <strong>${escapeAdminHtml(String(event.event_type || event.message_type || 'update').replace(/_/g, ' '))}</strong>
          <span>${escapeAdminHtml(event.sender_type || 'system')} · ${escapeAdminHtml(adminDate(event.created_at))}</span>
          ${event.amount != null ? `<b>${adminMoney(event.amount)}</b>` : ''}
          ${event.message ? `<p>${escapeAdminHtml(event.message)}</p>` : ''}
        </li>
      `).join('')}
    </ol>
  `;
}

function offerCardMarkup(offer) {
  const details = parseOfferDetails(offer.message);
  const status = adminOfferEffectiveStatus(offer);
  const isMember = Boolean(offer.customer_id);
  const canDecide = ['pending', 'buyer_countered'].includes(status);
  const canCounter = isMember && status === 'pending';
  const statusLabel = ['accepted', 'accepted_awaiting_payment'].includes(status)
    ? 'accepted / awaiting payment'
    : status.replace(/_/g, ' ');
  const responseOwner = status === 'countered'
    ? 'Waiting for member response'
    : status === 'buyer_countered'
    ? 'Waiting for Admin final decision'
    : status === 'payment_submitted'
    ? 'Waiting for Admin payment confirmation'
    : '';
  return `
    <article class="admin-commerce-card ${offer.is_test ? 'is-test-record' : ''}" data-offer-card="${escapeAdminHtml(offer.id)}">
      <div class="admin-commerce-card-head">
        <strong>${escapeAdminHtml(offer.customer_name || 'Customer')}</strong>
        <span>${offer.is_test ? '<b class="test-record-badge">TEST</b> ' : ''}${escapeAdminHtml(statusLabel)}</span>
      </div>
      <p><strong>Customer:</strong> ${escapeAdminHtml(offer.customer_name || 'Customer')} · ${isMember ? 'Signed-in member' : 'Guest'}</p>
      <p><strong>Email:</strong> ${escapeAdminHtml(offer.customer_email || 'Not provided')}</p>
      <p><strong>Product:</strong> ${escapeAdminHtml(offer.product_name || 'Selected item')}</p>
      <p><strong>Design:</strong> ${escapeAdminHtml(details.design || 'Not provided')}</p>
      <p><strong>Description:</strong> ${escapeAdminHtml(details.description || 'Not provided')}</p>
      <p><strong>Selected size:</strong> ${escapeAdminHtml(details['selected size'] || 'Not provided')}</p>
      <p><strong>Original height:</strong> ${escapeAdminHtml(details['original height'] ? formatPublishedHeight(details['original height']) : 'Not provided')}</p>
      <p><strong>Background/display:</strong> ${escapeAdminHtml(details.background || 'Not provided')}</p>
      <p><strong>Normal asking price:</strong> ${escapeAdminHtml(details['asking price'] || 'Not provided')}</p>
      <p><strong>Offer:</strong> ${adminMoney(offer.amount)}</p>
      <p><strong>Comment:</strong> ${escapeAdminHtml(details.message || 'No comment')}</p>
      ${details.phone ? `<p><strong>Phone:</strong> ${escapeAdminHtml(details.phone)}</p>` : ''}
      ${details.shipping ? `<p><strong>Shipping:</strong> ${escapeAdminHtml(details.shipping)}</p>` : ''}
      ${offer.seller_counter_amount ? `<p><strong>Admin counteroffer:</strong> ${adminMoney(offer.seller_counter_amount)}${offer.seller_counter_message ? ` · ${escapeAdminHtml(offer.seller_counter_message)}` : ''}</p>` : ''}
      ${offer.buyer_final_amount ? `<p><strong>Member counteroffer:</strong> ${adminMoney(offer.buyer_final_amount)}${offer.buyer_final_message ? ` · ${escapeAdminHtml(offer.buyer_final_message)}` : ''}</p>` : ''}
      ${responseOwner ? `<p><strong>Next:</strong> ${escapeAdminHtml(responseOwner)}</p>` : ''}
      ${adminOfferDeadlineMarkup(offer)}
      <small>${adminDate(offer.created_at)}</small>
      ${adminOfferHistoryMarkup(offer.id)}
      ${canDecide ? `
        <div class="admin-offer-actions">
          <button type="button" data-offer-action="accept" data-id="${escapeAdminHtml(offer.id)}">Accept Offer</button>
          <button type="button" data-offer-action="decline" data-id="${escapeAdminHtml(offer.id)}">Decline Offer</button>
          ${canCounter ? `<button type="button" data-offer-action="show-counter" data-id="${escapeAdminHtml(offer.id)}">Send Counteroffer</button>` : ''}
        </div>
      ` : ''}
      ${canCounter ? `
        <div class="admin-offer-counter-form" hidden>
          <label>Counteroffer amount<input type="text" inputmode="decimal" data-offer-counter-amount></label>
          <label>Message (optional)<textarea data-offer-counter-message></textarea></label>
          <button type="button" data-offer-action="counter" data-id="${escapeAdminHtml(offer.id)}">Send Counteroffer</button>
        </div>
      ` : ''}
      ${offer.is_test && ['accepted', 'accepted_awaiting_payment'].includes(status) ? `<a class="admin-production-toggle" href="index.html?resumeOffer=${encodeURIComponent(offer.id)}">Continue Test Payment</a>` : ''}
      ${status === 'payment_submitted' ? `<button class="admin-production-toggle" type="button" data-confirm-offer-payment data-id="${escapeAdminHtml(offer.id)}">Mark Payment Confirmed</button>` : ''}
      ${['paid', 'declined', 'expired'].includes(status) ? `<button type="button" data-offer-action="archive" data-id="${escapeAdminHtml(offer.id)}">Archive Offer</button>` : ''}
      ${offer.is_test ? `<button class="admin-commerce-delete" type="button" data-delete-test-offer data-id="${escapeAdminHtml(offer.id)}">Delete Test Offer</button>` : ''}
    </article>
  `;
}

function customerHistoryOfferMarkup(offer) {
  const status = adminOfferEffectiveStatus(offer);
  return `
    <article class="admin-commerce-card">
      <div class="admin-commerce-card-head">
        <strong>${escapeAdminHtml(offer.customer_name || 'Customer')}</strong>
        <span>${escapeAdminHtml(status.replace(/_/g, ' '))}</span>
      </div>
      <p><strong>Email:</strong> ${escapeAdminHtml(offer.customer_email || 'Not provided')}</p>
      <p><strong>Product:</strong> ${escapeAdminHtml(offer.product_name || 'Selected item')}</p>
      <p><strong>Customer offered:</strong> ${adminMoney(offer.amount)}</p>
      <p><strong>Your counteroffer:</strong> ${adminMoney(offer.seller_counter_amount)}</p>
      <p><strong>Customer's last counter:</strong> ${adminMoney(offer.buyer_final_amount)}</p>
      <small>${escapeAdminHtml(adminDate(offer.created_at))}</small>
    </article>`;
}

function customerHistoryOrderMarkup(order) {
  const status = String(order.status || 'new').replace(/_/g, ' ');
  return `
    <article class="admin-commerce-card">
      <div class="admin-commerce-card-head">
        <strong>${escapeAdminHtml(order.customer_name || 'Customer')}</strong>
        <span>${escapeAdminHtml(status)}</span>
      </div>
      <p><strong>Email:</strong> ${escapeAdminHtml(order.customer_email || 'Not provided')}</p>
      <p><strong>Total:</strong> ${adminMoney(order.total)}</p>
      <p><strong>Record:</strong> ${['completed', 'paid', 'shipped', 'in_production', 'sent_to_production'].includes(String(order.status || '')) ? 'Purchased / order history' : 'Order request history'}</p>
      <small>${escapeAdminHtml(adminDate(order.created_at))}</small>
    </article>`;
}

function customerHistorySearchTerm(value) {
  return String(value || '').trim().replace(/[,%()]/g, ' ').replace(/\s+/g, ' ').slice(0, 120);
}

async function loadAdminCustomerHistory(searchValue = '') {
  const client = getAdminClient();
  const status = document.getElementById('adminCustomerHistoryStatus');
  const offerList = document.getElementById('adminCustomerOfferHistory');
  const orderList = document.getElementById('adminCustomerOrderHistory');
  if (!client || !status || !offerList || !orderList) return;
  const term = customerHistorySearchTerm(searchValue);
  status.textContent = term ? `Searching preserved history for “${term}”…` : 'Loading the latest rejected and expired history…';
  offerList.innerHTML = commerceEmptyMarkup('Loading offer history...');
  orderList.innerHTML = commerceEmptyMarkup('Loading order history...');

  let offerQuery = client.from('offers')
    .select('id,product_name,customer_name,customer_email,amount,status,seller_counter_amount,buyer_final_amount,created_at,updated_at,expires_at,is_test')
    .order('created_at', { ascending: false })
    .limit(100);
  let orderQuery = client.from('order_requests')
    .select('id,customer_name,customer_email,total,status,created_at,updated_at,source_offer_id,is_test')
    .order('created_at', { ascending: false })
    .limit(100);
  if (term) {
    const pattern = `*${term}*`;
    offerQuery = offerQuery.or(`customer_name.ilike.${pattern},customer_email.ilike.${pattern},product_name.ilike.${pattern}`);
    orderQuery = orderQuery.or(`customer_name.ilike.${pattern},customer_email.ilike.${pattern}`);
  } else {
    offerQuery = offerQuery.in('status', ['declined', 'expired']);
    orderQuery = orderQuery.eq('status', 'rejected');
  }

  const [offersResponse, ordersResponse] = await Promise.all([offerQuery, orderQuery]);
  if (offersResponse.error || ordersResponse.error) {
    status.textContent = `History could not be loaded. ${offersResponse.error?.message || ordersResponse.error?.message || ''}`.trim();
    offerList.innerHTML = commerceEmptyMarkup('Offer history unavailable.');
    orderList.innerHTML = commerceEmptyMarkup('Order history unavailable.');
    return;
  }
  const offers = offersResponse.data || [];
  const orders = ordersResponse.data || [];
  offerList.innerHTML = offers.length ? offers.map(customerHistoryOfferMarkup).join('') : commerceEmptyMarkup('No matching offers.');
  orderList.innerHTML = orders.length ? orders.map(customerHistoryOrderMarkup).join('') : commerceEmptyMarkup('No matching orders or purchases.');
  status.textContent = term
    ? `Found ${offers.length} offer record${offers.length === 1 ? '' : 's'} and ${orders.length} order record${orders.length === 1 ? '' : 's'}.`
    : `Showing ${offers.length} recent declined/expired offer${offers.length === 1 ? '' : 's'} and ${orders.length} rejected order${orders.length === 1 ? '' : 's'}.`;
  adminCustomerHistoryLoaded = true;
}

function customOrderSearchTerm(value) {
  return String(value || '').trim().replace(/[,%()]/g, ' ').replace(/\s+/g, ' ').slice(0, 120);
}

async function loadAdminCustomOrderRequests({ reset = true } = {}) {
  const client = getAdminClient();
  const list = document.getElementById('adminCustomOrderRequestList');
  const status = document.getElementById('adminCustomOrderStatus');
  const more = document.getElementById('loadMoreCustomOrderRequests');
  if (!client || !list || !status || !more) return;

  if (reset) {
    adminCustomOrderOffset = 0;
    list.innerHTML = commerceEmptyMarkup('Loading Custom Order requests…');
  }
  status.textContent = 'Loading private Custom Order history…';
  more.disabled = true;

  const search = customOrderSearchTerm(document.getElementById('adminCustomOrderSearch')?.value || '');
  const statusFilter = String(document.getElementById('adminCustomOrderStatusFilter')?.value || '').trim();
  let query = client
    .from('order_requests')
    .select('*')
    .eq('items->0->>type', 'custom-order')
    .order('created_at', { ascending: false })
    .range(adminCustomOrderOffset, adminCustomOrderOffset + ADMIN_CUSTOM_ORDER_PAGE_SIZE - 1);
  if (search) {
    const pattern = `*${search}*`;
    query = query.or(`customer_name.ilike.${pattern},customer_email.ilike.${pattern},notes.ilike.${pattern}`);
  }
  if (statusFilter) query = query.eq('status', statusFilter);

  const { data, error } = await query;
  if (error) {
    if (reset) list.innerHTML = commerceEmptyMarkup('Custom Order requests could not be loaded.');
    status.textContent = `Custom Order history could not be loaded. ${error.message || error}`;
    more.hidden = true;
    return;
  }

  const rows = data || [];
  if (reset) list.innerHTML = '';
  if (rows.length) list.insertAdjacentHTML('beforeend', rows.map(orderCardMarkup).join(''));
  if (!list.children.length) list.innerHTML = commerceEmptyMarkup('No matching Custom Order requests.');
  adminCustomOrderOffset += rows.length;
  more.hidden = rows.length < ADMIN_CUSTOM_ORDER_PAGE_SIZE;
  more.disabled = false;
  status.textContent = `${adminCustomOrderOffset} Custom Order request${adminCustomOrderOffset === 1 ? '' : 's'} loaded${search ? ` for “${search}”` : ''}.`;
  adminCustomOrdersLoaded = true;
  await hydrateCustomOrderReferences(list);
  await hydrateCustomOrderMessages(list);
}

async function loadAdminCustomOrderNotificationCount() {
  const client = getAdminClient();
  if (!client) return;
  const { count, error } = await client
    .from('order_requests')
    .select('id', { count: 'exact', head: true })
    .eq('items->0->>type', 'custom-order')
    .eq('status', 'new');
  if (error) return;
  adminNewCustomOrderCount = Number(count) || 0;
  renderAdminDashboard();
}

async function updateAdminOffer(button) {
  const client = window.getMvpluxSupabaseClient?.();
  const action = button?.dataset?.offerAction;
  const id = button?.dataset?.id;
  const card = button?.closest?.('[data-offer-card]');
  if (!client || !action || !id || !card) return;

  if (action === 'show-counter') {
    const form = card.querySelector('.admin-offer-counter-form');
    if (form) form.hidden = !form.hidden;
    return;
  }

  if (action === 'accept' || action === 'decline') {
    const verb = action === 'accept' ? 'accept' : 'decline';
    if (!window.confirm(`${verb[0].toUpperCase()}${verb.slice(1)} this offer? The offer record will be kept.`)) return;
  } else if (action === 'archive') {
    if (!window.confirm('Archive this offer? Its record and full history will be preserved.')) return;
  } else if (action === 'counter') {
    const amount = Number(String(card.querySelector('[data-offer-counter-amount]')?.value || '').replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(amount) || amount <= 0) {
      setCommerceStatus('Enter a valid counteroffer amount.');
      return;
    }
  } else {
    return;
  }

  button.disabled = true;
  const originalText = button.textContent;
  button.textContent = 'Saving...';
  const amount = action === 'counter'
    ? Number(String(card.querySelector('[data-offer-counter-amount]')?.value || '').replace(/[^0-9.]/g, ''))
    : null;
  const message = action === 'counter'
    ? card.querySelector('[data-offer-counter-message]')?.value?.trim() || null
    : null;
  const { data, error } = await client.rpc('respond_to_member_offer', {
    p_offer_id: id,
    p_action: action,
    p_amount: amount,
    p_message: message
  });
  if (error) {
    button.disabled = false;
    button.textContent = originalText;
    setCommerceStatus(`Could not update the offer. ${error.message || error}`);
    return;
  }
  if (data?.status === 'expired') {
    await refreshCommerceAdmin();
    setCommerceStatus('The customer response period had already ended. The offer moved to Expired history.');
    return;
  }
  await refreshCommerceAdmin();
  const successMessages = {
    accept: 'Offer accepted and moved to Accepted / Awaiting Payment.',
    decline: 'Offer declined and moved to Declined.',
    counter: 'Counteroffer saved and moved to Counteroffers.',
    archive: 'Offer archived.'
  };
  setCommerceStatus(successMessages[action] || 'Offer updated.');
}

async function deleteTestOffer(button) {
  const client = getAdminClient();
  const id = button?.dataset?.id;
  if (!client || !id || !window.confirm('Delete this TEST offer permanently? Only a server-verified test offer and any linked TEST order will be removed. Real customer records cannot be deleted.')) return;
  button.disabled = true;
  button.textContent = 'Deleting...';
  const { data, error } = await client.rpc('delete_test_offer', { p_offer_id: id });
  if (error) {
    button.disabled = false;
    button.textContent = 'Delete Test Offer';
    setCommerceStatus(`Could not delete the test offer. ${error.message || error}`);
    return;
  }
  await refreshCommerceAdmin();
  setCommerceStatus(`Deleted ${Number(data?.deleted_offers) || 0} test offer${Number(data?.deleted_offers) === 1 ? '' : 's'}${Number(data?.deleted_orders) ? ` and ${Number(data.deleted_orders)} linked test order${Number(data.deleted_orders) === 1 ? '' : 's'}` : ''}.`);
}

async function deleteAllTestOffers() {
  const client = getAdminClient();
  if (!client) return;
  const confirmation = window.prompt('This permanently deletes every TEST offer and only linked orders separately marked TEST. Real offers, real orders, and customer accounts are preserved. Type DELETE ALL TEST OFFERS to continue.');
  if (confirmation !== 'DELETE ALL TEST OFFERS') {
    if (confirmation !== null) setCommerceStatus('Delete All Test Offers canceled: confirmation text did not match.');
    return;
  }
  const button = document.getElementById('deleteAllTestOffers');
  if (button) {
    button.disabled = true;
    button.textContent = 'Deleting Test Offers...';
  }
  const { data, error } = await client.rpc('delete_all_test_offers');
  if (button) {
    button.disabled = false;
    button.textContent = 'Delete All Test Offers';
  }
  if (error) {
    setCommerceStatus(`Could not delete test offers. ${error.message || error}`);
    return;
  }
  await refreshCommerceAdmin();
  setCommerceStatus(`Deleted ${Number(data?.deleted_offers) || 0} test offers${Number(data?.deleted_orders) ? ` and ${Number(data.deleted_orders)} linked test orders` : ''}. Real records were preserved.`);
}

async function deleteCommerceRecord(button) {
  const client = window.getMvpluxSupabaseClient?.();
  const type = button?.dataset?.deleteCommerce;
  const id = button?.dataset?.id;
  const table = type === 'order' ? 'order_requests' : '';

  if (!client || !table || !id) return;

  const label = `test ${type}`;
  if (button.dataset.confirmDelete !== 'true') {
    button.dataset.confirmDelete = 'true';
    button.textContent = 'Click Again To Delete';
    setCommerceStatus(`Ready to delete this ${label}. Click the same delete button one more time to confirm.`);
    setTimeout(() => {
      if (button.dataset.confirmDelete === 'true') {
        button.dataset.confirmDelete = 'false';
        button.textContent = 'Delete Test Record';
      }
    }, 6000);
    return;
  }

  button.disabled = true;
  button.textContent = 'Deleting...';

  const { error } = await client.from(table).delete().eq('id', id).eq('is_test', true);
  if (error) {
    button.disabled = false;
    button.textContent = 'Delete Test Record';
    setCommerceStatus('Could not delete yet. Run the admin delete SQL in Supabase, then try again.');
    return;
  }

  setCommerceStatus(`Deleted ${label}.`);
  refreshCommerceAdmin();
}

function handleCommerceAdminClick(event) {
  const briefButton = event.target.closest?.('[data-generate-custom-order-brief]');
  if (briefButton) {
    generateCustomOrderDesignBrief(briefButton);
    return;
  }
  const offerButton = event.target.closest?.('[data-offer-action]');
  if (offerButton) {
    updateAdminOffer(offerButton);
    return;
  }

  const orderStatusButton = event.target.closest?.('[data-order-status]');
  if (orderStatusButton) {
    updateOrderStatus(orderStatusButton);
    return;
  }

  const moveBackButton = event.target.closest?.('[data-order-move-back]');
  if (moveBackButton) {
    moveOrderBack(moveBackButton);
    return;
  }

  const confirmPaymentButton = event.target.closest?.('[data-confirm-offer-payment]');
  if (confirmPaymentButton) {
    confirmOfferPayment(confirmPaymentButton);
    return;
  }

  const testOfferButton = event.target.closest?.('[data-delete-test-offer]');
  if (testOfferButton) {
    deleteTestOffer(testOfferButton);
    return;
  }

  const button = event.target.closest?.('[data-delete-commerce]');
  if (!button) return;
  deleteCommerceRecord(button);
}

async function confirmOfferPayment(button) {
  const client = getAdminClient();
  const id = button?.dataset?.id;
  if (!client || !id || !window.confirm('Confirm that payment was received? This creates exactly one related order.')) return;
  button.disabled = true;
  button.textContent = 'Confirming...';
  const { data, error } = await client.rpc('confirm_offer_payment', { p_offer_id: id });
  if (error) {
    button.disabled = false;
    button.textContent = 'Mark Payment Confirmed';
    setCommerceStatus(`Could not confirm the payment. ${error.message || error}`);
    return;
  }
  setCommerceStatus(data?.created
    ? 'Payment confirmed. The offer moved to Paid and one New Order was created.'
    : 'Payment was already confirmed; the existing related order was preserved.');
  refreshCommerceAdmin();
}

async function updateOrderStatus(button) {
  const client = window.getMvpluxSupabaseClient?.();
  const id = button?.dataset?.id;
  const nextStatus = button?.dataset?.orderStatus;
  if (!client || !id) return;

  if (button?.dataset?.confirmOrderPayment === 'true' && !window.confirm('Confirm that this payment was received in your account? The order will move to New Orders and can then start production. A customer saying they paid does not count as money received.')) return;
  if (nextStatus === 'archived' && !window.confirm('Archive this order? The complete order record and history will be preserved.')) return;
  if (nextStatus === 'rejected' && !window.confirm('Reject this order and prepare an apology email? The order and its history will be preserved. Your email app will open after rejection; review the message and press Send yourself. This does not issue a refund automatically.')) return;

  button.disabled = true;
  button.textContent = 'Saving...';
  const { error } = await client.rpc('admin_update_order_status', {
    p_order_id: id,
    p_status: nextStatus
  });

  if (error) {
    button.disabled = false;
    button.textContent = 'Try Again';
    setCommerceStatus(`Could not update the order. ${error.message || error}`);
    return;
  }

  setCommerceStatus(button?.dataset?.confirmOrderPayment === 'true'
    ? 'Payment confirmed. The order is now in New Orders and can start production.'
    : nextStatus === 'rejected'
    ? 'Order rejected and preserved in Rejected Orders. The apology was prepared in your email app; review it and press Send. No refund was issued automatically.'
    : nextStatus === 'awaiting_payment'
    ? 'Order moved to Awaiting Payment. Start Production stays blocked until payment is confirmed.'
    : `Order moved to ${nextStatus.replace(/_/g, ' ')}.`);
  if (nextStatus === 'rejected' && button.dataset.apologyEmail) window.location.href = button.dataset.apologyEmail;
  refreshCommerceAdmin();
  if (adminCustomOrdersLoaded) loadAdminCustomOrderRequests();
}

async function moveOrderBack(button) {
  const client = window.getMvpluxSupabaseClient?.();
  const id = button?.dataset?.id;
  const choice = button.closest('.admin-commerce-card')?.querySelector('[data-order-move-back-choice]')?.value;
  const labels = {
    awaiting_payment: 'Awaiting Payment',
    new: 'New Orders',
    in_production: 'In Production',
    shipped: 'Shipped'
  };
  if (!client || !id || !choice) return;
  const label = labels[choice] || choice;
  const prompt = choice === 'awaiting_payment'
    ? 'Move this order back to Awaiting Payment? Start Production stays blocked until you confirm the payment was received.'
    : choice === 'new'
    ? 'Move this order back to New Orders? Start Production will be available from that column.'
    : `Move this order back to ${label}?`;
  if (!window.confirm(prompt)) return;
  button.disabled = true;
  button.textContent = 'Saving...';
  const { error } = await client.rpc('admin_update_order_status', {
    p_order_id: id,
    p_status: choice
  });
  if (error) {
    button.disabled = false;
    button.textContent = 'Move Back';
    setCommerceStatus(`Could not move the order back. ${error.message || error}`);
    return;
  }
  setCommerceStatus(choice === 'awaiting_payment'
    ? 'Order moved back to Awaiting Payment. Start Production stays blocked until payment is confirmed.'
    : `Order moved back to ${label}.`);
  refreshCommerceAdmin();
  if (adminCustomOrdersLoaded) loadAdminCustomOrderRequests();
}

async function refreshCommerceAdmin() {
  const offerLists = {
    pending: document.getElementById('adminOffersPending'),
    countered: document.getElementById('adminOffersCountered'),
    accepted: document.getElementById('adminOffersAccepted'),
    paid: document.getElementById('adminOffersPaid'),
    declined: document.getElementById('adminOffersDeclined'),
    expired: document.getElementById('adminOffersExpired'),
    archived: document.getElementById('adminOffersArchived')
  };
  const orderLists = {
    awaiting_payment: document.getElementById('adminOrdersAwaitingPayment'),
    new: document.getElementById('adminOrdersNew'),
    in_production: document.getElementById('adminOrdersProduction'),
    shipped: document.getElementById('adminOrdersShipped'),
    completed: document.getElementById('adminOrdersCompleted'),
    rejected: document.getElementById('adminOrdersRejected'),
    archived: document.getElementById('adminOrdersArchived')
  };
  const client = window.getMvpluxSupabaseClient?.();

  if (Object.values(offerLists).some((list) => !list) || Object.values(orderLists).some((list) => !list)) return;
  if (!client) {
    setCommerceStatus('Orders could not be loaded.');
    const technical = document.getElementById('commerceTechnicalDetails');
    if (technical) technical.textContent = 'The website connection is not available in this browser session.';
    return;
  }

  setCommerceStatus('Loading orders and offers...');
  Object.values(orderLists).forEach((list) => { list.innerHTML = commerceEmptyMarkup('Loading orders...'); });
  Object.values(offerLists).forEach((list) => { list.innerHTML = commerceEmptyMarkup('Loading offers...'); });

  try {
    await client.rpc('expire_stale_member_offers');
  } catch (_) {
    // The Orders page remains usable until the offer-expiration migration is applied.
  }

  const [ordersResponse, offersResponse] = await Promise.all([
    client.from('order_requests').select('*').order('created_at', { ascending: false }).limit(25),
    client.from('offers').select('*').order('created_at', { ascending: false }).limit(25)
  ]);

  if (ordersResponse.error || offersResponse.error) {
    adminCommerceLoaded = false;
    setCommerceStatus('Orders could not be loaded.');
    Object.values(orderLists).forEach((list) => { list.innerHTML = commerceEmptyMarkup('Orders could not be loaded.'); });
    Object.values(offerLists).forEach((list) => { list.innerHTML = commerceEmptyMarkup('Offers could not be loaded.'); });
    const technical = document.getElementById('commerceTechnicalDetails');
    if (technical) technical.textContent = ordersResponse.error?.message || offersResponse.error?.message || 'Connection failed.';
    return;
  }

  adminCommerceLoaded = true;

  adminOfferHistoryById = new Map();
  let historyError = null;
  if (offersResponse.data?.length) {
    const historyResponse = await client
      .from('offer_messages')
      .select('*')
      .in('offer_id', offersResponse.data.map((offer) => offer.id))
      .order('created_at', { ascending: true });
    historyError = historyResponse.error;
    (historyResponse.data || []).forEach((event) => {
      if (!adminOfferHistoryById.has(event.offer_id)) adminOfferHistoryById.set(event.offer_id, []);
      adminOfferHistoryById.get(event.offer_id).push(event);
    });
  }

  const offersByQueue = { pending: [], countered: [], accepted: [], paid: [], declined: [], expired: [], archived: [] };
  (offersResponse.data || []).forEach((offer) => {
    const status = adminOfferEffectiveStatus(offer);
    const queue = status === 'pending'
      ? 'pending'
      : ['countered', 'buyer_countered'].includes(status)
      ? 'countered'
      : ['accepted', 'accepted_awaiting_payment', 'payment_pending', 'payment_submitted'].includes(status)
      ? 'accepted'
      : ['paid', 'completed'].includes(status)
      ? 'paid'
      : status === 'declined'
      ? 'declined'
      : status === 'expired'
      ? 'expired'
      : 'archived';
    offersByQueue[queue].push(offer);
  });
  Object.entries(offerLists).forEach(([queue, list]) => {
    list.innerHTML = offersByQueue[queue].length
      ? offersByQueue[queue].map(offerCardMarkup).join('')
      : commerceEmptyMarkup(queue === 'pending' ? 'No new offers right now.' : `No ${queue.replace(/_/g, ' ')} offers right now.`);
  });

  const ordersByQueue = { awaiting_payment: [], new: [], in_production: [], shipped: [], completed: [], rejected: [], archived: [] };
  (ordersResponse.data || []).forEach((order) => {
    const status = order.status === 'sent_to_production' ? 'in_production' : String(order.status || 'new');
    const queue = Object.prototype.hasOwnProperty.call(ordersByQueue, status) ? status : 'new';
    ordersByQueue[queue].push(order);
  });
  Object.entries(orderLists).forEach(([queue, list]) => {
    list.innerHTML = ordersByQueue[queue].length
      ? ordersByQueue[queue].map(orderCardMarkup).join('')
      : commerceEmptyMarkup(queue === 'awaiting_payment' ? 'No orders are awaiting payment.' : queue === 'new' ? 'No new orders right now.' : `No ${queue.replace(/_/g, ' ')} orders right now.`);
  });
  await hydrateCustomOrderReferences();
  await hydrateCustomOrderMessages();

  setCommerceStatus(`Loaded ${ordersResponse.data?.length || 0} orders and ${offersResponse.data?.length || 0} offers.${historyError ? ' Some conversation details are temporarily unavailable.' : ''}`);
  const technical = document.getElementById('commerceTechnicalDetails');
  if (technical) technical.textContent = historyError?.message || 'Connection is working.';
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function parseAdminHeight(value) {
  return window.MVPLUX_PRICING.parseHeight(value);
}

function formatAdminMoney(price) {
  return Number.isFinite(price) ? `$${price.toFixed(2)}` : 'Enter a valid height';
}

function calculateAdminOriginalPrice(height, settings = readPriceSettings()) {
  return window.MVPLUX_PRICING.calculateHeightPrice(height, settings);
}

function updateAdminOriginalPrice(form, settings = readPriceSettings()) {
  const output = form?.querySelector('.admin-original-price');
  if (!output) return;
  output.value = formatAdminMoney(calculateAdminOriginalPrice(form.querySelector('[name="originalHeight"]')?.value, settings));
}

function allAdminProducts() {
  const categoryCards = newAdminArchitectureEnabled()
    ? normalizedCategoryCardProducts()
    : adminProducts.map((product) => ({ ...product, categoryCard: true }));
  if (newAdminArchitectureEnabled()) {
    return [...categoryCards, ...Object.values(readAdminProducts()).filter((product) => product?.slug)];
  }
  const products = [
    ...categoryCards,
    ...adminCharacterProducts,
    ...readCustomProducts()
  ];
  const known = new Set(products.map((product) => product.slug));
  Object.values(readAdminProducts()).forEach((product) => {
    if (product?.slug && !known.has(product.slug)) products.push(product);
  });
  return products;
}

function creationCategoryMarkup() {
  const categories = newAdminArchitectureEnabled()
    ? Object.values(readAdminCategories())
    : window.MVPLUX_PRODUCT_CATEGORIES || [];
  return categories
    .filter((category) => category?.key)
    .sort((left, right) => Number(left.order || 0) - Number(right.order || 0))
    .map((category) => `<label><input name="categories" type="checkbox" value="${escapeAdminHtml(category.key)}"> ${escapeAdminHtml(category.title || category.label || category.key)}</label>`)
    .join('');
}

function createFormDisplaySettings(form) {
  const number = (name) => {
    const raw = form.elements.namedItem(name)?.value;
    return raw === '' || raw === undefined ? undefined : Number(raw);
  };
  return Object.fromEntries(Object.entries({
    backgroundImage: form.elements.namedItem('backgroundImage')?.value.trim() || undefined,
    backgroundPosition: form.elements.namedItem('backgroundPosition')?.value.trim() || 'center center',
    backgroundSizePercent: number('backgroundSizePercent'),
    backgroundWidthPercent: number('backgroundWidthPercent'),
    backgroundHeightPercent: number('backgroundHeightPercent'),
    standeeSizePercent: number('standeeSizePercent'),
    standeeLeftPercent: number('standeeLeftPercent'),
    standeeVerticalPercent: number('standeeVerticalPercent'),
    logoSizePercent: number('logoSizePercent'),
    logoVerticalPercent: number('logoVerticalPercent')
  }).filter(([, value]) => value !== undefined && value !== ''));
}

function parseCreationImageChoices(value = '') {
  return String(value || '').split(/\r?\n/).flatMap((line) => {
    const [label, ...pathParts] = line.split('|');
    const image = pathParts.join('|').trim();
    return image ? [{ label: label.trim() || 'Alternate image', image }] : [];
  });
}

function creationImageLabel(path = '') {
  const fileName = String(path).split('/').pop() || 'Image';
  return fileName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function creationImageFolder(path = '') {
  const parts = String(path).replace(/^images\//i, '').split('/').filter(Boolean);
  parts.pop();
  return parts.join(' / ') || 'Other Images';
}

function creationImageOptionsByFolder(paths = [], selectedPaths = new Set()) {
  const selected = selectedPaths instanceof Set ? selectedPaths : new Set([String(selectedPaths || '')]);
  const folders = new Map();
  paths.forEach((path) => {
    const folder = creationImageFolder(path);
    if (!folders.has(folder)) folders.set(folder, []);
    folders.get(folder).push(path);
  });
  return [...folders.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([folder, folderPaths]) => `<optgroup label="${escapeAdminHtml(folder)}">${folderPaths
      .sort((left, right) => creationImageLabel(left).localeCompare(creationImageLabel(right)))
      .map((path) => `<option value="${escapeAdminHtml(path)}" ${selected.has(path) ? 'selected' : ''}>${escapeAdminHtml(creationImageLabel(path))}</option>`)
      .join('')}</optgroup>`)
    .join('');
}

let activeRepositoryFileSelect = null;
let activeRepositoryFolder = '';

function repositoryFilePickerKind(select) {
  return select?.dataset.repositoryFileKind
    || (select?.dataset.adminImagePicker === 'background' || select?.name === 'backgroundImage' ? 'background' : 'product');
}

function repositoryFilePickerSelectionLabel(select) {
  const values = [...(select?.selectedOptions || [])].map((option) => option.value).filter(Boolean);
  if (!values.length) {
    if (select?.hasAttribute('data-collection-grid-card-background-picker')) return 'No Background';
    return select?.multiple ? 'No images selected' : 'No image selected';
  }
  if (select?.multiple) return `${values.length} image${values.length === 1 ? '' : 's'} selected`;
  return values[0].replace(/^images\//i, '');
}

function refreshRepositoryFilePicker(select) {
  const output = select?.parentElement?.querySelector('[data-repository-file-selection]');
  if (output) output.textContent = repositoryFilePickerSelectionLabel(select);
}

function repositoryFileBrowserDialog() {
  let dialog = document.getElementById('adminRepositoryFileBrowser');
  if (dialog) return dialog;
  dialog = document.createElement('div');
  dialog.id = 'adminRepositoryFileBrowser';
  dialog.className = 'admin-repository-file-browser';
  dialog.hidden = true;
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-label', 'Choose repository image');
  dialog.innerHTML = `
    <div class="admin-repository-file-window">
      <div class="admin-repository-file-header">
        <div><strong>Choose Repository Image</strong><p>Open folders until you reach the images you want.</p></div>
        <button type="button" data-close-repository-browser>Close</button>
      </div>
      <nav class="admin-repository-breadcrumbs" data-repository-breadcrumbs aria-label="Current image folder"></nav>
      <div class="admin-repository-folder-contents" data-repository-folder-contents></div>
      <div class="admin-repository-file-actions"><button type="button" data-close-repository-browser>Done</button></div>
    </div>`;
  document.body.appendChild(dialog);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.closest('[data-close-repository-browser]')) {
      dialog.hidden = true;
      activeRepositoryFileSelect = null;
      return;
    }
    const folderButton = event.target.closest('[data-repository-folder]');
    if (folderButton) {
      activeRepositoryFolder = folderButton.dataset.repositoryFolder || '';
      renderRepositoryFileBrowser();
      return;
    }
    const fileButton = event.target.closest('[data-repository-file]');
    if (!fileButton || !activeRepositoryFileSelect) return;
    const path = fileButton.dataset.repositoryFile;
    const option = [...activeRepositoryFileSelect.options].find((item) => item.value === path);
    if (!option) return;
    if (activeRepositoryFileSelect.multiple) {
      option.selected = !option.selected;
      activeRepositoryFileSelect.dispatchEvent(new Event('input', { bubbles: true }));
      activeRepositoryFileSelect.dispatchEvent(new Event('change', { bubbles: true }));
      renderRepositoryFileBrowser();
    } else {
      activeRepositoryFileSelect.value = path;
      activeRepositoryFileSelect.dispatchEvent(new Event('input', { bubbles: true }));
      activeRepositoryFileSelect.dispatchEvent(new Event('change', { bubbles: true }));
      refreshRepositoryFilePicker(activeRepositoryFileSelect);
      dialog.hidden = true;
      activeRepositoryFileSelect = null;
    }
  });
  return dialog;
}

function renderRepositoryFileBrowser() {
  const dialog = repositoryFileBrowserDialog();
  const select = activeRepositoryFileSelect;
  if (!select) return;
  const paths = creationImageLibrary(repositoryFilePickerKind(select));
  const folderParts = activeRepositoryFolder ? activeRepositoryFolder.split('/') : [];
  const prefix = activeRepositoryFolder ? `${activeRepositoryFolder}/` : '';
  const childFolders = new Set();
  const files = [];
  paths.forEach((path) => {
    const relative = path.replace(/^images\//i, '');
    if (!relative.startsWith(prefix)) return;
    const remaining = relative.slice(prefix.length);
    if (remaining.includes('/')) childFolders.add(remaining.split('/')[0]);
    else files.push(path);
  });
  const breadcrumbs = [{ label: 'All Image Folders', path: '' }];
  folderParts.forEach((part, index) => breadcrumbs.push({ label: part, path: folderParts.slice(0, index + 1).join('/') }));
  dialog.querySelector('[data-repository-breadcrumbs]').innerHTML = breadcrumbs.map((crumb, index) => (
    `<button type="button" data-repository-folder="${escapeAdminHtml(crumb.path)}" ${index === breadcrumbs.length - 1 ? 'aria-current="page"' : ''}>${escapeAdminHtml(crumb.label)}</button>`
  )).join('<span aria-hidden="true">›</span>');
  const selected = new Set([...(select.selectedOptions || [])].map((option) => option.value));
  const folderMarkup = [...childFolders].sort((left, right) => left.localeCompare(right)).map((folder) => {
    const path = activeRepositoryFolder ? `${activeRepositoryFolder}/${folder}` : folder;
    return `<button type="button" class="admin-repository-folder" data-repository-folder="${escapeAdminHtml(path)}"><span aria-hidden="true">📁</span><strong>${escapeAdminHtml(folder)}</strong></button>`;
  }).join('');
  const fileMarkup = files.sort((left, right) => creationImageLabel(left).localeCompare(creationImageLabel(right))).map((path) => (
    `<button type="button" class="admin-repository-file ${selected.has(path) ? 'selected' : ''}" data-repository-file="${escapeAdminHtml(path)}"><span aria-hidden="true">▧</span><strong>${escapeAdminHtml(creationImageLabel(path))}</strong>${selected.has(path) ? '<em>Selected</em>' : ''}</button>`
  )).join('');
  dialog.querySelector('[data-repository-folder-contents]').innerHTML = `
    ${childFolders.size ? `<section><h4>Folders</h4><div class="admin-repository-folder-list">${folderMarkup}</div></section>` : ''}
    ${files.length ? `<section><h4>Images in This Folder</h4><div class="admin-repository-file-list">${fileMarkup}</div></section>` : ''}
    ${!childFolders.size && !files.length ? '<p class="admin-note">This folder does not contain any available images.</p>' : ''}`;
  refreshRepositoryFilePicker(select);
}

function ensureRepositorySelectOptions(select) {
  if (!select) return;
  const selected = select.value;
  const paths = creationImageLibrary(repositoryFilePickerKind(select));
  if (selected && !paths.includes(selected) && validatePublishImagePath(selected)) paths.unshift(selected);
  const existing = new Set([...select.options].map((option) => option.value));
  paths.forEach((path) => {
    if (existing.has(path)) return;
    const option = document.createElement('option');
    option.value = path;
    option.textContent = path.replace(/^images\//i, '');
    select.append(option);
  });
  if ([...select.options].some((option) => option.value === selected)) select.value = selected;
}

async function openRepositoryFileBrowser(select) {
  if (!select) return;
  if (!imageInventoryLoaded) await loadImageDraftInventory({ renderInbox: false });
  ensureRepositorySelectOptions(select);
  activeRepositoryFileSelect = select;
  activeRepositoryFolder = '';
  const dialog = repositoryFileBrowserDialog();
  dialog.hidden = false;
  renderRepositoryFileBrowser();
}

function attachRepositoryFilePicker(select, kind = '') {
  if (!select || select.dataset.repositoryFilePickerBound === 'true') return;
  select.dataset.repositoryFilePickerBound = 'true';
  if (kind) select.dataset.repositoryFileKind = kind;
  select.hidden = true;
  const controls = document.createElement('div');
  controls.className = 'admin-repository-file-picker';
  controls.innerHTML = `<button type="button" data-open-repository-browser>Open Image Folders</button><code data-repository-file-selection></code>`;
  select.insertAdjacentElement('afterend', controls);
  controls.querySelector('[data-open-repository-browser]').addEventListener('click', () => openRepositoryFileBrowser(select));
  select.addEventListener('change', () => refreshRepositoryFilePicker(select));
  refreshRepositoryFilePicker(select);
}

function attachRepositoryFilePickers(root = document) {
  root?.querySelectorAll?.('[data-admin-image-picker], .admin-product-visual-picker, [data-new-image-choice-path], [data-replace-image-choice-target], [data-product-showroom-background-picker], [data-collection-grid-card-background-picker]').forEach((select) => {
    attachRepositoryFilePicker(select, repositoryFilePickerKind(select));
  });
}

function creationImageLibrary(kind = 'product') {
  const values = new Set();
  const add = (path) => { if (validatePublishImagePath(String(path || ''))) values.add(String(path)); };
  if (kind === 'background') add(IMAGE_IMPORT_DEFAULT_BACKGROUND);
  allAdminProducts().forEach((product) => {
    if (kind === 'background') add(product.backgroundImage);
    else {
      add(product.cutoutImage);
      (product.imageChoices || []).forEach((choice) => add(choice.image || choice.src));
    }
  });
  Object.values(adminArchitectureState?.candidate?.categories || {}).forEach((category) => {
    if (kind === 'background') {
      add(category.card?.backgroundImage);
      add(category.displaySettings?.backgroundImage);
    } else add(category.card?.image);
  });
  if (kind !== 'background') imageDraftInventory.forEach((draft) => add(draft?.path));
  repositoryImagePaths.forEach(add);
  imageDraftInventory.forEach((draft) => add(draft?.path));
  return preferOrganizedRepositoryImagePaths([...values])
    .sort((left, right) => creationImageLabel(left).localeCompare(creationImageLabel(right)));
}

const COLLECTION_PRODUCT_IMAGE_FOLDERS = Object.freeze({
  sports: 'Sport Legends',
  'movie-characters': 'Movie Stars',
  'people-public-figures': 'People-PublicFigure',
  'music-artists': 'Music Artists',
  'faith-celebration': 'Faith Celebration',
  holiday: 'Holidays',
  'dinosaur-animal': 'Dinosaurs-Animals',
  'fan-requests': 'Fan Request',
  'video-game-fantasy': 'Game-Fantasy',
  'custom-other': 'Custom Request',
  'custom-photo': 'Custom Request',
  'small-party-packs': 'Party Packs'
});

function collectionFolderImportDefinitions() {
  const normalized = new Map([
    ...Object.values(adminArchitectureState?.candidate?.categories || {}),
    ...Object.values(readAdminCategories())
  ].filter((category) => category?.key && !category.parentKey).map((category) => [category.key, category]));
  const compatibility = new Map(adminProducts.map((product) => {
    const key = ADMIN_CATEGORY_CARD_MAP[product.slug];
    return [key, product];
  }).filter(([key]) => key));
  return Object.keys(COLLECTION_PRODUCT_IMAGE_FOLDERS).map((key, order) => {
    const category = normalized.get(key);
    const fallback = compatibility.get(key);
    return {
      key,
      title: category?.title || category?.label || fallback?.title || key,
      order: Number.isFinite(Number(category?.order)) ? Number(category.order) : order
    };
  }).sort((left, right) => left.order - right.order || left.title.localeCompare(right.title));
}

function selectedCollectionFolderImportKey() {
  return document.querySelector('[data-folder-import-collection]')?.value || 'movie-characters';
}

function collectionProductFolderGroups(paths = [], categoryKey = selectedCollectionFolderImportKey()) {
  const rootFolder = COLLECTION_PRODUCT_IMAGE_FOLDERS[categoryKey];
  if (!rootFolder) return [];
  const prefix = `images/${rootFolder}/`;
  const groups = new Map();
  (paths || []).forEach((path) => {
    const reference = String(path || '');
    if (!reference.startsWith(prefix) || !validatePublishImagePath(reference)) return;
    const relativeParts = reference.slice(prefix.length).split('/').filter(Boolean);
    if (relativeParts.length < 2) return;
    const directoryParts = relativeParts.slice(0, -1);
    const productFolderParts = directoryParts.length >= 2 ? directoryParts.slice(0, 2) : directoryParts;
    const folder = `${prefix}${productFolderParts.join('/')}`;
    if (!groups.has(folder)) groups.set(folder, []);
    groups.get(folder).push(reference);
  });
  return [...groups.entries()]
    .map(([folder, images]) => ({
      folder,
      title: folder.split('/').pop().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim(),
      images: [...new Set(images)].sort((left, right) => left.localeCompare(right))
    }))
    .sort((left, right) => left.folder.localeCompare(right.folder));
}

function preferredCollectionFolderMainImage(images = []) {
  const score = (path) => {
    const name = String(path || '').split('/').pop().toLowerCase();
    let value = 0;
    if (/no[\s_-]*background|nobackground|cutout|transparent/.test(name)) value += 100;
    if (/final|regular|highres|updated/.test(name)) value += 20;
    if (/white[\s_-]*background|whitebackground/.test(name)) value -= 35;
    else if (/background/.test(name)) value -= 20;
    if (/print|reference|mockup/.test(name)) value -= 60;
    return value;
  };
  return [...images].sort((left, right) => score(right) - score(left) || left.localeCompare(right))[0] || '';
}

function normalizedProductImageReferences(product = {}) {
  const resolveImagePath = window.MVPLUX_RESOLVE_REPOSITORY_IMAGE_PATH || ((path) => String(path || ''));
  return [product.cutoutImage, ...normalizeImageChoices(product.imageChoices).flatMap((choice) => [choice.image, choice.stage])]
    .filter(Boolean)
    .map((path) => resolveImagePath(path));
}

function normalizedProductFolder(folder = '') {
  return String(folder || '').trim().replace(/\/+$/, '');
}

function collectionFolderMatchingProductSlugs(folder, products = {}) {
  const normalizedFolder = normalizedProductFolder(folder);
  const explicitOwners = Object.entries(products || {})
    .filter(([, product]) => normalizedProductFolder(product?.repositoryImageFolder) === normalizedFolder)
    .map(([slug]) => slug);
  if (explicitOwners.length) return explicitOwners;

  const prefix = `${normalizedFolder}/`;
  const folderIdentity = makeSlug(normalizedFolder.split('/').pop() || '');
  return [...new Set(Object.entries(products || {})
    .filter(([slug, product]) => (
      normalizedProductImageReferences(product).some((path) => path.startsWith(prefix))
      || makeSlug(slug) === folderIdentity
      || makeSlug(product?.title || '') === folderIdentity
    ))
    .map(([slug]) => slug))];
}

function collectionFolderCategoryAssignments(folder, categoryKey, categories = readAdminCategories()) {
  const assigned = [categoryKey];
  const segment = folder.split('/')[2] || '';
  const identity = makeSlug(segment).replace(/s$/, '');
  const child = Object.values(categories || {}).find((category) => (
    category?.parentKey === categoryKey
    && [category.key, category.title].some((value) => makeSlug(value).replace(/s$/, '') === identity)
  ));
  if (child?.key) assigned.push(child.key);
  return [...new Set(assigned)];
}

function collectionFolderProductImportRows(categoryKey = selectedCollectionFolderImportKey()) {
  const products = readAdminProducts();
  return collectionProductFolderGroups(creationImageLibrary('product'), categoryKey).map((group) => {
    const matches = collectionFolderMatchingProductSlugs(group.folder, products);
    const existing = matches.length === 1 ? products[matches[0]] : null;
    const currentMain = existing && normalizedProductImageReferences({ cutoutImage: existing.cutoutImage })[0];
    const existingReferences = new Set(existing ? normalizedProductImageReferences(existing) : []);
    const newImages = existing ? group.images.filter((image) => !existingReferences.has(image)) : [...group.images];
    const ownsFolder = Boolean(existing && normalizedProductFolder(existing.repositoryImageFolder) === normalizedProductFolder(group.folder));
    const importKind = matches.length > 1
      ? 'conflict'
      : !existing
        ? 'new'
        : (!ownsFolder || newImages.length)
          ? 'revision'
          : 'synced';
    return {
      ...group,
      matches,
      existing,
      newImages,
      ownsFolder,
      importKind,
      matchingProducts: Object.fromEntries(matches.map((slug) => [slug, products[slug]])),
      mainImage: currentMain && group.images.includes(currentMain) ? currentMain : preferredCollectionFolderMainImage(group.images)
    };
  });
}

function setCollectionFolderImportStatus(message, state = '') {
  const status = document.querySelector('[data-collection-folder-import-status]');
  if (!status) return;
  status.textContent = message;
  status.dataset.state = state;
}

function renderCollectionFolderProductImporter() {
  const container = document.querySelector('[data-collection-folder-product-list]');
  if (!container) return;
  if (!imageInventoryLoaded) {
    container.innerHTML = '<p class="admin-note">Loading repository image folders…</p>';
    return;
  }
  const categoryKey = selectedCollectionFolderImportKey();
  const category = categoryDefinitionsForAdmin().find((entry) => entry.key === categoryKey);
  const collectionTitle = category?.title || category?.label || categoryKey;
  const rows = collectionFolderProductImportRows(categoryKey);
  const newRows = rows.filter((row) => row.importKind === 'new' || row.importKind === 'conflict');
  const revisionRows = rows.filter((row) => row.importKind === 'revision');
  const syncedCount = rows.filter((row) => row.importKind === 'synced').length;
  const rowMarkup = (row) => {
    const conflict = row.matches.length > 1;
    const destination = conflict
      ? `Conflict: ${row.matches.join(', ')}`
      : row.existing
        ? `Add ${row.newImages.length} new image version${row.newImages.length === 1 ? '' : 's'} to: ${row.existing.title || row.matches[0]}`
        : 'Create one new private Product draft';
    const integrationChoice = conflict
      ? `<label>Integrate folder into existing Product<select data-collection-folder-existing-product><option value="">Choose the Product that owns this folder…</option>${row.matches.map((slug) => `<option value="${escapeAdminHtml(slug)}">${escapeAdminHtml(row.matchingProducts?.[slug]?.title || slug)} (${escapeAdminHtml(slug)})</option>`).join('')}</select></label>`
      : '';
    return `<article class="admin-movie-folder-row" data-collection-product-folder="${escapeAdminHtml(row.folder)}" data-existing-product="${escapeAdminHtml(row.matches.length === 1 ? row.matches[0] : '')}" data-folder-conflict="${conflict}" data-folder-import-kind="${escapeAdminHtml(row.importKind)}">
      <label class="admin-review-select"><input type="checkbox" data-select-collection-product-folder ${conflict ? 'disabled' : ''}> ${row.existing ? 'Add revisions' : 'Create Product'}</label>
      <img src="${escapeAdminHtml(row.mainImage)}" alt="" data-collection-folder-preview loading="lazy">
      <div class="admin-review-summary"><strong>${escapeAdminHtml(row.title)}</strong><code>${escapeAdminHtml(row.folder)}</code><span>${row.images.length} image${row.images.length === 1 ? '' : 's'}</span><span class="${conflict ? 'admin-warning-message' : ''}">${escapeAdminHtml(destination)}</span></div>
      <label>Draft title<input type="text" data-collection-folder-title value="${escapeAdminHtml(row.existing?.title || row.title)}" ${row.existing ? 'readonly' : ''}></label>
      <label>Main Product image<select data-collection-folder-main-image>${row.images.map((image) => `<option value="${escapeAdminHtml(image)}" ${image === row.mainImage ? 'selected' : ''}>${escapeAdminHtml(creationImageLabel(image))}</option>`).join('')}</select></label>
      ${integrationChoice}
    </article>`;
  };
  const newMarkup = newRows.length
    ? `<h4>New Product Folders</h4><p class="admin-note">Only folders that are not already linked to a Product appear here.</p>${newRows.map(rowMarkup).join('')}`
    : `<p class="admin-empty-state">No new Product folders were found for ${escapeAdminHtml(collectionTitle)}.</p>`;
  const revisionMarkup = revisionRows.length
    ? `<details class="admin-folder-revisions"><summary>Product Image Revisions (${revisionRows.length})</summary><p class="admin-note">These folders already belong to Products. Select one only when you want to add its new image versions to that same Product.</p>${revisionRows.map(rowMarkup).join('')}</details>`
    : '';
  container.innerHTML = `${newMarkup}${revisionMarkup}${syncedCount ? `<p class="admin-note">${syncedCount} already-linked Product folder${syncedCount === 1 ? ' is' : 's are'} up to date and hidden from this list.</p>` : ''}`;
  setCollectionFolderImportStatus(`${newRows.length} new or unresolved folder${newRows.length === 1 ? '' : 's'}, ${revisionRows.length} Product revision${revisionRows.length === 1 ? '' : 's'}, and ${syncedCount} already up to date. Select the folders you want, choose each main image, then use Add Selected Products Live once.`, 'loaded');
}

async function importSelectedCollectionFolderProducts() {
  const categoryKey = selectedCollectionFolderImportKey();
  const selectedRows = [...document.querySelectorAll('[data-collection-product-folder]')]
    .filter((row) => row.querySelector('[data-select-collection-product-folder]')?.checked && row.dataset.folderConflict !== 'true');
  if (!selectedRows.length) {
    setCollectionFolderImportStatus('Select at least one Product folder first. A conflict must be connected to its existing Product before it can be selected.', 'error');
    return false;
  }
  setCollectionFolderImportStatus('Adding the selected folders as Products and saving them live…', 'saving-live');
  const latest = await fetchAuthoritativeAdminGlobal(['products', 'categories']);
  const products = latest.edits?.products || {};
  const categories = latest.edits?.categories || readAdminCategories();
  const groups = new Map(collectionProductFolderGroups(creationImageLibrary('product'), categoryKey).map((group) => [group.folder, group]));
  const now = new Date().toISOString();
  const operations = [];
  const failures = [];
  selectedRows.forEach((row) => {
    const group = groups.get(row.dataset.collectionProductFolder);
    const mainImage = row.querySelector('[data-collection-folder-main-image]')?.value || '';
    const latestMatches = group ? collectionFolderMatchingProductSlugs(group.folder, products) : [];
    const selectedExistingSlug = row.querySelector('[data-collection-folder-existing-product]')?.value || row.dataset.existingProduct || '';
    const existingSlug = selectedExistingSlug || (latestMatches.length === 1 ? latestMatches[0] : '');
    const existing = existingSlug ? products[existingSlug] : null;
    if (!group || !group.images.includes(mainImage)) {
      failures.push(row.dataset.collectionProductFolder || 'Unknown Product folder');
      return;
    }
    if (selectedExistingSlug && !products[selectedExistingSlug]) {
      failures.push(`${group.title} (the selected Product no longer exists; refresh and try again)`);
      return;
    }
    if (selectedExistingSlug && latestMatches.length && !latestMatches.includes(selectedExistingSlug)) {
      failures.push(`${group.title} (folder ownership changed on the server; refresh before importing)`);
      return;
    }
    if (!selectedExistingSlug && latestMatches.length > 1) {
      failures.push(`${group.title} (choose which existing Product owns this folder)`);
      return;
    }
    const folderChoices = group.images.filter((image) => image !== mainImage).map((image) => ({ label: creationImageLabel(image), image }));
    const folderAssignments = collectionFolderCategoryAssignments(group.folder, categoryKey, categories);
    if (existing) {
      const retainedChoices = normalizeImageChoices(existing.imageChoices).filter((choice) => !group.images.includes((window.MVPLUX_RESOLVE_REPOSITORY_IMAGE_PATH || ((path) => path))(choice.image)));
      operations.push({
        type: 'record', collectionKey: 'products', entryKey: existingSlug, baseRecord: existing,
        patch: {
          repositoryImageFolder: normalizedProductFolder(group.folder),
          cutoutImage: mainImage,
          imageChoices: normalizeImageChoices([...retainedChoices, ...folderChoices]),
          categories: [...new Set([...(existing.categories || []), ...folderAssignments])],
          updatedAt: now, draftStatus: 'ready', approvalStatus: 'approved'
        }
      });
      return;
    }
    const title = row.querySelector('[data-collection-folder-title]')?.value.trim() || group.title;
    let slug = makeSlug(title);
    if (products[slug] || operations.some((operation) => operation.entryKey === slug)) {
      failures.push(`${title} (the Product slug ${slug} already exists)`);
      return;
    }
    const product = buildNewProductRecord({
      slug, title, cutoutImage: mainImage, imageChoices: folderChoices,
      categories: folderAssignments, visible: true,
      approvalStatus: 'approved', createdAt: now
    });
    product.repositoryImageFolder = normalizedProductFolder(group.folder);
    operations.push(newProductRecordOperation(product));
  });
  if (failures.length) {
    setCollectionFolderImportStatus(`Nothing was saved. Review: ${failures.join('; ')}.`, 'error');
    return false;
  }
  const result = await saveAdminCollectionOperations(operations);
  if (!result.ok) {
    setCollectionFolderImportStatus(adminLastSaveError || 'Product folder import failed. Nothing was published.', 'error');
    return false;
  }
  const productIds = [...new Set(operations.map((operation) => `product:${operation.entryKey}`))];
  const published = await saveLiveChangeIds(
    productIds,
    `${operations.length} Product folder${operations.length === 1 ? '' : 's'} added from ${categoryKey}`,
    document.querySelector('[data-collection-folder-import-status]'),
    { workingStateCurrent: true }
  );
  if (!published) return false;
  setCollectionFolderImportStatus(`LIVE — ${operations.length} Product folder${operations.length === 1 ? '' : 's'} added without creating duplicate Products.`, 'published');
  renderAdminProducts();
  renderCollectionFolderProductImporter();
  return true;
}

function setupCollectionFolderProductImporter() {
  const importer = document.getElementById('collectionFolderProductImporter');
  if (!importer || importer.dataset.bound === 'true') return;
  importer.dataset.bound = 'true';
  const collectionSelect = importer.querySelector('[data-folder-import-collection]');
  const definitions = collectionFolderImportDefinitions();
  collectionSelect.innerHTML = definitions.map((category) => `<option value="${escapeAdminHtml(category.key)}" ${category.key === 'movie-characters' ? 'selected' : ''}>${escapeAdminHtml(category.title || category.label || category.key)}</option>`).join('');
  importer.addEventListener('toggle', () => { if (importer.open) renderCollectionFolderProductImporter(); });
  collectionSelect.addEventListener('change', renderCollectionFolderProductImporter);
  importer.querySelector('[data-refresh-collection-folder-products]')?.addEventListener('click', async () => {
    await loadImageDraftInventory({ renderInbox: false });
    renderCollectionFolderProductImporter();
  });
  importer.querySelector('[data-select-safe-collection-folders]')?.addEventListener('click', () => {
    importer.querySelectorAll('[data-folder-import-kind="new"] [data-select-collection-product-folder]:not(:disabled)').forEach((input) => { input.checked = true; });
  });
  importer.querySelector('[data-import-collection-folder-products]')?.addEventListener('click', importSelectedCollectionFolderProducts);
  importer.addEventListener('change', (event) => {
    if (event.target.matches('[data-collection-folder-existing-product]')) {
      const row = event.target.closest('[data-collection-product-folder]');
      const checkbox = row?.querySelector('[data-select-collection-product-folder]');
      if (row && checkbox) {
        row.dataset.existingProduct = event.target.value;
        row.dataset.folderConflict = event.target.value ? 'resolved' : 'true';
        checkbox.disabled = !event.target.value;
        checkbox.checked = Boolean(event.target.value);
      }
      return;
    }
    if (!event.target.matches('[data-collection-folder-main-image]')) return;
    const row = event.target.closest('[data-collection-product-folder]');
    const preview = row?.querySelector('[data-collection-folder-preview]');
    if (preview) preview.src = event.target.value;
  });
}

function productVisualOptionsMarkup(kind, selected = '') {
  const selectedPath = String(selected || '').trim();
  const paths = creationImageLibrary(kind);
  if (selectedPath && !paths.includes(selectedPath) && validatePublishImagePath(selectedPath)) paths.unshift(selectedPath);
  const prompt = kind === 'background'
    ? '<option value="">Use Default / Clean Showroom Background</option>'
    : '<option value="">Choose a Product / Standee Image</option>';
  return prompt + creationImageOptionsByFolder(paths, new Set(selectedPath ? [selectedPath] : []));
}

function populateCreationImagePickers(form) {
  form?.querySelectorAll('[data-admin-image-picker]').forEach((select) => {
    const multiple = select.multiple;
    const selected = new Set([...select.selectedOptions].map((option) => option.value).filter(Boolean));
    const kind = select.dataset.adminImagePicker === 'background' ? 'background' : 'product';
    const prompt = select.dataset.adminImagePicker === 'background'
      ? '<option value="">Use the clean showroom background</option>'
      : multiple ? '' : '<option value="">Choose an image…</option>';
    select.innerHTML = prompt + creationImageOptionsByFolder(creationImageLibrary(kind), selected);
    refreshRepositoryFilePicker(select);
  });
}

function creationSelectedImageChoices(formData) {
  const choices = formData.getAll('imageChoicePicker').map((image) => ({ label: creationImageLabel(image), image: String(image) }));
  return [...choices, ...parseCreationImageChoices(formData.get('imageChoices'))]
    .filter((choice, index, items) => choice.image && items.findIndex((item) => item.image === choice.image) === index);
}

function buildNewProductRecord({ slug, title, description = '', funFact = '', originalHeight = '', priceOverride, cutoutImage, backgroundImage = IMAGE_IMPORT_DEFAULT_BACKGROUND, imageChoices = [], categories = [], visible = true, logoVisible = false, displayOverrides = {}, approvalStatus = 'draft', createdAt = new Date().toISOString() } = {}) {
  const productSlug = makeSlug(slug || title);
  const price = priceOverride === '' || priceOverride === undefined ? undefined : Number(priceOverride);
  const normalizedCategories = productCategoriesWithRequiredMainCollections(categories);
  return {
    slug: productSlug,
    custom: true,
    title: String(title || '').trim(),
    description: String(description || '').trim(),
    funFact: String(funFact || '').trim(),
    originalHeight: String(parseAdminHeight(originalHeight) || adminDefaultMerchandiseHeight()),
    ...(Number.isFinite(price) && price >= 0 ? { priceOverride: price } : {}),
    cutoutImage: String(cutoutImage || '').trim(),
    backgroundImage: String(backgroundImage || IMAGE_IMPORT_DEFAULT_BACKGROUND).trim(),
    imageChoices: normalizeImageChoices(imageChoices).filter((choice) => choice.image !== String(cutoutImage || '').trim()),
    categories: normalizedCategories,
    visible: Boolean(visible),
    logoVisible: Boolean(logoVisible),
    categoryOrder: Object.fromEntries(normalizedCategories.map((category) => [category, 999])),
    productOrder: 999,
    displayOverrides,
    createdAt,
    updatedAt: createdAt,
    draftStatus: approvalStatus === 'approved' ? 'ready' : 'draft',
    approvalStatus
  };
}

function newProductRecordOperation(product) {
  return { type: 'record', collectionKey: 'products', entryKey: product.slug, baseRecord: undefined, patch: product };
}

function syncGeneratedCreationValue(form, fieldName) {
  const field = form.elements.namedItem(fieldName);
  const title = form.elements.namedItem('title')?.value || '';
  if (!field) return;
  const generated = makeSlug(title);
  if (!field.value || field.value === field.dataset.generatedValue) field.value = generated === 'custom-card' && !title.trim() ? '' : generated;
  field.dataset.generatedValue = field.value;
}

function renderNewProductPreview(form) {
  const preview = form.querySelector('[data-create-product-preview]');
  if (!preview) return;
  const image = form.elements.namedItem('cutoutImage')?.value.trim() || 'images/Sport Legends/Basketball/Kobe/KB1nobackground.png';
  const background = form.elements.namedItem('backgroundImage')?.value.trim() || IMAGE_IMPORT_DEFAULT_BACKGROUND;
  const title = form.elements.namedItem('title')?.value.trim() || 'Example Standee';
  const description = form.elements.namedItem('description')?.value.trim() || 'Your product description will appear here.';
  const selectedCategory = form.querySelector('[name="categories"]:checked')?.closest('label')?.textContent.trim() || 'New Collection';
  const size = Number(form.elements.namedItem('standeeSizePercent')?.value || 63);
  const left = 50 + Number(form.elements.namedItem('standeeLeftPercent')?.value || 0);
  const vertical = 18 - Number(form.elements.namedItem('standeeVerticalPercent')?.value || 0);
  const logoSize = Number(form.elements.namedItem('logoSizePercent')?.value || 82);
  const logoVertical = Number(form.elements.namedItem('logoVerticalPercent')?.value || -4);
  const logoVisible = Boolean(form.elements.namedItem('logoVisible')?.checked);
  const backgroundPosition = form.elements.namedItem('backgroundPosition')?.value || 'center center';
  preview.innerHTML = `<article class="admin-builder-product-card">
    <p class="admin-builder-category">${escapeAdminHtml(selectedCategory)}</p>
    <h4>${escapeAdminHtml(title)}</h4><p>${escapeAdminHtml(description)}</p>
    <div class="admin-preview-stage" style="background-image:url('${escapeAdminHtml(background)}');background-position:${escapeAdminHtml(backgroundPosition)}">
      ${logoVisible ? `<img class="admin-preview-logo" src="images/FrontPageWeb/Herobackgroundparts-logowords.png" alt="" style="width:${logoSize}%;top:${logoVertical}%">` : ''}
      <img class="admin-preview-cutout" src="${escapeAdminHtml(image)}" alt="Product preview" style="height:${size}%;left:${left}%;bottom:${vertical}%">
      <div class="admin-preview-choice-row"><span>Original</span><span>Custom Size</span></div>
    </div>
  </article>`;
}

function renderNewCategoryPreview(form) {
  const preview = form.querySelector('[data-create-category-preview]');
  if (!preview) return;
  const image = form.elements.namedItem('cardImage')?.value.trim() || 'images/Sport Legends/Basketball/Kobe/KB1nobackground.png';
  const background = form.elements.namedItem('cardBackgroundImage')?.value.trim() || IMAGE_IMPORT_DEFAULT_BACKGROUND;
  const title = form.elements.namedItem('title')?.value.trim() || 'Example Collection';
  const description = form.elements.namedItem('description')?.value.trim() || 'A short description of this collection appears here.';
  const presentation = window.MVPLUX_CATEGORY_PRESENTATION.resolveCategoryPresentation({
    key: '__new-category__', title, description,
    card: { image, backgroundImage: background },
    displaySettings: createFormDisplaySettings(form)
  }, { mode: 'draft', defaultBackground: IMAGE_IMPORT_DEFAULT_BACKGROUND, globalDisplaySettings: {} });
  const layout = window.MVPLUX_CATEGORY_PRESENTATION.resolveCategoryCardLayout(presentation);
  preview.innerHTML = `<article class="product-card admin-master-category-card admin-category-placement-preview">
    <div class="product-stage-preview admin-category-storefront-stage admin-category-preview-stage">
      <span class="category-background-layer admin-category-preview-background" style="background-image:url('${escapeAdminHtml(background)}');background-position:${escapeAdminHtml(layout.backgroundPosition)};transform:${layout.backgroundTransform}" aria-hidden="true"></span>
      <img class="product-cutout" src="${escapeAdminHtml(image)}" alt="Category preview" style="height:${layout.imageSizePercent}%;left:${layout.imageLeftPercent}%;bottom:${layout.imageBottomPercent}%">
    </div>
    <h3><span class="product-title-link">${escapeAdminHtml(title)}</span></h3><p class="product-description">${escapeAdminHtml(description)}</p><span class="admin-button admin-button-primary">View Collection</span>
  </article>`;
}

function setCreationStatus(form, message, state = '') {
  const status = form?.querySelector('.admin-status');
  if (!status) return;
  status.textContent = message;
  status.dataset.state = state;
}

async function requestAdminContentSuggestion(form, action, button) {
  if (button.dataset.aiBusy === 'true') return;
  button.dataset.aiBusy = 'true';
  button.disabled = true;
  const client = getAdminClient();
  const projectUrl = window.MVPLUX_SUPABASE?.url;
  const status = form.querySelector('[data-ai-status], .admin-status, [data-image-draft-status]');
  if (!client?.auth || !projectUrl) {
    if (status) status.textContent = 'AI suggestions are unavailable. You can continue entering text manually.';
    button.disabled = false;
    delete button.dataset.aiBusy;
    return;
  }
  const originalText = button.textContent;
  button.textContent = 'Thinking…';
  if (status) status.textContent = 'Preparing an editable suggestion…';
  let timeout = 0;
  try {
    const { data, error: sessionError } = await client.auth.getSession();
    if (sessionError) throw sessionError;
    const token = data?.session?.access_token;
    if (!token) throw new Error('Sign in as Admin to use optional AI suggestions.');
    const formData = new FormData(form);
    const existingProductSlug = String(formData.get('parentProductSlug') || formData.get('productSlug') || form.dataset.slug || '');
    const existingProduct = effectiveAdminProduct(existingProductSlug);
    const existingCategory = readAdminCategories()[String(form.dataset.categoryEdit || '')];
    const controller = new AbortController();
    timeout = window.setTimeout(() => controller.abort(), 45_000);
    const response = await fetch(`${projectUrl}/functions/v1/admin-content-assistant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, apikey: window.MVPLUX_SUPABASE?.publishableKey || '' },
      body: JSON.stringify({
        action,
        identity: String(formData.get('subjectIdentity') || ''),
        // Routine text assistance is deliberately text-only. Sending large repository
        // images through the Edge Function consumed unnecessary Supabase egress.
        imagePath: '',
        category: formData.getAll('categories').join(', ') || productCategoryNames(existingProduct) || existingCategory?.title || '',
        context: {
          title: String(formData.get('title') || existingProduct?.title || ''),
          description: String(formData.get('description') || existingProduct?.description || ''),
          funFact: String(formData.get('funFact') || existingProduct?.funFact || ''),
          originalHeight: String(formData.get('originalHeight') || existingProduct?.originalHeight || ''),
          existingProduct: existingProduct ? {
            slug: existingProduct.slug,
            title: existingProduct.title,
            description: existingProduct.description,
            funFact: existingProduct.funFact,
            originalHeight: existingProduct.originalHeight,
            categories: existingProduct.categories,
            imageChoices: existingProduct.imageChoices
          } : null,
          existingCategory: existingCategory ? {
            key: existingCategory.key,
            title: existingCategory.title,
            description: existingCategory.description,
            funFact: existingCategory.funFact
          } : null
        }
      }),
      signal: controller.signal
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || result.message || `AI request failed (HTTP ${response.status}).`);
    const canSuggestOriginalHeight = Boolean(form.elements.namedItem('originalHeight'))
      && (!formData.has('imageDestination') || formData.get('imageDestination') === 'create-product');
    const fieldNames = ['fillAll', 'improve'].includes(action)
      ? ['title', 'description', 'funFact', ...(action === 'fillAll' && canSuggestOriginalHeight ? ['originalHeight'] : [])]
      : [action];
    const populatedFields = fieldNames.filter((fieldName) => form.elements.namedItem(fieldName)?.value.trim());
    if (action === 'fillAll' && populatedFields.length
      && !window.confirm(`Replace the current title, description, fun fact${canSuggestOriginalHeight ? ', and original height' : ''} with the new AI suggestions?`)) return;
    fieldNames.forEach((fieldName) => {
      const field = form.elements.namedItem(fieldName);
      const suggestion = String(result[fieldName] || '').trim();
      if (!field || !suggestion) return;
      if (action !== 'fillAll' && field.value.trim() && !window.confirm(`Replace the current ${fieldName === 'funFact' ? 'fun fact' : fieldName} with this suggestion?`)) return;
      field.value = suggestion;
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    if (status) status.textContent = 'Suggestion added for review. Nothing was saved.';
  } catch (error) {
    const message = error?.name === 'AbortError' ? 'The AI request timed out. Try again.' : error?.message || error;
    if (status) status.textContent = `AI suggestion unavailable: ${message}. Manual entry still works.`;
  } finally {
    if (timeout) window.clearTimeout(timeout);
    button.disabled = false;
    button.textContent = originalText;
    delete button.dataset.aiBusy;
  }
}

function bindAdminAiAssistance(root = document) {
  if (root.documentElement?.dataset.adminAiBound) return;
  if (root.documentElement) root.documentElement.dataset.adminAiBound = 'true';
  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-ai-suggest]');
    const form = button?.closest('form');
    if (!button || !form) return;
    requestAdminContentSuggestion(form, button.dataset.aiSuggest, button);
  });
}

function resetNewProductCreationForm(form) {
  form.reset();
  form.querySelector('[name="backgroundPosition"]').value = 'center center';
  populateCreationImagePickers(form);
  syncGeneratedCreationValue(form, 'slug');
  renderNewProductPreview(form);
}

async function saveNewProductFromForm(form, approvalStatus, { resetAfterSave = true } = {}) {
  const formData = new FormData(form);
  const slug = makeSlug(formData.get('slug') || formData.get('title'));
  if (!slug || !formData.get('title') || !formData.get('cutoutImage')) {
    setCreationStatus(form, 'Add the title, slug, and main image.', 'error');
    return false;
  }
  const latest = await fetchAuthoritativeAdminGlobal(['products', 'customProducts']);
  if (latest.edits?.products?.[slug]) {
    setCreationStatus(form, 'That slug already belongs to an existing product.', 'error');
    return false;
  }
  const categories = formData.getAll('categories');
  const product = buildNewProductRecord({
    slug, title: formData.get('title'), description: formData.get('description'), funFact: formData.get('funFact'),
    originalHeight: formData.get('originalHeight'), priceOverride: formData.get('priceOverride'), cutoutImage: formData.get('cutoutImage'),
    backgroundImage: formData.get('backgroundImage'), imageChoices: creationSelectedImageChoices(formData), categories,
    visible: formData.has('visible'), logoVisible: formData.has('logoVisible'), displayOverrides: createFormDisplaySettings(form), approvalStatus
  });
  setCreationStatus(form, 'Saving…', 'saving');
  const result = await saveAdminCollectionOperations([newProductRecordOperation(product)]);
  if (!result.ok) {
    setCreationStatus(form, adminLastSaveError || 'Save failed — your values remain on screen.', 'error');
    return false;
  }
  form.dataset.lastCreatedSlug = slug;
  form.dataset.lastCreatedPage = (readAdminCategories()[categories[0]]?.page || 'index.html');
  form.querySelector('[data-open-created-product]').disabled = false;
  setCreationStatus(form, approvalStatus === 'approved' ? 'Unpublished Changes' : 'Draft saved privately.', 'saved');
  if (resetAfterSave) resetNewProductCreationForm(form);
  renderAdminProducts();
  return true;
}

async function saveNewCategoryFromForm(form, approvalStatus) {
  const formData = new FormData(form);
  const key = makeSlug(formData.get('key') || formData.get('title'));
  if (!key || !formData.get('title')) {
    setCreationStatus(form, 'Add the category title and key.', 'error');
    return false;
  }
  if (approvalStatus === 'approved' && !String(formData.get('cardImage') || '').trim()) {
    setCreationStatus(form, 'Choose a Category image before publishing.', 'error');
    return false;
  }
  const latest = await fetchAuthoritativeAdminGlobal(['categories']);
  const candidateIdentity = { key, title: String(formData.get('title') || ''), page: String(formData.get('page') || '').trim() || `category.html?category=${encodeURIComponent(key)}` };
  const existingCategories = { ...(adminArchitectureState?.candidate?.categories || {}), ...(latest.edits?.categories || {}) };
  const equivalents = adminStateUtils.findEquivalentCategories(existingCategories, candidateIdentity);
  if (equivalents.length) {
    const existing = equivalents[0];
    const notice = document.getElementById('adminCategoryDuplicateNotice');
    if (notice) {
      notice.hidden = false;
      notice.innerHTML = `<strong>A similar Category already exists.</strong><p>${escapeAdminHtml(existing.title || existing.key)} — <code>${escapeAdminHtml(existing.key)}</code></p><div class="admin-panel-actions"><button type="button" data-open-existing-category="${escapeAdminHtml(existing.key)}">Open Existing</button><button type="button" data-cancel-new-category>Cancel New Category</button></div>`;
    }
    setCreationStatus(form, 'A similar Category already exists. Open the existing Category or cancel the new Category.', 'error');
    return false;
  }
  const now = new Date().toISOString();
  const category = {
    key,
    title: String(formData.get('title')).trim(),
    description: String(formData.get('description') || '').trim(),
    funFact: String(formData.get('funFact') || '').trim(),
    page: String(formData.get('page') || '').trim() || `category.html?category=${encodeURIComponent(key)}`,
    visible: formData.has('visible'),
    homepageVisible: formData.has('homepageVisible'),
    order: Number(formData.get('order') || 999),
    card: {
      title: '',
      description: '',
      image: String(formData.get('cardImage') || '').trim(),
      backgroundImage: String(formData.get('cardBackgroundImage') || '').trim(),
      visible: formData.has('homepageVisible'),
      order: Number(formData.get('order') || 999)
    },
    displaySettings: createFormDisplaySettings(form),
    createdAt: now,
    updatedAt: now,
    draftStatus: approvalStatus === 'approved' ? 'ready' : 'draft',
    approvalStatus
  };
  setCreationStatus(form, 'Saving…', 'saving');
  const result = await saveAdminCollectionOperations([
    { type: 'record', collectionKey: 'categories', entryKey: key, baseRecord: undefined, patch: category },
    { type: 'membership', collectionKey: 'deletedCategories', entryKey: key, present: false, baseValues: latest.edits?.deletedCategories || [] }
  ]);
  if (!result.ok) {
    setCreationStatus(form, adminLastSaveError || 'Save failed — your values remain on screen.', 'error');
    return false;
  }
  form.dataset.lastCreatedPage = category.page;
  form.querySelector('[data-open-created-category]').disabled = false;
  setCreationStatus(form, approvalStatus === 'approved' ? 'Unpublished Changes' : 'Draft saved privately.', 'saved');
  form.reset();
  form.querySelector('[name="backgroundPosition"]').value = 'center center';
  renderNewCategoryPreview(form);
  renderAdminProducts();
  return true;
}

function setupAdminCreationWorkspace() {
  const section = document.getElementById('products');
  const productForm = document.getElementById('createProductForm');
  const categoryForm = document.getElementById('createCategoryForm');
  if (!productForm || !categoryForm) return;
  const categoryMount = document.getElementById('adminCategoryBuilderMount');
  if (categoryMount && categoryForm.parentElement !== categoryMount) categoryMount.appendChild(categoryForm);
  productForm.querySelector('[data-create-product-categories]').innerHTML = creationCategoryMarkup();
  populateCreationImagePickers(productForm);
  attachRepositoryFilePickers(productForm);
  setupCollectionFolderProductImporter();
  if (!imageInventoryLoaded) loadImageDraftInventory({ renderInbox: false }).catch((error) => {
    setCreationStatus(productForm, `The full repository image list could not be loaded. ${error?.message || error}`, 'error');
  });
  populateNewCategoryVisualPickers(categoryForm);
  [productForm, categoryForm].forEach((form) => {
    const enabled = normalizedAdminStateAvailable();
    form.querySelectorAll('button[type="submit"]').forEach((button) => { button.disabled = !enabled; });
    const availability = form.querySelector('[data-builder-availability]');
    if (availability) availability.textContent = enabled
      ? 'Saved privately — customers cannot see this until you publish.'
      : 'Preview available. Open Advanced to finish activating the private Admin architecture before saving.';
  });
  if (section) section.dataset.architectureReady = String(newAdminArchitectureEnabled());
  if (productForm.dataset.creationBound) {
    renderNewProductPreview(productForm);
    renderNewCategoryPreview(categoryForm);
    return;
  }
  productForm.dataset.creationBound = 'true';
  categoryForm.dataset.creationBound = 'true';
  productForm.addEventListener('input', (event) => {
    if (event.target.name === 'title') syncGeneratedCreationValue(productForm, 'slug');
    renderNewProductPreview(productForm);
  });
  categoryForm.addEventListener('input', (event) => {
    if (event.target.name === 'title') syncGeneratedCreationValue(categoryForm, 'key');
    renderNewCategoryPreview(categoryForm);
  });
  productForm.querySelector('[data-preview-new-product]')?.addEventListener('click', () => renderNewProductPreview(productForm));
  productForm.querySelector('[data-publish-new-product]')?.addEventListener('click', () => publishNewProductFromForm(productForm));
  categoryForm.querySelector('[data-preview-new-category]')?.addEventListener('click', () => renderNewCategoryPreview(categoryForm));
  categoryForm.querySelector('[data-publish-new-category]')?.addEventListener('click', () => publishNewCategoryFromForm(categoryForm));
  productForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!newAdminArchitectureEnabled()) {
      setCreationStatus(productForm, 'Open Advanced to activate the private Admin architecture before saving.', 'error');
      return;
    }
    saveNewProductFromForm(productForm, event.submitter?.value === 'approve' ? 'approved' : 'draft');
  });
  categoryForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!newAdminArchitectureEnabled()) {
      setCreationStatus(categoryForm, 'Open Advanced to activate the private Admin architecture before saving.', 'error');
      return;
    }
    saveNewCategoryFromForm(categoryForm, event.submitter?.value === 'approve' ? 'approved' : 'draft');
  });
  productForm.querySelector('[data-open-created-product]')?.addEventListener('click', () => {
    if (productForm.dataset.lastCreatedSlug) window.open(adminProductPreviewUrl(productForm.dataset.lastCreatedSlug), '_blank', 'noopener');
  });
  categoryForm.querySelector('[data-open-created-category]')?.addEventListener('click', () => {
    if (categoryForm.dataset.lastCreatedPage) window.open(categoryForm.dataset.lastCreatedPage, '_blank', 'noopener');
  });
  productForm.addEventListener('reset', () => setTimeout(() => {
    populateCreationImagePickers(productForm);
    syncGeneratedCreationValue(productForm, 'slug');
    renderNewProductPreview(productForm);
  }));
  categoryForm.addEventListener('reset', () => setTimeout(() => {
    populateNewCategoryVisualPickers(categoryForm);
    syncGeneratedCreationValue(categoryForm, 'key');
    renderNewCategoryPreview(categoryForm);
  }));
  renderNewProductPreview(productForm);
  renderNewCategoryPreview(categoryForm);
}

function makeSlug(title) {
  return (title || 'custom-card').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom-card';
}

async function createCustomProduct() {
  const title = document.getElementById('newProductTitle')?.value.trim() || 'Custom Standee';
  const products = readCustomProducts();
  const slug = makeSlug(title);
  if (products.some((product) => product.slug === slug) || [...adminProducts, ...adminCharacterProducts].some((product) => product.slug === slug)) {
    setStatus('A card with that name already exists.');
    return;
  }

  const product = {
    slug,
    custom: true,
    title,
    description: 'New custom standee card.',
    originalHeight: 72,
    cutoutImage: 'images/Sport Legends/Basketball/Kobe/KB1nobackground.png',
    backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg',
    categories: [],
    visible: false,
    categoryOrder: {}
  };
  const result = await saveAdminCollectionOperations([{
    type: 'record', collectionKey: 'customProducts', identityKey: 'slug', entryKey: slug,
    baseRecord: undefined, patch: product
  }]);
  if (!result.ok) return;
  renderAdminProducts();
  setStatus('Card created and saved live.');
}

async function archiveProduct(slug) {
  const baseValues = readArchivedProducts();
  const result = await saveAdminArchiveMembership(slug, true, baseValues);
  if (!result.ok) return;
  renderAdminProducts();
  setStatus('Card saved for later live.');
}

async function restoreProduct(slug) {
  const baseValues = readArchivedProducts();
  const result = await saveAdminArchiveMembership(slug, false, baseValues);
  if (!result.ok) return;
  renderAdminProducts();
  setStatus('Card restored.');
}

async function deleteProduct(slug) {
  if (!window.confirm('Delete this product record? Its image file will not be deleted.')) return;
  const isCustom = readCustomProducts().some((product) => product.slug === slug);
  const products = readAdminProducts();
  delete products[slug];
  const patch = { products };
  if (isCustom) patch.customProducts = readCustomProducts().filter((product) => product.slug !== slug);
  patch.deletedProducts = [...new Set([...readDeletedProducts(), slug])];
  if (!await saveProductWorkflowPatch(patch)) return;
  renderAdminProducts();
  setStatus('Product deletion saved privately. Its image file was not changed. Publish the Product deletion when ready.');
}

function updateProductBulkDeleteControls() {
  const toggle = document.getElementById('bulkSelectProducts');
  const remove = document.getElementById('deleteSelectedProducts');
  const status = document.getElementById('productBulkDeleteStatus');
  const count = selectedProductDeletionSlugs.size;
  if (toggle) {
    toggle.setAttribute('aria-pressed', String(productBulkSelectionMode));
    toggle.textContent = productBulkSelectionMode ? 'Cancel Bulk Select' : 'Bulk Select';
  }
  if (remove) {
    remove.hidden = !productBulkSelectionMode;
    remove.disabled = count === 0;
    remove.textContent = count ? `Delete ${count} Selected Product${count === 1 ? '' : 's'}` : 'Delete Selected Products';
  }
  if (status) {
    status.hidden = !productBulkSelectionMode;
    status.textContent = count
      ? `${count} Product${count === 1 ? '' : 's'} selected. Physical image files will remain available for the Product you keep.`
      : 'Select only duplicate Product records you no longer need. Product image files will not be deleted.';
  }
}

function toggleProductBulkSelection() {
  productBulkSelectionMode = !productBulkSelectionMode;
  if (!productBulkSelectionMode) selectedProductDeletionSlugs.clear();
  renderAdminProducts();
  updateProductBulkDeleteControls();
}

async function deleteSelectedProducts() {
  const slugs = [...selectedProductDeletionSlugs].filter((slug) => Boolean(slug));
  if (!slugs.length) return;
  if (!window.confirm(`Delete ${slugs.length} selected Product record${slugs.length === 1 ? '' : 's'}? Physical image files will not be deleted. The deletion remains private until you choose Save Live.`)) return;

  const products = readAdminProducts();
  const customProducts = readCustomProducts();
  const knownProducts = new Set(allAdminProducts().filter((product) => !product.categoryCard).map((product) => product.slug));
  const deletions = slugs.filter((slug) => knownProducts.has(slug));
  deletions.forEach((slug) => delete products[slug]);
  const deletionSet = new Set(deletions);
  const patch = {
    products,
    customProducts: customProducts.filter((product) => !deletionSet.has(product.slug)),
    deletedProducts: [...new Set([...readDeletedProducts(), ...deletions])]
  };
  if (!deletions.length || !await saveProductWorkflowPatch(patch)) return;

  selectedProductDeletionSlugs.clear();
  productBulkSelectionMode = false;
  renderAdminProducts();
  updateProductBulkDeleteControls();
  setStatus(`${deletions.length} Product deletion${deletions.length === 1 ? '' : 's'} saved privately in one batch. Physical image files were not changed. Use Save Live when you want customers to see the cleanup.`);
}

async function returnProductToDraft(slug) {
  const customProducts = readCustomProducts();
  const product = customProducts.find((item) => item.slug === slug);
  if (!product?.cutoutImage) {
    setStatus('Only approved custom products with a repository image can return to Draft.');
    return;
  }
  if (!window.confirm(`Return ${product.title} to New Images Waiting for Setup? The image file will not be changed.`)) return;

  const imageDrafts = readImageDraftEdits();
  imageDrafts[product.cutoutImage] = {
    path: product.cutoutImage,
    purpose: 'new-product',
    title: product.title || '',
    slug: product.slug || '',
    description: product.description || '',
    originalHeight: String(product.originalHeight || ''),
    backgroundImage: product.backgroundImage || '',
    categories: Array.isArray(product.categories) ? [...product.categories] : []
  };
  const configuredImagePaths = readImageDraftPaths('configuredImagePaths').filter((path) => path !== product.cutoutImage);
  const products = readAdminProducts();
  delete products[slug];
  const savedForLaterProducts = readArchivedProducts().filter((item) => item !== slug);
  const saved = await saveProductWorkflowPatch({
    customProducts: customProducts.filter((item) => item.slug !== slug),
    products,
    savedForLaterProducts,
    configuredImagePaths,
    imageDrafts
  });
  if (!saved) return;
  renderAdminProducts();
  renderImageDrafts();
  setStatus('Product returned to Draft. The physical image file was preserved.');
}

function productPreviewMarkup(value) {
  const title = value.title || 'Product Card';
  const description = value.description || '';
  const cutoutImage = value.cutoutImage || '';
  const backgroundImage = value.backgroundImage || 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg';
  const cutoutHeight = value.cutoutHeight || '63';
  const cutoutLeft = value.cutoutLeft || '50';
  const cutoutBottom = value.cutoutBottom || '21';
  const logoWidth = value.logoWidth || '82';
  const logoTop = value.logoTop || '-4';
  const logoVisible = value.logoVisible !== false;
  const backgroundPosition = value.stageBackgroundPosition || 'center center';

  return `
    <div class="admin-card-preview">
      <h4>${title}</h4>
      <p>${description}</p>
      <div class="admin-preview-stage" style="background-image: url('${backgroundImage}'); background-position: ${backgroundPosition};">
        ${logoVisible ? `<img class="admin-preview-logo" src="images/FrontPageWeb/Herobackgroundparts-logowords.png" alt="" style="width: ${logoWidth}%; top: ${logoTop}%;">` : ''}
        ${cutoutImage ? `<img class="admin-preview-cutout" src="${cutoutImage}" alt="" style="height: ${cutoutHeight}%; left: ${cutoutLeft}%; bottom: ${cutoutBottom}%;"><button class="admin-resize-handle admin-cutout-resize" type="button" aria-label="Resize standee"></button>` : '<span class="admin-preview-no-product-image">No Product Image Selected</span>'}
        ${logoVisible ? '<button class="admin-resize-handle admin-logo-resize" type="button" aria-label="Resize logo"></button>' : ''}
        <div class="admin-preview-choice-row">
          <span>Original</span>
          <span>Custom Size</span>
        </div>
      </div>
    </div>
  `;
}

function updateProductPreview(form) {
  const preview = form.querySelector('.admin-card-preview-wrap');
  if (!preview) return;

  const formData = new FormData(form);
  preview.innerHTML = productPreviewMarkup({
    title: formData.get('title').trim(),
    description: formData.get('description').trim(),
    cutoutImage: formData.get('cutoutImage').trim(),
    backgroundImage: formData.get('backgroundImage').trim(),
    cutoutHeight: formData.get('cutoutHeight').trim(),
    cutoutLeft: formData.get('cutoutLeft').trim(),
    cutoutBottom: formData.get('cutoutBottom').trim(),
    logoWidth: formData.get('logoWidth').trim(),
    logoTop: formData.get('logoTop').trim(),
    logoVisible: formData.has('logoVisible'),
    stageBackgroundPosition: formData.get('stageBackgroundPosition').trim()
  });
  attachPreviewControls(form);
}

function updateFieldValue(form, name, value) {
  const field = form.querySelector(`[name="${name}"]`);
  if (!field) return;
  field.value = String(Math.round(value));
  field.dispatchEvent(new Event('input', { bubbles: true }));
}

function syncPreviewFromFields(form) {
  const stage = form.querySelector('.admin-preview-stage');
  const cutout = form.querySelector('.admin-preview-cutout');
  const logo = form.querySelector('.admin-preview-logo');
  const cutoutHandle = form.querySelector('.admin-cutout-resize');
  const logoHandle = form.querySelector('.admin-logo-resize');
  const backgroundImage = form.querySelector('[name="backgroundImage"]')?.value.trim();
  const cutoutImage = form.querySelector('[name="cutoutImage"]')?.value.trim();
  const backgroundPosition = form.querySelector('[name="stageBackgroundPosition"]')?.value.trim() || 'center center';
  const cutoutHeight = form.querySelector('[name="cutoutHeight"]')?.value || '63';
  const cutoutLeft = form.querySelector('[name="cutoutLeft"]')?.value || '50';
  const cutoutBottom = form.querySelector('[name="cutoutBottom"]')?.value || '21';
  const logoWidth = form.querySelector('[name="logoWidth"]')?.value || '82';
  const logoTop = form.querySelector('[name="logoTop"]')?.value || '-4';
  const logoVisible = form.querySelector('[name="logoVisible"]')?.checked !== false;

  form.querySelectorAll('[data-product-visual-value]').forEach((output) => {
    const field = form.querySelector(`[name="${CSS.escape(output.dataset.productVisualValue)}"]`);
    if (field) output.textContent = `${field.value}%`;
  });

  if (stage && backgroundImage) {
    stage.style.backgroundImage = `url("${backgroundImage}")`;
    stage.style.backgroundPosition = backgroundPosition;
  }

  if (cutout && cutoutImage) {
    cutout.src = cutoutImage;
    cutout.style.height = `${cutoutHeight}%`;
    cutout.style.left = `${cutoutLeft}%`;
    cutout.style.bottom = `${cutoutBottom}%`;
  }

  if (logo) {
    logo.hidden = !logoVisible;
    logo.style.width = `${logoWidth}%`;
    logo.style.top = `${logoTop}%`;
  }

  if (cutoutHandle) {
    cutoutHandle.style.left = `${clamp(Number(cutoutLeft) + 15, 8, 94)}%`;
    cutoutHandle.style.bottom = `${clamp(Number(cutoutBottom) + Number(cutoutHeight) * 0.18, 8, 84)}%`;
  }

  if (logoHandle) {
    logoHandle.hidden = !logoVisible;
    logoHandle.style.left = `${clamp(50 + Number(logoWidth) / 2 - 4, 12, 94)}%`;
    logoHandle.style.top = `${clamp(Number(logoTop) + 7, 2, 40)}%`;
  }
}

function attachPreviewControls(form) {
  const preview = form.querySelector('.admin-preview-stage');
  const cutout = form.querySelector('.admin-preview-cutout');
  const logo = form.querySelector('.admin-preview-logo');
  const cutoutHandle = form.querySelector('.admin-cutout-resize');
  const logoHandle = form.querySelector('.admin-logo-resize');
  if (!preview || preview.dataset.controlsReady) return;

  preview.dataset.controlsReady = 'true';
  if (cutout) cutout.title = 'Drag to move. Drag gold corner to resize.';
  if (logo) logo.title = 'Drag logo vertically. Drag gold corner to resize.';
  if (cutoutHandle) cutoutHandle.title = 'Drag to resize standee.';
  if (logoHandle) logoHandle.title = 'Drag to resize logo.';

  syncPreviewFromFields(form);

  const dragTarget = (event, target) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const move = (moveEvent) => {
      const rect = preview.getBoundingClientRect();
      const xPercent = ((moveEvent.clientX - rect.left) / rect.width) * 100;
      const bottomPercent = ((rect.bottom - moveEvent.clientY) / rect.height) * 100;

      if (target === 'cutout') {
        updateFieldValue(form, 'cutoutLeft', clamp(xPercent, 0, 100));
        updateFieldValue(form, 'cutoutBottom', clamp(bottomPercent, 0, 60));
      } else {
        updateFieldValue(form, 'logoTop', clamp(((moveEvent.clientY - rect.top) / rect.height) * 100, -20, 40));
      }
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
  };

  cutout?.addEventListener('pointerdown', (event) => dragTarget(event, 'cutout'));
  logo?.addEventListener('pointerdown', (event) => dragTarget(event, 'logo'));

  const resizeTarget = (event, name, min, max, baseValue, direction = 1) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const startY = event.clientY;
    const field = form.querySelector(`[name="${name}"]`);
    const startValue = parseFloat(field?.value || baseValue);
    const move = (moveEvent) => {
      const delta = ((startY - moveEvent.clientY) / preview.getBoundingClientRect().height) * 100 * direction;
      updateFieldValue(form, name, clamp(startValue + delta, min, max));
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
  };

  cutoutHandle?.addEventListener('pointerdown', (event) => resizeTarget(event, 'cutoutHeight', 30, 100, 63));
  logoHandle?.addEventListener('pointerdown', (event) => resizeTarget(event, 'logoWidth', 30, 100, 82));

  cutout?.addEventListener('wheel', (event) => {
    event.preventDefault();
    const field = form.querySelector('[name="cutoutHeight"]');
    const current = parseFloat(field.value || '63');
    updateFieldValue(form, 'cutoutHeight', clamp(current + (event.deltaY < 0 ? 2 : -2), 30, 100));
  });

  logo?.addEventListener('wheel', (event) => {
    event.preventDefault();
    const field = form.querySelector('[name="logoWidth"]');
    const current = parseFloat(field.value || '82');
    updateFieldValue(form, 'logoWidth', clamp(current + (event.deltaY < 0 ? 2 : -2), 30, 100));
  });
}

function collectProductFormData(form, dirtyFields = form?._adminDirtyFields || new Set()) {
  const formData = new FormData(form);
  const base = allAdminProducts().find((product) => product.slug === form.dataset.slug) || {};
  const current = { ...base, ...(readAdminProducts()[form.dataset.slug] || {}) };
  const patch = {};
  const textFields = ['title', 'description', 'funFact', 'cutoutImage', 'backgroundImage', 'originalHeight', 'priceOverride', 'cutoutHeight', 'cutoutLeft', 'cutoutBottom', 'logoWidth', 'logoTop', 'stageBackgroundPosition'];
  textFields.forEach((field) => {
    if (dirtyFields.has(field)) patch[field] = String(formData.get(field) || '').trim();
  });
  if (Object.prototype.hasOwnProperty.call(patch, 'originalHeight')) {
    patch.originalHeight = String(parseAdminHeight(patch.originalHeight) || adminDefaultMerchandiseHeight());
  }
  if (Object.prototype.hasOwnProperty.call(patch, 'priceOverride')) {
    patch.priceOverride = patch.priceOverride === '' ? null : Number(patch.priceOverride);
  }
  if (dirtyFields.has('categories')) patch.categories = current.categoryCard ? [] : productCategoriesWithRequiredMainCollections(formData.getAll('categories'));
  if (dirtyFields.has('visible')) patch.visible = current.categoryCard ? current.visible !== false : formData.has('visible');
  if (dirtyFields.has('logoVisible')) patch.logoVisible = formData.has('logoVisible');
  return patch;
}

async function saveProductForm(
  form,
  message = 'DRAFT SAVED — PRIVATE. Use Save Live when customers should see the saved work.',
  { approvalStatus = 'draft' } = {}
) {
  let patch = collectProductFormData(form);
  if (approvalStatus === 'approved' && (Object.keys(patch).length || form._adminBaseRecord?.approvalStatus !== 'approved')) {
    patch = { ...patch, draftStatus: 'ready', approvalStatus: 'approved', updatedAt: new Date().toISOString() };
  }
  if (!Object.keys(patch).length) {
    setProductSaveState(form, 'DRAFT SAVED — PRIVATE', 'saved');
    setStatus('No product fields have changed.');
    return true;
  }
  const savedVersions = new Map(Object.keys(patch).map((field) => [field, form._adminDirtyVersions?.get(field) || 0]));
  let result;
  const categoryKey = newAdminArchitectureEnabled() ? ADMIN_CATEGORY_CARD_MAP[form.dataset.slug] : '';
  if (categoryKey) {
    const rootPatch = Object.fromEntries(Object.entries(patch).filter(([field]) => ['title', 'description'].includes(field)));
    const cardFieldMap = { cutoutImage: 'image', backgroundImage: 'backgroundImage', visible: 'visible' };
    const cardPatch = Object.fromEntries(Object.entries(patch).flatMap(([field, value]) => cardFieldMap[field] ? [[cardFieldMap[field], value]] : []));
    const displayFieldMap = {
      stageBackgroundPosition: 'backgroundPosition',
      cutoutHeight: 'standeeSizePercent',
      cutoutLeft: 'standeeLeftPercent',
      cutoutBottom: 'standeeVerticalPercent',
      logoWidth: 'logoSizePercent',
      logoTop: 'logoVerticalPercent'
    };
    const displayPatch = Object.fromEntries(Object.entries(patch).flatMap(([field, value]) => displayFieldMap[field] ? [[displayFieldMap[field], value === '' ? null : Number(value)]] : []));
    const latestCategory = readAdminCategories()[categoryKey] || {};
    const lifecyclePatch = {
      updatedAt: new Date().toISOString(),
      draftStatus: 'ready',
      approvalStatus
    };
    const operations = [];
    if (Object.keys(rootPatch).length) operations.push({
      type: 'record', collectionKey: 'categories', entryKey: categoryKey,
      baseRecord: latestCategory,
      patch: { ...rootPatch, ...lifecyclePatch }
    });
    if (Object.keys(cardPatch).length) operations.push({
      type: 'record', collectionKey: 'categories', entryKey: categoryKey,
      baseRecord: latestCategory,
      patch: { card: { ...(latestCategory.card || {}), ...cardPatch }, ...lifecyclePatch }
    });
    if (Object.keys(displayPatch).length) operations.push({
      type: 'record', collectionKey: 'categories', entryKey: categoryKey,
      baseRecord: latestCategory,
      patch: { displaySettings: { ...(latestCategory.displaySettings || {}), ...displayPatch }, ...lifecyclePatch }
    });
    const saved = await saveAdminCollectionOperations(operations);
    result = saved.ok ? { ok: true, record: { ...(form._adminBaseRecord || {}), ...patch } } : saved;
  } else {
    result = await saveAdminProductFieldPatch(form.dataset.slug, patch, form._adminBaseRecord || {}, form);
  }
  if (!result.ok) return false;
  form._adminBaseRecord = structuredClone(result.record || { ...(form._adminBaseRecord || {}), ...patch });
  Object.keys(patch).forEach((field) => {
    if ((form._adminDirtyVersions?.get(field) || 0) === savedVersions.get(field)) form._adminDirtyFields?.delete(field);
  });
  form.querySelector('[data-product-save-conflict]')?.remove();
  renderAdminExportPreview();
  if (form._adminDirtyFields?.size) {
    setProductSaveState(form, `UNSAVED CHANGES — ${[...form._adminDirtyFields].join(', ')}`, 'unsaved');
    setStatus('Earlier fields saved; newer edits are still unsaved.');
  } else {
    setStatus(message);
  }
  return true;
}

function productDirtyFieldForControl(field) {
  if (!field?.name || field.name === 'activeCategory' || field.matches('[type="file"]')) return '';
  if (field.name === 'categories') return 'categories';
  return field.name;
}

function markProductFieldDirty(form, fieldName) {
  if (!form || !fieldName) return;
  form._adminDirtyFields = form._adminDirtyFields || new Set();
  form._adminDirtyVersions = form._adminDirtyVersions || new Map();
  form._adminDirtyVersions.set(fieldName, (form._adminDirtyVersions.get(fieldName) || 0) + 1);
  form._adminDirtyFields.add(fieldName);
  setProductSaveState(form, `UNSAVED CHANGES — ${[...form._adminDirtyFields].join(', ')}`, 'unsaved');
}

async function handleImageUpload(fileInput, targetInput, form) {
  const file = fileInput.files?.[0];
  if (!file || !targetInput) return;
  fileInput.value = '';
  setProductSaveState(form, 'Local files are not embedded. Add the file to images/, then choose it through Image Inbox.', 'draft');
  setStatus('Image not saved. Add the file to the repository images/ folder, open Image Inbox, and assign the repository path. Embedded Base64 images are blocked.');
}

function renderExtraImages() {
  const container = document.getElementById('adminExtraImages');
  if (!container) return;

  const saved = readExtraImages();
  const grouped = extraImageItems.reduce((groups, item) => {
    groups[item.group] = groups[item.group] || [];
    groups[item.group].push(item);
    return groups;
  }, {});

  container.innerHTML = Object.entries(grouped).map(([group, items]) => `
    <div class="admin-extra-image-group">
      <h3>${group}</h3>
      <div class="admin-extra-image-grid">
        ${items.map((item) => {
          const src = saved[item.key] || item.fallback;
          return `
            <div class="admin-extra-image-card" data-extra-image="${item.key}">
              <img src="${src}" alt="">
              <strong>${item.label}</strong>
              <input class="admin-long-path" type="text" value="${src}" readonly>
              <input type="file" accept="image/*">
              <button type="button" data-reset-extra-image="${item.key}">Reset</button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.admin-extra-image-card').forEach((card) => {
    const key = card.dataset.extraImage;
    const input = card.querySelector('input[type="file"]');
    input?.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;

      setStatus('Loading image...');
      try {
        const dataUrl = await resizeImageFile(file);
        const images = readExtraImages();
        const result = await saveAdminExtraImagePatch(key, dataUrl, images[key]);
        if (!result.ok) {
          setStatus('Error — image was not saved.');
          return;
        }
        card.querySelector('img').src = dataUrl;
        card.querySelector('.admin-long-path').value = dataUrl;
        setStatus('Image saved live.');
      } catch (error) {
        setStatus('That image could not be loaded. Try another image file.');
      }
    });
  });

  container.querySelectorAll('[data-reset-extra-image]').forEach((button) => {
    button.addEventListener('click', async () => {
      if (!window.confirm('Clear this image edit and go back to the original image?')) return;
      const images = readExtraImages();
      const key = button.dataset.resetExtraImage;
      const result = await saveAdminExtraImagePatch(key, undefined, images[key], true);
      if (!result.ok) {
        setStatus('Error — image reset was not saved.');
        return;
      }
      renderExtraImages();
      setStatus('Image reset and saved live.');
    });
  });
}

function renderSavedProducts() {
  const container = document.getElementById('savedProducts');
  if (!container) return;

  const archived = readArchivedProducts();
  if (!archived.length) {
    container.innerHTML = '';
    return;
  }

  const bySlug = Object.fromEntries(allAdminProducts().map((product) => [product.slug, product]));
  container.innerHTML = `
    <div class="admin-saved-box">
      <h3>Saved for Later</h3>
      <div class="admin-saved-list">
        ${archived.map((slug) => `
          <button type="button" data-restore-slug="${slug}">Restore ${bySlug[slug]?.title || slug}</button>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('[data-restore-slug]').forEach((button) => {
    button.addEventListener('click', () => restoreProduct(button.dataset.restoreSlug));
  });
}

function productPlacementSummary(product, categories = readAdminCategories()) {
  if (!product) return { active: [], dormant: [], hidden: false };
  if (product.visible === false) return { active: [], dormant: [], hidden: true };
  const assigned = new Set(product.categories || []);
  const active = [];
  const dormant = [];
  assigned.forEach((key) => {
    const category = categories?.[key];
    if (!category) {
      dormant.push(`${key} (section no longer exists)`);
      return;
    }
    if (category.visible === false) {
      dormant.push(`${category.title || key} (section is hidden)`);
      return;
    }
    if (category.parentKey) {
      const parent = categories?.[category.parentKey];
      if (!assigned.has(category.parentKey)) {
        dormant.push(`${category.title || key} (needs ${parent?.title || category.parentKey})`);
        return;
      }
      if (parent?.visible === false) {
        dormant.push(`${category.title || key} (${parent.title || category.parentKey} is hidden)`);
        return;
      }
      active.push(`${parent?.title || category.parentKey} → ${category.title || key}`);
      return;
    }
    active.push(category.title || key);
  });
  return { active, dormant, hidden: false };
}

function productDisplayLocationsContent(product, label) {
  if (!product) return `<p><strong>${escapeAdminHtml(label)}:</strong> Not saved there yet.</p>`;
  const placement = productPlacementSummary(product);
  const image = String(product.cutoutImage || '').trim();
  return `<div class="admin-product-location-state">
    <p><strong>${escapeAdminHtml(label)}:</strong> ${placement.hidden ? 'Hidden from customer sections.' : (placement.active.length ? escapeAdminHtml(placement.active.join(' · ')) : 'Not appearing in any active Collection or Subcollection.')}</p>
    ${placement.dormant.length ? `<p class="admin-product-location-warning"><strong>Not displaying:</strong> ${escapeAdminHtml(placement.dormant.join(' · '))}</p>` : ''}
    <p><strong>Image:</strong> ${image ? `<code>${escapeAdminHtml(image)}</code>` : 'No Product image selected'}</p>
  </div>`;
}

function productDisplayLocationsMarkup(product) {
  const published = (adminPublishedBaseline || adminLastSuccessfulSnapshot)?.products?.[product.slug] || null;
  return `<details class="admin-product-display-locations" data-product-display-locations>
    <summary>Where this Product image appears</summary>
    <div data-product-draft-locations>${productDisplayLocationsContent(product, 'Current form')}</div>
    <div data-product-live-locations>${productDisplayLocationsContent(published, 'Live website')}</div>
  </details>`;
}

function refreshProductDisplayLocations(form) {
  const panel = form.querySelector('[data-product-display-locations]');
  if (!panel) return;
  const product = {
    slug: form.dataset.slug,
    visible: form.querySelector('[name="visible"]')?.checked !== false,
    categories: [...form.querySelectorAll('[name="categories"]:checked')].map((field) => field.value),
    cutoutImage: String(form.querySelector('[name="cutoutImage"]')?.value || '')
  };
  const draft = panel.querySelector('[data-product-draft-locations]');
  if (draft) draft.innerHTML = productDisplayLocationsContent(product, 'Current form');
}

function categoryAssignmentMarkup(value) {
  const categories = categoryDefinitionsForAdmin().filter((category) => !readDeletedCategories().includes(category.key));
  const selected = new Set(value.categories || []);
  const missingParents = missingProductMainCollectionAssignments(value);
  return `
    <fieldset class="admin-category-controls">
      <legend>Sections</legend>
      <label class="admin-visible-toggle">
        <input name="visible" type="checkbox" ${value.visible === false ? '' : 'checked'}>
        Show this product in assigned sections
      </label>
      <details>
        <summary>Add to Another Section</summary>
        <div class="admin-category-options">
          ${categories.map((category) => `
            <label>
              <input name="categories" type="checkbox" value="${category.key}" ${selected.has(category.key) ? 'checked' : ''}>
              ${category.title || category.label || category.key}
            </label>
          `).join('')}
        </div>
      </details>
      ${missingParents.length ? `<div class="admin-product-assignment-warning" data-product-assignment-warning>
        <strong>LIVE PLACEMENT NEEDS ATTENTION</strong>
        <p>${escapeAdminHtml(missingParents.map((item) => `${item.childTitle} requires ${item.parentTitle}`).join(' · '))}</p>
        <button type="button" data-add-required-main-collections>Add Required Main Collections</button>
      </div>` : ''}
      <div class="admin-category-order-row">
        <label>
          Current section
          <select name="activeCategory">
            ${categories.map((category) => `<option value="${category.key}" ${selected.has(category.key) ? 'selected' : ''}>${category.title || category.label || category.key}</option>`).join('')}
          </select>
        </label>
        <button type="button" data-remove-section>Remove from This Category</button>
        <button type="button" data-move-product="-1" title="Move left">←</button>
        <button type="button" data-move-product="1" title="Move right">→</button>
        <button type="button" data-move-product="-3" title="Move up">↑</button>
        <button type="button" data-move-product="3" title="Move down">↓</button>
      </div>
      ${productDisplayLocationsMarkup(value)}
    </fieldset>
  `;
}

function addRequiredMainCollectionAssignments(form) {
  const categories = readAdminCategories();
  let added = 0;
  form.querySelectorAll('[name="categories"]:checked').forEach((checkbox) => {
    const parentKey = categories?.[checkbox.value]?.parentKey;
    if (!parentKey) return;
    const parent = form.querySelector(`[name="categories"][value="${CSS.escape(parentKey)}"]`);
    if (parent && !parent.checked) {
      parent.checked = true;
      added += 1;
    }
  });
  if (!added) return false;
  markProductFieldDirty(form, 'categories');
  form.querySelector('[data-product-assignment-warning]')?.remove();
  refreshProductDisplayLocations(form);
  setProductSaveState(form, `UNSAVED CHANGES — added ${added} required Main Collection assignment${added === 1 ? '' : 's'}. Use Save Live.`, 'unsaved');
  return true;
}

async function setProductVisibility(form, visible) {
  const input = form.querySelector('[name="visible"]');
  if (input) input.checked = visible;
  markProductFieldDirty(form, 'visible');
  if (!await saveProductForm(form, visible ? 'Product shown in assigned sections.' : 'Product hidden from customer sections.')) return;
  renderAdminProducts();
}

async function removeProductFromSelectedSection(form) {
  const category = form.querySelector('[name="activeCategory"]')?.value;
  const checkbox = form.querySelector(`[name="categories"][value="${category}"]`);
  if (!category || !checkbox || !checkbox.checked) {
    setStatus('That product is not assigned to the selected section.');
    return;
  }
  checkbox.checked = false;
  markProductFieldDirty(form, 'categories');
  if (!await saveProductForm(form, 'Removed from this section without deleting the product.')) return;
  renderAdminProducts();
}

async function moveProductInSelectedSection(form, offset) {
  const category = form.querySelector('[name="activeCategory"]')?.value;
  const slug = form.dataset.slug;
  const saved = readAdminProducts();
  const deleted = new Set(readDeletedProducts());
  const products = allAdminProducts()
    .filter((product) => !product.categoryCard && !deleted.has(product.slug))
    .map((product) => ({ ...product, ...(saved[product.slug] || {}) }))
    .filter((product) => product.visible !== false && (product.categories || []).includes(category))
    .sort((a, b) => (Number(a.categoryOrder?.[category]) || 0) - (Number(b.categoryOrder?.[category]) || 0));
  const index = products.findIndex((product) => product.slug === slug);
  const target = products[index + offset];
  if (index < 0 || !target) {
    setStatus('That product is already at the edge of this section.');
    return;
  }

  const currentOrder = Number(products[index].categoryOrder?.[category]) || index;
  const targetOrder = Number(target.categoryOrder?.[category]) || index + offset;
  const patches = {
    [slug]: { categoryOrder: { ...(products[index].categoryOrder || {}), [category]: targetOrder } },
    [target.slug]: { categoryOrder: { ...(target.categoryOrder || {}), [category]: currentOrder } }
  };
  if (!await saveAdminProductFieldPatches(patches, {
    [slug]: products[index],
    [target.slug]: target
  })) return;
  renderAdminProducts();
  setStatus('Product order saved for the selected section.');
}

function effectiveAdminProducts() {
  const saved = readAdminProducts();
  const deleted = new Set(readDeletedProducts());
  const resolveImagePath = window.MVPLUX_RESOLVE_REPOSITORY_IMAGE_PATH || ((path) => String(path || ''));
  return allAdminProducts()
    .filter((product) => !product.categoryCard && !deleted.has(product.slug))
    .map((product) => {
      const merged = { ...product, ...(saved[product.slug] || {}) };
      return {
        ...merged,
        cutoutImage: resolveImagePath(merged.cutoutImage),
        backgroundImage: resolveImagePath(merged.backgroundImage),
        imageChoices: normalizeImageChoices(merged.imageChoices).map((choice) => ({
          ...choice,
          image: resolveImagePath(choice.image),
          ...(choice.stage ? { stage: resolveImagePath(choice.stage) } : {})
        }))
      };
    });
}

function effectiveAdminProduct(slug) {
  return effectiveAdminProducts().find((product) => product.slug === slug) || null;
}

function productCategoryNames(product) {
  const labels = new Map(categoryDefinitionsForAdmin().map((category) => [category.key, category.title || category.label || category.key]));
  return (product?.categories || []).map((category) => labels.get(category) || category).join(', ') || 'Uncategorized';
}

function parentProductPickerMarkup(selectedSlug = '', excludedSlug = '', selectName = 'parentProductSlug', required = true) {
  const products = effectiveAdminProducts()
    .filter((product) => product.slug !== excludedSlug)
    .sort((left, right) => String(left.title || left.slug).localeCompare(String(right.title || right.slug)));
  return `
    <div class="admin-parent-product-picker">
      <label>
        Search product cards
        <input type="search" data-parent-product-search placeholder="Search title, slug, or category">
      </label>
      <label>
        Belongs to product card
        <select name="${selectName}" data-parent-product-select${required ? ' required' : ''}>
          <option value="">Select a product card</option>
          ${products.map((product) => `
            <option value="${escapeAdminHtml(product.slug)}" ${product.slug === selectedSlug ? 'selected' : ''}
              data-search="${escapeAdminHtml(`${product.title} ${product.description || ''} ${product.slug} ${productCategoryNames(product)}`.toLowerCase())}">
              ${escapeAdminHtml(product.title)} — ${escapeAdminHtml(product.slug)} — ${escapeAdminHtml(productCategoryNames(product))}
            </option>
          `).join('')}
        </select>
      </label>
      <button type="button" data-create-product-from-search>+ Create New Product</button>
      <div class="admin-parent-product-preview" data-parent-product-preview></div>
    </div>
  `;
}

function bindParentProductPicker(scope) {
  const search = scope.querySelector('[data-parent-product-search]');
  const select = scope.querySelector('[data-parent-product-select]');
  const preview = scope.querySelector('[data-parent-product-preview]');
  if (!select) return;

  const updatePreview = () => {
    const product = effectiveAdminProduct(select.value);
    if (!preview) return;
    preview.innerHTML = product ? `
      <img src="${escapeAdminHtml(product.cutoutImage || '')}" alt="">
      <span><strong>${escapeAdminHtml(product.title)}</strong><br>${escapeAdminHtml(product.slug)}<br>${escapeAdminHtml(productCategoryNames(product))}</span>
    ` : '<span>No parent product selected.</span>';
    const imageDraftForm = scope.matches?.('.admin-image-draft') ? scope : null;
    if (imageDraftForm && product && imageDraftForm.dataset.prefilledProduct !== product.slug) {
      ['title', 'description', 'funFact'].forEach((fieldName) => {
        const field = imageDraftForm.elements.namedItem(fieldName);
        if (field) field.value = String(product[fieldName] || '');
      });
      imageDraftForm.dataset.prefilledProduct = product.slug;
    }
  };

  search?.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    [...select.options].forEach((option, index) => {
      if (index === 0) return;
      option.hidden = Boolean(query) && !String(option.dataset.search || '').includes(query);
    });
  });
  select.addEventListener('change', updatePreview);
  scope.querySelector('[data-create-product-from-search]')?.addEventListener('click', () => {
    const destination = scope.querySelector('[name="imageDestination"]');
    if (!destination) return;
    destination.value = 'create-product';
    destination.dispatchEvent(new Event('change', { bubbles: true }));
  });
  updatePreview();
}

function findProductImageOwner(path, excludedSlug = '') {
  const imagePath = String(path || '').trim();
  if (!imagePath) return null;
  return effectiveAdminProducts().find((product) => (
    product.slug !== excludedSlug
    && (product.cutoutImage === imagePath || normalizeImageChoices(product.imageChoices).some((choice) => choice.image === imagePath || choice.stage === imagePath))
  )) || null;
}

async function writeProductImageChoices(slug, choices) {
  const normalized = normalizeImageChoices(choices);
  const customProducts = readCustomProducts();
  const customProduct = customProducts.find((product) => product.slug === slug);
  if (customProduct) {
    const result = await saveAdminCustomProductFieldPatch(slug, { imageChoices: normalized }, customProduct);
    return result.ok;
  }
  const baseRecord = effectiveAdminProduct(slug) || {};
  const result = await saveAdminProductFieldPatch(slug, { imageChoices: normalized }, baseRecord);
  return result.ok;
}

async function addImageChoiceToProduct(parentSlug, choice, excludedSlug = '') {
  const parent = effectiveAdminProduct(parentSlug);
  if (!parent) throw new Error('Select an existing parent product card.');
  const owner = findProductImageOwner(choice.image, excludedSlug);
  if (owner) throw new Error(`That image is already assigned to ${owner.title} (${owner.slug}).`);
  if (!await writeProductImageChoices(parentSlug, [...normalizeImageChoices(parent.imageChoices), choice])) {
    throw new Error('Could not save the image choice to Supabase.');
  }
  return parent;
}

function normalizedProductVisualPatch(product, action, value = '') {
  if (action === 'remove-product-image') return { cutoutImage: '' };
  if (action === 'remove-background') return { backgroundImage: '' };
  if (action === 'remove-image-choice') {
    return { imageChoices: normalizeImageChoices(product?.imageChoices).filter((choice) => choice.image !== String(value || '')) };
  }
  if (action === 'replace-image-choice') {
    const [previousPath, replacementPath] = Array.isArray(value) ? value : [];
    return {
      imageChoices: normalizeImageChoices(product?.imageChoices).map((choice) => (
        choice.image === previousPath ? { ...choice, image: String(replacementPath || '').trim() } : choice
      ))
    };
  }
  return {};
}

async function removeProductMainImage(form) {
  const field = form?.elements.namedItem('cutoutImage');
  if (!field) return false;
  const patch = normalizedProductVisualPatch(form._adminBaseRecord || {}, 'remove-product-image');
  field.value = patch.cutoutImage;
  markProductFieldDirty(form, 'cutoutImage');
  updateProductPreview(form);
  return saveProductForm(form, 'DRAFT SAVED — PRIVATE. Product image removed; the physical image file was not changed.');
}

async function useDefaultProductShowroomBackground(form) {
  const field = form?.elements.namedItem('backgroundImage');
  if (!field) return false;
  const patch = normalizedProductVisualPatch(form._adminBaseRecord || {}, 'remove-background');
  field.value = patch.backgroundImage;
  markProductFieldDirty(form, 'backgroundImage');
  updateProductPreview(form);
  return saveProductForm(form, 'DRAFT SAVED — PRIVATE. The Product will use the default clean showroom background after publication.');
}

function resetProductVisualPlacement(form, layer) {
  const defaults = layer === 'logo'
    ? { logoWidth: 82, logoTop: -4 }
    : layer === 'background'
    ? { stageBackgroundPosition: 'center center' }
    : { cutoutHeight: 63, cutoutLeft: 50, cutoutBottom: 21 };
  Object.entries(defaults).forEach(([name, value]) => {
    const field = form?.elements.namedItem(name);
    if (!field) return;
    field.value = String(value);
    markProductFieldDirty(form, name);
  });
  updateProductPreview(form);
  return defaults;
}

async function removeProductImageChoice(parentSlug, imagePath) {
  const parent = effectiveAdminProduct(parentSlug);
  if (!parent) return;
  const choice = normalizeImageChoices(parent.imageChoices).find((item) => item.image === imagePath);
  if (!choice || !window.confirm(`Remove “${choice.label}” from ${parent.title}? The image file will not be deleted.`)) return;
  const patch = normalizedProductVisualPatch(parent, 'remove-image-choice', imagePath);
  if (!await writeProductImageChoices(parentSlug, patch.imageChoices)) return;
  renderAdminProducts();
  renderImageDrafts();
  setStatus('DRAFT SAVED — PRIVATE. Image choice removed; the physical image file was not changed.');
}

async function replaceProductImageChoice(parentSlug, imagePath, replacementPath) {
  const parent = effectiveAdminProduct(parentSlug);
  const replacement = String(replacementPath || '').trim();
  const choice = normalizeImageChoices(parent?.imageChoices).find((item) => item.image === imagePath);
  if (!parent || !choice || !replacement || replacement === imagePath) return;
  const owner = findProductImageOwner(replacement, parentSlug);
  if (owner) {
    setStatus(`That image is already assigned to ${owner.title} (${owner.slug}).`);
    return;
  }
  const patch = normalizedProductVisualPatch(parent, 'replace-image-choice', [imagePath, replacement]);
  if (!await writeProductImageChoices(parentSlug, patch.imageChoices)) return;
  renderAdminProducts();
  renderImageDrafts();
  setStatus('DRAFT SAVED — PRIVATE. Alternate image choice changed; no physical image file was changed.');
}

async function updateProductImageChoiceText(parentSlug, imagePath, label, title = '', description = '') {
  const parent = effectiveAdminProduct(parentSlug);
  const nextLabel = String(label || '').trim();
  if (!parent || !nextLabel) {
    setStatus('Enter an image-choice label before saving.');
    return;
  }
  const nextTitle = String(title || '').trim();
  const nextDescription = String(description || '').trim();
  const choices = normalizeImageChoices(parent.imageChoices).map((choice) => (
    choice.image === imagePath ? {
      ...choice,
      label: nextLabel,
      ...(nextTitle ? { title: nextTitle } : { title: undefined }),
      ...(nextDescription ? { description: nextDescription } : { description: undefined })
    } : choice
  ));
  if (!await writeProductImageChoices(parentSlug, choices)) return;
  renderAdminProducts();
  setStatus('DRAFT SAVED — PRIVATE. Image-choice label and optional customer text saved. Blank text continues using the main Product title and description.');
}

async function moveProductImageChoice(sourceSlug, imagePath, targetSlug) {
  const source = effectiveAdminProduct(sourceSlug);
  const target = effectiveAdminProduct(targetSlug);
  const choice = normalizeImageChoices(source?.imageChoices).find((item) => item.image === imagePath);
  if (!source || !target || !choice || sourceSlug === targetSlug) {
    setStatus('Select a different product card for this image choice.');
    return;
  }
  if (findProductImageOwner(imagePath, sourceSlug)) {
    setStatus('That image path is already assigned to another product.');
    return;
  }
  if (!window.confirm(`Move “${choice.label}” from ${source.title} to ${target.title}? The physical image file will be preserved.`)) return;

  const customProducts = readCustomProducts();
  const products = readAdminProducts();
  const operations = [];
  const addChoiceOperation = (slug, choices) => {
    const customProduct = customProducts.find((product) => product.slug === slug);
    operations.push(customProduct ? {
      type: 'record', collectionKey: 'customProducts', identityKey: 'slug', entryKey: slug,
      baseRecord: customProduct, patch: { imageChoices: normalizeImageChoices(choices) }
    } : {
      type: 'record', collectionKey: 'products', entryKey: slug,
      baseRecord: products[slug] || {}, patch: { imageChoices: normalizeImageChoices(choices) }
    });
  };
  addChoiceOperation(sourceSlug, normalizeImageChoices(source.imageChoices).filter((item) => item.image !== imagePath));
  addChoiceOperation(targetSlug, [...normalizeImageChoices(target.imageChoices), choice]);
  const result = await saveAdminCollectionOperations(operations);
  if (!result.ok) return;
  renderAdminProducts();
  setStatus('Image choice moved. The physical image file was not changed.');
}

async function moveCustomProductToExistingProduct(form) {
  const sourceSlug = form.dataset.slug;
  const source = readCustomProducts().find((product) => product.slug === sourceSlug);
  const parentSlug = form.querySelector('[name="moveParentProductSlug"]')?.value || '';
  if (!parentSlug) {
    setStatus('Choose an existing product card before moving this product.');
    return;
  }
  const label = form.querySelector('[name="moveImageChoiceLabel"]')?.value.trim() || source?.title || 'Alternate image';
  const parent = effectiveAdminProduct(parentSlug);
  if (!source || !parent || parentSlug === sourceSlug) {
    setStatus('Select a different existing product card.');
    return;
  }
  if (!source.cutoutImage) {
    setStatus('That standalone product does not have an image path to move.');
    return;
  }
  if (!window.confirm(`Move ${source.title} into ${parent.title} as an image choice? The physical image file will be preserved.`)) return;

  try {
    const incomingChoices = [
      { label, image: source.cutoutImage },
      ...normalizeImageChoices(source.imageChoices)
    ];
    incomingChoices.forEach((choice) => {
      const owner = findProductImageOwner(choice.image, sourceSlug);
      if (owner) throw new Error(`Image ${choice.image} is already assigned to ${owner.title} (${owner.slug}).`);
    });
    const parentChoices = [...normalizeImageChoices(parent.imageChoices), ...incomingChoices];
    const customProducts = readCustomProducts();
    const parentIndex = customProducts.findIndex((product) => product.slug === parentSlug);
    const remainingProducts = customProducts.filter((product) => product.slug !== sourceSlug);
    const patch = {};
    if (parentIndex >= 0) {
      const remainingParentIndex = remainingProducts.findIndex((product) => product.slug === parentSlug);
      remainingProducts[remainingParentIndex] = { ...remainingProducts[remainingParentIndex], imageChoices: parentChoices };
      patch.customProducts = remainingProducts;
    } else {
      patch.customProducts = remainingProducts;
      const products = readAdminProducts();
      products[parentSlug] = { ...(products[parentSlug] || {}), imageChoices: parentChoices };
      delete products[sourceSlug];
      patch.products = products;
    }
    const archived = readArchivedProducts().filter((slug) => slug !== sourceSlug);
    patch.savedForLaterProducts = archived;
    const history = getAdminLiveValue('productRelationshipHistory', []);
    const entry = { action: 'moved-to-image-choice', sourceSlug, parentSlug, image: source.cutoutImage, date: new Date().toISOString() };
    patch.productRelationshipHistory = [...history, entry];
    if (!await saveProductWorkflowPatch(patch)) return;
    localStorage.setItem('mvpluxProductRelationshipHistory', JSON.stringify(patch.productRelationshipHistory));
    renderAdminProducts();
    renderImageDrafts();
    setStatus('Standalone product moved into the selected product card. The image file was preserved.');
  } catch (error) {
    setStatus(error.message || 'Could not move that product.');
  }
}

function productImageChoicesMarkup(value) {
  const choices = normalizeImageChoices(value.imageChoices);
  const moveTargets = effectiveAdminProducts()
    .filter((product) => product.slug !== value.slug)
    .sort((left, right) => String(left.title || left.slug).localeCompare(String(right.title || right.slug)));
  return `
    <fieldset class="admin-image-choice-manager admin-product-visual-section">
      <legend>Alternate Image Choices</legend>
      <p class="admin-note">Every image below uses the main Product title, description, fun fact, and height automatically. Open “Customize this image” only when one background or pose needs its own customer-facing title or description. Changing or removing a choice never deletes the Product or physical image file.</p>
      ${choices.length ? choices.map((choice) => `
        <div class="admin-image-choice-row">
          <div class="admin-image-choice-summary">
            <img src="${escapeAdminHtml(choice.image)}" alt="">
            <span><strong>${escapeAdminHtml(choice.label)}</strong><small>${escapeAdminHtml(choice.image)}</small><em>${choice.title || choice.description ? 'Custom title or description' : 'Uses main Product text, fun fact, and height'}</em></span>
          </div>
          <details class="admin-image-choice-customize">
            <summary>Customize this image <span>(optional)</span></summary>
            <div class="admin-image-choice-fields">
              <label>Choice label<input type="text" value="${escapeAdminHtml(choice.label)}" data-image-choice-label="${escapeAdminHtml(choice.image)}"></label>
              <label>Customer title <span>(optional)</span><input type="text" value="${escapeAdminHtml(choice.title || '')}" data-image-choice-title="${escapeAdminHtml(choice.image)}" placeholder="Blank uses the main Product title"></label>
              <label>Customer description <span>(optional)</span><textarea rows="2" data-image-choice-description="${escapeAdminHtml(choice.image)}" placeholder="Blank uses the main Product description">${escapeAdminHtml(choice.description || '')}</textarea></label>
              <button type="button" data-rename-image-choice="${escapeAdminHtml(choice.image)}">Save Image Text</button>
              <label>Replace with another repository image
                <select data-replace-image-choice-target="${escapeAdminHtml(choice.image)}">${productVisualOptionsMarkup('product', choice.image)}</select>
              </label>
              <button type="button" data-replace-image-choice="${escapeAdminHtml(choice.image)}">Replace Image Choice</button>
              <label>Move image choice to another Product
                <select data-move-image-choice-target="${escapeAdminHtml(choice.image)}">
                  <option value="">Select product</option>
                  ${moveTargets.map((product) => `<option value="${escapeAdminHtml(product.slug)}">${escapeAdminHtml(product.title)} — ${escapeAdminHtml(product.slug)}</option>`).join('')}
                </select>
              </label>
              <button type="button" data-move-image-choice="${escapeAdminHtml(choice.image)}">Move Image Choice</button>
              <button type="button" data-remove-image-choice="${escapeAdminHtml(choice.image)}">Remove Image Choice</button>
            </div>
          </details>
        </div>
      `).join('') : '<p class="admin-note">No alternate image choices assigned.</p>'}
      <div class="admin-add-image-choice" data-add-image-choice-controls>
        <label>Choice label<input type="text" data-new-image-choice-label placeholder="Example: White Background"></label>
        <label>Repository image<select data-new-image-choice-path>${productVisualOptionsMarkup('product')}</select></label>
        <div class="admin-panel-actions"><button type="button" data-browse-new-image-choice>Browse All Repository Images</button><button type="button" data-add-new-image-choice>Add Alternate Image Choice</button></div>
        <p class="admin-note">This attaches an existing repository image to this Product. It does not create another Product or delete the physical file.</p>
      </div>
    </fieldset>
  `;
}

function populateProductImageChoiceBrowser(form) {
  const select = form?.querySelector('[data-new-image-choice-path]');
  if (!select) return;
  const product = effectiveAdminProduct(form.dataset.slug) || {};
  const used = new Set([product.cutoutImage, ...normalizeImageChoices(product.imageChoices).map((choice) => choice.image)].filter(Boolean));
  const paths = repositoryCategoryImageLibrary().filter((path) => !used.has(path));
  select.innerHTML = '<option value="">Choose an existing repository image</option>' + paths.map((path) => `<option value="${escapeAdminHtml(path)}">${escapeAdminHtml(path.replace(/^images\//, ''))}</option>`).join('');
}

function architectureReviewItems() {
  const baseline = adminPublishedBaseline || buildDefaultPublishBaseline();
  const items = [];
  Object.entries(readAdminProducts()).forEach(([slug, product]) => {
    const before = baseline.products?.[slug];
    const after = publishableProduct(product, readArchivedProducts().includes(slug));
    if (semanticProductEqual(before || null, after)) return;
    items.push({
      id: `product:${slug}`,
      type: 'product', key: slug,
      group: before ? 'Product Edits' : 'New Products',
      title: product.title || slug,
      approved: product.approvalStatus !== 'draft',
      updatedAt: product.updatedAt || '',
      before, after,
      page: readAdminCategories()[product.categories?.[0]]?.page || 'index.html'
    });
  });
  readDeletedProducts().forEach((slug) => {
    if ((baseline.deletedProducts || []).includes(slug)) return;
    const before = baseline.products?.[slug];
    if (!before) return;
    items.push({
      id: `product-delete:${slug}`,
      type: 'product-delete', key: slug,
      group: 'Product Deletions',
      title: before.title || slug,
      approved: true,
      updatedAt: '',
      before,
      after: null,
      page: readAdminCategories()[before.categories?.[0]]?.page || 'index.html'
    });
  });
  Object.entries(readAdminCategories()).forEach(([key, category]) => {
    const before = baseline.categories?.[key];
    const after = publishableCategory({ ...category, key });
    if (semanticCategoryEqual(before || null, after)) return;
    items.push({
      id: `category:${key}`,
      type: 'category', key,
      group: before ? 'Category Edits' : 'New Categories',
      title: category.title || key,
      approved: category.approvalStatus !== 'draft',
      updatedAt: category.updatedAt || '',
      before, after, page: category.page || 'index.html'
    });
  });
  readDeletedCategories().forEach((key) => {
    if ((baseline.deletedCategories || []).includes(key)) return;
    const before = baseline.categories?.[key]
      || adminArchitectureState?.candidate?.categories?.[key]
      || { key, title: key };
    items.push({
      id: `category-delete:${key}`,
      type: 'category-delete', key,
      group: 'Category Deletions',
      title: before.title || key,
      approved: true,
      updatedAt: '',
      before,
      after: null,
      page: before.page || 'index.html'
    });
  });
  Object.entries(adminPageLiveEdits || {}).forEach(([pageKey, entries]) => {
    Object.entries(entries || {}).forEach(([elementKey, edit]) => {
      if (!edit || typeof edit !== 'object' || edit.type) return;
      const before = { ...(baseline.pageContent?.[pageKey]?.[elementKey] || {}), ...(baseline.pageVisualStates?.[pageKey]?.[elementKey] || {}) };
      const after = Object.fromEntries(Object.entries(edit).filter(([field]) => !['approvalStatus', 'updatedAt'].includes(field)));
      if (semanticValuesEqual(before, after)) return;
      items.push({
        id: `page:${pageKey}:${elementKey}`,
        type: 'page', key: elementKey, pageKey,
        group: ['x', 'y', 'scale', 'rotate'].some((field) => after[field] !== undefined) ? 'Layout Changes' : 'Page Edits',
        title: `${pageKey}: ${elementKey}`,
        approved: edit.approvalStatus !== 'draft',
        updatedAt: edit.updatedAt || '', before, after, page: pageKey
      });
    });
  });
  if (!semanticValuesEqual(baseline.extraImages || {}, readExtraImages())) {
    items.push({ id: 'extraImages:all', type: 'extraImages', key: 'all', group: 'Image Changes', title: 'Most Wanted / Gallery images', approved: true, before: baseline.extraImages || {}, after: readExtraImages(), page: 'index.html' });
  }
  const baselineSectionLayouts = structuredClone(baseline.globalDisplaySettings?.sectionLayouts || {});
  const currentSectionLayouts = structuredClone(adminLiveSettings?.globalDisplaySettings?.sectionLayouts || {});
  if (!semanticValuesEqual(baselineSectionLayouts, currentSectionLayouts)) {
    items.push({
      id: 'sectionLayouts:featuredCategories',
      type: 'section-layout',
      key: FEATURED_CATEGORIES_SECTION_LAYOUT_KEY,
      group: 'Storefront Section Layout',
      title: 'Featured Standee Categories layout',
      approved: true,
      before: baselineSectionLayouts,
      after: currentSectionLayouts,
      page: 'index.html'
    });
  }
  const baselineProductShowrooms = structuredClone(baseline.globalDisplaySettings?.productShowrooms || {});
  const currentProductShowrooms = structuredClone(adminLiveSettings?.globalDisplaySettings?.productShowrooms || {});
  if (!semanticValuesEqual(baselineProductShowrooms, currentProductShowrooms)) {
    items.push({
      id: 'productShowrooms:all',
      type: 'product-showroom-design',
      key: 'all',
      group: 'Shared Product Showroom Design',
      title: 'Shared Product Showroom backgrounds and stages',
      approved: true,
      before: baselineProductShowrooms,
      after: currentProductShowrooms,
      page: 'products'
    });
  }
  const baselineCollectionGridCards = structuredClone(baseline.globalDisplaySettings?.collectionGridCards || {});
  const currentCollectionGridCards = structuredClone(adminLiveSettings?.globalDisplaySettings?.collectionGridCards || {});
  if (!semanticValuesEqual(baselineCollectionGridCards, currentCollectionGridCards)) {
    items.push({
      id: 'collectionGridCards:all',
      type: 'collection-grid-card-design',
      key: 'all',
      group: 'Collection Grid Card Design',
      title: 'Collection grid card backgrounds and standee placement',
      approved: true,
      before: baselineCollectionGridCards,
      after: currentCollectionGridCards,
      page: 'collections'
    });
  }
  const baselineSubcollectionCards = structuredClone(baseline.globalDisplaySettings?.subcollectionCards || {});
  const currentSubcollectionCards = structuredClone(adminLiveSettings?.globalDisplaySettings?.subcollectionCards || {});
  if (!semanticValuesEqual(baselineSubcollectionCards, currentSubcollectionCards)) {
    items.push({
      id: 'subcollectionCards:all',
      type: 'subcollection-card-design',
      key: 'all',
      group: 'Shared Subcollection Card Design',
      title: 'Shared Subcollection card size and background',
      approved: true,
      before: baselineSubcollectionCards,
      after: currentSubcollectionCards,
      page: 'subcollections'
    });
  }
  const baselinePaymentMethods = normalizeAdminPaymentMethods(baseline.globalDisplaySettings?.paymentMethods || ADMIN_DEFAULT_PAYMENT_METHODS);
  const currentPaymentMethods = normalizeAdminPaymentMethods(adminLiveSettings?.globalDisplaySettings?.paymentMethods || ADMIN_DEFAULT_PAYMENT_METHODS);
  if (!semanticValuesEqual(baselinePaymentMethods, currentPaymentMethods)) {
    items.push({
      id: 'paymentMethods:all',
      type: 'payment-methods',
      key: 'all',
      group: 'Customer Payment Methods',
      title: 'Customer manual payment methods',
      approved: true,
      before: baselinePaymentMethods,
      after: currentPaymentMethods,
      page: 'checkout'
    });
  }
  return items;
}

function categoryCardSlugForKey(key) {
  return Object.entries(ADMIN_CATEGORY_CARD_MAP).find(([, categoryKey]) => categoryKey === key)?.[0]
    || `${key}-category-card`;
}

function buildSelectedArchitectureSnapshot(items) {
  const baseline = structuredClone(adminPublishedBaseline || buildDefaultPublishBaseline());
  const current = buildNormalizedPublishSnapshot();
  baseline.version = 1;
  baseline.schemaVersion = Math.max(2, Number(current.schemaVersion) || 0);
  (items || []).forEach((item) => {
    if (item.type === 'product') {
      if (current.products?.[item.key]) baseline.products[item.key] = structuredClone(current.products[item.key]);
      else delete baseline.products[item.key];
      return;
    }
    if (item.type === 'product-delete') {
      delete baseline.products[item.key];
      baseline.deletedProducts = [...new Set([...(baseline.deletedProducts || []), item.key])].sort();
      return;
    }
    if (item.type === 'category') {
      if (current.categories?.[item.key]) baseline.categories[item.key] = structuredClone(current.categories[item.key]);
      else delete baseline.categories[item.key];
      baseline.deletedCategories = (baseline.deletedCategories || []).filter((key) => key !== item.key);
      const cardSlug = categoryCardSlugForKey(item.key);
      if (current.categoryDisplayCards?.[cardSlug]) baseline.categoryDisplayCards[cardSlug] = structuredClone(current.categoryDisplayCards[cardSlug]);
      else delete baseline.categoryDisplayCards[cardSlug];
      baseline.categorySettings ||= {};
      if (current.categorySettings?.[item.key]) baseline.categorySettings[item.key] = structuredClone(current.categorySettings[item.key]);
      else delete baseline.categorySettings[item.key];
      return;
    }
    if (item.type === 'category-delete') {
      delete baseline.categories[item.key];
      const cardSlug = categoryCardSlugForKey(item.key);
      delete baseline.categoryDisplayCards[cardSlug];
      delete baseline.categoryDisplayCards[`${item.key}-category-card`];
      delete baseline.categorySettings?.[item.key];
      baseline.deletedCategories = [...new Set([...(baseline.deletedCategories || []), item.key])].sort();
      Object.values(baseline.products || {}).forEach((product) => {
        product.categories = (product.categories || []).filter((key) => key !== item.key);
        if (product.categoryOrder) delete product.categoryOrder[item.key];
      });
      baseline.homepageCategoryOrder = (baseline.homepageCategoryOrder || []).map((row) => row.filter((value) => (
        value !== item.key && value !== cardSlug && value !== `${item.key}-category-card`
      )));
      return;
    }
    if (item.type === 'page') {
      for (const collectionKey of ['pageContent', 'pageVisualStates']) {
        const entry = current[collectionKey]?.[item.pageKey]?.[item.key];
        baseline[collectionKey] ||= {};
        baseline[collectionKey][item.pageKey] ||= {};
        if (entry) baseline[collectionKey][item.pageKey][item.key] = structuredClone(entry);
        else delete baseline[collectionKey][item.pageKey][item.key];
      }
      return;
    }
    if (item.type === 'extraImages') baseline.extraImages = structuredClone(current.extraImages || {});
    if (item.type === 'section-layout') {
      baseline.globalDisplaySettings = {
        ...(baseline.globalDisplaySettings || {}),
        sectionLayouts: structuredClone(current.globalDisplaySettings?.sectionLayouts || {})
      };
    }
    if (item.type === 'product-showroom-design') {
      baseline.globalDisplaySettings = {
        ...(baseline.globalDisplaySettings || {}),
        productShowrooms: structuredClone(current.globalDisplaySettings?.productShowrooms || {})
      };
    }
    if (item.type === 'collection-grid-card-design') {
      baseline.globalDisplaySettings = {
        ...(baseline.globalDisplaySettings || {}),
        collectionGridCards: structuredClone(current.globalDisplaySettings?.collectionGridCards || {})
      };
    }
    if (item.type === 'subcollection-card-design') {
      baseline.globalDisplaySettings = {
        ...(baseline.globalDisplaySettings || {}),
        subcollectionCards: structuredClone(current.globalDisplaySettings?.subcollectionCards || {})
      };
    }
    if (item.type === 'payment-methods') {
      baseline.globalDisplaySettings = {
        ...(baseline.globalDisplaySettings || {}),
        paymentMethods: structuredClone(current.globalDisplaySettings?.paymentMethods || {})
      };
    }
  });
  return baseline;
}

function publishSnapshotImagePaths(snapshot) {
  const paths = new Set();
  const add = (value) => {
    if (validatePublishImagePath(String(value || ''))) paths.add(String(value));
  };
  ['products', 'categoryDisplayCards'].forEach((collectionKey) => {
    Object.values(snapshot?.[collectionKey] || {}).forEach((product) => {
      add(product?.cutoutImage);
      add(product?.backgroundImage);
      normalizeImageChoices(product?.imageChoices).forEach((choice) => { add(choice.image); add(choice.stage); });
    });
  });
  Object.values(snapshot?.categories || {}).forEach((category) => {
    add(category?.card?.image);
    add(category?.card?.backgroundImage);
    add(category?.displaySettings?.backgroundImage);
  });
  Object.values(snapshot?.extraImages || {}).forEach(add);
  Object.values(snapshot?.pageContent || {}).forEach((entries) => Object.values(entries || {}).forEach((entry) => add(entry?.src)));
  return paths;
}

function automaticPublishImagePaths(items, snapshot) {
  if (!(items || []).length) return [];
  const publishedPaths = publishSnapshotImagePaths(adminPublishedBaseline || buildDefaultPublishBaseline());
  return [...publishSnapshotImagePaths(snapshot)]
    .filter((path) => !publishedPaths.has(path))
    .filter((path) => imageInventorySource !== 'local' || localOnlyImagePaths.has(path) || !repositoryImagePaths.has(path))
    .sort();
}

function prepareSelectedPublish(items) {
  const readyItems = (items || []).filter((item) => item.approved);
  if (!readyItems.length) {
    setStatus('Select at least one Ready item before going live.');
    return false;
  }
  selectedPublishMode = true;
  selectedPublishChangeIds = new Set(readyItems.map((item) => item.id));
  imageImportPublishSelection = null;
  const snapshot = buildSelectedArchitectureSnapshot(readyItems);
  const input = document.getElementById('adminPublishImagePaths');
  if (input) input.value = automaticPublishImagePaths(readyItems, snapshot).join('\n');
  renderPublishSummary();
  renderReadyPublishSelection();
  window.location.hash = 'publish-changes';
  setStatus(`${readyItems.length} Ready item${readyItems.length === 1 ? '' : 's'} selected for one publish. Unselected changes remain private.`);
  return true;
}

function readyPublishSelectionMarkup(items) {
  const saved = items || [];
  if (!saved.length) return '<p class="admin-note">No saved changes are waiting to publish.</p>';
  return `
    <div class="admin-panel-actions">
      <button class="admin-button admin-button-primary" type="button" data-publish-all-saved>Publish Static Backup / New Assets</button>
    </div>
    <div class="admin-publish-ready-list">
      ${saved.map((item) => `<p>${escapeAdminHtml(item.title)} <small>${escapeAdminHtml(item.group)} · ${item.approved ? 'Ready' : 'Saved draft — will be prepared before publishing'}</small></p>`).join('')}
    </div>`;
}

function bindReadyPublishSelection(container) {
  if (!container || container.dataset.readyPublishBound) return;
  container.dataset.readyPublishBound = 'true';
  container.addEventListener('click', async (event) => {
    if (!event.target.closest('[data-publish-all-saved]')) return;
    await publishAllSavedChanges('All saved Admin changes');
  });
}

function renderReadyPublishSelection() {
  const container = document.getElementById('adminReadyPublishItems');
  if (!container) return;
  container.innerHTML = readyPublishSelectionMarkup(architectureReviewItems());
  bindReadyPublishSelection(container);
}

function redactAdminEmbeddedImages(item) {
  if (typeof item === 'string' && /^(?:data:image\/|blob:|admin-upload:)/i.test(item)) return '[Legacy embedded image omitted]';
  if (Array.isArray(item)) return item.map(redactAdminEmbeddedImages);
  if (!item || typeof item !== 'object') return item;
  return Object.fromEntries(Object.entries(item).map(([key, entry]) => [key, redactAdminEmbeddedImages(entry)]));
}

function architectureReviewSummary(value) {
  const text = JSON.stringify(redactAdminEmbeddedImages(value ?? null));
  return text.length > 180 ? `${text.slice(0, 177)}…` : text;
}

function architectureReviewImage(item) {
  const reference = item.type === 'category'
    ? item.after?.card?.image || item.before?.card?.image || ''
    : item.after?.cutoutImage || item.before?.cutoutImage || '';
  return adminStateUtils.validateAdminImageReference(reference, { allowBlank: true }).valid ? reference : '';
}

function adminPreviewUrl(page = 'index.html') {
  const value = String(page || 'index.html');
  return `${value}${value.includes('?') ? '&' : '?'}adminView=edit`;
}

function adminProductPreviewUrl(slug = '') {
  const value = String(slug || '').trim();
  return adminPreviewUrl(value ? `standee.html?item=${encodeURIComponent(value)}` : 'standee.html');
}

function architectureReviewMarkup(items) {
  if (!items.length) return '<p class="admin-note">No private changes are waiting for review or publication.</p>';
  const groups = Object.groupBy ? Object.groupBy(items, (item) => item.group) : items.reduce((result, item) => {
    (result[item.group] ||= []).push(item); return result;
  }, {});
  return `<div class="admin-panel-actions"><button class="admin-button admin-button-primary" type="button" data-publish-all-saved>Publish Static Backup / New Assets</button></div>` + Object.entries(groups).map(([group, groupItems]) => `
    <section class="admin-review-group">
      <div class="admin-panel-header"><h3>${escapeAdminHtml(group)}</h3></div>
      ${groupItems.map((item) => `
        <article class="admin-review-item" data-review-id="${escapeAdminHtml(item.id)}">
          <p class="admin-review-select">${item.approved ? 'Ready' : 'Saved draft — Publish All will prepare it'}</p>
          <div class="admin-review-image">${architectureReviewImage(item) ? `<img src="${escapeAdminHtml(architectureReviewImage(item))}" alt="">` : '<span>No image</span>'}</div>
          <div class="admin-review-summary"><strong>${escapeAdminHtml(item.title)}</strong><p>${escapeAdminHtml(item.group)}</p><p class="admin-status-message" data-state="${item.approved ? 'approved' : 'waiting'}">${item.approved ? 'Ready to publish' : 'Draft — not included in publishing'}</p><small>Last edited: ${escapeAdminHtml(item.updatedAt ? new Date(item.updatedAt).toLocaleString() : 'Not available')}</small></div>
          <div class="admin-review-values"><p><strong>Published:</strong> ${escapeAdminHtml(architectureReviewSummary(item.before))}</p><p><strong>Private:</strong> ${escapeAdminHtml(architectureReviewSummary(item.after))}</p></div>
          <div class="admin-card-actions">
            <a class="admin-button admin-button-secondary" href="${escapeAdminHtml(item.type === 'product' ? adminProductPreviewUrl(item.key) : adminPreviewUrl(item.page))}" target="_blank">Preview</a>
            <a class="admin-button admin-button-secondary" href="${escapeAdminHtml(item.page || 'index.html')}" target="_blank">Open on Website</a>
            ${item.approved ? `<button type="button" data-review-draft="${escapeAdminHtml(item.id)}">Return to Draft</button>` : `<button type="button" data-review-approve="${escapeAdminHtml(item.id)}">Mark Ready</button>`}
            ${item.before && ['product', 'category'].includes(item.type) ? `<button type="button" data-review-discard="${escapeAdminHtml(item.id)}">Discard Private Change</button>` : ''}
          </div>
        </article>`).join('')}
    </section>`).join('');
}

async function savePageReviewStatus(item, status) {
  const client = getAdminClient();
  const { data: row, error: loadError } = await client.from('site_edits').select('edits, revision').eq('page_key', item.pageKey).maybeSingle();
  if (loadError) throw loadError;
  const latest = row?.edits?.[item.key];
  if (!latest) throw new Error('That page change no longer exists.');
  const { data, error } = await client.rpc('save_site_edits', {
    p_page_key: item.pageKey,
    p_edits: { [item.key]: { ...latest, approvalStatus: status, updatedAt: new Date().toISOString() } },
    p_expected_revision: Number(row?.revision) || 0,
    p_replace: false
  });
  if (error) throw error;
  adminPageLiveEdits[item.pageKey] = data?.edits || { ...(row?.edits || {}), [item.key]: { ...latest, approvalStatus: status } };
}

async function setArchitectureReviewStatus(item, status) {
  if (item.type === 'product') return (await saveAdminProductFieldPatch(item.key, { approvalStatus: status, draftStatus: status === 'approved' ? 'ready' : 'draft', updatedAt: new Date().toISOString() }, readAdminProducts()[item.key] || {})).ok;
  if (item.type === 'category') return (await saveAdminCollectionOperations([{
    type: 'record', collectionKey: 'categories', entryKey: item.key,
    baseRecord: readAdminCategories()[item.key] || {},
    patch: { approvalStatus: status, draftStatus: status === 'approved' ? 'ready' : 'draft', updatedAt: new Date().toISOString() }
  }])).ok;
  if (item.type === 'page') { await savePageReviewStatus(item, status); return true; }
  return true;
}

async function publishAllSavedChanges(label = 'All saved Admin changes', statusTarget = null, { onProgress = null } = {}) {
  if (publishAllSavedChangesPromise) return publishAllSavedChangesPromise;
  publishAllSavedChangesPromise = (async () => {
    const report = (message, state = '') => {
      if (statusTarget) {
        statusTarget.textContent = message;
        statusTarget.dataset.state = state;
      }
      setStatus(message);
      onProgress?.(message, state);
    };
    report('Checking every saved Admin change…', 'publishing');
    if (!await saveAllOpenCollectionChanges({ quiet: true })) {
      report('Publish stopped — an open Collection editor could not be saved. Review the highlighted Collection and try again.', 'failed');
      return false;
    }
    if (!await waitForAdminSaves()) return false;
    if (!await loadAdminLiveSettings()) {
      report(`Publish stopped: ${adminLastSaveError || 'saved Admin state could not be reloaded.'}`, 'failed');
      return false;
    }
    let items = architectureReviewItems();
    if (!items.length) {
      report('Everything saved is already published.', 'published');
      return true;
    }
    const failed = [];
    for (const item of items.filter((entry) => !entry.approved)) {
      report(`Preparing ${item.title || item.key}…`, 'publishing');
      try {
        if (!await setArchitectureReviewStatus(item, 'approved')) failed.push(item.title || item.key);
      } catch (error) {
        failed.push(`${item.title || item.key}: ${error?.message || error}`);
      }
    }
    if (failed.length) {
      report(`Publish stopped — these saved changes could not be prepared: ${failed.join('; ')}. Nothing was published.`, 'failed');
      return false;
    }
    if (!await loadAdminLiveSettings()) {
      report('Publish stopped — prepared changes could not be reloaded. Nothing was published.', 'failed');
      return false;
    }
    items = architectureReviewItems();
    const remainingDrafts = items.filter((item) => !item.approved);
    if (remainingDrafts.length) {
      report(`Publish stopped — still private: ${remainingDrafts.map((item) => item.title || item.key).join(', ')}. Nothing was published.`, 'failed');
      return false;
    }
    report(`Publishing ${items.length} saved change${items.length === 1 ? '' : 's'} in one website deployment…`, 'publishing');
    return publishScopedChangeIds(
      items.map((item) => item.id),
      `All saved Admin changes (${items.length})`,
      statusTarget,
      { onProgress }
    );
  })();
  try {
    return await publishAllSavedChangesPromise;
  } finally {
    publishAllSavedChangesPromise = null;
  }
}

async function discardArchitecturePrivateChange(item) {
  if (!item.before || !window.confirm(`Discard the private changes for ${item.title} and restore the published values?`)) return false;
  if (item.type === 'product') return (await saveAdminCollectionOperations([{
    type: 'record', collectionKey: 'products', entryKey: item.key,
    baseRecord: readAdminProducts()[item.key] || {},
    patch: { ...item.before, approvalStatus: 'approved', draftStatus: 'approved', updatedAt: new Date().toISOString() }
  }])).ok;
  if (item.type === 'category') return (await saveAdminCollectionOperations([{
    type: 'record', collectionKey: 'categories', entryKey: item.key,
    baseRecord: readAdminCategories()[item.key] || {},
    patch: { ...item.before, approvalStatus: 'approved', draftStatus: 'approved', updatedAt: new Date().toISOString() }
  }])).ok;
  return false;
}

function bindArchitectureReview(container) {
  if (!container || container.dataset.reviewBound) return;
  container.dataset.reviewBound = 'true';
  container.addEventListener('change', (event) => {
    const input = event.target.closest('[data-ready-publish-select]');
    if (!input) return;
    if (input.checked) selectedPublishChangeIds.add(input.value);
    else selectedPublishChangeIds.delete(input.value);
  });
  container.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-review-approve], [data-review-draft], [data-review-discard], [data-publish-all-saved]');
    if (!button) return;
    const items = architectureReviewItems();
    const ready = items.filter((item) => item.approved);
    if (button.hasAttribute('data-publish-all-saved')) {
      await publishAllSavedChanges('All saved Admin changes');
      return;
    }
    let targets = [];
    {
      const id = button.dataset.reviewApprove || button.dataset.reviewDraft || button.dataset.reviewDiscard;
      targets = items.filter((item) => item.id === id);
    }
    button.disabled = true;
    try {
      for (const item of targets) {
        if (button.dataset.reviewDiscard) await discardArchitecturePrivateChange(item);
        else await setArchitectureReviewStatus(item, button.dataset.reviewDraft ? 'draft' : 'approved');
      }
      renderAdminProducts();
      renderPublishSummary();
    } catch (error) {
      setStatus(`Could not update review status. ${error?.message || error}`);
      button.disabled = false;
    }
  });
}

function categoryLifecycleState(category) {
  const published = adminPublishedBaseline?.categories?.[category.key];
  const current = publishableCategory(category);
  if (!published) {
    if (category.approvalStatus === 'draft' || category.draftStatus === 'draft') return 'Draft';
    if (!category.updatedAt && category.approvalStatus === 'approved') return 'Published';
    return 'Unpublished Changes';
  }
  if (semanticCategoryEqual(published, current)) return 'Published';
  return category.approvalStatus === 'draft' ? 'Draft' : 'Unpublished Changes';
}

function categoryAssignedProducts(categoryKey) {
  return effectiveAdminProducts()
    .filter((product) => (product.categories || []).includes(categoryKey))
    .sort((left, right) => String(left.title || left.slug).localeCompare(String(right.title || right.slug)));
}

function categoryAssignmentOptions(product) {
  const selected = new Set(product.categories || []);
  return categoryDefinitionsForAdmin()
    .filter((category) => category?.key && !readDeletedCategories().includes(category.key))
    .sort((left, right) => Number(left.order || 0) - Number(right.order || 0))
    .map((category) => `<label><input type="checkbox" name="categories" value="${escapeAdminHtml(category.key)}" ${selected.has(category.key) ? 'checked' : ''}> ${escapeAdminHtml(category.title || category.key)}</label>`)
    .join('');
}

function categoryProductsMarkup(category) {
  const products = categoryAssignedProducts(category.key);
  const relationship = category.parentKey ? 'Subcollection' : 'Main Collection';
  if (!products.length) return `<p class="admin-note">No Product / Standee Cards are assigned to this ${relationship}.</p>`;
  return products.map((product) => `
    <form class="admin-category-product-row" data-category-product="${escapeAdminHtml(product.slug)}" data-category-key="${escapeAdminHtml(category.key)}">
      <img src="${escapeAdminHtml(product.cutoutImage || '')}" alt="">
      <div><strong>${escapeAdminHtml(product.title || product.slug)}</strong><small>${escapeAdminHtml(product.slug)}</small><span>${product.visible === false ? 'Hidden' : 'Visible'}</span></div>
      <details><summary>Collection / Subcollection assignments</summary><div class="admin-category-options">${categoryAssignmentOptions(product)}</div></details>
      <div class="admin-card-actions">
        <button type="submit">Save Assignments</button>
        <button type="button" data-remove-product-category>Remove from ${category.parentKey ? 'Subcollection' : 'Collection'}</button>
        <button type="button" data-publish-category-product>Save Live</button>
        <a class="admin-button admin-button-secondary" href="#products" data-open-category-product="${escapeAdminHtml(product.slug)}">Open / Edit Product / Standee</a>
      </div>
    </form>`).join('');
}

function categoryChildGroups(categoryKey, categories = readAdminCategories()) {
  return adminStateUtils?.childCategories
    ? adminStateUtils.childCategories(categories, categoryKey)
    : Object.values(categories || {}).filter((category) => category?.parentKey === categoryKey);
}

function legacyChildGroupDraftCandidates(masterCategory) {
  if (masterCategory?.key !== 'sports' || masterCategory?.page !== 'sports-legends.html') return [];
  return [
    { key: 'basketball', title: 'Basketball', description: 'Basketball Products / Standees inside Sport Legends.', order: 0, card: { image: 'images/Sport Legends/Basketball/Kobe/KB1nobackground.png' } },
    { key: 'soccer', title: 'Soccer', description: 'Soccer Products / Standees inside Sport Legends.', order: 1, card: { image: 'images/Sport Legends/Soccer/Messi/Messi2nobackground.png' } },
    { key: 'football', title: 'Football', description: 'Football Products / Standees inside Sport Legends.', order: 2, card: { image: 'images/Sport Legends/Football/TomBrady/TB12Nobackground.png' } }
  ].filter((candidate) => !readAdminCategories()[candidate.key]);
}

async function saveLegacyChildGroupsAsDrafts(masterCategory) {
  const candidates = legacyChildGroupDraftCandidates(masterCategory);
  if (!candidates.length) return false;
  const now = new Date().toISOString();
  const operations = candidates.map((candidate) => ({
    type: 'record', collectionKey: 'categories', entryKey: candidate.key, baseRecord: undefined,
    patch: {
      ...candidate, parentKey: masterCategory.key, page: masterCategory.page || '', visible: true,
      homepageVisible: false, card: { ...candidate.card, backgroundImage: '' }, displaySettings: {},
      createdAt: now, updatedAt: now, draftStatus: 'draft', approvalStatus: 'draft'
    }
  }));
  const result = await saveAdminCollectionOperations(operations);
  if (!result.ok) return false;
  renderAdminProducts();
  setStatus('Basketball, Soccer, and Football were saved as normalized private Subcollection drafts. No Product / Standee assignments were changed. Assign products deliberately, then publish each Subcollection when ready.');
  return true;
}

function childGroupMarkup(masterCategory, categories) {
  const children = categoryChildGroups(masterCategory.key, categories);
  const legacyCandidates = legacyChildGroupDraftCandidates(masterCategory);
  const products = Object.fromEntries(effectiveAdminProducts().map((product) => [product.slug, product]));
  const hierarchyWarnings = adminStateUtils?.categoryHierarchyWarnings?.(categories, products) || [];
  return `<section class="admin-child-groups-panel" data-child-groups-panel>
    <header class="admin-subcollection-group-header"><strong>Subcollections (${children.length})</strong></header>
    <div class="admin-child-groups-list">
      ${children.length ? children.map((child) => {
        const count = categoryAssignedProducts(child.key).length;
        const warnings = hierarchyWarnings.filter((warning) => warning.categoryKey === child.key);
        const imagePresentation = adminImageReferencePresentation(child.card?.image);
        return `<article class="admin-child-group-row" data-child-group-card="${escapeAdminHtml(child.key)}">
          <div class="admin-review-image">${imagePresentation.preview ? `<img src="${escapeAdminHtml(imagePresentation.preview)}" alt="" loading="lazy">` : `<span>${escapeAdminHtml(imagePresentation.label)}</span>`}</div>
          <div class="admin-child-group-summary"><strong>${escapeAdminHtml(child.title || child.key)}</strong><p>${escapeAdminHtml(child.description || 'No description yet.')}</p><code>${escapeAdminHtml(child.key)}</code></div>
          <dl class="admin-subcollection-facts"><div><dt>Products / Standees</dt><dd>${count}</dd></div><div><dt>Status</dt><dd>${child.visible === false ? 'Hidden' : 'Visible'}</dd></div><div><dt>Order</dt><dd>${Number(child.order || 0)}</dd></div></dl>
          <div class="admin-card-actions">
            <button type="button" data-edit-child-group data-category-key="${escapeAdminHtml(child.key)}">Open Subcollection</button>
            <button type="button" data-toggle-child-group="${child.visible === false ? 'show' : 'hide'}" data-category-key="${escapeAdminHtml(child.key)}">${child.visible === false ? 'Unhide Subcollection' : 'Hide Subcollection'}</button>
          </div>
          ${warnings.length ? `<p class="admin-warning-message">Assignment warning: ${warnings.map((warning) => warning.productSlug ? `${warning.productSlug} is assigned to ${child.title || child.key} without ${masterCategory.title || masterCategory.key}` : warning.type).join('; ')}. Nothing was repaired automatically.</p>` : ''}
          <details data-child-products-panel ${openedCategoryProductLists.has(child.key) ? 'open' : ''}><summary>Product / Standee Cards (${count})</summary><div class="admin-category-products" data-category-products-mount>${openedCategoryProductLists.has(child.key) ? categoryProductsMarkup(child) : ''}</div></details>
          <div class="admin-subcollection-editor-mount" data-child-edit-panel ${openedCategoryEditors.has(child.key) ? '' : 'hidden'}><div data-category-editor-mount>${openedCategoryEditors.has(child.key) ? categoryEditMarkup(child) : ''}</div></div>
        </article>`;
      }).join('') : '<p class="admin-note">No normalized Subcollections have been created for this Main Collection. Legacy page buttons are not counted here.</p>'}
      ${legacyCandidates.length ? `<aside class="admin-warning-message"><strong>Legacy storefront groups detected:</strong> ${legacyCandidates.map((item) => escapeAdminHtml(item.title)).join(', ')}. These static page buttons are not normalized Subcollections yet.<br><button type="button" data-normalize-legacy-child-groups="${escapeAdminHtml(masterCategory.key)}">Create Normalized Subcollection Drafts</button><small>This creates Subcollection records only. It does not change Product / Standee assignments or publish customer content.</small></aside>` : ''}
      <p class="admin-note">A Subcollection organizes Products / Standees inside this Main Collection. Removing an assignment does not delete the Product / Standee.</p>
      <button type="button" data-add-child-group="${escapeAdminHtml(masterCategory.key)}">+ Add Subcollection</button>
      <div class="admin-child-group-creator" data-child-group-creator="${escapeAdminHtml(masterCategory.key)}" hidden>
        <form data-new-child-group-form="${escapeAdminHtml(masterCategory.key)}">
          <h4>Add Subcollection under ${escapeAdminHtml(masterCategory.title || masterCategory.key)}</h4>
          <p class="admin-note">This creates a private Subcollection only. It will not appear on the homepage and no products are assigned automatically.</p>
          <div class="admin-category-settings-grid">
            <label>Subcollection title<input name="title" required placeholder="Example: Basketball"></label>
            <label>Key<input name="key" placeholder="Generated from title"></label>
            <label>Order<input name="order" type="number" min="0" value="999"></label>
            <label><input name="visible" type="checkbox" checked> Visible after publication</label>
          </div>
          <div class="admin-panel-actions"><button type="submit">Create Subcollection</button><button type="button" data-cancel-child-group>Cancel</button></div>
          <p class="admin-status" data-child-group-status aria-live="polite"></p>
        </form>
      </div>
    </div>
  </section>`;
}

function subcollectionCardDesignDefaults() {
  return {
    cardWidthPx: 260,
    stageHeightPx: 230,
    pageHeadingFontFamily: '"Arial Black", "Helvetica Neue", Arial, sans-serif',
    pageHeadingColor: '#f4d06f',
    pageHeadingFontSizePx: 52,
    pageHeadingFontWeight: 900,
    backgroundImage: IMAGE_IMPORT_DEFAULT_BACKGROUND,
    backgroundPosition: '50% 100%',
    backgroundSizePercent: 100,
    backgroundWidthPercent: 100,
    backgroundHeightPercent: 100
  };
}

function normalizedSubcollectionCardDesign(value = {}) {
  const defaults = subcollectionCardDesignDefaults();
  const headingFonts = new Set([
    'inherit',
    '"Arial Black", "Helvetica Neue", Arial, sans-serif',
    '"Helvetica Neue", Arial, sans-serif',
    'Arial, Helvetica, sans-serif',
    '"Trebuchet MS", Arial, sans-serif',
    'Georgia, "Times New Roman", serif'
  ]);
  const requestedHeadingFont = String(value.pageHeadingFontFamily || defaults.pageHeadingFontFamily);
  const requestedHeadingColor = String(value.pageHeadingColor || defaults.pageHeadingColor).trim();
  return {
    cardWidthPx: safeCategoryDisplayNumber(value.cardWidthPx, defaults.cardWidthPx, 220, 420),
    stageHeightPx: safeCategoryDisplayNumber(value.stageHeightPx, defaults.stageHeightPx, 180, 520),
    pageHeadingFontFamily: headingFonts.has(requestedHeadingFont) ? requestedHeadingFont : defaults.pageHeadingFontFamily,
    pageHeadingColor: /^#[0-9a-f]{6}$/i.test(requestedHeadingColor) ? requestedHeadingColor : defaults.pageHeadingColor,
    pageHeadingFontSizePx: safeCategoryDisplayNumber(value.pageHeadingFontSizePx, defaults.pageHeadingFontSizePx, 26, 80),
    pageHeadingFontWeight: safeCategoryDisplayNumber(value.pageHeadingFontWeight, defaults.pageHeadingFontWeight, 400, 900),
    backgroundImage: String(value.backgroundImage || defaults.backgroundImage),
    backgroundPosition: String(value.backgroundPosition || defaults.backgroundPosition),
    backgroundSizePercent: safeCategoryDisplayNumber(value.backgroundSizePercent, defaults.backgroundSizePercent, 50, 300),
    backgroundWidthPercent: safeCategoryDisplayNumber(value.backgroundWidthPercent, defaults.backgroundWidthPercent, 50, 300),
    backgroundHeightPercent: safeCategoryDisplayNumber(value.backgroundHeightPercent, defaults.backgroundHeightPercent, 50, 300)
  };
}

function currentSubcollectionCardDesign() {
  return normalizedSubcollectionCardDesign(adminLiveSettings?.globalDisplaySettings?.subcollectionCards || adminPublishedBaseline?.globalDisplaySettings?.subcollectionCards || {});
}

function subcollectionCardDesignFromForm(form) {
  const data = new FormData(form);
  return normalizedSubcollectionCardDesign({
    cardWidthPx: data.get('cardWidthPx'), stageHeightPx: data.get('stageHeightPx'),
    pageHeadingFontFamily: data.get('pageHeadingFontFamily'), pageHeadingColor: data.get('pageHeadingColor'),
    pageHeadingFontSizePx: data.get('pageHeadingFontSizePx'), pageHeadingFontWeight: data.get('pageHeadingFontWeight'),
    backgroundImage: data.get('backgroundImage'),
    backgroundPosition: `${data.get('backgroundPositionX') || 50}% ${data.get('backgroundPositionY') || 100}%`,
    backgroundSizePercent: data.get('backgroundSizePercent'), backgroundWidthPercent: data.get('backgroundWidthPercent'),
    backgroundHeightPercent: data.get('backgroundHeightPercent')
  });
}

function sharedSubcollectionCardDesignMarkup() {
  const design = currentSubcollectionCardDesign();
  const position = categoryBackgroundPositionParts(design.backgroundPosition);
  const count = normalizedChildGroupsForBackgroundBatch().length;
  return `<section class="admin-shared-subcollection-design"><form data-shared-subcollection-design-form data-editor-dirty="false">
    <div><h3>Shared Subcollection Card Design</h3><p class="admin-note">One default card size and background for every current and future Subcollection. Individual Subcollection images and their size/position remain independent.</p></div>
    <div class="admin-shared-subcollection-design-workspace">
      <aside data-shared-subcollection-design-preview></aside>
      <div class="admin-shared-subcollection-design-controls">
        <div class="admin-shared-subcollection-heading-controls">
          <h4>All Collection Page Headings</h4>
          <p class="admin-note">Each page keeps its own words. These shared controls change the heading appearance for Sport Legends, Movie Stars, every other Collection page, and future Collections.</p>
          ${sectionLayoutSelectMarkup('pageHeadingFontFamily', 'Heading Font', design.pageHeadingFontFamily, [
            'inherit', '"Arial Black", "Helvetica Neue", Arial, sans-serif', '"Helvetica Neue", Arial, sans-serif',
            'Arial, Helvetica, sans-serif', '"Trebuchet MS", Arial, sans-serif', 'Georgia, "Times New Roman", serif'
          ])}
          <label>Heading Color<input name="pageHeadingColor" type="color" value="${escapeAdminHtml(design.pageHeadingColor)}"></label>
          ${sectionLayoutRangeMarkup('pageHeadingFontSizePx', 'Heading Size', design.pageHeadingFontSizePx, 26, 80, 'px')}
          ${sectionLayoutRangeMarkup('pageHeadingFontWeight', 'Heading Weight', design.pageHeadingFontWeight, 400, 900)}
        </div>
        <label>Shared Background<select name="backgroundImage">${productVisualOptionsMarkup('background', design.backgroundImage)}</select></label>
        ${categoryDisplayRangeMarkup('cardWidthPx', 'Card Width', design.cardWidthPx, 220, 420, 'px')}
        ${categoryDisplayRangeMarkup('stageHeightPx', 'Image Stage Height', design.stageHeightPx, 180, 520, 'px')}
        ${categoryDisplayRangeMarkup('backgroundPositionX', 'Background Left / Right', position.x, 0, 100, '%')}
        ${categoryDisplayRangeMarkup('backgroundPositionY', 'Background Up / Down', position.y, 0, 100, '%')}
        ${categoryDisplayRangeMarkup('backgroundWidthPercent', 'Background Width', design.backgroundWidthPercent, 50, 300, '%')}
        ${categoryDisplayRangeMarkup('backgroundHeightPercent', 'Background Height', design.backgroundHeightPercent, 50, 300, '%')}
        ${categoryDisplayRangeMarkup('backgroundSizePercent', 'Background Zoom', design.backgroundSizePercent, 50, 300, '%')}
        <div class="admin-panel-actions"><button type="button" data-center-shared-subcollection-background>Center Background</button><button type="button" data-reset-shared-subcollection-design>Reset Shared Design</button></div>
        <button type="button" data-apply-shared-subcollection-design-all>Make ${count} Existing Subcollections Use This Shared Design</button>
        <p class="admin-note">Use the single Save All Collection &amp; Subcollection Changes Live button above when ready. This never changes Subcollection standee images, standee placement, text, Products, assignments, visibility, order, or pricing.</p>
        <p class="admin-status" data-shared-subcollection-design-status>Using the saved shared default.</p>
      </div>
    </div>
  </form></section>`;
}

function childGroupsWorkspaceMarkup(mainCollections, categories) {
  if (!mainCollections.length) return '<p class="admin-note">Create a Main Collection before adding Subcollections.</p>';
  return `${sharedSubcollectionCardDesignMarkup()}${mainCollections.map((masterCategory) => `
    <section class="admin-child-group-master" data-category-card="${escapeAdminHtml(masterCategory.key)}">
      <header><div><span class="admin-note">Main Collection</span><h3>${escapeAdminHtml(masterCategory.title || masterCategory.key)}</h3></div><code>${escapeAdminHtml(masterCategory.key)}</code></header>
      ${childGroupMarkup(masterCategory, categories)}
    </section>`).join('')}`;
}

function previewSharedSubcollectionCardDesign(form) {
  const preview = form?.querySelector('[data-shared-subcollection-design-preview]');
  if (!preview) return;
  const design = subcollectionCardDesignFromForm(form);
  const sample = normalizedChildGroupsForBackgroundBatch().find((category) => category.card?.image) || {};
  const presentation = window.MVPLUX_CATEGORY_PRESENTATION.resolveCategoryPresentation({
    ...sample,
    key: sample.key || '__subcollection-preview__',
    title: sample.title || 'Subcollection',
    description: sample.description || 'Shared card design preview',
    card: { ...(sample.card || {}), backgroundImage: '' },
    displaySettings: {
      ...(sample.displaySettings || {}),
      backgroundImage: '', backgroundPosition: undefined, backgroundSizePercent: undefined,
      backgroundWidthPercent: undefined, backgroundHeightPercent: undefined
    }
  }, { mode: 'draft', globalDisplaySettings: { subcollectionCards: design }, defaultBackground: design.backgroundImage });
  const layout = window.MVPLUX_CATEGORY_PRESENTATION.resolveCategoryCardLayout(presentation);
  preview.innerHTML = `<article class="sport-type-card admin-subcollection-design-preview" style="width:min(100%,${design.cardWidthPx}px)">
    <h4 class="admin-subcollection-page-heading-preview" style="font-family:${escapeAdminHtml(design.pageHeadingFontFamily)};color:${escapeAdminHtml(design.pageHeadingColor)};font-size:${design.pageHeadingFontSizePx}px;font-weight:${design.pageHeadingFontWeight}">Sport Legends</h4>
    <span class="sport-type-card-stage" style="height:${design.stageHeightPx}px">
      <span class="category-background-layer" style="background-image:url('${escapeAdminHtml(presentation.background)}');background-position:${escapeAdminHtml(layout.backgroundPosition)};transform:${layout.backgroundTransform}"></span>
      ${presentation.image ? `<img class="product-cutout" src="${escapeAdminHtml(presentation.image)}" alt="Sample Subcollection" style="--subcollection-image-size:${layout.imageSizePercent}%;height:${layout.imageSizePercent}%;left:${layout.imageLeftPercent}%;bottom:${layout.imageBottomPercent}%;transform:${layout.imageTransform}">` : '<span class="admin-category-no-image">No sample Subcollection image</span>'}
    </span><span>${escapeAdminHtml(presentation.title)}</span><p>${escapeAdminHtml(presentation.description)}</p>
  </article>`;
}

function bindSharedSubcollectionCardDesignController() {
  const form = document.querySelector('[data-shared-subcollection-design-form]');
  if (!form || form.dataset.bound === 'true') return;
  form.dataset.bound = 'true';
  previewSharedSubcollectionCardDesign(form);
  const changed = (event) => {
    syncCategoryDisplayControl(form, event.target);
    syncSectionLayoutControl(form, event.target);
    syncCategoryDisplayOutputs(form);
    form.dataset.editorDirty = 'true';
    form.querySelector('[data-shared-subcollection-design-status]').textContent = 'UNSAVED CHANGES — use Save All Collection & Subcollection Changes Live.';
    previewSharedSubcollectionCardDesign(form);
  };
  form.addEventListener('input', changed);
  form.addEventListener('change', changed);
  form.querySelector('[data-center-shared-subcollection-background]')?.addEventListener('click', () => {
    setCategoryDisplayControlValue(form, 'backgroundPositionX', 50);
    setCategoryDisplayControlValue(form, 'backgroundPositionY', 50);
    changed({ target: form.elements.namedItem('backgroundPositionX') });
  });
  form.querySelector('[data-reset-shared-subcollection-design]')?.addEventListener('click', () => {
    const defaults = subcollectionCardDesignDefaults();
    form.elements.namedItem('backgroundImage').value = defaults.backgroundImage;
    form.elements.namedItem('pageHeadingFontFamily').value = defaults.pageHeadingFontFamily;
    form.elements.namedItem('pageHeadingColor').value = defaults.pageHeadingColor;
    ['pageHeadingFontSizePx', 'pageHeadingFontWeight'].forEach((name) => {
      const range = form.querySelector(`[data-section-layout-range="${name}"]`);
      if (range) {
        range.value = String(defaults[name]);
        syncSectionLayoutControl(form, range);
      }
    });
    const position = categoryBackgroundPositionParts(defaults.backgroundPosition);
    Object.entries({ ...defaults, backgroundPositionX: position.x, backgroundPositionY: position.y })
      .forEach(([name, value]) => setCategoryDisplayControlValue(form, name, value));
    changed({ target: form.elements.namedItem('cardWidthPx') });
  });
  form.querySelector('[data-apply-shared-subcollection-design-all]')?.addEventListener('click', () => {
    const count = normalizedChildGroupsForBackgroundBatch().length;
    if (!window.confirm(`Make ${count} existing Subcollection${count === 1 ? '' : 's'} use this shared card/background design?\n\nTheir images, image placement, text, Products, assignments, visibility, order, and pricing will not change.`)) return;
    form.dataset.resetExistingOverrides = 'true';
    changed({ target: form.elements.namedItem('cardWidthPx') });
    form.querySelector('[data-shared-subcollection-design-status]').textContent = `${count} existing Subcollections will use the shared background after Save All Live.`;
  });
}

const CATEGORY_IMAGE_SIZE_DEFAULT = 63;
const CATEGORY_IMAGE_SIZE_MIN = 10;
const CATEGORY_IMAGE_SIZE_MAX = 250;
const CATEGORY_BACKGROUND_SIZE_DEFAULT = 100;
const CATEGORY_BACKGROUND_SIZE_MIN = 50;
const CATEGORY_BACKGROUND_SIZE_MAX = 300;
const CATEGORY_TEXT_SIZE_DEFAULT = 100;

function safeCategoryDisplayNumber(value, fallback, minimum, maximum) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < minimum) return fallback;
  return Math.min(maximum, number);
}

function safeCategoryTextAlignment(value) {
  return ['left', 'center', 'right'].includes(String(value)) ? String(value) : 'center';
}

function categoryBackgroundPositionParts(value = 'center bottom') {
  const wordValue = String(value || 'center bottom').trim().toLowerCase();
  const words = { left: 0, center: 50, right: 100, top: 0, bottom: 100 };
  const parts = wordValue.split(/\s+/);
  const parse = (part, fallback) => part?.endsWith('%') && Number.isFinite(Number.parseFloat(part))
    ? Math.max(0, Math.min(100, Number.parseFloat(part)))
    : (words[part] ?? fallback);
  return { x: parse(parts[0], 50), y: parse(parts[1], 50) };
}

function effectiveCategoryDisplaySettings(category = {}) {
  return effectiveAdminCategoryPresentation(category).display;
}

function effectiveCategoryBackground(category = {}) {
  return effectiveAdminCategoryPresentation(category).background;
}

function effectiveAdminCategoryPresentation(category = {}) {
  const shared = category.parentKey ? null : sharedCollectionBackgroundConfiguration();
  const presentationCategory = shared ? {
    ...category,
    card: { ...(category.card || {}), backgroundImage: shared.backgroundImage },
    displaySettings: { ...(category.displaySettings || {}), ...shared }
  } : category;
  return window.MVPLUX_CATEGORY_PRESENTATION.resolveCategoryPresentation(presentationCategory, {
    mode: 'draft',
    globalDisplaySettings: adminLiveSettings?.globalDisplaySettings || adminPublishedBaseline?.globalDisplaySettings || {},
    defaultBackground: IMAGE_IMPORT_DEFAULT_BACKGROUND
  });
}

function repositoryCategoryImageLibrary() {
  const values = new Set([...creationImageLibrary('category'), ...creationImageLibrary('background')]);
  repositoryImagePaths.forEach((path) => values.add(path));
  imageDraftInventory.forEach((entry) => { if (validatePublishImagePath(String(entry?.path || ''))) values.add(entry.path); });
  const paths = [...values].filter((path) => (
    validatePublishImagePath(String(path || ''))
    && imageReferenceExistsInLoadedInventory(path)
  ));
  return preferOrganizedRepositoryImagePaths(paths)
    .sort((left, right) => creationImageLabel(left).localeCompare(creationImageLabel(right)));
}

const LEGACY_REPOSITORY_IMAGE_FOLDER = /^(?:Business|CustomPhotoStandees|DinosaurAnimalStandees|DinosaurCreatureStandees|FaithCelebrationStandees|FanBackgrounds|FanRequestStandees|FrontPageWeb|GameFantasyStandees|Herobackgroundparts|HolidayStandees|MovieCharacterStandees|Moviestars|MusicArtistStandees|PartyPackStandees|PeoplePublicFigureStandees|SportLegendStandees)(?:\/|$)/i;

function preferOrganizedRepositoryImagePaths(paths) {
  const organizedNames = new Set(paths
    .filter((path) => !LEGACY_REPOSITORY_IMAGE_FOLDER.test(path.replace(/^images\//i, '')))
    .map((path) => path.split('/').pop()?.toLowerCase())
    .filter(Boolean));
  return paths.filter((path) => {
    const relative = path.replace(/^images\//i, '');
    const filename = path.split('/').pop()?.toLowerCase();
    return !LEGACY_REPOSITORY_IMAGE_FOLDER.test(relative) || !organizedNames.has(filename);
  });
}

function imageReferenceExistsInLoadedInventory(path) {
  if (!imageInventoryLoaded) return true;
  const reference = String(path || '');
  if (imageInventorySource === 'local') return imageDraftInventory.some((entry) => entry?.path === reference);
  return repositoryImagePaths.has(reference);
}

function repositoryCategoryImageFolder(path) {
  return String(path || '').replace(/^images\//i, '').split('/')[0] || 'Other';
}

function preferredCategoryImageFolder(category, kind, library) {
  if (category.key === '__shared-collection-background__') {
    return library.some((path) => repositoryCategoryImageFolder(path) === 'CardBackgrounds') ? 'CardBackgrounds' : '';
  }
  const preferredPath = preferredCategoryImages(category, kind)
    .find((path) => library.includes(path));
  return preferredPath ? repositoryCategoryImageFolder(preferredPath) : '';
}

function preferredCategoryImages(category, kind = 'category') {
  const values = new Set();
  const add = (path) => { if (validatePublishImagePath(String(path || ''))) values.add(String(path)); };
  if (kind === 'background') {
    add(category.card?.backgroundImage);
    add(category.displaySettings?.backgroundImage);
    add(IMAGE_IMPORT_DEFAULT_BACKGROUND);
  } else add(category.card?.image);
  categoryAssignedProducts(category.key).forEach((product) => {
    if (kind === 'background') add(product.backgroundImage);
    else {
      add(product.cutoutImage);
      (product.imageChoices || []).forEach((choice) => add(choice.image || choice.src));
    }
  });
  return [...values];
}

function categoryImagePickerChoices(paths, selected = '') {
  return paths.map((path) => `<button type="button" class="admin-category-image-choice ${path === selected ? 'selected' : ''}" data-category-image-choice="${escapeAdminHtml(path)}" title="${escapeAdminHtml(creationImageLabel(path))}">
    <img src="${escapeAdminHtml(path)}" alt="" loading="lazy" data-admin-safe-image><span>${escapeAdminHtml(creationImageLabel(path))}</span><em>${path === selected ? 'Current' : 'Use This Image'}</em>
  </button>`).join('');
}

function adminImageReferencePresentation(value, { background = false } = {}) {
  const reference = String(value || '').trim();
  const validation = adminStateUtils.validateAdminImageReference(reference, { allowBlank: true });
  if (!reference) return {
    reference: '', valid: true,
    label: background ? 'Shared default background' : 'No image selected',
    preview: background ? IMAGE_IMPORT_DEFAULT_BACKGROUND : ''
  };
  if (!validation.valid) return {
    reference, valid: false,
    label: /^data:image\//i.test(reference) ? 'Legacy Base64 image' : 'Invalid embedded image',
    preview: background ? IMAGE_IMPORT_DEFAULT_BACKGROUND : ''
  };
  return { reference, valid: true, label: creationImageLabel(reference), preview: reference };
}

function categoryVisualImagePicker(category, kind = 'category') {
  const isBackground = kind === 'background';
  const objectName = category.parentKey ? 'Subcollection' : 'Homepage Collection Card';
  const selected = String(isBackground ? category.card?.backgroundImage || '' : category.card?.image || '');
  const presentation = adminImageReferencePresentation(selected, { background: isBackground });
  return `<section class="admin-category-image-picker" data-category-image-picker data-category-key="${escapeAdminHtml(category.key)}" data-image-kind="${kind}">
    <div class="admin-category-current-image">
      <strong>Current ${objectName} ${isBackground ? 'Background' : 'Image'}</strong>
      ${presentation.preview ? `<img src="${escapeAdminHtml(presentation.preview)}" alt="Current ${objectName} ${isBackground ? 'background' : 'image'}" data-category-current-image>` : '<span class="admin-category-no-image" data-category-current-image>No image</span>'}
      <span data-category-current-label data-invalid-image="${presentation.valid ? 'false' : 'true'}">${escapeAdminHtml(presentation.label)}</span>
      <div class="admin-panel-actions">
        <button type="button" data-change-category-image>${presentation.valid ? `Change ${objectName} ${isBackground ? 'Background' : 'Image'}` : `Replace ${objectName} ${isBackground ? 'Background' : 'Image'}`}</button>
        ${isBackground ? (category.parentKey || category.key === '__new-category__' ? '<button type="button" data-use-shared-category-background>Use Shared Default</button>' : '<button type="button" data-use-shared-collection-background>Use Shared Background</button>') + '<button type="button" data-remove-category-image>Remove Custom Background</button>' : '<button type="button" data-remove-category-image>Remove Image</button>'}
      </div>
      ${presentation.valid && selected ? `<details class="admin-technical-details"><summary>Image reference</summary><code data-category-current-path>${escapeAdminHtml(selected)}</code></details>` : ''}
    </div>
    <input name="${isBackground ? 'cardBackgroundImage' : 'cardImage'}" type="hidden" value="${escapeAdminHtml(presentation.valid ? selected : '')}" data-preserve-invalid-reference="${presentation.valid ? 'false' : 'true'}">
    <details class="admin-category-image-browser">
      <summary>Choose ${objectName} ${isBackground ? 'Background' : 'Image'}</summary>
      <button type="button" data-search-all-category-images>Search All Repository Images</button>
      <div class="admin-category-image-search-controls" data-category-image-search-controls hidden>
        <label>Search repository images<input type="search" data-category-image-search placeholder="Search filename or folder"></label>
        <label>Folder<select data-category-image-folder><option value="">All folders</option></select></label>
      </div>
      <p class="admin-note">All repository images are available. Search by folder or filename, such as Movie Stars, Holidays, or Sport Legends.</p>
      <div class="admin-category-image-gallery" data-category-image-gallery><p class="admin-note">Choose Change Image to load all repository images.</p></div>
    </details>
  </section>`;
}

function populateNewCategoryVisualPickers(form) {
  const draft = { key: '__new-category__', card: {}, displaySettings: {} };
  form.querySelectorAll('[data-new-category-image-picker]').forEach((mount) => {
    mount.innerHTML = categoryVisualImagePicker(draft, mount.dataset.newCategoryImagePicker === 'background' ? 'background' : 'category');
  });
}

function categoryDisplayRangeMarkup(name, label, value, minimum, maximum, suffix = '') {
  return `<label class="admin-category-range-control"><span class="admin-category-range-heading">${label} <output data-category-display-output="${name}">${value}${suffix}</output></span>
    <span class="admin-category-range-inputs"><input name="${name}" type="range" min="${minimum}" max="${maximum}" step="1" value="${value}" data-category-display-range="${name}">
    <span class="admin-category-range-value"><input type="number" min="${minimum}" max="${maximum}" step="1" value="${value}" data-category-display-number="${name}" aria-label="${label} numeric value">${suffix}</span></span>
    <small>${minimum}${suffix}–${maximum}${suffix}</small>
  </label>`;
}

function sharedCollectionBackgroundDefaults() {
  return {
    backgroundImage: IMAGE_IMPORT_DEFAULT_BACKGROUND,
    backgroundPosition: '50% 100%',
    backgroundPositionX: 50,
    backgroundPositionY: 100,
    backgroundSizePercent: 100,
    backgroundWidthPercent: 100,
    backgroundHeightPercent: 100
  };
}

const FEATURED_CATEGORIES_SECTION_LAYOUT_KEY = 'featuredCategories';

function featuredCategoriesSectionLayoutDefaults() {
  return window.MVPLUX_STOREFRONT_SECTION_LAYOUT.normalize(FEATURED_CATEGORIES_SECTION_LAYOUT_KEY, {});
}

function featuredCategoriesSectionLayoutConfiguration() {
  const globalDisplaySettings = adminLiveSettings?.globalDisplaySettings || adminPublishedBaseline?.globalDisplaySettings || {};
  return window.MVPLUX_STOREFRONT_SECTION_LAYOUT.fromGlobalDisplaySettings(
    'featuredCategories',
    globalDisplaySettings
  );
}

function featuredCategoriesSectionLayoutFromForm(form) {
  return window.MVPLUX_STOREFRONT_SECTION_LAYOUT.normalize(FEATURED_CATEGORIES_SECTION_LAYOUT_KEY, {
    sectionMaxWidthPx: form?.elements.namedItem('sectionMaxWidthPx')?.value,
    horizontalPaddingPx: form?.elements.namedItem('horizontalPaddingPx')?.value,
    verticalPaddingPx: form?.elements.namedItem('verticalPaddingPx')?.value,
    cardGapPx: form?.elements.namedItem('cardGapPx')?.value,
    desktopColumns: form?.elements.namedItem('desktopColumns')?.value,
    imageAreaMinHeightPx: form?.elements.namedItem('imageAreaMinHeightPx')?.value,
    textBoxHeightPx: form?.elements.namedItem('textBoxHeightPx')?.value,
    titleFontSizePx: form?.elements.namedItem('titleFontSizePx')?.value,
    titleFontWeight: form?.elements.namedItem('titleFontWeight')?.value,
    descriptionFontSizePx: form?.elements.namedItem('descriptionFontSizePx')?.value,
    descriptionFontWeight: form?.elements.namedItem('descriptionFontWeight')?.value,
    titleLineHeightPercent: form?.elements.namedItem('titleLineHeightPercent')?.value,
    descriptionLineHeightPercent: form?.elements.namedItem('descriptionLineHeightPercent')?.value,
    textGapPx: form?.elements.namedItem('textGapPx')?.value,
    textPaddingPx: form?.elements.namedItem('textPaddingPx')?.value,
    titleFontFamily: form?.elements.namedItem('titleFontFamily')?.value,
    descriptionFontFamily: form?.elements.namedItem('descriptionFontFamily')?.value,
    textAlign: form?.elements.namedItem('textAlign')?.value
  });
}

function sectionLayoutRangeMarkup(name, label, value, minimum, maximum, suffix = '') {
  return `<label class="admin-category-range-control"><span class="admin-category-range-heading">${label} <output data-section-layout-output="${name}">${value}${suffix}</output></span>
    <span class="admin-category-range-inputs"><input name="${name}" type="range" min="${minimum}" max="${maximum}" step="1" value="${value}" data-section-layout-range="${name}">
    <span class="admin-category-range-value"><input type="number" min="${minimum}" max="${maximum}" step="1" value="${value}" data-section-layout-number="${name}" aria-label="${label} numeric value">${suffix}</span></span>
    <small>${minimum}${suffix}–${maximum}${suffix}</small>
  </label>`;
}

function sectionLayoutSelectMarkup(name, label, value, choices) {
  return `<label>${label}<select name="${name}" data-section-layout-select="${name}">${choices.map((choice) => `<option value="${escapeAdminHtml(choice)}" ${choice === value ? 'selected' : ''}>${escapeAdminHtml(choice === 'inherit' ? 'Storefront Default' : choice)}</option>`).join('')}</select></label>`;
}

function syncSectionLayoutControl(form, target) {
  const name = target?.dataset.sectionLayoutNumber || target?.dataset.sectionLayoutRange;
  if (!name) return false;
  const range = form.querySelector(`[data-section-layout-range="${CSS.escape(name)}"]`);
  const number = form.querySelector(`[data-section-layout-number="${CSS.escape(name)}"]`);
  if (!range || !number) return false;
  const value = Math.max(Number(range.min), Math.min(Number(range.max), Number(target.value) || 0));
  range.value = String(value);
  number.value = String(value);
  const output = form.querySelector(`[data-section-layout-output="${CSS.escape(name)}"]`);
  const suffix = name === 'desktopColumns' || name.endsWith('Weight') ? '' : (name.endsWith('Percent') ? '%' : 'px');
  if (output) output.textContent = `${value}${suffix}`;
  return true;
}

function setSectionLayoutControlValue(form, name, requestedValue) {
  const range = form?.querySelector(`[data-section-layout-range="${CSS.escape(name)}"]`);
  const number = form?.querySelector(`[data-section-layout-number="${CSS.escape(name)}"]`);
  if (!range || !number) return false;
  const value = Math.max(Number(range.min), Math.min(Number(range.max), Math.round(Number(requestedValue) || 0)));
  range.value = String(value);
  number.value = String(value);
  const output = form.querySelector(`[data-section-layout-output="${CSS.escape(name)}"]`);
  const suffix = name === 'desktopColumns' || name.endsWith('Weight') ? '' : (name.endsWith('Percent') ? '%' : 'px');
  if (output) output.textContent = `${value}${suffix}`;
  return true;
}

function featuredCategoriesSectionLayoutOperation(configuration) {
  const sectionLayouts = adminLiveSettings?.globalDisplaySettings?.sectionLayouts || {};
  return {
    type: 'value',
    collectionKey: 'globalDisplaySettings',
    entryKey: 'sectionLayouts',
    baseValue: structuredClone(sectionLayouts),
    value: {
      ...structuredClone(sectionLayouts),
      [FEATURED_CATEGORIES_SECTION_LAYOUT_KEY]: window.MVPLUX_STOREFRONT_SECTION_LAYOUT.normalize(
        FEATURED_CATEGORIES_SECTION_LAYOUT_KEY,
        configuration
      )
    }
  };
}

function categoryBackgroundConfiguration(category = {}) {
  const defaults = sharedCollectionBackgroundDefaults();
  const display = category.displaySettings || {};
  const position = categoryBackgroundPositionParts(display.backgroundPosition || defaults.backgroundPosition);
  return {
    backgroundImage: String(category.card?.backgroundImage || defaults.backgroundImage),
    backgroundPosition: `${position.x}% ${position.y}%`,
    backgroundPositionX: position.x,
    backgroundPositionY: position.y,
    backgroundSizePercent: safeCategoryDisplayNumber(display.backgroundSizePercent, defaults.backgroundSizePercent, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX),
    backgroundWidthPercent: safeCategoryDisplayNumber(display.backgroundWidthPercent, defaults.backgroundWidthPercent, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX),
    backgroundHeightPercent: safeCategoryDisplayNumber(display.backgroundHeightPercent, defaults.backgroundHeightPercent, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX)
  };
}

function sharedCollectionBackgroundConfiguration() {
  const categories = normalizedMainCollectionsForBatch();
  if (!categories.length) return sharedCollectionBackgroundDefaults();
  const groups = new Map();
  categories.forEach((category) => {
    const configuration = categoryBackgroundConfiguration(category);
    const key = JSON.stringify(configuration);
    const group = groups.get(key) || { configuration, count: 0 };
    group.count += 1;
    groups.set(key, group);
  });
  return [...groups.values()].sort((left, right) => right.count - left.count)[0].configuration;
}

function categoryUsesSharedCollectionBackground(category = {}) {
  return JSON.stringify(categoryBackgroundConfiguration(category)) === JSON.stringify(sharedCollectionBackgroundConfiguration());
}

function sharedCollectionBackgroundFromForm(form) {
  const data = new FormData(form);
  return {
    backgroundImage: String(data.get('cardBackgroundImage') || ''),
    backgroundPosition: `${data.get('backgroundPositionX') || 50}% ${data.get('backgroundPositionY') || 100}%`,
    backgroundPositionX: safeCategoryDisplayNumber(data.get('backgroundPositionX'), 50, 0, 100),
    backgroundPositionY: safeCategoryDisplayNumber(data.get('backgroundPositionY'), 100, 0, 100),
    backgroundSizePercent: safeCategoryDisplayNumber(data.get('backgroundSizePercent'), 100, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX),
    backgroundWidthPercent: safeCategoryDisplayNumber(data.get('backgroundWidthPercent'), 100, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX),
    backgroundHeightPercent: safeCategoryDisplayNumber(data.get('backgroundHeightPercent'), 100, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX)
  };
}

function sharedCollectionBackgroundSource(configuration) {
  return {
    key: '__shared-collection-background__',
    card: { backgroundImage: configuration.backgroundImage },
    displaySettings: {
      backgroundPosition: configuration.backgroundPosition,
      backgroundSizePercent: configuration.backgroundSizePercent,
      backgroundWidthPercent: configuration.backgroundWidthPercent,
      backgroundHeightPercent: configuration.backgroundHeightPercent
    }
  };
}

function previewSharedCollectionBackground(form) {
  const preview = form?.querySelector('[data-shared-collection-background-preview]');
  if (!preview) return;
  const configuration = sharedCollectionBackgroundFromForm(form);
  const sample = normalizedMainCollectionsForBatch().find((category) => (
    category.card?.image && imageReferenceExistsInLoadedInventory(category.card.image)
  )) || {};
  const presentation = window.MVPLUX_CATEGORY_PRESENTATION.resolveCategoryPresentation({
    key: '__shared-preview__',
    title: 'Shared Collection Background Preview',
    description: 'The standee remains independent from the background.',
    card: { image: sample.card?.image || '', backgroundImage: configuration.backgroundImage },
    displaySettings: {
      ...(sample.displaySettings || {}),
      backgroundPosition: configuration.backgroundPosition,
      backgroundSizePercent: configuration.backgroundSizePercent,
      backgroundWidthPercent: configuration.backgroundWidthPercent,
      backgroundHeightPercent: configuration.backgroundHeightPercent
    }
  }, { mode: 'draft', defaultBackground: IMAGE_IMPORT_DEFAULT_BACKGROUND, globalDisplaySettings: {} });
  const layout = window.MVPLUX_CATEGORY_PRESENTATION.resolveCategoryCardLayout(presentation);
  preview.innerHTML = `<article class="product-card admin-master-category-card admin-category-placement-preview">
    <div class="product-stage-preview admin-category-storefront-stage admin-category-preview-stage">
      <span class="category-background-layer admin-category-preview-background" style="background-image:url('${escapeAdminHtml(presentation.background)}');background-position:${escapeAdminHtml(layout.backgroundPosition)};transform:${layout.backgroundTransform}" aria-hidden="true"></span>
      ${presentation.image ? `<img class="product-cutout" src="${escapeAdminHtml(presentation.image)}" alt="Sample standee" data-admin-safe-image data-admin-image-role="sample" style="height:${layout.imageSizePercent}%;left:${layout.imageLeftPercent}%;bottom:${layout.imageBottomPercent}%">` : '<span class="admin-category-no-image">No available sample standee image</span>'}
    </div>
    <h3><span class="product-title-link">Shared Collection Background</span></h3>
    <p class="product-description">Background changes never resize or reposition the standee.</p>
  </article>`;
  syncCategoryDisplayOutputs(form);
  previewFeaturedCategoriesSectionLayout(form);
}

function previewFeaturedCategoriesSectionLayout(form) {
  const preview = form?.querySelector('[data-featured-categories-layout-preview]');
  if (!preview) return;
  const layoutConfiguration = featuredCategoriesSectionLayoutFromForm(form);
  const textPreview = form.querySelector('[data-shared-category-text-preview]');
  if (textPreview) textPreview.innerHTML = `<div style="height:${layoutConfiguration.textBoxHeightPx}px;gap:${layoutConfiguration.textGapPx}px;padding:${layoutConfiguration.textPaddingPx}px;text-align:${layoutConfiguration.textAlign}">
    <strong style="font-family:${escapeAdminHtml(layoutConfiguration.titleFontFamily)};font-size:${layoutConfiguration.titleFontSizePx}px;font-weight:${layoutConfiguration.titleFontWeight};line-height:${layoutConfiguration.titleLineHeightPercent}%">Movie Stars</strong>
    <em>Featured Collection</em>
    <small style="font-family:${escapeAdminHtml(layoutConfiguration.descriptionFontFamily)};font-size:${layoutConfiguration.descriptionFontSizePx}px;font-weight:${layoutConfiguration.descriptionFontWeight};line-height:${layoutConfiguration.descriptionLineHeightPercent}%">Explore movie character standees.</small>
  </div>`;
  const backgroundConfiguration = sharedCollectionBackgroundFromForm(form);
  const categories = normalizedMainCollectionsForBatch().filter((category) => category.visible !== false && category.homepageVisible !== false);
  const samples = Array.from({ length: 8 }, (_, index) => categories[index] || {
    key: `preview-${index + 1}`,
    title: `Collection ${index + 1}`,
    description: 'Featured standee collection',
    card: {},
    displaySettings: {}
  });
  const previewWidth = window.MVPLUX_STOREFRONT_SECTION_LAYOUT.previewWidthPercent(
    FEATURED_CATEGORIES_SECTION_LAYOUT_KEY,
    layoutConfiguration
  );
  preview.innerHTML = `<section class="admin-featured-categories-grid-preview" style="width:${previewWidth}%;--admin-featured-layout-padding-x:${layoutConfiguration.horizontalPaddingPx}px;--admin-featured-layout-padding-y:${layoutConfiguration.verticalPaddingPx}px;--admin-featured-layout-gap:${layoutConfiguration.cardGapPx}px;--admin-featured-layout-columns:${layoutConfiguration.desktopColumns};--admin-featured-image-height:${Math.max(110, Math.round(layoutConfiguration.imageAreaMinHeightPx * .45))}px;--admin-featured-text-height:${Math.max(52, Math.round(layoutConfiguration.textBoxHeightPx * .7))}px;--admin-featured-title-size:${Math.max(10, Math.round(layoutConfiguration.titleFontSizePx * .72))}px;--admin-featured-title-weight:${layoutConfiguration.titleFontWeight};--admin-featured-description-size:${Math.max(8, Math.round(layoutConfiguration.descriptionFontSizePx * .72))}px;--admin-featured-description-weight:${layoutConfiguration.descriptionFontWeight};--admin-featured-title-line-height:${layoutConfiguration.titleLineHeightPercent}%;--admin-featured-description-line-height:${layoutConfiguration.descriptionLineHeightPercent}%;--admin-featured-text-gap:${layoutConfiguration.textGapPx}px;--admin-featured-text-padding:${layoutConfiguration.textPaddingPx}px;--admin-featured-title-font:${escapeAdminHtml(layoutConfiguration.titleFontFamily)};--admin-featured-description-font:${escapeAdminHtml(layoutConfiguration.descriptionFontFamily)};--admin-featured-text-align:${layoutConfiguration.textAlign}">
    <h4>Featured Standee Categories</h4>
    <div class="admin-featured-categories-preview-grid">
      ${samples.map((category) => {
        const presentation = window.MVPLUX_CATEGORY_PRESENTATION.resolveCategoryPresentation({
          ...category,
          card: { ...(category.card || {}), backgroundImage: backgroundConfiguration.backgroundImage },
          displaySettings: {
            ...(category.displaySettings || {}),
            backgroundPosition: backgroundConfiguration.backgroundPosition,
            backgroundSizePercent: backgroundConfiguration.backgroundSizePercent,
            backgroundWidthPercent: backgroundConfiguration.backgroundWidthPercent,
            backgroundHeightPercent: backgroundConfiguration.backgroundHeightPercent
          }
        }, { mode: 'draft', defaultBackground: IMAGE_IMPORT_DEFAULT_BACKGROUND, globalDisplaySettings: {} });
        const cardLayout = window.MVPLUX_CATEGORY_PRESENTATION.resolveCategoryCardLayout(presentation);
        return `<article class="admin-featured-categories-preview-card">
          <div class="admin-featured-categories-preview-text"><strong>${escapeAdminHtml(presentation.title)}</strong>${presentation.funFact ? `<em>${escapeAdminHtml(presentation.funFact)}</em>` : ''}<small>${escapeAdminHtml(presentation.description)}</small></div>
          <div class="admin-featured-categories-preview-stage">
            <span class="category-background-layer" style="background-image:url('${escapeAdminHtml(presentation.background)}');background-position:${escapeAdminHtml(cardLayout.backgroundPosition)};transform:${cardLayout.backgroundTransform}" aria-hidden="true"></span>
            ${presentation.image ? `<img src="${escapeAdminHtml(presentation.image)}" alt="" style="height:${cardLayout.imageSizePercent}%;left:${cardLayout.imageLeftPercent}%;bottom:${cardLayout.imageBottomPercent}%">` : ''}
          </div>
        </article>`;
      }).join('')}
    </div>
  </section>`;
}

function sharedCollectionBackgroundPicker(configuration) {
  const presentation = adminImageReferencePresentation(configuration.backgroundImage, { background: true });
  return `<section class="admin-category-image-picker" data-category-image-picker data-category-key="__shared-collection-background__" data-image-kind="background">
    <div class="admin-category-current-image">
      <strong>Shared Collection Card Background Image</strong>
      <img src="${escapeAdminHtml(presentation.preview || IMAGE_IMPORT_DEFAULT_BACKGROUND)}" alt="Current shared Collection background" data-category-current-image>
      <span data-category-current-label>${escapeAdminHtml(presentation.label)}</span>
      <div class="admin-panel-actions"><button type="button" data-change-category-image>Change Background Image</button><button type="button" data-reset-shared-collection-background>Use Shared Default Background</button></div>
    </div>
    <input name="cardBackgroundImage" type="hidden" value="${escapeAdminHtml(configuration.backgroundImage)}" data-preserve-invalid-reference="false">
    <details class="admin-category-image-browser"><summary>Browse Repository Backgrounds</summary><button type="button" data-search-all-category-images>Search All Repository Images</button><div class="admin-category-image-search-controls" data-category-image-search-controls hidden><label>Search repository backgrounds<input type="search" data-category-image-search placeholder="Search filename or folder"></label><label>Folder<select data-category-image-folder><option value="">All folders</option></select></label></div><div class="admin-category-image-gallery" data-category-image-gallery><p class="admin-note">Choose Change Background Image to load available backgrounds.</p></div></details>
  </section>`;
}

function renderSharedCollectionBackgroundController({ force = false } = {}) {
  const mount = document.getElementById('sharedCollectionBackgroundController');
  if (!mount) return;
  const existing = mount.querySelector('[data-shared-collection-background-form]');
  if (!force && existing?.dataset.editorDirty === 'true') return;
  const configuration = sharedCollectionBackgroundConfiguration();
  const sectionLayout = featuredCategoriesSectionLayoutConfiguration();
  const sectionDefinition = window.MVPLUX_STOREFRONT_SECTION_LAYOUT.definitions[FEATURED_CATEGORIES_SECTION_LAYOUT_KEY];
  const count = mainCollectionsForBackgroundBatch().length;
  mount.innerHTML = `<div class="admin-panel-header"><div><h3>Shared Collection Card Background</h3><p class="admin-note">Choose one background and layout for every normalized Main Collection. This shared Homepage Collection Card background does not overwrite any Product Showroom Background. This controller never changes standee images, standee placement, text content, Products, assignments, order, visibility, or pricing.</p></div></div>
    <form data-shared-collection-background-form data-editor-dirty="false">
      <div class="admin-category-editor-workspace admin-shared-background-workspace">
        <aside class="admin-category-preview-column"><strong>Combined Preview</strong><div data-shared-collection-background-preview></div></aside>
        <div class="admin-category-controls-column">
          ${sharedCollectionBackgroundPicker(configuration)}
          <div class="admin-category-position-controls">
            ${categoryDisplayRangeMarkup('backgroundWidthPercent', 'Background Width', configuration.backgroundWidthPercent, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX, '%')}
            ${categoryDisplayRangeMarkup('backgroundHeightPercent', 'Background Height', configuration.backgroundHeightPercent, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX, '%')}
            ${categoryDisplayRangeMarkup('backgroundPositionX', 'Background X Position', configuration.backgroundPositionX, 0, 100, '%')}
            ${categoryDisplayRangeMarkup('backgroundPositionY', 'Background Y Position', configuration.backgroundPositionY, 0, 100, '%')}
            ${categoryDisplayRangeMarkup('backgroundSizePercent', 'Overall Zoom', configuration.backgroundSizePercent, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX, '%')}
          </div>
          ${categoryDisplayAdjustmentButtons('background')}
          <div class="admin-panel-actions"><button type="button" data-center-shared-collection-background>Center Background</button><button type="button" data-reset-shared-collection-background>Reset Background</button></div>
          <p class="admin-note"><strong>${count}</strong> Main Collection${count === 1 ? '' : 's'} will be affected. Standee images and placement will not change.</p>
          <div class="admin-panel-actions"><button type="submit" class="admin-button admin-button-primary">Apply Background to All Main Collections</button><button type="button" class="admin-button admin-button-warning" data-reset-all-shared-collection-backgrounds>Reset All Collection Backgrounds to Shared Default</button></div>
          <p class="admin-status" data-shared-collection-background-status aria-live="polite">Change the background above, then press Apply once. It saves the complete batch and updates the live homepage. Check Hold Collection changes privately only when the change should remain a draft.</p>
        </div>
      </div>
      <section class="admin-featured-categories-layout-editor" aria-labelledby="featuredCategoriesLayoutHeading">
        <div class="admin-featured-categories-layout-controls">
          <div><h4 id="featuredCategoriesLayoutHeading">Featured Categories Section Size & Shared Card Design</h4><p class="admin-note">Control the entire Featured Standee Categories section here. The preview beside these controls shows the real grid, card image area, and shared text styling together.</p></div>
          <details class="admin-featured-section-control-group" name="featured-category-shared-design" open><summary>Image & Section Layout</summary>
            <p class="admin-note">Adjust the outer section, card spacing, and shared image area. Fold this section up when you are ready to work on text.</p>
            <div class="admin-featured-layout-control-groups">
              <fieldset><legend>Outer Section</legend>
                ${sectionLayoutRangeMarkup('sectionMaxWidthPx', 'Section Width', sectionLayout.sectionMaxWidthPx, ...sectionDefinition.limits.sectionMaxWidthPx, 'px')}
                ${sectionLayoutRangeMarkup('horizontalPaddingPx', 'Horizontal Padding', sectionLayout.horizontalPaddingPx, ...sectionDefinition.limits.horizontalPaddingPx, 'px')}
                ${sectionLayoutRangeMarkup('verticalPaddingPx', 'Vertical Padding', sectionLayout.verticalPaddingPx, ...sectionDefinition.limits.verticalPaddingPx, 'px')}
              </fieldset>
              <fieldset><legend>Cards & Image Area</legend>
                ${sectionLayoutRangeMarkup('cardGapPx', 'Space Between Cards', sectionLayout.cardGapPx, ...sectionDefinition.limits.cardGapPx, 'px')}
                ${sectionLayoutRangeMarkup('desktopColumns', 'Cards Across', sectionLayout.desktopColumns, ...sectionDefinition.limits.desktopColumns)}
                ${sectionLayoutRangeMarkup('imageAreaMinHeightPx', 'Card / Standee Stage Height', sectionLayout.imageAreaMinHeightPx, ...sectionDefinition.limits.imageAreaMinHeightPx, 'px')}
                <div class="admin-panel-actions"><button type="button" data-adjust-featured-section-layout="imageAreaMinHeightPx" data-featured-section-layout-adjustment="-40">Shorter Stage</button><button type="button" data-adjust-featured-section-layout="imageAreaMinHeightPx" data-featured-section-layout-adjustment="40">Taller Stage</button></div>
                <p class="admin-note">Stage Height makes every Featured Collection card taller or shorter without enlarging its compact text area or stretching the standee.</p>
              </fieldset>
            </div>
            <div class="admin-panel-actions admin-section-layout-presets">
              <button type="button" data-adjust-featured-section-layout="sectionMaxWidthPx" data-featured-section-layout-adjustment="-50">Narrower</button>
              <button type="button" data-adjust-featured-section-layout="sectionMaxWidthPx" data-featured-section-layout-adjustment="50">Wider</button>
              <button type="button" data-match-fan-showcase-layout>Match Fan Showcase Width</button>
              <button type="button" data-reset-featured-section-layout>Reset Card Layout</button>
            </div>
            <p class="admin-note">Desktop uses the selected Cards Across value. Existing tablet and mobile breakpoints still reduce the grid to two and one columns.</p>
          </details>
          <details class="admin-shared-category-text-style" name="featured-category-shared-design"><summary>Text Area & Style</summary>
            <p class="admin-note">These values style every Featured Standee Categories card. Individual editors control only what each title, subtitle, and description says.</p>
            <div class="admin-shared-text-workspace">
              <div class="admin-shared-text-control-groups">
                <fieldset><legend>Title</legend>
                  ${sectionLayoutSelectMarkup('titleFontFamily', 'Font', sectionLayout.titleFontFamily, sectionDefinition.choices.titleFontFamily)}
                  ${sectionLayoutRangeMarkup('titleFontSizePx', 'Size', sectionLayout.titleFontSizePx, ...sectionDefinition.limits.titleFontSizePx, 'px')}
                  ${sectionLayoutRangeMarkup('titleFontWeight', 'Weight', sectionLayout.titleFontWeight, ...sectionDefinition.limits.titleFontWeight)}
                  ${sectionLayoutRangeMarkup('titleLineHeightPercent', 'Line Height', sectionLayout.titleLineHeightPercent, ...sectionDefinition.limits.titleLineHeightPercent, '%')}
                </fieldset>
                <fieldset><legend>Description</legend>
                  ${sectionLayoutSelectMarkup('descriptionFontFamily', 'Font', sectionLayout.descriptionFontFamily, sectionDefinition.choices.descriptionFontFamily)}
                  ${sectionLayoutRangeMarkup('descriptionFontSizePx', 'Size', sectionLayout.descriptionFontSizePx, ...sectionDefinition.limits.descriptionFontSizePx, 'px')}
                  ${sectionLayoutRangeMarkup('descriptionFontWeight', 'Weight', sectionLayout.descriptionFontWeight, ...sectionDefinition.limits.descriptionFontWeight)}
                  ${sectionLayoutRangeMarkup('descriptionLineHeightPercent', 'Line Height', sectionLayout.descriptionLineHeightPercent, ...sectionDefinition.limits.descriptionLineHeightPercent, '%')}
                </fieldset>
                <fieldset><legend>Text Box</legend>
                  ${sectionLayoutSelectMarkup('textAlign', 'Alignment', sectionLayout.textAlign, sectionDefinition.choices.textAlign)}
                  ${sectionLayoutRangeMarkup('textBoxHeightPx', 'Height', sectionLayout.textBoxHeightPx, ...sectionDefinition.limits.textBoxHeightPx, 'px')}
                  ${sectionLayoutRangeMarkup('textGapPx', 'Space Between Lines', sectionLayout.textGapPx, ...sectionDefinition.limits.textGapPx, 'px')}
                  ${sectionLayoutRangeMarkup('textPaddingPx', 'Inside Padding', sectionLayout.textPaddingPx, ...sectionDefinition.limits.textPaddingPx, 'px')}
                </fieldset>
                <div class="admin-panel-actions"><button type="button" data-shared-text-preset="compact">Compact Text</button><button type="button" data-shared-text-preset="bold">Bold Titles</button><button type="button" data-shared-text-preset="reset">Reset Text Style</button></div>
              </div>
              <div class="admin-shared-text-preview" data-shared-category-text-preview aria-label="Shared text style preview"></div>
            </div>
          </details>
          <div class="admin-panel-actions"><button type="submit" class="admin-button admin-button-primary">Save Featured Categories Layout</button></div>
        </div>
        <div class="admin-featured-categories-layout-preview-column">
          <strong>Live Section, Card Image & Text Preview · 8 cards</strong>
          <div data-featured-categories-layout-preview></div>
        </div>
      </section>
    </form>`;
  const form = mount.querySelector('[data-shared-collection-background-form]');
  form.dataset.initialBackgroundConfiguration = JSON.stringify(configuration);
  form.dataset.initialSectionLayout = JSON.stringify(sectionLayout);
  previewSharedCollectionBackground(form);
}

function publishedCategoryCardForAdmin(categoryKey) {
  const normalized = adminPublishedBaseline?.categories?.[categoryKey];
  if (normalized) return { category: normalized, source: 'normalized' };
  const slug = Object.entries(ADMIN_CATEGORY_CARD_MAP).find(([, key]) => key === categoryKey)?.[0];
  const legacy = slug ? adminPublishedBaseline?.categoryDisplayCards?.[slug] : null;
  if (!legacy) return { category: null, source: 'none' };
  return {
    source: 'legacy',
    category: {
      key: categoryKey,
      title: String(legacy.title || categoryKey),
      description: String(legacy.description || ''),
      card: {
        image: String(legacy.cutoutImage || ''),
        backgroundImage: String(legacy.backgroundImage || ''),
        representativeProductSlug: ''
      },
      displaySettings: {},
      visible: legacy.visible !== false,
      homepageVisible: legacy.visible !== false,
      order: Number.isFinite(Number(legacy.productOrder)) ? Number(legacy.productOrder) : 0
    }
  };
}

function categoryCardDraftStatusMarkup(category) {
  const published = publishedCategoryCardForAdmin(category.key);
  const publishedImage = adminImageReferencePresentation(published.category?.card?.image || '');
  const publishedBackground = adminImageReferencePresentation(published.category?.card?.backgroundImage || '', { background: true });
  const draftImage = adminImageReferencePresentation(category.card?.image || '');
  const draftBackground = adminImageReferencePresentation(category.card?.backgroundImage || '', { background: true });
  const unpublished = categoryLifecycleState(category) !== 'Published';
  const publishedTitle = String(published.category?.title || 'No published Main Collection title');
  const lifecycleMessage = unpublished
    ? `DRAFT PREVIEW — NOT LIVE YET · SAVED PRIVATELY · LIVE VERSION STILL SAYS: “${publishedTitle}” · USE SAVE LIVE WHEN READY`
    : 'LIVE';
  const referenceMarkup = (label, presentation, background, emptyLabel) => `<article>
    ${presentation.preview ? `<img src="${escapeAdminHtml(presentation.preview)}" alt="">` : '<span class="admin-category-reference-empty">No image</span>'}
    <div><strong>${label}</strong><small data-category-reference-image>Image: ${escapeAdminHtml(presentation.reference || emptyLabel)}</small><small data-category-reference-background>Background: ${escapeAdminHtml(background.reference || background.label)}</small></div>
  </article>`;
  return `<section class="admin-category-draft-published-state" data-category-draft-published-state>
    <strong data-category-draft-preview-state data-state="${unpublished ? 'draft' : 'published'}" data-published-category-title="${escapeAdminHtml(publishedTitle)}">${escapeAdminHtml(lifecycleMessage)}</strong>
    <div class="admin-category-reference-compare">
      ${referenceMarkup('Published website currently uses', publishedImage, publishedBackground, published.source === 'legacy' ? 'Legacy Homepage Collection Card has no image' : 'No published image')}
      ${referenceMarkup('Draft will use', draftImage, draftBackground, 'No Homepage Collection Card image selected')}
    </div>
  </section>`;
}

function categoryDisplayAdjustmentButtons(kind) {
  const image = kind === 'image';
  const controls = image ? [
    ['standeeLeftPercent', -3, '← Left'], ['standeeLeftPercent', 3, 'Right →'],
    ['standeeVerticalPercent', -3, '↑ Up'], ['standeeVerticalPercent', 3, '↓ Down'],
    ['standeeSizePercent', -5, 'Smaller'], ['standeeSizePercent', 5, 'Larger']
  ] : [
    ['backgroundPositionX', -5, '← Left'], ['backgroundPositionX', 5, 'Right →'],
    ['backgroundPositionY', -5, '↑ Up'], ['backgroundPositionY', 5, '↓ Down'],
    ['backgroundWidthPercent', -10, 'Narrower'], ['backgroundWidthPercent', 10, 'Wider'],
    ['backgroundHeightPercent', -10, 'Shorter'], ['backgroundHeightPercent', 10, 'Taller'],
    ['backgroundSizePercent', -10, 'Zoom Out'], ['backgroundSizePercent', 10, 'Zoom In']
  ];
  return `<div class="admin-category-nudge-controls" aria-label="${image ? 'Homepage Collection Card image' : 'Homepage Collection Card background'} movement controls">${controls.map(([field, amount, label]) => `<button type="button" data-adjust-category-display="${field}" data-category-display-adjustment="${amount}">${label}</button>`).join('')}</div>`;
}

function categoryEditMarkup(category) {
  const display = effectiveCategoryDisplaySettings(category);
  const backgroundPosition = categoryBackgroundPositionParts(display.backgroundPosition);
  const parent = category.parentKey ? readAdminCategories()[category.parentKey] : null;
  const representativeProducts = parent ? [] : categoryAssignedProducts(category.key);
  const representativeSlug = String(category.card?.representativeProductSlug || '');
  const sectionStart = (className, title, open = false) => parent
    ? `<fieldset class="admin-category-editor-section ${className}"><legend>${title}</legend>`
    : `<details class="admin-category-editor-section ${className}" ${open ? 'open' : ''}><summary>${title}</summary>`;
  const sectionEnd = parent ? '</fieldset>' : '</details>';
  const publishStatus = escapeAdminHtml(categoryPublishOperations.get(category.key)?.message || '');
  const advancedTextTools = `<div class="admin-category-ai-text-tools">
    <label>Who or what is this?<input name="subjectIdentity" type="text" placeholder="Example: Sports Legends – Basketball"></label>
    <div class="admin-ai-actions" aria-label="Optional AI assistance">
      <button type="button" data-ai-suggest="fillAll">Fill All Text with AI</button>
    </div>
    <p class="admin-note admin-ai-status" data-ai-status aria-live="polite"></p>
    <p class="admin-note">Your identity is authoritative. AI suggestions remain editable and never save or publish automatically.</p>
    ${parent ? `<div class="admin-category-text-controls">
      <h4>Title and Description Placement</h4>
      <div class="admin-category-position-controls">
        ${categoryDisplayRangeMarkup('titleSizePercent', 'Title Size', display.titleSizePercent, 70, 180, '%')}
        ${categoryDisplayRangeMarkup('titleLeftPercent', 'Title Left / Right', display.titleLeftPercent, -50, 50)}
        ${categoryDisplayRangeMarkup('titleVerticalPercent', 'Title Up / Down', display.titleVerticalPercent, -50, 50)}
        <label>Title alignment<select name="titleAlign">${['left', 'center', 'right'].map((value) => `<option value="${value}" ${value === display.titleAlign ? 'selected' : ''}>${value[0].toUpperCase()}${value.slice(1)}</option>`).join('')}</select></label>
        ${categoryDisplayRangeMarkup('descriptionSizePercent', 'Description Size', display.descriptionSizePercent, 70, 180, '%')}
        ${categoryDisplayRangeMarkup('descriptionLeftPercent', 'Description Left / Right', display.descriptionLeftPercent, -50, 50)}
        ${categoryDisplayRangeMarkup('descriptionVerticalPercent', 'Description Up / Down', display.descriptionVerticalPercent, -50, 50)}
        <label>Description alignment<select name="descriptionAlign">${['left', 'center', 'right'].map((value) => `<option value="${value}" ${value === display.descriptionAlign ? 'selected' : ''}>${value[0].toUpperCase()}${value.slice(1)}</option>`).join('')}</select></label>
      </div>
      <button type="button" data-reset-category-text>Reset Text Position</button>
    </div>` : ''}
  </div>`;
  return `
    <form class="admin-category-edit-form ${parent ? 'admin-child-group-edit' : 'admin-main-collection-edit'}" data-category-edit="${escapeAdminHtml(category.key)}">
      <header class="admin-category-editor-header">
        <div><span class="admin-note">${parent ? 'Editing Subcollection' : 'Editing Main Collection'}</span><h3>${escapeAdminHtml(category.title || category.key)}</h3></div>
      </header>
      <div class="admin-category-editor-workspace">
        <aside class="admin-category-preview-column" aria-label="Live collection preview">
          <strong>${parent ? 'Live Subcollection Preview' : 'Live Homepage Collection Card Preview'}</strong>
          <div class="admin-category-preview-visual-editor">
            <div class="admin-builder-preview-panel" data-category-edit-preview></div>
            <label class="admin-category-preview-size-control"><span>Image Size</span><output data-category-preview-size-output>${escapeAdminHtml(String(display.standeeSizePercent))}%</output><input type="range" min="${CATEGORY_IMAGE_SIZE_MIN}" max="${CATEGORY_IMAGE_SIZE_MAX}" step="1" value="${escapeAdminHtml(String(display.standeeSizePercent))}" data-category-preview-size-range aria-label="${parent ? 'Subcollection' : 'Homepage Collection Card'} image size"></label>
          </div>
          <p class="admin-note">Drag the image to move it. Use the Image Size slider beside the preview to resize it. Normal page scrolling will not change the image. Use Save Live on this Collection when this card is ready, or Save All Collection Changes Live at the top to publish every Collection change together.</p>
        </aside>
        <div class="admin-category-controls-column">
          <div class="admin-category-editor-action-stack">
            <div class="admin-panel-actions admin-category-editor-actions"><button type="button" data-back-to-collections>${parent ? 'Back to Subcollections' : 'Back to Collections'}</button><button type="button" data-preview-category-edit>Preview</button><button class="admin-button admin-button-primary" type="button" data-publish-category-key="${escapeAdminHtml(category.key)}">Save Live</button></div>
            ${parent ? '' : categoryCardDraftStatusMarkup(category)}
            <p class="admin-status admin-category-card-publish-status" data-category-publish-status="${escapeAdminHtml(category.key)}" aria-live="polite">${publishStatus}</p>
          </div>
          ${sectionStart('admin-category-information', parent ? 'Subcollection Information' : 'Main Collection Information')}
            <p class="admin-note">${parent ? 'A Subcollection organizes Products / Standees inside its Main Collection. Removing an assignment does not delete the Product / Standee.' : 'A Main Collection organizes related Products / Standees and controls its customer browsing page. Editing it does not edit the individual Products / Standees inside it.'}</p>
            <div class="admin-input-group">
              <label>Title<input name="title" required value="${escapeAdminHtml(category.title || '')}"></label>
              <label>Description<textarea name="description" rows="2" maxlength="220">${escapeAdminHtml(category.description || '')}</textarea></label>
              <label>${parent ? 'Fun Fact' : 'Optional subtitle / small label'}<input name="funFact" value="${escapeAdminHtml(category.funFact || '')}" maxlength="80"></label>
            </div>
            <small>Collection key: <code>${escapeAdminHtml(category.key)}</code></small>
          ${sectionEnd}
          ${parent ? '' : `<details class="admin-category-editor-section admin-homepage-collection-card-identity" open><summary>Representative Product / Standee</summary>
            <p class="admin-eyebrow">Homepage Collection Card — Featured Standee Categories</p>
            <p class="admin-note">This is the card customers see for this Main Collection in Featured Standee Categories. Its representative Product / Standee and visual settings do not change that Product / Standee record.</p>
            <label>Representative Product / Standee<select name="representativeProductSlug"><option value="">No representative selected</option>${representativeProducts.map((product) => `<option value="${escapeAdminHtml(product.slug)}" ${product.slug === representativeSlug ? 'selected' : ''}>${escapeAdminHtml(product.title || product.slug)}</option>`).join('')}</select><small>Choosing a Product / Standee remembers which item should open first on the Main Collection page.</small></label>
          </details>`}
          ${sectionStart('admin-category-image-section', parent ? 'Subcollection Image' : 'Homepage Collection Card Image', true)}
            ${categoryVisualImagePicker(category)}
            <p class="admin-note">Drag the image in the preview to move it. Use the visible Image Zoom control for precise sizing. These controls change only this ${parent ? 'Subcollection' : 'Homepage Collection Card'} image.</p>
            ${categoryDisplayAdjustmentButtons('image')}
            <div class="admin-category-position-controls">
              ${categoryDisplayRangeMarkup('standeeSizePercent', 'Image Zoom', display.standeeSizePercent, CATEGORY_IMAGE_SIZE_MIN, CATEGORY_IMAGE_SIZE_MAX, '%')}
              ${categoryDisplayRangeMarkup('standeeLeftPercent', 'Horizontal Position', display.standeeLeftPercent, -50, 50)}
              ${categoryDisplayRangeMarkup('standeeVerticalPercent', 'Vertical Position', display.standeeVerticalPercent, -50, 50)}
              ${categoryDisplayRangeMarkup('standeeRotationDeg', 'Rotate Image', display.standeeRotationDeg || 0, -180, 180, '°')}
            </div>
            <label class="admin-category-image-visibility"><input name="cardImageVisible" type="checkbox" ${category.card?.imageVisible !== false ? 'checked' : ''}> Show image on ${parent ? 'Subcollection card' : 'Homepage Collection Card'}</label>
            ${parent ? '<div class="admin-panel-actions"><button type="button" data-center-category-image>Center Standee</button><button type="button" data-reset-category-appearance>Reset Standee to Default</button></div>' : '<div class="admin-panel-actions admin-category-section-actions"><button type="button" data-reset-category-appearance>Reset Image Position / Zoom / Rotation</button></div>'}
          ${sectionEnd}
          ${parent ? `${sectionStart('admin-category-background-section', 'Subcollection Background', true)}
            ${categoryVisualImagePicker(category, 'background')}
            <p class="admin-note">Edit this Subcollection alone, or use Apply This Background to All Subcollections to give every normalized Subcollection the same background and background layout.</p>
            <input name="backgroundPosition" type="hidden" value="${escapeAdminHtml(display.backgroundPosition)}">
            ${categoryDisplayAdjustmentButtons('background')}
            <div class="admin-category-position-controls">
              ${categoryDisplayRangeMarkup('backgroundPositionX', 'Background Left / Right', backgroundPosition.x, 0, 100, '%')}
              ${categoryDisplayRangeMarkup('backgroundPositionY', 'Background Up / Down', backgroundPosition.y, 0, 100, '%')}
              ${categoryDisplayRangeMarkup('backgroundWidthPercent', 'Background Width', display.backgroundWidthPercent, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX, '%')}
              ${categoryDisplayRangeMarkup('backgroundHeightPercent', 'Background Height', display.backgroundHeightPercent, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX, '%')}
              ${categoryDisplayRangeMarkup('backgroundSizePercent', 'Background Zoom', display.backgroundSizePercent, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX, '%')}
            </div>
            <div class="admin-panel-actions"><button type="button" data-reset-category-background>Reset Background</button><button type="button" class="admin-button admin-button-primary" data-apply-child-group-background-all>Apply This Background to All Subcollections (${normalizedChildGroupsForBackgroundBatch().length})</button></div>
            <p class="admin-note">Background Zoom scales the existing cover image without changing the physical file.</p>
            <p class="admin-note">Apply to All copies only the background image, width, height, X/Y position, and zoom. It never copies the Subcollection image or changes Products, assignments, text, visibility, order, or pricing.</p>
            <p class="admin-note">${category.card?.backgroundImage || category.displaySettings?.backgroundImage ? 'This intentional custom background is retained until you replace it or use the shared default.' : 'Using the shared showroom background automatically.'}</p>
          ${sectionEnd}` : ''}
          ${sectionStart('admin-category-settings', parent ? 'Subcollection Settings' : 'Visibility & Homepage Order')}
            <p class="admin-note"><strong>Structure:</strong> ${parent ? `Subcollection of ${escapeAdminHtml(parent.title || parent.key)}` : 'Main Collection'}. Subcollections use the same normalized records with <code>parentKey</code> and do not become Homepage Collection Cards.</p>
            <div class="admin-category-settings-grid">
              <label>Destination page<input name="page" value="${escapeAdminHtml(category.page || '')}"></label>
              <label>Homepage Order<input name="order" type="number" min="0" value="${escapeAdminHtml(String(category.order ?? 0))}"></label>
              <label><input name="visible" type="checkbox" ${category.visible !== false ? 'checked' : ''}> ${parent ? 'Subcollection' : 'Main Collection'} visible to customers</label>
              <label class="${category.visible === false || parent ? 'admin-control-secondary' : ''}"><input name="homepageVisible" type="checkbox" ${category.homepageVisible !== false && !parent ? 'checked' : ''} ${category.visible === false || parent ? 'disabled' : ''}> ${parent ? 'Subcollections do not appear on Homepage' : 'Show on Homepage'}</label>
            </div>
            ${parent ? '' : `<div class="admin-panel-actions admin-category-section-actions"><button type="button" data-move-category-homepage="-1" data-category-key="${escapeAdminHtml(category.key)}">Move Up</button><button type="button" data-move-category-homepage="1" data-category-key="${escapeAdminHtml(category.key)}">Move Down</button></div>`}
          ${sectionEnd}
          <details class="admin-advanced-fields"><summary>Advanced</summary>
            <p class="admin-note">Only display settings owned by the normalized Main Collection or Subcollection are stored. Physical images are never modified.</p>
            ${advancedTextTools}
          </details>
        </div>
      </div>
    </form>`;
}

function suspiciousCategoryKeys(categories) {
  const keys = new Set(Object.keys(categories || {}));
  return ['custom-other', 'custom-photo', 'small-party-packs'].filter((key) => keys.has(key));
}

function mainCollectionMigrationDrafts() {
  if (!adminArchitecture?.buildMainCollectionMigrationDrafts) return {};
  const compatibilityCategories = adminArchitecture.normalizeCategories({
    categoryDefinitions: window.MVPLUX_PRODUCT_CATEGORIES || [],
    categoryCardDefaults: adminProducts,
    publishedCategoryCards: adminPublishedBaseline?.categoryDisplayCards || {},
    categoryCardMap: ADMIN_CATEGORY_CARD_MAP,
    deletedCategories: adminPublishedBaseline?.deletedCategories || []
  });
  return adminArchitecture.buildMainCollectionMigrationDrafts({
    candidateCategories: compatibilityCategories,
    privateCategories: readAdminCategories(),
    publishedCategories: adminPublishedBaseline?.categories || {},
    publishedCategorySettings: adminPublishedBaseline?.categorySettings || {},
    allowedKeys: [...new Set([...Object.values(ADMIN_CATEGORY_CARD_MAP), 'custom-other'])]
  });
}

function mainCollectionMigrationMarkup(drafts = mainCollectionMigrationDrafts()) {
  const entries = Object.values(drafts).sort((left, right) => Number(left.order || 0) - Number(right.order || 0));
  if (!entries.length) return '';
  const legacyKeys = new Set(Object.entries(ADMIN_CATEGORY_CARD_MAP)
    .filter(([slug]) => adminPublishedBaseline?.categoryDisplayCards?.[slug])
    .map(([, key]) => key));
  return `<section class="admin-category-migration" data-main-collection-migration>
    <div>
      <p class="admin-eyebrow">Needs Main Collection Migration</p>
      <h3>Legacy Homepage Collection Cards</h3>
      <p>These Featured Standee Categories cards still use recognized legacy compatibility data. Create normalized private Main Collection drafts to manage their image, background, representative Product / Standee, ordering, and homepage presentation here. This saves drafts only: it creates no Products, changes no assignments, and publishes nothing.</p>
    </div>
    <div class="admin-category-migration-list">${entries.map((category) => `<article>
      <strong>${escapeAdminHtml(category.title || category.key)}</strong>
      <code>${escapeAdminHtml(category.key)}</code>
      <span>${legacyKeys.has(category.key) ? 'LEGACY HOMEPAGE CARD' : 'Needs Main Collection Migration'}</span>
      <small>${category.card?.image ? escapeAdminHtml(category.card.image) : 'No Homepage Collection Card Image Selected'}</small>
    </article>`).join('')}</div>
    <button type="button" class="admin-button admin-button-primary" data-migrate-legacy-main-collections>Create Normalized Main Collection Drafts</button>
    <p class="admin-status" data-main-collection-migration-status aria-live="polite"></p>
  </section>`;
}

async function saveLegacyMainCollectionsAsDrafts() {
  const drafts = mainCollectionMigrationDrafts();
  const entries = Object.entries(drafts);
  const status = document.querySelector('[data-main-collection-migration-status]');
  if (!entries.length) {
    if (status) status.textContent = 'Every recognized homepage collection already has a normalized private or published Main Collection record.';
    return true;
  }
  if (status) status.textContent = 'Creating normalized private Main Collection drafts…';
  const result = await saveAdminCollectionOperations(entries.map(([key, category]) => ({
    type: 'record', collectionKey: 'categories', entryKey: key, baseRecord: undefined, patch: category
  })));
  if (!result.ok) {
    if (status) status.textContent = adminLastSaveError || 'Main Collection migration failed. Nothing was published.';
    return false;
  }
  renderCategoryManager();
  setStatus(`${entries.length} normalized Main Collection draft${entries.length === 1 ? '' : 's'} created. Draft Saved — Private. Products, assignments, published customer content, and legacy compatibility data were unchanged.`);
  return true;
}

async function saveLegacyMainCollectionDraftByKey(key, { openEditor = true, render = true } = {}) {
  const category = mainCollectionMigrationDrafts()[key];
  if (!category) {
    setStatus('That Homepage Collection Card is already editable or is no longer available for migration.');
    return false;
  }
  setStatus(`Creating an editable private Main Collection for ${category.title || key}…`);
  const result = await saveAdminCollectionOperations([{
    type: 'record', collectionKey: 'categories', entryKey: key, baseRecord: undefined, patch: category
  }]);
  if (!result.ok) {
    setStatus(`Could not make ${category.title || key} editable. ${adminLastSaveError || 'Nothing was saved.'}`);
    return false;
  }
  if (openEditor) openedCategoryEditors.add(key);
  if (render) renderCategoryManager();
  setStatus(`${category.title || key} is now an editable Main Collection draft.${openEditor ? ' Its editor is open.' : ''}`);
  return true;
}

function homepageOrderedAdminCategories(categories = readAdminCategories()) {
  const deleted = new Set(readDeletedCategories());
  return Object.values(categories || {})
    .filter((category) => category?.key && !category.parentKey && category.visible !== false && category.homepageVisible !== false && !deleted.has(category.key))
    .sort((left, right) => Number(left.order || 0) - Number(right.order || 0)
      || String(left.title || left.key).localeCompare(String(right.title || right.key)));
}

async function moveCategoryHomepageOrder(categoryKey, direction) {
  const ordered = homepageOrderedAdminCategories();
  const index = ordered.findIndex((category) => category.key === categoryKey);
  const targetIndex = index + Number(direction || 0);
  if (index < 0 || targetIndex < 0 || targetIndex >= ordered.length) return false;
  const current = ordered[index];
  const target = ordered[targetIndex];
  const currentOrder = Number.isFinite(Number(current.order)) ? Number(current.order) : index;
  const targetOrder = Number.isFinite(Number(target.order)) ? Number(target.order) : targetIndex;
  const nextCurrentOrder = currentOrder === targetOrder ? targetIndex : targetOrder;
  const nextTargetOrder = currentOrder === targetOrder ? index : currentOrder;
  const now = new Date().toISOString();
  const result = await saveAdminCollectionOperations([
    { type: 'record', collectionKey: 'categories', entryKey: current.key, baseRecord: readAdminCategories()[current.key], patch: { order: nextCurrentOrder, updatedAt: now, draftStatus: 'draft', approvalStatus: 'draft' } },
    { type: 'record', collectionKey: 'categories', entryKey: target.key, baseRecord: readAdminCategories()[target.key], patch: { order: nextTargetOrder, updatedAt: now, draftStatus: 'draft', approvalStatus: 'draft' } }
  ]);
  if (!result.ok) return false;
  renderAdminProducts();
  setStatus(`Homepage order saved privately. ${current.title || current.key} moved ${direction < 0 ? 'up' : 'down'}. Hidden Categories do not consume a homepage position. Publish the affected Category changes when ready.`);
  return true;
}

function renderCategoryManager() {
  const container = document.getElementById('adminProducts');
  if (!container) return;
  const query = document.getElementById('adminCategorySearch')?.value.trim().toLowerCase() || '';
  const visibilityFilter = document.getElementById('categories')?.dataset.categoryVisibilityFilter || 'all';
  const normalizedCategories = newAdminArchitectureEnabled() ? readAdminCategories() : adminArchitectureState?.candidate?.categories || {};
  const legacyMigrationDrafts = newAdminArchitectureEnabled() ? mainCollectionMigrationDrafts() : {};
  const legacyOnlyKeys = new Set(Object.keys(legacyMigrationDrafts));
  const allCategories = Object.values({ ...legacyMigrationDrafts, ...normalizedCategories })
    .filter((category) => category?.key && !readDeletedCategories().includes(category.key))
    .sort((left, right) => Number(left.order || 0) - Number(right.order || 0) || String(left.title).localeCompare(String(right.title)));
  const categoriesByKey = Object.fromEntries(allCategories.map((category) => [category.key, category]));
  const allMainCollections = allCategories.filter((category) => !category.parentKey);
  const categories = allCategories
    .filter((category) => !category.parentKey)
    .filter((category) => visibilityFilter === 'all' || (visibilityFilter === 'hidden' ? category.visible === false : category.visible !== false))
    .filter((category) => !query || `${category.title} ${category.key} ${category.page} ${categoryChildGroups(category.key, categoriesByKey).map((child) => `${child.title} ${child.key}`).join(' ')}`.toLowerCase().includes(query));
  const homepageOrder = homepageOrderedAdminCategories(categoriesByKey);
  const homepageOrderIndex = new Map(homepageOrder.map((category, index) => [category.key, index]));
  const suspicious = new Set(suspiciousCategoryKeys(Object.fromEntries(categories.map((category) => [category.key, category]))));
  if (!categoryManagerAutoOpenedEditor && categories.length) {
    const initialCategory = categories.find((category) => !legacyOnlyKeys.has(category.key));
    if (initialCategory) {
      openedCategoryEditors.add(initialCategory.key);
      categoryManagerAutoOpenedEditor = true;
    }
  }
  const migrationMarkup = mainCollectionMigrationMarkup();
  const categoryMarkup = categories.map((category) => {
    const legacyOnly = legacyOnlyKeys.has(category.key);
    const count = categoryAssignedProducts(category.key).length;
    const childCount = categoryChildGroups(category.key, categoriesByKey).length;
    const status = categoryLifecycleState(category);
    const imagePresentation = adminImageReferencePresentation(category.card?.image);
    return `
      <article class="admin-category-manager-card" data-category-card="${escapeAdminHtml(category.key)}" data-category-search-value="${escapeAdminHtml(`${category.title} ${category.key} ${category.page}`.toLowerCase())}">
        <div class="admin-category-card-summary ${categoryBulkSelectionMode ? 'bulk-select-active' : ''}">
          ${categoryBulkSelectionMode ? `<label class="admin-category-select"><input type="checkbox" data-select-category value="${escapeAdminHtml(category.key)}"> Select for bulk deletion</label>` : ''}
          <div class="admin-review-image">${imagePresentation.preview ? `<img src="${escapeAdminHtml(imagePresentation.preview)}" alt="" loading="lazy">` : `<span>${escapeAdminHtml(imagePresentation.label)}</span>`}</div>
          <div><h3>${escapeAdminHtml(category.title || category.key)}</h3><code>${escapeAdminHtml(category.key)}</code><div class="admin-category-status-badges"><span data-category-visibility-badge="${category.visible === false ? 'hidden' : 'visible'}">Collection: ${category.visible === false ? 'HIDDEN' : 'VISIBLE'}</span><span data-homepage-visibility-badge="${category.homepageVisible === false ? 'hidden' : 'shown'}">Homepage Collection Card: ${category.homepageVisible === false ? 'HIDDEN' : 'SHOWN'}</span>${legacyOnly ? '<span data-legacy-collection>LEGACY HOMEPAGE CARD · MAKE EDITABLE FIRST</span>' : ''}</div>${suspicious.has(category.key) ? '<p class="admin-warning-message">Overlapping Custom collection — review assignments before changing it.</p>' : ''}</div>
          <dl><div><dt>Products / Standees</dt><dd>${count}</dd></div><div><dt>Status</dt><dd>${status}</dd></div><div><dt>Main Collection</dt><dd>${category.visible === false ? 'Hidden' : 'Visible'}</dd></div><div><dt>Homepage Collection Card</dt><dd>${category.homepageVisible === false ? 'Hidden' : 'Shown'}</dd></div><div><dt>Subcollections</dt><dd>${childCount}</dd></div><div><dt>Homepage Order</dt><dd>${Number(category.order || 0)}</dd></div></dl>
          <div class="admin-card-actions">
            ${openedCategoryEditors.has(category.key) ? '' : `<button type="button" data-edit-category data-category-key="${escapeAdminHtml(category.key)}">Open Main Collection</button>`}
            <label class="admin-category-visibility-checkbox"><input type="checkbox" data-category-visible-checkbox data-category-key="${escapeAdminHtml(category.key)}" ${category.visible === false ? '' : 'checked'}> Collection Available</label>
            <label class="admin-category-homepage-checkbox"><input type="checkbox" data-category-homepage-checkbox data-category-key="${escapeAdminHtml(category.key)}" ${category.homepageVisible === false ? '' : 'checked'}> Show on Homepage</label>
            ${legacyOnly ? '' : `
            <button type="button" data-move-category-homepage="-1" data-category-key="${escapeAdminHtml(category.key)}" ${homepageOrderIndex.has(category.key) && homepageOrderIndex.get(category.key) > 0 ? '' : 'disabled'}>Move Up</button>
            <button type="button" data-move-category-homepage="1" data-category-key="${escapeAdminHtml(category.key)}" ${homepageOrderIndex.has(category.key) && homepageOrderIndex.get(category.key) < homepageOrder.length - 1 ? '' : 'disabled'}>Move Down</button>
            <button type="button" data-open-category-products data-category-key="${escapeAdminHtml(category.key)}">Open Product / Standee Cards</button>
            <button class="admin-button admin-button-warning" type="button" data-delete-category="${escapeAdminHtml(category.key)}">Delete Main Collection</button>`}
          </div>
          <p class="admin-status admin-category-card-publish-status" data-category-publish-status="${escapeAdminHtml(category.key)}" aria-live="polite">${escapeAdminHtml(categoryPublishOperations.get(category.key)?.message || '')}</p>
        </div>
        ${legacyOnly ? '<p class="admin-note">This compatibility card can be shown or hidden immediately with the checkbox. Open Main Collection creates its normalized draft and opens the editor here in one step.</p>' : `<details data-category-edit-panel ${openedCategoryEditors.has(category.key) ? 'open' : ''}><summary>Main Collection Editor</summary><div data-category-editor-mount>${openedCategoryEditors.has(category.key) ? categoryEditMarkup(category) : ''}</div></details>
        <details data-category-products-panel ${openedCategoryProductLists.has(category.key) ? 'open' : ''}><summary>Product / Standee Cards (${count})</summary><div class="admin-category-products" data-category-products-mount>${openedCategoryProductLists.has(category.key) ? categoryProductsMarkup(category) : ''}</div></details>`}
      </article>`;
  }).join('') || '<div class="admin-empty-state"><strong>No Main Collections found</strong><span>Create a Main Collection, migrate a legacy Homepage Collection Card, or clear the search.</span></div>';
  container.innerHTML = `${migrationMarkup}${categoryMarkup}`;
  const childWorkspace = document.getElementById('adminChildGroupsWorkspaceMount');
  if (childWorkspace) childWorkspace.innerHTML = childGroupsWorkspaceMarkup(allMainCollections, categoriesByKey);
  bindSharedSubcollectionCardDesignController();
  document.querySelectorAll('.admin-category-workspace .admin-category-edit-form[data-category-edit]').forEach((form) => previewCategoryEdit(form));

  const deleted = readDeletedCategories();
  if (deleted.length) container.insertAdjacentHTML('beforeend', `<section class="admin-category-deletions"><h3>Deleted Categories</h3>${deleted.map((key) => {
    const published = (adminPublishedBaseline?.deletedCategories || []).includes(key);
    return `<article><strong>${escapeAdminHtml(key)}</strong><span>${published ? 'Live deletion' : 'Deletion waiting for Save All Collection Changes Live'} · Products and image files are preserved.</span><button type="button" data-recreate-category="${escapeAdminHtml(key)}">Recreate Category</button></article>`;
  }).join('')}</section>`);
  updateDeleteSelectedCategoriesButton();
  renderSharedCollectionBackgroundController();
}

function updateDeleteSelectedCategoriesButton() {
  const selected = document.querySelectorAll('[data-select-category]:checked').length;
  const button = document.getElementById('deleteSelectedCategories');
  if (!button) return;
  button.hidden = !categoryBulkSelectionMode;
  button.disabled = selected === 0;
  button.textContent = selected ? `Delete Selected Categories (${selected})` : 'Delete Selected Categories';
  const toggle = document.getElementById('bulkSelectCategories');
  if (toggle) {
    toggle.setAttribute('aria-pressed', String(categoryBulkSelectionMode));
    toggle.textContent = categoryBulkSelectionMode ? 'Exit Bulk Select' : 'Bulk Select';
  }
}

function categoryFromEditForm(form, approvalStatus = 'draft') {
  const key = form.dataset.categoryEdit;
  const current = readAdminCategories()[key] || {};
  const data = new FormData(form);
  const cardImageInput = form.elements.namedItem('cardImage');
  const backgroundImageInput = form.elements.namedItem('cardBackgroundImage');
  const cardImage = cardImageInput?.dataset.preserveInvalidReference === 'true'
    ? String(current.card?.image || '')
    : String(data.get('cardImage') || '');
  const cardBackgroundImage = !backgroundImageInput
    ? String(current.card?.backgroundImage || '')
    : (backgroundImageInput.dataset.preserveInvalidReference === 'true'
      ? String(current.card?.backgroundImage || '')
      : String(data.get('cardBackgroundImage') || ''));
  const homepageVisible = current.parentKey
    ? false
    : (data.has('visible') ? data.has('homepageVisible') : current.homepageVisible !== false);
  const { visible: _legacyCardVisible, order: _legacyCardOrder, ...currentCard } = current.card || {};
  return {
    ...current,
    key,
    title: String(data.get('title') || '').trim(),
    description: String(data.get('description') || '').trim(),
    funFact: String(data.get('funFact') || '').trim(),
    page: String(data.get('page') || '').trim(),
    visible: data.has('visible'),
    homepageVisible,
    order: Number(data.get('order') || 0),
    card: {
      ...currentCard,
      title: current.card?.titleOverride === true ? String(current.card.title || '') : '',
      description: current.card?.descriptionOverride === true ? String(current.card.description || '') : '',
      image: cardImage,
      imageVisible: !form.elements.namedItem('cardImageVisible') ? current.card?.imageVisible !== false : data.has('cardImageVisible'),
      backgroundImage: cardBackgroundImage,
      representativeProductSlug: current.parentKey ? '' : String(data.get('representativeProductSlug') || '')
    },
    displaySettings: {
      ...(current.displaySettings || {}),
      backgroundPosition: data.has('backgroundPosition') ? String(data.get('backgroundPosition') || 'center center') : String(current.displaySettings?.backgroundPosition || 'center bottom'),
      backgroundSizePercent: data.has('backgroundSizePercent') ? safeCategoryDisplayNumber(data.get('backgroundSizePercent'), CATEGORY_BACKGROUND_SIZE_DEFAULT, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX) : current.displaySettings?.backgroundSizePercent,
      backgroundWidthPercent: data.has('backgroundWidthPercent') ? safeCategoryDisplayNumber(data.get('backgroundWidthPercent'), CATEGORY_BACKGROUND_SIZE_DEFAULT, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX) : current.displaySettings?.backgroundWidthPercent,
      backgroundHeightPercent: data.has('backgroundHeightPercent') ? safeCategoryDisplayNumber(data.get('backgroundHeightPercent'), CATEGORY_BACKGROUND_SIZE_DEFAULT, CATEGORY_BACKGROUND_SIZE_MIN, CATEGORY_BACKGROUND_SIZE_MAX) : current.displaySettings?.backgroundHeightPercent,
      standeeSizePercent: safeCategoryDisplayNumber(data.get('standeeSizePercent'), CATEGORY_IMAGE_SIZE_DEFAULT, CATEGORY_IMAGE_SIZE_MIN, CATEGORY_IMAGE_SIZE_MAX),
      standeeLeftPercent: safeCategoryDisplayNumber(data.get('standeeLeftPercent'), 0, -50, 50),
      standeeVerticalPercent: safeCategoryDisplayNumber(data.get('standeeVerticalPercent'), 0, -50, 50),
      standeeRotationDeg: data.has('standeeRotationDeg') ? safeCategoryDisplayNumber(data.get('standeeRotationDeg'), 0, -180, 180) : safeCategoryDisplayNumber(current.displaySettings?.standeeRotationDeg, 0, -180, 180),
      titleLeftPercent: data.has('titleLeftPercent') ? safeCategoryDisplayNumber(data.get('titleLeftPercent'), 0, -50, 50) : current.displaySettings?.titleLeftPercent,
      titleVerticalPercent: data.has('titleVerticalPercent') ? safeCategoryDisplayNumber(data.get('titleVerticalPercent'), 0, -50, 50) : current.displaySettings?.titleVerticalPercent,
      titleAlign: data.has('titleAlign') ? safeCategoryTextAlignment(data.get('titleAlign')) : current.displaySettings?.titleAlign,
      titleSizePercent: data.has('titleSizePercent') ? safeCategoryDisplayNumber(data.get('titleSizePercent'), CATEGORY_TEXT_SIZE_DEFAULT, 70, 180) : current.displaySettings?.titleSizePercent,
      descriptionLeftPercent: data.has('descriptionLeftPercent') ? safeCategoryDisplayNumber(data.get('descriptionLeftPercent'), 0, -50, 50) : current.displaySettings?.descriptionLeftPercent,
      descriptionVerticalPercent: data.has('descriptionVerticalPercent') ? safeCategoryDisplayNumber(data.get('descriptionVerticalPercent'), 0, -50, 50) : current.displaySettings?.descriptionVerticalPercent,
      descriptionAlign: data.has('descriptionAlign') ? safeCategoryTextAlignment(data.get('descriptionAlign')) : current.displaySettings?.descriptionAlign,
      descriptionSizePercent: data.has('descriptionSizePercent') ? safeCategoryDisplayNumber(data.get('descriptionSizePercent'), CATEGORY_TEXT_SIZE_DEFAULT, 70, 180) : current.displaySettings?.descriptionSizePercent
    },
    updatedAt: new Date().toISOString(),
    draftStatus: approvalStatus === 'approved' ? 'ready' : 'draft',
    approvalStatus
  };
}

async function saveCategoryEditForm(form, approvalStatus = 'draft', { render = true } = {}) {
  const changeReportItems = typeof categoryChangeReportItems === 'function' ? categoryChangeReportItems(form) : [];
  const category = categoryFromEditForm(form, approvalStatus);
  const current = readAdminCategories()[category.key] || {};
  if (approvalStatus === 'draft') setCategoryPublishState(category.key, 'Saving Draft…', 'saving');
  const imageValidations = [
    ['Category image', category.card?.image, current.card?.image],
    ['Custom background', category.card?.backgroundImage, current.card?.backgroundImage]
  ].map(([label, value, original]) => ({ label, value, original, ...adminStateUtils.validateAdminImageReference(value, { allowBlank: true }) }))
    .filter((item) => !item.valid && item.value !== item.original);
  if (imageValidations.length) {
    adminLastSaveError = `${category.title || category.key}: ${imageValidations[0].label}: ${imageValidations[0].reason}`;
    setCategoryPublishState(category.key, adminLastSaveError, 'failed');
    if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport('SAVE FAILED — WEBSITE NOT CHANGED.', changeReportItems, 'failed');
    return false;
  }
  if (category.card?.representativeProductSlug
    && !categoryAssignedProducts(category.key).some((product) => product.slug === category.card.representativeProductSlug)) {
    adminLastSaveError = `${category.title || category.key}: choose a representative Product / Standee assigned to this Main Collection.`;
    setCategoryPublishState(category.key, adminLastSaveError, 'failed');
    if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport('SAVE FAILED — WEBSITE NOT CHANGED.', changeReportItems, 'failed');
    return false;
  }
  const duplicates = adminStateUtils.findEquivalentCategories(readAdminCategories(), category, category.key);
  if (duplicates.length) {
    adminLastSaveError = `${category.title || category.key}: a similar ${category.parentKey ? 'Subcollection under this Main Collection' : 'Main Collection'} already exists: ${duplicates.map((item) => item.title).join(', ')}.`;
    setCategoryPublishState(category.key, adminLastSaveError, 'failed');
    if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport('SAVE FAILED — WEBSITE NOT CHANGED.', changeReportItems, 'failed');
    return false;
  }
  const result = await saveAdminCollectionOperations([{ type: 'record', collectionKey: 'categories', entryKey: category.key, baseRecord: readAdminCategories()[category.key], patch: category }]);
  if (!result.ok) {
    setCategoryPublishState(category.key, adminLastSaveError || 'Category draft could not be saved.', 'failed');
    if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport('SAVE FAILED — WEBSITE NOT CHANGED.', changeReportItems, 'failed');
    return false;
  }
  if (render) {
    const card = form.closest('[data-category-card]');
    const summaryTitle = card?.querySelector('.admin-category-card-summary h3');
    const editorTitle = form.querySelector('.admin-category-editor-header h3');
    if (summaryTitle) summaryTitle.textContent = category.title || category.key;
    if (editorTitle) editorTitle.textContent = category.title || category.key;
  }
  form.dataset.editorDirty = 'false';
  updateCategoryDraftPublishedState(form, category);
  const message = approvalStatus === 'approved' ? 'Main Collection saved. Validating latest private save…' : 'Draft Saved — Private';
  setCategoryPublishState(category.key, message, approvalStatus === 'approved' ? 'publishing' : 'draft');
  setStatus(message);
  if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport(
    approvalStatus === 'approved' ? 'SAVED — validating this Collection for the live website…' : 'DRAFT SAVED — PRIVATE. The customer website has not changed.',
    changeReportItems,
    approvalStatus === 'approved' ? 'saving' : 'saved'
  );
  return true;
}

function setCategoryPublishState(categoryKey, message, state = '') {
  const visibleMessage = state === 'published' && message === 'Published to Website' ? 'PUBLISHED TO WEBSITE' : message;
  categoryPublishOperations.set(categoryKey, { message: visibleMessage, state, updatedAt: Date.now() });
  document.querySelectorAll(`[data-publish-category-key="${CSS.escape(categoryKey)}"]`).forEach((button) => {
    const publishing = state === 'publishing' || state === 'saving-live';
    button.disabled = publishing;
    button.toggleAttribute('aria-busy', publishing);
    button.textContent = publishing ? 'SAVING LIVE…' : 'Save Live';
  });
  document.querySelectorAll(`[data-category-publish-status="${CSS.escape(categoryKey)}"]`).forEach((status) => {
    status.textContent = visibleMessage;
    status.dataset.state = state;
  });
}

async function publishCategoryByKey(categoryKey, form = null) {
  if (!categoryKey || ['publishing', 'saving-live'].includes(categoryPublishOperations.get(categoryKey)?.state)) return false;
  const initialCategory = readAdminCategories()[categoryKey];
  if (!initialCategory) {
    setStatus('Activate the normalized private Admin architecture in Advanced before publishing Categories.');
    return false;
  }
  try {
    if (form && !await saveCategoryEditForm(form, 'approved', { render: false })) return false;
    return saveLiveChangeIds([`category:${categoryKey}`], initialCategory.title || categoryKey, null, {
      workingStateCurrent: Boolean(form),
      onProgress: (message, state) => setCategoryPublishState(categoryKey, message, state)
    });
  } catch (error) {
    setCategoryPublishState(categoryKey, `Publish Failed — ${error?.message || error}`, 'failed');
    return false;
  }
}

async function saveCategoryProductAssignments(form, removeCurrent = false) {
  const slug = form.dataset.categoryProduct;
  const currentCategory = form.dataset.categoryKey;
  const product = effectiveAdminProduct(slug);
  if (!product) return false;
  const selected = removeCurrent
    ? (product.categories || []).filter((key) => key !== currentCategory)
    : new FormData(form).getAll('categories');
  const updated = adminStateUtils.withProductCategories(product, selected);
  const result = await saveAdminCollectionOperations([{ type: 'record', collectionKey: 'products', entryKey: slug, baseRecord: readAdminProducts()[slug], patch: { categories: updated.categories, categoryOrder: updated.categoryOrder, updatedAt: new Date().toISOString(), draftStatus: 'draft', approvalStatus: 'draft' } }]);
  if (!result.ok) return false;
  renderAdminProducts();
  const relationship = readAdminCategories()[currentCategory]?.parentKey ? 'Subcollection' : 'Collection';
  setStatus(removeCurrent
    ? `Draft Saved — Product / Standee removed from this ${relationship}. The product, other assignments, and image files were preserved. Publish the Product / Standee when ready.`
    : 'Product / Standee Collection and Subcollection assignments saved privately.');
  return true;
}

async function saveNewChildGroupFromForm(form) {
  const parentKey = form.dataset.newChildGroupForm;
  const parent = readAdminCategories()[parentKey];
  const data = new FormData(form);
  const title = String(data.get('title') || '').trim();
  const requestedKey = String(data.get('key') || '').trim();
  const key = adminStateUtils.availableChildCategoryKey(readAdminCategories(), parentKey, title, requestedKey);
  const status = form.querySelector('[data-child-group-status]');
  if (!parent || !title || !key) {
    if (status) status.textContent = 'Add a Subcollection title and key.';
    return false;
  }
  const candidate = adminStateUtils.childCategoryDefaults(parentKey, { key, title });
  const duplicates = adminStateUtils.findEquivalentCategories(readAdminCategories(), candidate);
  if (duplicates.length) {
    if (status) status.textContent = duplicates.some((item) => item.parentKey === parentKey)
      ? `A Subcollection named ${title} already exists under ${parent.title || parentKey}.`
      : `That key is already used by ${duplicates.map((item) => item.title || item.key).join(', ')}. Leave Key blank to generate a safe Subcollection key.`;
    return false;
  }
  const now = new Date().toISOString();
  const category = adminStateUtils.childCategoryDefaults(parentKey, {
    key,
    title,
    description: '',
    funFact: '',
    page: '',
    visible: data.has('visible'),
    order: Number(data.get('order') || 999),
    card: { title: '', description: '', image: '', backgroundImage: '', order: Number(data.get('order') || 999) },
    displaySettings: { backgroundPosition: 'center bottom' },
    createdAt: now,
    updatedAt: now,
    draftStatus: 'draft',
    approvalStatus: 'draft'
  });
  if (status) status.textContent = 'Saving Subcollection draft…';
  const result = await saveAdminCollectionOperations([
    { type: 'record', collectionKey: 'categories', entryKey: key, baseRecord: undefined, patch: category },
    { type: 'membership', collectionKey: 'deletedCategories', entryKey: key, present: false, baseValues: readDeletedCategories() }
  ]);
  if (!result.ok) {
    if (status) status.textContent = adminLastSaveError || 'Subcollection draft could not be saved.';
    return false;
  }
  openedCategoryEditors.add(key);
  renderCategoryManager();
  setStatus(`${title} was saved privately under ${parent.title || parentKey}. It is hidden from the homepage and no products were assigned.`);
  return true;
}

async function saveCategoryVisibility(categoryKey, field, visible, { render = true } = {}) {
  if (!['visible', 'homepageVisible'].includes(field)) return false;
  const category = readAdminCategories()[categoryKey];
  if (!category) return false;
  const patch = {
    [field]: visible,
    updatedAt: new Date().toISOString(),
    draftStatus: 'draft',
    approvalStatus: 'draft'
  };
  const result = await saveAdminCollectionOperations([{
    type: 'record', collectionKey: 'categories', entryKey: categoryKey, baseRecord: category, patch
  }]);
  if (!result.ok) return false;
  if (render) renderAdminProducts();
  setStatus(`${category.title || categoryKey} ${visible ? 'shown' : 'hidden'}${field === 'homepageVisible' ? ' on the homepage' : ''} in the private Main Collection draft. Products, assignments, and image files were preserved. Publish this Main Collection when you want the customer website to change.`);
  return true;
}

async function saveCategoryVisibilityLive(categoryKey, field, visible) {
  if (!['visible', 'homepageVisible'].includes(field)) return false;
  let category = readAdminCategories()[categoryKey];
  if (!category) {
    const legacyDraft = mainCollectionMigrationDrafts()[categoryKey];
    if (!legacyDraft) {
      setStatus('SAVE FAILED — the Homepage Collection Card could not be found. Website not changed.');
      return false;
    }
    const normalizedDraft = {
      ...legacyDraft,
      [field]: visible,
      updatedAt: new Date().toISOString(),
      draftStatus: 'draft',
      approvalStatus: 'draft'
    };
    const result = await saveAdminCollectionOperations([{
      type: 'record', collectionKey: 'categories', entryKey: categoryKey, baseRecord: undefined, patch: normalizedDraft
    }]);
    if (!result.ok) {
      setStatus(`SAVE FAILED — ${legacyDraft.title || categoryKey} was not changed on the website. ${adminLastSaveError || ''}`.trim());
      return false;
    }
    category = readAdminCategories()[categoryKey];
  } else if (!await saveCategoryVisibility(categoryKey, field, visible, { render: false })) {
    return false;
  }
  if (!category) return false;
  const label = field === 'homepageVisible' ? 'homepage visibility' : 'Collection availability';
  const reportItems = [`${category.title || categoryKey} — ${label}: ${visible ? 'Yes' : 'No'}`];
  setStatus(`${category.title || categoryKey}: saving ${label} live…`);
  const savedLive = await publishCategoryByKey(categoryKey);
  if (savedLive) {
    renderCategoryManager();
    setStatus(field === 'homepageVisible'
      ? `${category.title || categoryKey} is now ${visible ? 'shown on' : 'hidden from'} the live homepage.`
      : `${category.title || categoryKey} is now ${visible ? 'available to' : 'hidden from'} customers.`);
    if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport('LIVE — the change was saved and verified on the customer website.', reportItems, 'live');
  } else {
    setStatus(`SAVE FAILED — ${category.title || categoryKey} was not changed on the website.`);
    if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport('SAVE FAILED — WEBSITE NOT CHANGED.', reportItems, 'failed');
  }
  return savedLive;
}

async function deleteAdminCategories(keys) {
  const categoryKeys = [...new Set(keys || [])].filter((key) => readAdminCategories()[key]);
  if (!categoryKeys.length) return false;
  const childBlockers = adminStateUtils?.categoryDeletionBlockers?.(readAdminCategories(), categoryKeys) || [];
  if (childBlockers.length) {
    setStatus(`Permanent Delete blocked. Choose what should happen to these Subcollections first: ${childBlockers.map((item) => item.childTitle).join(', ')}. No cascading deletion was performed.`);
    return false;
  }
  const details = categoryKeys.map((key) => {
    const products = categoryAssignedProducts(key);
    const assignments = products.length ? products.map((product) => `  • ${product.title || product.slug} (${product.slug})`).join('\n') : '  • No product assignments';
    return `${readAdminCategories()[key].title || key} — ${products.length} products\n${assignments}`;
  }).join('\n\n');
  if (!window.confirm(`Delete ${categoryKeys.length} Main Collection${categoryKeys.length === 1 ? '' : 's'}?\n\n${details}\n\nProducts / Standees will NOT be deleted.\nPhysical image files will NOT be deleted.\nOnly the Main Collection records and their Product assignments will be removed.`)) return false;
  const products = effectiveAdminProducts();
  const operations = [];
  categoryKeys.forEach((key) => {
    operations.push({ type: 'record', collectionKey: 'categories', entryKey: key, baseRecord: readAdminCategories()[key], remove: true });
    operations.push({ type: 'membership', collectionKey: 'deletedCategories', entryKey: key, present: true, baseValues: readDeletedCategories() });
  });
  products.forEach((product) => {
    if (!(product.categories || []).some((key) => categoryKeys.includes(key))) return;
    const updated = adminStateUtils.withProductCategories(product, (product.categories || []).filter((key) => !categoryKeys.includes(key)));
    operations.push({ type: 'record', collectionKey: 'products', entryKey: product.slug, baseRecord: readAdminProducts()[product.slug], patch: { categories: updated.categories, categoryOrder: updated.categoryOrder, updatedAt: new Date().toISOString(), draftStatus: 'draft', approvalStatus: 'draft' } });
  });
  const result = await saveAdminCollectionOperations(operations);
  if (!result.ok) return false;
  renderAdminProducts();
  setStatus('Main Collection deletion saved privately. Products / Standees and physical images were preserved. Publish the deletion when ready.');
  return true;
}

async function recreateDeletedCategory(key) {
  const source = adminPublishedBaseline?.categories?.[key]
    || adminArchitectureState?.candidate?.categories?.[key]
    || { key, title: key, description: '', page: `category.html?category=${encodeURIComponent(key)}`, visible: true, homepageVisible: true, order: 999, card: {}, displaySettings: {} };
  const duplicates = adminStateUtils.findEquivalentCategories(readAdminCategories(), source, key);
  if (duplicates.length) {
    setStatus(`A similar Category already exists: ${duplicates.map((item) => `${item.title} (${item.key})`).join(', ')}. Open the existing Category or cancel recreation.`);
    return false;
  }
  const category = { ...structuredClone(source), key, approvalStatus: 'draft', draftStatus: 'draft', updatedAt: new Date().toISOString() };
  const result = await saveAdminCollectionOperations([
    { type: 'membership', collectionKey: 'deletedCategories', entryKey: key, present: false, baseValues: readDeletedCategories() },
    { type: 'record', collectionKey: 'categories', entryKey: key, baseRecord: undefined, patch: category }
  ]);
  if (!result.ok) return false;
  renderAdminProducts();
  setStatus(`Recreated ${category.title} as a private draft. Nothing was published.`);
  return true;
}

function previewCategoryEdit(form) {
  const category = categoryFromEditForm(form);
  const preview = form.querySelector('[data-category-edit-preview]');
  if (!preview) return;
  const presentation = effectiveAdminCategoryPresentation(category);
  const display = presentation.display;
  const layout = window.MVPLUX_CATEGORY_PRESENTATION.resolveCategoryCardLayout(presentation);
  const imagePresentation = adminImageReferencePresentation(presentation.image);
  const backgroundPresentation = adminImageReferencePresentation(presentation.background, { background: true });
  const sharedStyle = window.MVPLUX_STOREFRONT_SECTION_LAYOUT?.fromGlobalDisplaySettings?.(
    'featuredCategories',
    adminLiveSettings?.globalDisplaySettings || adminPublishedBaseline?.globalDisplaySettings || {}
  ) || {
    imageAreaMinHeightPx: 420, textBoxHeightPx: 74, titleFontSizePx: 19, titleFontWeight: 800,
    descriptionFontSizePx: 14, descriptionFontWeight: 400, titleLineHeightPercent: 120,
    descriptionLineHeightPercent: 140, textGapPx: 5, textPaddingPx: 10,
    titleFontFamily: 'inherit', descriptionFontFamily: 'inherit', textAlign: 'center'
  };
  preview.hidden = false;
  preview.innerHTML = `<article class="product-card admin-master-category-card admin-category-placement-preview" style="--featured-categories-image-area-min-height:${sharedStyle.imageAreaMinHeightPx}px;--featured-categories-text-box-height:${sharedStyle.textBoxHeightPx}px;--featured-categories-title-size:${sharedStyle.titleFontSizePx}px;--featured-categories-title-weight:${sharedStyle.titleFontWeight};--featured-categories-description-size:${sharedStyle.descriptionFontSizePx}px;--featured-categories-description-weight:${sharedStyle.descriptionFontWeight};--featured-categories-title-line-height:${sharedStyle.titleLineHeightPercent}%;--featured-categories-description-line-height:${sharedStyle.descriptionLineHeightPercent}%;--featured-categories-text-gap:${sharedStyle.textGapPx}px;--featured-categories-text-padding:${sharedStyle.textPaddingPx}px;--featured-categories-title-font:${escapeAdminHtml(sharedStyle.titleFontFamily)};--featured-categories-description-font:${escapeAdminHtml(sharedStyle.descriptionFontFamily)};--featured-categories-text-align:${sharedStyle.textAlign}">
    <div class="homepage-collection-card-text"><h3 data-admin-category-field="title"><span class="product-title-link">${escapeAdminHtml(presentation.title)}</span></h3>${presentation.funFact ? `<small class="homepage-collection-card-subtitle">${escapeAdminHtml(presentation.funFact)}</small>` : ''}<p class="product-description" data-admin-category-field="description">${escapeAdminHtml(presentation.description)}</p></div>
    <div class="product-stage-preview admin-category-storefront-stage admin-category-preview-stage">
      <span class="category-background-layer admin-category-preview-background" style="background-image:url('${escapeAdminHtml(backgroundPresentation.preview || IMAGE_IMPORT_DEFAULT_BACKGROUND)}');background-position:${escapeAdminHtml(layout.backgroundPosition)};transform:${layout.backgroundTransform}" aria-hidden="true"></span>
      ${presentation.imageVisible && imagePresentation.preview ? `<img class="product-cutout" data-category-preview-image src="${escapeAdminHtml(imagePresentation.preview)}" alt="" draggable="false" style="height:${layout.imageSizePercent}%;left:${layout.imageLeftPercent}%;bottom:${layout.imageBottomPercent}%;transform:${layout.imageTransform}">` : `<span>${presentation.imageReference ? 'Image hidden' : escapeAdminHtml(imagePresentation.label)}</span>`}
    </div>
    <span class="admin-category-preview-status">${category.visible === false ? 'Category hidden from customers' : (category.homepageVisible === false ? 'Hidden from homepage' : 'Shown on homepage')}</span>
  </article>`;
  updateCategoryDraftPublishedState(form, category);
}

function renderCategoryImagePickerGallery(picker, query = '', searchAll = false) {
  const category = readAdminCategories()[picker.dataset.categoryKey] || { key: picker.dataset.categoryKey, card: {}, displaySettings: {} };
  const kind = picker.dataset.imageKind || 'category';
  const selected = picker.querySelector('input[type="hidden"]')?.value || '';
  const normalizedQuery = String(query || '').trim().toLowerCase();
  const folderSelect = picker.querySelector('[data-category-image-folder]');
  const library = repositoryCategoryImageLibrary();
  if (folderSelect && folderSelect.options.length <= 1) {
    [...new Set(library.map(repositoryCategoryImageFolder))].sort((left, right) => left.localeCompare(right)).forEach((folder) => {
      const option = document.createElement('option');
      option.value = folder;
      option.textContent = folder;
      folderSelect.append(option);
    });
  }
  if (folderSelect && picker.dataset.categoryFolderInitialized !== 'true') {
    folderSelect.value = preferredCategoryImageFolder(category, kind, library);
    picker.dataset.categoryFolderInitialized = 'true';
  }
  const selectedFolder = String(folderSelect?.value || '');
  const matches = library.filter((path) => (
    (!selectedFolder || repositoryCategoryImageFolder(path) === selectedFolder)
    && `${path} ${creationImageLabel(path)}`.toLowerCase().includes(normalizedQuery)
  ));
  const visibleLimit = Math.max(80, Number.parseInt(picker.dataset.categoryImageVisibleLimit || '80', 10) || 80);
  const paths = normalizedQuery || selectedFolder || searchAll ? matches.slice(0, visibleLimit) : preferredCategoryImages(category, kind);
  const gallery = picker.querySelector('[data-category-image-gallery]');
  if (gallery) gallery.innerHTML = (categoryImagePickerChoices(paths, selected) || '<p class="admin-note">No matching repository images.</p>')
    + (matches.length > paths.length ? `<button type="button" class="admin-category-image-load-more" data-category-image-load-more>Load More (${matches.length - paths.length} remaining)</button>` : '')
    + (searchAll ? `<p class="admin-note admin-category-image-count">Showing ${paths.length} of ${matches.length} repository images.</p>` : '');
}

function synchronizeCategoryRepresentativeWithImage(form, imagePath) {
  if (!form || form.classList.contains('admin-child-group-edit') || !imagePath) return '';
  const assigned = categoryAssignedProducts(form.dataset.categoryEdit);
  let matches = assigned.filter((product) => (
    product?.cutoutImage === imagePath
    || normalizeImageChoices(product?.imageChoices).some((choice) => choice.image === imagePath)
  ));
  if (!matches.length) {
    const filename = (value) => {
      const name = String(value || '').split(/[\\/]/).pop() || '';
      try { return decodeURIComponent(name).trim().toLowerCase(); }
      catch (_error) { return name.trim().toLowerCase(); }
    };
    const selectedFilename = filename(imagePath);
    matches = assigned.filter((product) => [
      product?.cutoutImage,
      ...normalizeImageChoices(product?.imageChoices).map((choice) => choice.image)
    ].some((image) => selectedFilename && filename(image) === selectedFilename));
  }
  if (matches.length !== 1) return '';
  const select = form.elements.namedItem('representativeProductSlug');
  if (!select || ![...select.options].some((option) => option.value === matches[0].slug)) return '';
  select.value = matches[0].slug;
  select.dataset.autoSelectedFromCardImage = imagePath;
  return matches[0].slug;
}

function updateCategoryPickerValue(picker, path) {
  const input = picker.querySelector('input[type="hidden"]');
  if (!input) return;
  input.value = path;
  input.dataset.preserveInvalidReference = 'false';
  const isBackground = picker.dataset.imageKind === 'background';
  const presentation = adminImageReferencePresentation(path, { background: isBackground });
  const currentImage = picker.querySelector('[data-category-current-image]');
  const currentPath = picker.querySelector('[data-category-current-path]');
  const currentLabel = picker.querySelector('[data-category-current-label]');
  if (currentImage) {
    if (presentation.preview && currentImage.tagName === 'IMG') currentImage.src = presentation.preview;
    else if (presentation.preview) currentImage.outerHTML = `<img src="${escapeAdminHtml(presentation.preview)}" alt="Current ${isBackground ? 'Category background' : 'Category image'}" data-category-current-image>`;
    else currentImage.outerHTML = '<span class="admin-category-no-image" data-category-current-image>No image</span>';
  }
  if (currentLabel) {
    currentLabel.textContent = presentation.label;
    currentLabel.dataset.invalidImage = String(!presentation.valid);
  }
  if (currentPath) currentPath.textContent = presentation.valid ? path : '';
  picker.querySelectorAll('[data-category-image-choice]').forEach((choice) => choice.classList.toggle('selected', choice.dataset.categoryImageChoice === path));
  const editForm = picker.closest('[data-category-edit]');
  if (editForm) {
    if (!isBackground) synchronizeCategoryRepresentativeWithImage(editForm, path);
    if (!isBackground && path && path !== input.defaultValue) {
      const baseCategory = readAdminCategories()[editForm.dataset.categoryEdit] || {};
      const baseDisplay = baseCategory.displaySettings || {};
      const hasPlacement = ['standeeSizePercent', 'standeeLeftPercent', 'standeeVerticalPercent']
        .some((field) => Object.prototype.hasOwnProperty.call(baseDisplay, field));
      if (!hasPlacement) setCategoryStandeeCentered(editForm, { resetSize: true, preview: false });
    }
    markCategoryEditorDirty(editForm);
    previewCategoryEdit(editForm);
  }
  else {
    const sharedBackgroundForm = picker.closest('[data-shared-collection-background-form]');
    if (sharedBackgroundForm) {
      markCategoryEditorDirty(sharedBackgroundForm);
      previewSharedCollectionBackground(sharedBackgroundForm);
      return;
    }
    const newCategoryForm = picker.closest('#createCategoryForm');
    if (newCategoryForm) renderNewCategoryPreview(newCategoryForm);
  }
}

function syncCategoryDisplayControl(form, target) {
  const name = target?.dataset.categoryDisplayNumber || target?.dataset.categoryDisplayRange;
  if (!name) return;
  const range = form.querySelector(`[data-category-display-range="${CSS.escape(name)}"]`);
  const number = form.querySelector(`[data-category-display-number="${CSS.escape(name)}"]`);
  if (!range || !number) return;
  const minimum = Number(range.min);
  const maximum = Number(range.max);
  const value = Math.max(minimum, Math.min(maximum, Number(target.value) || 0));
  range.value = String(value);
  number.value = String(value);
}

function setCategoryDisplayControlValue(form, name, requestedValue) {
  const range = form?.querySelector(`[data-category-display-range="${CSS.escape(name)}"]`);
  const number = form?.querySelector(`[data-category-display-number="${CSS.escape(name)}"]`);
  if (!range || !number) return false;
  const minimum = Number(range.min);
  const maximum = Number(range.max);
  const value = Math.max(minimum, Math.min(maximum, Number(requestedValue) || 0));
  range.value = String(value);
  number.value = String(value);
  return true;
}

function updateCategoryDraftPublishedState(form, category = categoryFromEditForm(form)) {
  const container = form?.querySelector('[data-category-draft-published-state]');
  if (!container || !category) return;
  const published = publishedCategoryCardForAdmin(category.key);
  const state = container.querySelector('[data-category-draft-preview-state]');
  const draftReference = container.querySelector('.admin-category-reference-compare article:last-child');
  const draftPresentation = adminImageReferencePresentation(category.card?.image || '');
  const draftBackground = adminImageReferencePresentation(category.card?.backgroundImage || '', { background: true });
  if (state) {
    const unpublished = categoryLifecycleState(category) !== 'Published';
    const publishedTitle = String(published.category?.title || state.dataset.publishedCategoryTitle || 'No published Main Collection title');
    const dirty = editorHasUnsavedChanges(form);
    state.dataset.state = unpublished ? 'draft' : 'published';
    state.dataset.publishedCategoryTitle = publishedTitle;
    state.textContent = unpublished
      ? `${dirty ? 'UNSAVED CHANGES' : 'DRAFT SAVED — PRIVATE'} · LIVE VERSION STILL SAYS: “${publishedTitle}” · USE SAVE LIVE WHEN READY`
      : 'LIVE';
  }
  if (draftReference) {
    const oldVisual = draftReference.querySelector('img, .admin-category-reference-empty');
    const visual = draftPresentation.preview
      ? Object.assign(document.createElement('img'), { src: draftPresentation.preview, alt: '' })
      : Object.assign(document.createElement('span'), { className: 'admin-category-reference-empty', textContent: 'No image' });
    oldVisual?.replaceWith(visual);
    const path = draftReference.querySelector('[data-category-reference-image]');
    if (path) path.textContent = `Image: ${draftPresentation.reference || 'No Homepage Collection Card image selected'}`;
    const backgroundPath = draftReference.querySelector('[data-category-reference-background]');
    if (backgroundPath) backgroundPath.textContent = `Background: ${draftBackground.reference || draftBackground.label}`;
  }
  container.dataset.publishedSource = published.source;
}

function applyCategoryDisplayAdjustment(form, name, amount) {
  const range = form?.querySelector(`[data-category-display-range="${CSS.escape(name)}"]`);
  if (!range || !setCategoryDisplayControlValue(form, name, Number(range.value) + Number(amount || 0))) return false;
  syncCategoryBackgroundPosition(form);
  syncCategoryDisplayOutputs(form);
  markCategoryEditorDirty(form);
  if (form.matches('[data-shared-collection-background-form]')) previewSharedCollectionBackground(form);
  else previewCategoryEdit(form);
  return true;
}

function categoryDefaultStandeeDisplay() {
  return window.MVPLUX_CATEGORY_PRESENTATION.defaultStandeeDisplay();
}

function setCategoryStandeeCentered(form, { resetSize = false, preview = true } = {}) {
  const defaultDisplay = categoryDefaultStandeeDisplay();
  const requestedSize = resetSize
    ? defaultDisplay.standeeSizePercent
    : Number(form?.elements.namedItem('standeeSizePercent')?.value || defaultDisplay.standeeSizePercent);
  setCategoryDisplayControlValue(form, 'standeeSizePercent', requestedSize);
  setCategoryDisplayControlValue(form, 'standeeLeftPercent', 0);
  setCategoryDisplayControlValue(
    form,
    'standeeVerticalPercent',
    window.MVPLUX_CATEGORY_PRESENTATION.centeredStandeeVerticalPercent(requestedSize)
  );
  if (resetSize) setCategoryDisplayControlValue(form, 'standeeRotationDeg', 0);
  syncCategoryDisplayOutputs(form);
  markCategoryEditorDirty(form);
  if (preview) previewCategoryEdit(form);
  return {
    standeeSizePercent: requestedSize,
    standeeLeftPercent: 0,
    standeeVerticalPercent: window.MVPLUX_CATEGORY_PRESENTATION.centeredStandeeVerticalPercent(requestedSize)
  };
}

function resetCategoryCardLayout(form) {
  const standee = categoryDefaultStandeeDisplay();
  const defaults = {
    ...standee,
    backgroundSizePercent: CATEGORY_BACKGROUND_SIZE_DEFAULT,
    backgroundWidthPercent: CATEGORY_BACKGROUND_SIZE_DEFAULT,
    backgroundHeightPercent: CATEGORY_BACKGROUND_SIZE_DEFAULT,
    backgroundPositionX: 50,
    backgroundPositionY: 100
  };
  Object.entries(defaults).forEach(([name, value]) => setCategoryDisplayControlValue(form, name, value));
  syncCategoryBackgroundPosition(form);
  syncCategoryDisplayOutputs(form);
  markCategoryEditorDirty(form);
  previewCategoryEdit(form);
  return defaults;
}

function syncCategoryBackgroundPosition(form) {
  const horizontal = form.elements.namedItem('backgroundPositionX');
  const vertical = form.elements.namedItem('backgroundPositionY');
  const stored = form.elements.namedItem('backgroundPosition');
  if (horizontal && vertical && stored) stored.value = `${horizontal.value}% ${vertical.value}%`;
}

function syncCategoryDisplayOutputs(form) {
  const percentageFields = new Set(['standeeSizePercent', 'titleSizePercent', 'descriptionSizePercent', 'backgroundPositionX', 'backgroundPositionY', 'backgroundSizePercent', 'backgroundWidthPercent', 'backgroundHeightPercent']);
  ['standeeLeftPercent', 'standeeVerticalPercent', 'standeeSizePercent', 'standeeRotationDeg', 'titleLeftPercent', 'titleVerticalPercent', 'titleSizePercent', 'descriptionLeftPercent', 'descriptionVerticalPercent', 'descriptionSizePercent', 'backgroundPositionX', 'backgroundPositionY', 'backgroundSizePercent', 'backgroundWidthPercent', 'backgroundHeightPercent'].forEach((name) => {
    const input = form.elements.namedItem(name);
    const number = form.querySelector(`[data-category-display-number="${CSS.escape(name)}"]`);
    const output = form.querySelector(`[data-category-display-output="${name}"]`);
    if (input && number) number.value = input.value;
    if (input && output) output.textContent = `${input.value}${percentageFields.has(name) ? '%' : (name === 'standeeRotationDeg' ? '°' : '')}`;
  });
  const standeeSize = form.elements.namedItem('standeeSizePercent');
  const previewSizeRange = form.querySelector('[data-category-preview-size-range]');
  const previewSizeOutput = form.querySelector('[data-category-preview-size-output]');
  if (standeeSize && previewSizeRange) previewSizeRange.value = standeeSize.value;
  if (standeeSize && previewSizeOutput) previewSizeOutput.textContent = `${standeeSize.value}%`;
}

function syncCategoryVisibilityControls(form) {
  const categoryVisible = form.elements.namedItem('visible');
  const homepageVisible = form.elements.namedItem('homepageVisible');
  if (!categoryVisible || !homepageVisible || readAdminCategories()[form.dataset.categoryEdit]?.parentKey) return;
  homepageVisible.disabled = !categoryVisible.checked;
  homepageVisible.closest('label')?.classList.toggle('admin-control-secondary', !categoryVisible.checked);
}

const COLLECTION_REPORT_FIELDS = [
  ['title', 'Main Collection title'],
  ['description', 'Main Collection description'],
  ['funFact', 'Subtitle / small label'],
  ['page', 'Destination page'],
  ['visible', 'Collection available'],
  ['homepageVisible', 'Show on homepage'],
  ['order', 'Homepage order'],
  ['card.image', 'Homepage Collection Card image'],
  ['card.imageVisible', 'Card image visible'],
  ['card.backgroundImage', 'Card background'],
  ['card.representativeProductSlug', 'Representative Product / Standee'],
  ['displaySettings.standeeSizePercent', 'Standee size'],
  ['displaySettings.standeeLeftPercent', 'Standee horizontal position'],
  ['displaySettings.standeeVerticalPercent', 'Standee vertical position'],
  ['displaySettings.standeeRotationDeg', 'Standee rotation'],
  ['displaySettings.backgroundSizePercent', 'Background zoom'],
  ['displaySettings.backgroundWidthPercent', 'Background width'],
  ['displaySettings.backgroundHeightPercent', 'Background height'],
  ['displaySettings.backgroundPosition', 'Background position'],
  ['displaySettings.titleSizePercent', 'Title size'],
  ['displaySettings.titleAlign', 'Title alignment'],
  ['displaySettings.descriptionSizePercent', 'Description size'],
  ['displaySettings.descriptionAlign', 'Description alignment']
];

const SHARED_COLLECTION_REPORT_FIELDS = [
  ['backgroundImage', 'Shared background image'],
  ['backgroundWidthPercent', 'Shared background width'],
  ['backgroundHeightPercent', 'Shared background height'],
  ['backgroundPositionX', 'Shared background horizontal position'],
  ['backgroundPositionY', 'Shared background vertical position'],
  ['backgroundSizePercent', 'Shared background zoom']
];

const FEATURED_SECTION_REPORT_FIELDS = [
  ['sectionMaxWidthPx', 'Featured section width'],
  ['horizontalPaddingPx', 'Horizontal padding'],
  ['verticalPaddingPx', 'Vertical padding'],
  ['cardGapPx', 'Card gap'],
  ['desktopColumns', 'Desktop columns'],
  ['imageAreaMinHeightPx', 'Image area height'],
  ['textBoxHeightPx', 'Text box height'],
  ['titleFontSizePx', 'Title font size'],
  ['titleFontWeight', 'Title weight'],
  ['descriptionFontSizePx', 'Description font size'],
  ['descriptionFontWeight', 'Description weight'],
  ['titleLineHeightPercent', 'Title line height'],
  ['descriptionLineHeightPercent', 'Description line height'],
  ['textGapPx', 'Text spacing'],
  ['textPaddingPx', 'Text padding'],
  ['titleFontFamily', 'Title font'],
  ['descriptionFontFamily', 'Description font'],
  ['textAlign', 'Text alignment']
];

function collectionReportValue(value) {
  if (value === true) return 'Yes';
  if (value === false) return 'No';
  if (value === undefined || value === null || value === '') return 'None';
  const text = String(value);
  return text.length > 90 ? `${text.slice(0, 87)}…` : text;
}

function collectionReportPathValue(value, path) {
  return String(path || '').split('.').reduce((current, key) => current?.[key], value);
}

function collectionReportDifferences(before, after, fields, prefix = '') {
  return fields.flatMap(([path, label]) => {
    const previous = collectionReportPathValue(before, path);
    const next = collectionReportPathValue(after, path);
    if (semanticValuesEqual(previous, next)) return [];
    return [`${prefix}${label}: ${collectionReportValue(previous)} → ${collectionReportValue(next)}`];
  });
}

function categoryChangeReportItems(form) {
  if (!form || typeof form.matches !== 'function' || !form.matches('[data-category-edit]')) return [];
  const current = readAdminCategories()[form.dataset.categoryEdit] || {};
  const next = categoryFromEditForm(form, current.approvalStatus || 'draft');
  const title = String(next.title || current.title || form.dataset.categoryEdit || 'Collection');
  return collectionReportDifferences(
    publishableCategory(current),
    publishableCategory(next),
    COLLECTION_REPORT_FIELDS,
    `${title} — `
  );
}

function sharedCollectionChangeReportItems(form) {
  if (!form?.matches('[data-shared-collection-background-form]')) return [];
  const initialBackground = JSON.parse(form.dataset.initialBackgroundConfiguration || '{}');
  const initialLayout = JSON.parse(form.dataset.initialSectionLayout || '{}');
  return [
    ...collectionReportDifferences(initialBackground, sharedCollectionBackgroundFromForm(form), SHARED_COLLECTION_REPORT_FIELDS, 'Shared design — '),
    ...collectionReportDifferences(initialLayout, featuredCategoriesSectionLayoutFromForm(form), FEATURED_SECTION_REPORT_FIELDS, 'Featured section — ')
  ];
}

function pendingCollectionChangeReportItems() {
  const items = [];
  document.querySelectorAll('[data-category-edit][data-editor-dirty="true"]').forEach((form) => items.push(...categoryChangeReportItems(form)));
  const shared = document.querySelector('[data-shared-collection-background-form][data-editor-dirty="true"]');
  if (shared) items.push(...sharedCollectionChangeReportItems(shared));
  return [...new Set(items)];
}

function savedCollectionChangeReportItems() {
  const publishedCategories = adminPublishedBaseline?.categories || {};
  const privateCategories = readAdminCategories();
  const items = [];
  [...new Set([...Object.keys(publishedCategories), ...Object.keys(privateCategories)])].forEach((key) => {
    const before = publishedCategories[key];
    const after = privateCategories[key];
    const title = String(after?.title || before?.title || key);
    if (!before && after) items.push(`${title} — New Main Collection`);
    else if (before && !after) items.push(`${title} — Main Collection removed`);
    else items.push(...collectionReportDifferences(
      publishableCategory(before),
      publishableCategory(after),
      COLLECTION_REPORT_FIELDS,
      `${title} — `
    ));
  });
  const publishedLayout = window.MVPLUX_STOREFRONT_SECTION_LAYOUT.fromGlobalDisplaySettings(
    FEATURED_CATEGORIES_SECTION_LAYOUT_KEY,
    adminPublishedBaseline?.globalDisplaySettings || {}
  );
  const privateLayout = window.MVPLUX_STOREFRONT_SECTION_LAYOUT.fromGlobalDisplaySettings(
    FEATURED_CATEGORIES_SECTION_LAYOUT_KEY,
    adminLiveSettings?.globalDisplaySettings || {}
  );
  items.push(...collectionReportDifferences(publishedLayout, privateLayout, FEATURED_SECTION_REPORT_FIELDS, 'Featured section — '));
  return [...new Set(items)];
}

function setCollectionChangeReport(summary, items = [], state = 'idle') {
  const report = document.getElementById('collectionChangeReport');
  if (!report) return;
  report.dataset.state = state;
  const summaryNode = report.querySelector('[data-collection-change-report-summary]');
  const list = report.querySelector('[data-collection-change-report-items]');
  if (summaryNode) summaryNode.textContent = summary;
  if (!list) return;
  const visibleItems = [...new Set(items)].slice(0, 30);
  list.replaceChildren(...visibleItems.map((message) => {
    const item = document.createElement('li');
    item.textContent = message;
    return item;
  }));
  if (items.length > visibleItems.length) {
    const remainder = document.createElement('li');
    remainder.textContent = `Plus ${items.length - visibleItems.length} additional changes.`;
    list.append(remainder);
  }
  list.hidden = !items.length;
}

function normalizedMainCollectionsForBatch() {
  const deleted = new Set(readDeletedCategories());
  return Object.values(readAdminCategories()).filter((category) => (
    category?.key && !category.parentKey && !deleted.has(category.key)
  ));
}

function normalizedChildGroupsForBackgroundBatch() {
  const deleted = new Set(readDeletedCategories());
  return Object.values(readAdminCategories()).filter((category) => (
    category?.key && category.parentKey && !deleted.has(category.key)
  ));
}

function mainCollectionsForBackgroundBatch() {
  const deleted = new Set(readDeletedCategories());
  const normalized = Object.fromEntries(normalizedMainCollectionsForBatch().map((category) => [category.key, category]));
  const migrationDrafts = mainCollectionMigrationDrafts();
  return Object.values({ ...migrationDrafts, ...normalized }).filter((category) => (
    category?.key && !category.parentKey && !deleted.has(category.key)
  ));
}

function categoryBackgroundBatchOperations(source, targets, updatedAt = new Date().toISOString(), existingKeys = new Set(targets.map((target) => target.key)), approvalStatus = 'draft') {
  const backgroundFields = ['backgroundPosition', 'backgroundSizePercent', 'backgroundWidthPercent', 'backgroundHeightPercent'];
  return targets.map((target) => {
    const alreadyNormalized = existingKeys.has(target.key);
    return ({
      type: 'record',
      collectionKey: 'categories',
      entryKey: target.key,
      baseRecord: alreadyNormalized ? target : undefined,
      patch: {
        ...(alreadyNormalized ? {} : target),
        card: { ...(target.card || {}), backgroundImage: source.card?.backgroundImage || '' },
        displaySettings: {
          ...(target.displaySettings || {}),
          ...Object.fromEntries(backgroundFields.map((field) => [field, source.displaySettings?.[field]]))
        },
        updatedAt,
        draftStatus: approvalStatus === 'approved' ? 'ready' : 'draft',
        approvalStatus
      }
    });
  });
}

async function saveSharedCollectionBackgroundChanges({ quiet = false, approvalStatus = 'draft', forceBackground = false } = {}) {
  const form = document.querySelector('[data-shared-collection-background-form]');
  if (!form || !editorHasUnsavedChanges(form)) return true;
  if (!await loadAdminLiveSettings()) {
    const message = `Shared Collection Background save failed — ${adminLastSaveError || 'current Admin state could not be loaded.'}`;
    form.querySelector('[data-shared-collection-background-status]').textContent = message;
    setStatus(message);
    return false;
  }
  const existingKeys = new Set(normalizedMainCollectionsForBatch().map((category) => category.key));
  const targets = mainCollectionsForBackgroundBatch();
  const status = form.querySelector('[data-shared-collection-background-status]');
  const configuration = sharedCollectionBackgroundFromForm(form);
  const sectionLayout = featuredCategoriesSectionLayoutFromForm(form);
  const backgroundChanged = forceBackground || JSON.stringify(configuration) !== form.dataset.initialBackgroundConfiguration;
  const sectionLayoutChanged = JSON.stringify(sectionLayout) !== form.dataset.initialSectionLayout;
  if (!backgroundChanged && !sectionLayoutChanged) {
    if (status) status.textContent = 'No unsaved shared background or Featured Categories layout changes.';
    form.dataset.editorDirty = 'false';
    return true;
  }
  if (backgroundChanged && !targets.length) {
    if (status) status.textContent = 'No normalized Main Collections are available.';
    return false;
  }
  const validation = backgroundChanged
    ? adminStateUtils.validateAdminImageReference(configuration.backgroundImage, { allowBlank: false })
    : { valid: true };
  if (backgroundChanged && !validation.valid) {
    const message = `Shared background save failed — ${validation.reason}`;
    if (status) status.textContent = message;
    setStatus(message);
    return false;
  }
  if (status) status.textContent = `Saving ${backgroundChanged ? `one background batch for ${targets.length} Main Collections` : ''}${backgroundChanged && sectionLayoutChanged ? ' and ' : ''}${sectionLayoutChanged ? 'the Featured Categories section layout' : ''}…`;
  const operations = [
    ...(backgroundChanged ? categoryBackgroundBatchOperations(sharedCollectionBackgroundSource(configuration), targets, new Date().toISOString(), existingKeys, approvalStatus) : []),
    ...(sectionLayoutChanged ? [featuredCategoriesSectionLayoutOperation(sectionLayout)] : [])
  ];
  const result = await saveAdminCollectionOperations(operations);
  if (!result.ok) {
    const message = `Shared Collection design save failed — ${adminLastSaveError || 'the batch was not saved.'}`;
    if (status) status.textContent = message;
    setStatus(message);
    return false;
  }
  form.dataset.editorDirty = 'false';
  renderCategoryManager();
  const refreshedStatus = document.querySelector('[data-shared-collection-background-status]');
  const savedParts = [
    backgroundChanged ? `${targets.length} Main Collection background${targets.length === 1 ? '' : 's'}` : '',
    sectionLayoutChanged ? 'Featured Categories section layout' : ''
  ].filter(Boolean).join(' and ');
  const savedMessage = approvalStatus === 'approved'
    ? `SHARED DESIGN SAVED. SAVING LIVE… ${savedParts} ready.`
    : `DRAFT SAVED — PRIVATE. ${savedParts} updated in one protected batch.`;
  if (refreshedStatus) refreshedStatus.textContent = savedMessage;
  if (!quiet) setStatus(approvalStatus === 'approved'
    ? savedMessage
    : `Shared Collection design saved privately: ${savedParts}. Nothing was published.`);
  return true;
}

async function applyCategoryBackgroundToAll(form) {
  if (!form) return false;
  if (!await saveAllOpenCollectionChanges({ quiet: true })) {
    setStatus('Shared background save stopped — an open Collection editor could not be saved. Nothing was published.');
    return false;
  }
  const source = readAdminCategories()[form.dataset.categoryEdit] || categoryFromEditForm(form, 'draft');
  const existingKeys = new Set(normalizedMainCollectionsForBatch().map((category) => category.key));
  const targets = mainCollectionsForBackgroundBatch();
  if (!targets.length) {
    setStatus('No Main Collection cards are available for the background update.');
    return false;
  }
  const heldPrivate = collectionChangesHeldPrivate();
  const destination = heldPrivate ? 'save it as a private draft' : 'update the live homepage';
  if (!window.confirm(`Apply this background and its complete layout to ${targets.length} Main Collection card${targets.length === 1 ? '' : 's'} and ${destination}?\n\nStandee images, standee placement, text, representatives, visibility, order, Products, assignments, and pricing will not change.`)) return false;
  const operations = categoryBackgroundBatchOperations(source, targets, new Date().toISOString(), existingKeys, heldPrivate ? 'draft' : 'approved');
  setStatus(`Saving the shared Collection background to ${targets.length} private draft${targets.length === 1 ? '' : 's'}…`);
  const result = await saveAdminCollectionOperations(operations);
  if (!result.ok) {
    setStatus(`Shared background save failed — no publication was attempted. ${adminLastSaveError || ''}`.trim());
    return false;
  }
  form.dataset.editorDirty = 'false';
  renderCategoryManager();
  if (heldPrivate) {
    setStatus(`DRAFT SAVED — PRIVATE. The background was applied to ${targets.length} Main Collection card${targets.length === 1 ? '' : 's'}. Uncheck Hold Collection changes privately when it should go live.`);
    return true;
  }
  return saveAllCollectionChangesLive(collectionLiveStatusForForm(form), { workingStateCurrent: true });
}

async function applyChildGroupBackgroundToAll(form) {
  if (!form) return false;
  const categoryKey = form.dataset.categoryEdit;
  const current = readAdminCategories()[categoryKey];
  if (!current?.parentKey) {
    setStatus('Only normalized Subcollections can use the shared Subcollection background action.');
    return false;
  }
  const targets = normalizedChildGroupsForBackgroundBatch();
  if (!targets.length) {
    setStatus('No normalized Subcollections are available for the background update.');
    return false;
  }
  const heldPrivate = collectionChangesHeldPrivate();
  const destination = heldPrivate ? 'save the complete batch privately' : 'update the live website';
  if (!window.confirm(`Apply this Subcollection background and its complete layout to ${targets.length} Subcollection${targets.length === 1 ? '' : 's'} and ${destination}?\n\nSubcollection images and placement, text, Products, assignments, visibility, order, pricing, and Main Collection cards will not change.`)) return false;
  const approvalStatus = heldPrivate ? 'draft' : 'approved';
  if (!await saveAllOpenCollectionChanges({ quiet: true, approvalStatus })) {
    setStatus('Shared Subcollection background save stopped — an open Collection editor could not be saved. The website was not changed.');
    return false;
  }
  const source = readAdminCategories()[categoryKey];
  if (!source?.parentKey) {
    setStatus('Shared Subcollection background save stopped — the selected Subcollection could not be reloaded after saving.');
    return false;
  }
  const existingKeys = new Set(targets.map((target) => target.key));
  const refreshedTargets = normalizedChildGroupsForBackgroundBatch();
  const operations = categoryBackgroundBatchOperations(source, refreshedTargets, new Date().toISOString(), existingKeys, approvalStatus);
  setStatus(`Saving one shared background batch for ${refreshedTargets.length} Subcollection${refreshedTargets.length === 1 ? '' : 's'}…`);
  const result = await saveAdminCollectionOperations(operations);
  if (!result.ok) {
    setStatus(`Shared Subcollection background save failed — the website was not changed. ${adminLastSaveError || ''}`.trim());
    return false;
  }
  renderCategoryManager();
  if (heldPrivate) {
    setStatus(`DRAFT SAVED — PRIVATE. The background and background layout were applied to ${refreshedTargets.length} Subcollection${refreshedTargets.length === 1 ? '' : 's'}. Subcollection images and content were unchanged.`);
    return true;
  }
  return saveAllCollectionChangesLive(collectionLiveStatusForForm(form), { workingStateCurrent: true });
}

async function saveSharedSubcollectionCardDesignChanges({ approvalStatus = 'draft' } = {}) {
  const form = document.querySelector('[data-shared-subcollection-design-form]');
  if (!form || !editorHasUnsavedChanges(form)) return true;
  const design = subcollectionCardDesignFromForm(form);
  const validation = adminStateUtils.validateAdminImageReference(design.backgroundImage, { allowBlank: false });
  if (!validation.valid) {
    adminLastSaveError = `Shared Subcollection background is invalid: ${validation.reason}`;
    form.querySelector('[data-shared-subcollection-design-status]').textContent = `SAVE FAILED — ${adminLastSaveError}`;
    return false;
  }
  const globalDisplaySettings = adminLiveSettings?.globalDisplaySettings || {};
  const operations = [{
    type: 'value', collectionKey: 'globalDisplaySettings', entryKey: 'subcollectionCards',
    baseValue: structuredClone(globalDisplaySettings.subcollectionCards || {}), value: design
  }];
  if (form.dataset.resetExistingOverrides === 'true') {
    normalizedChildGroupsForBackgroundBatch().forEach((category) => operations.push({
      type: 'record', collectionKey: 'categories', entryKey: category.key, baseRecord: category,
      patch: {
        card: { ...(category.card || {}), backgroundImage: '' },
        displaySettings: {
          ...(category.displaySettings || {}), backgroundImage: '', backgroundPosition: null,
          backgroundSizePercent: null, backgroundWidthPercent: null, backgroundHeightPercent: null
        },
        updatedAt: new Date().toISOString(), draftStatus: approvalStatus === 'approved' ? 'ready' : 'draft', approvalStatus
      }
    }));
  }
  const result = await saveAdminCollectionOperations(operations);
  if (!result.ok) {
    form.querySelector('[data-shared-subcollection-design-status]').textContent = `SAVE FAILED — ${adminLastSaveError || 'shared Subcollection design was not saved.'}`;
    return false;
  }
  form.dataset.editorDirty = 'false';
  form.dataset.resetExistingOverrides = 'false';
  form.querySelector('[data-shared-subcollection-design-status]').textContent = approvalStatus === 'approved'
    ? 'SHARED SUBCOLLECTION DESIGN SAVED. SAVING LIVE…'
    : 'DRAFT SAVED — PRIVATE';
  return true;
}

async function saveAllOpenCollectionChanges({ quiet = false, approvalStatus = 'draft' } = {}) {
  const reportItems = typeof pendingCollectionChangeReportItems === 'function' ? pendingCollectionChangeReportItems() : [];
  const forms = [...document.querySelectorAll('.admin-category-edit-form[data-category-edit]')]
    .filter((form) => editorHasUnsavedChanges(form));
  const sharedBackgroundForm = document.querySelector('[data-shared-collection-background-form]');
  const hasSharedBackgroundChanges = editorHasUnsavedChanges(sharedBackgroundForm);
  const sharedSubcollectionForm = document.querySelector('[data-shared-subcollection-design-form]');
  const hasSharedSubcollectionChanges = Boolean(sharedSubcollectionForm && editorHasUnsavedChanges(sharedSubcollectionForm));
  if (!forms.length && !hasSharedBackgroundChanges && !hasSharedSubcollectionChanges) {
    if (!quiet) setStatus('No unsaved Collection changes.');
    if (!quiet && typeof setCollectionChangeReport === 'function') setCollectionChangeReport('No unsaved open Collection changes.', typeof savedCollectionChangeReportItems === 'function' ? savedCollectionChangeReportItems() : [], 'idle');
    return true;
  }
  for (const form of forms) {
    const category = readAdminCategories()[form.dataset.categoryEdit] || {};
    if (!await saveCategoryEditForm(form, approvalStatus, { render: false })) {
      setStatus(`Save All stopped at ${category.title || form.dataset.categoryEdit}. That editor remains unsaved; nothing was published.`);
      if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport('SAVE FAILED — WEBSITE NOT CHANGED.', reportItems, 'failed');
      return false;
    }
  }
  if (!await saveSharedSubcollectionCardDesignChanges({ approvalStatus })) {
    setStatus('Save All stopped at Shared Subcollection Card Design. Nothing was published.');
    if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport('SAVE FAILED — WEBSITE NOT CHANGED.', reportItems, 'failed');
    return false;
  }
  if (!await saveSharedCollectionBackgroundChanges({ quiet: true, approvalStatus })) {
    setStatus('Save All stopped at Shared Collection Card Background. Nothing was published.');
    if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport('SAVE FAILED — WEBSITE NOT CHANGED.', reportItems, 'failed');
    return false;
  }
  if (!quiet) {
    const privateSave = approvalStatus !== 'approved';
    const message = privateSave
      ? `${forms.length} open Collection editor${forms.length === 1 ? '' : 's'}${hasSharedBackgroundChanges ? ' and the Shared Collection Card Background' : ''}${hasSharedSubcollectionChanges ? ' and the Shared Subcollection Card Design' : ''} were saved privately. Hold is on, so the customer website was not changed.`
      : 'Collection changes saved. Updating the customer website…';
    setStatus(message);
    if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport(
      privateSave ? 'DRAFT SAVED — PRIVATE. Hold is on, so the customer website has not changed.' : 'SAVING LIVE… The website has not changed yet.',
      reportItems,
      privateSave ? 'saved' : 'saving'
    );
  }
  return true;
}

async function saveAllCollectionChangesLive(statusTarget = null, { workingStateCurrent = false } = {}) {
  const pendingReportItems = typeof pendingCollectionChangeReportItems === 'function' ? pendingCollectionChangeReportItems() : [];
  const heldPrivate = collectionChangesHeldPrivate();
  if (heldPrivate) {
    const savedDraft = await saveAllOpenCollectionChanges({ quiet: true, approvalStatus: 'draft' });
    const message = savedDraft
      ? 'DRAFT SAVED — PRIVATE. Hold is on, so the customer website was not changed.'
      : `SAVE FAILED — WEBSITE NOT CHANGED. ${adminLastSaveError || 'An open Collection or shared background could not be saved.'}`;
    if (statusTarget) statusTarget.textContent = message;
    setStatus(message);
    if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport(message, pendingReportItems, savedDraft ? 'saved' : 'failed');
    return savedDraft;
  }
  if (!await saveAllOpenCollectionChanges({ quiet: true, approvalStatus: 'approved' })) {
    const message = `SAVE FAILED — WEBSITE NOT CHANGED. ${adminLastSaveError || 'An open Collection or shared background could not be saved.'}`;
    if (statusTarget) statusTarget.textContent = message;
    setStatus(message);
    if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport(message, pendingReportItems, 'failed');
    return false;
  }
  if (!workingStateCurrent && !await loadAdminLiveSettings()) {
    const message = `SAVE FAILED — WEBSITE NOT CHANGED. ${adminLastSaveError || 'Saved Collection state could not be reloaded.'}`;
    if (statusTarget) statusTarget.textContent = message;
    setStatus(message);
    if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport(message, pendingReportItems, 'failed');
    return false;
  }
  const reportItems = typeof savedCollectionChangeReportItems === 'function' ? savedCollectionChangeReportItems() : pendingReportItems;
  const changeIds = architectureReviewItems()
    .filter((item) => ['category', 'category-delete', 'section-layout', 'subcollection-card-design'].includes(item.type))
    .map((item) => item.id);
  if (!changeIds.length) {
    const message = 'LIVE — there are no saved Collection changes waiting to go live.';
    if (statusTarget) statusTarget.textContent = message;
    setStatus(message);
    if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport(message, reportItems, 'live');
    return true;
  }
  if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport('SAVING LIVE… The website has not changed yet.', reportItems, 'saving');
  const savedLive = await saveLiveChangeIds(changeIds, `All saved Collection changes (${changeIds.length})`, statusTarget, { workingStateCurrent: true });
  if (typeof setCollectionChangeReport === 'function') setCollectionChangeReport(
    savedLive ? 'LIVE — all listed Collection changes were saved and verified on the customer website.' : 'SAVE FAILED — WEBSITE NOT CHANGED.',
    reportItems,
    savedLive ? 'live' : 'failed'
  );
  return savedLive;
}

function categoryKeyForActionTarget(target) {
  return target?.closest?.('[data-category-key]')?.dataset.categoryKey
    || target?.closest?.('[data-category-edit]')?.dataset.categoryEdit
    || target?.closest?.('[data-child-group-card]')?.dataset.childGroupCard
    || target?.closest?.('[data-category-card]')?.dataset.categoryCard
    || '';
}

function markCategoryEditorDirty(form) {
  if (!form) return;
  form.dataset.editorDirty = 'true';
  if (form.matches('[data-category-edit]')) {
    setCategoryPublishState(form.dataset.categoryEdit, 'UNSAVED CHANGES — preview only until you use Save All Collection Changes Live.', 'dirty');
  }
  window.requestAnimationFrame(() => setCollectionChangeReport(
    'UNSAVED CHANGES — review the list below, then use Save All Collection Changes Live.',
    pendingCollectionChangeReportItems(),
    'dirty'
  ));
}

function editorHasUnsavedChanges(form) {
  return Boolean(form && (form.dataset.editorDirty === 'true' || form._adminDirtyFields?.size || form.dataset.imageBoxDirty === 'true'));
}

function beginCategoryPreviewImageDrag(event) {
  const image = event.target.closest('[data-category-preview-image]');
  const form = image?.closest('[data-category-edit]');
  const stage = image?.closest('.admin-category-preview-stage');
  if (!image || !form || !stage) return false;
  event.preventDefault();
  const startX = event.clientX;
  const startY = event.clientY;
  const stageRect = stage.getBoundingClientRect();
  const startLeft = Number(form.elements.namedItem('standeeLeftPercent')?.value || 0);
  const startVertical = Number(form.elements.namedItem('standeeVerticalPercent')?.value || 0);
  const move = (moveEvent) => {
    setCategoryDisplayControlValue(form, 'standeeLeftPercent', startLeft + ((moveEvent.clientX - startX) / Math.max(1, stageRect.width)) * 100);
    setCategoryDisplayControlValue(form, 'standeeVerticalPercent', startVertical + ((moveEvent.clientY - startY) / Math.max(1, stageRect.height)) * 100);
    markCategoryEditorDirty(form);
    syncCategoryDisplayOutputs(form);
    previewCategoryEdit(form);
  };
  const stop = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', stop);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop, { once: true });
  return true;
}

function confirmEditorCanClose(form, label) {
  return !editorHasUnsavedChanges(form) || window.confirm(`You have unsaved ${label} changes. Leave without saving?`);
}

function collectionChangesHeldPrivate() {
  return Boolean(document.getElementById('holdCollectionChangesPrivate')?.checked
    || document.getElementById('holdSubcollectionChangesPrivate')?.checked);
}

function collectionLiveStatusForForm(form) {
  return document.getElementById(form?.closest('#subcollections') ? 'subcollectionLiveStatus' : 'collectionLiveStatus');
}

function setupCategoryManagerEvents() {
  const section = document.querySelector('.admin-page');
  if (!section || section.dataset.categoryManagerBound) return;
  section.dataset.categoryManagerBound = 'true';
  section.addEventListener('error', (event) => {
    const image = event.target.closest?.('img[data-admin-safe-image], img[data-category-current-image], img[data-category-preview-image]');
    if (!image) return;
    const choice = image.closest('[data-category-image-choice]');
    if (choice) {
      choice.remove();
      return;
    }
    const replacement = document.createElement('span');
    replacement.className = 'admin-category-no-image';
    replacement.textContent = image.dataset.adminImageRole === 'sample'
      ? 'Sample image moved or unavailable — choose a current repository image.'
      : 'Image moved or unavailable — choose a replacement.';
    image.replaceWith(replacement);
  }, true);
  section.addEventListener('pointerdown', beginCategoryPreviewImageDrag);
  document.getElementById('adminCategorySearch')?.addEventListener('input', renderCategoryManager);
  section.querySelector('.admin-category-visibility-filters')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-category-visibility-filter]');
    if (!button) return;
    const categoriesSection = document.getElementById('categories');
    categoriesSection.dataset.categoryVisibilityFilter = button.dataset.categoryVisibilityFilter;
    categoriesSection.querySelectorAll('[data-category-visibility-filter]').forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    renderCategoryManager();
  });
  document.querySelector('[data-new-category]')?.addEventListener('click', () => {
    const builder = document.getElementById('adminCategoryBuilder');
    if (builder) builder.open = true;
    document.getElementById('createCategoryForm')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.getElementById('deleteSelectedCategories')?.addEventListener('click', () => {
    deleteAdminCategories([...document.querySelectorAll('[data-select-category]:checked')].map((input) => input.value));
  });
  document.getElementById('bulkSelectCategories')?.addEventListener('click', () => {
    categoryBulkSelectionMode = !categoryBulkSelectionMode;
    renderCategoryManager();
  });
  section.addEventListener('change', async (event) => {
    if (event.target.matches('[data-category-image-folder]')) {
      const picker = event.target.closest('[data-category-image-picker]');
      if (picker) {
        picker.dataset.categoryFolderInitialized = 'true';
        picker.dataset.categoryImageVisibleLimit = '80';
        renderCategoryImagePickerGallery(picker, picker.querySelector('[data-category-image-search]')?.value || '', true);
      }
      return;
    }
    if (['holdCollectionChangesPrivate', 'holdSubcollectionChangesPrivate'].includes(event.target.id)) {
      const checked = event.target.checked;
      ['holdCollectionChangesPrivate', 'holdSubcollectionChangesPrivate'].forEach((id) => {
        const checkbox = document.getElementById(id);
        if (checkbox && checkbox !== event.target) checkbox.checked = checked;
      });
      const saveButton = document.getElementById('saveAllLiveCollections');
      const subcollectionSaveButton = document.getElementById('saveAllLiveSubcollections');
      if (saveButton) saveButton.textContent = checked
        ? 'Save All Collection Changes Privately'
        : 'Save All Collection Changes Live';
      if (subcollectionSaveButton) subcollectionSaveButton.textContent = checked
        ? 'Save All Collection & Subcollection Changes Privately'
        : 'Save All Collection & Subcollection Changes Live';
      if (checked) {
        setStatus('Hold is on. The save buttons will save all Collection and Subcollection changes privately.');
      } else {
        setStatus('Hold is off. The save buttons will save all Collection and Subcollection changes to the live website.');
      }
      return;
    }
    if (event.target.matches('[data-category-homepage-checkbox], [data-category-visible-checkbox]')) {
      const checkbox = event.target;
      const desired = checkbox.checked;
      const field = checkbox.matches('[data-category-visible-checkbox]') ? 'visible' : 'homepageVisible';
      checkbox.disabled = true;
      const saved = await saveCategoryVisibilityLive(checkbox.dataset.categoryKey, field, desired);
      if (!saved && checkbox.isConnected) {
        checkbox.checked = !desired;
        checkbox.disabled = false;
      }
      return;
    }
    if (event.target.matches('[data-select-category]')) updateDeleteSelectedCategoriesButton();
    if (event.target.closest('[data-category-edit]')) {
      markCategoryEditorDirty(event.target.closest('[data-category-edit]'));
      previewCategoryEdit(event.target.closest('[data-category-edit]'));
    }
    const sharedBackgroundForm = event.target.closest('[data-shared-collection-background-form]');
    if (sharedBackgroundForm) {
      markCategoryEditorDirty(sharedBackgroundForm);
      syncSectionLayoutControl(sharedBackgroundForm, event.target);
      previewSharedCollectionBackground(sharedBackgroundForm);
    }
  });
  section.addEventListener('input', (event) => {
    if (event.target.matches('[data-category-image-search]')) {
      const picker = event.target.closest('[data-category-image-picker]');
      picker.dataset.categoryImageVisibleLimit = '80';
      renderCategoryImagePickerGallery(picker, event.target.value, true);
      return;
    }
    const sharedBackgroundForm = event.target.closest('[data-shared-collection-background-form]');
    if (sharedBackgroundForm) {
      markCategoryEditorDirty(sharedBackgroundForm);
      syncCategoryDisplayControl(sharedBackgroundForm, event.target);
      syncSectionLayoutControl(sharedBackgroundForm, event.target);
      syncCategoryDisplayOutputs(sharedBackgroundForm);
      previewSharedCollectionBackground(sharedBackgroundForm);
      const status = sharedBackgroundForm.querySelector('[data-shared-collection-background-status]');
      if (status) status.textContent = 'UNSAVED CHANGES — use Save All Collection Changes Live at the top when ready.';
      return;
    }
    const form = event.target.closest('[data-category-edit]');
    if (!form) return;
    if (event.target.matches('[data-category-preview-size-range]')) {
      setCategoryDisplayControlValue(form, 'standeeSizePercent', event.target.value);
    }
    markCategoryEditorDirty(form);
    syncCategoryDisplayControl(form, event.target);
    syncCategoryBackgroundPosition(form);
    syncCategoryDisplayOutputs(form);
    syncCategoryVisibilityControls(form);
    previewCategoryEdit(form);
  });
  section.addEventListener('submit', async (event) => {
    const categoryForm = event.target.closest('[data-category-edit]');
    const productForm = event.target.closest('[data-category-product]');
    const childGroupForm = event.target.closest('[data-new-child-group-form]');
    const sharedBackgroundForm = event.target.closest('[data-shared-collection-background-form]');
    if (!categoryForm && !productForm && !childGroupForm && !sharedBackgroundForm) return;
    event.preventDefault();
    if (sharedBackgroundForm) {
      const count = mainCollectionsForBackgroundBatch().length;
      const heldPrivate = collectionChangesHeldPrivate();
      const destination = heldPrivate ? 'save it as a private draft' : 'update the live homepage';
      if (window.confirm(`Apply this background and layout to ${count} Main Collection${count === 1 ? '' : 's'} and ${destination}?\n\nStandee images and placement, text, representatives, visibility, order, Products, assignments, and pricing will remain unchanged.`)) {
        if (await saveSharedCollectionBackgroundChanges({ quiet: true, approvalStatus: heldPrivate ? 'draft' : 'approved' })) {
          if (heldPrivate) {
            const status = document.querySelector('[data-shared-collection-background-status]');
            if (status) status.textContent = `DRAFT SAVED — PRIVATE. The background was applied to ${count} Main Collections.`;
            setStatus('DRAFT SAVED — PRIVATE. Uncheck Hold Collection changes privately when this background should go live.');
          } else {
            await saveAllCollectionChangesLive(document.querySelector('[data-shared-collection-background-status]'), { workingStateCurrent: true });
          }
        }
      }
    }
    else if (categoryForm) await saveAllCollectionChangesLive(collectionLiveStatusForForm(categoryForm));
    else if (productForm) await saveCategoryProductAssignments(productForm, false);
    else await saveNewChildGroupFromForm(childGroupForm);
  });
  section.addEventListener('click', async (event) => {
    const card = event.target.closest('[data-category-card]');
    const actionCategoryKey = categoryKeyForActionTarget(event.target);
    const normalizeMainCollection = event.target.closest('[data-normalize-main-collection]');
    if (normalizeMainCollection) {
      await saveLegacyMainCollectionDraftByKey(normalizeMainCollection.dataset.normalizeMainCollection);
      return;
    }
    const backToCollections = event.target.closest('[data-back-to-collections]');
    if (backToCollections) {
      const form = backToCollections.closest('[data-category-edit]');
      const key = form?.dataset.categoryEdit;
      if (editorHasUnsavedChanges(form) && !collectionChangesHeldPrivate()) {
        if (!await publishCategoryByKey(key, form)) return;
      } else if (!confirmEditorCanClose(form, form?.classList.contains('admin-child-group-edit') ? 'Subcollection' : 'Main Collection')) return;
      if (key) openedCategoryEditors.delete(key);
      renderCategoryManager();
      const parentKey = readAdminCategories()[key]?.parentKey;
      const destination = parentKey
        ? document.querySelector(`#subcollections [data-category-card="${CSS.escape(parentKey)}"]`)
        : document.querySelector(`#categories [data-category-card="${CSS.escape(key || '')}"]`);
      destination?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (event.target.closest('[data-open-category-products]')) {
      const key = actionCategoryKey;
      const category = readAdminCategories()[key];
      const panel = card?.querySelector('[data-category-products-panel]');
      const mount = panel?.querySelector('[data-category-products-mount]');
      if (key && category && mount && !openedCategoryProductLists.has(key)) {
        mount.innerHTML = categoryProductsMarkup(category);
        openedCategoryProductLists.add(key);
      }
      panel?.setAttribute('open', '');
    }
    if (event.target.closest('[data-edit-category]')) {
      const key = actionCategoryKey;
      let category = readAdminCategories()[key];
      if (!category && mainCollectionMigrationDrafts()[key]) {
        if (!await saveLegacyMainCollectionDraftByKey(key)) return;
        category = readAdminCategories()[key];
      }
      const currentCard = document.querySelector(`[data-category-card="${CSS.escape(key)}"]`);
      const currentPanel = currentCard?.querySelector('[data-category-edit-panel]');
      const currentMount = currentPanel?.querySelector('[data-category-editor-mount]');
      const panel = currentPanel || card?.querySelector('[data-category-edit-panel]');
      const mount = currentMount || panel?.querySelector('[data-category-editor-mount]');
      if (key && category && mount && !openedCategoryEditors.has(key)) {
        mount.innerHTML = categoryEditMarkup(category);
        openedCategoryEditors.add(key);
      }
      panel?.setAttribute('open', '');
      const form = mount?.querySelector('[data-category-edit]');
      if (form) {
        previewCategoryEdit(form);
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    const childCard = event.target.closest('[data-child-group-card]');
    const childProductsPanel = event.target.closest('[data-child-products-panel]');
    if (childProductsPanel && event.target.closest('summary')) {
      const key = actionCategoryKey;
      const category = readAdminCategories()[key];
      const mount = childProductsPanel.querySelector('[data-category-products-mount]');
      if (key && category && mount && !openedCategoryProductLists.has(key)) {
        mount.innerHTML = categoryProductsMarkup(category);
        openedCategoryProductLists.add(key);
      }
    }
    if (event.target.closest('[data-edit-child-group]')) {
      const key = actionCategoryKey;
      const category = readAdminCategories()[key];
      const panel = childCard?.querySelector('[data-child-edit-panel]');
      const mount = panel?.querySelector('[data-category-editor-mount]');
      if (key && category && mount && !openedCategoryEditors.has(key)) {
        mount.innerHTML = categoryEditMarkup(category);
        openedCategoryEditors.add(key);
      }
      if (panel) panel.hidden = false;
      const form = mount?.querySelector('[data-category-edit]');
      if (form) {
        previewCategoryEdit(form);
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    const childVisibility = event.target.closest('[data-toggle-child-group]');
    if (childVisibility) await saveCategoryVisibility(actionCategoryKey, 'visible', childVisibility.dataset.toggleChildGroup === 'show');
    const addChildGroup = event.target.closest('[data-add-child-group]');
    if (addChildGroup) {
      const creator = section.querySelector(`[data-child-group-creator="${CSS.escape(addChildGroup.dataset.addChildGroup)}"]`);
      if (creator) {
        creator.hidden = false;
        creator.querySelector('input[name="title"]')?.focus();
      }
    }
    const cancelChildGroup = event.target.closest('[data-cancel-child-group]');
    if (cancelChildGroup) {
      const creator = cancelChildGroup.closest('[data-child-group-creator]');
      creator.querySelector('form')?.reset();
      creator.hidden = true;
    }
    const normalizeLegacyGroups = event.target.closest('[data-normalize-legacy-child-groups]');
    if (normalizeLegacyGroups) {
      const master = readAdminCategories()[normalizeLegacyGroups.dataset.normalizeLegacyChildGroups];
      if (master) await saveLegacyChildGroupsAsDrafts(master);
    }
    if (event.target.closest('[data-migrate-legacy-main-collections]')) await saveLegacyMainCollectionsAsDrafts();
    const previewButton = event.target.closest('[data-preview-category-edit]');
    if (previewButton) previewCategoryEdit(previewButton.closest('[data-category-edit]'));
    const searchAllImages = event.target.closest('[data-search-all-category-images]');
    if (searchAllImages) {
      const picker = searchAllImages.closest('[data-category-image-picker]');
      const controls = picker?.querySelector('[data-category-image-search-controls]');
      if (controls) {
        controls.hidden = false;
        if (!imageInventoryLoaded) await loadImageDraftInventory({ renderInbox: false });
        const folder = picker.querySelector('[data-category-image-folder]');
        if (folder) folder.value = '';
        picker.dataset.categoryFolderInitialized = 'true';
        picker.dataset.categoryImageVisibleLimit = '80';
        renderCategoryImagePickerGallery(picker, '', true);
        controls.querySelector('input')?.focus();
      }
    }
    const changeImage = event.target.closest('[data-change-category-image]');
    if (changeImage) {
      const picker = changeImage.closest('[data-category-image-picker]');
      const browser = picker?.querySelector('.admin-category-image-browser');
      const controls = picker?.querySelector('[data-category-image-search-controls]');
      if (browser) browser.open = true;
      if (controls) controls.hidden = false;
      if (!imageInventoryLoaded) await loadImageDraftInventory({ renderInbox: false });
      if (picker) {
        picker.dataset.categoryFolderInitialized = 'false';
        picker.dataset.categoryImageVisibleLimit = '80';
        renderCategoryImagePickerGallery(picker, '', true);
        const sharedForm = picker.closest('[data-shared-collection-background-form]');
        if (sharedForm) previewSharedCollectionBackground(sharedForm);
      }
      controls?.querySelector('input')?.focus();
    }
    const loadMoreImages = event.target.closest('[data-category-image-load-more]');
    if (loadMoreImages) {
      const picker = loadMoreImages.closest('[data-category-image-picker]');
      if (picker) {
        picker.dataset.categoryImageVisibleLimit = String((Number.parseInt(picker.dataset.categoryImageVisibleLimit || '80', 10) || 80) + 80);
        renderCategoryImagePickerGallery(picker, picker.querySelector('[data-category-image-search]')?.value || '', true);
      }
    }
    const removeImage = event.target.closest('[data-remove-category-image]');
    if (removeImage) updateCategoryPickerValue(removeImage.closest('[data-category-image-picker]'), '');
    const visibilityButton = event.target.closest('[data-toggle-category-visibility]');
    if (visibilityButton) await saveCategoryVisibility(actionCategoryKey, 'visible', visibilityButton.dataset.toggleCategoryVisibility === 'show');
    const homepageButton = event.target.closest('[data-toggle-category-homepage]');
    if (homepageButton) await saveCategoryVisibility(actionCategoryKey, 'homepageVisible', homepageButton.dataset.toggleCategoryHomepage === 'show');
    const moveHomepage = event.target.closest('[data-move-category-homepage]');
    if (moveHomepage) await moveCategoryHomepageOrder(actionCategoryKey, Number(moveHomepage.dataset.moveCategoryHomepage));
    const imageChoice = event.target.closest('[data-category-image-choice]');
    if (imageChoice) {
      const picker = imageChoice.closest('[data-category-image-picker]');
      updateCategoryPickerValue(picker, imageChoice.dataset.categoryImageChoice);
      const browser = picker?.querySelector('.admin-category-image-browser');
      const controls = picker?.querySelector('[data-category-image-search-controls]');
      const search = picker?.querySelector('[data-category-image-search]');
      const gallery = picker?.querySelector('[data-category-image-gallery]');
      if (browser) browser.open = false;
      if (controls) controls.hidden = true;
      if (search) search.value = '';
      if (gallery) gallery.innerHTML = '<p class="admin-note">Image selected. Choose Change Image to browse again.</p>';
      if (picker) picker.dataset.categoryFolderInitialized = 'false';
    }
    const sharedBackground = event.target.closest('[data-use-shared-category-background]');
    if (sharedBackground) updateCategoryPickerValue(sharedBackground.closest('[data-category-image-picker]'), '');
    const useSharedCollectionBackground = event.target.closest('[data-use-shared-collection-background]');
    if (useSharedCollectionBackground) {
      const form = useSharedCollectionBackground.closest('[data-category-edit]');
      const configuration = sharedCollectionBackgroundConfiguration();
      updateCategoryPickerValue(form.querySelector('[data-category-image-picker][data-image-kind="background"]'), configuration.backgroundImage);
      ['backgroundPositionX', 'backgroundPositionY', 'backgroundSizePercent', 'backgroundWidthPercent', 'backgroundHeightPercent']
        .forEach((name) => setCategoryDisplayControlValue(form, name, configuration[name]));
      syncCategoryBackgroundPosition(form);
      markCategoryEditorDirty(form);
      previewCategoryEdit(form);
    }
    const displayAdjustment = event.target.closest('[data-adjust-category-display]');
    if (displayAdjustment) {
      const form = displayAdjustment.closest('[data-category-edit], [data-shared-collection-background-form]');
      if (form) applyCategoryDisplayAdjustment(form, displayAdjustment.dataset.adjustCategoryDisplay, displayAdjustment.dataset.categoryDisplayAdjustment);
    }
    const sectionLayoutAdjustment = event.target.closest('[data-adjust-featured-section-layout]');
    if (sectionLayoutAdjustment) {
      const form = sectionLayoutAdjustment.closest('[data-shared-collection-background-form]');
      const field = sectionLayoutAdjustment.dataset.adjustFeaturedSectionLayout;
      const current = Number(form?.elements.namedItem(field)?.value || 0);
      setSectionLayoutControlValue(form, field, current + Number(sectionLayoutAdjustment.dataset.featuredSectionLayoutAdjustment || 0));
      markCategoryEditorDirty(form);
      previewSharedCollectionBackground(form);
    }
    const matchFanShowcase = event.target.closest('[data-match-fan-showcase-layout]');
    if (matchFanShowcase) {
      const form = matchFanShowcase.closest('[data-shared-collection-background-form]');
      setSectionLayoutControlValue(form, 'sectionMaxWidthPx', 1400);
      markCategoryEditorDirty(form);
      previewSharedCollectionBackground(form);
    }
    const resetFeaturedLayout = event.target.closest('[data-reset-featured-section-layout]');
    if (resetFeaturedLayout) {
      const form = resetFeaturedLayout.closest('[data-shared-collection-background-form]');
      Object.entries(featuredCategoriesSectionLayoutDefaults())
        .forEach(([name, value]) => setSectionLayoutControlValue(form, name, value));
      markCategoryEditorDirty(form);
      previewSharedCollectionBackground(form);
    }
    const sharedTextPreset = event.target.closest('[data-shared-text-preset]');
    if (sharedTextPreset) {
      const form = sharedTextPreset.closest('[data-shared-collection-background-form]');
      const defaults = featuredCategoriesSectionLayoutDefaults();
      const values = sharedTextPreset.dataset.sharedTextPreset === 'compact'
        ? { textBoxHeightPx: 74, textGapPx: 3, textPaddingPx: 7, titleFontSizePx: 18, descriptionFontSizePx: 12, titleLineHeightPercent: 110, descriptionLineHeightPercent: 125 }
        : sharedTextPreset.dataset.sharedTextPreset === 'bold'
          ? { titleFontWeight: 900, titleFontSizePx: 21 }
          : Object.fromEntries(['textBoxHeightPx', 'textGapPx', 'textPaddingPx', 'titleFontSizePx', 'titleFontWeight', 'descriptionFontSizePx', 'descriptionFontWeight', 'titleLineHeightPercent', 'descriptionLineHeightPercent'].map((name) => [name, defaults[name]]));
      Object.entries(values).forEach(([name, value]) => setSectionLayoutControlValue(form, name, value));
      if (sharedTextPreset.dataset.sharedTextPreset === 'reset') {
        ['titleFontFamily', 'descriptionFontFamily', 'textAlign'].forEach((name) => { form.elements.namedItem(name).value = defaults[name]; });
      }
      markCategoryEditorDirty(form);
      previewSharedCollectionBackground(form);
    }
    const centerSharedBackground = event.target.closest('[data-center-shared-collection-background]');
    if (centerSharedBackground) {
      const form = centerSharedBackground.closest('[data-shared-collection-background-form]');
      setCategoryDisplayControlValue(form, 'backgroundPositionX', 50);
      setCategoryDisplayControlValue(form, 'backgroundPositionY', 50);
      markCategoryEditorDirty(form);
      previewSharedCollectionBackground(form);
    }
    const resetSharedBackground = event.target.closest('[data-reset-shared-collection-background]');
    if (resetSharedBackground) {
      const form = resetSharedBackground.closest('[data-shared-collection-background-form]');
      const defaults = sharedCollectionBackgroundDefaults();
      updateCategoryPickerValue(form.querySelector('[data-category-image-picker]'), defaults.backgroundImage);
      ['backgroundPositionX', 'backgroundPositionY', 'backgroundSizePercent', 'backgroundWidthPercent', 'backgroundHeightPercent']
        .forEach((name) => setCategoryDisplayControlValue(form, name, defaults[name]));
      markCategoryEditorDirty(form);
      previewSharedCollectionBackground(form);
    }
    const resetAllSharedBackgrounds = event.target.closest('[data-reset-all-shared-collection-backgrounds]');
    if (resetAllSharedBackgrounds) {
      const form = resetAllSharedBackgrounds.closest('[data-shared-collection-background-form]');
      const count = mainCollectionsForBackgroundBatch().length;
      if (window.confirm(`Reset the background image and background layout for ${count} Main Collection${count === 1 ? '' : 's'} to the shared default?\n\nStandee and text settings will remain unchanged. This saves privately and does not publish.`)) {
        const defaults = sharedCollectionBackgroundDefaults();
        updateCategoryPickerValue(form.querySelector('[data-category-image-picker]'), defaults.backgroundImage);
        ['backgroundPositionX', 'backgroundPositionY', 'backgroundSizePercent', 'backgroundWidthPercent', 'backgroundHeightPercent']
          .forEach((name) => setCategoryDisplayControlValue(form, name, defaults[name]));
        markCategoryEditorDirty(form);
        previewSharedCollectionBackground(form);
        await saveSharedCollectionBackgroundChanges({ forceBackground: true });
      }
    }
    const resetCardLayout = event.target.closest('[data-reset-category-card-layout]');
    if (resetCardLayout) {
      const form = resetCardLayout.closest('[data-category-edit]');
      if (form) resetCategoryCardLayout(form);
    }
    const resetBackground = event.target.closest('[data-reset-category-background]');
    if (resetBackground) {
      const form = resetBackground.closest('[data-category-edit]');
      setCategoryDisplayControlValue(form, 'backgroundPositionX', 50);
      setCategoryDisplayControlValue(form, 'backgroundPositionY', 100);
      setCategoryDisplayControlValue(form, 'backgroundSizePercent', CATEGORY_BACKGROUND_SIZE_DEFAULT);
      setCategoryDisplayControlValue(form, 'backgroundWidthPercent', CATEGORY_BACKGROUND_SIZE_DEFAULT);
      setCategoryDisplayControlValue(form, 'backgroundHeightPercent', CATEGORY_BACKGROUND_SIZE_DEFAULT);
      syncCategoryBackgroundPosition(form);
      syncCategoryDisplayOutputs(form);
      markCategoryEditorDirty(form);
      previewCategoryEdit(form);
    }
    const centerBackground = event.target.closest('[data-center-category-background]');
    if (centerBackground) {
      const form = centerBackground.closest('[data-category-edit]');
      setCategoryDisplayControlValue(form, 'backgroundPositionX', 50);
      setCategoryDisplayControlValue(form, 'backgroundPositionY', 50);
      syncCategoryBackgroundPosition(form);
      syncCategoryDisplayOutputs(form);
      markCategoryEditorDirty(form);
      previewCategoryEdit(form);
    }
    const centerImage = event.target.closest('[data-center-category-image]');
    if (centerImage) {
      const form = centerImage.closest('[data-category-edit]');
      setCategoryStandeeCentered(form);
    }
    const resetAppearance = event.target.closest('[data-reset-category-appearance]');
    if (resetAppearance) {
      const form = resetAppearance.closest('[data-category-edit]');
      setCategoryStandeeCentered(form, { resetSize: true });
    }
    const applyBackgroundAll = event.target.closest('[data-apply-category-background-all]');
    if (applyBackgroundAll) await applyCategoryBackgroundToAll(applyBackgroundAll.closest('[data-category-edit]'));
    const applyChildGroupBackgroundAll = event.target.closest('[data-apply-child-group-background-all]');
    if (applyChildGroupBackgroundAll) await applyChildGroupBackgroundToAll(applyChildGroupBackgroundAll.closest('[data-category-edit]'));
    const resetText = event.target.closest('[data-reset-category-text]');
    if (resetText) {
      const form = resetText.closest('[data-category-edit]');
      ['titleLeftPercent', 'titleVerticalPercent', 'descriptionLeftPercent', 'descriptionVerticalPercent'].forEach((name) => { form.elements.namedItem(name).value = '0'; });
      ['titleSizePercent', 'descriptionSizePercent'].forEach((name) => { form.elements.namedItem(name).value = String(CATEGORY_TEXT_SIZE_DEFAULT); });
      form.elements.namedItem('titleAlign').value = 'center';
      form.elements.namedItem('descriptionAlign').value = 'center';
      syncCategoryDisplayOutputs(form);
      markCategoryEditorDirty(form);
      previewCategoryEdit(form);
    }
    const publishButton = event.target.closest('[data-publish-category-key]');
    if (publishButton) {
      const form = publishButton.closest('[data-category-edit]');
      const key = publishButton.dataset.publishCategoryKey || form?.dataset.categoryEdit || '';
      await publishCategoryByKey(key, form);
    }
    const deleteButton = event.target.closest('[data-delete-category]');
    if (deleteButton) await deleteAdminCategories([deleteButton.dataset.deleteCategory]);
    const removeButton = event.target.closest('[data-remove-product-category]');
    if (removeButton) await saveCategoryProductAssignments(removeButton.closest('[data-category-product]'), true);
    const publishProductButton = event.target.closest('[data-publish-category-product]');
    if (publishProductButton) {
      const productForm = publishProductButton.closest('[data-category-product]');
      const slug = productForm?.dataset.categoryProduct;
      if (slug) await publishSavedProductBySlug(slug, effectiveAdminProduct(slug)?.title || slug, null);
    }
    const openProduct = event.target.closest('[data-open-category-product]');
    if (openProduct) window.setTimeout(() => document.getElementById(`product-${CSS.escape(openProduct.dataset.openCategoryProduct)}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
    const publishDeletion = event.target.closest('[data-publish-category-deletion]');
    if (publishDeletion) {
      const key = publishDeletion.dataset.publishCategoryDeletion;
      await saveLiveChangeIds([`category-delete:${key}`], `Delete ${key}`);
    }
    const recreate = event.target.closest('[data-recreate-category]');
    if (recreate) await recreateDeletedCategory(recreate.dataset.recreateCategory);
    const openExisting = event.target.closest('[data-open-existing-category]');
    if (openExisting) {
      const search = document.getElementById('adminCategorySearch');
      if (search) search.value = openExisting.dataset.openExistingCategory;
      renderCategoryManager();
      document.querySelector(`[data-category-card="${CSS.escape(openExisting.dataset.openExistingCategory)}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (event.target.closest('[data-cancel-new-category]')) {
      document.getElementById('createCategoryForm')?.reset();
      const notice = document.getElementById('adminCategoryDuplicateNotice');
      if (notice) notice.hidden = true;
    }
  });
}

function collectionGridCardDesignDefaults() {
  return {
    backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg',
    backgroundPositionX: 50,
    backgroundPositionY: 50,
    backgroundSizePercent: 100,
    imageSizePercent: 100,
    imagePositionX: 50,
    imagePositionY: 50
  };
}

function collectionGridCardNumber(value, fallback, minimum, maximum) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.min(maximum, Math.max(minimum, parsed)) : fallback;
}

function normalizedCollectionGridCardDesign(value = {}) {
  const defaults = collectionGridCardDesignDefaults();
  const requested = Object.prototype.hasOwnProperty.call(value, 'backgroundImage')
    ? String(value.backgroundImage ?? '').trim()
    : defaults.backgroundImage;
  const backgroundImage = !requested || validatePublishImagePath(requested) ? requested : defaults.backgroundImage;
  return {
    backgroundImage,
    backgroundPositionX: collectionGridCardNumber(value.backgroundPositionX, defaults.backgroundPositionX, 0, 100),
    backgroundPositionY: collectionGridCardNumber(value.backgroundPositionY, defaults.backgroundPositionY, 0, 100),
    backgroundSizePercent: collectionGridCardNumber(value.backgroundSizePercent, defaults.backgroundSizePercent, 50, 300),
    imageSizePercent: collectionGridCardNumber(value.imageSizePercent, defaults.imageSizePercent, 30, 140),
    imagePositionX: collectionGridCardNumber(value.imagePositionX, defaults.imagePositionX, 0, 100),
    imagePositionY: collectionGridCardNumber(value.imagePositionY, defaults.imagePositionY, 0, 100)
  };
}

function collectionGridCardSettingsRecord(settings = adminLiveSettings?.globalDisplaySettings) {
  const source = settings?.collectionGridCards;
  return source && typeof source === 'object' && !Array.isArray(source) ? source : {};
}

function collectionGridCardOverrideKeys(settings = adminLiveSettings?.globalDisplaySettings) {
  const record = collectionGridCardSettingsRecord(settings);
  return Object.keys(record).filter((key) => key !== 'default' && record[key] && typeof record[key] === 'object' && !Array.isArray(record[key]));
}

function collectionGridCardsUniversalRecord(design) {
  return { default: normalizedCollectionGridCardDesign(design) };
}

function collectionGridCardTitle(key) {
  const category = readAdminCategories()[key];
  if (category?.title) return category.title;
  const catalog = (window.MVPLUX_PRODUCT_CATEGORIES || []).find((item) => item.key === key);
  return catalog?.label || catalog?.title || key;
}

function collectionGridCardScopeChoices() {
  const deleted = new Set(readDeletedCategories());
  const live = Object.values(readAdminCategories()).filter((category) => category?.key && !category.parentKey && category.visible !== false && !deleted.has(category.key));
  const source = live.length
    ? live.map((category) => ({ key: category.key, title: category.title || category.key }))
    : (window.MVPLUX_PRODUCT_CATEGORIES || []).filter((category) => category?.key && !category.parentKey).map((category) => ({ key: category.key, title: category.label || category.title || category.key }));
  return source.sort((left, right) => String(left.title).localeCompare(String(right.title)));
}

function collectionGridCardDesignForScope(scope, settings = adminLiveSettings?.globalDisplaySettings) {
  const record = collectionGridCardSettingsRecord(settings);
  const universal = record.default && typeof record.default === 'object' ? record.default : {};
  if (scope === 'default') return normalizedCollectionGridCardDesign(Object.keys(universal).length ? universal : {});
  return normalizedCollectionGridCardDesign({ ...universal, ...(record[scope] || {}) });
}

function collectionGridCardDesignFromForm(form) {
  const data = new FormData(form);
  return normalizedCollectionGridCardDesign({
    backgroundImage: data.get('backgroundImage'),
    backgroundPositionX: data.get('backgroundPositionX'),
    backgroundPositionY: data.get('backgroundPositionY'),
    backgroundSizePercent: data.get('backgroundSizePercent'),
    imageSizePercent: data.get('imageSizePercent'),
    imagePositionX: data.get('imagePositionX'),
    imagePositionY: data.get('imagePositionY')
  });
}

function collectionGridCardBackgroundOptions(selected = '') {
  return productVisualOptionsMarkup('background', selected).replace(
    '<option value="">Use Default / Clean Showroom Background</option>',
    '<option value="">No Background</option>'
  );
}

function collectionGridCardBackgroundZoom(sizePercent) {
  return Number(sizePercent) / 100;
}

function collectionGridCardBackgroundShift(positionPercent, zoom) {
  const centered = (50 - Number(positionPercent)) / 50;
  const reach = Math.abs(zoom - 1) / 2 + 0.2;
  const percent = Math.round(centered * reach * 1000) / 10;
  return `${percent}%`;
}

function collectionGridCardBackgroundTransform(design) {
  const zoom = collectionGridCardBackgroundZoom(design.backgroundSizePercent);
  const x = collectionGridCardBackgroundShift(design.backgroundPositionX, zoom);
  const y = collectionGridCardBackgroundShift(design.backgroundPositionY, zoom);
  if (zoom === 1 && x === '0%' && y === '0%') return 'none';
  if (zoom === 1) return `translate(${x}, ${y})`;
  return `translate(${x}, ${y}) scale(${zoom})`;
}

function collectionGridCardPreviewProperties(design) {
  const image = String(design.backgroundImage || '').replace(/["'()\\]/g, '');
  const background = image ? `url('${image}')` : 'none';
  const transform = collectionGridCardBackgroundTransform(design);
  const layered = transform !== 'none';
  return `--grid-card-bg:${layered ? 'none' : background};--grid-card-bg-layer:${layered ? background : 'none'};--grid-card-bg-transform:${transform};--grid-card-img-size:${design.imageSizePercent}%;--grid-card-img-x:${design.imagePositionX}%;--grid-card-img-y:${design.imagePositionY}%`;
}

function collectionGridCardSample(scope) {
  return effectiveAdminProducts().find((product) => (
    product.visible !== false
    && product.cutoutImage
    && validatePublishImagePath(product.cutoutImage)
    && (scope === 'default' || (product.categories || []).includes(scope))
  )) || null;
}

function collectionGridCardOverrideSummary(settings = adminLiveSettings?.globalDisplaySettings) {
  const keys = collectionGridCardOverrideKeys(settings);
  if (!keys.length) return 'Every collection follows the universal design. None have their own override.';
  return `Collections with their own grid card design: ${keys.map((key) => collectionGridCardTitle(key)).join(', ')}.`;
}

function refreshCollectionGridCardControls(form) {
  ['backgroundPositionX', 'backgroundPositionY', 'backgroundSizePercent', 'imageSizePercent', 'imagePositionX', 'imagePositionY'].forEach((name) => {
    const input = form.elements.namedItem(name);
    const output = form.querySelector(`[data-category-display-output="${CSS.escape(name)}"]`);
    const number = form.querySelector(`[data-category-display-number="${CSS.escape(name)}"]`);
    if (input && number) number.value = input.value;
    if (input && output) output.textContent = `${input.value}%`;
  });
}

function previewCollectionGridCardDesign(form) {
  const preview = form?.querySelector('[data-collection-grid-card-preview]');
  if (!preview) return;
  const design = collectionGridCardDesignFromForm(form);
  const scope = String(form.elements.namedItem('scope')?.value || 'default');
  const sample = collectionGridCardSample(scope);
  const image = sample?.cutoutImage || 'images/Sport Legends/Basketball/Kobe/KB1nobackground.png';
  const title = sample?.title || 'Sample Standee';
  preview.innerHTML = `<article class="category-card" style="${collectionGridCardPreviewProperties(design)}">
    <span class="category-card-media"><img src="${escapeAdminHtml(image)}" alt="${escapeAdminHtml(title)} standee"></span>
    <h3>${escapeAdminHtml(title)}</h3>
  </article><p class="admin-note">Live preview of a collection grid card. Homepage Collection Cards and Product Showrooms stay separate.</p>`;
}

function markCollectionGridCardDirty(form) {
  form.dataset.editorDirty = 'true';
  const status = form.querySelector('[data-collection-grid-card-status]');
  if (status) status.textContent = 'UNSAVED CHANGES';
}

async function saveCollectionGridCardDesign(form, { live = false, universalOnly = false } = {}) {
  const scope = String(form.elements.namedItem('scope')?.value || 'default');
  const allowed = scope === 'default' || collectionGridCardScopeChoices().some((category) => category.key === scope);
  const status = form.querySelector('[data-collection-grid-card-status]');
  if (!allowed) {
    if (status) status.textContent = 'SAVE FAILED — WEBSITE NOT CHANGED. Choose All Collections — Universal or one Main Collection.';
    return false;
  }
  if (status) status.textContent = live ? 'SAVING LIVE…' : 'SAVING DRAFT…';
  let latest;
  try {
    latest = await fetchAuthoritativeAdminGlobal(['globalDisplaySettings']);
    updateAdminLiveSettings(latest.edits);
    adminLiveRevision = latest.revision;
    adminPotentiallyStale = false;
  } catch (error) {
    adminLastSaveError = error?.message || String(error);
    if (status) status.textContent = `SAVE FAILED — WEBSITE NOT CHANGED. ${adminLastSaveError}`;
    return false;
  }
  const latestGlobalDisplay = latest.edits?.globalDisplaySettings || {};
  const baseCollectionGridCards = structuredClone(latestGlobalDisplay.collectionGridCards || {});
  if (universalOnly && !collectionGridCardOverrideKeys({ collectionGridCards: baseCollectionGridCards }).length) {
    if (status) status.textContent = 'Every collection already uses the universal design.';
    return true;
  }
  const design = universalOnly && scope !== 'default'
    ? normalizedCollectionGridCardDesign(baseCollectionGridCards.default || {})
    : collectionGridCardDesignFromForm(form);
  const operation = universalOnly
    ? {
      type: 'value', collectionKey: 'globalDisplaySettings', entryKey: 'collectionGridCards',
      baseValue: baseCollectionGridCards, value: collectionGridCardsUniversalRecord(design)
    }
    : {
      type: 'record', collectionKey: 'globalDisplaySettings', entryKey: 'collectionGridCards',
      baseRecord: baseCollectionGridCards,
      patch: scope === 'default' ? { default: design } : { [scope]: design }
    };
  const result = await saveAdminCollectionOperations([operation]);
  if (!result.ok) {
    if (status) status.textContent = `SAVE FAILED — WEBSITE NOT CHANGED. ${adminLastSaveError || 'The collection grid card design could not be saved.'}`;
    return false;
  }
  form.dataset.editorDirty = 'false';
  if (!live) {
    if (status) status.textContent = universalOnly
      ? 'DRAFT SAVED — PRIVATE. Collection overrides were removed. Choose Save Live to publish the universal design.'
      : 'DRAFT SAVED — PRIVATE';
    const message = status?.textContent || '';
    if (universalOnly) {
      renderCollectionGridCardDesignController();
      const refreshed = document.querySelector('[data-collection-grid-card-status]');
      if (refreshed) refreshed.textContent = message;
    } else {
      const summary = form.querySelector('[data-collection-grid-card-overrides]');
      if (summary) summary.textContent = collectionGridCardOverrideSummary();
    }
    return true;
  }
  const published = await saveLiveChangeIds(['collectionGridCards:all'], 'Collection Grid Card Design', status, { workingStateCurrent: true });
  if (!published) return false;
  const message = status?.textContent || '';
  renderCollectionGridCardDesignController();
  const refreshed = document.querySelector('[data-collection-grid-card-status]');
  if (refreshed && message) refreshed.textContent = message;
  return true;
}

async function makeAllCollectionsUseUniversalGridCardDesign(form) {
  const keys = collectionGridCardOverrideKeys();
  const status = form.querySelector('[data-collection-grid-card-status]');
  if (!keys.length) {
    if (status) status.textContent = 'Every collection already uses the universal design.';
    return false;
  }
  const names = keys.map((key) => collectionGridCardTitle(key)).join(', ');
  if (!window.confirm(`Make every collection use the universal grid card design? This removes only these grid card overrides: ${names}. Product photos, titles, prices, showrooms, and homepage cards stay as they are. The change is saved as a private draft until you choose Save Live.`)) return false;
  return saveCollectionGridCardDesign(form, { universalOnly: true });
}

function renderCollectionGridCardDesignController() {
  const mount = document.getElementById('collectionGridCardDesignController');
  if (!mount) return;
  const previousScope = mount.querySelector('[data-collection-grid-card-form] [name="scope"]')?.value || 'default';
  const choices = collectionGridCardScopeChoices();
  const scope = choices.some((category) => category.key === previousScope) ? previousScope : 'default';
  const design = collectionGridCardDesignForScope(scope);
  mount.innerHTML = `<form data-collection-grid-card-form>
    <div><h3>Collection Grid Card Design</h3><p class="admin-note">Choose <strong>All Collections — Universal</strong> for one grid-card look on every collection. A Main Collection uses that universal design automatically unless it has its own saved override. Homepage Collection Cards and Product Showrooms stay separate. 100% background zoom keeps the current cover fit.</p></div>
    <div class="admin-collection-grid-card-workspace">
      <aside data-collection-grid-card-preview></aside>
      <div class="admin-collection-grid-card-controls">
        <label>Apply design to<select name="scope"><option value="default" ${scope === 'default' ? 'selected' : ''}>All Collections — Universal</option>${choices.map((category) => `<option value="${escapeAdminHtml(category.key)}" ${category.key === scope ? 'selected' : ''}>${escapeAdminHtml(category.title)}</option>`).join('')}</select></label>
        <label>Card Background<select name="backgroundImage" data-collection-grid-card-background-picker data-repository-file-kind="background">${collectionGridCardBackgroundOptions(design.backgroundImage)}</select></label>
        <div class="admin-panel-actions"><button type="button" data-clear-collection-grid-card-background>No Background</button></div>
        ${categoryDisplayRangeMarkup('backgroundPositionX', 'Background Left / Right', design.backgroundPositionX, 0, 100, '%')}
        ${categoryDisplayRangeMarkup('backgroundPositionY', 'Background Up / Down', design.backgroundPositionY, 0, 100, '%')}
        ${categoryDisplayRangeMarkup('backgroundSizePercent', 'Background Zoom', design.backgroundSizePercent, 50, 300, '%')}
        ${categoryDisplayRangeMarkup('imageSizePercent', 'Standee / Image Size', design.imageSizePercent, 30, 140, '%')}
        ${categoryDisplayRangeMarkup('imagePositionX', 'Standee Left / Right', design.imagePositionX, 0, 100, '%')}
        ${categoryDisplayRangeMarkup('imagePositionY', 'Standee Up / Down', design.imagePositionY, 0, 100, '%')}
        <div class="admin-panel-actions"><button type="button" data-center-collection-grid-card-background>Center Background</button><button type="button" data-center-collection-grid-card-standee>Center Standee</button><button type="button" data-reset-collection-grid-card>Reset Design</button></div>
        <div class="admin-panel-actions"><button type="submit">Save Draft</button><button class="admin-button admin-button-primary" type="button" data-save-live-collection-grid-card>Save Live</button></div>
        <button class="admin-button admin-button-primary" type="button" data-use-universal-collection-grid-card>Make All Collections Use the Universal Design</button>
        <p class="admin-note" data-collection-grid-card-overrides>${escapeAdminHtml(collectionGridCardOverrideSummary())}</p>
        <p class="admin-status" data-collection-grid-card-status>Changes stay private until you choose Save Live. Collections without an override follow the universal design automatically.</p>
      </div>
    </div>
  </form>`;
  const form = mount.querySelector('[data-collection-grid-card-form]');
  attachRepositoryFilePickers(form);
  previewCollectionGridCardDesign(form);
  refreshCollectionGridCardControls(form);
  form.addEventListener('input', (event) => {
    syncCategoryDisplayControl(form, event.target);
    refreshCollectionGridCardControls(form);
    previewCollectionGridCardDesign(form);
    markCollectionGridCardDirty(form);
  });
  form.addEventListener('change', (event) => {
    if (event.target.name !== 'scope') markCollectionGridCardDirty(form);
    previewCollectionGridCardDesign(form);
  });
  form.elements.namedItem('scope')?.addEventListener('change', () => renderCollectionGridCardDesignController());
  form.addEventListener('submit', async (event) => { event.preventDefault(); await saveCollectionGridCardDesign(form); });
  form.querySelector('[data-save-live-collection-grid-card]')?.addEventListener('click', () => saveCollectionGridCardDesign(form, { live: true }));
  form.querySelector('[data-use-universal-collection-grid-card]')?.addEventListener('click', () => makeAllCollectionsUseUniversalGridCardDesign(form));
  form.querySelector('[data-clear-collection-grid-card-background]')?.addEventListener('click', () => {
    const background = form.elements.namedItem('backgroundImage');
    if (background) background.value = '';
    refreshRepositoryFilePicker(background);
    previewCollectionGridCardDesign(form);
    markCollectionGridCardDirty(form);
  });
  form.querySelector('[data-center-collection-grid-card-background]')?.addEventListener('click', () => {
    setCategoryDisplayControlValue(form, 'backgroundPositionX', 50);
    setCategoryDisplayControlValue(form, 'backgroundPositionY', 50);
    refreshCollectionGridCardControls(form);
    previewCollectionGridCardDesign(form);
    markCollectionGridCardDirty(form);
  });
  form.querySelector('[data-center-collection-grid-card-standee]')?.addEventListener('click', () => {
    setCategoryDisplayControlValue(form, 'imagePositionX', 50);
    setCategoryDisplayControlValue(form, 'imagePositionY', 50);
    refreshCollectionGridCardControls(form);
    previewCollectionGridCardDesign(form);
    markCollectionGridCardDirty(form);
  });
  form.querySelector('[data-reset-collection-grid-card]')?.addEventListener('click', () => {
    const defaults = collectionGridCardDesignDefaults();
    Object.entries(defaults).filter(([, value]) => typeof value === 'number').forEach(([name, value]) => setCategoryDisplayControlValue(form, name, value));
    const background = form.elements.namedItem('backgroundImage');
    if (background) background.value = defaults.backgroundImage;
    refreshRepositoryFilePicker(background);
    refreshCollectionGridCardControls(form);
    previewCollectionGridCardDesign(form);
    markCollectionGridCardDirty(form);
  });
}

function productShowroomDesignDefaults() {
  return {
    backgroundImage: IMAGE_IMPORT_DEFAULT_BACKGROUND,
    backgroundPositionX: 50,
    backgroundPositionY: 50,
    backgroundSizePercent: 100,
    backgroundWidthPercent: 100,
    backgroundHeightPercent: 100,
    stageHeightPx: 560,
    stageWidthPx: 420,
    standeeSizePercent: 88,
    standeeLeftPercent: 50,
    standeeVerticalPercent: 5
  };
}

function normalizedProductShowroomDesign(value = {}) {
  const defaults = productShowroomDesignDefaults();
  return {
    backgroundImage: String(value.backgroundImage || defaults.backgroundImage),
    backgroundPositionX: safeCategoryDisplayNumber(value.backgroundPositionX, defaults.backgroundPositionX, 0, 100),
    backgroundPositionY: safeCategoryDisplayNumber(value.backgroundPositionY, defaults.backgroundPositionY, 0, 100),
    backgroundSizePercent: safeCategoryDisplayNumber(value.backgroundSizePercent, defaults.backgroundSizePercent, 50, 300),
    backgroundWidthPercent: safeCategoryDisplayNumber(value.backgroundWidthPercent, defaults.backgroundWidthPercent, 50, 300),
    backgroundHeightPercent: safeCategoryDisplayNumber(value.backgroundHeightPercent, defaults.backgroundHeightPercent, 50, 300),
    stageHeightPx: safeCategoryDisplayNumber(value.stageHeightPx, defaults.stageHeightPx, 320, 820),
    stageWidthPx: safeCategoryDisplayNumber(value.stageWidthPx, defaults.stageWidthPx, 280, 620),
    standeeSizePercent: safeCategoryDisplayNumber(value.standeeSizePercent, defaults.standeeSizePercent, 30, 140),
    standeeLeftPercent: safeCategoryDisplayNumber(value.standeeLeftPercent, defaults.standeeLeftPercent, 0, 100),
    standeeVerticalPercent: safeCategoryDisplayNumber(value.standeeVerticalPercent, defaults.standeeVerticalPercent, -20, 60)
  };
}

function productShowroomDesignState(settings = adminLiveSettings?.globalDisplaySettings) {
  const source = settings?.productShowrooms && typeof settings.productShowrooms === 'object' ? settings.productShowrooms : {};
  return {
    default: normalizedProductShowroomDesign(source.default),
    collections: source.collections && typeof source.collections === 'object' ? structuredClone(source.collections) : {}
  };
}

function productShowroomDesignForScope(scope, settings = adminLiveSettings?.globalDisplaySettings) {
  const state = productShowroomDesignState(settings);
  return normalizedProductShowroomDesign(scope === 'default' ? state.default : { ...state.default, ...(state.collections[scope] || {}) });
}

function productShowroomDesignFromForm(form) {
  const data = new FormData(form);
  return normalizedProductShowroomDesign({
    backgroundImage: data.get('backgroundImage'),
    backgroundPositionX: data.get('backgroundPositionX'),
    backgroundPositionY: data.get('backgroundPositionY'),
    backgroundSizePercent: data.get('backgroundSizePercent'),
    backgroundWidthPercent: data.get('backgroundWidthPercent'),
    backgroundHeightPercent: data.get('backgroundHeightPercent'),
    stageHeightPx: data.get('stageHeightPx'),
    stageWidthPx: data.get('stageWidthPx'),
    standeeSizePercent: data.get('standeeSizePercent'),
    standeeLeftPercent: data.get('standeeLeftPercent'),
    standeeVerticalPercent: data.get('standeeVerticalPercent')
  });
}

function previewSharedProductShowroom(form) {
  const preview = form?.querySelector('[data-shared-product-showroom-preview]');
  if (!preview) return;
  const design = productShowroomDesignFromForm(form);
  const scope = String(form.elements.namedItem('scope')?.value || 'default');
  const sample = productsInSharedShowroomScope(scope).find((product) => product.visible !== false && product.cutoutImage);
  const width = design.backgroundWidthPercent * design.backgroundSizePercent / 100;
  const height = design.backgroundHeightPercent * design.backgroundSizePercent / 100;
  preview.innerHTML = `<div class="admin-shared-product-showroom-stage" style="width:min(100%,${design.stageWidthPx}px);margin-inline:auto;min-height:${design.stageHeightPx}px;background-image:url('${escapeAdminHtml(design.backgroundImage)}');background-repeat:no-repeat;background-position:${design.backgroundPositionX}% ${design.backgroundPositionY}%;background-size:${width}% ${height}%;--shared-showroom-stage-width:${design.stageWidthPx}px;--shared-showroom-image-height:${design.standeeSizePercent}%;--shared-showroom-image-left:${design.standeeLeftPercent}%;--shared-showroom-image-bottom:${design.standeeVerticalPercent}%">
    ${sample?.cutoutImage ? `<img src="${escapeAdminHtml(sample.cutoutImage)}" alt="Sample Product / Standee">` : '<span>No sample Product image available</span>'}
  </div><strong>${escapeAdminHtml(sample?.title || 'Product / Standee Preview')}</strong>`;
}

async function saveSharedProductShowroomDesign(form, { live = false } = {}) {
  const scope = String(form.elements.namedItem('scope')?.value || 'default');
  const status = form.querySelector('[data-shared-product-showroom-status]');
  if (status) status.textContent = live ? 'SAVING LIVE…' : 'SAVING DRAFT…';
  let latest;
  try {
    latest = await fetchAuthoritativeAdminGlobal(['globalDisplaySettings']);
    updateAdminLiveSettings(latest.edits);
    adminLiveRevision = latest.revision;
    adminPotentiallyStale = false;
  } catch (error) {
    adminLastSaveError = error?.message || String(error);
    if (status) status.textContent = `SAVE FAILED — WEBSITE NOT CHANGED. ${adminLastSaveError}`;
    return false;
  }
  const latestGlobalDisplay = latest.edits?.globalDisplaySettings || {};
  const baseProductShowrooms = structuredClone(latestGlobalDisplay.productShowrooms || {});
  const design = productShowroomDesignFromForm(form);
  const patch = scope === 'default'
    ? { default: design }
    : {
        collections: {
          ...(baseProductShowrooms.collections || {}),
          [scope]: design
        }
      };
  const result = await saveAdminCollectionOperations([{
    type: 'record', collectionKey: 'globalDisplaySettings', entryKey: 'productShowrooms',
    baseRecord: baseProductShowrooms, patch
  }]);
  if (!result.ok) {
    if (status) status.textContent = `SAVE FAILED — WEBSITE NOT CHANGED. ${adminLastSaveError || 'The Product showroom design could not be saved.'}`;
    return false;
  }
  form.dataset.editorDirty = 'false';
  if (!live) {
    if (status) status.textContent = 'DRAFT SAVED — PRIVATE';
    return true;
  }
  return makeProductsUseSharedShowroomDesign(form);
}

function productsInSharedShowroomScope(scope) {
  return effectiveAdminProducts().filter((product) => (
    product.categoryCard !== true
    && (scope === 'default' || (product.categories || []).includes(scope))
  ));
}

function sharedProductShowroomInheritancePatch(product = {}) {
  const displayOverrides = { ...(product.displayOverrides || {}) };
  ['backgroundSizePercent', 'backgroundWidthPercent', 'backgroundHeightPercent', 'backgroundPosition', 'backgroundPositionX', 'backgroundPositionY', 'standeeSizePercent', 'standeeLeftPercent', 'standeeVerticalPercent']
    .forEach((field) => { delete displayOverrides[field]; });
  return {
    backgroundImage: '',
    stageBackgroundPosition: '',
    cutoutHeight: '',
    cutoutLeft: '',
    cutoutBottom: '',
    displayOverrides,
    draftStatus: 'ready',
    approvalStatus: 'draft',
    updatedAt: new Date().toISOString()
  };
}

function rawSharedShowroomProductRecord(slug) {
  return { ...baseAdminProductForState(slug, adminLiveSettings || {}), ...(readAdminProducts()[slug] || {}) };
}

function productHasSharedShowroomOverride(product = {}) {
  const hasValue = (value) => value !== undefined && value !== null && value !== '';
  if (['backgroundImage', 'stageBackgroundPosition', 'cutoutHeight', 'cutoutLeft', 'cutoutBottom'].some((field) => hasValue(product[field]))) {
    return true;
  }
  const displayOverrides = product.displayOverrides || {};
  return ['backgroundSizePercent', 'backgroundWidthPercent', 'backgroundHeightPercent', 'backgroundPosition', 'backgroundPositionX', 'backgroundPositionY', 'standeeSizePercent', 'standeeLeftPercent', 'standeeVerticalPercent']
    .some((field) => hasValue(displayOverrides[field]));
}

async function makeProductsUseSharedShowroomDesign(form) {
  const scope = String(form.elements.namedItem('scope')?.value || 'default');
  const products = productsInSharedShowroomScope(scope);
  const scopeName = scope === 'default' ? 'all Products' : `${readAdminCategories()[scope]?.title || scope} Products`;
  const status = form.querySelector('[data-shared-product-showroom-status]');
  const overridden = products.filter((product) => productHasSharedShowroomOverride(rawSharedShowroomProductRecord(product.slug)));
  const patches = Object.fromEntries(overridden.map((product) => {
    const raw = rawSharedShowroomProductRecord(product.slug);
    return [product.slug, sharedProductShowroomInheritancePatch(raw)];
  }));
  const bases = Object.fromEntries(overridden.map((product) => [product.slug, rawSharedShowroomProductRecord(product.slug)]));
  const patchedSlugs = Object.keys(patches);
  if (patchedSlugs.length) {
    if (status) status.textContent = `Saving ${patchedSlugs.length} Product showroom relationships privately…`;
    if (!await saveAdminProductFieldPatches(patches, bases)) {
      if (status) status.textContent = `SAVE FAILED — no shared Product relationships were changed. ${adminLastSaveError || 'The Product showroom overrides could not be saved.'}`;
      return false;
    }
  }
  if (status) status.textContent = patchedSlugs.length
    ? `SAVING LIVE… ${patchedSlugs.length} Products will use this shared design.`
    : 'SAVING LIVE…';
  return saveLiveChangeIds(
    ['productShowrooms:all', ...patchedSlugs.map((slug) => `product:${slug}`)],
    `${scopeName} Shared Showroom Design`,
    status,
    { workingStateCurrent: true }
  );
}

function renderSharedProductShowroomController() {
  const mount = document.getElementById('sharedProductShowroomController');
  if (!mount || !['loading', 'loaded'].includes(adminAreaLoadState.get('products')?.status)) return;
  const previousScope = mount.querySelector('[data-shared-product-showroom-form] [name="scope"]')?.value || 'default';
  const design = productShowroomDesignForScope(previousScope);
  const mainCollections = Object.values(readAdminCategories()).filter((category) => !category.parentKey && category.visible !== false)
    .sort((left, right) => String(left.title || left.key).localeCompare(String(right.title || right.key)));
  mount.innerHTML = `<form data-shared-product-showroom-form>
    <div><h3>Shared Product Showroom Design</h3><p class="admin-note">Choose <strong>All Products — Global Default</strong> for one standard showroom, or choose a Main Collection for a different category background and placement. Homepage Collection Card backgrounds remain separate.</p></div>
    <div class="admin-shared-product-showroom-workspace">
      <aside data-shared-product-showroom-preview></aside>
      <div class="admin-shared-product-showroom-controls">
        <label>Apply design to<select name="scope"><option value="default">All Products — Global Default</option>${mainCollections.map((category) => `<option value="${escapeAdminHtml(category.key)}" ${category.key === previousScope ? 'selected' : ''}>${escapeAdminHtml(category.title)} Products</option>`).join('')}</select></label>
        <label>Shared Showroom Background<select name="backgroundImage" data-product-showroom-background-picker data-repository-file-kind="background">${productVisualOptionsMarkup('background', design.backgroundImage)}</select></label>
        ${categoryDisplayRangeMarkup('stageHeightPx', 'Stage Height', design.stageHeightPx, 320, 820, 'px')}
        ${categoryDisplayRangeMarkup('stageWidthPx', 'Stage Width', design.stageWidthPx, 280, 620, 'px')}
        ${categoryDisplayRangeMarkup('backgroundWidthPercent', 'Background Width', design.backgroundWidthPercent, 50, 300, '%')}
        ${categoryDisplayRangeMarkup('backgroundHeightPercent', 'Background Height', design.backgroundHeightPercent, 50, 300, '%')}
        ${categoryDisplayRangeMarkup('backgroundPositionX', 'Background Left / Right', design.backgroundPositionX, 0, 100, '%')}
        ${categoryDisplayRangeMarkup('backgroundPositionY', 'Background Up / Down', design.backgroundPositionY, 0, 100, '%')}
        ${categoryDisplayRangeMarkup('backgroundSizePercent', 'Overall Background Zoom', design.backgroundSizePercent, 50, 300, '%')}
        ${categoryDisplayRangeMarkup('standeeSizePercent', 'Standee Size', design.standeeSizePercent, 30, 140, '%')}
        ${categoryDisplayRangeMarkup('standeeLeftPercent', 'Standee Left / Right', design.standeeLeftPercent, 0, 100, '%')}
        ${categoryDisplayRangeMarkup('standeeVerticalPercent', 'Standee Up / Down', design.standeeVerticalPercent, -20, 60, '%')}
        <div class="admin-panel-actions"><button type="button" data-center-product-showroom>Center Background</button><button type="button" data-reset-product-showroom>Reset Design</button></div>
        <div class="admin-panel-actions"><button type="button" data-center-product-showroom-standee>Center Standee</button></div>
        <div class="admin-panel-actions"><button type="submit">Save Draft</button><button class="admin-button admin-button-primary" type="button" data-save-live-product-showroom>Save Live</button></div>
        <p class="admin-status" data-shared-product-showroom-status>Save Draft stores this shared showroom design privately. Save Live updates the shared showroom design and applies it to all Products in the selected scope, clearing only old showroom background and placement overrides while keeping Product photos, text, prices, original heights, assignments, and Collection Grid Card drags intact. Other saved Product changes remain available through Save All Live Changes.</p>
      </div>
    </div>
  </form>`;
  const form = mount.querySelector('[data-shared-product-showroom-form]');
  attachRepositoryFilePickers(form);
  previewSharedProductShowroom(form);
  form.addEventListener('input', (event) => {
    syncCategoryDisplayControl(form, event.target);
    syncCategoryDisplayOutputs(form);
    previewSharedProductShowroom(form);
    form.dataset.editorDirty = 'true';
    form.querySelector('[data-shared-product-showroom-status]').textContent = 'UNSAVED CHANGES';
  });
  form.addEventListener('change', (event) => {
    if (event.target.name !== 'scope') form.dataset.editorDirty = 'true';
    previewSharedProductShowroom(form);
  });
  form.elements.namedItem('scope')?.addEventListener('change', () => renderSharedProductShowroomController());
  form.addEventListener('submit', async (event) => { event.preventDefault(); await saveSharedProductShowroomDesign(form); });
  form.querySelector('[data-save-live-product-showroom]')?.addEventListener('click', () => saveSharedProductShowroomDesign(form, { live: true }));
  form.querySelector('[data-center-product-showroom]')?.addEventListener('click', () => {
    setCategoryDisplayControlValue(form, 'backgroundPositionX', 50);
    setCategoryDisplayControlValue(form, 'backgroundPositionY', 50);
    previewSharedProductShowroom(form);
    form.dataset.editorDirty = 'true';
    form.querySelector('[data-shared-product-showroom-status]').textContent = 'UNSAVED CHANGES';
  });
  form.querySelector('[data-center-product-showroom-standee]')?.addEventListener('click', () => {
    setCategoryDisplayControlValue(form, 'standeeLeftPercent', 50);
    setCategoryDisplayControlValue(form, 'standeeVerticalPercent', 5);
    previewSharedProductShowroom(form);
    form.dataset.editorDirty = 'true';
    form.querySelector('[data-shared-product-showroom-status]').textContent = 'UNSAVED CHANGES';
  });
  form.querySelector('[data-reset-product-showroom]')?.addEventListener('click', () => {
    const defaults = productShowroomDesignDefaults();
    Object.entries(defaults).filter(([, value]) => typeof value === 'number').forEach(([name, value]) => setCategoryDisplayControlValue(form, name, value));
    form.elements.namedItem('backgroundImage').value = defaults.backgroundImage;
    previewSharedProductShowroom(form);
    form.dataset.editorDirty = 'true';
    form.querySelector('[data-shared-product-showroom-status]').textContent = 'UNSAVED CHANGES';
  });
}

function renderAdminProducts() {
  const approvedContainer = document.getElementById('approvedProducts');
  const publishedContainer = document.getElementById('publishedProducts');
  const categoryContainer = document.getElementById('adminProducts');
  const recoveryContainer = document.getElementById('legacyRecoveryProducts');
  const productContainers = [approvedContainer, publishedContainer, categoryContainer, recoveryContainer].filter(Boolean);
  const saved = readAdminProducts();
  const archived = new Set(readArchivedProducts());
  if (!productContainers.length) return;

  renderSavedProducts();
  renderSharedProductShowroomController();

  const deleted = new Set(readDeletedProducts());
  const availableProducts = allAdminProducts().filter((product) => !archived.has(product.slug) && !deleted.has(product.slug));
  const productMarkup = (products, lifecycleLabel = '') => products.map((product) => {
    const resolveImagePath = window.MVPLUX_RESOLVE_REPOSITORY_IMAGE_PATH || ((path) => String(path || ''));
    const storedProduct = { ...product, ...(saved[product.slug] || {}) };
    const storedValue = {
      ...storedProduct,
      cutoutImage: resolveImagePath(storedProduct.cutoutImage),
      backgroundImage: resolveImagePath(storedProduct.backgroundImage),
      imageChoices: normalizeImageChoices(storedProduct.imageChoices).map((choice) => ({
        ...choice,
        image: resolveImagePath(choice.image),
        ...(choice.stage ? { stage: resolveImagePath(choice.stage) } : {})
      }))
    };
    const cutoutPresentation = adminImageReferencePresentation(storedValue.cutoutImage);
    const backgroundPresentation = adminImageReferencePresentation(storedValue.backgroundImage, { background: true });
    const invalidLegacyImages = [cutoutPresentation, backgroundPresentation].filter((item) => !item.valid);
    const value = {
      ...storedValue,
      cutoutImage: cutoutPresentation.valid ? storedValue.cutoutImage : '',
      backgroundImage: backgroundPresentation.valid ? storedValue.backgroundImage : '',
      imageChoices: normalizeImageChoices(storedValue.imageChoices).filter((choice) => adminStateUtils.validateAdminImageReference(choice.image, { allowBlank: false }).valid)
    };
    const lifecycleState = product.categoryCard ? null : productLifecycleState(product, saved, archived);
    const lifecycle = product.categoryCard ? '' : lifecycleLabel || lifecycleState.label;
    const editorStatus = lifecycleState?.label || '';
    return `
      <form class="admin-product-card" id="product-${product.slug}" data-slug="${product.slug}" data-product-search-value="${escapeAdminHtml(`${value.title || product.title} ${product.slug} ${productCategoryNames(value)}`.toLowerCase())}">
        <div class="admin-product-heading">
          <div><h3>${product.title}</h3>${lifecycle ? `<p class="admin-note" data-product-lifecycle-state="${escapeAdminHtml(lifecycleState?.key || '')}">${escapeAdminHtml(lifecycle)}</p>` : ''}<p class="admin-note" data-product-save-state data-state="${escapeAdminHtml(lifecycleState?.key || 'saved')}">${editorStatus}</p></div>
          <div class="admin-card-actions">
            <button type="button" data-back-to-products>Back to Products</button>
            <button type="button" data-preview-product>Preview</button>
            <button type="submit">Save Draft</button>
            ${product.categoryCard ? '' : '<button class="admin-button admin-button-primary" type="button" data-publish-product>Save Live</button>'}
            <details class="admin-card-more-actions"><summary>More</summary>
            <button type="button" data-archive-product="${product.slug}">Archive</button>
            ${product.categoryCard ? '' : `<button type="button" data-visibility-toggle="${value.visible === false ? 'show' : 'hide'}">${value.visible === false ? 'Show' : 'Hide'}</button>`}
            ${value.custom === true ? `<button type="button" data-return-to-draft="${product.slug}">Return to Draft</button>` : ''}
            ${product.categoryCard ? '' : `<button type="button" data-delete-product="${product.slug}">Delete Product</button>`}
            </details>
          </div>
        </div>
        <div class="admin-product-layout">
          <div class="admin-card-preview-wrap">
            ${productPreviewMarkup(value)}
          </div>
          <div class="admin-control-groups">
            <fieldset>
              <legend>Card Text</legend>
              <label>
                Card title
                <input name="title" type="text" value="${value.title || ''}">
              </label>
              ${product.categoryCard ? '' : `
                <label>
                  Product slug
                  <input name="productSlug" type="text" value="${escapeAdminHtml(value.slug || product.slug)}" readonly>
                </label>
              `}
              <label>
                Card description
                <textarea name="description" rows="3">${value.description || ''}</textarea>
              </label>
              <label>
                Fun fact
                <textarea name="funFact" rows="2">${value.funFact || ''}</textarea>
              </label>
              <label>
                Who or what is this? <span>(AI guidance only)</span>
                <input name="subjectIdentity" type="text" value="${escapeAdminHtml(value.title || '')}" placeholder="Example: Arnold Schwarzenegger as the Terminator">
              </label>
              <div class="admin-ai-actions" aria-label="Optional AI assistance">
                <button type="button" data-ai-suggest="fillAll">Fill Title, Description, Fun Fact &amp; Height with AI</button>
              </div>
              <p class="admin-note admin-ai-status" data-ai-status aria-live="polite"></p>
              <p class="admin-note">AI fills these Product fields for review. It sends text only and never saves or publishes automatically.</p>
            </fieldset>
            ${product.categoryCard ? '' : categoryAssignmentMarkup(value)}
            <fieldset class="admin-product-visual-section admin-product-main-image-section">
              <legend>Product / Standee Image</legend>
              <p class="admin-note">This is the Product's main cutout image. Replacing or removing its Product reference changes only this private Product draft and never deletes the physical image file.</p>
              ${invalidLegacyImages.length ? '<p class="admin-warning-message">Legacy Base64 image. Replace it through Image Inbox; the embedded value is not displayed and cannot be saved again.</p>' : ''}
              <div class="admin-product-current-visual">${cutoutPresentation.preview ? `<img src="${escapeAdminHtml(cutoutPresentation.preview)}" alt="Current Product / Standee Image">` : '<span>No Product Image Selected</span>'}<code>${escapeAdminHtml(value.cutoutImage || 'No Product Image Selected')}</code></div>
              <label>Change / Replace Product Image<select name="cutoutImage" class="admin-product-visual-picker">${productVisualOptionsMarkup('product', value.cutoutImage)}</select></label>
              <div class="admin-panel-actions"><button type="button" data-remove-product-image>Remove Product Image</button><button type="button" data-reset-product-visual="image">Reset Image Placement to Normal</button><a class="admin-button admin-button-secondary" href="#image-inbox">Open Image Box to Add a Repository Image</a></div>
              <p class="admin-note"><strong>Move the Product image:</strong> drag it in the preview or use the buttons below. Scroll over the image or use Smaller/Larger to resize it.</p>
              <div class="admin-form-row admin-placement-row">
                <label>Image size <output data-product-visual-value="cutoutHeight">${value.cutoutHeight || '63'}%</output><input name="cutoutHeight" type="range" min="30" max="100" step="1" value="${value.cutoutHeight || '63'}"></label>
                <label>Image left / right <output data-product-visual-value="cutoutLeft">${value.cutoutLeft || '50'}%</output><input name="cutoutLeft" type="range" min="0" max="100" step="1" value="${value.cutoutLeft || '50'}"></label>
                <label>Image up / down <output data-product-visual-value="cutoutBottom">${value.cutoutBottom || '21'}%</output><input name="cutoutBottom" type="range" min="0" max="60" step="1" value="${value.cutoutBottom || '21'}"></label>
              </div>
              <div class="admin-panel-actions admin-product-image-placement-actions">
                <button type="button" data-product-image-adjust="left">← Left</button>
                <button type="button" data-product-image-adjust="right">Right →</button>
                <button type="button" data-product-image-adjust="up">↑ Up</button>
                <button type="button" data-product-image-adjust="down">↓ Down</button>
                <button type="button" data-product-image-adjust="smaller">Smaller</button>
                <button type="button" data-product-image-adjust="larger">Larger</button>
                <button type="button" data-product-image-adjust="center">Center Image</button>
              </div>
            </fieldset>
            <fieldset class="admin-product-visual-section admin-product-background-section">
              <legend>Product Showroom Background</legend>
              <p class="admin-note"><strong>Remove Background</strong> clears this Product's normalized background reference. <strong>Use Default / Clean Showroom Background</strong> also clears the Product-specific reference so the shared storefront showroom is used. Neither action changes a Homepage Collection Card background.</p>
              <div class="admin-product-current-visual">${backgroundPresentation.preview ? `<img src="${escapeAdminHtml(backgroundPresentation.preview)}" alt="Current Product Showroom Background">` : '<span>Using Default / Clean Showroom Background</span>'}<code>${escapeAdminHtml(value.backgroundImage || 'Default / clean showroom background')}</code></div>
              <label>Change / Replace Background<select name="backgroundImage" class="admin-product-visual-picker">${productVisualOptionsMarkup('background', value.backgroundImage)}</select></label>
              <label>Background position<input name="stageBackgroundPosition" type="text" value="${value.stageBackgroundPosition || ''}" placeholder="center center"></label>
              <div class="admin-panel-actions admin-product-background-actions"><button type="button" data-remove-product-background>Remove Background</button><button type="button" data-use-default-product-background>Use Default / Clean Showroom Background</button><button type="button" data-reset-product-visual="background">Reset Background Position to Normal</button><a class="admin-button admin-button-secondary" href="#image-inbox">Add a Repository Background</a></div>
            </fieldset>
            <fieldset class="admin-product-visual-section admin-product-logo-section">
              <legend>Shared Storefront Logo Overlay</legend>
              <p class="admin-note">This is a separate MVPLUX wordmark placed over the Product background. Turn it off when the selected background already contains the logo. This changes only this Product's overlay setting and never deletes the shared image file.</p>
              <div class="admin-product-current-visual"><img src="images/FrontPageWeb/Herobackgroundparts-logowords.png" alt="Shared storefront logo overlay"><code>Shared storefront asset — physical file is preserved</code></div>
              <label class="admin-visible-toggle"><input name="logoVisible" type="checkbox" ${value.logoVisible !== false ? 'checked' : ''}> Show separate MVPLUX logo overlay</label>
              <div class="admin-form-row admin-placement-row">
                <label>Logo size %<input name="logoWidth" type="range" min="30" max="100" step="1" value="${value.logoWidth || '82'}"></label>
                <label>Logo up / down %<input name="logoTop" type="range" min="-20" max="40" step="1" value="${value.logoTop || '-4'}"></label>
              </div>
              <div class="admin-panel-actions"><button type="button" data-toggle-product-logo>${value.logoVisible !== false ? 'Remove Logo Overlay from Product' : 'Show Logo Overlay on Product'}</button><button type="button" data-reset-product-visual="logo">Reset Logo Overlay to Normal</button></div>
            </fieldset>
            ${product.categoryCard ? '' : productImageChoicesMarkup(value)}
            ${value.custom === true ? `
              <details class="admin-move-product-panel">
                <summary>Move to existing product</summary>
                ${parentProductPickerMarkup('', value.slug, 'moveParentProductSlug', false)}
                <label>
                  Image-choice label
                  <input name="moveImageChoiceLabel" type="text" value="${escapeAdminHtml(value.title || '')}" placeholder="Alternate pose">
                </label>
                <button type="button" data-move-to-existing-product>Move to existing product</button>
                <p class="admin-note">This removes only the standalone Admin product relationship. The physical image file is preserved.</p>
              </details>
            ` : ''}
            <fieldset>
              <legend>Size & Price</legend>
              <div class="admin-form-row">
                <label>
                  Original height
                  <input name="originalHeight" type="text" value="${escapeAdminHtml(formatEditableHeight(value.originalHeight))}" placeholder="Example: 6 ft 6 in">
                </label>
                <label>
                  Original price
                  <output class="admin-original-price">${formatAdminMoney(calculateAdminOriginalPrice(value.originalHeight))}</output>
                </label>
                <label>
                  Price override <span>(optional)</span>
                  <input name="priceOverride" type="number" min="0" step="0.01" value="${escapeAdminHtml(value.priceOverride ?? '')}">
                </label>
              </div>
            </fieldset>
          </div>
        </div>
      </form>
    `;
  }).join('');

  const productSummaryMarkup = (products) => products.map((product) => {
    const resolveImagePath = window.MVPLUX_RESOLVE_REPOSITORY_IMAGE_PATH || ((path) => String(path || ''));
    const storedValue = { ...product, ...(saved[product.slug] || {}) };
    const value = {
      ...storedValue,
      cutoutImage: resolveImagePath(storedValue.cutoutImage),
      backgroundImage: resolveImagePath(storedValue.backgroundImage),
      imageChoices: normalizeImageChoices(storedValue.imageChoices).map((choice) => ({
        ...choice,
        image: resolveImagePath(choice.image),
        ...(choice.stage ? { stage: resolveImagePath(choice.stage) } : {})
      }))
    };
    const lifecycle = productLifecycleState(product, saved, archived).label;
    const editorOpen = openedProductEditors.has(product.slug);
    const imagePresentation = adminImageReferencePresentation(value.cutoutImage);
    return `<article class="admin-product-summary-card${productBulkSelectionMode ? ' admin-product-summary-card-selecting' : ''}" data-product-summary="${escapeAdminHtml(product.slug)}" data-product-search-value="${escapeAdminHtml(`${value.title || product.title} ${product.slug} ${productCategoryNames(value)}`.toLowerCase())}">
      <div class="admin-review-image">${productBulkSelectionMode ? `<label class="admin-product-bulk-choice"><input type="checkbox" data-select-product-delete="${escapeAdminHtml(product.slug)}" ${selectedProductDeletionSlugs.has(product.slug) ? 'checked' : ''}><span>Select</span></label>` : ''}${imagePresentation.preview ? `<img src="${escapeAdminHtml(imagePresentation.preview)}" alt="" loading="lazy">` : `<span>${escapeAdminHtml(imagePresentation.label)}</span>`}</div>
      <div><h3>${escapeAdminHtml(value.title || product.title)}</h3><code>${escapeAdminHtml(product.slug)}</code><p>${escapeAdminHtml(productCategoryNames(value))}</p><strong data-product-lifecycle-state="${escapeAdminHtml(productLifecycleState(product, saved, archived).key)}">${escapeAdminHtml(lifecycle)}</strong></div>
      <div class="admin-card-actions"><button type="button" data-edit-product="${escapeAdminHtml(product.slug)}">Edit</button><a class="admin-button admin-button-secondary" href="${escapeAdminHtml(adminProductPreviewUrl(product.slug))}" target="_blank" rel="noopener">Preview Live Product</a><button class="admin-button admin-button-warning" type="button" data-delete-product-summary="${escapeAdminHtml(product.slug)}">Delete Product</button></div>
      <div class="admin-product-editor-mount" data-product-editor-mount>${editorOpen ? productMarkup([product]) : ''}</div>
    </article>`;
  }).join('');

  const approvedProducts = availableProducts.filter((product) => !product.categoryCard);
  if (approvedContainer && ['loading', 'loaded'].includes(adminAreaLoadState.get('products')?.status)) approvedContainer.innerHTML = productSummaryMarkup(approvedProducts);
  if (publishedContainer && ['loading', 'loaded'].includes(adminAreaLoadState.get('advanced')?.status)) {
    publishedContainer.innerHTML = Object.values(adminPublishedBaseline?.products || {}).map((product) => `
      <article class="admin-review-item admin-published-item"><div class="admin-review-image">${product.cutoutImage ? `<img src="${escapeAdminHtml(product.cutoutImage)}" alt="">` : '<span>No image</span>'}</div><div><strong>${escapeAdminHtml(product.title || product.slug)}</strong><p>Published — customers can see this</p></div></article>
    `).join('') || '<div class="admin-empty-state"><strong>No published products yet</strong><span>Published products will appear here after the first successful publish.</span></div>';
  }
  if (categoryContainer && (['categories', 'subcollections'].some((area) => ['loading', 'loaded'].includes(adminAreaLoadState.get(area)?.status)))) {
    renderCategoryManager();
  }
  const recoveryDetails = document.getElementById('legacyRecoveryEditor');
  if (recoveryContainer) recoveryContainer.innerHTML = recoveryDetails?.open ? productMarkup(availableProducts) : '';

  if (['loading', 'loaded'].includes(adminAreaLoadState.get('products')?.status)) approvedContainer?.querySelectorAll('[data-edit-product]').forEach((button) => {
    button.addEventListener('click', () => {
      openedProductEditors.add(button.dataset.editProduct);
      renderAdminProducts();
      document.querySelector(`[data-product-summary="${CSS.escape(button.dataset.editProduct)}"] .admin-product-card`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  approvedContainer?.querySelectorAll('[data-delete-product-summary]').forEach((button) => {
    button.addEventListener('click', () => deleteProduct(button.dataset.deleteProductSummary));
  });

  approvedContainer?.querySelectorAll('[data-select-product-delete]').forEach((checkbox) => {
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) selectedProductDeletionSlugs.add(checkbox.dataset.selectProductDelete);
      else selectedProductDeletionSlugs.delete(checkbox.dataset.selectProductDelete);
      updateProductBulkDeleteControls();
    });
  });
  updateProductBulkDeleteControls();

  productContainers.forEach((container) => container.querySelectorAll('.admin-product-card').forEach((form) => {
    const baseProduct = allAdminProducts().find((product) => product.slug === form.dataset.slug) || {};
    form._adminBaseRecord = structuredClone({ ...baseProduct, ...(saved[form.dataset.slug] || {}) });
    form._adminDirtyFields = new Set();
    form._adminDirtyVersions = new Map();
    attachRepositoryFilePickers(form);
    bindParentProductPicker(form);
    updateAdminOriginalPrice(form);
    form.querySelectorAll('input, textarea').forEach((field) => {
      field.addEventListener('input', () => {
        markProductFieldDirty(form, productDirtyFieldForControl(field));
        if (field.name === 'originalHeight') updateAdminOriginalPrice(form);
        if (field.matches('[type="range"], .admin-long-path, [name="stageBackgroundPosition"]')) {
          syncPreviewFromFields(form);
          if (field.matches('[type="range"], [name="stageBackgroundPosition"]')) {
            setProductSaveState(form, 'UNSAVED CHANGES — preview updated. Choose Save Draft or Save Live when finished.', 'unsaved');
          }
        } else if (!field.matches('[type="file"]')) {
          updateProductPreview(form);
        }
      });
    });
    form.querySelectorAll('select, input[type="checkbox"]').forEach((field) => {
      field.addEventListener('change', () => {
        if (field.name === 'categories' && field.checked) {
          const parentKey = readAdminCategories()?.[field.value]?.parentKey;
          const parent = parentKey ? form.querySelector(`[name="categories"][value="${CSS.escape(parentKey)}"]`) : null;
          if (parent && !parent.checked) {
            parent.checked = true;
            setProductSaveState(form, `UNSAVED CHANGES — ${field.closest('label')?.textContent.trim() || field.value} also requires its Main Collection. Both are selected.`, 'unsaved');
          }
        }
        markProductFieldDirty(form, productDirtyFieldForControl(field));
        if (field.name === 'categories' || field.name === 'visible') refreshProductDisplayLocations(form);
        if (field.matches('.admin-product-visual-picker, [name="logoVisible"]')) updateProductPreview(form);
      });
    });
    form.querySelector('[data-add-required-main-collections]')?.addEventListener('click', () => addRequiredMainCollectionAssignments(form));
    attachPreviewControls(form);

    form.querySelector('[name="cutoutUpload"]')?.addEventListener('change', (event) => {
      markProductFieldDirty(form, 'cutoutImage');
      handleImageUpload(event.target, form.querySelector('[name="cutoutImage"]'), form);
    });

    form.querySelector('[name="backgroundUpload"]')?.addEventListener('change', (event) => {
      markProductFieldDirty(form, 'backgroundImage');
      handleImageUpload(event.target, form.querySelector('[name="backgroundImage"]'), form);
    });

    form.querySelector('[data-archive-product]')?.addEventListener('click', (event) => {
      archiveProduct(event.target.dataset.archiveProduct);
    });

    form.querySelector('[data-delete-product]')?.addEventListener('click', (event) => {
      deleteProduct(event.target.dataset.deleteProduct);
    });

    form.querySelector('[data-return-to-draft]')?.addEventListener('click', (event) => {
      returnProductToDraft(event.target.dataset.returnToDraft);
    });

    form.querySelector('[data-visibility-toggle]')?.addEventListener('click', (event) => {
      setProductVisibility(form, event.target.dataset.visibilityToggle === 'show');
    });

    form.querySelector('[data-preview-product]')?.addEventListener('click', () => {
      syncPreviewFromFields(form);
      form.querySelector('.admin-card-preview-wrap')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setProductSaveState(form, 'Preview updated. Nothing was saved.', 'draft');
    });

    form.querySelector('[data-publish-product]')?.addEventListener('click', () => publishExistingProductForm(form));

    form.querySelector('[data-back-to-products]')?.addEventListener('click', () => {
      if (!confirmEditorCanClose(form, 'Product')) return;
      openedProductEditors.delete(form.dataset.slug);
      renderAdminProducts();
      document.querySelector(`[data-product-summary="${CSS.escape(form.dataset.slug)}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    form.querySelector('[data-remove-product-image]')?.addEventListener('click', () => removeProductMainImage(form));
    form.querySelector('[data-toggle-product-logo]')?.addEventListener('click', () => {
      const field = form.elements.namedItem('logoVisible');
      if (!field) return;
      field.checked = !field.checked;
      markProductFieldDirty(form, 'logoVisible');
      updateProductPreview(form);
      const button = form.querySelector('[data-toggle-product-logo]');
      if (button) button.textContent = field.checked ? 'Remove Logo Overlay from Product' : 'Show Logo Overlay on Product';
    });
    form.querySelectorAll('[data-product-image-adjust]').forEach((button) => {
      button.addEventListener('click', () => {
        const action = button.dataset.productImageAdjust;
        const values = {
          cutoutHeight: Number(form.elements.namedItem('cutoutHeight')?.value || 63),
          cutoutLeft: Number(form.elements.namedItem('cutoutLeft')?.value || 50),
          cutoutBottom: Number(form.elements.namedItem('cutoutBottom')?.value || 21)
        };
        if (action === 'left') updateFieldValue(form, 'cutoutLeft', clamp(values.cutoutLeft - 2, 0, 100));
        if (action === 'right') updateFieldValue(form, 'cutoutLeft', clamp(values.cutoutLeft + 2, 0, 100));
        if (action === 'up') updateFieldValue(form, 'cutoutBottom', clamp(values.cutoutBottom + 2, 0, 60));
        if (action === 'down') updateFieldValue(form, 'cutoutBottom', clamp(values.cutoutBottom - 2, 0, 60));
        if (action === 'smaller') updateFieldValue(form, 'cutoutHeight', clamp(values.cutoutHeight - 3, 30, 100));
        if (action === 'larger') updateFieldValue(form, 'cutoutHeight', clamp(values.cutoutHeight + 3, 30, 100));
        if (action === 'center') {
          updateFieldValue(form, 'cutoutLeft', 50);
          updateFieldValue(form, 'cutoutBottom', 21);
        }
        syncPreviewFromFields(form);
      });
    });

    form.querySelector('[data-browse-new-image-choice]')?.addEventListener('click', async () => {
      if (!imageInventoryLoaded) await loadImageDraftInventory({ renderInbox: false });
      populateProductImageChoiceBrowser(form);
      form.querySelector('[data-new-image-choice-path]')?.focus();
    });
    form.querySelector('[data-add-new-image-choice]')?.addEventListener('click', async () => {
      const image = String(form.querySelector('[data-new-image-choice-path]')?.value || '');
      const label = String(form.querySelector('[data-new-image-choice-label]')?.value || '').trim() || creationImageLabel(image);
      if (!image) {
        setProductSaveState(form, 'Choose a repository image first.', 'failed');
        return;
      }
      if (form._adminDirtyFields?.size && !await saveProductForm(form)) return;
      try {
        await addImageChoiceToProduct(form.dataset.slug, { label, image });
        setStatus(`DRAFT SAVED — PRIVATE. Added ${label} to ${effectiveAdminProduct(form.dataset.slug)?.title || form.dataset.slug}.`);
        renderAdminProducts();
      } catch (error) {
        setProductSaveState(form, error?.message || 'Could not add that image choice.', 'failed');
      }
    });

    form.querySelector('[data-remove-product-background]')?.addEventListener('click', () => useDefaultProductShowroomBackground(form));
    form.querySelector('[data-use-default-product-background]')?.addEventListener('click', () => useDefaultProductShowroomBackground(form));
    form.querySelectorAll('[data-reset-product-visual]').forEach((button) => {
      button.addEventListener('click', () => resetProductVisualPlacement(form, button.dataset.resetProductVisual));
    });

    form.querySelector('[data-remove-section]')?.addEventListener('click', () => {
      removeProductFromSelectedSection(form);
    });

    form.querySelectorAll('[data-move-product]').forEach((button) => {
      button.addEventListener('click', () => {
        moveProductInSelectedSection(form, Number(button.dataset.moveProduct));
      });
    });

    form.querySelectorAll('[data-remove-image-choice]').forEach((button) => {
      button.addEventListener('click', () => removeProductImageChoice(form.dataset.slug, button.dataset.removeImageChoice));
    });

    form.querySelectorAll('[data-rename-image-choice]').forEach((button) => {
      button.addEventListener('click', () => {
        const imagePath = button.dataset.renameImageChoice;
        const row = button.closest('.admin-image-choice-row');
        const label = row?.querySelector('[data-image-choice-label]')?.value;
        const title = row?.querySelector('[data-image-choice-title]')?.value;
        const description = row?.querySelector('[data-image-choice-description]')?.value;
        updateProductImageChoiceText(form.dataset.slug, imagePath, label, title, description);
      });
    });

    form.querySelectorAll('[data-replace-image-choice]').forEach((button) => {
      button.addEventListener('click', () => {
        const imagePath = button.dataset.replaceImageChoice;
        const replacement = button.closest('.admin-image-choice-row')?.querySelector('[data-replace-image-choice-target]')?.value || '';
        replaceProductImageChoice(form.dataset.slug, imagePath, replacement);
      });
    });

    form.querySelectorAll('[data-move-image-choice]').forEach((button) => {
      button.addEventListener('click', () => {
        const imagePath = button.dataset.moveImageChoice;
        const target = button.closest('.admin-image-choice-row')?.querySelector('[data-move-image-choice-target]')?.value || '';
        moveProductImageChoice(form.dataset.slug, imagePath, target);
      });
    });

    form.querySelector('[data-move-to-existing-product]')?.addEventListener('click', () => {
      moveCustomProductToExistingProduct(form);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      saveProductForm(form);
    });
  }));
  filterAdminProductLibrary();
}

function filterAdminProductLibrary() {
  const query = document.getElementById('adminProductSearch')?.value.trim().toLowerCase() || '';
  document.querySelectorAll('#approvedProducts .admin-product-summary-card').forEach((card) => {
    card.hidden = Boolean(query) && !String(card.dataset.productSearchValue || '').includes(query);
  });
}

function fillPriceSettingsForm() {
  const settings = readPriceSettings();
  const twoFootPrice = document.getElementById('twoFootPrice');
  const threeFootPrice = document.getElementById('threeFootPrice');
  const fullHeight = document.getElementById('fullHeight');
  const defaultMerchandiseHeight = document.getElementById('defaultMerchandiseHeight');
  const fullPrice = document.getElementById('fullPrice');
  const extraInchPrice = document.getElementById('extraInchPrice');

  if (twoFootPrice) twoFootPrice.value = settings.twoFootPrice || '35.00';
  if (threeFootPrice) threeFootPrice.value = settings.threeFootPrice || '50.00';
  if (fullHeight) fullHeight.value = formatEditableHeight(settings.fullHeight || '78');
  if (defaultMerchandiseHeight) defaultMerchandiseHeight.value = formatEditableHeight(settings.defaultMerchandiseHeight || settings.fullHeight || '78');
  if (fullPrice) fullPrice.value = settings.fullPrice || '129.99';
  if (extraInchPrice) extraInchPrice.value = settings.extraInchPrice || '2.00';
}

function setupPriceRules() {
  const form = document.getElementById('priceRulesForm');
  if (!form) return;

  fillPriceSettingsForm();

  const getDraftSettings = () => ({
    twoFootPrice: document.getElementById('twoFootPrice')?.value,
    threeFootPrice: document.getElementById('threeFootPrice')?.value,
    fullHeight: document.getElementById('fullHeight')?.value,
    defaultMerchandiseHeight: document.getElementById('defaultMerchandiseHeight')?.value,
    fullPrice: document.getElementById('fullPrice')?.value,
    extraInchPrice: document.getElementById('extraInchPrice')?.value
  });

  form.querySelectorAll('input').forEach((input) => {
    input.addEventListener('input', () => {
      document.querySelectorAll('.admin-product-card').forEach((productForm) => {
        updateAdminOriginalPrice(productForm, getDraftSettings());
      });
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const settings = {
      twoFootPrice: document.getElementById('twoFootPrice')?.value.trim() || '35.00',
      threeFootPrice: document.getElementById('threeFootPrice')?.value.trim() || '50.00',
      fullHeight: String(parseAdminHeight(document.getElementById('fullHeight')?.value || '78') || 78),
      defaultMerchandiseHeight: String(parseAdminHeight(document.getElementById('defaultMerchandiseHeight')?.value || '') || parseAdminHeight(document.getElementById('fullHeight')?.value || '78') || 78),
      fullPrice: document.getElementById('fullPrice')?.value.trim() || '129.99',
      extraInchPrice: document.getElementById('extraInchPrice')?.value.trim() || '2.00'
    };
    if (!await writePriceSettings(settings)) {
      setStatus('Error — prices were not saved.');
      return;
    }
    fillPriceSettingsForm();
    document.querySelectorAll('.admin-product-card').forEach((productForm) => updateAdminOriginalPrice(productForm, settings));
    setStatus('Prices saved live.');
  });
}

const ADMIN_DEFAULT_PAYMENT_METHODS = {
  zelle: { label: 'Zelle', buttonLabel: 'Zelle Instructions', note: 'No Processing Fee', phone: '(508) 463-5910', payUrl: '', active: true, preferred: false, order: 10 },
  paypal: { label: 'PayPal', buttonLabel: 'Pay with PayPal', note: 'Accepted for convenience. Opens PayPal in a secure new tab.', phone: '', payUrl: 'https://paypal.me/louispazos', active: true, preferred: false, order: 20 },
  venmo: { label: 'Venmo', buttonLabel: 'Pay with Venmo', note: 'Accepted for convenience. Opens Venmo in a secure new tab.', phone: '', payUrl: 'https://venmo.com/u/Lap27', active: true, preferred: false, order: 30 },
  cashapp: { label: 'Cash App', buttonLabel: 'Pay with Cash App', note: 'Accepted for convenience. Opens Cash App in a secure new tab.', phone: '', payUrl: 'https://cash.app/$Watawonderfulworld', active: true, preferred: false, order: 40 },
  stripe: { label: 'Card / Apple Pay / Google Pay', buttonLabel: 'Card Pay Later', note: 'Future secure payment-processor integration.', phone: '', payUrl: '', active: false, preferred: false, order: 999, futureCardIntegration: true }
};

function normalizeAdminPaymentMethods(value = {}) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const methods = {};
  Object.entries({ ...ADMIN_DEFAULT_PAYMENT_METHODS, ...source }).forEach(([rawKey, rawMethod]) => {
    const key = makeSlug(rawKey);
    if (!key || !rawMethod || typeof rawMethod !== 'object' || Array.isArray(rawMethod)) return;
    const defaults = ADMIN_DEFAULT_PAYMENT_METHODS[key] || {};
    const futureCardIntegration = rawMethod.futureCardIntegration === true || key === 'stripe';
    const candidateUrl = String(rawMethod.payUrl ?? defaults.payUrl ?? '').trim();
    const note = String(rawMethod.note ?? defaults.note ?? '').trim();
    methods[key] = {
      label: String(rawMethod.label ?? defaults.label ?? key).trim().slice(0, 80) || key,
      buttonLabel: String(rawMethod.buttonLabel ?? defaults.buttonLabel ?? '').trim().slice(0, 100),
      note: (key === 'zelle' && note === 'Preferred - No Processing Fee' ? 'No Processing Fee' : note).slice(0, 500),
      instructions: String(rawMethod.instructions ?? defaults.instructions ?? '').trim().slice(0, 1000),
      phone: String(rawMethod.phone ?? defaults.phone ?? '').trim().slice(0, 80),
      payUrl: /^https:\/\//i.test(candidateUrl) ? candidateUrl : '',
      active: futureCardIntegration ? false : rawMethod.active !== false,
      preferred: futureCardIntegration || key === 'zelle' ? false : rawMethod.preferred === true,
      order: Number.isFinite(Number(rawMethod.order)) ? Number(rawMethod.order) : Number(defaults.order) || 999,
      ...(futureCardIntegration ? { futureCardIntegration: true } : {})
    };
  });
  return Object.fromEntries(Object.entries(methods).sort(([, left], [, right]) => left.order - right.order));
}

function currentAdminPaymentMethods() {
  return normalizeAdminPaymentMethods(adminLiveSettings?.globalDisplaySettings?.paymentMethods || ADMIN_DEFAULT_PAYMENT_METHODS);
}

function adminPaymentMethodRowMarkup(key, method) {
  const locked = method.futureCardIntegration === true;
  const builtIn = Object.prototype.hasOwnProperty.call(ADMIN_DEFAULT_PAYMENT_METHODS, key);
  return `<fieldset class="admin-payment-method-row" data-payment-method-row="${escapeAdminHtml(key)}">
    <legend>${escapeAdminHtml(method.label || key)}${locked ? ' — Future' : ''}</legend>
    <input type="hidden" name="paymentMethodKey" value="${escapeAdminHtml(key)}">
    <label>Customer name<input name="paymentMethodLabel" value="${escapeAdminHtml(method.label)}" maxlength="80" ${locked ? 'readonly' : 'required'}></label>
    <label>Button label<input name="paymentMethodButtonLabel" value="${escapeAdminHtml(method.buttonLabel)}" maxlength="100" ${locked ? 'readonly' : ''}></label>
    <label class="admin-payment-method-wide">Short note<input name="paymentMethodNote" value="${escapeAdminHtml(method.note)}" maxlength="500" ${locked ? 'readonly' : ''}></label>
    <label class="admin-payment-method-wide">Customer instructions<textarea name="paymentMethodInstructions" rows="2" maxlength="1000" ${locked ? 'readonly' : ''}>${escapeAdminHtml(method.instructions)}</textarea></label>
    <label>Secure payment link<input name="paymentMethodUrl" type="url" inputmode="url" placeholder="https://…" value="${escapeAdminHtml(method.payUrl)}" ${locked ? 'readonly' : ''}></label>
    <label>Payment phone/contact<input name="paymentMethodPhone" value="${escapeAdminHtml(method.phone)}" maxlength="80" ${locked ? 'readonly' : ''}></label>
    <label>Order<input name="paymentMethodOrder" type="number" min="1" step="1" value="${Number(method.order) || 999}" ${locked ? 'readonly' : ''}></label>
    <label><input name="paymentMethodActive" type="checkbox" ${method.active ? 'checked' : ''} ${locked ? 'disabled' : ''}> Enabled for customers</label>
    ${key === 'zelle' ? '' : `<label><input name="paymentMethodPreferred" type="checkbox" ${method.preferred ? 'checked' : ''} ${locked ? 'disabled' : ''}> Preferred</label>`}
    ${locked
      ? '<p class="admin-note admin-payment-method-wide">This placeholder stays disabled until a secure card processor is implemented.</p>'
      : builtIn
      ? '<p class="admin-note admin-payment-method-wide">Built-in method — turn off Enabled for customers if you do not want to offer it.</p>'
      : `<button type="button" data-remove-payment-method="${escapeAdminHtml(key)}">Remove Method</button>`}
  </fieldset>`;
}

function renderAdminPaymentMethods(methods = currentAdminPaymentMethods()) {
  const list = document.getElementById('adminPaymentMethodsList');
  if (!list) return;
  list.innerHTML = Object.entries(normalizeAdminPaymentMethods(methods)).map(([key, method]) => adminPaymentMethodRowMarkup(key, method)).join('');
  renderAdminPaymentMethodsPreview(normalizeAdminPaymentMethods(methods));
  const form = document.getElementById('adminPaymentMethodsForm');
  if (form) form.dataset.editorDirty = 'false';
}

function renderAdminPaymentMethodsPreview(methods = collectAdminPaymentMethods()) {
  const preview = document.getElementById('adminPaymentMethodsPreview');
  if (!preview) return;
  const active = Object.entries(normalizeAdminPaymentMethods(methods)).filter(([, method]) => method.active);
  if (!active.length) {
    preview.innerHTML = '<p class="admin-warning-message">No customer payment methods are currently enabled.</p>';
    return;
  }
  preview.innerHTML = `<div class="admin-payment-preview-choices">
    ${active.map(([key, method], index) => `<div class="payment-method-card ${method.preferred || index === 0 ? 'active' : ''}" data-preview-payment-method="${escapeAdminHtml(key)}">
      <span>${escapeAdminHtml(method.label)}${method.preferred ? ' <b>Preferred</b>' : ''}</span>
      <small>${escapeAdminHtml(method.note)}</small>
      <em>Open payment instructions</em>
    </div>`).join('')}
  </div>
  <div class="admin-payment-preview-actions">
    ${active.map(([, method]) => `<span class="payment-action-btn">${escapeAdminHtml(method.buttonLabel || method.label)}</span>`).join('')}
  </div>`;
}

function collectAdminPaymentMethods() {
  const methods = {};
  document.querySelectorAll('[data-payment-method-row]').forEach((row, index) => {
    const get = (name) => row.querySelector(`[name="${name}"]`);
    const key = makeSlug(get('paymentMethodKey')?.value || get('paymentMethodLabel')?.value || `payment-${index + 1}`);
    if (!key) return;
    const futureCardIntegration = key === 'stripe';
    const url = String(get('paymentMethodUrl')?.value || '').trim();
    methods[key] = {
      label: String(get('paymentMethodLabel')?.value || key).trim(),
      buttonLabel: String(get('paymentMethodButtonLabel')?.value || '').trim(),
      note: String(get('paymentMethodNote')?.value || '').trim(),
      instructions: String(get('paymentMethodInstructions')?.value || '').trim(),
      phone: String(get('paymentMethodPhone')?.value || '').trim(),
      payUrl: /^https:\/\//i.test(url) ? url : '',
      active: !futureCardIntegration && Boolean(get('paymentMethodActive')?.checked),
      preferred: !futureCardIntegration && Boolean(get('paymentMethodPreferred')?.checked),
      order: Math.max(1, Number(get('paymentMethodOrder')?.value) || ((index + 1) * 10)),
      ...(futureCardIntegration ? { futureCardIntegration: true } : {})
    };
  });
  const preferred = Object.entries(methods).filter(([, method]) => method.active && method.preferred).sort(([, left], [, right]) => left.order - right.order);
  preferred.slice(1).forEach(([, method]) => { method.preferred = false; });
  return normalizeAdminPaymentMethods(methods);
}

async function saveAdminPaymentMethods({ live = false } = {}) {
  const form = document.getElementById('adminPaymentMethodsForm');
  const status = document.getElementById('adminPaymentMethodsStatus');
  const methods = collectAdminPaymentMethods();
  if (!Object.values(methods).some((method) => method.active)) {
    if (status) status.textContent = 'SAVE FAILED — enable at least one manual payment method.';
    return false;
  }
  if (status) status.textContent = live ? 'SAVING LIVE…' : 'SAVING DRAFT…';
  const globalDisplaySettings = structuredClone(adminLiveSettings?.globalDisplaySettings || {});
  const result = await saveAdminCollectionOperations([{
    type: 'value', collectionKey: 'globalDisplaySettings', entryKey: 'paymentMethods',
    baseValue: structuredClone(globalDisplaySettings.paymentMethods || {}), value: methods
  }]);
  if (!result.ok) {
    if (status) status.textContent = `SAVE FAILED — WEBSITE NOT CHANGED. ${adminLastSaveError || 'Payment methods could not be saved.'}`;
    return false;
  }
  form.dataset.editorDirty = 'false';
  renderAdminPaymentMethods(methods);
  if (!live) {
    if (status) status.textContent = 'DRAFT SAVED — PRIVATE';
    return true;
  }
  return saveLiveChangeIds(['paymentMethods:all'], 'Customer Payment Methods', status, { workingStateCurrent: true });
}

function setupAdminPaymentMethods() {
  const form = document.getElementById('adminPaymentMethodsForm');
  if (!form || form.dataset.paymentMethodsBound === 'true') return;
  form.dataset.paymentMethodsBound = 'true';
  renderAdminPaymentMethods();
  form.addEventListener('input', () => {
    form.dataset.editorDirty = 'true';
    renderAdminPaymentMethodsPreview();
    const status = document.getElementById('adminPaymentMethodsStatus');
    if (status) status.textContent = 'UNSAVED CHANGES';
  });
  form.addEventListener('change', () => {
    form.dataset.editorDirty = 'true';
    renderAdminPaymentMethodsPreview();
    const status = document.getElementById('adminPaymentMethodsStatus');
    if (status) status.textContent = 'UNSAVED CHANGES';
  });
  form.addEventListener('click', (event) => {
    const remove = event.target.closest('[data-remove-payment-method]');
    if (!remove) return;
    remove.closest('[data-payment-method-row]')?.remove();
    form.dataset.editorDirty = 'true';
    renderAdminPaymentMethodsPreview();
    document.getElementById('adminPaymentMethodsStatus').textContent = 'UNSAVED CHANGES';
  });
  form.addEventListener('submit', async (event) => { event.preventDefault(); await saveAdminPaymentMethods(); });
  document.getElementById('saveAdminPaymentMethodsLive')?.addEventListener('click', () => saveAdminPaymentMethods({ live: true }));
  document.getElementById('addAdminPaymentMethod')?.addEventListener('click', () => {
    const list = document.getElementById('adminPaymentMethodsList');
    const key = `manual-${Date.now()}`;
    list?.insertAdjacentHTML('beforeend', adminPaymentMethodRowMarkup(key, { label: 'New Payment Method', buttonLabel: 'Open Payment Instructions', note: '', instructions: '', phone: '', payUrl: '', active: false, preferred: false, order: list.children.length * 10 + 10 }));
    form.dataset.editorDirty = 'true';
    renderAdminPaymentMethodsPreview();
    document.getElementById('adminPaymentMethodsStatus').textContent = 'UNSAVED CHANGES';
    list?.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

let adminDiscountCodes = [];

function setCouponStatus(message) {
  const status = document.getElementById('adminCouponStatus');
  if (status) status.textContent = message || '';
}

function couponDateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const local = new Date(date.getTime() - (date.getTimezoneOffset() * 60000));
  return local.toISOString().slice(0, 16);
}

function clearCouponForm() {
  const form = document.getElementById('couponForm');
  form?.reset();
  if (document.getElementById('couponId')) document.getElementById('couponId').value = '';
  if (document.getElementById('couponActive')) document.getElementById('couponActive').checked = true;
  if (document.getElementById('couponMinimum')) document.getElementById('couponMinimum').value = '0';
}

function fillCouponForm(coupon) {
  const values = {
    couponId: coupon.id,
    couponCode: coupon.code,
    couponDescription: coupon.description,
    couponType: coupon.discount_type,
    couponValue: coupon.discount_value,
    couponStartsAt: couponDateInputValue(coupon.starts_at),
    couponExpiresAt: couponDateInputValue(coupon.expires_at),
    couponTotalLimit: coupon.total_usage_limit,
    couponCustomerLimit: coupon.per_customer_usage_limit,
    couponAudience: coupon.audience,
    couponMinimum: coupon.minimum_order_amount,
    couponProduct: coupon.product_restriction,
    couponCategory: coupon.category_restriction
  };
  Object.entries(values).forEach(([id, value]) => {
    const input = document.getElementById(id);
    if (input) input.value = value ?? '';
  });
  document.getElementById('couponActive').checked = Boolean(coupon.active);
  document.getElementById('couponOfferStacking').checked = Boolean(coupon.allow_offer_stacking);
  document.getElementById('couponForm')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function renderDiscountCodes() {
  const list = document.getElementById('adminCouponList');
  if (!list) return;
  list.innerHTML = adminDiscountCodes.length ? adminDiscountCodes.map((coupon) => `
    <article class="admin-commerce-card" data-discount-code="${escapeAdminHtml(coupon.id)}">
      <div class="admin-commerce-card-head"><strong>${escapeAdminHtml(coupon.code)}</strong><span>${coupon.active ? 'active' : 'inactive'}</span></div>
      <p>${escapeAdminHtml(coupon.description || 'No description')}</p>
      <p><strong>Discount:</strong> ${coupon.discount_type === 'fixed' ? adminMoney(coupon.discount_value) : `${Number(coupon.discount_value)}%`} · <strong>Audience:</strong> ${coupon.audience === 'member' ? 'Members only' : 'Public'}</p>
      <p><strong>Dates:</strong> ${coupon.starts_at ? adminDate(coupon.starts_at) : 'Now'} to ${coupon.expires_at ? adminDate(coupon.expires_at) : 'No expiration'}</p>
      <p><strong>Limits:</strong> ${coupon.total_usage_limit || 'Unlimited'} total · ${coupon.per_customer_usage_limit || 'Unlimited'} per customer</p>
      <p><strong>Minimum:</strong> ${adminMoney(coupon.minimum_order_amount)} · <strong>Offer stacking:</strong> ${coupon.allow_offer_stacking ? 'Allowed' : 'Not allowed'}</p>
      ${coupon.product_restriction ? `<p><strong>Product:</strong> ${escapeAdminHtml(coupon.product_restriction)}</p>` : ''}
      ${coupon.category_restriction ? `<p><strong>Category:</strong> ${escapeAdminHtml(coupon.category_restriction)}</p>` : ''}
      <button type="button" data-edit-discount="${escapeAdminHtml(coupon.id)}">Edit</button>
      <button type="button" data-toggle-discount="${escapeAdminHtml(coupon.id)}">${coupon.active ? 'Deactivate' : 'Activate'}</button>
    </article>
  `).join('') : commerceEmptyMarkup('No discount codes yet.');
}

async function loadDiscountCodes() {
  const client = getAdminClient();
  if (!client) return;
  const { data, error } = await client.from('discount_codes').select('*').order('created_at', { ascending: false });
  if (error) {
    adminDiscountCodesLoaded = false;
    setCouponStatus(`Discount codes are unavailable until the database migration is applied. ${error.message || error}`);
    return;
  }
  adminDiscountCodes = data || [];
  adminDiscountCodesLoaded = true;
  renderDiscountCodes();
  setCouponStatus(`Loaded ${adminDiscountCodes.length} discount code${adminDiscountCodes.length === 1 ? '' : 's'}.`);
}

function setupCoupons() {
  const form = document.getElementById('couponForm');
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const client = getAdminClient();
    const button = form.querySelector('button[type="submit"]');
    const code = document.getElementById('couponCode')?.value.trim().toUpperCase() || '';
    const discountType = document.getElementById('couponType')?.value;
    const discountValue = Number(document.getElementById('couponValue')?.value);
    if (!client || !button || !code || !Number.isFinite(discountValue) || discountValue <= 0 || (discountType === 'percentage' && discountValue > 100)) {
      setCouponStatus('Enter a code and a valid discount value. Percentage discounts cannot exceed 100.');
      return;
    }
    const nullableNumber = (id) => {
      const value = document.getElementById(id)?.value;
      return value ? Number(value) : null;
    };
    const nullableDate = (id) => {
      const value = document.getElementById(id)?.value;
      return value ? new Date(value).toISOString() : null;
    };
    const coupon = {
      code,
      description: document.getElementById('couponDescription')?.value.trim() || null,
      discount_type: discountType,
      discount_value: Number(discountValue.toFixed(2)),
      active: Boolean(document.getElementById('couponActive')?.checked),
      starts_at: nullableDate('couponStartsAt'),
      expires_at: nullableDate('couponExpiresAt'),
      total_usage_limit: nullableNumber('couponTotalLimit'),
      per_customer_usage_limit: nullableNumber('couponCustomerLimit'),
      audience: document.getElementById('couponAudience')?.value,
      minimum_order_amount: nullableNumber('couponMinimum') || 0,
      product_restriction: document.getElementById('couponProduct')?.value.trim() || null,
      category_restriction: document.getElementById('couponCategory')?.value.trim() || null,
      allow_offer_stacking: Boolean(document.getElementById('couponOfferStacking')?.checked)
    };
    if (coupon.starts_at && coupon.expires_at && new Date(coupon.expires_at) <= new Date(coupon.starts_at)) {
      setCouponStatus('Expiration must be after the start date.');
      return;
    }
    button.disabled = true;
    button.textContent = 'Saving...';
    const id = document.getElementById('couponId')?.value;
    const query = id
      ? client.from('discount_codes').update(coupon).eq('id', id)
      : client.from('discount_codes').insert(coupon);
    const { error } = await query;
    button.disabled = false;
    button.textContent = 'Save Discount Code';
    if (error) {
      setCouponStatus(`Could not save the discount code. ${error.message || error}`);
      return;
    }
    clearCouponForm();
    await loadDiscountCodes();
    setCouponStatus(`Discount code ${code} saved.`);
  });

  document.getElementById('clearCouponForm')?.addEventListener('click', clearCouponForm);
  document.getElementById('adminCouponList')?.addEventListener('click', async (event) => {
    const editButton = event.target.closest?.('[data-edit-discount]');
    if (editButton) {
      const coupon = adminDiscountCodes.find((item) => item.id === editButton.dataset.editDiscount);
      if (coupon) fillCouponForm(coupon);
      return;
    }
    const toggleButton = event.target.closest?.('[data-toggle-discount]');
    if (!toggleButton) return;
    const coupon = adminDiscountCodes.find((item) => item.id === toggleButton.dataset.toggleDiscount);
    if (!coupon) return;
    toggleButton.disabled = true;
    const { error } = await getAdminClient().from('discount_codes').update({ active: !coupon.active }).eq('id', coupon.id);
    if (error) {
      toggleButton.disabled = false;
      setCouponStatus(`Could not update the code. ${error.message || error}`);
      return;
    }
    await loadDiscountCodes();
  });
}

let imageDraftInventory = [];
let imageImportReady = false;
let repositoryImagePaths = new Set();
let localOnlyImagePaths = new Set();
let imageInventorySource = 'fallback';
const PUBLIC_GITHUB_IMAGE_TREE_URL = 'https://api.github.com/repos/coolap69/mvpluxcreations/git/trees/main?recursive=1';

const IMAGE_IMPORT_DEFAULT_BACKGROUND = 'images/CardBackgrounds/Herobackgroundparts-backgroundforimages.jpg';
const IMAGE_IMPORT_DESTINATIONS = [
  ['create-product', 'Create new product'],
  ['existing-product', 'Add to existing product']
];
const IMAGE_IMPORT_ROLES = [
  ['main', 'Main Image'],
  ['image-choice', 'Additional Image / Version'],
  ['background', 'Background Image']
];

function normalizeImageImportDraft(value = {}) {
  const legacyDestination = value.purpose === 'image-choice'
    ? 'existing-product'
    : value.purpose === 'not-product'
      ? 'save-later'
      : 'create-product';
  const requestedDestination = String(value.destination || legacyDestination);
  const destination = IMAGE_IMPORT_DESTINATIONS.some(([key]) => key === requestedDestination)
    ? requestedDestination
    : ['background', 'gallery', 'banner', 'other-website', 'create-card'].includes(requestedDestination)
      ? 'save-later'
      : legacyDestination;
  return {
    ...value,
    destination,
    imageRole: String(value.imageRole === 'alternate' ? 'image-choice' : value.imageRole === 'background-variation' ? 'background' : value.imageRole || (value.purpose === 'image-choice' ? 'image-choice' : 'main')),
    status: String(value.status || 'draft'),
    backgroundImage: String(value.backgroundImage || IMAGE_IMPORT_DEFAULT_BACKGROUND),
    selectedPreviewImage: String(value.selectedPreviewImage || value.path || '')
  };
}

function readImageDraftEdits() {
  return structuredClone(getAdminLiveValue('imageDrafts', readJsonStorage('mvpluxImageDrafts', {})));
}

function readImageDraftPaths(key) {
  return [...getAdminLiveValue(key, readJsonStorage(`mvplux${key[0].toUpperCase()}${key.slice(1)}`, []))];
}

async function saveProductWorkflowPatch(patch) {
  const saved = await saveAdminSettingsLive(patch);
  if (!saved) return false;
  const storageKeys = {
    products: 'mvpluxAdminProducts',
    customProducts: 'mvpluxAdminCustomProducts',
    savedForLaterProducts: 'mvpluxAdminArchivedProducts',
    deletedProducts: 'mvpluxDeletedProducts',
    imageDrafts: 'mvpluxImageDrafts',
    dismissedImageDrafts: 'mvpluxDismissedImageDrafts',
    configuredImagePaths: 'mvpluxConfiguredImagePaths',
    ignoredImagePaths: 'mvpluxIgnoredImagePaths',
    extraImages: 'mvpluxAdminExtraImages'
  };
  Object.entries(patch).forEach(([key, value]) => {
    if (storageKeys[key]) localStorage.setItem(storageKeys[key], JSON.stringify(value));
  });
  return true;
}

function imageDraftCategoryMarkup(selectedCategories = []) {
  const selected = new Set(selectedCategories);
  return categoryDefinitionsForAdmin().filter((category) => !readDeletedCategories().includes(category.key)).map((category) => `
    <label>
      <input name="categories" type="checkbox" value="${category.key}" ${selected.has(category.key) ? 'checked' : ''}>
      ${category.title || category.label || category.key}
    </label>
  `).join('');
}

function collectImageDraftForm(form) {
  const formData = new FormData(form);
  const requestedSlug = String(formData.get('slug') || '').trim();
  const destination = String(formData.get('imageDestination') || 'create-product');
  return {
    path: form.dataset.imagePath,
    destination,
    purpose: destination === 'existing-product' ? 'image-choice' : destination === 'create-product' ? 'new-product' : 'not-product',
    imageRole: String(formData.get('imageRole') || 'main'),
    subjectIdentity: String(formData.get('subjectIdentity') || '').trim(),
    title: String(formData.get('title') || '').trim(),
    slug: String(form.dataset.productSlug || (requestedSlug ? makeSlug(requestedSlug) : '')),
    description: String(formData.get('description') || '').trim(),
    funFact: String(formData.get('funFact') || '').trim(),
    originalHeight: String(formData.get('originalHeight') || '').trim(),
    priceOverride: String(formData.get('priceOverride') || '').trim(),
    backgroundImage: String(formData.get('backgroundImage') || IMAGE_IMPORT_DEFAULT_BACKGROUND),
    categories: productCategoriesWithRequiredMainCollections(formData.getAll('categories')),
    parentProductSlug: String(formData.get('parentProductSlug') || ''),
    imageChoiceLabel: String(formData.get('imageChoiceLabel') || '').trim(),
    selectedPreviewImage: String(formData.get('selectedPreviewImage') || form.dataset.imagePath || ''),
    status: String(form.dataset.draftStatus || 'draft'),
    savedForLater: form.dataset.savedForLater === 'true'
  };
}

function setImageDraftActionStatus(form, message, state = '') {
  const status = form?.querySelector('[data-image-draft-status]');
  if (!status) return;
  status.textContent = message || '';
  status.dataset.state = state;
}

const imageBoxHistoryByPath = new Map();

function imageBoxFormSnapshot(form) {
  const values = {};
  [...(form?.elements || [])].forEach((field) => {
    if (!field.name || field.matches('button, [type="file"]')) return;
    if (field.type === 'checkbox') {
      values[field.name] ||= [];
      if (field.checked) values[field.name].push(field.value);
      return;
    }
    if (field.type === 'radio') {
      if (field.checked) values[field.name] = field.value;
      else if (!(field.name in values)) values[field.name] = '';
      return;
    }
    values[field.name] = field.value;
  });
  return values;
}

function imageBoxSnapshotsEqual(left, right) {
  return JSON.stringify(left || {}) === JSON.stringify(right || {});
}

function applyImageBoxFormSnapshot(form, snapshot) {
  if (!form || !snapshot) return;
  form.dataset.applyingHistory = 'true';
  [...form.elements].forEach((field) => {
    if (!field.name || !(field.name in snapshot) || field.matches('button, [type="file"]')) return;
    if (field.type === 'checkbox') field.checked = snapshot[field.name].includes(field.value);
    else if (field.type === 'radio') field.checked = snapshot[field.name] === field.value;
    else field.value = snapshot[field.name];
  });
  updateImageDraftDestination(form);
  updateImageImportPreview(form);
  delete form.dataset.applyingHistory;
}

function updateImageBoxHistoryButtons(form) {
  const history = imageBoxHistoryByPath.get(form?.dataset.imagePath);
  const undo = form?.querySelector('[data-image-box-undo]');
  const redo = form?.querySelector('[data-image-box-redo]');
  if (undo) undo.disabled = !history?.undo.length;
  if (redo) redo.disabled = !history?.redo.length;
}

function setImageBoxDirtyState(form, dirty) {
  if (!form) return;
  form.dataset.imageBoxDirty = String(Boolean(dirty));
  if (dirty) setImageDraftActionStatus(form, 'UNSAVED CHANGES', 'unsaved');
  updateImageBoxHistoryButtons(form);
}

function initializeImageBoxHistory(form, saved = false) {
  const current = imageBoxFormSnapshot(form);
  imageBoxHistoryByPath.set(form.dataset.imagePath, {
    saved: saved ? structuredClone(current) : null,
    current: structuredClone(current),
    undo: [],
    redo: []
  });
  setImageBoxDirtyState(form, !saved);
}

function recordImageBoxChange(form) {
  if (!form || form.dataset.applyingHistory === 'true') return;
  const history = imageBoxHistoryByPath.get(form.dataset.imagePath);
  if (!history) return initializeImageBoxHistory(form, false);
  const next = imageBoxFormSnapshot(form);
  if (imageBoxSnapshotsEqual(history.current, next)) return;
  history.undo.push(structuredClone(history.current));
  history.current = structuredClone(next);
  history.redo = [];
  setImageBoxDirtyState(form, !history.saved || !imageBoxSnapshotsEqual(history.saved, next));
}

function undoImageBoxChange(form) {
  const history = imageBoxHistoryByPath.get(form?.dataset.imagePath);
  if (!history?.undo.length) return false;
  history.redo.push(structuredClone(history.current));
  history.current = history.undo.pop();
  applyImageBoxFormSnapshot(form, history.current);
  setImageBoxDirtyState(form, !history.saved || !imageBoxSnapshotsEqual(history.saved, history.current));
  return true;
}

function redoImageBoxChange(form) {
  const history = imageBoxHistoryByPath.get(form?.dataset.imagePath);
  if (!history?.redo.length) return false;
  history.undo.push(structuredClone(history.current));
  history.current = history.redo.pop();
  applyImageBoxFormSnapshot(form, history.current);
  setImageBoxDirtyState(form, !history.saved || !imageBoxSnapshotsEqual(history.saved, history.current));
  return true;
}

function markImageBoxSaved(form) {
  const snapshot = imageBoxFormSnapshot(form);
  imageBoxHistoryByPath.set(form.dataset.imagePath, {
    saved: structuredClone(snapshot), current: structuredClone(snapshot), undo: [], redo: []
  });
  form.dataset.imageBoxDirty = 'false';
  setImageDraftActionStatus(form, 'DRAFT SAVED — PRIVATE · NOT ON WEBSITE · CLICK SAVE LIVE', 'success');
  updateImageBoxHistoryButtons(form);
}

function setImageDraftActionsBusy(form, busy) {
  form?.querySelectorAll('[data-image-import-action]').forEach((button) => {
    button.disabled = busy || !imageImportReady;
  });
}

function ensureImageImportReady(form) {
  if (imageImportReady) return true;
  setImageDraftActionStatus(form, 'Image Import Center is still loading your authenticated Admin state. Please wait.', 'error');
  setStatus('Image Import Center is not ready. Wait for Admin authorization and Supabase state to finish loading.');
  return false;
}

async function saveImageDraftForm(form, options = {}) {
  if (!ensureImageImportReady(form)) return false;
  const drafts = readImageDraftEdits();
  const baseDraft = drafts[form.dataset.imagePath];
  const draft = collectImageDraftForm(form);
  draft.status = options.status || 'draft';
  draft.savedForLater = options.savedForLater === true;
  draft.updatedAt = new Date().toISOString();
  setImageDraftActionsBusy(form, true);
  setImageDraftActionStatus(form, 'Saving privately…');
  const result = await saveAdminImageDraftPatch(form.dataset.imagePath, draft, baseDraft);
  setImageDraftActionsBusy(form, false);
  if (!result.ok) {
    setImageDraftActionStatus(form, adminLastSaveError || 'Draft was not saved.', 'error');
    return false;
  }
  form.dataset.draftStatus = draft.status;
  form.dataset.savedForLater = String(draft.savedForLater);
  setImageDraftActionStatus(form, draft.savedForLater ? 'Saved for later.' : 'Draft saved privately.', 'success');
  if (!options.quiet) setStatus(draft.savedForLater ? 'Image draft saved for later.' : 'Unpublished image draft saved privately.');
  renderImageImportPending();
  return true;
}

function imageImportProductOperation(parent, updatedProduct) {
  if (newAdminArchitectureEnabled()) {
    return {
      type: 'record', collectionKey: 'products', entryKey: parent.slug,
      baseRecord: readAdminProducts()[parent.slug] || parent, patch: updatedProduct
    };
  }
  const customProducts = readCustomProducts();
  const customProduct = customProducts.find((product) => product.slug === parent.slug);
  if (customProduct) {
    return {
      type: 'record', collectionKey: 'customProducts', identityKey: 'slug', entryKey: parent.slug,
      baseRecord: customProduct, patch: updatedProduct
    };
  }
  return {
    type: 'record', collectionKey: 'products', entryKey: parent.slug,
    baseRecord: readAdminProducts()[parent.slug] || {}, patch: updatedProduct
  };
}

function importedImageChoice(draft, parent) {
  return {
    label: draft.imageChoiceLabel || IMAGE_IMPORT_ROLES.find(([key]) => key === draft.imageRole)?.[1] || 'Alternate image',
    image: draft.path,
    role: draft.imageRole
  };
}

function buildImageBoxNormalizedProduct(draft, existingProduct = null, approvalStatus = 'draft') {
  if (!existingProduct) {
    return buildNewProductRecord({
      slug: draft.slug, title: draft.title, description: draft.description, funFact: draft.funFact,
      cutoutImage: draft.path, backgroundImage: draft.backgroundImage, originalHeight: draft.originalHeight,
      priceOverride: draft.priceOverride, categories: draft.categories, visible: draft.categories.length > 0,
      displayOverrides: {}, approvalStatus
    });
  }
  const price = draft.priceOverride === '' ? null : Number(draft.priceOverride);
  return {
    title: draft.title,
    description: draft.description,
    funFact: draft.funFact,
    cutoutImage: draft.path,
    backgroundImage: draft.backgroundImage,
    originalHeight: String(parseAdminHeight(draft.originalHeight) || adminDefaultMerchandiseHeight()),
    priceOverride: Number.isFinite(price) && price >= 0 ? price : null,
    categories: [...new Set(draft.categories)],
    categoryOrder: Object.fromEntries(draft.categories.map((category) => [category, Number(existingProduct.categoryOrder?.[category] ?? 999)])),
    visible: draft.categories.length > 0,
    updatedAt: new Date().toISOString(),
    draftStatus: approvalStatus === 'approved' ? 'ready' : 'draft',
    approvalStatus
  };
}

function missingImageBoxMainCollectionAssignments(categoryKeys = []) {
  const selected = new Set(categoryKeys || []);
  const categories = readAdminCategories();
  return [...selected].flatMap((key) => {
    const child = categories[key];
    if (!child?.parentKey || selected.has(child.parentKey)) return [];
    return [{ child: child.title || child.key, parent: categories[child.parentKey]?.title || child.parentKey }];
  });
}

async function configureImageDraft(form, approvalStatus = 'draft') {
  if (!ensureImageImportReady(form)) return false;
  const draft = collectImageDraftForm(form);
  if (draft.destination === 'save-later') return saveImageDraftForm(form, { savedForLater: true });
  if (draft.destination === 'ignore') {
    await ignoreImageDraft(draft.path, form);
    return true;
  }
  const operations = [];
  const baseDrafts = readImageDraftEdits();
  const baseDraft = baseDrafts[draft.path];
  let resultType = draft.destination;
  let resultSlug = '';
  setImageDraftActionsBusy(form, true);
  setImageDraftActionStatus(form, 'Applying assignment privately…');
  try {
    if (draft.destination === 'existing-product') {
      const parent = effectiveAdminProduct(draft.parentProductSlug);
      if (!parent) throw new Error('Select the existing product this image belongs to.');
      const owner = findProductImageOwner(draft.path);
      if (owner && owner.slug !== parent.slug) throw new Error(`That image is already assigned to ${owner.title} (${owner.slug}).`);
      let imageChoices = normalizeImageChoices(parent.imageChoices);
      const updated = {};
      if (draft.imageRole === 'main') {
        if (parent.cutoutImage && parent.cutoutImage !== draft.path && !window.confirm(`Replace the Main Image for ${parent.title}? The current Main Image will move to Image Choices and no file will be deleted.`)) {
          throw new Error('Main Image replacement canceled.');
        }
        imageChoices = imageChoices.filter((choice) => choice.image !== draft.path);
        if (parent.cutoutImage && parent.cutoutImage !== draft.path && !imageChoices.some((choice) => choice.image === parent.cutoutImage)) {
          imageChoices.push({ label: 'Previous Main Image', image: parent.cutoutImage, role: 'image-choice' });
        }
        updated.cutoutImage = draft.path;
        updated.imageChoices = imageChoices;
      } else if (draft.imageRole === 'background') {
        if (parent.backgroundImage && parent.backgroundImage !== draft.path && !window.confirm(`Replace the Background for ${parent.title}? The physical background image will not be deleted.`)) {
          throw new Error('Background replacement canceled.');
        }
        updated.backgroundImage = draft.path;
      } else {
        if (!imageChoices.some((choice) => choice.image === draft.path)) {
          updated.imageChoices = [...imageChoices, importedImageChoice(draft, parent)];
        }
      }
      for (const field of ['title', 'description', 'funFact']) {
        if (draft[field] !== '' && draft[field] !== parent[field]) updated[field] = draft[field];
      }
      updated.updatedAt = new Date().toISOString();
      updated.draftStatus = approvalStatus === 'draft' ? 'draft' : 'ready';
      updated.approvalStatus = approvalStatus;
      operations.push(imageImportProductOperation(parent, updated));
      resultSlug = parent.slug;
    } else if (draft.destination === 'create-product') {
      draft.slug = draft.slug || makeSlug(draft.title);
      if (!draft.title || !draft.slug) throw new Error('Add a title first. The product ID will be generated automatically.');
      const missingParents = missingImageBoxMainCollectionAssignments(draft.categories);
      if (missingParents.length) {
        throw new Error(`${missingParents[0].child} also requires its Main Collection ${missingParents[0].parent}. Check both assignments so customers can find this standee.`);
      }
      draft.originalHeight = String(parseAdminHeight(draft.originalHeight) || adminDefaultMerchandiseHeight());
      const previousSlug = String(baseDraft?.resultType === 'create-product' ? baseDraft.resultSlug || '' : '');
      const existingDraftProduct = previousSlug && previousSlug === draft.slug ? effectiveAdminProduct(previousSlug) : null;
      if (!existingDraftProduct && allAdminProducts().some((product) => product.slug === draft.slug)) throw new Error('That slug already belongs to another product or card.');
      const owner = findProductImageOwner(draft.path);
      if (owner && owner.slug !== existingDraftProduct?.slug) throw new Error(`That image is already assigned to ${owner.title} (${owner.slug}).`);
      if (existingDraftProduct) {
        operations.push(imageImportProductOperation(existingDraftProduct, buildImageBoxNormalizedProduct(draft, existingDraftProduct, approvalStatus)));
      } else {
        const product = buildImageBoxNormalizedProduct(draft, null, approvalStatus);
        operations.push(newProductRecordOperation(product));
      }
      resultSlug = draft.slug;
    } else {
      throw new Error('Image Box can only create a Product / Standee or add an image to an existing Product / Standee.');
    }

    operations.push({
      type: 'membership', collectionKey: 'configuredImagePaths', entryKey: draft.path,
      present: true, baseValues: readImageDraftPaths('configuredImagePaths')
    });
    operations.push({
      type: 'record', collectionKey: 'imageDrafts', entryKey: draft.path, baseRecord: baseDraft,
      patch: {
      ...draft,
      status: 'completed',
      savedForLater: false,
      resultType,
      resultSlug,
      lastError: '',
      updatedAt: new Date().toISOString()
      }
    });
    const result = await saveAdminCollectionOperations(operations);
    if (!result.ok) throw new Error(adminLastSaveError || 'Supabase did not save the assignment.');
    form.dataset.productSlug = resultSlug;
    form.dataset.draftStatus = 'completed';
    form.dataset.savedForLater = 'false';
    setImageDraftActionsBusy(form, false);
    renderAdminProducts();
    setImageDraftActionStatus(form, 'DRAFT SAVED — PRIVATE · NOT ON WEBSITE · CLICK SAVE LIVE', 'success');
    setStatus('DRAFT SAVED — PRIVATE. Customers cannot see it yet. Click Save Live to add it to its selected customer Collections.');
  } catch (error) {
    setImageDraftActionsBusy(form, false);
    setImageDraftActionStatus(form, `SAVE FAILED — ${error.message || 'Could not apply this image assignment.'}`, 'error');
    setStatus(error.message || 'Could not apply this image assignment.');
    return false;
  }
  return true;
}

async function saveImageBoxProductDraft(form) {
  if (form._imageBoxSavePromise) return form._imageBoxSavePromise;
  form._imageBoxSavePromise = (async () => {
    const saved = await configureImageDraft(form, 'draft');
    if (!saved) return false;
    const product = effectiveAdminProduct(form.dataset.productSlug);
    if (product && collectImageDraftForm(form).destination === 'create-product') {
      for (const fieldName of ['title', 'description', 'funFact', 'originalHeight', 'backgroundImage', 'priceOverride']) {
        const field = form.elements.namedItem(fieldName);
        if (field && 'value' in field) field.value = product[fieldName] ?? '';
      }
      const categories = new Set(product.categories || []);
      form.querySelectorAll('[name="categories"]').forEach((input) => { input.checked = categories.has(input.value); });
      updateImageImportPreview(form);
    }
    markImageBoxSaved(form);
    renderImageImportPending();
    return true;
  })();
  try {
    return await form._imageBoxSavePromise;
  } finally {
    form._imageBoxSavePromise = null;
  }
}

async function openProductEditorFromImageInbox(form) {
  if (!await saveImageBoxProductDraft(form)) return false;
  const slug = form.dataset.productSlug || collectImageDraftForm(form).parentProductSlug;
  if (!slug || !effectiveAdminProduct(slug)) {
    setImageDraftActionStatus(form, 'Could not open Product Editor because the saved product was not found.', 'error');
    return false;
  }
  openedProductEditors.add(slug);
  window.location.hash = 'products';
  renderAdminProducts();
  document.querySelector(`[data-product-summary="${CSS.escape(slug)}"] .admin-product-card`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  setStatus('Draft Saved. Opened the same normalized product in Product Editor.');
  return true;
}

async function handleImageInboxAction(form, action) {
  if (action === 'save') return saveImageBoxProductDraft(form);
  if (action === 'continue') return openProductEditorFromImageInbox(form);
  if (action !== 'publish') return false;
  if (!await saveImageBoxProductDraft(form)) {
    setImageDraftActionStatus(form, 'SAVE FAILED — WEBSITE NOT CHANGED. Latest changes could not be saved privately.', 'error');
    return false;
  }
  const draft = collectImageDraftForm(form);
  const latestDraft = normalizeImageImportDraft(readImageDraftEdits()[draft.path] || draft);
  const slug = form.dataset.productSlug || latestDraft.resultSlug || draft.parentProductSlug;
  const product = effectiveAdminProduct(slug);
  if (!product) {
    setImageDraftActionStatus(form, 'SAVE FAILED — WEBSITE NOT CHANGED. The saved normalized Product / Standee was not found.', 'error');
    return false;
  }
  const status = form.querySelector('[data-image-draft-status]');
  setImageDraftActionsBusy(form, true);
  setImageDraftActionStatus(form, 'SAVING LIVE…', 'publishing');
  try {
    const published = await publishSavedProductBySlug(slug, product.title || slug, status);
    if (published && status?.dataset.state === 'published') {
      markImageBoxSaved(form);
      setImageDraftActionStatus(form, 'LIVE', 'published');
    }
    return published;
  } finally {
    setImageDraftActionsBusy(form, false);
    updateImageBoxHistoryButtons(form);
  }
}

async function ignoreImageDraft(path, form) {
  if (!ensureImageImportReady(form)) return;
  setImageDraftActionsBusy(form, true);
  setImageDraftActionStatus(form, 'Saving ignored inventory state…');
  const drafts = readImageDraftEdits();
  const ignoredImagePaths = readImageDraftPaths('ignoredImagePaths');
  const result = await saveAdminCollectionOperations([
    { type: 'record', collectionKey: 'imageDrafts', entryKey: path, baseRecord: drafts[path], remove: true },
    { type: 'membership', collectionKey: 'ignoredImagePaths', entryKey: path, present: true, baseValues: ignoredImagePaths }
  ]);
  if (!result.ok) {
    setImageDraftActionsBusy(form, false);
    setImageDraftActionStatus(form, adminLastSaveError || 'Could not ignore this image.', 'error');
    return;
  }
  renderImageDrafts();
  setStatus('Image marked as non-product inventory. The image file was not changed.');
}

async function deleteUnusedImageDraft(path, form) {
  if (!ensureImageImportReady(form) || !path) return;
  const confirmed = window.confirm(
    `Permanently delete this unused image from GitHub and the website?\n\n${path}\n\nThis cannot be undone from Admin. Deletion will be stopped automatically if any Product, Collection, live content, or storefront file still uses it.`
  );
  if (!confirmed) return;
  setImageDraftActionsBusy(form, true);
  setImageDraftActionStatus(form, 'Checking every reference before deletion…');
  try {
    const result = await callAdminPublisher({ action: 'delete-unused-image', path });
    imageDraftInventory = imageDraftInventory.filter((draft) => draft?.path !== path);
    repositoryImagePaths.delete(path);
    localOnlyImagePaths.delete(path);
    openedImageInboxItems.delete(path);
    imageBoxHistoryByPath.delete(path);
    renderImageDrafts();
    const commit = result.commitHash ? ` GitHub commit ${result.commitHash.slice(0, 7)}.` : '';
    setStatus(`IMAGE DELETED — ${path}.${commit} The website deployment is ${result.deploymentResult || 'queued'}.`);
  } catch (error) {
    setImageDraftActionsBusy(form, false);
    const detail = error?.responseBody?.error || error?.message || 'The image was not deleted.';
    setImageDraftActionStatus(form, `DELETE STOPPED — ${detail}`, 'error');
    setStatus(`DELETE STOPPED — ${detail}`);
  }
}

function updateImageDraftDestination(form) {
  const values = new FormData(form);
  const destination = String(values.get('imageDestination') || 'create-product');
  const role = String(values.get('imageRole') || 'main');
  form.querySelectorAll('[data-import-destinations]').forEach((section) => {
    section.hidden = !section.dataset.importDestinations.split(' ').includes(destination);
  });
  form.querySelectorAll('[data-import-roles]').forEach((section) => {
    section.hidden = !section.dataset.importRoles.split(' ').includes(role);
  });
  updateImageImportPreview(form);
}

function imageImportPreviewChoices(form) {
  const importedPath = form.dataset.imagePath;
  const parent = effectiveAdminProduct(form.querySelector('[name="parentProductSlug"]')?.value);
  const importRole = String(new FormData(form).get('imageRole') || 'main');
  const choices = [{
    label: 'Current selected image',
    image: importRole === 'background' && parent?.cutoutImage ? parent.cutoutImage : importedPath,
    ...(importRole === 'background' ? { stage: importedPath } : {}),
    role: importRole,
    identity: importedPath
  }];
  if (parent?.cutoutImage && parent.cutoutImage !== importedPath) choices.push({ label: 'Main Image', image: parent.cutoutImage, role: 'main' });
  normalizeImageChoices(parent?.imageChoices).forEach((choice) => {
    const identity = choice.role === 'background' && choice.stage ? choice.stage : choice.image;
    if (!choices.some((item) => (item.identity || item.image) === identity)) choices.push({ ...choice, identity });
  });
  return choices;
}

function updateImageImportPreview(form) {
  const preview = form.querySelector('[data-image-import-preview]');
  const stage = form.querySelector('[data-image-import-stage]');
  const selectedInput = form.querySelector('[name="selectedPreviewImage"]');
  const gallery = form.querySelector('[data-image-import-choices]');
  const choices = imageImportPreviewChoices(form);
  const selected = choices.some((choice) => (choice.identity || choice.image) === selectedInput?.value) ? selectedInput.value : form.dataset.imagePath;
  const selectedChoice = choices.find((choice) => (choice.identity || choice.image) === selected) || choices[0];
  if (selectedInput) selectedInput.value = selected;
  if (preview) preview.src = selectedChoice.image;
  if (stage) stage.style.backgroundImage = `url("${selectedChoice.stage || form.querySelector('[name="backgroundImage"]')?.value || IMAGE_IMPORT_DEFAULT_BACKGROUND}")`;
  if (!gallery) return;
  gallery.innerHTML = choices.map((choice) => `
    <button type="button" class="${(choice.identity || choice.image) === selected ? 'active' : ''}" data-import-preview-image="${escapeAdminHtml(choice.identity || choice.image)}">
      <img src="${escapeAdminHtml(choice.stage || choice.image)}" alt="">
      <span>${escapeAdminHtml(choice.label || 'Image choice')}</span>
      <small>${escapeAdminHtml(IMAGE_IMPORT_ROLES.find(([key]) => key === choice.role)?.[1] || choice.role || 'Alternate Image')}</small>
    </button>
  `).join('');
  gallery.querySelectorAll('[data-import-preview-image]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedInput.value = button.dataset.importPreviewImage;
      updateImageImportPreview(form);
      recordImageBoxChange(form);
    });
  });
}

function imageBoxShortcutUsesNativeEditing(event) {
  return Boolean(event.target?.matches?.('input:not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]'));
}

function bindImageBoxGlobalSafeguards() {
  if (document.documentElement.dataset.imageBoxSafeguardsBound === 'true') return;
  document.documentElement.dataset.imageBoxSafeguardsBound = 'true';
  window.addEventListener('beforeunload', (event) => {
    if (!document.querySelector('.admin-image-draft[data-image-box-dirty="true"]')) return;
    event.preventDefault();
    event.returnValue = '';
  });
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    const dirty = document.querySelector('.admin-image-draft[data-image-box-dirty="true"]');
    if (!link || !dirty || link.closest('.admin-image-draft')) return;
    if (window.confirm('You have unsaved Image Box changes. Leave without saving?')) return;
    event.preventDefault();
  }, true);
}

function renderImageDrafts() {
  const container = document.getElementById('adminImageDrafts');
  if (!container) return;
  const edits = readImageDraftEdits();
  const hiddenPaths = new Set([
    ...readImageDraftPaths('dismissedImageDrafts'),
    ...readImageDraftPaths('configuredImagePaths'),
    ...readImageDraftPaths('ignoredImagePaths')
  ]);
  effectiveAdminProducts().forEach((product) => {
    if (product.cutoutImage) hiddenPaths.add(product.cutoutImage);
    if (product.backgroundImage) hiddenPaths.add(product.backgroundImage);
    normalizeImageChoices(product.imageChoices).forEach((choice) => {
      hiddenPaths.add(choice.image);
      if (choice.stage) hiddenPaths.add(choice.stage);
    });
  });
  Object.values(readAdminCategories()).forEach((category) => {
    [category?.card?.image, category?.card?.backgroundImage, category?.displaySettings?.backgroundImage].filter(Boolean).forEach((path) => hiddenPaths.add(path));
  });
  Object.values(readExtraImages()).filter(Boolean).forEach((path) => hiddenPaths.add(path));
  const drafts = imageDraftInventory.filter((draft) => draft?.path && (
    !hiddenPaths.has(draft.path) || openedImageInboxItems.has(draft.path)
  ));

  if (!drafts.length) {
    container.innerHTML = '<p class="admin-note">No new unassociated images are waiting for setup.</p>';
    return;
  }

  container.innerHTML = drafts.map((inventoryDraft) => {
    const workflowDraft = normalizeImageImportDraft({ ...inventoryDraft, ...(edits[inventoryDraft.path] || {}) });
    const normalizedProduct = workflowDraft.resultSlug ? effectiveAdminProduct(workflowDraft.resultSlug) : null;
    const storedDraft = normalizeImageImportDraft(normalizedProduct ? {
      ...workflowDraft,
      title: normalizedProduct.title || '',
      description: normalizedProduct.description || '',
      funFact: normalizedProduct.funFact || '',
      originalHeight: normalizedProduct.originalHeight || '',
      priceOverride: normalizedProduct.priceOverride ?? '',
      backgroundImage: normalizedProduct.backgroundImage || IMAGE_IMPORT_DEFAULT_BACKGROUND,
      categories: [...(normalizedProduct.categories || [])],
      parentProductSlug: workflowDraft.destination === 'existing-product' ? normalizedProduct.slug : workflowDraft.parentProductSlug,
      slug: workflowDraft.destination === 'create-product' ? normalizedProduct.slug : workflowDraft.slug
    } : workflowDraft);
    const selectedPreview = adminImageReferencePresentation(storedDraft.selectedPreviewImage);
    const background = adminImageReferencePresentation(storedDraft.backgroundImage, { background: true });
    const draft = {
      ...storedDraft,
      selectedPreviewImage: selectedPreview.valid ? storedDraft.selectedPreviewImage : storedDraft.path,
      backgroundImage: background.valid ? storedDraft.backgroundImage : IMAGE_IMPORT_DEFAULT_BACKGROUND
    };
    const normalizedProductSaved = Boolean(draft.resultSlug && effectiveAdminProduct(draft.resultSlug));
    const normalizedProductPublished = normalizedProductSaved && imageImportPublished(draft);
    if (!openedImageInboxItems.has(draft.path)) return `
      <article class="admin-image-inbox-summary" data-image-inbox-summary="${escapeAdminHtml(draft.path)}">
        <img src="${escapeAdminHtml(draft.path)}" alt="" loading="lazy">
        <div><strong>${escapeAdminHtml(draft.title || creationImageLabel(draft.path))}</strong><span>${escapeAdminHtml(creationImageLabel(draft.path))}</span></div>
        <button type="button" data-configure-image-inbox="${escapeAdminHtml(draft.path)}">Configure Image</button>
      </article>`;
    return `
      <form class="admin-product-card admin-image-draft" data-image-path="${escapeAdminHtml(draft.path)}" data-product-slug="${escapeAdminHtml(draft.resultSlug || '')}" data-draft-status="${escapeAdminHtml(draft.status)}" data-saved-for-later="${draft.savedForLater === true}" data-image-box-dirty="${normalizedProductSaved ? 'false' : 'true'}">
        <div class="admin-product-heading">
          <div><h3>Image Box — Create Product From Image</h3><p class="admin-note">Image Box creates or edits Product / Standee records and product images. It does not create Main Collections or Homepage Collection Cards.</p><p class="admin-note" data-image-draft-status data-state="${normalizedProductPublished ? 'published' : normalizedProductSaved ? 'success' : 'unsaved'}">${imageImportReady ? (normalizedProductPublished ? 'LIVE' : normalizedProductSaved ? 'DRAFT SAVED — PRIVATE · NOT ON WEBSITE · CLICK SAVE LIVE' : 'UNSAVED CHANGES') : 'Loading authenticated Admin state…'}</p></div>
          <div class="admin-card-actions">
            <button type="button" data-image-import-action data-back-to-image-inbox>Back to Image Inbox</button>
            <button type="button" data-image-import-action data-image-box-undo disabled>Undo</button>
            <button type="button" data-image-import-action data-image-box-redo disabled>Redo</button>
            <button type="button" data-image-import-action data-save-image-box ${imageImportReady ? '' : 'disabled'}>Save Draft — Private</button>
            <button type="button" data-image-import-action data-preview-image-import>Preview</button>
            <button class="admin-button admin-button-primary" type="button" data-image-import-action data-publish-image-box ${imageImportReady ? '' : 'disabled'}>Save Live — Show on Website</button>
            <button type="button" data-image-import-action data-continue-product-editor ${imageImportReady ? '' : 'disabled'}>Continue in Product Editor</button>
            <details class="admin-card-more-actions"><summary>More</summary><button type="button" data-image-import-action data-ignore-image ${imageImportReady ? '' : 'disabled'}>Ignore Image</button><button type="button" class="admin-danger-button" data-image-import-action data-delete-unused-image ${imageImportReady ? '' : 'disabled'}>Permanently Delete Unused Image</button></details>
          </div>
        </div>
        <div class="admin-product-layout">
          <div class="admin-image-import-preview">
            <div class="admin-card-preview" data-image-import-stage style="background-image:url('${escapeAdminHtml(draft.backgroundImage)}')"><img class="admin-preview-cutout admin-draft-preview" data-image-import-preview src="${escapeAdminHtml(draft.selectedPreviewImage)}" alt="Selected image preview"></div>
            <div class="admin-import-choice-gallery" data-image-import-choices></div>
          </div>
          <div class="admin-control-groups">
            <input name="selectedPreviewImage" type="hidden" value="${escapeAdminHtml(draft.selectedPreviewImage)}">
            <fieldset><legend>What do you want to do?</legend>
              ${IMAGE_IMPORT_DESTINATIONS.map(([key, label]) => `<label class="admin-radio-option"><input name="imageDestination" type="radio" value="${key}" ${draft.destination === key ? 'checked' : ''}> ${label}</label>`).join('')}
            </fieldset>
            <fieldset data-import-destinations="existing-product"><legend>What is this image?</legend>
              ${IMAGE_IMPORT_ROLES.map(([key, label]) => `<label class="admin-radio-option"><input name="imageRole" type="radio" value="${key}" ${draft.imageRole === key ? 'checked' : ''}> ${label}</label>`).join('')}
            </fieldset>
            <div data-import-destinations="create-product existing-product">
              <label>Who or what is this?<input name="subjectIdentity" type="text" value="${escapeAdminHtml(draft.subjectIdentity || '')}" placeholder="Example: Michael Jordan"></label>
              <label>Title<input name="title" type="text" value="${escapeAdminHtml(draft.title || '')}"></label>
              <label>Description<textarea name="description" rows="3">${escapeAdminHtml(draft.description || '')}</textarea></label>
              <label>Fun fact<textarea name="funFact" rows="2">${escapeAdminHtml(draft.funFact || '')}</textarea></label>
              <label data-import-destinations="create-product">Original height<input name="originalHeight" type="text" value="${escapeAdminHtml(formatEditableHeight(draft.originalHeight))}" placeholder="Example: 6 ft 6 in"><small>AI may suggest the commonly listed real-world height when it can identify the subject. Review it before saving.</small></label>
              <div class="admin-ai-actions" aria-label="Optional AI assistance">
                <button type="button" data-ai-suggest="fillAll">Fill Product Details with AI</button>
              </div>
              <p class="admin-note admin-ai-status" data-ai-status aria-live="polite"></p>
              <p class="admin-note">AI can help fill the title, description, fun fact, and original height. Review or edit every suggestion, then click Save Draft or Save Live. AI never saves or publishes automatically.</p>
              <label>Background
                <select name="backgroundImage">
                  <option value="${IMAGE_IMPORT_DEFAULT_BACKGROUND}" ${draft.backgroundImage === IMAGE_IMPORT_DEFAULT_BACKGROUND ? 'selected' : ''}>Clean stage</option>
                  <option value="images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg" ${draft.backgroundImage === 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg' ? 'selected' : ''}>Sci-fi stage</option>
                  <option value="images/CardBackgrounds/Herobackgroundparts-backgroundforimages.jpg" ${draft.backgroundImage === 'images/CardBackgrounds/Herobackgroundparts-backgroundforimages.jpg' ? 'selected' : ''}>Gold stage</option>
                  <option value="images/CardBackgrounds/FanBackgrounds-top-favorite-stage-premium.jpg" ${draft.backgroundImage === 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-premium.jpg' ? 'selected' : ''}>Premium stage</option>
                </select>
              </label>
              <fieldset data-import-destinations="create-product"><legend>Where should customers find this standee?</legend><p class="admin-note">Select its Main Collection, such as Sport Legends. If you also select a Subcollection such as Basketball, select both Sport Legends and Basketball.</p><div class="admin-category-options">${imageDraftCategoryMarkup(draft.categories || [])}</div></fieldset>
              <details class="admin-advanced-fields" data-import-destinations="create-product"><summary>Advanced</summary>
                <label>Generated product ID<input name="slug" type="text" value="${escapeAdminHtml(draft.slug || '')}" placeholder="Generated from title"></label>
                <label data-import-destinations="create-product">Price override (optional)<input name="priceOverride" type="number" min="0" step="0.01" value="${escapeAdminHtml(draft.priceOverride || '')}"></label>
                <label>Repository image path<input type="text" value="${escapeAdminHtml(draft.path)}" readonly></label>
              </details>
            </div>
            <div data-import-destinations="existing-product">
              ${parentProductPickerMarkup(draft.parentProductSlug || '')}
              <label data-import-roles="image-choice">Label<input name="imageChoiceLabel" type="text" value="${escapeAdminHtml(draft.imageChoiceLabel || '')}" placeholder="White Outfit, Black Outfit, Red Jersey, Alternate Pose"></label>
              <p class="admin-note">Choosing Main Image moves the current main image into Alternate Images; no physical file is deleted.</p>
            </div>
          </div>
        </div>
      </form>
    `;
  }).join('');

  container.querySelectorAll('[data-configure-image-inbox]').forEach((button) => {
    button.addEventListener('click', () => {
      openedImageInboxItems.add(button.dataset.configureImageInbox);
      renderImageDrafts();
      document.querySelector(`[data-image-path="${CSS.escape(button.dataset.configureImageInbox)}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  container.querySelectorAll('.admin-image-draft').forEach((form) => {
    bindParentProductPicker(form);
    updateImageDraftDestination(form);
    updateImageImportPreview(form);
    initializeImageBoxHistory(form, Boolean(form.dataset.productSlug && effectiveAdminProduct(form.dataset.productSlug)));
    bindImageBoxGlobalSafeguards();
    form.addEventListener('input', () => recordImageBoxChange(form));
    form.addEventListener('change', () => recordImageBoxChange(form));
    form.addEventListener('keydown', (event) => {
      const command = event.metaKey || event.ctrlKey;
      if (!command) return;
      const key = event.key.toLowerCase();
      if (key === 's') {
        event.preventDefault();
        handleImageInboxAction(form, 'save');
        return;
      }
      if (imageBoxShortcutUsesNativeEditing(event)) return;
      if (key === 'z' && event.shiftKey) {
        event.preventDefault();
        redoImageBoxChange(form);
      } else if (key === 'z') {
        event.preventDefault();
        undoImageBoxChange(form);
      } else if (key === 'y') {
        event.preventDefault();
        redoImageBoxChange(form);
      }
    });
    form.querySelectorAll('[name="imageDestination"]').forEach((input) => input.addEventListener('change', () => updateImageDraftDestination(form)));
    form.querySelector('[name="parentProductSlug"]')?.addEventListener('change', () => updateImageImportPreview(form));
    form.querySelectorAll('[name="imageRole"]').forEach((input) => input.addEventListener('change', () => {
      updateImageDraftDestination(form);
      updateImageImportPreview(form);
    }));
    form.querySelector('[name="backgroundImage"]')?.addEventListener('change', () => updateImageImportPreview(form));
    form.querySelector('[name="title"]')?.addEventListener('input', () => {
      const slug = form.querySelector('[name="slug"]');
      const generated = makeSlug(form.querySelector('[name="title"]').value);
      if (slug && (!slug.value || slug.value === slug.dataset.generatedValue)) slug.value = generated;
      if (slug) slug.dataset.generatedValue = slug.value;
    });
    form.querySelector('[data-image-box-undo]')?.addEventListener('click', () => undoImageBoxChange(form));
    form.querySelector('[data-image-box-redo]')?.addEventListener('click', () => redoImageBoxChange(form));
    form.querySelector('[data-back-to-image-inbox]')?.addEventListener('click', () => {
      if (!confirmEditorCanClose(form, 'Image Box')) return;
      openedImageInboxItems.delete(form.dataset.imagePath);
      renderImageDrafts();
      document.querySelector(`[data-image-inbox-summary="${CSS.escape(form.dataset.imagePath)}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    form.querySelector('[data-preview-image-import]')?.addEventListener('click', () => {
      updateImageImportPreview(form);
      setImageDraftActionStatus(form, form.dataset.imageBoxDirty === 'true' ? 'PREVIEW — UNSAVED CHANGES' : 'PREVIEW — DRAFT SAVED', 'preview');
    });
    form.querySelector('[data-save-image-box]')?.addEventListener('click', () => handleImageInboxAction(form, 'save'));
    form.querySelector('[data-publish-image-box]')?.addEventListener('click', () => handleImageInboxAction(form, 'publish'));
    form.querySelector('[data-continue-product-editor]')?.addEventListener('click', () => handleImageInboxAction(form, 'continue'));
    form.querySelector('[data-ignore-image]')?.addEventListener('click', () => ignoreImageDraft(form.dataset.imagePath, form));
    form.querySelector('[data-delete-unused-image]')?.addEventListener('click', () => deleteUnusedImageDraft(form.dataset.imagePath, form));
  });
  renderImageImportPending();
}

function imageImportPublished(draft) {
  const snapshot = adminPublishedBaseline || adminLastSuccessfulSnapshot;
  if (!snapshot || !['ready', 'completed'].includes(draft.status)) return false;
  if (draft.resultSlug) {
    const product = snapshot.products?.[draft.resultSlug];
    if (!product) return false;
    return product.cutoutImage === draft.path || normalizeImageChoices(product.imageChoices).some((choice) => choice.image === draft.path || choice.stage === draft.path);
  }
  return Object.values(snapshot.extraImages || snapshot.siteImages || {}).some((value) => (typeof value === 'string' ? value : value?.src) === draft.path);
}

function imageImportStatus(draft) {
  if (draft.lastError || draft.status === 'error') return 'Publish Failed';
  if (imageImportPublished(draft)) return 'Published';
  if (draft.savedForLater) return 'Draft';
  if (['ready', 'completed'].includes(draft.status)) return 'Unpublished Changes';
  return 'Draft';
}

function imageImportOpenUrl(draft) {
  if (!draft?.resultSlug) return '';
  const category = readAdminCategories()[draft.resultSlug];
  if (category?.page) return category.page;
  const product = effectiveAdminProduct(draft.resultSlug);
  const page = readAdminCategories()[product?.categories?.[0]]?.page || 'index.html';
  return `${page}#${draft.resultSlug}`;
}

function renderImageImportPending() {
  const container = document.getElementById('adminImagePendingChanges');
  if (!container) return;
  const drafts = Object.values(readImageDraftEdits()).map(normalizeImageImportDraft);
  if (!drafts.length) {
    container.innerHTML = '<p class="admin-note">No saved image-import changes yet.</p>';
    return;
  }
  container.innerHTML = drafts
    .sort((left, right) => String(right.updatedAt || '').localeCompare(String(left.updatedAt || '')))
    .map((draft) => {
      const status = imageImportStatus(draft);
      const openUrl = imageImportOpenUrl(draft);
      return `
        <article class="admin-image-pending-item" data-pending-image-path="${escapeAdminHtml(draft.path)}">
          <input type="checkbox" data-image-pending-select ${status === 'Published' ? 'disabled' : ''}>
          <img src="${escapeAdminHtml(draft.path)}" alt="">
          <span><strong>${escapeAdminHtml(draft.title || draft.imageChoiceLabel || draft.path.split('/').pop())}</strong><small>${escapeAdminHtml(draft.path)}</small></span>
          <span class="admin-image-status" data-status="${escapeAdminHtml(status.toLowerCase().replace(/\s+/g, '-'))}">${status}</span>
          ${openUrl ? `<a href="${escapeAdminHtml(openUrl)}" target="_blank" rel="noopener">Open on Website</a>` : ''}
        </article>
      `;
    }).join('');
}

async function saveSelectedImageImportsForLater() {
  const selected = [...document.querySelectorAll('[data-image-pending-select]:checked')]
    .map((input) => input.closest('[data-pending-image-path]')?.dataset.pendingImagePath)
    .filter(Boolean);
  if (!selected.length) {
    setStatus('Select at least one pending image first.');
    return;
  }
  const drafts = readImageDraftEdits();
  const operations = selected.flatMap((path) => drafts[path] ? [{
    type: 'record', collectionKey: 'imageDrafts', entryKey: path, baseRecord: drafts[path],
    patch: { savedForLater: true, status: drafts[path].status === 'ready' ? 'ready' : 'draft', updatedAt: new Date().toISOString() }
  }] : []);
  const result = await saveAdminCollectionOperations(operations);
  if (!result.ok) return;
  renderImageImportPending();
  setStatus(`${selected.length} image import${selected.length === 1 ? '' : 's'} saved for later.`);
}

function openSelectedImageDraft() {
  const selected = document.querySelector('[data-image-pending-select]:checked');
  const path = selected?.closest('[data-pending-image-path]')?.dataset.pendingImagePath;
  if (path) {
    openedImageInboxItems.add(path);
    renderImageDrafts();
  }
  const form = path ? [...document.querySelectorAll('.admin-image-draft')].find((item) => item.dataset.imagePath === path) : null;
  if (!form) {
    setStatus('That saved draft is already assigned. Open its product from Products to continue.');
    return;
  }
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function publishImageImports(mode) {
  const drafts = Object.values(readImageDraftEdits()).map(normalizeImageImportDraft);
  const requestedPaths = mode === 'all'
    ? drafts.filter((draft) => !draft.savedForLater && imageImportStatus(draft) === 'Unpublished Changes').map((draft) => draft.path)
    : [...document.querySelectorAll('[data-image-pending-select]:checked')]
      .map((input) => input.closest('[data-pending-image-path]')?.dataset.pendingImagePath)
      .filter((path) => drafts.some((draft) => draft.path === path && imageImportStatus(draft) === 'Unpublished Changes'));
  const selectedProductSlugs = new Set(drafts.filter((draft) => requestedPaths.includes(draft.path)).map((draft) => draft.resultSlug).filter(Boolean));
  const selectedPaths = drafts
    .filter((draft) => !draft.savedForLater && imageImportStatus(draft) === 'Unpublished Changes')
    .filter((draft) => requestedPaths.includes(draft.path) || selectedProductSlugs.has(draft.resultSlug))
    .map((draft) => draft.path);
  if (!selectedPaths.length) {
    setStatus('No unpublished image imports are selected.');
    return;
  }
  const selectedDrafts = drafts.filter((draft) => selectedPaths.includes(draft.path));
  const reviewItems = architectureReviewItems();
  const changeIds = new Set();
  selectedDrafts.forEach((draft) => {
    if (draft.resultSlug) {
      if (readAdminProducts()[draft.resultSlug]) changeIds.add(`product:${draft.resultSlug}`);
    }
  });
  const selectedChanges = reviewItems.filter((item) => changeIds.has(item.id) && item.approved);
  if (!selectedChanges.length) {
    setStatus('The selected images are not attached to a Ready Product / Standee. Mark the related product Ready first.');
    return;
  }
  prepareSelectedPublish(selectedChanges);
}

async function loadPublicRepositoryImagePaths() {
  const response = await fetch(PUBLIC_GITHUB_IMAGE_TREE_URL, { headers: { Accept: 'application/vnd.github+json' } });
  if (!response.ok) throw new Error(`GitHub image inventory returned HTTP ${response.status}.`);
  const tree = await response.json();
  if (tree?.truncated) throw new Error('GitHub image inventory was truncated.');
  const paths = (Array.isArray(tree?.tree) ? tree.tree : [])
    .filter((entry) => entry?.type === 'blob' && validatePublishImagePath(String(entry?.path || '')))
    .map((entry) => entry.path)
    .sort((left, right) => left.localeCompare(right));
  return preferOrganizedRepositoryImagePaths(paths);
}

async function loadImageDraftInventory({ renderInbox = true } = {}) {
  try {
    const localAdmin = ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
    if (localAdmin) {
      try {
        const response = await fetch('/api/local-image-inventory', { cache: 'no-store' });
        if (!response.ok) throw new Error('The local image inventory endpoint is unavailable.');
        const inventory = await response.json();
        const localPaths = Array.isArray(inventory.images) ? inventory.images : [];
        const remotePaths = Array.isArray(inventory.repositoryImages) ? inventory.repositoryImages : [];
        repositoryImagePaths = new Set(remotePaths);
        localOnlyImagePaths = new Set(localPaths.filter((path) => !repositoryImagePaths.has(path)));
        imageDraftInventory = localPaths.map((path) => ({ path }));
        imageInventorySource = 'local';
      } catch (localError) {
        const paths = await loadPublicRepositoryImagePaths();
        repositoryImagePaths = new Set(paths);
        localOnlyImagePaths = new Set();
        imageDraftInventory = paths.map((path) => ({ path }));
        imageInventorySource = 'github';
        setStatus(`The local image scanner is unavailable, so Admin is showing every deployed repository image. Start serve-local-admin.py to include uncommitted local images. ${localError?.message || localError}`);
      }
    } else {
      let paths = [];
      try {
        paths = await loadPublicRepositoryImagePaths();
      } catch (githubError) {
        const inventory = await callAdminPublisher({ action: 'image-inventory' });
        paths = preferOrganizedRepositoryImagePaths(Array.isArray(inventory.images) ? inventory.images : []);
        setStatus(`Public repository image list was unavailable, so Admin used the protected inventory fallback. ${githubError?.message || githubError}`);
      }
      repositoryImagePaths = new Set(paths);
      localOnlyImagePaths = new Set();
      imageDraftInventory = paths.map((path) => ({ path }));
      imageInventorySource = 'github';
    }
  } catch (error) {
    try {
      const response = await fetch('product-drafts.json', { cache: 'no-store' });
      imageDraftInventory = response.ok ? await response.json() : [];
      repositoryImagePaths = new Set(imageDraftInventory.map((entry) => entry?.path).filter(Boolean));
      localOnlyImagePaths = new Set();
      imageInventorySource = 'fallback';
      setStatus(`Automatic image inventory is unavailable; showing the legacy read-only list. ${error?.message || error}`);
    } catch (_fallbackError) {
      imageDraftInventory = [];
    }
  }
  if (renderInbox) renderImageDrafts();
  populateCreationImagePickers(document.getElementById('createProductForm'));
  imageInventoryLoaded = true;
  if (document.getElementById('collectionFolderProductImporter')?.open) renderCollectionFolderProductImporter();
}

function downloadAdminJson(filename, value) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 500);
}

async function setAdminArchitectureEnabled(enabled) {
  const architecture = await adminArchitecturePromise;
  let latest = await fetchAuthoritativeAdminGlobal();
  if (enabled) {
    const verified = await verifyStoredAdminArchitectureBackup();
    if (!verified.ok) throw new Error(`Activation blocked: ${verified.errors.join(' ')}`);
    latest = { edits: verified.globalRow.edits, revision: Number(verified.globalRow.revision) || 0 };
    const verification = latest.edits?.[architecture.ADMIN_ARCHITECTURE_VERIFICATION_KEY];
    const migration = latest.edits?.[architecture.ADMIN_ARCHITECTURE_MIGRATION_KEY];
    if (verification?.verified !== true || verification.checksum !== verified.checksum) throw new Error('Activation blocked because backup verification is incomplete.');
    if (migration?.version !== 1 || migration.backupChecksum !== verified.checksum) throw new Error('Activation blocked because migration preparation has not completed for this backup.');
    if (architecture.migrationLockActive(latest.edits?.[architecture.ADMIN_ARCHITECTURE_LOCK_KEY])) throw new Error('Activation blocked while another Admin tab is preparing migration data.');
  }
  const feature = {
    ...architecture.architectureFeature(latest.edits),
    enabled: Boolean(enabled),
    installedAt: latest.edits?.[architecture.ADMIN_ARCHITECTURE_FEATURE_KEY]?.installedAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  const { data, error } = await getAdminClient().rpc('save_site_edits', {
    p_page_key: 'admin-global', p_edits: { [architecture.ADMIN_ARCHITECTURE_FEATURE_KEY]: feature },
    p_expected_revision: latest.revision, p_replace: false
  });
  if (error) throw error;
  adminLiveSettings = data?.edits || { ...latest.edits, [architecture.ADMIN_ARCHITECTURE_FEATURE_KEY]: feature };
  adminLiveRevision = Number(data?.revision) || latest.revision + 1;
  announceAdminSave('admin-global', adminLiveRevision, [architecture.ADMIN_ARCHITECTURE_FEATURE_KEY]);
  adminArchitectureState = await buildAdminArchitectureState(adminLiveSettings);
  setupAdminArchitectureWorkspace();
  setupAdminCreationWorkspace();
  renderAdminProducts();
  renderPublishSummary();
  renderAdminDashboard();
  return true;
}

async function restoreAdminArchitectureBackup() {
  const architecture = await adminArchitecturePromise;
  await loadAdminRecoveryState();
  const latest = await fetchAuthoritativeAdminGlobal();
  const backup = adminLiveSettings?.[architecture.ADMIN_ARCHITECTURE_BACKUP_KEY]
    || latest.edits?.[architecture.ADMIN_ARCHITECTURE_BACKUP_KEY];
  if (!backup?.recoveryOnly || !backup.adminGlobal || !Array.isArray(backup.siteEdits)) throw new Error('The migration backup is unavailable or invalid.');
  if (!window.confirm('Restore the recovery backup and switch back to the old Admin readers? Current normalized data will remain in the recovery export but active Admin state will be replaced.')) return false;
  const restoredGlobal = {
    ...structuredClone(backup.adminGlobal),
    [architecture.ADMIN_ARCHITECTURE_FEATURE_KEY]: { ...architecture.architectureFeature(latest.edits), enabled: false, updatedAt: new Date().toISOString() }
  };
  const { error } = await getAdminClient().rpc('save_site_edits', {
    p_page_key: 'admin-global', p_edits: restoredGlobal,
    p_expected_revision: latest.revision, p_replace: true
  });
  if (error) throw error;
  for (const row of backup.siteEdits.filter((row) => row.page_key && row.page_key !== 'admin-global')) {
    const { data: current, error: loadError } = await getAdminClient().from('site_edits').select('revision').eq('page_key', row.page_key).maybeSingle();
    if (loadError) throw loadError;
    const { error: pageError } = await getAdminClient().rpc('save_site_edits', {
      p_page_key: row.page_key, p_edits: row.edits || {}, p_expected_revision: Number(current?.revision) || 0, p_replace: true
    });
    if (pageError) throw pageError;
  }
  window.location.reload();
  return true;
}

function renderAdminDashboard() {
  const container = document.getElementById('adminDashboardSummary');
  if (!container) return;
  const conflicts = adminLiveSettings?.adminArchitectureMigrationV2?.productPageOverrides;
  const privateProducts = Object.values(readAdminProducts());
  const products = effectiveAdminProducts();
  const history = getAdminLiveValue('publishHistory', []);
  const comparisonContext = {
    globalDisplaySettings: adminPublishedBaseline?.globalDisplaySettings || {},
    categorySettings: adminPublishedBaseline?.categorySettings || {}
  };
  const productChangeCount = Object.entries(readAdminProducts()).filter(([slug, product]) => !adminStateUtils.semanticProductEqual(
    adminPublishedBaseline?.products?.[slug] || null,
    publishableProduct(product, readArchivedProducts().includes(slug)),
    comparisonContext
  )).length;
  const available = (value) => value === undefined || value === null || value === '' ? 'Not available' : value;
  const cards = [
    { title: 'Products', value: products.length, note: 'Published products and private product records.', href: '#products' },
    { title: 'Drafts', value: privateProducts.filter((item) => item.approvalStatus === 'draft' || item.draftStatus === 'draft').length, note: 'Saved privately; customers cannot see these changes.', href: '#products' },
    { title: 'Unpublished Changes', value: productChangeCount, note: 'Meaningful product changes that are not live yet.', href: '#products' },
    { title: 'Orders / Offers', value: adminCommerceLoaded ? 'Loaded' : 'Open', note: 'Customer orders and offers requiring normal attention.', href: '#orders' },
    { title: 'Recent Publications', value: history.length, note: adminPublishedFileState.publishedAt ? `Last: ${new Date(adminPublishedFileState.publishedAt).toLocaleDateString()}` : 'No publication recorded yet.', href: '#advanced' },
    { title: 'Errors', value: (adminLastSaveError ? 1 : 0) + (adminLatestPublishError ? 1 : 0) + (conflicts?.conflicts?.length || 0) + (conflicts?.unsupported?.length || 0), note: 'Save, publish, or conflict errors requiring attention.', href: '#advanced' }
  ];
  container.innerHTML = cards.map((card) => `<a class="admin-dashboard-card" href="${card.href}"><span class="admin-dashboard-card-title">${escapeAdminHtml(card.title)}</span><strong>${escapeAdminHtml(String(available(card.value)))}</strong><span>${escapeAdminHtml(card.note)}</span><em>Open</em></a>`).join('');
  renderAdminSystemNotifications();
}

function adminSystemNotices() {
  const notices = [];
  const add = (severity, title, detail, href = '#advanced', action = 'Review', control = '') => notices.push({ severity, title, detail, href, action, control });
  const migration = adminLiveSettings?.adminArchitectureMigrationV2?.productPageOverrides;
  const migrationConflicts = [...(migration?.conflicts || []), ...(migration?.unsupported || [])];
  if (adminLastSaveError) add('error', 'Save failed — website not changed', adminLastSaveError, '#dashboard');
  if (adminLatestPublishError) add('error', 'Live update failed', adminLatestPublishError, '#advanced');
  if (migrationConflicts.length) add('conflict', 'Architecture conflicts require review', `${migrationConflicts.length} migration or page override conflict${migrationConflicts.length === 1 ? '' : 's'} remain.`, '#advanced');
  if (!newAdminArchitectureEnabled()) add(
    'error',
    'Normalized Admin architecture is not active',
    'Private edits are preserved, but Save Live must safely activate the normalized readers before customers can receive those edits.',
    '#advanced',
    'Activate Safely',
    'activate-normalized-admin'
  );
  if (adminPublishedFileState.reachable === false) add('error', 'Published customer content is unavailable', 'Neither the Supabase live snapshot nor its static emergency fallback could be validated.', '#advanced');
  else if (adminPublishedFileState.source === 'static-fallback') add('legacy', 'Static emergency snapshot is active', 'Supabase live content was unavailable. Customers are seeing the complete published-admin-settings.json fallback.', '#advanced');
  if (adminNewCustomOrderCount > 0) add('healthy', 'New Custom Order requests', `${adminNewCustomOrderCount} new request${adminNewCustomOrderCount === 1 ? '' : 's'} need review.`, '#custom-order-requests', 'Review Requests');

  const legacyMainCollections = Object.values(mainCollectionMigrationDrafts()).map((category) => category.title || category.key);
  if (legacyMainCollections.length) add(
    'legacy',
    'Legacy Homepage Collection Cards are still active',
    `Needs normalization: ${legacyMainCollections.join(', ')}. Their recognized compatibility cards remain visible until normalized replacements are deliberately created and published.`,
    '#categories',
    'Open Collections'
  );

  const sports = readAdminCategories().sports;
  const legacySportsGroups = sports ? legacyChildGroupDraftCandidates(sports).map((category) => category.title) : [];
  if (legacySportsGroups.length) add(
    'legacy',
    'Static Sport Subcollections are still acting as fallback',
    `Not normalized yet: ${legacySportsGroups.join(', ')}. The storefront may use the old Sports page cards for these groups.`,
    '#subcollections',
    'Open Subcollections'
  );

  const hierarchyWarnings = adminStateUtils?.categoryHierarchyWarnings?.(
    readAdminCategories(),
    Object.fromEntries(effectiveAdminProducts().map((product) => [product.slug, product]))
  ) || [];
  if (hierarchyWarnings.length) {
    const details = hierarchyWarnings.slice(0, 6).map((warning) => warning.productSlug
      ? `${warning.productSlug}: ${warning.categoryKey} requires ${warning.parentKey}`
      : `${warning.categoryKey}: ${warning.type}`).join('; ');
    add('warning', 'Collection relationship warnings', `${details}${hierarchyWarnings.length > 6 ? `; plus ${hierarchyWarnings.length - 6} more` : ''}. Nothing was changed automatically.`, '#subcollections', 'Review Relationships');
  }
  if (!notices.length) add('healthy', 'No known content-source conflicts', 'Normalized records are active and no legacy fallback, save failure, or hierarchy conflict is currently detected.', '#dashboard', 'Up to date');
  return notices;
}

const ADMIN_WEEKLY_DIAGNOSTIC_STORAGE_KEY = 'mvpluxWeeklyAdminDiagnosticV1';
const ADMIN_WEEKLY_DIAGNOSTIC_INTERVAL_MS = 7 * 24 * 60 * 60 * 1000;

function readWeeklyAdminDiagnosticReport() {
  try {
    const report = JSON.parse(localStorage.getItem(ADMIN_WEEKLY_DIAGNOSTIC_STORAGE_KEY) || 'null');
    return report?.generatedAt && Array.isArray(report.notices) ? report : null;
  } catch (_error) {
    return null;
  }
}

function createWeeklyAdminDiagnosticReport(notices = adminSystemNotices()) {
  const report = {
    generatedAt: new Date().toISOString(),
    notices: notices.map(({ severity, title, detail }) => ({ severity, title, detail }))
  };
  try { localStorage.setItem(ADMIN_WEEKLY_DIAGNOSTIC_STORAGE_KEY, JSON.stringify(report)); } catch (_error) { /* The current report can still be displayed. */ }
  return report;
}

function ensureWeeklyAdminDiagnosticReport(notices) {
  const existing = readWeeklyAdminDiagnosticReport();
  const age = existing ? Date.now() - new Date(existing.generatedAt).getTime() : Infinity;
  return existing && Number.isFinite(age) && age < ADMIN_WEEKLY_DIAGNOSTIC_INTERVAL_MS
    ? existing
    : createWeeklyAdminDiagnosticReport(notices);
}

function renderAdminSystemNotifications() {
  const container = document.getElementById('adminSystemNotifications');
  if (!container) return;
  const notices = adminSystemNotices();
  const weeklyReport = ensureWeeklyAdminDiagnosticReport(notices);
  const attentionCount = notices.filter((notice) => notice.severity !== 'healthy').length;
  const weeklyAttentionCount = weeklyReport.notices.filter((notice) => notice.severity !== 'healthy').length;
  const nextCheck = new Date(new Date(weeklyReport.generatedAt).getTime() + ADMIN_WEEKLY_DIAGNOSTIC_INTERVAL_MS);
  container.innerHTML = `
    <div class="admin-system-notifications-header"><div><p class="admin-eyebrow">Admin diagnostics</p><h3>System Notifications</h3></div><strong>${attentionCount ? `${attentionCount} item${attentionCount === 1 ? '' : 's'} need attention` : 'All clear'}</strong></div>
    <div class="admin-system-notification-list">${notices.map((notice) => `
      <article class="admin-system-notification" data-severity="${escapeAdminHtml(notice.severity)}">
        <span class="admin-system-notification-indicator" aria-hidden="true"></span>
        <div><strong>${escapeAdminHtml(notice.title)}</strong><p>${escapeAdminHtml(notice.detail)}</p></div>
        ${notice.control === 'activate-normalized-admin'
          ? `<button class="admin-button admin-button-secondary" type="button" data-activate-admin-locally>${escapeAdminHtml(notice.action)}</button>`
          : `<a class="admin-button admin-button-secondary" href="${escapeAdminHtml(notice.href)}">${escapeAdminHtml(notice.action)}</a>`}
      </article>`).join('')}</div>
    <details class="admin-weekly-diagnostic-report">
      <summary>Weekly Check Report · ${weeklyAttentionCount ? `${weeklyAttentionCount} finding${weeklyAttentionCount === 1 ? '' : 's'}` : 'All clear'}</summary>
      <p>Last checked: ${escapeAdminHtml(new Date(weeklyReport.generatedAt).toLocaleString())} · Next automatic check: ${escapeAdminHtml(nextCheck.toLocaleString())}</p>
      <ul>${weeklyReport.notices.map((notice) => `<li data-severity="${escapeAdminHtml(notice.severity)}"><strong>${escapeAdminHtml(notice.title)}</strong> — ${escapeAdminHtml(notice.detail)}</li>`).join('')}</ul>
      <button type="button" data-run-weekly-admin-check>Run Check Now</button>
      <small>This audit uses already-loaded Admin state. It does not contact Supabase, repair, publish, delete, or alter customer content.</small>
    </details>`;
  if (container.dataset.weeklyCheckBound) return;
  container.dataset.weeklyCheckBound = 'true';
  container.addEventListener('click', (event) => {
    if (!event.target.closest('[data-run-weekly-admin-check]')) return;
    createWeeklyAdminDiagnosticReport(adminSystemNotices());
    renderAdminSystemNotifications();
  });
}

function renderAdminRecoveryTools() {
  const container = document.getElementById('adminArchitectureRecovery');
  if (!container) return;
  const architecture = adminArchitectureState;
  const migration = adminLiveSettings?.adminArchitectureMigrationV2?.productPageOverrides;
  const conflicts = [...(migration?.conflicts || []), ...(migration?.unsupported || [])];
  const verification = adminLiveSettings?.adminArchitectureBackupVerificationV1;
  const prepared = adminLiveSettings?.adminArchitectureMigrationV2;
  container.innerHTML = `
    <h3>Migration Safety</h3>
    <p>These actions are deliberately separate. Creating a backup does not prepare migration data. Preparing migration data does not activate the new system. Activation does not publish.</p>
    <div class="admin-migration-steps">
      <div><strong>1. Recovery backup</strong><span>${verification?.verified ? `Verified · ${verification.siteEditRowCount} page records · ${escapeAdminHtml(String(verification.checksum || '').slice(0, 12))}…` : 'Not created or not verified'}</span></div>
      <div><strong>2. Migration preparation</strong><span>${prepared?.version === 1 ? `Prepared · ${escapeAdminHtml(prepared.status || 'ready')}` : 'Not prepared'}</span></div>
      <div><strong>3. Local activation</strong><span>${newAdminArchitectureEnabled() ? 'Active locally' : 'Not active'}</span></div>
    </div>
    <div class="admin-panel-actions">
      <button type="button" data-create-migration-backup>Create and Verify Recovery Backup</button>
      <button type="button" data-prepare-admin-migration ${verification?.verified ? '' : 'disabled'}>Prepare New Admin Data</button>
      ${!newAdminArchitectureEnabled() && prepared?.version === 1 ? '<button type="button" data-activate-admin-locally>Activate Private Admin Architecture</button>' : ''}
      ${newAdminArchitectureEnabled() ? '<button type="button" data-disable-admin-architecture>Roll Back to Old Readers</button>' : ''}
      <button type="button" data-export-private-state>Export Current Private State</button>
      <button type="button" data-export-published-state>Export Published Snapshot</button>
      <button type="button" data-export-migration-backup>Export Migration Backup</button>
      <button type="button" data-restore-migration-backup>Restore Migration Backup</button>
      <button type="button" data-clear-local-recovery>Clear Local Recovery Data</button>
    </div>
    <details><summary>Conflicting page overrides (${conflicts.length})</summary><pre>${escapeAdminHtml(JSON.stringify(redactAdminEmbeddedImages(conflicts), null, 2))}</pre></details>
    <details><summary>Technical published/private comparison</summary>${architectureReviewMarkup(architectureReviewItems())}</details>
    <details><summary>Failed saves</summary><p>${escapeAdminHtml(adminLastSaveError || 'None')}</p></details>
  `;
  if (container.dataset.recoveryBound) return;
  container.dataset.recoveryBound = 'true';
  container.addEventListener('click', async (event) => {
    const target = event.target;
    try {
      if (target.closest('[data-create-migration-backup]')) {
        if (!window.confirm('Create and verify a recovery backup of the current private Admin data? This does not prepare migration data or activate the new system.')) return;
        setStatus('Creating and verifying the recovery backup…');
        const result = await createAndVerifyAdminArchitectureBackup();
        setStatus(`Recovery backup verified. ${result.siteEditRowCount} page records were captured.`);
        setupAdminArchitectureWorkspace();
      }
      if (target.closest('[data-prepare-admin-migration]')) {
        if (!window.confirm('Prepare the normalized private Admin data from the verified backup? This does not activate or publish anything.')) return;
        setStatus('Verifying the backup again and preparing private Admin data…');
        const result = await prepareAdminArchitectureMigrationExplicitly();
        setStatus(`Private Admin data prepared. Status: ${result.status}. The new system remains disabled.`);
        setupAdminArchitectureWorkspace();
        renderAdminProducts();
      }
      if (target.closest('[data-disable-admin-architecture]')) await setAdminArchitectureEnabled(false);
      if (target.closest('[data-export-private-state]')) downloadAdminJson('mvplux-private-admin-state.json', { adminGlobal: adminLiveSettings, siteEdits: adminSiteEditRows });
      if (target.closest('[data-export-published-state]')) downloadAdminJson('mvplux-published-snapshot.json', adminPublishedBaseline || {});
      if (target.closest('[data-export-migration-backup]')) {
        const architectureModule = await adminArchitecturePromise;
        downloadAdminJson('mvplux-admin-migration-backup-v1.json', adminLiveSettings?.[architectureModule.ADMIN_ARCHITECTURE_BACKUP_KEY] || {});
      }
      if (target.closest('[data-restore-migration-backup]')) await restoreAdminArchitectureBackup();
      if (target.closest('[data-clear-local-recovery]')) {
        if (!window.confirm('Clear only local Admin recovery copies from this browser? Supabase records and physical images are not changed.')) return;
        ['mvpluxAdminProducts', 'mvpluxAdminCustomProducts', 'mvpluxInlineAdminDraftV2', 'mvpluxAdminArchivedProducts', 'mvpluxDeletedProducts', 'mvpluxAdminImageDraftEdits'].forEach((key) => localStorage.removeItem(key));
        setStatus('Local recovery copies cleared. Supabase data was not changed.');
      }
    } catch (error) { setStatus(`Recovery action stopped. ${error?.message || error}`); }
  });
}

function setAdminAreaLoading(area, loading, message = 'Loading…') {
  document.querySelectorAll(`[data-admin-area="${CSS.escape(area)}"]`).forEach((section, index) => {
    section.toggleAttribute('aria-busy', loading);
    section.querySelector(':scope > [data-admin-route-loading]')?.remove();
    if (!loading || index > 0) return;
    const notice = document.createElement('p');
    notice.className = 'admin-route-loading';
    notice.dataset.adminRouteLoading = '';
    notice.setAttribute('role', 'status');
    notice.textContent = message;
    const header = section.querySelector(':scope > .admin-panel-header');
    if (header) header.insertAdjacentElement('afterend', notice);
    else section.prepend(notice);
  });
}

async function ensureAdminAreaLoaded(area, { force = false } = {}) {
  const existing = adminAreaLoadState.get(area);
  if (!force && existing?.status === 'loaded') return existing.value;
  if (!force && existing?.status === 'loading') return existing.promise;
  const promise = Promise.resolve().then(async () => {
    setAdminAreaLoading(area, true, area === 'image-inbox' ? 'Loading repository image inventory…' : `Loading ${area.replace('-', ' ')}…`);
    if (area === 'dashboard') renderAdminDashboard();
    if (area === 'products') {
      await ensureAdminWorkingCollections(['categories', 'deletedCategories']);
      adminArchitectureState = await buildAdminArchitectureState(adminLiveSettings);
      const requestedProduct = window.location.hash.startsWith('#product-') ? window.location.hash.slice('#product-'.length) : '';
      if (requestedProduct) openedProductEditors.add(requestedProduct);
      setupAdminCreationWorkspace();
      renderAdminProducts();
      if (requestedProduct) document.getElementById(`product-${requestedProduct}`)?.scrollIntoView({ block: 'start' });
    }
    if (area === 'image-inbox') {
      await ensureAdminWorkingCollections(['categories', 'configuredImagePaths', 'deletedCategories', 'dismissedImageDrafts', 'extraImages', 'ignoredImagePaths', 'imageDrafts']);
      if (!imageInventoryLoaded || force) await loadImageDraftInventory();
      else renderImageDrafts();
      renderImageImportPending();
    }
    if (area === 'categories' || area === 'subcollections') {
      await ensureAdminWorkingCollections(['categories', 'deletedCategories']);
      adminArchitectureState = await buildAdminArchitectureState(adminLiveSettings);
      setupAdminCreationWorkspace();
      setupCategoryManagerEvents();
      renderCategoryManager();
    }
    if (area === 'orders' && !adminCommerceLoaded) await refreshCommerceAdmin();
    if (area === 'custom-order-requests' && !adminCustomOrdersLoaded) await loadAdminCustomOrderRequests();
    if (area === 'settings') {
      await ensureAdminWorkingCollections(['categories', 'deletedCategories', 'coupons', 'extraImages', 'globalDisplaySettings', 'priceSettings']);
      setupPriceRules();
      setupAdminPaymentMethods();
      renderCollectionGridCardDesignController();
      renderExtraImages();
      setupCoupons();
      if (!adminTestModeLoaded) await loadAdminTestMode();
      if (!adminDiscountCodesLoaded) await loadDiscountCodes();
    }
    if (area === 'advanced') {
      await loadAdminRecoveryState();
      adminArchitectureState = await buildAdminArchitectureState(adminLiveSettings);
      renderAdminDiagnostics();
      renderAdminRecoveryTools();
      renderAdminProducts();
      renderReadyPublishSelection();
      renderPublishSummary();
      renderPublishHistory();
      renderAdminExportPreview();
    }
    return true;
  });
  adminAreaLoadState.set(area, { status: 'loading', promise });
  try {
    const value = await promise;
    adminAreaLoadState.set(area, { status: 'loaded', value });
    return value;
  } catch (error) {
    adminAreaLoadState.delete(area);
    setStatus(`Could not load ${area.replace('-', ' ')}. ${error?.message || error}`);
    throw error;
  } finally {
    setAdminAreaLoading(area, false);
  }
}

function showAdminAreaFromHash() {
  const requested = (window.location.hash || '#dashboard').slice(1);
  const aliases = {
    create: 'products', 'create-content': 'products', 'approved-products': 'products',
    'image-imports': 'image-inbox', 'new-image-drafts': 'image-inbox',
    'category-display-cards': 'categories', 'admin-settings': 'settings',
    publish: 'advanced', 'publish-changes': 'advanced', recovery: 'advanced', 'recovery-advanced': 'advanced'
  };
  const candidate = requested.startsWith('product-') ? 'products' : aliases[requested] || requested;
  const validAreas = new Set([...document.querySelectorAll('[data-admin-area]')].map((section) => section.dataset.adminArea));
  const area = validAreas.has(candidate) ? candidate : 'dashboard';
  const sections = [...document.querySelectorAll('[data-admin-area]')];
  sections.forEach((section) => {
    section.hidden = section.dataset.adminArea !== area;
  });
  if (!adminAccessReady) setAdminAreaLoading(area, true, 'Loading Admin data…');
  document.querySelectorAll('.admin-workspace-nav a').forEach((link) => {
    const active = link.getAttribute('href') === `#${area}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const nav = document.getElementById('adminWorkspaceNav');
  const toggle = document.getElementById('adminNavToggle');
  nav?.classList.remove('open');
  toggle?.setAttribute('aria-expanded', 'false');
  if (!adminAccessReady) return;
  void ensureAdminAreaLoaded(area).catch(() => {});
}

function setupCommerceTabs() {
  const tabs = document.querySelector('.admin-commerce-tabs');
  if (!tabs || tabs.dataset.bound) return;
  tabs.dataset.bound = 'true';
  tabs.addEventListener('click', (event) => {
    const button = event.target.closest('[data-commerce-tab]');
    if (!button) return;
    tabs.querySelectorAll('[data-commerce-tab]').forEach((item) => item.classList.toggle('active', item === button));
    document.querySelectorAll('[data-commerce-panel]').forEach((panel) => { panel.hidden = panel.dataset.commercePanel !== button.dataset.commerceTab; });
    if (button.dataset.commerceTab === 'customer-history' && !adminCustomerHistoryLoaded) void loadAdminCustomerHistory();
  });
}

function bindAdminWorkspaceNavigation() {
  const nav = document.getElementById('adminWorkspaceNav');
  const toggle = document.getElementById('adminNavToggle');
  if (nav && !nav.dataset.routerBound) {
    nav.dataset.routerBound = 'true';
    nav.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || !nav.contains(link)) return;
      event.preventDefault();
      const hash = link.getAttribute('href');
      if (window.location.hash !== hash) window.location.hash = hash;
      showAdminAreaFromHash();
    });
  }
  if (toggle && !toggle.dataset.bound) {
    toggle.dataset.bound = 'true';
    toggle.addEventListener('click', () => {
      const open = nav?.classList.toggle('open') === true;
      toggle.setAttribute('aria-expanded', String(open));
    });
  }
  if (!document.body.dataset.adminWorkspaceBound) {
    document.body.dataset.adminWorkspaceBound = 'true';
    window.addEventListener('hashchange', showAdminAreaFromHash);
    document.addEventListener('click', async (event) => {
      const activate = event.target.closest('[data-activate-admin-locally]');
      if (activate) {
        if (!window.confirm('Activate the New Admin System for your private Admin workspace? Customers will continue seeing the published website.')) return;
        activate.disabled = true;
        try {
          const saved = await setAdminArchitectureEnabled(true);
          if (!saved) activate.disabled = false;
        } catch (error) {
          activate.disabled = false;
          setStatus(`Activation blocked. ${error?.message || error}`);
        }
      }
      const disable = event.target.closest('#adminArchitectureStatus [data-disable-admin-architecture]');
      if (disable) await setAdminArchitectureEnabled(false);
    });
  }
  const recovery = document.getElementById('legacyRecoveryEditor');
  if (recovery && !recovery.dataset.bound) {
    recovery.dataset.bound = 'true';
    recovery.addEventListener('toggle', () => renderAdminProducts());
  }
}

function activeAdminDraftForm(target = document.activeElement) {
  const focused = target?.closest?.('.admin-product-card, [data-category-edit]');
  if (focused) return focused;
  const area = document.querySelector('[data-admin-area]:not([hidden])');
  return area?.querySelector('.admin-product-card:not(.admin-image-draft), [data-category-edit]') || null;
}

function bindAdminDraftSaveShortcuts() {
  if (document.documentElement.dataset.adminDraftShortcutsBound === 'true') return;
  document.documentElement.dataset.adminDraftShortcutsBound = 'true';
  document.addEventListener('keydown', (event) => {
    if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 's') return;
    if (event.target?.closest?.('.admin-image-draft')) return;
    const form = activeAdminDraftForm(event.target);
    if (!form) return;
    event.preventDefault();
    form.requestSubmit();
  });
  window.addEventListener('beforeunload', (event) => {
    const dirtyEditor = [...document.querySelectorAll('.admin-product-card, [data-category-edit]')]
      .some((form) => editorHasUnsavedChanges(form));
    if (!dirtyEditor) return;
    event.preventDefault();
    event.returnValue = '';
  });
}

function setupAdminArchitectureWorkspace() {
  const nav = document.querySelector('.admin-workspace-nav');
  if (nav) nav.hidden = false;
  bindAdminWorkspaceNavigation();
  bindAdminDraftSaveShortcuts();
  setupCommerceTabs();
  showAdminAreaFromHash();
}

document.addEventListener('DOMContentLoaded', async () => {
  console.log('[ADMIN] DOMContentLoaded');
  try {
    clearLegacyAdminBrowserStorage();
  bindAdminWorkspaceNavigation();
  showAdminAreaFromHash();
  await adminStateUtilsPromise;
  const hasAdminAccess = await requireSupabaseAdminAccess();
  setupAdminTestMode();
  adminAccessReady = hasAdminAccess;
  if (hasAdminAccess) void loadAdminCustomOrderNotificationCount();
  const loadedAdminState = hasAdminAccess ? await loadAdminLiveSettings(ADMIN_DASHBOARD_COLLECTIONS, { replace: true }).catch(() => null) : null;
  imageImportReady = Boolean(hasAdminAccess && loadedAdminState);
  await loadPublishedPublishBaseline();
  bindAdminAiAssistance();
  setupAdminArchitectureWorkspace();
  if (window.location.hash.startsWith('#product-')) {
    document.querySelector(window.location.hash)?.scrollIntoView({ block: 'start' });
  }
  document.addEventListener('click', handleCommerceAdminClick);

  if (window.location.hash === '#create-card') {
    createCustomProduct();
    history.replaceState(null, '', 'admin.html');
  }

  document.getElementById('resetAdminProducts')?.addEventListener('click', async () => {
    if (!await saveAdminSettingsLive({ products: {}, customProducts: [], savedForLaterProducts: [] })) return;
    localStorage.removeItem('mvpluxAdminProducts');
    localStorage.removeItem('mvpluxAdminCustomProducts');
    localStorage.removeItem('mvpluxAdminArchivedProducts');
    renderAdminProducts();
    setStatus('Product card saves cleared live.');
  });

  document.getElementById('createAdminProduct')?.addEventListener('click', createCustomProduct);
  document.getElementById('refreshImageDrafts')?.addEventListener('click', () => ensureAdminAreaLoaded('image-inbox', { force: true }));
  document.getElementById('saveSelectedImageDrafts')?.addEventListener('click', saveSelectedImageImportsForLater);
  document.getElementById('publishSelectedImageDrafts')?.addEventListener('click', openSelectedImageDraft);
  document.getElementById('adminProductSearch')?.addEventListener('input', filterAdminProductLibrary);
  document.getElementById('bulkSelectProducts')?.addEventListener('click', toggleProductBulkSelection);
  document.getElementById('deleteSelectedProducts')?.addEventListener('click', deleteSelectedProducts);
  document.querySelectorAll('[data-new-product]').forEach((link) => link.addEventListener('click', () => {
    window.setTimeout(() => document.getElementById('createProductForm')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  }));
  document.getElementById('refreshPublishSummary')?.addEventListener('click', renderPublishSummary);
  document.getElementById('adminPublishImagePaths')?.addEventListener('input', () => {
    imageImportPublishSelection = null;
    renderPublishSummary();
  });
  document.getElementById('publishAdminChanges')?.addEventListener('click', publishAdminChanges);
  document.getElementById('activateFastLiveContent')?.addEventListener('click', activateFastLiveContent);
  document.getElementById('saveAllLiveDashboard')?.addEventListener('click', () => saveAllLiveChanges('All intended Admin changes'));
  document.getElementById('saveAllLiveCollections')?.addEventListener('click', () => saveAllCollectionChangesLive(
    document.getElementById('collectionLiveStatus')
  ));
  document.getElementById('saveAllLiveSubcollections')?.addEventListener('click', () => saveAllCollectionChangesLive(
    document.getElementById('subcollectionLiveStatus')
  ));
  document.getElementById('saveAllLiveAdminChanges')?.addEventListener('click', () => saveAllLiveChanges('All intended Admin changes'));
  document.getElementById('refreshPublishHistory')?.addEventListener('click', refreshPublishHistory);
  if (new URLSearchParams(window.location.search).get('publishAll') === '1') {
    history.replaceState(null, '', 'admin.html#advanced');
    window.setTimeout(() => publishAllSavedChanges('All saved Admin changes'), 0);
  }
  const saveLiveCategoryKey = new URLSearchParams(window.location.search).get('saveLiveCategory');
  if (saveLiveCategoryKey) {
    history.replaceState(null, '', 'admin.html#categories');
    window.setTimeout(() => publishCategoryByKey(saveLiveCategoryKey), 0);
  }

  document.getElementById('enableAdminAnywhere')?.addEventListener('click', () => {
    localStorage.setItem('mvpluxAdminAnywhere', 'true');
    setStatus('Page editing is on. Opening the website now.');
    window.location.href = 'index.html#shop';
  });

  document.getElementById('disableAdminAnywhere')?.addEventListener('click', () => {
    localStorage.removeItem('mvpluxAdminSignedIn');
    localStorage.setItem('mvpluxAdminAnywhere', 'false');
    setStatus('Page editing is off.');
  });

  document.getElementById('resetExtraImages')?.addEventListener('click', async () => {
    if (!await writeExtraImages({})) return;
    renderExtraImages();
    setStatus('Extra image saves cleared live.');
  });

  document.getElementById('refreshCommerceAdmin')?.addEventListener('click', refreshCommerceAdmin);
  document.getElementById('checkCommerceConnection')?.addEventListener('click', refreshCommerceAdmin);
  document.getElementById('refreshCustomOrderRequests')?.addEventListener('click', () => loadAdminCustomOrderRequests());
  document.getElementById('adminCustomOrderSearchForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    void loadAdminCustomOrderRequests();
  });
  document.getElementById('adminCustomOrderStatusFilter')?.addEventListener('change', () => loadAdminCustomOrderRequests());
  document.getElementById('clearCustomOrderSearch')?.addEventListener('click', () => {
    const search = document.getElementById('adminCustomOrderSearch');
    const statusFilter = document.getElementById('adminCustomOrderStatusFilter');
    if (search) search.value = '';
    if (statusFilter) statusFilter.value = '';
    void loadAdminCustomOrderRequests();
  });
  document.getElementById('loadMoreCustomOrderRequests')?.addEventListener('click', () => loadAdminCustomOrderRequests({ reset: false }));
  document.getElementById('adminCustomerHistorySearchForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    void loadAdminCustomerHistory(document.getElementById('adminCustomerHistorySearch')?.value || '');
  });
  document.getElementById('adminCustomerHistoryRecent')?.addEventListener('click', () => {
    const input = document.getElementById('adminCustomerHistorySearch');
    if (input) input.value = '';
    void loadAdminCustomerHistory();
  });
  document.getElementById('deleteAllTestOffers')?.addEventListener('click', deleteAllTestOffers);

  document.getElementById('exportAdminChanges')?.addEventListener('click', downloadAdminChanges);
  document.getElementById('copyAdminChanges')?.addEventListener('click', copyAdminChanges);
  document.getElementById('importAdminChanges')?.addEventListener('click', () => {
    document.getElementById('importAdminChangesFile')?.click();
  });
  document.getElementById('importAdminChangesFile')?.addEventListener('change', (event) => {
    importAdminChangesFromFile(event.target.files?.[0]);
    event.target.value = '';
  });
  } catch (error) {
    logAdminInitializationException('DOMContentLoaded', error);
    throw error;
  }
});
