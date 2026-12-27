// Rysowanie wzorów szydełkowych: schemat ze znakami albo „nitka” pokazująca, jak ułożą się oczka.
import { uklad, wPrawo } from '../model/szydelko.js';
import { obrazOkr } from './okrazenia.js';
const KRESKI = { sl: 1, sd: 2, st: 3 };
/** Jeden znak. (x0, y0) = miejsce wbicia, (x, y) = góra oczka, wszystko w punktach ekranu. */
export function rysujZnak(g, z, k, x0, y0, x, y, { kat = 0, nogi = null, gruba = false } = {}) {
  g.beginPath();
  if (z === 'ol') { g.ellipse(x, y, k * 0.4, k * 0.2, kat, 0, 7); g.stroke(); return; } if (z === 'pi') { g.ellipse(x, y, k * 0.26, k * 0.26, 0, 0, 7); g.stroke(); return; }
  if (z === 'os') { g.ellipse(x, y, k * 0.2, k * 0.13, 0, 0, 7); g.fill(); g.stroke(); return; }
  if (z === 'ps' && !nogi) { const r = Math.min(k * 0.34, Math.abs(y0 - y) * 0.45 + 1), cy = (y0 + y) / 2, cx = (x0 + x) / 2; if (gruba) { g.moveTo(cx - r * 0.7, cy + r); g.lineTo(cx, cy - r * 0.6); g.lineTo(cx + r * 0.7, cy + r); g.moveTo(cx - r, cy - r * 0.8); g.lineTo(cx + r, cy - r * 0.8); } else { g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); } g.stroke(); return; }
  for (const [nx, ny] of nogi ?? [[x0, y0]]) {
    const dx = x - nx, dy = y - ny, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, ax = nx + ux * k * 0.22, ay = ny + uy * k * 0.22, bx = x - (nogi ? 0 : ux * k * 0.12), by = y - (nogi ? 0 : uy * k * 0.12); g.moveTo(ax, ay); g.lineTo(bx, by);
    if (!nogi) { g.moveTo(bx - uy * k * 0.32, by + ux * k * 0.32); g.lineTo(bx + uy * k * 0.32, by - ux * k * 0.32); }
    for (let i = 0; i < (KRESKI[z] ?? 0); i++) { const t = 0.58 + (i - ((KRESKI[z] ?? 0) - 1) / 2) * Math.min(0.2, k * 0.32 / d), cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t, r = k * (nogi ? 0.15 : 0.22); const vx = -uy + ux * 0.5, vy = ux + uy * 0.5; g.moveTo(cx - vx * r, cy - vy * r); g.lineTo(cx + vx * r, cy + vy * r); }
  }
  if (nogi) { g.moveTo(x - k * 0.3, y); g.lineTo(x + k * 0.3, y); } g.stroke();
}
export const TUSZE = ['#1d1a26', '#a3244f', '#1f5fa8'];
/** Rysuje cały wzór. o: { k, x, y (lewy dół), tryb, rzad, krok, numery, kolor } */
export function rysujSzydelko(g, s, u, { k = 20, x = 0, y = 0, tryb = 'schemat', rzad = null, krok = null, zaznacz = null, numery = true, kolor = '#5fa8a0', okno = null } = {}) {
  const X = (q) => x + (q - u.x0) * k, Y = (q) => y - (q + 0.45) * k; g.lineCap = g.lineJoin = 'round';
  const maluj = (n, styl, gr, tylko = null) => {
    const r = u.rzedy[n]; if (okno && (Y(r.y + 1) > okno[1] || Y(r.y - r.wys - 1) < okno[0])) return; g.lineWidth = gr;
    for (const q of r.znaki) { if (tylko && !tylko(q)) continue; const st = q.o.kol !== undefined && s.paleta ? s.paleta[q.o.kol].hex : null; g.strokeStyle = g.fillStyle = typeof styl === 'function' ? styl(st) : styl;
      if (q.o.zwrot && q.z === 'ol') { const a = q.y0 + 0.3, m = q.o.n, kr = 0.72; for (let i = 0; i < m; i++) rysujZnak(g, 'ol', k, 0, 0, X(q.x) + (tryb === 'schemat' && !q.o.lic ? (wPrawo(n) ? -1 : 1) * k * 0.55 : 0), Y(a + (i + 0.5) * kr), { kat: Math.PI / 2 }); continue; }
      rysujZnak(g, q.z, k, X(q.x0), Y(q.y0), X(q.x), Y(q.y), { kat: q.kat ?? 0, nogi: q.nogi?.map(([a, b]) => [X(a), Y(b)]), gruba: tryb !== 'schemat' }); }
  };
  for (let n = 0; n < u.rzedy.length; n++) {
    if (tryb === 'schemat') { g.globalAlpha = rzad !== null && n > rzad ? 0.18 : rzad !== null && n < rzad ? 0.55 : 1; if (zaznacz === n) { g.globalAlpha = 0.45; maluj(n, '#ffc93c', k * 0.5); g.globalAlpha = 1; } const c = s.paleta ? null : n === 0 ? TUSZE[0] : TUSZE[1 + (n % 2)]; if (rzad === n && krok !== null) { g.globalAlpha = 0.35; maluj(n, '#ffb000', k * 0.42, (q) => q.o.krok === krok); g.globalAlpha = 1; } maluj(n, c ?? ((b) => b ?? TUSZE[0]), Math.max(1.2, k * 0.085)); g.globalAlpha = 1; }
    else { maluj(n, (b) => ciemniej(b ?? kolor, 0.55), k * 0.4); maluj(n, (b) => b ?? kolor, k * 0.29); maluj(n, (b) => ciemniej(b ?? kolor, 1.28), k * 0.08); }
    if (numery && tryb === 'schemat' && n) { g.font = `600 ${Math.max(10, k * 0.62)}px system-ui, sans-serif`; g.fillStyle = '#4b4458'; g.textBaseline = 'middle'; g.textAlign = wPrawo(n) ? 'right' : 'left'; g.fillText(String(n), wPrawo(n) ? X(u.x0) - k * 0.35 : X(u.x1) + k * 0.35, Y(((q) => (q ? (q.y + q.y0) / 2 : u.rzedy[n].y))((wPrawo(n) ? 1 : 1) && u.rzedy[n].znaki.find((q) => q.o.cel)))); }
  }
}
function ciemniej(hex, m) { const v = parseInt(hex.slice(1), 16); return `rgb(${[v >> 16, (v >> 8) & 255, v & 255].map((c) => Math.min(255, Math.round(m > 1 ? c + (255 - c) * (m - 1) : c * m))).join()})`; }
export function obrazSzydelka(s, { k = 22, tryb = 'schemat', numery = true, kolor, zaznacz = null } = {}) {
  if (s.okr) return obrazOkr(s, { k, tryb, numery, kolor, rzad: zaznacz });
  const u = uklad(s), br = numery ? 1.7 : 0.3; k = Math.min(k, 4000 / (u.x1 - u.x0 + 2 * br), 4000 / (u.h + 1)); const c = document.createElement('canvas'); c.width = Math.ceil((u.x1 - u.x0 + 2 * br) * k); c.height = Math.ceil((u.h + 0.5) * k); const g = c.getContext('2d');
  g.fillStyle = tryb === 'schemat' ? '#fff' : '#3b2f2a'; g.fillRect(0, 0, c.width, c.height); rysujSzydelko(g, s, u, { k, x: br * k, y: c.height - 0.2 * k, tryb, numery, kolor, zaznacz }); c.uklad = { u, k, br }; return c;
}
/** Mały rysunek jednego znaku do legendy. */
export function znaczek(z, r = 40, wariant = {}) { const c = document.createElement('canvas'); c.width = c.height = r * 2; const g = c.getContext('2d'), k = r * 0.8, H = { ps: 1, pn: 1.3, sl: 1.7, sd: 2, st: 2.1 }[z] ?? 0; g.lineCap = 'round'; g.lineWidth = r * 0.09; g.strokeStyle = g.fillStyle = TUSZE[0]; g.fillStyle = '#fff'; g.fillRect(0, 0, r * 2, r * 2); g.fillStyle = TUSZE[0]; const yd = r + (H * k) / 2, yg = r - (H * k) / 2; rysujZnak(g, z, k, r, yd, r, H ? yg : r, wariant.razem ? { nogi: [[r - k * 0.6, yd], [r, yd], [r + k * 0.6, yd]] } : {}); c.style.width = c.style.height = `${r}px`; c.setAttribute('aria-hidden', 'true'); return c; }
