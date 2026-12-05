import { normalizeDisplaySettings } from '../admin-architecture.js';

const adminSource = await Deno.readTextFile(new URL('../admin.js', import.meta.url));
const adminHtml = await Deno.readTextFile(new URL('../admin.html', import.meta.url));
const styleSource = await Deno.readTextFile(new URL('../style.css', import.meta.url));
const storefrontSource = await Deno.readTextFile(new URL('../script.js', import.meta.url));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function sourceRange(source, start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  assert(from >= 0 && to > from, `missing source range ${start}`);
  return source.slice(from, to);
}

Deno.test('Collection Grid Card Design panel lives in Settings and saves one guarded global record', () => {
  const controller = sourceRange(adminSource, 'function collectionGridCardDesignDefaults', '\n\nfunction productShowroomDesignDefaults');
  for (const text of [
    'Collection Grid Card Design',
    'All Collections — Universal',
    'No Background',
    'Background Left / Right',
    'Background Up / Down',
    'Background Zoom',
    'Standee / Image Size',
    'Standee Left / Right',
    'Standee Up / Down',
    'Center Background',
    'Center Standee',
    'Reset Design',
    'Save Draft',
    'Save Live',
    'Make All Collections Use the Universal Design',
    'Collections with their own grid card design'
  ]) {
    assert(controller.includes(text), `missing Collection Grid Card control ${text}`);
  }
  assert(controller.indexOf('>All Collections — Universal</option>') < controller.indexOf('choices.map'), 'All Collections — Universal must be the first scope choice');
  assert(controller.includes("type: 'record', collectionKey: 'globalDisplaySettings', entryKey: 'collectionGridCards'")
    && controller.includes("? { default: design }")
    && controller.includes('[scope]: design'), 'a normal save must patch only the selected universal or Main Collection design');
  assert(controller.includes('collectionGridCardsUniversalRecord(design)')
    && controller.includes("type: 'value'"), 'Make All Collections must replace the grid-card record with only the universal design');
  assert(controller.includes('window.confirm('), 'removing collection overrides must ask for confirmation');
  assert(controller.includes("await fetchAuthoritativeAdminGlobal(['globalDisplaySettings'])")
    && controller.includes('latestGlobalDisplay.collectionGridCards || {}')
    && controller.includes('baseRecord: baseCollectionGridCards')
    && controller.includes('patch: scope === \'default\' ? { default: design } : { [scope]: design }'), 'grid card saves must rebase on the latest global display settings');
  assert(controller.includes("saveLiveChangeIds(['collectionGridCards:all']"), 'Save Live must use the existing scoped publish path');
  assert(!controller.includes('data:image') && !controller.includes('setInterval') && !controller.includes(".from('site_edits')"), 'grid card design must not embed images, poll, or download the full site_edits row');
  assert(!controller.includes('productShowrooms') && !controller.includes('priceOverride') && !controller.includes('originalHeight'), 'grid card design must not rewrite showroom, price, or size fields');
  assert(adminSource.includes("id: 'collectionGridCards:all'") && adminSource.includes("type: 'collection-grid-card-design'")
    && adminSource.includes('collectionGridCards: structuredClone'), 'the draft must publish through the existing Save Live snapshot');
  assert(adminHtml.includes('id="collectionGridCardDesignController"')
    && adminHtml.indexOf('id="collection-grid-card-design"') < adminHtml.indexOf('id="admin-settings"'), 'the panel must be in the Settings area');
  assert(styleSource.includes('.admin-collection-grid-card-workspace'), 'the panel must show a preview beside the controls');
});

Deno.test('universal grid card reset removes only collection overrides', () => {
  const helpers = sourceRange(adminSource, 'function collectionGridCardDesignDefaults', '\n\nfunction collectionGridCardTitle');
  const runtime = new Function('validatePublishImagePath', `${helpers}\nreturn { normalizedCollectionGridCardDesign, collectionGridCardOverrideKeys, collectionGridCardsUniversalRecord };`)((path) => /^images\/[A-Za-z0-9_./ '\-]+\.(?:png|jpe?g|webp|gif)$/i.test(String(path || '')) && !String(path).includes('..'));
  const record = {
    default: { backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg', backgroundSizePercent: 120 },
    sports: { backgroundImage: 'images/sports-stage.jpg', imagePositionX: 20 },
    'movie-characters': { backgroundImage: '', imageSizePercent: 80 }
  };
  assert(runtime.collectionGridCardOverrideKeys({ collectionGridCards: record }).join(',') === 'sports,movie-characters', 'the panel must name every collection that has its own grid card override');
  const universal = runtime.collectionGridCardsUniversalRecord(record.default);
  assert(Object.keys(universal).join(',') === 'default', 'Make All Collections must leave only the universal design');
  assert(!('sports' in universal) && !('movie-characters' in universal), 'Make All Collections must remove per-collection grid card overrides and nothing else is stored in that record');
  const cleared = runtime.normalizedCollectionGridCardDesign({ backgroundImage: '' });
  assert(cleared.backgroundImage === '', 'No Background must stay an empty repository reference');
  const rejected = runtime.normalizedCollectionGridCardDesign({ backgroundImage: 'data:image/png;base64,aaaa' });
  assert(rejected.backgroundImage === 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg', 'embedded images must not be saved as a grid card background');
});

Deno.test('storefront grid cards inherit the universal design and keep the current look until one is saved', () => {
  const helpers = sourceRange(storefrontSource, 'function collectionGridCardDesignDefaults', '\n\nfunction visibleCategoryChildGroups');
  const runtime = new Function('getAdminGlobalDisplaySettings', `${helpers}\nreturn { resolveCollectionGridCardDesign, collectionGridCardCustomProperties, applyCollectionGridCardDesignToElement };`)(() => ({}));
  assert(runtime.resolveCollectionGridCardDesign('movie-characters', {}) === null, 'no saved design must leave the stylesheet fallback in place');
  const settings = {
    collectionGridCards: {
      default: {
        backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg',
        backgroundPositionX: 40,
        backgroundPositionY: 60,
        backgroundSizePercent: 100,
        imageSizePercent: 88,
        imagePositionX: 50,
        imagePositionY: 42
      },
      sports: { backgroundImage: 'images/sports-stage.jpg', imagePositionX: 30 }
    }
  };
  const universal = runtime.resolveCollectionGridCardDesign('movie-characters', settings);
  assert(universal.backgroundImage.endsWith('stage-scifi.jpg') && universal.backgroundPositionX === 40 && universal.imageSizePercent === 88 && universal.imagePositionY === 42, 'a collection without an override must follow the universal design');
  const sports = runtime.resolveCollectionGridCardDesign('sports', settings);
  assert(sports.backgroundImage === 'images/sports-stage.jpg' && sports.imagePositionX === 30 && sports.imageSizePercent === 88 && sports.backgroundPositionY === 60, 'a Main Collection override must replace only the fields it saves');
  const properties = runtime.collectionGridCardCustomProperties(universal);
  assert(properties['--grid-card-bg-transform'] === 'translate(4%, -4%)' && properties['--grid-card-bg'] === 'none' && properties['--grid-card-bg-layer'] === 'url("images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg")' && properties['--grid-card-img-size'] === '88%' && properties['--grid-card-img-x'] === '50%' && properties['--grid-card-img-y'] === '42%', 'position must move the cover layer at zoom 100 while standee placement stays adjustable');
  const centered = runtime.collectionGridCardCustomProperties({ ...universal, backgroundPositionX: 50, backgroundPositionY: 50, backgroundSizePercent: 100 });
  assert(centered['--grid-card-bg-transform'] === 'none' && centered['--grid-card-bg-layer'] === 'none' && centered['--grid-card-bg'] === 'url("images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg")', 'zoom 100 centered must keep the current cover background on the card');
  const zoomed = runtime.collectionGridCardCustomProperties({ ...universal, backgroundPositionX: 50, backgroundPositionY: 15, backgroundSizePercent: 160 });
  assert(zoomed['--grid-card-bg'] === 'none' && zoomed['--grid-card-bg-transform'] === 'translate(0%, 35%) scale(1.6)', 'zoom must scale the cover fit and up/down must pan that scaled image');
  const shrunk = runtime.collectionGridCardCustomProperties({ ...universal, backgroundPositionX: 50, backgroundPositionY: 50, backgroundSizePercent: 50 });
  assert(shrunk['--grid-card-bg-transform'] === 'translate(0%, 0%) scale(0.5)', 'zoom below 100 must shrink the same cover fit');
  const element = { style: { props: {}, setProperty(name, value) { this.props[name] = value; }, removeProperty(name) { delete this.props[name]; } } };
  runtime.applyCollectionGridCardDesignToElement(element, 'movie-characters', {});
  assert(Object.keys(element.style.props).length === 0, 'applying an unsaved design must not set card variables');
  runtime.applyCollectionGridCardDesignToElement(element, 'sports', settings);
  assert(element.style.props['--grid-card-bg-layer'] === 'url("images/sports-stage.jpg")' && element.style.props['--grid-card-img-x'] === '30%' && element.style.props['--grid-card-bg-transform'] === 'translate(4%, -4%)', 'saved draft or live settings must reach the card variables');
  const adminHelpers = sourceRange(adminSource, 'function collectionGridCardBackgroundZoom', '\n\nfunction collectionGridCardSample');
  const adminRuntime = new Function(`${adminHelpers}\nreturn { collectionGridCardPreviewProperties };`)();
  const previewCentered = adminRuntime.collectionGridCardPreviewProperties({ ...universal, backgroundPositionX: 50, backgroundPositionY: 50 });
  assert(previewCentered.includes("--grid-card-bg:url('images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg')") && previewCentered.includes('--grid-card-bg-layer:none') && previewCentered.includes('--grid-card-bg-transform:none') && previewCentered.includes('--grid-card-img-y:42%'), 'the admin preview at 100% centered must use the same cover background');
  const previewZoomed = adminRuntime.collectionGridCardPreviewProperties({ backgroundImage: 'images/sports-stage.jpg', backgroundPositionX: 50, backgroundPositionY: 15, backgroundSizePercent: 160, imageSizePercent: 88, imagePositionX: 30, imagePositionY: 42 });
  assert(previewZoomed.includes('--grid-card-bg:none') && previewZoomed.includes("--grid-card-bg-layer:url('images/sports-stage.jpg')") && previewZoomed.includes('--grid-card-bg-transform:translate(0%, 35%) scale(1.6)') && previewZoomed.includes('--grid-card-img-x:30%'), 'the admin preview must scale and pan the same cover layer as the storefront');
  assert(storefrontSource.includes('function applyVisibleCollectionGridCardDesign') && storefrontSource.includes('getAdminGlobalDisplaySettings()'), 'Previewing Saved Draft must read the same private global settings as the rest of the storefront');
  assert(!storefrontSource.includes('--grid-card-bg-size') && !adminSource.includes('--grid-card-bg-size') && !styleSource.includes('--grid-card-bg-size'), 'zoom must not switch from cover to a width-only percentage');
  assert(styleSource.includes('var(--grid-card-bg, url("images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg"))')
    && styleSource.includes('var(--grid-card-bg-layer, none)')
    && styleSource.includes('var(--grid-card-bg-transform, none)')
    && styleSource.includes('var(--grid-card-bg, none)')
    && styleSource.includes('background-size: cover')
    && styleSource.includes('object-fit: contain')
    && styleSource.includes('object-position: center center'), 'the current sci-fi card must remain the fallback until a design is saved');
});

Deno.test('normalized global settings keep collection grid card designs', () => {
  const saved = {
    default: { backgroundImage: 'images/CardBackgrounds/FanBackgrounds-top-favorite-stage-scifi.jpg', imageSizePercent: 90 },
    sports: { imagePositionX: 25 }
  };
  const normalized = normalizeDisplaySettings({ backgroundPosition: 'center bottom', collectionGridCards: saved, productShowrooms: { default: { stageHeightPx: 560 } } });
  assert(JSON.stringify(normalized.collectionGridCards) === JSON.stringify(saved), 'architecture normalization must retain collection grid card designs');
  assert(normalized.collectionGridCards !== saved, 'normalized grid card designs must not share mutable state with their source');
  assert(normalized.productShowrooms.default.stageHeightPx === 560, 'keeping grid card designs must not drop Product showroom settings');
});
