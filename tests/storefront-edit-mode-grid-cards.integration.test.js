import { Window } from 'npm:happy-dom@18.0.1';

const storefrontSource = await Deno.readTextFile(new URL('../script.js', import.meta.url));
const styleSource = await Deno.readTextFile(new URL('../style.css', import.meta.url));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function sourceRange(source, start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  assert(from >= 0 && to > from, `missing source range ${start}`);
  return source.slice(from, to);
}

Deno.test('Edit Mode opens the storefront toolbar visibly instead of collapsing it behind Tools', () => {
  const prefs = sourceRange(storefrontSource, 'function readInlineAdminToolbarPrefs', '\n\nfunction writeInlineAdminToolbarPrefs');
  const install = sourceRange(storefrontSource, 'function installInlineAdminMode', '\n\nfunction getSelectedProduct');
  const open = sourceRange(storefrontSource, 'function openInlineAdminToolbarForEditMode', '\n\nfunction applyInlineAdminToolbarPrefs');
  assert(prefs.includes('collapsed: false'), 'Edit Mode toolbar prefs must default to an open toolbar');
  assert(!storefrontSource.includes('forceAdminToolbarHiddenForThisUpdate'), 'Edit Mode must not force the toolbar closed');
  assert(open.includes('prefs.collapsed = false'), 'switching to Edit Mode must expand the toolbar');
  assert(install.includes('openInlineAdminToolbarForEditMode()') && install.includes('applyInlineAdminToolbarPrefs()'), 'installing Edit Mode must open the toolbar immediately');
  for (const text of ['Size -', 'Size +', 'Reset', 'Lock', 'Save Live', 'Hide', 'Open Admin Dashboard']) {
    assert(install.includes(text), `simplified Edit Mode toolbar must include ${text}`);
  }
  assert(install.includes('data-admin-toolbar-action="lock-image"') && install.includes('id="adminInlineLockImage"'), 'Lock must live inside the Edit Mode toolbox');
  assert(!storefrontSource.includes("button.className = 'admin-image-lock-button'"), 'Lock must not render as a separate floating button beside the image');
  assert(styleSource.includes('.admin-anywhere-toolbar [data-admin-toolbar-action="lock-image"].is-locked'), 'the toolbox Lock button must show a locked state');
  assert(!install.includes('Change Image') && !install.includes('Rotate -') && !install.includes('Copy CSS') && !install.includes('Add Card'), 'Edit Mode toolbar must keep only the controls Louis needs');
  assert(install.includes('data-admin-toolbar-action="publish-category"') && !install.includes('data-admin-toolbar-action="publish-category" disabled'), 'toolbar Save Live must be available for product tweaks');
  assert(styleSource.includes('.admin-anywhere-toolbar.admin-toolbar-collapsed'), 'Hide must still be able to collapse the toolbar');
});

Deno.test('Published, Preview, and Edit Mode apply per-product grid card transforms on top of the global design', () => {
  const helpers = sourceRange(storefrontSource, 'function collectionGridCardDesignDefaults', '\n\nfunction visibleCategoryChildGroups');
  const window = new Window({ url: 'http://localhost/movie-inspired.html' });
  const products = {
    'tweaked-hero': { slug: 'tweaked-hero', displayOverrides: { imageTransform: { x: 18, y: -12, scale: 1.2, rotate: 4 } } },
    'untouched-hero': { slug: 'untouched-hero', displayOverrides: {} }
  };
  window.document.body.innerHTML = `
    <article class="category-card" data-product-id="tweaked-hero"><span class="category-card-media"><img alt="tweaked"></span></article>
    <article class="category-card" data-product-id="untouched-hero"><span class="category-card-media"><img alt="untouched"></span></article>
  `;
  const runtime = new Function(
    'getAdminGlobalDisplaySettings',
    'getManagedProductBySlug',
    'document',
    'safeAdminImageNumber',
    'inlineAdminDirtyProductTransforms',
    `${helpers}
     return { resolveCollectionGridCardDesign, applyCollectionGridCardDesignToElement, applyVisibleCollectionGridCardProductTransforms, applyProductImageTransformToImage };`
  )(
    () => ({
      collectionGridCards: {
        default: { imageSizePercent: 88, imagePositionX: 50, imagePositionY: 42, backgroundSizePercent: 100 }
      }
    }),
    (slug) => products[slug] || null,
    window.document,
    (value, fallback, min, max) => {
      const number = Number(value);
      if (!Number.isFinite(number)) return fallback;
      return Math.min(max, Math.max(min, number));
    },
    new Map()
  );

  const tweakedCard = window.document.querySelector('[data-product-id="tweaked-hero"]');
  const untouchedCard = window.document.querySelector('[data-product-id="untouched-hero"]');
  runtime.applyCollectionGridCardDesignToElement(tweakedCard, 'movie-characters');
  runtime.applyCollectionGridCardDesignToElement(untouchedCard, 'movie-characters');
  runtime.applyVisibleCollectionGridCardProductTransforms();

  assert(tweakedCard.style.getPropertyValue('--grid-card-img-size') === '88%' && tweakedCard.style.getPropertyValue('--grid-card-img-y') === '42%', 'tweaked cards must still inherit the global Collection Grid Card Design');
  const tweakedImage = tweakedCard.querySelector('img');
  const untouchedImage = untouchedCard.querySelector('img');
  assert(tweakedImage.classList.contains('grid-card-standee-transform'), 'saved product tweaks must mark the grid card image');
  assert(tweakedImage.style.getPropertyValue('--admin-x') === '18px' && tweakedImage.style.getPropertyValue('--admin-y') === '-12px', 'Published/Preview/Edit rendering must apply the saved per-product position');
  assert(tweakedImage.style.getPropertyValue('--admin-scale') === '1.2' && tweakedImage.style.getPropertyValue('--admin-rotate') === '4deg', 'Published/Preview/Edit rendering must apply the saved per-product size');
  assert(untouchedImage.style.getPropertyValue('--admin-x') === '0px' && untouchedImage.style.getPropertyValue('--admin-scale') === '1', 'untouched products must stay on the global grid card placement');
  assert(styleSource.includes('.category-card img.grid-card-standee-transform') && styleSource.includes('translate(var(--admin-x), var(--admin-y)) scale(var(--admin-scale))'), 'customer CSS must apply product transforms on top of the centered grid card placement');
  assert(storefrontSource.includes('applyVisibleCollectionGridCardProductTransforms()'), 'every grid card render path must apply per-product transforms after the global design');
});

Deno.test('toolbar Save Live batches local product tweaks and publishes them without rapid-fire writes', () => {
  const schedule = sourceRange(storefrontSource, 'function scheduleInlineOwnedDisplaySave', '\n\nasync function flushInlineOwnedDisplaySaves');
  const persist = sourceRange(storefrontSource, 'async function persistInlineOwnedDisplay', '\n\nasync function persistAndRebuildInlineCategoryGeometry');
  const batch = sourceRange(storefrontSource, 'async function saveInlineAdminProductTransformsPrivately', '\n\nfunction buildStorefrontProductTransformLiveSnapshot');
  const publish = sourceRange(storefrontSource, 'async function publishInlineAdminProductTransformsLive', '\n\nasync function persistInlineOwnedDisplay');
  const toolbarSave = sourceRange(storefrontSource, 'async function saveInlineAdminToolbarLive', '\n\nasync function publishSelectedInlineCategory');
  const install = sourceRange(storefrontSource, 'function installInlineAdminMode', '\n\nfunction getSelectedProduct');
  const drag = sourceRange(install, "image.addEventListener('pointerdown'", "image.addEventListener('dblclick'");

  assert(schedule.includes("owned.type === 'product'") && schedule.includes('rememberInlineAdminProductTransform'), 'product drags must stay local until Save Live');
  assert(!schedule.includes('saveStorefrontProductPatch') && !persist.includes('saveStorefrontProductPatch'), 'product placement edits must not write to Supabase on every drag or click');
  assert(batch.includes('saveStorefrontProductPatches(patches, bases)'), 'Save Live must persist every edited product in one batched working-state write');
  assert(publish.includes("action: 'save-live'") && publish.includes('expectedRevision: latest.revision') && publish.includes('expectedLiveRevision'), 'toolbar Save Live must use the existing revision-checked live publish path');
  assert(publish.includes('lastPublishedSnapshot') && publish.includes('Saving live…') && publish.includes('Saved live'), 'Save Live must report Saving live… / Saved live and publish from the current live snapshot');
  assert(publish.includes('error?.message || String(error)'), 'a failed Save Live must show the exact error');
  assert(!publish.includes('setInterval'), 'Save Live must not retry the write in a loop');
  assert(toolbarSave.includes('publishInlineAdminProductTransformsLive()'), 'the toolbar Save Live button must publish batched product tweaks');
  assert(drag.includes('rememberInlineAdminProductTransform') && !drag.includes('scheduleInlineOwnedDisplaySave'), 'dragging a product character must not schedule a private save');
  assert((publish.match(/action: 'save-live'/g) || []).length === 1, 'one Save Live click must send a single live publish request');
});
