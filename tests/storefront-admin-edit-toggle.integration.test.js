import { Window } from 'npm:happy-dom@18.0.1';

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

function sourceRange(source, start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  assert(from >= 0 && to > from, `missing source range ${start}`);
  return source.slice(from, to);
}

async function renderAdminHeader({ editing = false } = {}) {
  const [source, html] = await Promise.all([
    Deno.readTextFile(new URL('../script.js', import.meta.url)),
    Deno.readTextFile(new URL('../index.html', import.meta.url))
  ]);
  const window = new Window({ url: 'https://mvpluxcreations.com/index.html' });
  window.document.write(html);
  const storage = memoryStorage({
    mvpluxCustomerSignedIn: 'true',
    mvpluxSignedInName: 'Admin',
    mvpluxIsAdminApproved: 'true',
    mvpluxAdminViewModeV2: editing ? 'edit' : 'published',
    ...(editing ? { mvpluxAdminAnywhere: 'true' } : {})
  });
  const modeStart = source.indexOf('function addAdminModeButtonIfMissing');
  const modeEnd = source.indexOf('\n\nfunction addAdminDashboardLinkIfMissing', modeStart);
  const dashboardStart = modeEnd + 2;
  const dashboardEnd = source.indexOf('\n\nfunction refreshAdminViewControls', dashboardStart);
  const updateStart = source.indexOf('function updateAdminModeToggleButtons');
  const updateEnd = source.indexOf('\n\nasync function setAdminViewMode', updateStart);
  const renderStart = source.indexOf('function renderSharedAuthHeader');
  const renderEnd = source.indexOf('\n\nfunction setupAuthState', renderStart);
  const clicks = [];
  const render = new Function('document', 'localStorage', 'dependencies', `
    const { adminArchitectureViewModesEnabled, toggleCurrentPageAdminMode,
      setAdminViewMode, isAdminSignedIn, isCustomerSignedIn, getSignedInName, signOutCurrentUser,
      isInlineAdminEditingEnabled } = dependencies;
    function getAdminViewMode() { return isInlineAdminEditingEnabled() ? 'edit' : 'published'; }
    ${source.slice(modeStart, modeEnd)}
    ${source.slice(dashboardStart, dashboardEnd)}
    ${source.slice(updateStart, updateEnd)}
    ${source.slice(renderStart, renderEnd)}
    return { renderSharedAuthHeader, updateAdminModeToggleButtons };
  `)(window.document, storage, {
    adminArchitectureViewModesEnabled: () => true,
    toggleCurrentPageAdminMode: () => {},
    setAdminViewMode: (mode) => clicks.push(mode),
    isAdminSignedIn: () => false,
    isCustomerSignedIn: () => true,
    getSignedInName: () => 'Admin',
    signOutCurrentUser: () => {},
    isInlineAdminEditingEnabled: () => editing
  });
  render.renderSharedAuthHeader();
  render.updateAdminModeToggleButtons();
  return { window, clicks };
}

Deno.test('storefront Admin header shows only one Edit toggle and no Preview Changes or Published View buttons', async () => {
  const source = await Deno.readTextFile(new URL('../script.js', import.meta.url));
  const headerButtons = sourceRange(source, 'function addAdminModeButtonIfMissing', '\n\nfunction addAdminDashboardLinkIfMissing');
  assert(headerButtons.includes('data-admin-view-toggle'), 'architecture Admin header must render the single view toggle');
  assert(headerButtons.includes('>Edit</button>'), 'the non-editing header toggle must say Edit');
  assert(!headerButtons.includes('Preview Changes'), 'Preview Changes must be removed from the storefront header');
  assert(!headerButtons.includes('Published View'), 'Published View must be removed from the storefront header');
  assert(!headerButtons.includes('data-admin-view-mode="preview"') && !headerButtons.includes('data-admin-view-mode="published"'), 'the old three-button view controls must not be rendered');

  const published = await renderAdminHeader({ editing: false });
  const publishedHeader = published.window.document.querySelector('.auth-links');
  const publishedToggles = [...publishedHeader.querySelectorAll('[data-admin-view-toggle]')];
  assert(publishedToggles.length === 1, 'published view must show exactly one Admin header toggle');
  assert(publishedToggles[0].textContent === 'Edit', 'the published header toggle must say Edit');
  assert(![...publishedHeader.querySelectorAll('button')].some((button) => ['Preview Changes', 'Published View'].includes(button.textContent.trim())), 'published header must not show Preview Changes or Published View');

  const editing = await renderAdminHeader({ editing: true });
  const editingHeader = editing.window.document.querySelector('.auth-links');
  const editingToggles = [...editingHeader.querySelectorAll('[data-admin-view-toggle]')];
  assert(editingToggles.length === 1, 'Edit Mode must still show exactly one Admin header toggle');
  assert(editingToggles[0].textContent === 'Exit Edit', 'the editing header toggle must say Exit Edit');
  assert(editingToggles[0].classList.contains('active'), 'Exit Edit must be highlighted while Edit Mode is on');
  assert(![...editingHeader.querySelectorAll('button')].some((button) => ['Preview Changes', 'Published View'].includes(button.textContent.trim())), 'editing header must not show Preview Changes or Published View');
});

Deno.test('clicking Edit enters editable mode and Exit Edit returns to published live view', async () => {
  const source = await Deno.readTextFile(new URL('../script.js', import.meta.url));
  const modeSwitch = sourceRange(source, 'async function setAdminViewMode', '\n\nfunction renderAdminViewModeLabel');
  assert(modeSwitch.includes("localStorage.setItem(ADMIN_VIEW_MODE_KEY, nextMode)"), 'view changes must persist the chosen Edit or published mode');
  assert(modeSwitch.includes("if (nextMode === 'edit') localStorage.setItem('mvpluxAdminAnywhere', 'true')"), 'Edit must turn inline editing on');
  assert(modeSwitch.includes('else localStorage.removeItem(\'mvpluxAdminAnywhere\')'), 'leaving Edit must turn inline editing off');
  assert(modeSwitch.includes('flushInlineOwnedFieldSaves') && modeSwitch.includes('commitInlineAdminEdits'), 'Exit Edit must still save pending edits before leaving');

  const published = await renderAdminHeader({ editing: false });
  published.window.document.querySelector('[data-admin-view-toggle]').click();
  assert(published.clicks.join(',') === 'edit', 'clicking Edit must enter editable mode');

  const editing = await renderAdminHeader({ editing: true });
  editing.window.document.querySelector('[data-admin-view-toggle]').click();
  assert(editing.clicks.join(',') === 'published', 'clicking Exit Edit must return to the non-editable published live view');
});

Deno.test('legacy preview storage and default Admin view resolve to published customer view', async () => {
  const source = await Deno.readTextFile(new URL('../script.js', import.meta.url));
  const getMode = sourceRange(source, 'function getAdminViewMode', '\n\nfunction applyRequestedAdminViewMode');
  assert(getMode.includes("if (stored === 'edit') return 'edit'"), 'stored Edit Mode must still restore editing');
  assert(getMode.includes("return 'published'"), 'non-editing Admin view must default to the published customer website');
  assert(!getMode.includes("return stored"), 'stored preview must not restore the old preview mode');

  const applyMode = sourceRange(source, 'function applyRequestedAdminViewMode', '\n\nfunction isInlineAdminEditingEnabled');
  assert(applyMode.includes("requested === 'edit' ? 'edit' : 'published'"), 'legacy preview links must not persist a stuck preview state');
});
