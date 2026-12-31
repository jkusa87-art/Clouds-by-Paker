'use strict';
// Wszystkie Twoje Chmury by Paker – program na Windows i Linuksa (Electron). Łączy się z chmurami prosto z komputera użytkownika, przez silnik rclone.
const { app, BrowserWindow, Menu, dialog, ipcMain, net, safeStorage, session, shell } = require('electron');
const idle = require('./zajete.js'); // przed pierwszym ipcMain.handle
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), { pathToFileURL } = require('url');
const I18N = require('./ui/i18n'), Engine = require('./lib/engine'), P = require('./lib/paths'), localClouds = require('./lib/local');
if (['remote-debugging-port', 'remote-debugging-pipe', 'remote-debugging-address', 'remote-allow-origins', 'inspect', 'inspect-brk', 'load-extension', 'disable-web-security'].some((x) => app.commandLine.hasSwitch(x))) { console.error('Niedozwolony przełącznik'); process.exit(3); } // nikt nie przejmie kont przez port debugowania
const TEST = process.env.PAKER_TEST_DIR; if (TEST) { app.setPath('userData', TEST); app.setPath('desktop', TEST); }
const UI = pathToFileURL(path.join(__dirname, 'ui', 'index.html')).href, REPO = 'jkusa87-art/Clouds-by-Paker', DATA = app.getPath('userData');
const store = require('./lib/store')(DATA), saveDir = require('./lib/paker-folder')('Chmury', 'Clouds'), saved = store.get('accounts', []);
const BIN = path.join(app.isPackaged ? path.join(process.resourcesPath, 'engine') : path.join(__dirname, 'engine'), Engine.NAME + (process.platform === 'win32' ? '.exe' : ''));
let win = null, lang = 'en', engine = null, ready = null, updateTo = '', nextId = 1, login = null, quitting = false, lastScan = null;
const T = (k, v) => I18N.t(lang, k, v), send = (n, d) => { if (win && !win.isDestroyed()) win.webContents.send('ui', n, d); }, say = (t) => send('toast', t);
const asks = new Map(), ask = (o) => new Promise((done) => { const id = nextId++; asks.set(id, done); send('ask', { id, ...o }); });

/* ───── silnik i zaszyfrowany plik kont ───── */
const canKeep = () => !!TEST || (safeStorage.isEncryptionAvailable() && (process.platform !== 'linux' || safeStorage.getSelectedStorageBackend() !== 'basic_text'));
function secret() {
  const f = path.join(DATA, 'klucz.dat'); let v = '';
  if (!canKeep()) { fs.rmSync(f, { force: true }); return crypto.randomBytes(24).toString('hex'); } // bez schowka systemu konta działają do zamknięcia programu
  try { const b = fs.readFileSync(f); v = safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(b) : b.toString(); } catch { /* pierwszy raz */ }
  if (!/^[0-9a-f]{48}$/.test(v)) { v = crypto.randomBytes(24).toString('hex'); fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(f, safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(v) : v, { mode: 0o600 }); }
  return v;
}
async function boot() {
  engine = Engine({ bin: BIN, file: path.join(DATA, 'chmury.conf'), pass: secret(), extra: TEST ? JSON.parse(process.env.PAKER_TEST_RCLONE || '{}') : {}, log: TEST ? (s) => process.env.PAKER_TEST_LOG && console.error(s.trim()) : undefined });
  await engine.killOld(); engine.prepare(); await engine.start();
  const have = new Set((await engine.rc('config/listremotes')).remotes || []); // konto bez wpisu w silniku trzeba połączyć od nowa
  for (const a of [...saved]) if (a.type !== 'folder' && !have.has(a.id)) saved.splice(saved.indexOf(a), 1); store.save('accounts');
}

/* ───── konta ───── */
const TYPES = ['drive', 'onedrive', 'dropbox', 'pcloud', 'mega', 'webdav', 'smb', 'sftp', 'folder', 'crypt'], OAUTH = ['drive', 'onedrive', 'dropbox', 'pcloud'];
const acc = (id) => { const a = saved.find((x) => x.id === id); if (!a) throw new Error('konto'); return a; };
const base = (a) => (a.type === 'folder' ? a.path : a.id + ':'), full = (a, p, opt = '') => (a.type === 'folder' ? path.join(a.path, ...P.join(p).split('/')) : a.id + opt + ':' + P.join(p));
const info = new Map(), pub = (a) => ({ id: a.id, type: a.type, name: a.name, on: a.on, ...(info.get(a.id) || {}) });
let pushT = 0; const push = () => { if (!pushT) pushT = setTimeout(() => { pushT = 0; send('state', state()); }, 80); };
const state = () => ({ accounts: saved.map(pub), tasks: [...tasks.values()].map(({ run, stop, group, ...t }) => t) });
async function about(a) { try { const r = await engine.rc('operations/about', { fs: base(a) }, 90000), total = r.total || (r.used !== undefined && r.free !== undefined ? r.used + r.free : 0); info.set(a.id, { used: r.used, total, free: r.free !== undefined ? r.free : total && r.used !== undefined ? total - r.used : undefined }); } catch (e) { info.set(a.id, /not supported|doesn't support|about call/i.test(e.message) ? {} : { error: human(e) }); } push(); }
const human = (e) => { const m = String((e && e.message) || e); if (/przerwano|canceled/.test(m)) return T('Przerwano'); if (/no such host|dial tcp|network is unreachable|i\/o timeout|TimeoutError|aborted due to timeout|connection refused/i.test(m)) return T('Brak połączenia'); if (/invalid_grant|token expired|oauth2|unauthori[sz]ed|\b401\b|password|username|LOGON_FAILURE|Object \(typically, node or user\) not found|unable to authenticate/i.test(m)) return T('Nie udało się połączyć. Sprawdź dane i spróbuj jeszcze raz.'); if (/insufficient.*(storage|space|quota)|quota ?exceeded|storageQuota|over quota|no space left|not enough space/i.test(m)) return T('Brak miejsca w miejscu docelowym.'); return m.replace(/\s+/g, ' ').slice(0, 180); };
const label = (n, t) => { const taken = new Set(saved.map((x) => x.name.toLowerCase())); return P.free(String(n || '').trim().slice(0, 60) || t, taken, true); };
const S = (v, n = 300) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
/* Dane programu w Google (aplikacja komputerowa) leżą na pakersoft.com, tak jak w innych programach Paker: można je wymienić bez nowego wydania. Czytane jako tekst, nic się nie uruchamia. */
const KEYS = (t) => { const g = (k) => (new RegExp('\\b' + k + ":\\s*'([\\w.-]+)'").exec(t) || [])[1], k = { id: g('DRIVE_CLIENT_ID'), key: g('DRIVE_CLIENT_SECRET') }; return k.id && k.key ? k : null; };
async function googleKey() {
  const c = store.get('google', {}); try { const r = await net.fetch(process.env.PAKER_TEST_KEYS && TEST ? process.env.PAKER_TEST_KEYS : 'https://pakersoft.com/clouds/config.js', { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(15000) }), k = r.ok && KEYS(await r.text()); if (k) { Object.assign(c, k); store.save('google'); return k; } } catch { /* niżej ostatnie dobre dane */ }
  return c.id && c.key ? { id: c.id, key: c.key } : null;
}
async function add(o) {
  if (!TYPES.includes(o.type)) return { error: 'typ' };
  const a = { id: 'k' + crypto.randomBytes(5).toString('hex'), type: o.type, name: label(o.name, o.title || o.type) };
  if (o.type === 'folder') { if (!path.isAbsolute(o.path || '') || !fs.existsSync(o.path)) return { error: T('Wybierz folder') }; a.path = path.normalize(o.path); saved.push(a); store.save('accounts'); send('state', state()); about(a); return { id: a.id }; }
  let p = {};
  if (OAUTH.includes(o.type)) {
    const vars = {}; if (o.type === 'drive') { const k = o.clientId ? { id: S(o.clientId), key: S(o.clientSecret) } : await googleKey(); if (!k) return { error: T('Brak połączenia') }; if (!k.id || !k.key) return { error: T('Uzupełnij wszystkie pola.') }; vars.RCLONE_DRIVE_CLIENT_ID = k.id; vars.RCLONE_DRIVE_CLIENT_SECRET = k.key; vars.RCLONE_DRIVE_SCOPE = 'drive'; p = { client_id: k.id, client_secret: k.key, scope: 'drive' }; }
    if (login) { login.stop(); await login.wait.catch(() => {}); } const l = login = engine.authorize(o.type, vars, (u) => { send('login', u); if (!TEST) shell.openExternal(u); });
    try { p.token = await l.wait; } catch (e) { return { error: human(e) }; } finally { if (login === l) login = null; } if (win) { win.show(); win.focus(); }
  } else if (o.type === 'crypt') {
    const t = acc(o.on); if (t.type === 'crypt') return { error: 'sejf w sejfie' }; if (!P.okPath(o.dir || '') || String(o.pass || '').length < 10) return { error: T('Hasło musi mieć co najmniej 10 znaków.') }; a.on = t.id; p = { remote: full(t, o.dir), password: String(o.pass), filename_encryption: 'standard', directory_name_encryption: 'true' };
  } else {
    const user = S(o.user), pass = String(o.pass || ''); let host = S(o.host); if (!user || !pass || (o.type !== 'mega' && !host)) return { error: T('Uzupełnij wszystkie pola.') };
    if (o.type === 'webdav') { if (!/^https?:\/\//i.test(host)) host = 'https://' + host; try { if (!TEST && new URL(host).protocol === 'http:' && !/^(localhost|10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(new URL(host).hostname)) return { error: T('Ten adres nie jest szyfrowany (http). Wpisz adres https.') }; } catch { return { error: T('Nie udało się połączyć. Sprawdź dane i spróbuj jeszcze raz.') }; } p = { url: host, vendor: /\/remote\.php\//.test(host) ? 'nextcloud' : 'other', user, pass }; } else if (o.type === 'mega') { p = { user, pass }; if (S(o.code)) p['2fa'] = S(o.code, 12); } else { const m = /^(?:\w+:\/\/)?([^/:\\]+)(?::(\d+))?/.exec(host.replace(/^\\\\/, '')); if (!m) return { error: T('Uzupełnij wszystkie pola.') }; p = { host: m[1], user, pass, ...(m[2] ? { port: m[2] } : {}) }; }
  }
  const open = async (q) => { await engine.create(a.id, a.type, q); await engine.rc('operations/list', { fs: base(a), remote: '', opt: { noModTime: true, noMimeType: true } }, 90000); };
  try { if (a.type === 'pcloud') await open({ ...p, hostname: 'api.pcloud.com' }).catch(async () => { await engine.rc('config/delete', { name: a.id }); await open({ ...p, hostname: 'eapi.pcloud.com' }); }); else await open(p); } catch (e) { // pCloud trzyma konta z Europy na osobnym serwerze; // pusty sejf nie ma jeszcze folderu
    let bad = e; if (a.type === 'crypt' && /directory not found/i.test(e.message)) { try { await engine.rc('operations/mkdir', { fs: base(a), remote: '' }); bad = null; } catch (x) { bad = x; } }
    if (bad) { await engine.rc('config/delete', { name: a.id }).catch(() => {}); return { error: human(bad) }; }
  }
  saved.push(a); store.save('accounts'); store.flushAll(); send('state', state()); about(a); return { id: a.id };
}

/* ───── zadania ───── */
const tasks = new Map();
function task(kind, name, work) {
  const id = nextId++, t = { id, kind, name, state: 'run', done: 0, total: 0, speed: 0, group: 'zadanie' + id, stop: null }; tasks.set(id, t); push();
  const poll = setInterval(async () => { try { const s = await engine.rc('core/stats', { group: t.group }); Object.assign(t, { done: s.bytes || 0, total: s.totalBytes || 0, speed: s.speed || 0 }); push(); } catch { /* za chwilę */ } }, 700);
  t.run = (async () => {
    try { t.result = await work({ job: async (cmd, p) => { if (t.cancel) throw new Error('przerwano'); const j = engine.job(cmd, p, t.group); t.stop = j.stop; return j.wait; }, rc: (cmd, p) => { if (t.cancel) throw new Error('przerwano'); return engine.rc(cmd, { ...p, _group: t.group }); } }) || {}; t.state = 'ok'; if (t.total) t.done = t.total; } catch (e) { t.state = t.cancel ? 'stop' : 'err'; t.error = t.cancel ? T('Przerwano') : human(e); if (TEST) console.error('zadanie', kind, e.message); } finally { clearInterval(poll); delete t.stop; engine.rc('core/stats-delete', { group: t.group }).catch(() => {}); push(); send('changed'); }
    return t;
  })(); return t;
}
const running = () => [...tasks.values()].some((t) => t.state === 'run');
const list = async (fsys, remote, opt = {}) => { const r = await engine.rc('operations/list', { fs: fsys, remote, opt: { noMimeType: true, ...opt } }, 180000); return r.list || []; };
const names = async (a, p) => { try { return new Set((await list(base(a), P.join(p), { noModTime: true })).map((x) => x.Name.toLowerCase())); } catch (e) { if (/not found/i.test(e.message)) return new Set(); throw e; } };
const clean = (items) => (Array.isArray(items) ? items : []).slice(0, 5000).filter((i) => i && P.okPath(i.path) && i.path).map((i) => ({ path: i.path, name: i.path.split('/').pop(), dir: !!i.dir, gdoc: !!i.gdoc }));
const title = (l) => (l.length === 1 ? l[0].name : l[0].name + ' + ' + (l.length - 1));
/* Kopiuje lub przenosi. Istniejących plików nigdy nie nadpisuje: dostają nową nazwę z numerem. */
function transfer(kind, src, items, dst, dir, move) {
  if (!items.length) return null;
  if (src === dst && items.some((i) => i.dir && (P.join(dir) + '/').startsWith(P.join(i.path) + '/'))) { say(T('Nie można kopiować folderu do niego samego.')); return null; }
  if (move && src === dst) items = items.filter((i) => P.join(i.path.split('/').slice(0, -1).join('/')) !== P.join(dir)); if (!items.length) return null;
  return task(kind, title(items), async ({ job, rc }) => {
    const taken = await names(dst, dir), out = src.type === 'drive' && src !== dst; let kept = false, last = '';
    for (const i of items) {
      if (move && out && i.gdoc) { kept = true; continue; } const name = P.free(i.name, taken, i.dir); taken.add(name.toLowerCase()); last = name;
if (i.dir) { // puste foldery znikają dopiero po przeniesieniu plików; folder z dokumentami Google zostaje
        await job(move ? 'sync/move' : 'sync/copy', { srcFs: full(src, i.path, move && out ? ',skip_gdocs=true' : ''), dstFs: full(dst, P.join(dir, name)), createEmptySrcDirs: true });
        if (move) { await rc('operations/rmdirs', { fs: base(src), remote: P.join(i.path), leaveRoot: false }).catch(() => {}); if (out) kept = kept || (await names(src, i.path.split('/').slice(0, -1).join('/'))).has(i.name.toLowerCase()); }
      } else await job(move ? 'operations/movefile' : 'operations/copyfile', { srcFs: base(src), srcRemote: P.join(i.path), dstFs: base(dst), dstRemote: P.join(dir, name) });
    }
    about(dst); if (move) about(src); return { kept, file: dst.local ? path.join(dst.path, last) : '' };
  });
}
const here = (p) => ({ id: '-', type: 'folder', local: true, path: p, name: '' });

const COMMANDS = {
  hello: async (l) => { COMMANDS.lang(l); try { await ready; } catch (e) { return { fatal: String(e.message || e) }; } return { ...state(), keep: canKeep(), update: updateTo, version: app.getVersion() }; },
  lang: (l) => { if (I18N.CODES.includes(l)) lang = l; if (win) win.setTitle(I18N.APP[lang]); },
  local: () => localClouds(), pickDir: async () => { const r = TEST ? { filePaths: [path.join(TEST, 'wybrany')] } : await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] }); return r.filePaths[0] || ''; },
  add: (o) => add(o || {}), stopLogin: () => { if (login) login.stop(); }, openLogin: (u) => { if (/^http:\/\/127\.0\.0\.1:53682\/auth\?state=[\w-]+$/.test(u)) shell.openExternal(u); },
  remove: async (id) => { const a = acc(id); if (running()) return say(T('Poczekaj, aż skończą się zadania.')); if (!(await ask({ text: T('Odłączyć „{n}” od programu? Pliki w chmurze zostaną.', { n: a.name }), yes: T('Odłącz'), no: T('Anuluj') }))) return; const drop = saved.filter((x) => x.id === id || x.on === id); for (const x of drop) { if (x.type !== 'folder') await engine.rc('config/delete', { name: x.id }).catch(() => {}); saved.splice(saved.indexOf(x), 1); } store.save('accounts'); store.flushAll(); push(); return true; },
  rename: (id, n) => { const a = acc(id); n = S(n, 60); if (n && n !== a.name) { a.name = ''; a.name = label(n, n); store.save('accounts'); push(); } },
  about: () => Promise.all(saved.map(about)).then(() => {}),
  list: async (id, p) => { if (!P.okPath(p)) return { error: '?' }; const a = acc(id); try { const l = await list(base(a), P.join(p)); return { list: l.map((x) => ({ name: x.Name, path: x.Path, dir: x.IsDir, size: x.Size, time: x.ModTime, gdoc: a.type === 'drive' && !x.IsDir && x.Size < 0 })) }; } catch (e) { return { error: human(e) }; } },
  mkdir: async (id, p, n) => { if (!P.okPath(p) || !P.okName(n)) return { error: T('Nieprawidłowa nazwa.') }; const a = acc(id); try { if ((await names(a, p)).has(n.trim().toLowerCase())) return { error: T('Taka nazwa już tu jest.') }; await engine.rc('operations/mkdir', { fs: base(a), remote: P.join(p, n.trim()) }); return {}; } catch (e) { return { error: human(e) }; } },
  renameItem: async (id, it, n) => { const [i] = clean([it]); if (!i || !P.okName(n)) return { error: T('Nieprawidłowa nazwa.') }; const a = acc(id), dir = i.path.split('/').slice(0, -1).join('/'), to = P.join(dir, n.trim()); try { if (i.name.toLowerCase() !== n.trim().toLowerCase() && (await names(a, dir)).has(n.trim().toLowerCase())) return { error: T('Taka nazwa już tu jest.') }; await (i.dir ? engine.job('sync/move', { srcFs: full(a, i.path), dstFs: full(a, to), createEmptySrcDirs: true }).wait.then(() => i.name.toLowerCase() !== n.trim().toLowerCase() && engine.rc('operations/rmdirs', { fs: base(a), remote: P.join(i.path), leaveRoot: false }).catch(() => {})) : engine.job('operations/movefile', { srcFs: base(a), srcRemote: P.join(i.path), dstFs: base(a), dstRemote: to }).wait); return {}; } catch (e) { return { error: human(e) }; } },
  del: async (id, items) => {
    const a = acc(id), l = clean(items); if (!l.length) return; const trash = !['webdav', 'smb', 'sftp', 'crypt'].includes(a.type);
    if (!(await ask({ text: T(trash ? 'Usunąć zaznaczone: {n}? Trafią do kosza tej chmury.' : 'Usunąć zaznaczone: {n}? Tego nie można cofnąć.', { n: l.length }) + '\n\n' + l.slice(0, 6).map((x) => x.name).join('\n') + (l.length > 6 ? '\n…' : ''), yes: T('Usuń'), no: T('Anuluj') }))) return;
    task('del', title(l), async ({ rc, job }) => { for (const i of l) { if (a.type === 'folder') await shell.trashItem(full(a, i.path)); else if (i.dir) await job('operations/purge', { fs: base(a), remote: P.join(i.path) }); else await rc('operations/deletefile', { fs: base(a), remote: P.join(i.path) }); } about(a); });
  },
  transfer: (from, items, to, dir, move) => { if (!P.okPath(dir)) return; transfer(move ? 'move' : 'copy', acc(from), clean(items), acc(to), dir, !!move); },
  download: (id, items) => { const d = saveDir(); transfer('down', acc(id), clean(items), here(d), '', false); },
  upload: async (id, dir, folder) => { const a = acc(id); if (!P.okPath(dir)) return; const r = TEST ? { filePaths: [path.join(TEST, folder ? 'wyslij-folder' : 'wyslij.txt')] } : await dialog.showOpenDialog(win, { properties: folder ? ['openDirectory', 'multiSelections'] : ['openFile', 'multiSelections'] }); COMMANDS.uploadPaths(a.id, dir, r.filePaths); },
  uploadPaths: (id, dir, paths) => { const a = acc(id); if (!P.okPath(dir) || !Array.isArray(paths)) return; const g = new Map(); for (const f of paths) if (typeof f === 'string' && path.isAbsolute(f) && fs.existsSync(f)) { const d = path.dirname(f); if (d !== f) g.set(d, [...(g.get(d) || []), { path: path.basename(f), dir: fs.statSync(f).isDirectory() }]); } for (const [d, l] of g) transfer('up', here(d), l.map((i) => ({ ...i, name: i.path })), a, dir, false); },
  backup: async (id) => { // kopia na dysk: niczego nie kasuje, a zmienione pliki odkłada do osobnego folderu
    const a = acc(id), d = await COMMANDS.pickDir(); if (!d) return; const n = a.name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/[ .]+$/, '') || 'chmura', day = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-');
    if (a.type === 'folder' && (path.resolve(d) + path.sep).startsWith(path.resolve(a.path) + path.sep)) return say(T('Nie można kopiować folderu do niego samego.'));
    task('backup', a.name, async ({ job }) => { await job('sync/copy', { srcFs: base(a), dstFs: path.join(d, n), createEmptySrcDirs: true, _config: { BackupDir: path.join(d, n + ' - ' + T('starsze wersje'), day) } }); return { file: path.join(d, n) }; });
  },
  stop: (id) => { const t = tasks.get(id); if (t && t.state === 'run') { t.cancel = true; if (t.stop) t.stop(); } }, clear: () => { for (const [k, t] of tasks) if (t.state !== 'run') tasks.delete(k); push(); },
  show: (id) => { const t = tasks.get(id), f = t && t.result && t.result.file; if (f && !TEST) shell.showItemInFolder(f); },
  search: async (q) => { q = S(q, 100); if (!q) return []; stopFind(); const mine = finding = []; const r = await Promise.all(saved.map(async (a) => { const j = engine.job('operations/list', { fs: base(a), remote: '', opt: { recurse: true, noMimeType: true, filesOnly: true }, _filter: { IncludeRule: [P.glob(q)], IgnoreCase: true } }); mine.push(j); const limit = setTimeout(j.stop, 180000); try { return ((await j.wait).list || []).slice(0, 500).map((x) => ({ acc: a.id, name: x.Name, path: x.Path, size: x.Size, time: x.ModTime })); } catch (e) { return [{ acc: a.id, error: human(e) }]; } finally { clearTimeout(limit); } })); return finding === mine ? r.flat() : null; },
  scan: async () => { stopFind(); const mine = finding = [], errors = [], all = []; await Promise.all(saved.map(async (a) => { const j = engine.job('operations/list', { fs: base(a), remote: '', opt: { recurse: true, noMimeType: true, filesOnly: true } }); mine.push(j); try { for (const x of (await j.wait).list || []) all.push({ acc: a.id, name: x.Name, path: x.Path, size: x.Size, time: x.ModTime }); } catch (e) { errors.push({ acc: a.id, error: human(e) }); } })); if (finding !== mine) return null; const d = P.duplicates(all.filter((x) => acc(x.acc).type !== 'crypt')); return lastScan = { count: all.length, size: all.reduce((n, x) => n + Math.max(0, x.size), 0), big: [...all].sort((x, y) => y.size - x.size).slice(0, 100), dup: d.slice(0, 200), save: d.reduce((n, g) => n + g[0].size * (g.length - 1), 0), errors }; },
  stopFind: () => stopFind(), answer: (id, v) => { const f = asks.get(id); if (f) { asks.delete(id); f(v === true); } }, link: (u) => { try { const x = new URL(u); if (x.protocol === 'https:' && ['pakersoft.com', 'github.com', 'rclone.org'].includes(x.hostname)) shell.openExternal(u); } catch { /* zły adres */ } },
};
let finding = []; const stopFind = () => { for (const j of finding) j.stop(); finding = []; };
ipcMain.handle('ui', async (e, cmd, ...a) => (win && e.sender === win.webContents && e.senderFrame === e.sender.mainFrame && e.senderFrame.url.split(/[?#]/)[0] === UI && Object.hasOwn(COMMANDS, cmd) ? COMMANDS[cmd](...a) : null));
function createWindow() {
  win = new BrowserWindow({ width: 1200, height: 800, minWidth: 420, minHeight: 420, title: I18N.APP[lang], icon: path.join(__dirname, 'build', 'icon.png'), autoHideMenuBar: true, backgroundColor: '#eef1f6', webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  const c = win.webContents; win.on('page-title-updated', (e) => e.preventDefault()); c.setWindowOpenHandler(({ url }) => { COMMANDS.link(url); return { action: 'deny' }; }); c.on('will-navigate', (e) => { if (e.url.split(/[?#]/)[0] !== UI) e.preventDefault(); });
  c.on('context-menu', (e, p) => { if (p.isEditable) Menu.buildFromTemplate([{ label: T('Wytnij'), role: 'cut' }, { label: T('Kopiuj'), role: 'copy' }, { label: T('Wklej'), role: 'paste' }]).popup({ window: win }); });
  win.on('close', (e) => { if (quitting || !running()) return; e.preventDefault(); ask({ text: T('Zadania jeszcze trwają. Zamknąć program i je przerwać?'), yes: T('Zamknij'), no: T('Anuluj') }).then((y) => { if (y) { quitting = true; app.quit(); } }); });
  win.on('closed', () => { win = null; }); win.loadURL(UI);
}
async function checkUpdate() { try { const r = await net.fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { signal: AbortSignal.timeout(30000), credentials: 'omit' }), v = (await r.json()).tag_name.replace(/^v/, ''), n = (s) => s.split('.').reduce((a, x) => a * 1000 + (+x || 0), 0); if (/^\d+\.\d+\.\d+$/.test(v) && n(v) > n(app.getVersion())) { updateTo = v; send('update', v); } } catch { /* bez sieci */ } }
if (!app.requestSingleInstanceLock()) app.quit();
else {
  Menu.setApplicationMenu(null); app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } }); app.on('window-all-closed', () => app.quit());
  const end = () => { store.flushAll(); if (login) login.stop(); if (engine) engine.stop(); }; app.on('will-quit', end); process.on('exit', end);
  app.whenReady().then(() => {
    lang = I18N.code(app.getLocale()); session.defaultSession.setPermissionRequestHandler((wc, p, cb) => cb(false)); session.defaultSession.setPermissionCheckHandler(() => false);
    ready = boot(); ready.then(() => { for (const a of saved) about(a); push(); }, (e) => console.error('Silnik', e)); createWindow();
    const work = require('./praca.js')({ app, window: () => win, idle, may: () => !running() && !login && !asks.size, end }); work.restore(); // aktualizacja otwartego programu
    require('./wznowienie.js')(app, work.save);
    if (!process.env.PAKER_TEST_OFFLINE) { setTimeout(checkUpdate, 8000); setInterval(checkUpdate, 12 * 3600e3); }
  });
}
module.exports = { COMMANDS, state, tasks, window: () => win, ready: () => ready, engine: () => engine, saved };
