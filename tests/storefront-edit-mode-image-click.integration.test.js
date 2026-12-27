import { Window } from 'npm:happy-dom@18.0.1';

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

function clickEvent(window, target) {
  const event = new window.MouseEvent('click', { bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}

function pointerEvent(window, type, target, clientX, clientY) {
  const EventCtor = window.PointerEvent || window.MouseEvent;
  const event = new EventCtor(type, { bubbles: true, cancelable: true, clientX, clientY });
  target.dispatchEvent(event);
  return event;
}

function editModeRuntime({ editing = true } = {}) {
  const window = new Window({ url: 'https://mvpluxcreations.com/index.html' });
  window.document.body.innerHTML = `
    <article class="product-card admin-master-category-card">
      <a href="sports-legends.html" class="product-image-link">
        <div class="product-stage-preview admin-category-storefront-stage">
          <img class="product-cutout admin-editable-image" alt="Sports">
        </div>
      </a>
    </article>
    <article class="category-card sports-player-card" data-product-id="kobe-bryant" data-sports-player="kobe-bryant">
      <span class="category-card-media"><img class="admin-editable-image" alt="Kobe Bryant"></span>
    </article>
  `;
  if (editing) window.document.body.classList.add('admin-anywhere-on');

  const selected = [];
  const jumps = [];
  const navigations = [];
  const handleSource = sourceRange(storefrontSource, 'function handleInlineAdminImageSelect', '\n\nfunction fileToSmallDataUrl');
  const handleInlineAdminImageSelect = new Function('document', 'selectInlineAdminImage', `${handleSource}; return handleInlineAdminImageSelect;`)(
    window.document,
    (image) => { selected.push(image); image?.classList.add('admin-image-selected'); }
  );
  window.document.addEventListener('click', handleInlineAdminImageSelect, true);
  window.document.querySelector('.product-image-link').addEventListener('click', (event) => {
    if (!event.defaultPrevented) navigations.push(event.currentTarget.getAttribute('href'));
  });
  window.document.querySelector('.category-card img').addEventListener('click', () => {
    if (window.document.body.classList.contains('admin-anywhere-on')) return;
    jumps.push('selected-standee');
  });
  window.document.addEventListener('click', (event) => {
    if (window.document.body.classList.contains('admin-anywhere-on')) return;
    if (event.target.closest?.('[data-sports-player]')) jumps.push('sports-showroom');
  });

  const homepageImage = window.document.querySelector('.product-image-link img');
  const categoryImage = window.document.querySelector('.category-card img');
  homepageImage._adminImageState = { x: 0, y: 0, scale: 1, rotate: 0 };
  categoryImage._adminImageState = { x: 0, y: 0, scale: 1, rotate: 0 };

  const bindDrag = (image) => {
    image.addEventListener('pointerdown', (event) => {
      if (!window.document.body.classList.contains('admin-anywhere-on')) return;
      event.preventDefault();
      event.stopPropagation();
      const startX = event.clientX;
      const startY = event.clientY;
      const baseX = Number(image._adminImageState.x || 0);
      const baseY = Number(image._adminImageState.y || 0);
      const move = (moveEvent) => {
        image._adminImageState.x = baseX + moveEvent.clientX - startX;
        image._adminImageState.y = baseY + moveEvent.clientY - startY;
        image.style.setProperty('--admin-x', `${image._adminImageState.x}px`);
        image.style.setProperty('--admin-y', `${image._adminImageState.y}px`);
      };
      const stop = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', stop);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', stop);
    });
  };
  bindDrag(homepageImage);
  bindDrag(categoryImage);

  return { window, homepageImage, categoryImage, selected, jumps, navigations };
}

Deno.test('Edit Mode image clicks stay on the card and keep the dragged transform', () => {
  const runtime = editModeRuntime({ editing: true });
  const homepageClick = clickEvent(runtime.window, runtime.homepageImage);
  assert(homepageClick.defaultPrevented, 'Edit Mode must cancel homepage collection-card link navigation');
  assert(runtime.navigations.length === 0, 'releasing a homepage collection image must not open the collection page');
  assert(runtime.selected.includes(runtime.homepageImage), 'the homepage collection image must stay selected');

  const categoryClick = clickEvent(runtime.window, runtime.categoryImage);
  assert(categoryClick.defaultPrevented, 'Edit Mode must cancel the category card jump');
  assert(runtime.jumps.length === 0, 'releasing a category character image must not scroll to the selected standee');

  pointerEvent(runtime.window, 'pointerdown', runtime.homepageImage, 40, 50);
  pointerEvent(runtime.window, 'pointermove', runtime.window, 58, 37);
  pointerEvent(runtime.window, 'pointerup', runtime.window, 58, 37);
  const homepageDragClick = clickEvent(runtime.window, runtime.homepageImage);
  assert(homepageDragClick.defaultPrevented && runtime.navigations.length === 0, 'dragging a homepage collection image must not navigate after mouseup');
  assert(runtime.homepageImage._adminImageState.x === 18 && runtime.homepageImage._adminImageState.y === -13, 'the homepage drag transform must survive the click that follows mouseup');
  assert(runtime.homepageImage.style.getPropertyValue('--admin-x') === '18px' && runtime.homepageImage.style.getPropertyValue('--admin-y') === '-13px', 'the homepage image must keep its dragged CSS transform');

  pointerEvent(runtime.window, 'pointerdown', runtime.categoryImage, 10, 10);
  pointerEvent(runtime.window, 'pointermove', runtime.window, 22, 26);
  pointerEvent(runtime.window, 'pointerup', runtime.window, 22, 26);
  const categoryDragClick = clickEvent(runtime.window, runtime.categoryImage);
  assert(categoryDragClick.defaultPrevented && runtime.jumps.length === 0, 'dragging a category character must not jump the showroom after mouseup');
  assert(runtime.categoryImage._adminImageState.x === 12 && runtime.categoryImage._adminImageState.y === 16, 'the category-card drag transform must survive the click that follows mouseup');
});

Deno.test('customer collection and category cards still navigate when Edit Mode is off', () => {
  const runtime = editModeRuntime({ editing: false });
  const homepageClick = clickEvent(runtime.window, runtime.homepageImage);
  assert(!homepageClick.defaultPrevented, 'customer homepage collection cards must keep their normal link click');
  assert(runtime.navigations[0] === 'sports-legends.html', 'customers must still open the collection page from the card image');

  clickEvent(runtime.window, runtime.categoryImage);
  assert(runtime.jumps.includes('selected-standee') && runtime.jumps.includes('sports-showroom'), 'customers must still select the category character after Edit Mode is off');
});

Deno.test('Edit Mode click handler blocks collection links and card jumps in source', () => {
  const handle = sourceRange(storefrontSource, 'function handleInlineAdminImageSelect', '\n\nfunction fileToSmallDataUrl');
  const sports = sourceRange(storefrontSource, 'function bindSportsShowroomClicks', '\n\nfunction showSportsSubcollectionWithoutProduct');
  const generic = sourceRange(storefrontSource, 'function setupGenericCategoryShowroom', '\n\nfunction normalizeFrontPageCategoryLinks');
  assert(handle.includes("document.body.classList.contains('admin-anywhere-on')"), 'the image click handler must stay Edit Mode only');
  assert(handle.includes('event.preventDefault()') && handle.includes('event.stopPropagation()'), 'Edit Mode image clicks must cancel the parent link or card action');
  assert(handle.includes("a.product-image-link") && handle.includes('img.admin-editable-image'), 'homepage collection image links must be covered even when the click lands beside the cutout');
  assert(sports.includes("admin-anywhere-on") && sports.includes('.category-card img, .sports-player-card img'), 'Sports card clicks must ignore Edit Mode image positioning');
  assert(generic.includes("admin-anywhere-on") && generic.includes('event.stopPropagation()'), 'generic category card image clicks must not jump the showroom in Edit Mode');
});
