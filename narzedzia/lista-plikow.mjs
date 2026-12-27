// Wpisuje do sw.js listę plików potrzebnych offline. Uruchom po dodaniu lub zmianie plików: node narzedzia/lista-plikow.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export function pliki() { const w = ['index.html', 'manifest.webmanifest']; const idz = (d) => { for (const n of fs.readdirSync(path.join(ROOT, d)).sort()) { const p = `${d}/${n}`; if (fs.statSync(path.join(ROOT, p)).isDirectory()) idz(p); else w.push(p); } }; ['css', 'ikony', 'js'].forEach(idz); return w; }
export function skrot(l) { const h = crypto.createHash('sha1'); for (const p of l) h.update(p).update(/\.png$/.test(p) ? fs.readFileSync(path.join(ROOT, p)) : fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n')); return h.digest('hex').slice(0, 10); }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const l = pliki(), f = path.join(ROOT, 'sw.js'), s = fs.readFileSync(f, 'utf8').replace(/const WERSJA = .*;/, () => `const WERSJA = 'druty-${skrot(l)}';`).replace(/const PLIKI = \[[\s\S]*?\];/, () => `const PLIKI = [\n  './',\n${l.map((p) => `  '${p}',`).join('\n')}\n];`); fs.writeFileSync(f, s); console.log(`sw.js: ${l.length} plików`); }
