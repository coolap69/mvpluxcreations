import { Window } from 'npm:happy-dom@18.0.1';

const storefrontSource = await Deno.readTextFile(new URL('../script.js', import.meta.url));
const adminSource = await Deno.readTextFile(new URL('../admin.js', import.meta.url));
const sportsHtml = await Deno.readTextFile(new URL('../sports-legends.html', import.meta.url));
const styleSource = await Deno.readTextFile(new URL('../style.css', import.meta.url));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function sourceRange(source, start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from);
  assert(from >= 0 && to > from, `missing source range ${start}`);
  return source.slice(from, to);
}

function storefrontShowroomRuntime(settings = {}) {
  const helpers = sourceRange(storefrontSource, 'function productShowroomDesignDefaults', '\n\nfunction getShowroomOriginalPrice');
  return new Function('getCurrentProductCategory', 'getAdminGlobalDisplaySettings', `${helpers}\nreturn { productShowroomDesignDefaults, normalizedProductShowroomDesign, resolveSharedProductShowroomDesign, applyProductShowroomDesign };`)(
    () => 'movie-characters',
    () => settings
  );
}

function adminShowroomRuntime() {
  const helpers = sourceRange(adminSource, 'function productShowroomDesignDefaults', '\n\nfunction productShowroomDesignState');
  return new Function('IMAGE_IMPORT_DEFAULT_BACKGROUND', 'safeCategoryDisplayNumber', `${helpers}\nreturn { productShowroomDesignDefaults, normalizedProductShowroomDesign };`)(
    'images/CardBackgrounds/Herobackgroundparts-backgroundforimages.jpg',
    (value, fallback, minimum, maximum) => {
      const number = Number(value);
      if (!Number.isFinite(number) || number < minimum) return fallback;
      return Math.min(maximum, number);
    }
  );
}

Deno.test('stageWidthPx defaults, clamps, and applies to the shared showroom stage', () => {
  const storefront = storefrontShowroomRuntime();
  const admin = adminShowroomRuntime();
  assert(storefront.productShowroomDesignDefaults().stageWidthPx === 420, 'storefront showroom design must default Stage Width to 420px');
  assert(admin.productShowroomDesignDefaults().stageWidthPx === 420, 'Admin showroom design must default Stage Width to 420px');
  assert(storefront.normalizedProductShowroomDesign({}).stageWidthPx === 420, 'missing Stage Width must keep the 420px default');
  assert(storefront.normalizedProductShowroomDesign({ stageWidthPx: 200 }).stageWidthPx === 280, 'Stage Width must clamp to the 280px minimum');
  assert(storefront.normalizedProductShowroomDesign({ stageWidthPx: 900 }).stageWidthPx === 620, 'Stage Width must clamp to the 620px maximum');
  assert(admin.normalizedProductShowroomDesign({ stageWidthPx: 510 }).stageWidthPx === 510, 'Admin must keep a valid Stage Width');
  assert(admin.normalizedProductShowroomDesign({ stageWidthPx: 200 }).stageWidthPx === 420, 'Admin must reject a Stage Width below 280px');
  assert(admin.normalizedProductShowroomDesign({ stageWidthPx: 900 }).stageWidthPx === 620, 'Admin must clamp Stage Width to 620px');

  const settings = {
    productShowrooms: {
      default: { stageWidthPx: 360, backgroundPositionX: 50, backgroundPositionY: 50, backgroundWidthPercent: 80, backgroundHeightPercent: 70, backgroundSizePercent: 90 }
    }
  };
  const runtime = storefrontShowroomRuntime(settings);
  const resolved = runtime.resolveSharedProductShowroomDesign({}, 'movie-characters', settings);
  assert(resolved.stageWidthPx === 360, 'shared showroom design must resolve the saved Stage Width');

  const window = new Window({ url: 'https://mvpluxcreations.com/movie-inspired.html' });
  window.document.body.innerHTML = `<section class="sports-showroom generic-showroom"><div class="showroom-stage-column"><div class="category-featured-art generic-main-stage"></div></div></section>`;
  const showroom = window.document.querySelector('.generic-showroom');
  const stage = window.document.querySelector('.generic-main-stage');
  runtime.applyProductShowroomDesign(stage, {}, 'movie-characters');
  assert(showroom.style.getPropertyValue('--showroom-stage-width') === '360px', 'applying the shared design must set Stage Width on the live showroom grid');
  assert(stage.style.getPropertyValue('--showroom-stage-width') === '360px', 'applying the shared design must also set Stage Width on the hero stage');
  assert(stage.style.backgroundRepeat === 'no-repeat', 'the hero stage background must not tile when Stage Width or background size changes');
  assert(stage.style.backgroundPosition === '50% 50%', 'a centered shared background must stay at 50% 50%');
  assert(stage.style.getPropertyValue('--showroom-bg-position') === '50% 50%', 'centered backgrounds must paint through the CSS position variable the stage actually uses');
  assert(stage.style.backgroundSize === '72% 63%', 'background width/height/zoom must still combine after Stage Width is applied');
  assert(stage.style.getPropertyValue('--showroom-bg-width') === '72%' && stage.style.getPropertyValue('--showroom-bg-height') === '63%', 'shrunk backgrounds must keep percentage sizing so they remain centered in a narrower stage');
});

Deno.test('Admin Shared Product Showroom Design exposes Stage Width and keeps Center Background at 50%', () => {
  const controller = sourceRange(adminSource, 'function productShowroomDesignDefaults', '\n\nfunction renderAdminProducts');
  assert(controller.includes("categoryDisplayRangeMarkup('stageWidthPx', 'Stage Width', design.stageWidthPx, 280, 620, 'px')"), 'Shared Product Showroom Design must expose a Stage Width slider from 280px to 620px');
  assert(controller.includes('stageWidthPx: data.get(\'stageWidthPx\')'), 'the shared showroom form must read Stage Width when previewing or saving');
  assert(controller.includes('width:min(100%,${design.stageWidthPx}px)'), 'the Admin live preview must resize the hero stage to the selected Stage Width');
  assert(controller.includes('background-repeat:no-repeat'), 'the Admin preview must keep the showroom background from tiling');
  assert(controller.includes("setCategoryDisplayControlValue(form, 'backgroundPositionX', 50)")
    && controller.includes("setCategoryDisplayControlValue(form, 'backgroundPositionY', 50)"), 'Center Background must reset both background axes to 50%');
  assert(styleSource.includes('--shared-showroom-stage-width, 420px'), 'the Admin preview stage must honor the Stage Width CSS variable');
});

Deno.test('Sports and generic showrooms keep title and description under the hero while preserving update hooks', () => {
  const sportsWindow = new Window({ url: 'https://mvpluxcreations.com/sports-legends.html' });
  sportsWindow.document.body.innerHTML = sportsHtml;
  const sportsShowroom = sportsWindow.document.querySelector('.sports-showroom');
  const sportsColumn = sportsShowroom?.querySelector('.showroom-stage-column');
  const sportsStage = sportsColumn?.querySelector('#sportsMainStage');
  const sportsCaption = sportsColumn?.querySelector('.showroom-selected-caption');
  const sportsPanel = sportsShowroom?.querySelector('.sports-selected-panel');
  assert(sportsColumn && sportsStage && sportsCaption, 'Sports showroom must stack the hero stage and caption in the left column');
  assert(sportsCaption.contains(sportsWindow.document.getElementById('sportsSelectedSport'))
    && sportsCaption.contains(sportsWindow.document.getElementById('sportsSelectedName'))
    && sportsCaption.contains(sportsWindow.document.getElementById('sportsSelectedDescription')),
  'Sports title, kicker, and description must sit under the hero image');
  assert(sportsStage.compareDocumentPosition(sportsCaption) & sportsWindow.Node.DOCUMENT_POSITION_FOLLOWING, 'Sports caption must follow the hero stage');
  assert(sportsPanel && !sportsPanel.contains(sportsWindow.document.getElementById('sportsSelectedName')), 'Sports purchase panel must no longer hold the product title');
  for (const id of ['sportsMainImage', 'sportsSelectedSport', 'sportsSelectedName', 'sportsSelectedDescription', 'sportsSelectedFacts', 'sportsOptionStrip', 'sportsSizeBuilder']) {
    assert(sportsWindow.document.getElementById(id), `Sports showroom must keep #${id}`);
  }
  assert(sportsPanel.contains(sportsWindow.document.getElementById('sportsSelectedFacts')), 'Sports fact pills must stay in the purchase panel');
  assert(sportsHtml.includes('Buy Now') && sportsHtml.includes('Offer Now') && sportsHtml.includes('Request Another Background or Color'), 'Sports purchase actions must remain in the right column');

  const generic = sourceRange(storefrontSource, 'function setupGenericCategoryShowroom', '\n\nfunction normalizeFrontPageCategoryLinks');
  const genericWindow = new Window({ url: 'https://mvpluxcreations.com/movie-inspired.html' });
  genericWindow.document.body.innerHTML = `<section class="sports-showroom generic-showroom">
    <div class="showroom-stage-column">
      <div class="category-featured-art generic-main-stage"><img class="generic-main-image product-cutout"></div>
      <div class="showroom-selected-caption">
        <span class="category-kicker">Selected Standee</span>
        <h2 class="generic-selected-name">Movie Star</h2>
        <p class="generic-selected-description">Preview description</p>
      </div>
    </div>
    <div class="category-featured-info generic-selected-panel showroom-purchase-card">
      <div class="category-fact-grid generic-selected-facts"></div>
      <div class="generic-choice-section"><div class="generic-option-strip"></div></div>
      <div class="showroom-size-builder size-builder"></div>
    </div>
  </section>`;
  assert(generic.includes('showroom-stage-column') && generic.includes('showroom-selected-caption'), 'generic category showrooms must use the same stacked hero-and-caption column');
  assert(generic.includes('generic-selected-name') && generic.includes('generic-selected-description') && generic.includes('generic-main-stage') && generic.includes('generic-selected-facts'), 'generic showrooms must keep the existing dynamic title, description, stage, and fact hooks');
  assert(generic.indexOf('generic-main-stage') < generic.indexOf('generic-selected-name')
    && generic.indexOf('generic-selected-description') < generic.indexOf('generic-selected-facts'),
  'generic title and description must be written under the hero stage and before the purchase facts');
  assert(generic.includes("name: showroom.querySelector('.generic-selected-name')")
    && generic.includes("description: showroom.querySelector('.generic-selected-description')")
    && generic.includes('applyProductShowroomDesign(state.stage, product)'),
  'generic card clicks must keep updating the moved title, description, and shared stage design');
  const genericCaption = genericWindow.document.querySelector('.showroom-selected-caption');
  const genericPanel = genericWindow.document.querySelector('.generic-selected-panel');
  assert(genericCaption.contains(genericWindow.document.querySelector('.generic-selected-name'))
    && genericCaption.contains(genericWindow.document.querySelector('.generic-selected-description')),
  'generic caption must hold the selected title and description');
  assert(!genericPanel.contains(genericWindow.document.querySelector('.generic-selected-name')), 'generic purchase panel must stay focused on facts, choices, and checkout');

  assert(styleSource.includes('grid-template-columns: minmax(280px, var(--showroom-stage-width, 420px)) minmax(320px, 1fr)'), 'desktop showrooms must size the hero column from Stage Width');
  assert(styleSource.includes('.sports-showroom,\n  .generic-showroom {\n    grid-template-columns: 1fr !important;'), 'mobile and tablet showrooms must collapse to a single column');
  assert(styleSource.includes('font-size: clamp(18px, 2vw, 24px)'), 'showroom titles under the hero must use the smaller caption size');
  assert(styleSource.includes('.sports-showroom .sports-selected-panel,\n.generic-showroom .generic-selected-panel {\n  height: auto !important;'), 'the purchase panel must no longer force a tall fixed height after the title moves');
  assert(!styleSource.includes('.sports-showroom .sports-selected-panel {\n  height: var(--showroom-stage-height, 585px)'), 'the old fixed Sports purchase-panel height must be gone');
  assert(styleSource.includes('--showroom-bg-position: 50% 50%') && styleSource.includes('background-repeat: no-repeat !important'), 'showroom stages must default to a centered, non-repeating background');
});
