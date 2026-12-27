// Mały serwer do uruchomienia aplikacji na komputerze: node narzedzia/serwer.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), PORT = Number(process.env.PORT || 8910);
const TYPY = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
http.createServer((q, o) => {
  let s; try { s = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { o.writeHead(400).end(); return; }
  const p = path.normalize(path.join(ROOT, s.endsWith('/') ? s + 'index.html' : s)); if (!p.startsWith(ROOT + path.sep)) { o.writeHead(403).end(); return; }
  fs.readFile(p, (b, d) => { if (b) { o.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Nie ma takiego pliku'); return; } o.writeHead(200, { 'content-type': TYPY[path.extname(p).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-cache' }).end(d); });
}).listen(PORT, process.env.HOST || '127.0.0.1', () => console.log(`Druty działają: http://localhost:${PORT}`)).on('error', (e) => { console.log(e.code === 'EADDRINUSE' ? `Aplikacja już działa pod adresem http://localhost:${PORT}` : e.message); process.exit(1); });
