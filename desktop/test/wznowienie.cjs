// Aktualizacja otwartego programu: wraca ta sama zakładka, a z wypełnionym formularzem i w czasie zadań program odmawia.
// Uruchomienie: xvfb-run -a node test/wznowienie.cjs
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('node:assert/strict'), { spawn } = require('child_process');
const desk = path.join(__dirname, '..');
if (!process.versions.electron) {
  const electron = require(require.resolve('electron', { paths: [desk] })), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'paker-wznow-'));
  const step = (n) => new Promise((ok) => { spawn(electron, ['--no-sandbox', __filename, n], { stdio: 'inherit', env: { ...process.env, PROBA: tmp, PAKER_WZNOWIENIE: path.join(tmp, 'prosby'), PAKER_TEST_DIR: path.join(tmp, 'dane'), PAKER_TEST_OFFLINE: '1' } }).on('exit', ok); });
  (async () => { for (const n of ['formularz', 'powrot']) { assert.equal(await step(n), 0, 'krok: ' + n); console.log('✓', n); } fs.rmSync(tmp, { recursive: true, force: true }); })().catch((e) => { console.error(e.message); process.exit(1); });
} else {
  const { app, BrowserWindow } = require('electron'), tmp = process.env.PROBA, step = process.argv.at(-1), sleep = (n) => new Promise((r) => setTimeout(r, n));
  const asks = process.env.PAKER_WZNOWIENIE, data = path.join(tmp, 'dane'), id = path.basename(process.execPath).replace(/\.exe$/i, '');
  app.setPath('userData', data); app.setPath('desktop', path.join(tmp, 'pulpit')); process.argv.splice(1, process.argv.length, desk);
  setTimeout(() => { console.error('za długo'); app.exit(9); }, 180000);
  const wait = async (f, what) => { for (let i = 0; i < 400; i++) { try { if (await f()) return; } catch { /* jeszcze nie */ } await sleep(60); } throw new Error('czas minął: ' + what); };
  const js = (s) => BrowserWindow.getAllWindows()[0].webContents.executeJavaScript(s);
  const ask = () => { const f = path.join(asks, id + '-' + Date.now() + '.zamknij'); fs.writeFileSync(f, ''); return f; }; // po zgodzie program sam kończy się kodem 0
  const quit = async () => { for (;;) { ask(); await sleep(20000); } }; // świeżo otwarty program może jeszcze czytać dane i raz odmówić
  const refuses = async (what) => { const f = ask(); await wait(() => !fs.existsSync(f), what); await sleep(400); }; // skasowana prośba = odmowa, program działa dalej
  require(path.join(desk, 'main.js'));
  app.whenReady().then(async () => {
    await wait(() => fs.existsSync(path.join(asks, id + '.gotowy')), 'gotowy');
    await wait(() => js('busy !== true'), 'program'); const engine = await js('busy === false'); // bez silnika (npm run engine) sprawdzamy samo zamykanie
    if (step === 'formularz') {
      await js("go({ v: 'add', type: 'mega' }); document.querySelector('#view input[type=password]').value = 'tajne'"); await refuses('odmowa: wpisane hasło');
      await js("go({ v: 'scan' })"); await quit();
    } else { if (engine) await wait(() => js("at.v === 'scan'"), 'ta sama zakładka'); assert.ok(!fs.readFileSync(path.join(data, 'wznow.json'), { flag: 'a+' }).includes('tajne')); app.exit(0); }
  }).catch((e) => { console.error(e); app.exit(1); });
}
