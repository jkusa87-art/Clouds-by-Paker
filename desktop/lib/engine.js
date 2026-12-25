'use strict';
// Silnik rclone uruchamiany na tym komputerze. Rozmawia z programem tylko przez adres 127.0.0.1, z jednorazowym hasłem; plik z kontami jest zaszyfrowany.
const { spawn, execFile, execFileSync } = require('child_process'), crypto = require('crypto'), fs = require('fs'), path = require('path');
const NAME = 'paker-rclone', rnd = (n = 24) => crypto.randomBytes(n).toString('hex'), sleep = (n) => new Promise((r) => setTimeout(r, n));
module.exports = function ({ bin, file, pass, extra = {}, log = () => {} }) {
  let child = null, url = '', auth = '', starting = null, closed = false;
  const env = (more) => { const e = {}; for (const [k, v] of Object.entries(process.env)) if (!/^RCLONE_/i.test(k)) e[k] = v; return { ...e, RCLONE_CONFIG: file, RCLONE_CONFIG_PASS: pass, RCLONE_ASK_PASSWORD: 'false', ...extra, ...more }; };
  function prepare() { // pusty plik kont od razu zaszyfrowany; później rclone sam zapisuje go w tej postaci
    fs.mkdirSync(path.dirname(file), { recursive: true });
    if (fs.existsSync(file) && /RCLONE_ENCRYPT_V0/.test(fs.readFileSync(file, 'utf8'))) { try { execFileSync(bin, ['config', 'dump'], { env: env(), windowsHide: true, stdio: 'ignore', timeout: 30000 }); return; } catch { fs.renameSync(file, file + '.' + Date.now() + '.stary'); } }
    fs.writeFileSync(file, '', { mode: 0o600 });
    execFileSync(bin, ['config', 'encryption', 'set', '--password-command', (process.platform === 'win32' ? 'cmd /c echo ' : 'echo ') + pass], { env: { ...env(), RCLONE_CONFIG_PASS: '' }, windowsHide: true, stdio: 'ignore', timeout: 30000 });
    if (!/RCLONE_ENCRYPT_V0/.test(fs.readFileSync(file, 'utf8'))) throw new Error('szyfrowanie');
  }
  function start() {
    if (starting) return starting;
    starting = new Promise((done, fail) => {
      const user = rnd(8), word = rnd(); auth = 'Basic ' + Buffer.from(user + ':' + word).toString('base64');
      child = spawn(bin, ['rcd', '--rc-addr', '127.0.0.1:0', '--rc-job-expire-duration', '24h', '--transfers', '4', '--contimeout', '20s', '--retries', '2'], { env: env({ RCLONE_RC_USER: user, RCLONE_RC_PASS: word }), windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
      const t = setTimeout(() => fail(new Error('silnik nie odpowiada')), 30000);
      child.stderr.setEncoding('utf8'); child.stderr.on('data', (s) => { log(s); const m = !url && /http:\/\/127\.0\.0\.1:\d+/.exec(s); if (m) { url = m[0]; clearTimeout(t); done(); } });
      child.on('error', (e) => { clearTimeout(t); fail(e); }); child.on('exit', () => { child = null; url = ''; starting = null; clearTimeout(t); fail(new Error('silnik zamknięty')); });
    });
    starting.catch(() => { starting = null; }); return starting;
  }
  async function rc(cmd, params = {}, ms = 60000) {
    if (closed) throw new Error('zamknięty'); await start();
    const r = await fetch(url + '/' + cmd, { method: 'POST', headers: { authorization: auth, 'content-type': 'application/json' }, body: JSON.stringify(params), signal: AbortSignal.timeout(ms) }), d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(String(d.error || 'HTTP ' + r.status)); return d;
  }
  /* Długie zadanie: zwraca { wait, stop }. */
  function job(cmd, params, group) {
    let id = 0, stopped = false;
    const stop = async () => { stopped = true; if (id) await rc('job/stop', { jobid: id }).catch(() => {}); };
    const wait = (async () => { id = (await rc(cmd, { ...params, _async: true, ...(group ? { _group: group } : {}) })).jobid; if (stopped) await stop(); for (let n = 100; ; n = Math.min(700, n + 60)) { await sleep(n); const s = await rc('job/status', { jobid: id }); if (s.finished) { if (stopped) throw new Error('przerwano'); if (!s.success) throw new Error(s.error || 'błąd'); return s.output || {}; } } })();
    return { wait, stop };
  }
  /* Logowanie na stronie dostawcy: osobny proces, żeby dało się je przerwać. */
  function authorize(type, vars, onLink) {
    const p = spawn(bin, ['authorize', type, '--auth-no-open-browser'], { env: env({ ...vars, RCLONE_CONFIG: path.join(path.dirname(file), 'logowanie.conf'), RCLONE_CONFIG_PASS: '' }), windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }); let out = '', err = '', shown = false;
    const wait = new Promise((done, fail) => {
      const see = (s) => { err += s; const m = !shown && /http:\/\/127\.0\.0\.1:53682\/auth\?state=[\w-]+/.exec(err); if (m) { shown = true; onLink(m[0]); } };
      p.stdout.setEncoding('utf8'); p.stderr.setEncoding('utf8'); p.stdout.on('data', (s) => { out += s; see(s); }); p.stderr.on('data', see); p.on('error', fail);
      p.on('exit', () => { const m = /\{"access_token"[^\n]*\}/.exec(out); if (m) done(m[0]); else { log(err); fail(new Error('oauth2: brak zgody')); } });
    }); return { wait, stop: () => p.kill() };
  }
  /* Nowe konto: odpowiada na pytania rclone wartościami domyślnymi (np. rodzaj OneDrive). */
  async function create(name, type, parameters) {
    let r = await rc('config/create', { name, type, parameters, opt: { nonInteractive: true, obscure: true } }, 120000);
    for (let i = 0; r && r.State && i < 20; i++) {
      if (r.Error) throw new Error(r.Error); const o = r.Option || {}, ex = (o.Examples || [])[0], result = o.Name === 'config_refresh_token' ? 'false' : String(o.DefaultStr || (ex && ex.Value) || '');
      r = await rc('config/update', { name, parameters: {}, opt: { nonInteractive: true, continue: true, state: r.State, result } }, 120000);
    }
    if (r && r.Error) throw new Error(r.Error);
  }
  function killOld() { return new Promise((r) => (process.platform === 'win32' ? execFile('taskkill', ['/im', NAME + '.exe', '/f'], { windowsHide: true }, () => r()) : execFile('pkill', ['-x', NAME], () => r()))); } // pozostałość po awarii
  return { prepare, start, rc, job, authorize, create, killOld, stop: () => { closed = true; if (child) child.kill(); } };
};
module.exports.NAME = NAME;
