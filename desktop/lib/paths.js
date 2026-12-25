'use strict';
// Ścieżki i nazwy: czyste funkcje, sprawdzane w testach.
const join = (...p) => p.filter(Boolean).join('/').replace(/\/{2,}/g, '/').replace(/^\/|\/$/g, '');
const okName = (n) => typeof n === 'string' && !!n.trim() && n.length < 200 && !/[\\/\u0000-\u001f<>:"|?*]/.test(n) && !/^\.{1,2}$/.test(n) && !/[ .]$/.test(n);
const okPath = (p) => typeof p === 'string' && p.length < 4000 && !/\u0000/.test(p) && !p.split(/[\\/]/).includes('..');
/* wolna nazwa: „plik (2).txt”; porównanie bez wielkości liter, bo część chmur jej nie rozróżnia */
function free(name, taken, dir) { const has = (n) => taken.has(n.toLowerCase()); if (!has(name)) return name; const i = dir ? -1 : name.lastIndexOf('.'), a = i > 0 ? name.slice(0, i) : name, b = i > 0 ? name.slice(i) : ''; let n = 2; while (has(`${a} (${n})${b}`)) n++; return `${a} (${n})${b}`; }
const glob = (q) => '*' + q.replace(/[\\*?[\]{}]/g, '\\$&') + '*';
/* ta sama nazwa i ten sam rozmiar; bez pustych plików */
function duplicates(list) { const g = new Map(); for (const f of list) if (f.size > 0) { const k = f.size + '|' + f.name.toLowerCase(); if (!g.has(k)) g.set(k, []); g.get(k).push(f); } return [...g.values()].filter((x) => x.length > 1).sort((a, b) => b[0].size * (b.length - 1) - a[0].size * (a.length - 1)); }
module.exports = { join, okName, okPath, free, glob, duplicates };
