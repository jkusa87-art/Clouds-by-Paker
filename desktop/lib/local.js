'use strict';
// Foldery programów chmurowych już zainstalowanych na komputerze (iCloud, Dysk Google, OneDrive, Dropbox).
const fs = require('fs'), os = require('os'), path = require('path');
module.exports = function (home = os.homedir(), env = process.env, win = process.platform === 'win32') {
  const out = [], isDir = (p) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } }, add = (title, p) => { if (p && isDir(p) && !out.some((x) => x.path.toLowerCase() === p.toLowerCase())) out.push({ title, path: p }); };
  add('iCloud Drive', path.join(home, 'iCloudDrive')); add('OneDrive', env.OneDriveConsumer); add('OneDrive', env.OneDriveCommercial); add('OneDrive', env.OneDrive); add('Dropbox', path.join(home, 'Dropbox')); add('Google Drive', path.join(home, 'My Drive'));
  if (win) for (const l of 'GHIJKLMNOPQRSTUVWXYZDEF') { const r = l + ':\\'; if (!isDir(path.join(r, '.shortcut-targets-by-id'))) continue; try { for (const d of fs.readdirSync(r, { withFileTypes: true })) if (d.isDirectory() && !/^[.$]/.test(d.name)) { add('Google Drive', path.join(r, d.name)); break; } } catch { /* odłączony */ } }
  return out;
};
