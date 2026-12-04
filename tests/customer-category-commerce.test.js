import { filterProductsForCategoryGroup } from '../admin-state-utils.js';
import { Window } from 'npm:happy-dom@18.0.1';

const assert = (condition, message) => { if (!condition) throw new Error(message); };
const source = await Deno.readTextFile(new URL('../script.js', import.meta.url));
const sportsHtml = await Deno.readTextFile(new URL('../sports-legends.html', import.meta.url));
const standeeHtml = await Deno.readTextFile(new URL('../standee.html', import.meta.url));
const indexHtml = await Deno.readTextFile(new URL('../index.html', import.meta.url));
const styleSource = await Deno.readTextFile(new URL('../style.css', import.meta.url));

function between(startToken, endToken) {
  const start = source.indexOf(startToken);
  const end = source.indexOf(endToken, start + startToken.length);
  assert(start >= 0 && end > start, `Could not isolate ${startToken}`);
  return source.slice(start, end);
}

Deno.test('Main and Child Group filtering preserves the existing shared Sports purchase showroom', () => {
  const filteredRenderer = between("function renderManagedCategoryPageProducts(selectedProductSlug = '')", 'function renderGenericCategoryOptions');
  const purchase = between('function showroomPurchaseMarkup', 'function updateShowroomPurchase');
  assert(filteredRenderer.includes("onclick=\"selectSportsStandee('") && filteredRenderer.includes('sports-player-card'), 'filtered Sports cards must keep the existing Sports selection path');
  for (const control of ['Buy Now', 'addSelectedToCart(this)', 'Offer Now', 'live-size-price']) assert(purchase.includes(control), `shared Sports showroom lost ${control}`);
  for (const control of ['Buy Now', 'addSelectedToCart(this)', 'Offer Now', 'sportsSizeBuilder']) assert(sportsHtml.includes(control), `published Sports page lost ${control}`);
  assert(sportsHtml.includes('data-category-initial-content hidden'), 'the static Sports compatibility showroom must remain inert until normalized published data initializes it');
  const initializer = between('function initializeCategoryShowroomExperience', 'function getGenericCategoryFallbackStage');
  assert(initializer.includes("[data-category-initial-content][hidden]") && initializer.includes('element.hidden = false'), 'Sports content must become visible immediately after the normalized showroom finishes initializing');
});

Deno.test('generic Collection pages keep legacy background choices inert until the normalized showroom is ready', async () => {
  const genericPages = [
    'movie-inspired.html', 'music-artists.html', 'religious-cutouts.html', 'dinosaur-cutouts.html',
    'videogame-cutouts.html', 'custom-photo-cutouts.html', 'fan-inspired.html',
    'small-cutout-party-packs.html', 'category.html'
  ];
  for (const filename of genericPages) {
    const html = await Deno.readTextFile(new URL(`../${filename}`, import.meta.url));
    assert(/<section class="category-panel" data-category-background-options hidden><h2>Background Options/.test(html), `${filename} must not flash its static compatibility backgrounds before live content loads`);
  }
  const setup = between('function setupGenericCategoryShowroom', 'function normalizeFrontPageCategoryLinks');
  assert(setup.includes("panel.querySelector('.background-carousel')") && setup.includes('backgroundPanel.remove()'), 'the normalized showroom must still consume and remove the inert compatibility source');
});

Deno.test('non-Sports Collection pages show one clean loading stage until normalized content is ready', async () => {
  const pages = [
    'movie-inspired.html', 'music-artists.html', 'religious-cutouts.html', 'dinosaur-cutouts.html',
    'videogame-cutouts.html', 'custom-photo-cutouts.html', 'fan-inspired.html',
    'small-cutout-party-packs.html', 'holiday-cutouts.html', 'people-public-figures.html', 'category.html'
  ];
  for (const filename of pages) {
    const html = await Deno.readTextFile(new URL(`../${filename}`, import.meta.url));
    assert((html.match(/data-category-showroom-loading/g) || []).length === 1, `${filename} must have exactly one immediate loading stage`);
    assert(html.includes('<body data-dynamic-category-page>'), `${filename} must replace its static compatibility heading with the normalized Main Collection title and description`);
    assert(html.includes('rel="preconnect" href="https://cdn.jsdelivr.net"') && html.includes('rel="preconnect" href="https://ncbddqxdinvcsoszdsxr.supabase.co"'), `${filename} must start both required network connections early`);
    assert(html.includes('script.js?v=20261014-showroom-choice-carousel'), `${filename} must load the current shared showroom choice carousel`);
  }
  const initializer = between('function initializeCategoryShowroomExperience', 'function getGenericCategoryFallbackStage');
  assert(initializer.indexOf('setupGenericCategoryShowroom()') < initializer.indexOf("[data-category-showroom-loading]"), 'the loader must remain until the normalized showroom is constructed');
  assert(initializer.includes('element.remove()'), 'the clean loader must be removed after the normalized showroom is ready');
});

Deno.test('legacy Sports Subcollection cards stay hidden until normalized rendering completes', async () => {
  const [html, css] = await Promise.all([
    Deno.readTextFile(new URL('../sports-legends.html', import.meta.url)),
    Deno.readTextFile(new URL('../style.css', import.meta.url))
  ]);
  assert(html.includes('class="sport-type-carousel"') && html.includes('data-category-initial-content hidden'), 'Sports compatibility Subcollections must begin hidden');
  assert(css.includes('[data-category-initial-content][hidden]') && css.includes('display: none !important;'), 'the carousel display rule must not expose old compatibility cards before normalized rendering');
  assert(html.includes('style.css?v=20261014-showroom-choice-carousel'), 'Sports must request the current shared showroom carousel stylesheet');
  assert(html.includes('<body data-dynamic-category-page>') && html.includes('<h1>Sport Legends</h1>'), 'Sport Legends must initialize its page heading from the normalized Main Collection instead of retaining an old static label');
  assert(css.includes('margin: 28px auto 48px !important;'), 'the Main Collection page must not add a second oversized offset beneath its sticky navigation');
  assert(css.includes('font-family: var(--collection-page-heading-font') && css.includes('color: var(--collection-page-heading-color, #f4d06f)'), 'the Main Collection heading must use the shared MVPLUX heading typography');
});

Deno.test('generic and Sports showrooms resolve shared Product showroom designs without changing commerce', () => {
  const shared = between('function productShowroomDesignDefaults', 'function getShowroomOriginalPrice');
  const generic = between('function selectGenericCategoryOption', 'function normalizeFrontPageCategoryLinks');
  const sports = between('function selectSportsOption', 'function bindSportsShowroomClicks');
  assert(shared.includes('productShowrooms') && shared.includes('settings.collections?.[categoryKey]'), 'storefront must resolve global and Main Collection shared Product showroom settings');
  assert(shared.includes('product.backgroundImage') && shared.indexOf('...collectionDesign') < shared.indexOf('productBackground ?'), 'individual Product background must remain the final image override');
  assert(generic.includes('applyProductShowroomDesign(state.stage, product)'), 'generic Collection showroom must apply the resolved shared stage design');
  assert(sports.includes("applyProductShowroomDesign(mainStage, product.sourceProduct || product, 'sports')"), 'Sport Legends showroom must use the same shared stage resolver');
  for (const control of ['Buy Now', 'addSelectedToCart(this)', 'Offer Now']) assert(source.includes(control), `shared showroom work must preserve ${control}`);
});

Deno.test('all Collection showrooms keep image and background choices in one compact accessible carousel', () => {
  const carousel = between('function setupShowroomChoiceCarousel', 'function showroomPurchaseMarkup');
  const generic = between('function setupGenericCategoryShowroom', 'function normalizeFrontPageCategoryLinks');
  assert(carousel.includes("[data-showroom-choice-scroll]") && carousel.includes('strip.scrollBy({'), 'shared choice carousel must expose working previous and next controls');
  assert(generic.includes('data-showroom-choice-carousel') && generic.includes('showroomChoiceSupportMarkup'), 'generic Main Collection showrooms must use the shared carousel and support note');
  assert(sportsHtml.includes('data-showroom-choice-carousel') && sportsHtml.includes('Request Another Background or Color'), 'Sport Legends must use the same carousel and request action');
  assert(source.includes('“No Background” normally means a clean white printed background') && sportsHtml.includes('rear support/stand is normally white'), 'the customer explanation must cover white background and white rear-stand behavior');
  assert(styleSource.includes('grid-auto-flow: column') && styleSource.includes('overflow-x: auto') && styleSource.includes('scroll-snap-type: inline mandatory'), 'choice cards must stay in one horizontally scrollable row instead of wrapping downward');
  for (const control of ['Buy Now', 'addSelectedToCart(this)', 'Offer Now']) assert(source.includes(control), `carousel work must preserve ${control}`);
});

Deno.test('normal product-page purchase UI retains prices, sizes, Buy, and cart controls', () => {
  const detail = between('function renderStandeeDetailPage()', 'function bindCategoryStandeeCards');
  for (const control of ['live-size-price', 'Original Size', 'Custom Size', 'Buy It Now', 'addSelectedToCart(this)', 'Pick Your Own Size']) assert(detail.includes(control), `product detail lost ${control}`);
  assert(standeeHtml.includes('cartPanel') && standeeHtml.includes('cartTotal'), 'normal product page must retain the cart shell');
  assert(source.includes('function openSelectedOffer') && source.includes('function openOffer'), 'existing Offer/bidding implementation must remain intact');
});

Deno.test('all customer browsing paths use normalized navigation without obsolete Product handoffs', () => {
  const directSearch = between('function getDirectSearchItems', 'function renderSearchResults');
  const homepageLinks = between('function normalizeFrontPageCategoryLinks', 'function scrollToSelectedStandeeHash');
  const detailNavigation = between('function productMainCollection', 'function setStandeeBackground');
  const detailPage = between('function renderStandeeDetailPage()', 'function bindCategoryStandeeCards');

  assert(!directSearch.includes('sports-legends.html?player=')
    && directSearch.match(/standee\.html\?item=/g)?.length === 2,
  'general and Sports direct-search results must use the same normalized Product destination');
  assert(homepageLinks.includes("url.searchParams.delete('product')")
    && homepageLinks.includes("url.searchParams.delete('player')")
    && homepageLinks.includes("url.searchParams.delete('collectionImage')")
    && homepageLinks.includes("url.hash === '#selected-standee'"),
  'Homepage Collection links must remove every obsolete navigation handoff and use one consistent Main Collection destination');
  assert(homepageLinks.includes('writePublicLiveNavigationCache({')
    && homepageLinks.includes('window.mvpluxPublishedAdminSettings')
    && homepageLinks.includes("source: window.mvpluxPublishedAdminSettingsSource || 'navigation-handoff'"),
  'Homepage Collection clicks must hand the already-loaded public snapshot to the destination page instead of waiting for Supabase again');
  assert(detailNavigation.includes('function productMainCollectionHref')
    && detailNavigation.includes("data-standee-detail-product=")
    && detailNavigation.includes('renderStandeeDetailPage()')
    && detailNavigation.includes('window.history.pushState'),
  'standalone Product discovery must update the current Product page in place and retain a real Main Collection destination');
  assert(detailPage.includes('Back to Main Collection')
    && detailPage.includes('productMainCollectionHref(product)')
    && !detailPage.includes('javascript:history.back()'),
  'Product pages must return to their normalized Main Collection instead of depending on browser history');
  assert(indexHtml.includes('script.js?v=20261014-unified-collection-showrooms')
    && standeeHtml.includes('script.js?v=20261204-product-preview-back'),
  'Homepage keeps the current navigation controller and the Product page loads the Back-button controller');
});

Deno.test('the current View Collection button hands the loaded snapshot to the destination page', () => {
  const window = new Window({ url: 'http://localhost:3000/index.html' });
  window.document.body.innerHTML = '<div id="homepageCategoryGrid"><a class="button-link" href="sports-legends.html?product=old&collectionImage=old.png">View Collection</a></div>';
  window.mvpluxPublishedAdminSettings = { products: {}, categories: { sports: { key: 'sports' } } };
  window.mvpluxPublishedAdminSettingsRevision = 7;
  window.mvpluxPublishedAdminSettingsSource = 'supabase-live';
  const writes = [];
  const normalize = new Function('window', 'document', 'writePublicLiveNavigationCache', `${between('function normalizeFrontPageCategoryLinks', 'function scrollToSelectedStandeeHash')}\nreturn normalizeFrontPageCategoryLinks;`)(
    window,
    window.document,
    (value) => writes.push(value)
  );
  normalize();
  const link = window.document.querySelector('.button-link');
  link.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert(link.getAttribute('href') === 'sports-legends.html', 'the current View Collection link must remove obsolete Product and image query handoffs');
  assert(writes.length === 1 && writes[0].snapshot === window.mvpluxPublishedAdminSettings && writes[0].liveRevision === 7, 'clicking the current View Collection button must cache the already-loaded snapshot before navigation');
});

Deno.test('Child Group results and related discovery deduplicate products by slug', () => {
  const fixture = {
    kobe: { slug: 'kobe', visible: true, categories: ['sports', 'basketball'] },
    duplicate: { slug: 'kobe', visible: true, categories: ['sports', 'basketball'] },
    jordan: { slug: 'jordan', visible: true, categories: ['sports', 'basketball'] },
    messi: { slug: 'messi', visible: true, categories: ['sports', 'soccer'] }
  };
  assert(filterProductsForCategoryGroup(fixture, 'sports', 'basketball').map((product) => product.slug).join(',') === 'kobe,jordan', 'filtered cards must deduplicate by slug');
  const related = between('function relatedProductGroups', 'function setStandeeBackground');
  assert(related.includes('categoryGroupDiscovery(masterKey, child.key, currentSlug') && related.includes('item.slug !== currentSlug'), 'related products must exclude the current product and reuse generic Child Group discovery');
  assert(related.includes('discovery.primary') && related.includes('discovery.secondary'), 'related discovery must present Child Group products before broader Main Category discovery');
  assert(related.includes('standee.html?item='), 'related cards must lead to the existing normal product page');
});

Deno.test('invalid or hidden Child Group URLs remain unavailable without changing current Sports data', async () => {
  const groupFramework = between('function visibleCategoryChildGroups', 'function renderCategoryGroupNavigation');
  assert(groupFramework.includes('category.visible !== false'), 'hidden Child Groups must be excluded from customer navigation');
  assert(groupFramework.includes("requestedKey: invalidRequestedGroup ? '' : requestedKey"), 'invalid Child Group query must safely fall back to All');
  assert(groupFramework.includes('unavailable: hiddenRequestedChild'), 'hidden Child Group query must remain unavailable');
  const published = JSON.parse(await Deno.readTextFile(new URL('../published-admin-settings.json', import.meta.url))).snapshot;
  assert(!Object.values(published.categories || {}).some((category) => category.parentKey === 'sports'), 'this code task must not create real Sports Child Groups');
});

Deno.test('Child Group discovery is generic, ordered, and excludes current or already shown slugs', () => {
  const framework = between('function productsForCategoryGroup', 'function bindCategoryGroupNavigation');
  const categoryGroupDiscovery = new Function(`
    ${framework}
    return categoryGroupDiscovery;
  `)();
  const categories = {
    sports: { key: 'sports', title: 'Sports', visible: true },
    basketball: { key: 'basketball', title: 'Basketball', parentKey: 'sports', visible: true },
    soccer: { key: 'soccer', title: 'Soccer', parentKey: 'sports', visible: true },
    movies: { key: 'movies', title: 'Movies', visible: true },
    robots: { key: 'robots', title: 'Robots', parentKey: 'movies', visible: true },
    heroes: { key: 'heroes', title: 'Heroes', parentKey: 'movies', visible: true }
  };
  const products = [
    { slug: 'current', title: 'Current', visible: true, categories: ['sports', 'basketball'], categoryOrder: { basketball: 0, sports: 0 } },
    { slug: 'jordan', title: 'Jordan', visible: true, categories: ['sports', 'basketball'], categoryOrder: { basketball: 1, sports: 1 } },
    { slug: 'messi', title: 'Messi', visible: true, categories: ['sports', 'soccer'], categoryOrder: { sports: 2 } },
    { slug: 'brady', title: 'Brady', visible: true, categories: ['sports', 'soccer'], categoryOrder: { sports: 3 } },
    { slug: 'robot-current', title: 'Robot Current', visible: true, categories: ['movies', 'robots'], categoryOrder: { robots: 0 } },
    { slug: 'robot-two', title: 'Robot Two', visible: true, categories: ['movies', 'robots'], categoryOrder: { robots: 1 } },
    { slug: 'hero-one', title: 'Hero One', visible: true, categories: ['movies', 'heroes'], categoryOrder: { movies: 2 } }
  ];
  const sports = categoryGroupDiscovery('sports', 'basketball', 'current', products, categories, 4, 0);
  assert(sports.primary.map((item) => item.slug).join(',') === 'jordan', 'primary discovery must contain only the selected Child Group in its saved order and exclude current');
  assert(sports.secondary.map((item) => item.slug).join(',') === 'messi,brady', 'secondary discovery must use the Main Category without duplicating current or primary products');
  assert(categoryGroupDiscovery('sports', 'basketball', 'current', products, categories, 4, 1).secondary.map((item) => item.slug).join(',') === 'brady,messi', 'secondary discovery must rotate while preserving the preferred sibling-product pool');
  const movies = categoryGroupDiscovery('movies', 'robots', 'robot-current', products, categories, 4, 0);
  assert(movies.primary.map((item) => item.slug).join(',') === 'robot-two' && movies.secondary.map((item) => item.slug).join(',') === 'hero-one', 'the same hierarchy algorithm must work for a non-Sports fixture');
  const allSlugs = [...sports.primary, ...sports.secondary].map((item) => item.slug);
  assert(new Set(allSlugs).size === allSlugs.length, 'discovery groups must never duplicate a slug');
});

Deno.test('Main Collection discovery shows up to twenty unique other products generically', () => {
  const framework = between('function productsForCategoryGroup', 'function categoryCollectionTitle');
  const mainCategoryDiscovery = new Function(`${framework}\nreturn mainCategoryDiscovery;`)();
  const sportsProducts = Array.from({ length: 25 }, (_, index) => ({
    slug: `legend-${index}`, title: `Legend ${index}`, visible: true, categories: ['sports'], categoryOrder: { sports: index }
  }));
  sportsProducts.push({ ...sportsProducts[2] }, { slug: 'hidden', visible: false, categories: ['sports'] });
  const sports = mainCategoryDiscovery('sports', 'legend-0', sportsProducts, 20, 0);
  assert(sports.length === 20 && !sports.some((product) => product.slug === 'legend-0'), 'Other Legends must cap at twenty and exclude the selected product');
  assert(new Set(sports.map((product) => product.slug)).size === sports.length, 'Other Legends must not contain duplicate slugs');
  const movies = mainCategoryDiscovery('movies', 'movie-0', [
    { slug: 'movie-0', visible: true, categories: ['movies'] },
    { slug: 'movie-1', visible: true, categories: ['movies'] },
    { slug: 'sports-only', visible: true, categories: ['sports'] }
  ], 20, 0);
  assert(movies.map((product) => product.slug).join(',') === 'movie-1', 'the same discovery helper must work for a non-Sports Main Collection');
  assert(sportsHtml.includes('data-main-collection-discovery-title="Other Legends"'), 'Sport Legends must label its Main Collection discovery section Other Legends');
});

Deno.test('showroom pricing is correct immediately and updates synchronously when selection changes', async () => {
  const pricingWindow = {};
  new Function('window', await Deno.readTextFile(new URL('../pricing.js', import.meta.url)))(pricingWindow);
  const purchaseSource = between('function showroomPurchaseMarkup', 'function selectSportsOption');
  let centralPriceCalls = 0;
  const calculateCutoutPrice = (height) => {
    centralPriceCalls += 1;
    return pricingWindow.MVPLUX_PRICING.calculateHeightPrice(height, {});
  };
  const updateShowroomPurchase = new Function('dependencies', `
    const { getShowroomOriginalPrice, resolveSellableProductHeight, getStandeeSlug, getAdminProducts, ensureFinishChoices, updateBuilderOriginalDisplay } = dependencies;
    ${purchaseSource}
    return updateShowroomPurchase;
  `)({
    getShowroomOriginalPrice: (height) => calculateCutoutPrice(height),
    resolveSellableProductHeight: (height) => pricingWindow.MVPLUX_PRICING.resolveMerchandiseHeight(height, {}),
    getStandeeSlug: (value) => String(value).toLowerCase().replace(/\W+/g, '-'), getAdminProducts: () => ({}), ensureFinishChoices: () => {},
    updateBuilderOriginalDisplay: (builder) => {
      builder.dataset.originalPrice = String(calculateCutoutPrice(Number(builder.dataset.originalHeight)));
      builder.querySelector('.live-size-price').textContent = `$${Number(builder.dataset.originalPrice).toFixed(2)}`;
    }
  });
  const window = new Window();
  window.document.body.innerHTML = `<div class="size-builder"><label class="showroom-size-button"><input type="radio" value="original" checked><span></span></label><label class="showroom-size-button"><input type="radio" value="custom"><span></span></label><input class="custom-height-input"><span class="live-size-price">Calculating...</span></div>`;
  const builder = window.document.querySelector('.size-builder');
  updateShowroomPurchase({ builder }, 'Known 72', 72, 'known-72');
  assert(builder.dataset.originalHeight === '72' && builder.querySelector('.live-size-price').textContent === '$118.56', 'known original height must calculate immediately with the central pricing rules');
  updateShowroomPurchase({ builder }, 'Known 36', 36, 'known-36');
  assert(builder.dataset.originalHeight === '36' && builder.querySelector('.live-size-price').textContent === '$50.00', 'selecting another product must immediately replace height and price');
  assert(centralPriceCalls >= 4, 'both selection updates must use central price calculation without a timer');
  const init = source.slice(source.indexOf("document.addEventListener('DOMContentLoaded'"));
  assert(init.indexOf('initializeCategoryShowroomExperience()') < init.indexOf('await authStatePromise'), 'customer storefront initialization must remain available before waiting for optional authentication');
  assert(init.includes('if (!storefrontPresentationRendered || (privateAdminStateLoaded && shouldUsePrivateAdminState()))'), 'Admin private preview must initialize only after its private state is available');
});
