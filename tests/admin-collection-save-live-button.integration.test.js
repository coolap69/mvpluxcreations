import { Window } from 'npm:happy-dom@18.0.1';

const adminSource = await Deno.readTextFile(new URL('../admin.js', import.meta.url));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function sourceRange(source, start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  assert(from >= 0 && to > from, `missing source range ${start}`);
  return source.slice(from, to);
}

function controlMarkup(name, value, minimum, maximum) {
  return `<input name="${name}" type="range" min="${minimum}" max="${maximum}" value="${value}" data-category-display-range="${name}">
    <input type="number" value="${value}" data-category-display-number="${name}">`;
}

function renderEditor(category, categories) {
  const display = {
    standeeSizePercent: 90, standeeLeftPercent: 8, standeeVerticalPercent: -4,
    backgroundSizePercent: 125, backgroundWidthPercent: 115, backgroundHeightPercent: 130, backgroundPosition: '40% 85%',
    titleSizePercent: 100, titleLeftPercent: 0, titleVerticalPercent: 0, titleAlign: 'center',
    descriptionSizePercent: 100, descriptionLeftPercent: 0, descriptionVerticalPercent: 0, descriptionAlign: 'center'
  };
  const markupSource = sourceRange(adminSource, 'function categoryDisplayAdjustmentButtons', '\n\nfunction suspiciousCategoryKeys');
  const render = new Function('dependencies', `
    const { effectiveCategoryDisplaySettings, categoryBackgroundPositionParts, readAdminCategories,
      categoryAssignedProducts, escapeAdminHtml, categoryPublishOperations, categoryCardDraftStatusMarkup,
      categoryVisualImagePicker, categoryDisplayRangeMarkup,
      normalizedMainCollectionsForBatch, mainCollectionsForBackgroundBatch, categoryUsesSharedCollectionBackground,
      CATEGORY_IMAGE_SIZE_MIN, CATEGORY_IMAGE_SIZE_MAX, CATEGORY_BACKGROUND_SIZE_MIN,
      CATEGORY_BACKGROUND_SIZE_MAX, normalizedChildGroupsForBackgroundBatch } = dependencies;
    ${markupSource}
    return categoryEditMarkup;
  `)({
    effectiveCategoryDisplaySettings: () => display,
    categoryBackgroundPositionParts: () => ({ x: 40, y: 85 }),
    readAdminCategories: () => categories,
    categoryAssignedProducts: () => [{ slug: 'kobe-bryant', title: 'Kobe Bryant' }],
    escapeAdminHtml: (value) => String(value ?? '').replaceAll('&', '&amp;').replaceAll('"', '&quot;'),
    categoryPublishOperations: new Map(),
    normalizedMainCollectionsForBatch: () => [categories.sports],
    mainCollectionsForBackgroundBatch: () => [categories.sports],
    categoryUsesSharedCollectionBackground: () => false,
    categoryCardDraftStatusMarkup: () => '<section class="admin-category-draft-published-state">DRAFT PREVIEW — NOT LIVE YET</section>',
    categoryVisualImagePicker: (_category, kind = 'category') => `<section class="admin-category-image-picker" data-image-kind="${kind}"><img class="admin-category-current-image-reference" src="${kind === 'background' ? category.card.backgroundImage : category.card.image}"><input name="${kind === 'background' ? 'cardBackgroundImage' : 'cardImage'}" value="${kind === 'background' ? category.card.backgroundImage : category.card.image}"></section>`,
    categoryDisplayRangeMarkup: controlMarkup,
    CATEGORY_IMAGE_SIZE_MIN: 10, CATEGORY_IMAGE_SIZE_MAX: 250,
    CATEGORY_BACKGROUND_SIZE_MIN: 50, CATEGORY_BACKGROUND_SIZE_MAX: 300,
    normalizedChildGroupsForBackgroundBatch: () => [categories.basketball]
  });
  return render(category);
}

function categoryPublisherHarness() {
  const functionSource = sourceRange(adminSource, 'async function publishCategoryByKey', '\n\nasync function saveCategoryProductAssignments');
  const operations = new Map();
  const states = [];
  let saveCalls = 0;
  let publishCalls = 0;
  const publishedIds = [];
  const factory = new Function(
    'window', 'categoryPublishOperations', 'readAdminCategories', 'setStatus', 'setCategoryPublishState',
    'saveLiveChangeIds', 'saveCategoryEditForm',
    `${functionSource}; return publishCategoryByKey;`
  );
  const publish = factory(
    { confirm: () => true },
    operations,
    () => ({
      sports: { key: 'sports', title: 'Sport Legends' },
      basketball: { key: 'basketball', title: 'Basketball', parentKey: 'sports' }
    }),
    () => {},
    (key, message, state) => { operations.set(key, { message, state }); states.push({ key, message, state }); },
    async (ids, _label, _status, options) => {
      publishCalls += 1;
      publishedIds.push(...ids);
      options?.onProgress?.('Published to Website', 'published');
      return true;
    },
    async (form) => {
      saveCalls += 1;
      form.dataset.editorDirty = 'false';
      return true;
    }
  );
  return { publish, states, publishedIds, counts: () => ({ saveCalls, publishCalls }) };
}

Deno.test('each Main Collection and Subcollection editor renders its own Save Live button', () => {
  const categories = {
    sports: {
      key: 'sports', title: 'Sport Legends', description: 'Browse sports standees', page: 'sports-legends.html',
      visible: true, homepageVisible: true, order: 2,
      card: { image: 'images/kobe.png', backgroundImage: 'images/gold-stage.png', representativeProductSlug: 'kobe-bryant' }
    },
    basketball: {
      key: 'basketball', title: 'Basketball', parentKey: 'sports', page: 'sports-legends.html',
      visible: true, homepageVisible: false, order: 1,
      card: { image: 'images/kobe.png', backgroundImage: 'images/gold-stage.png' }
    }
  };
  const window = new Window({ url: 'https://mvpluxcreations.com/admin.html#categories' });
  window.document.body.innerHTML = `${renderEditor(categories.sports, categories)}${renderEditor(categories.basketball, categories)}`;
  const mainButton = window.document.querySelector('[data-category-edit="sports"] [data-publish-category-key="sports"]');
  const childButton = window.document.querySelector('[data-category-edit="basketball"] [data-publish-category-key="basketball"]');
  assert(mainButton?.textContent === 'Save Live' && mainButton.classList.contains('admin-button-primary'), 'the Main Collection editor must render a primary Save Live button');
  assert(childButton?.textContent === 'Save Live' && childButton.classList.contains('admin-button-primary'), 'the Subcollection editor must render a primary Save Live button');
  assert(mainButton.closest('.admin-category-editor-actions') && childButton.closest('.admin-category-editor-actions'), 'each Save Live button must sit in that editor action bar');
});

Deno.test('a per-collection Save Live click saves the dirty editor and publishes only that collection', async () => {
  const events = sourceRange(adminSource, 'function setupCategoryManagerEvents', '\n\nfunction renderAdminProducts');
  assert(events.includes("const publishButton = event.target.closest('[data-publish-category-key]')"), 'the existing per-collection click path must stay in place');
  assert(events.includes('await publishCategoryByKey(key, form)'), 'Save Live must save the current editor and publish that Collection');
  assert(!events.includes("saveAllCollectionChangesLive(collectionLiveStatusForForm(publishButton.closest('[data-category-edit]')))"), 'one Collection Save Live click must not publish every Collection');
  assert(adminSource.includes("document.getElementById('saveAllLiveCollections')?.addEventListener('click', () => saveAllCollectionChangesLive("), 'the top Save All Collection Changes Live button must keep using the batch controller');

  const window = new Window({ url: 'https://mvpluxcreations.com/admin.html#categories' });
  window.document.body.innerHTML = `
    <form data-category-edit="sports" data-editor-dirty="true">
      <p class="admin-status" data-category-publish-status="sports"></p>
      <button class="admin-button admin-button-primary" type="button" data-publish-category-key="sports">Save Live</button>
    </form>
  `;
  const form = window.document.querySelector('[data-category-edit="sports"]');
  const harness = categoryPublisherHarness();
  const button = form.querySelector('[data-publish-category-key="sports"]');
  const key = button.dataset.publishCategoryKey || form.dataset.categoryEdit;
  assert(await harness.publish(key, form), 'the per-collection Save Live path must finish');
  assert(harness.counts().saveCalls === 1, 'dirty editor fields must be saved before publication');
  assert(harness.counts().publishCalls === 1 && harness.publishedIds.join(',') === 'category:sports', 'publication must send only this Collection change id');
  assert(form.dataset.editorDirty === 'false', 'the editor must leave the dirty state after Save Live');
  assert(harness.states.at(-1)?.state === 'published', 'the Collection card must receive a published status');
  assert(adminSource.includes("button.textContent = publishing ? 'SAVING LIVE…' : 'Save Live'"), 'the per-collection button must keep Save Live wording and show saving feedback');
});
