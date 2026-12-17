'use strict';
const $id = (id) => document.getElementById(id);
const panel = $id('hub'),
  esc = (x) => escapeHTML(String(x)),
  now = () => Math.floor(Date.now() / 1000);
const money = (x) => formatPHP(x / 100),
  dateLabel = (x) => new Date(x * 1000).toLocaleString();
const img = (id) => './games/assets/covers/' + id + '.webp';
const title = (id) => GAMES.find((g) => g.id === id)?.title;
const icons = [
  'crown',
  'fortune-tiger',
  'lion-link',
  'rising-rockets',
  'wild-bandito',
  'fortune-gems',
  'color-game',
];
let player = null,
  guest = {},
  online = false,
  ready = false,
  queue = Promise.resolve(),
  loadTimer;
let reminder = Number(localStorage.getItem('rp.reminder')) || 30,
  lastReminder = now();
const account = () => player || guest;

async function api(action, data = {}) {
  const response = await fetch('/api/' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, player: player?.id }),
    signal: AbortSignal.timeout(12000),
    keepalive: true,
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}
function report(err) {
  if (panel.open) $id('hubError').textContent = err.message;
  else showToast(err.message, 'error');
}
function restore(user) {
  player = user;
  try {
    guest = JSON.parse(localStorage.getItem('rp.guest')) || {};
  } catch {
    guest = {};
  }
  guest.balance = Math.round(loadPersistedBalance() * 100);
  const a = account();
  a.history ||= [];
  a.prefs ||= {};
  a.prefs.recent ||= [];
  a.avatar ||= 'crown';
  appState.favorites = new Set(a.prefs.favorites || []);
  appState.balance = a.balance / 100;
  updateBalanceUI();
  renderActivity();
  renderLobbyGames();
}
function saveGuest() {
  localStorage.setItem('rp.guest', JSON.stringify(guest));
}
function savePrefs() {
  const a = account();
  a.prefs.favorites = [...appState.favorites];
  if (!player) return saveGuest();
  const data = { ...a.prefs, avatar: a.avatar };
  queue = queue.then(() => a === player && api('prefs', data)).catch(report);
}
function rememberGame(id) {
  const prefs = account().prefs;
  prefs.recent = [id, ...prefs.recent.filter((v) => v !== id)].slice(0, 8);
  savePrefs();
  renderActivity();
}
function recordCredits(kind, delta, game = '') {
  const a = account(),
    balance = Math.round(appState.balance * 100) + delta;
  if (!Number.isSafeInteger(balance) || balance < 0 || balance > 1e14)
    return showToast('Invalid balance', 'error');
  appState.balance = balance / 100;
  a.balance = balance;
  a.history = [{ kind, game, delta, balance, stamp: now() }, ...a.history].slice(0, 100);
  updateBalanceUI();
  renderActivity();
  if (!player) return saveGuest();
  // Serialize changes; on conflict discard pending changes for this stale snapshot.
  const nonce = crypto.randomUUID();
  queue = queue.then(async () => {
    if (a !== player || !ready) return;
    try {
      const result = await api('wallet', { nonce, kind, game, delta, version: a.version });
      a.version = result.player.version;
    } catch (err) {
      closeGameModal();
      ready = false;
      report(err);
      try {
        restore((await api('state')).player);
        ready = true;
      } catch {
        showToast('Wallet disconnected. Reload before playing.', 'error');
      }
    }
  });
}
function processCashierTransaction() {
  const cents = Math.round(Number($id('cashierAmountInput').value) * 100);
  const add = appState.cashierTab === 'deposit';
  if (!ready || !Number.isInteger(cents) || cents < 10000 || cents > 1e8)
    return showToast('Use 100 to 1,000,000 credits', 'error');
  if (!add && cents > account().balance) return showToast('Insufficient credits', 'error');
  if (add && !canPlay()) return;
  if (!player && add) {
    const day = Math.floor(now() / 86400);
    if (guest.day !== day) {
      guest.day = day;
      guest.added = 0;
    }
    if (guest.daily && guest.added + cents > guest.daily)
      return showToast('Daily credit limit reached', 'error');
    guest.added += cents;
  }
  recordCredits(add ? 'add' : 'remove', add ? cents : -cents);
  closeCashierModal();
}
function gameURL(url, sep, mode, bal) {
  return url + sep + 'mode=' + mode + '&balance=' + (mode === 'demo' ? 10000 : bal);
}
function watchLoad(frame, loader) {
  clearTimeout(loadTimer);
  loader.querySelector('button')?.remove();
  loadTimer = setTimeout(() => {
    if (!loader.classList.contains('hidden')) {
      $id('gmLoadingText').textContent = 'Taking longer than expected';
      const b = document.createElement('button');
      b.textContent = 'Try again';
      b.onclick = reloadPlayableGame;
      loader.append(b);
    }
  }, 12000);
}
function canPlay() {
  if (!ready) {
    showToast('Waiting for wallet', 'error');
    return false;
  }
  if (account().paused > now()) {
    hub('limits');
    return false;
  }
  return true;
}
function row(x, y) {
  return `<div class="entry"><span>${x}</span><strong>${y}</strong></div>`;
}
function historyLine(t) {
  const name =
    title(t.game) ||
    { add: 'Added credits', remove: 'Removed credits', welcome: 'Starting credits' }[t.kind] ||
    'Play';
  return row(
    esc(name) + '<small>' + dateLabel(t.stamp) + '</small>',
    (t.delta > 0 ? '+' : '') + money(t.delta) + '<small>Balance ' + money(t.balance) + '</small>',
  );
}
function renderActivity() {
  const a = account(),
    last = a.history[0];
  $id('accountBtn').querySelector('img').src = img(icons.includes(a.avatar) ? a.avatar : 'crown');
  $id('accountBtn').querySelector('span').textContent = player?.name || (online ? 'Sign in' : 'Guest');
  $id('activityAmount').textContent = last ? money(last.delta) : formatPHP(appState.balance);
  $id('activityLabel').textContent = last
    ? 'Latest change · ' + (title(last.game) || last.kind)
    : 'Starting demo balance';
  $id('activityLines').innerHTML =
    a.history.slice(0, 2).map(historyLine).join('') ||
    '<p>Your latest wallet moves will appear here.</p>';
  const replies = a.tickets?.filter((t) => t.reply).length || 0;
  $id('inboxBtn').textContent = replies ? 'Replies (' + replies + ')' : 'Inbox';
  const shelf = (label, ids) =>
    `<h3>${label}</h3><div class="shelf">${
      ids
        .map((id) => GAMES.find((g) => g.id === id))
        .filter(Boolean)
        .map(renderGameCard)
        .join('') || '<p>Nothing here yet</p>'
    }</div>`;
  if (!appState.currentGame)
    $id('library').innerHTML =
      shelf('Recently played', a.prefs.recent) + shelf('Favorites', [...appState.favorites]);
}
function display(label, html) {
  $id('hubTitle').textContent = label;
  $id('hubContent').innerHTML = html;
  $id('hubError').textContent = '';
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
const link = (view, label) => `<button type="button" onclick="hub('${view}')">${label}</button>`;
const back = () => '<div class="links">' + link('profile', '‹ Account') + '</div>';
function toggleSupportDrawer() {
  hub('support');
}
function hub(view) {
  const a = account();
  if (view === 'terms')
    return display(
      'Demo terms',
      '<p>For adults aged 21 and over. Only virtual credits are used. Credits cannot be bought, sold or exchanged. All outcomes are simulations. There are no payouts, live dealers or real prizes.</p><p>Closing a game during a round may discard unfinished play. Demo balances can be reset. Game names identify the simulations and imply no provider integration.</p>',
    );
  if (view === 'privacy')
    return display(
      'Privacy',
      '<p>Guest history, preferences and credits stay in this browser. Clear site data to erase them. Local accounts, password hashes, messages, recovery hashes and play history are stored on this computer in the demo database. The local administrator can view accounts, activity and support messages.</p><p>Use a nickname and unique test password. Never enter payment or identity information. Styles and fonts load from third-party services. Deleting the local database removes all server accounts.</p>',
    );
  if (view === 'profile') {
    const auth = player
      ? (player.name === 'admin' ? link('admin', 'Administrator') : '') +
        '<button onclick="signOut()">Sign out</button>'
      : online
        ? link('login', 'Sign in') + link('register', 'Create account') + link('recover', 'Recover')
        : '<p>Guest mode · Start the local server for accounts.</p>';
    return display(
      player?.name || 'Guest profile',
      `<div class="links">${auth}</div>
      <div class="identity"><img src="${img(icons.includes(a.avatar) ? a.avatar : 'crown')}" alt=""><div><small>DEMO CREDITS</small><strong>${money(a.balance)}</strong></div></div>
      <div class="avatars">${icons.map((i) => `<button aria-label="Avatar ${i}" onclick="avatar('${i}')"><img alt="" src="${img(i)}"></button>`).join('')}</div>
      <div class="links"><button onclick="panel.close();selectCategory('vip')">My games</button>${link('history', 'History') + link('limits', 'Play limits') + link('support', 'Inbox')}</div>
      <button type="button" onclick="motion()">Reduce motion · ${document.body.classList.contains('quiet') ? 'On' : 'Off'}</button>
      <p>21+ demo · No real money</p>`,
    );
  }
  if (view === 'history')
    return display(
      'Wallet history',
      back() +
        '<p>Last 100 credit changes. Practice rounds are separate.</p>' +
        (a.history.map(historyLine).join('') || '<p>No entries yet.</p>'),
    );
  if (view === 'limits')
    return display(
      'Play limits',
      back() +
        `<form data-action="limits">
    <label>Daily credit additions (0 for no limit, resets at midnight UTC)<input type="number" min="0" max="1000000" name="daily" value="${(a.daily || 0) / 100}" required></label>
    <label>Session reminder in minutes<input type="number" name="reminder" min="1" max="180" value="${reminder}" required></label>
    <label>Take a break<select name="minutes"><option value="0">Keep current setting</option><option value="15">15 minutes</option><option value="60">One hour</option><option value="1440">One day</option><option value="10080">One week</option></select></label>
    <p>${a.paused > now() ? 'Paused until ' + dateLabel(a.paused) : 'A break locks this profile out of lobby play and credit additions until it ends.'}</p>
    <button>Save limits</button></form>`,
    );
  if (view === 'support') {
    const tickets = player
      ? `<form data-action="support"><label>Message the local operator<textarea name="message" maxlength="500" required></textarea></label><button>Send ticket</button></form><button onclick="refreshInbox()">Refresh replies</button>${a.tickets.map((t) => row(esc(t.message), esc(t.reply || 'Pending'))).join('')}`
      : '<p>Sign in on the local server to send a support ticket.</p>';
    return display(
      'Support inbox',
      back() +
        '<p>My games holds favorites and recent games. Practice rounds start with 10,000 separate credits. No real deposits or withdrawals are processed.</p>' +
        tickets,
    );
  }
  if (view === 'admin') return adminView().catch(report);
  const label = { register: 'Create account', login: 'Sign in', recover: 'Reset password' }[view];
  const authLinks =
    view === 'login'
      ? '<div class="links">' +
        link('register', 'Create account') +
        link('recover', 'Recover') +
        '</div>'
      : '';
  display(
    label,
    back() +
      authLinks +
      `<form data-action="${view}">
    <label>Nickname<input name="name" autocomplete="username" pattern="[a-zA-Z0-9_]{3,24}" maxlength="24" required></label>
    ${view === 'register' ? '<button type="button" onclick="demoCode(this.form)">Send demo code</button><output id="inbox"></output><label>Verification code<input name="code" inputmode="numeric" pattern="[0-9]{6}" required></label><label><input type="checkbox" required> I am 21 or older</label>' : ''}
    ${view === 'recover' ? '<label>Saved recovery code<input name="recovery" required></label>' : ''}
    <label>${view === 'login' ? 'Password' : 'New password'} · 10+ characters<input name="password" type="password" autocomplete="${view === 'login' ? 'current-password' : 'new-password'}" minlength="10" maxlength="128" required></label>
    <button>${label}</button></form><p>Local demo only. Use test credentials.</p>`,
  );
}
function avatar(id) {
  account().avatar = id;
  savePrefs();
  renderActivity();
  hub('profile');
}
async function demoCode(form) {
  try {
    const result = await api('code', { name: form.elements.name.value });
    $id('inbox').textContent = 'Demo inbox · ' + result.demoInbox + ' · valid for five minutes';
  } catch (err) {
    report(err);
  }
}
async function signOut() {
  try {
    await queue;
    await api('logout');
    restore(null);
    panel.close();
  } catch (err) {
    report(err);
  }
}
async function refreshInbox() {
  try {
    await queue;
    restore((await api('state')).player);
    hub('support');
  } catch (err) {
    report(err);
  }
}
async function adminView() {
  const data = await api('admin');
  display(
    'Administrator',
    back() +
      `<p>Local demo · Up to 100 recent records per section</p>
    <details open><summary>Accounts (${data.players.length})</summary>${data.players.map((p) => row(esc(p.name) + (p.paused > now() ? ' · paused' : ''), money(p.balance))).join('')}</details>
    <details open><summary>Support (${data.tickets.length})</summary>${data.tickets.map((t) => `<form data-action="reply">${row(esc(t.name), esc(t.message))}<input name="id" type="hidden" value="${t.id}"><label>Reply<textarea name="reply" maxlength="500" required>${esc(t.reply || '')}</textarea></label><button>Save reply</button></form>`).join('')}</details>
    <details><summary>Credit activity</summary>${data.ledger.map((t) => row(esc(t.name) + ' · ' + (title(t.game) || t.kind) + '<small>' + dateLabel(t.stamp) + '</small>', money(t.delta))).join('')}</details>`,
  );
}
panel.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target,
    action = form.dataset.action,
    data = Object.fromEntries(new FormData(form));
  const btn = form.querySelector('button:not([type])');
  btn.disabled = true;
  try {
    await queue;
    if (action === 'reply') {
      await api(action, { ...data, id: Number(data.id) });
      return await adminView();
    }
    if (action === 'limits') {
      reminder = Number(data.reminder);
      localStorage.setItem('rp.reminder', reminder);
      lastReminder = now();
      const minutes = Number(data.minutes),
        daily = Math.round(Number(data.daily) * 100);
      if (player) restore((await api(action, { minutes, daily })).player);
      else {
        guest.daily = daily;
        guest.paused = Math.max(guest.paused || 0, minutes ? now() + minutes * 60 : 0);
        saveGuest();
      }
      return hub('limits');
    }
    const result = await api(action, data);
    restore(result.player);
    if (action === 'support') return hub('support');
    if (result.recovery)
      return display(
        'Save this recovery code',
        `<p>Store this code privately. It replaces any earlier code and only appears once.</p><code>${esc(result.recovery)}</code>${back()}`,
      );
    hub('profile');
  } catch (err) {
    report(err);
  } finally {
    btn.disabled = false;
  }
});
function motion() {
  document.body.classList.toggle('quiet');
  localStorage.setItem('rp.motion', document.body.classList.contains('quiet') ? 'reduce' : 'normal');
  hub('profile');
}
async function initDemo() {
  document.body.classList.toggle('quiet', localStorage.getItem('rp.motion') === 'reduce');
  $id('picks').innerHTML = ['color-game', 'speed-baccarat', 'drop-ball']
    .map(
      (id) =>
        `<button class="pick" onclick="openGameModal('${id}','demo')"><img src="${img(id)}" alt="">Practice ${title(id)}</button>`,
    )
    .join('');
  restore(null);
  if (['127.0.0.1', 'localhost'].includes(location.hostname) && location.protocol === 'http:') {
    try {
      const result = await api('state');
      online = true;
      restore(result.player);
    } catch {
      showToast('Guest mode · Local accounts unavailable', 'error');
    }
  }
  ready = true;
  setInterval(() => {
    if (now() - lastReminder >= reminder * 60) {
      lastReminder = now();
      showToast('Session reminder · Consider a break');
    }
  }, 10000);
  if ('serviceWorker' in navigator && window.isSecureContext)
    navigator.serviceWorker.register('./sw.js').catch(() => {});
}
