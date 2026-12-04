const assert = (condition, message = 'assertion failed') => { if (!condition) throw new Error(message); };

const adminHtml = await Deno.readTextFile(new URL('../admin.html', import.meta.url));
const adminSource = await Deno.readTextFile(new URL('../admin.js', import.meta.url));
const migration = await Deno.readTextFile(new URL('../supabase/migrations/20261204120000_list_my_admin_sessions.sql', import.meta.url));

function sourceRange(start, end) {
  const from = adminSource.indexOf(start);
  const to = adminSource.indexOf(end, from + start.length);
  assert(from >= 0 && to > from, `missing source range ${start}`);
  return adminSource.slice(from, to);
}

function escapeAdminHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function adminDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleString([], {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
  });
}

function sessionToken(sessionId) {
  const payload = btoa(JSON.stringify({ session_id: sessionId }))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  return `header.${payload}.signature`;
}

function harness(client, confirm = () => true) {
  const elements = {};
  const make = (id) => {
    const element = {
      id,
      className: '',
      textContent: '',
      innerHTML: '',
      disabled: false,
      open: false,
      hidden: false,
      listeners: {},
      addEventListener(type, handler) { this.listeners[type] = handler; }
    };
    elements[id] = element;
    return element;
  };
  ['adminSignedInDevicesList', 'adminSignedInDevicesStatus', 'adminSignOutAllDevices', 'adminSignOutOtherDevices']
    .forEach(make);
  const details = make('adminSignedInDevices');
  const navigation = { href: 'admin.html#settings' };
  const storage = new Map();
  const api = new Function('dependencies', `
    const { getAdminClient, escapeAdminHtml, adminDate, localStorage, window, document } = dependencies;
    ${sourceRange('function describeAdminSessionClient', 'function setupAdminArchitectureWorkspace')}
    return {
      describeAdminSessionClient,
      currentAdminSessionId,
      loadAdminSignedInDevices,
      signOutAdminDevices,
      setupAdminSignedInDevices
    };
  `)({
    getAdminClient: () => client,
    escapeAdminHtml,
    adminDate,
    localStorage: {
      removeItem: (key) => storage.delete(key),
      getItem: (key) => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value)
    },
    window: { confirm, location: navigation },
    document: { getElementById: (id) => elements[id] || null }
  });
  return { ...api, elements, details, navigation, storage };
}

const chromeWindows = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const iphoneSafari = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const edgeMac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0';

Deno.test('Signed-in devices is a closed Settings panel and does not sign out from markup', () => {
  const panelStart = adminHtml.indexOf('id="admin-signed-in-devices"');
  const panelEnd = adminHtml.indexOf('id="admin-settings"', panelStart);
  const panel = adminHtml.slice(panelStart, panelEnd);
  assert(panelStart > adminHtml.indexOf('id="adminWorkspaceNav"'), 'the panel belongs on the Admin page');
  assert(panel.includes('data-admin-area="settings"') && panel.includes(' hidden'), 'the panel stays inside Settings and starts hidden with the other Settings sections');
  assert(panel.includes('<details id="adminSignedInDevices">') && !panel.includes('<details id="adminSignedInDevices" open'), 'Signed-in devices starts collapsed');
  assert(panel.includes('<summary><strong>Signed-in devices</strong></summary>'), 'the summary uses the existing details label');
  assert(panel.includes('id="adminSignOutOtherDevices"') && panel.includes('>Sign out other devices</button>'), 'other-devices sign-out is available');
  assert(panel.includes('id="adminSignOutAllDevices"') && panel.includes('admin-button admin-button-danger') && panel.includes('>Sign out all devices</button>'), 'all-devices sign-out uses the existing danger button');
  assert(!adminHtml.includes('auth.signOut') && !adminHtml.includes('signOutCurrentUser'), 'Admin markup must not call Supabase sign-out');
  assert(adminHtml.includes('admin.js?v=20261204-signed-in-devices'), 'admin.js cache key must change with this Admin script');
});

Deno.test('session labels come from the user agent and the current session is marked', async () => {
  const currentId = '11111111-1111-4111-8111-111111111111';
  const calls = [];
  const client = {
    auth: { getSession: async () => ({ data: { session: { access_token: sessionToken(currentId) } } }) },
    rpc: async (name) => {
      calls.push(name);
      return { data: [
        { id: '22222222-2222-4222-8222-222222222222', user_agent: iphoneSafari, ip: '203.0.113.10', created_at: '2026-12-01T15:00:00.000Z', refreshed_at: '2026-12-02T15:00:00.000Z', not_after: null },
        { id: currentId, user_agent: chromeWindows, ip: '198.51.100.8', created_at: '2026-12-04T14:00:00.000Z', refreshed_at: '2026-12-04T15:04:00.000Z', not_after: null },
        { id: '33333333-3333-4333-8333-333333333333', user_agent: '<script>', ip: null, created_at: null, refreshed_at: null, not_after: null }
      ], error: null };
    }
  };
  const page = harness(client);
  assert(page.describeAdminSessionClient(chromeWindows) === 'Chrome on Windows');
  assert(page.describeAdminSessionClient(iphoneSafari) === 'Safari on iPhone');
  assert(page.describeAdminSessionClient(edgeMac) === 'Edge on Mac');
  assert(page.describeAdminSessionClient('') === 'Unknown device');
  assert(page.currentAdminSessionId(sessionToken(currentId)) === currentId);
  assert(await page.loadAdminSignedInDevices() === true, 'a successful list resolves');
  assert(calls[0] === 'list_my_admin_sessions');
  const html = page.elements.adminSignedInDevicesList.innerHTML;
  assert(html.indexOf('Chrome on Windows') < html.indexOf('Safari on iPhone'), 'newer activity is listed first');
  assert(html.includes('data-admin-session-current="true"') && html.includes('This device'), 'the JWT session_id marks this device');
  assert((html.match(/This device/g) || []).length === 1, 'only the current session is marked');
  assert(html.includes('IP 198.51.100.8') && html.includes('IP 203.0.113.10') && html.includes('IP Unavailable'));
  assert(html.includes('Signed in') && html.includes('Last active') && html.includes('Unknown'));
  assert(html.includes('&lt;script&gt;') && !html.includes('<script>'), 'user agent text is escaped');
  assert(!html.includes('admin-system-notification'), 'session rows must not reuse the dashboard alert grid');
});

Deno.test('the device list stays quiet until opened and explains a missing migration', async () => {
  let calls = 0;
  const client = {
    auth: { getSession: async () => ({ data: { session: null } }) },
    rpc: async () => {
      calls += 1;
      return { data: null, error: { message: 'Could not find the function public.list_my_admin_sessions' } };
    }
  };
  const page = harness(client);
  page.setupAdminSignedInDevices();
  assert(typeof page.details.listeners.toggle === 'function', 'opening the panel loads sessions');
  page.details.open = false;
  await page.details.listeners.toggle();
  assert(calls === 0 && page.elements.adminSignedInDevicesStatus.textContent === '', 'a closed panel does not call Supabase');
  page.details.open = true;
  await page.details.listeners.toggle();
  assert(calls === 1, 'opening the panel requests the session list once');
  assert(page.elements.adminSignedInDevicesStatus.textContent.includes('until the session migration is applied'), 'a missing function explains how to proceed');
  assert(page.elements.adminSignedInDevicesStatus.textContent.includes('Sign-out buttons still work'));
  assert(page.elements.adminSignedInDevicesList.innerHTML === '');
});

Deno.test('sign-out asks first, then uses global or others scope', async () => {
  const calls = [];
  const client = {
    auth: {
      getSession: async () => ({ data: { session: null } }),
      signOut: async (options) => {
        calls.push(options);
        return { error: null };
      }
    },
    rpc: async () => ({ data: [], error: null })
  };
  const cancelled = harness(client, () => false);
  await cancelled.signOutAdminDevices('global');
  assert(calls.length === 0, 'cancel leaves every session signed in');
  assert(cancelled.navigation.href === 'admin.html#settings');

  const all = harness(client, () => true);
  ['mvpluxAdminSignedIn', 'mvpluxAdminAnywhere', 'mvpluxIsAdminApproved', 'mvpluxSignedInName', 'mvpluxCustomerSignedIn']
    .forEach((key) => all.storage.set(key, 'true'));
  await all.signOutAdminDevices('global');
  assert(JSON.stringify(calls.at(-1)) === JSON.stringify({ scope: 'global' }));
  assert(all.navigation.href === 'signin.html', 'global sign-out returns to the login screen');
  assert(all.storage.size === 0, 'global sign-out clears the cached signed-in presentation');

  const others = harness(client, (message) => message.includes('other device'));
  await others.signOutAdminDevices('others');
  assert(JSON.stringify(calls.at(-1)) === JSON.stringify({ scope: 'others' }));
  assert(others.navigation.href === 'admin.html#settings', 'other-device sign-out keeps this browser signed in');
  assert(others.elements.adminSignedInDevicesStatus.textContent.includes('Other devices were signed out'));
  assert(others.elements.adminSignOutOtherDevices.disabled === false);

  const failed = harness({
    auth: { signOut: async () => ({ error: { message: 'network down' } }) },
    rpc: async () => ({ data: [], error: null })
  }, () => true);
  await failed.signOutAdminDevices('global');
  assert(failed.navigation.href === 'admin.html#settings', 'a failed global sign-out stays on the Admin page');
  assert(failed.elements.adminSignedInDevicesStatus.textContent.includes('network down'));
  assert(failed.elements.adminSignOutAllDevices.disabled === false);
});

Deno.test('list_my_admin_sessions is admin-only and does not grant anonymous execute', () => {
  assert(migration.includes('create or replace function public.list_my_admin_sessions()'));
  assert(migration.includes('security definer'));
  assert(migration.includes("set search_path = ''"));
  assert(migration.includes('if not public.is_current_user_admin()'));
  assert(migration.includes("raise exception 'Admin access is required.'"));
  assert(migration.includes('from auth.sessions as s'));
  assert(migration.includes('s.user_id = (select auth.uid())'));
  assert(migration.includes('s.not_after is null or s.not_after > pg_catalog.now()'));
  for (const column of ['s.id', 's.user_agent', 'pg_catalog.host(s.ip)', 's.created_at', 's.refreshed_at at time zone', 's.not_after']) {
    assert(migration.includes(column), `migration must return ${column}`);
  }
  assert(migration.includes('revoke all on function public.list_my_admin_sessions() from public, anon, authenticated;'));
  assert(migration.includes('grant execute on function public.list_my_admin_sessions() to authenticated;'));
  assert(!/grant execute on function public\.list_my_admin_sessions\(\) to (anon|public)/i.test(migration));
});
