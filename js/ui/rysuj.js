// Rysowanie na canvasie: symbole, schemat z numeracją i podgląd gotowej dzianiny.
import { SYMBOLE, czyWarkocz, podzialWarkocza } from '../model/symbole.js';
import { obrazAzuru } from './azur.js';
import { czyPrawa, nrRzedu, szerokoscWarkocza } from '../model/schemat.js';

export const BRAK = '#c3d5ec';
export const USTAWIENIA_RYSUNKU = { praweJakoKreska: true };

/** Rysuje symbol w kratce (x, y, k × k). n = szerokość warkocza w kratkach. */
export function rysujSymbol(c, id, x, y, k, n = 1, kolor = '#1d1a26') {
  c.save(); c.translate(x, y); c.scale(k, k); c.lineWidth = Math.max(0.07, 1.1 / k); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = kolor; c.fillStyle = kolor;
  const l = (...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) (i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[0], p[1])); c.stroke(); };
  const napis = (t, r = 0.5, px = 0.5, py = 0.55) => { c.font = `600 ${r}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, px, py); };
  switch (id) {
    case '|': if (USTAWIENIA_RYSUNKU.praweJakoKreska) l(0.5, 0.25, 0.5, 0.75); break;
    case '-': c.lineWidth *= 1.5; l(0.25, 0.5, 0.75, 0.5); break;
    case 'o': c.beginPath(); c.arc(0.5, 0.5, 0.24, 0, 7); c.stroke(); break;
    case '/': l(0.25, 0.8, 0.7, 0.2); l(0.48, 0.5, 0.75, 0.8); break;
    case 's': l(0.75, 0.8, 0.3, 0.2); l(0.52, 0.5, 0.25, 0.8); break;
    case 'A': l(0.2, 0.8, 0.5, 0.22, 0.8, 0.8); l(0.5, 0.22, 0.5, 0.8); break;
    case 'Z': l(0.2, 0.8, 0.72, 0.2); l(0.46, 0.5, 0.5, 0.8); l(0.46, 0.5, 0.82, 0.8); break;
    case 'S': l(0.8, 0.8, 0.28, 0.2); l(0.54, 0.5, 0.5, 0.8); l(0.54, 0.5, 0.18, 0.8); break;
    case 'd': l(0.25, 0.8, 0.7, 0.2); l(0.48, 0.5, 0.75, 0.8); l(0.22, 0.9, 0.78, 0.9); break;
    case 'M': l(0.12, 0.8, 0.5, 0.2, 0.88, 0.8); l(0.5, 0.2, 0.5, 0.8); l(0.5, 0.2, 0.31, 0.8); l(0.5, 0.2, 0.69, 0.8); break;
    case 't': case 'T': c.beginPath(); c.moveTo(0.3, 0.8); c.bezierCurveTo(0.85, 0.45, 0.75, 0.18, 0.5, 0.18); c.bezierCurveTo(0.25, 0.18, 0.15, 0.45, 0.7, 0.8); c.stroke(); if (id === 'T') l(0.25, 0.9, 0.75, 0.9); break;
    case 'v': l(0.25, 0.25, 0.5, 0.78, 0.75, 0.25); break;
    case 'w': l(0.25, 0.2, 0.5, 0.65, 0.75, 0.2); l(0.25, 0.82, 0.75, 0.82); break;
    case 'b': c.beginPath(); c.arc(0.5, 0.5, 0.28, 0, 7); c.fill(); break;
    case 'l': napis('M', 0.44, 0.58, 0.6); l(0.1, 0.18, 0.32, 0.84); break;
    case 'r': napis('M', 0.44, 0.42, 0.6); l(0.9, 0.18, 0.68, 0.84); break;
    case 'f': l(0.5, 0.2, 0.5, 0.8); l(0.5, 0.5, 0.78, 0.22); break;
    case '3': case '5': l(0.18, 0.3, 0.5, 0.84, 0.82, 0.3); napis(id, 0.38, 0.5, 0.28); break;
    case 'L': case 'R': case 'G': case 'H': {
      const { wierzch, spod } = podzialWarkocza(n), lewo = id === 'L' || id === 'G', m = 0.12;
      // pasmo spodnie, potem wierzchnie (białe tło pod spodem robi wrażenie przejścia górą)
      const pasmo = (d0, d1, g0, g1, tlo) => { const p = [[d0 + m, 0.94], [d1 - m, 0.94], [g1 - m, 0.06], [g0 + m, 0.06]]; c.beginPath(); p.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.fillStyle = tlo; c.fill(); c.stroke(); };
      if (lewo) { pasmo(0, spod, wierzch, n, id === 'G' ? '#d9d4e0' : '#fff'); pasmo(spod, n, 0, wierzch, '#fff'); } else { pasmo(wierzch, n, 0, spod, id === 'H' ? '#d9d4e0' : '#fff'); pasmo(0, wierzch, spod, n, '#fff'); }
      break;
    }
    default:
  }
  c.restore();
}

export const wysKratki = (s, k) => (s.typ === 'kolor' ? k * Math.max(0.5, Math.min(1.2, s.probka.oczka / s.probka.rzedy)) : k);
const kolorPewnosci = (p) => (p >= 0.68 ? '#c9ecd0' : p >= 0.45 ? '#fbe9a9' : '#f9c3bb');
export const jasny = (hex) => { const v = parseInt(hex.slice(1), 16); return ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) > 140; };

/** Rysuje schemat od punktu (x0, y0) = lewy górny róg siatki. opcje: numery, pewnosc, rzad (podświetlony), bledy:Set, okno {x,y,w,h} */
export function rysujSchemat(c, s, { x0 = 0, y0 = 0, k = 20, numery = true, pewnosc = false, rzad = null, bledy = new Set(), okno = null, przygas = false, kolorNumerow = '#4b4458' } = {}) {
  const kh = wysKratki(s, k), widac = (a, b, od, do_) => b >= od && a <= do_;
  for (let y = 0; y < s.h; y++) {
    const py = y0 + (s.h - 1 - y) * kh; if (okno && !widac(py, py + kh, okno.y, okno.y + okno.h)) continue;
    const r = s.komorki[y];
    for (let x = 0; x < s.w; x++) {
      const px = x0 + x * k; if (okno && !widac(px - 8 * k, px + 8 * k, okno.x, okno.x + okno.w)) continue;
      const id = r[x];
      if (s.typ === 'kolor') { c.fillStyle = s.paleta[id]?.hex ?? '#fff'; c.fillRect(px, py, k + 0.5, kh + 0.5); continue; }
      c.fillStyle = id === '.' ? BRAK : pewnosc && s.pewnosc?.[y] ? kolorPewnosci(s.pewnosc[y][x]) : '#ffffff'; c.fillRect(px, py, k + 0.5, kh + 0.5);
    }
    if (s.typ === 'oczka' && k >= 5) for (let x = 0; x < s.w; x++) { const px = x0 + x * k; if (r[x] !== '_' && r[x] !== '.' && (!okno || widac(px - 8 * k, px + 8 * k, okno.x, okno.x + okno.w))) { if (czyWarkocz(r[x])) { const n = szerokoscWarkocza(r, x); c.fillStyle = '#fff'; c.fillRect(px, py, n * k, kh); rysujSymbol(c, r[x], px, py, k, n); } else rysujSymbol(c, r[x], px, py, k); } }
  }
  // siatka – co piąta linia mocniejsza, liczone od rzędu 1 i od prawej strony
  const W = s.w * k, H = s.h * kh;
  if (k >= 4) {
    for (let x = 0; x <= s.w; x++) { const i = s.w - x, g = i % 5 === 0; c.strokeStyle = g ? '#6d6480' : '#b9b2c6'; c.lineWidth = g ? Math.max(1, k / 22) : Math.max(0.5, k / 40);
      // wewnątrz warkocza nie rysujemy linii pionowych
      if (s.typ === 'kolor' || !s.komorki.some((r) => r[x] === '_')) { c.beginPath(); c.moveTo(x0 + x * k, y0); c.lineTo(x0 + x * k, y0 + H); c.stroke(); } else { c.beginPath(); for (let y = 0; y < s.h; y++) if (s.komorki[y][x] !== '_') { const py = y0 + (s.h - 1 - y) * kh; c.moveTo(x0 + x * k, py); c.lineTo(x0 + x * k, py + kh); } c.stroke(); } }
    for (let y = 0; y <= s.h; y++) { const g = y % 5 === 0, py = y0 + (s.h - y) * kh; c.strokeStyle = g ? '#6d6480' : '#b9b2c6'; c.lineWidth = g ? Math.max(1, k / 22) : Math.max(0.5, k / 40); c.beginPath(); c.moveTo(x0, py); c.lineTo(x0 + W, py); c.stroke(); }
  }
  if (s.powt && s.typ && (s.powt.x0 > 0 || s.powt.x1 < s.w - 1 || s.powt.y0 > 0 || s.powt.y1 < s.h - 1)) {
    const p = s.powt; c.strokeStyle = '#c2255c'; c.lineWidth = Math.max(2, k / 9); c.strokeRect(x0 + p.x0 * k, y0 + (s.h - 1 - p.y1) * kh, (p.x1 - p.x0 + 1) * k, (p.y1 - p.y0 + 1) * kh);
  }
  if (rzad !== null) {
    const py = y0 + (s.h - 1 - rzad) * kh;
    if (przygas) { c.fillStyle = 'rgba(246,244,249,.62)'; c.fillRect(x0, y0, W, py - y0); c.fillRect(x0, py + kh, W, y0 + H - py - kh); }
    c.strokeStyle = '#c2255c'; c.lineWidth = Math.max(2, k / 8); c.strokeRect(x0, py, W, kh);
  }
  if (numery) {
    const f = Math.max(8, Math.min(15, kh * 0.62)); c.font = `600 ${f}px system-ui, sans-serif`; c.textBaseline = 'middle'; const co = kh < 11 ? 5 : 1;
    for (let y = 0; y < s.h; y++) { const nr = nrRzedu(s, y); if (co > 1 && (y + 1) % co && y) continue; const prawa = czyPrawa(s, y), py = y0 + (s.h - 0.5 - y) * kh; c.fillStyle = bledy.has(y) ? '#d11f2f' : kolorNumerow; c.textAlign = prawa ? 'left' : 'right'; c.fillText((bledy.has(y) ? '! ' : '') + nr, prawa ? x0 + W + f * 0.45 : x0 - f * 0.45, py); }
    c.fillStyle = kolorNumerow; c.textAlign = 'center'; for (let i = 1; i <= s.w; i++) if (i === 1 || i % 5 === 0) c.fillText(i, x0 + (s.w - i + 0.5) * k, y0 + H + f);
  }
}

/** Gotowy obrazek schematu jako canvas. */
export function obrazSchematu(s, { k = 24, numery = true, tlo = '#ffffff' } = {}) {
  const kh = wysKratki(s, k), mL = numery ? k * 1.7 : 2, mD = numery ? Math.max(18, k) : 2, c = document.createElement('canvas');
  c.width = Math.ceil(s.w * k + 2 * mL); c.height = Math.ceil(s.h * kh + mD + (numery ? 8 : 2)); const g = c.getContext('2d'); if (tlo) { g.fillStyle = tlo; g.fillRect(0, 0, c.width, c.height); }
  rysujSchemat(g, s, { x0: mL, y0: numery ? 6 : 1, k, numery }); return c;
}

function odcien(hex, ile) { const v = parseInt(hex.slice(1), 16), m = (q) => Math.round(ile > 0 ? q + (255 - q) * ile : q * (1 + ile)); return `rgb(${m(v >> 16)},${m((v >> 8) & 255)},${m(v & 255)})`; }

/**
 * Podgląd dzianiny. Każde oczko to dwie „nogi” litery V; lewe to poziomy supełek; narzut zostawia dziurkę.
 * opcje: oczko (szerokość w px), kolor włóczki, tlo, razyX/razyY – ile razy powtórzyć motyw, linie – tło w dziurkach.
 */
export function obrazDzianiny(s, { oczko = 12, kolor = '#4a8fa8', tlo = '#3b2f2a', razyX = 1, razyY = 1, plaski = false } = {}) {
  const falujacy = plaski ? null : obrazAzuru(s, { oczko, kolor, tlo, razyX, razyY, odcien }); if (falujacy) return falujacy;
  const p = s.powt, X = [], rzedy = [];
  if (p) { for (let x = 0; x < p.x0; x++) X.push(x); for (let i = 0; i < razyX; i++) for (let x = p.x0; x <= p.x1; x++) X.push(x); for (let x = p.x1 + 1; x < s.w; x++) X.push(x); } else for (let i = 0; i < razyX; i++) for (let x = 0; x < s.w; x++) X.push(x);
  const pion = []; for (let i = 0; i < razyY; i++) for (let y = 0; y < s.h; y++) pion.push(y);
  for (const y of pion) {
    const r = X.map((x) => s.komorki[y][x]); rzedy.push({ r, kol: s.typ === 'kolor' });
    if (s.tylkoPrawa) rzedy.push(s.typ === 'kolor' ? { r, kol: true } : { r: powrot(r), powrot: true });
  }
  const pr = s.probka ?? { oczka: 20, rzedy: 28 }, w = oczko, h = oczko * Math.max(0.55, Math.min(1, pr.oczka / pr.rzedy)), W = X.length, H = rzedy.length, c = document.createElement('canvas');
  c.width = Math.ceil(W * w); c.height = Math.ceil(H * h + h * 0.5); const g = c.getContext('2d'); g.lineCap = 'round'; g.fillStyle = s.typ === 'kolor' ? odcien(s.paleta[0]?.hex ?? '#888888', -0.45) : odcien(kolor, -0.55); g.fillRect(0, 0, c.width, c.height);
  const noga = (x1, y1, x2, y2, kol, gr = 0.4) => { for (const [f, o] of [[gr, -0.38], [gr * 0.74, 0], [gr * 0.24, 0.28]]) { g.strokeStyle = odcien(kol, o); g.lineWidth = w * f; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2 + (x2 - x1) * 0.12, (y1 + y2) / 2, x2, y2); g.stroke(); } };
  const v = (x, y, kol, sk = 0, szer = 1) => { const q = h * 1.18, cx = x + w / 2; noga(cx - w * 0.36 * szer + sk * w, y - h * 0.08, cx - w * 0.07, y + q, kol); noga(cx + w * 0.36 * szer + sk * w, y - h * 0.08, cx + w * 0.07, y + q, kol); };
  const lewe = (x, y, kol) => { for (const [f, o] of [[0.66, -0.4], [0.46, -0.06], [0.16, 0.22]]) { g.strokeStyle = odcien(kol, o); g.lineWidth = h * f; g.beginPath(); g.moveTo(x + w * 0.08, y + h * 0.72); g.quadraticCurveTo(x + w * 0.5, y + h * 0.1, x + w * 0.92, y + h * 0.72); g.stroke(); } };
  const wierzch2 = []; // supełki i dziurki rysujemy na końcu, żeby sąsiednie rzędy ich nie zasłoniły
  for (let i = 0; i < H; i++) {
    const { r, kol, powrot: pw } = rzedy[i], y = (H - 1 - i) * h, pod = rzedy[i - 1]?.r;
    for (let x = 0; x < W; x++) {
      const id = r[x], px = x * w, k = kol ? s.paleta[id]?.hex ?? '#888888' : kolor;
      if (kol) { v(px, y, k); continue; }
      if (id === '.' ) continue;
      if (id === '-' || id === 'd' || id === 'T') { v(px, y, odcien2(k)); wierzch2.push(() => lewe(px, y, k)); }
      else if (id === 'o') wierzch2.push(() => { g.beginPath(); g.ellipse(px + w / 2, y + h * 0.35, w * 0.4, h * 0.72, 0, 0, 7); g.fillStyle = tlo; g.fill(); g.strokeStyle = odcien(k, -0.38); g.lineWidth = w * 0.2; g.stroke(); g.strokeStyle = odcien(k, 0); g.lineWidth = w * 0.13; g.stroke(); });
      else if (id === '/' || id === 'Z') { v(px, y, k, 0.3); noga(px - w * 0.2, y + h * 1.2, px + w * 0.85, y, k, 0.42); } else if (id === 's' || id === 'S') { v(px, y, k, -0.3); noga(px + w * 1.2, y + h * 1.2, px + w * 0.15, y, k, 0.42); }
      else if (id === 'A' || id === 'M') { noga(px - w * 0.45, y + h * 1.2, px + w * 0.35, y, k); noga(px + w * 1.45, y + h * 1.2, px + w * 0.65, y, k); v(px, y, k, 0, 0.8); }
      else if (id === 'w') { v(px, y, k); wierzch2.push(() => { for (const [f, o] of [[0.62, -0.42], [0.44, 0.02], [0.14, 0.3]]) { g.strokeStyle = odcien(k, o); g.lineWidth = h * f; g.beginPath(); g.moveTo(px - w * 0.02, y + h * 0.55); g.lineTo(px + w * 1.02, y + h * 0.55); g.stroke(); } }); }
      else if (id === 'v') { v(px, y, k); wierzch2.push(() => { const cx = px + w / 2; noga(cx - w * 0.38, y - h * 0.15, cx - w * 0.05, y + h * 2.1, k, 0.46); noga(cx + w * 0.38, y - h * 0.15, cx + w * 0.05, y + h * 2.1, k, 0.46); }); }
      else if (id === '3' && r[x + 1] === '.') wierzch2.push(() => { const cx = px + w * 1.5, cy = y - h * 0.4; for (const [f, o] of [[1.5, -0.5], [1.32, -0.12]]) { g.fillStyle = odcien(k, o); g.beginPath(); g.ellipse(cx, cy, w * f, h * f * 1.25, 0, 0, 7); g.fill(); } for (const [a, b] of [[-0.8, -0.5], [0, -0.75], [0.8, -0.5], [-0.75, 0.45], [0.05, 0.3], [0.8, 0.45], [0, 1.1]]) lewe(cx + a * w - w * 0.42, cy + b * h - h * 0.4, k); });
      else if (id === 'b') { v(px, y, k); wierzch2.push(() => { g.fillStyle = odcien(k, -0.45); g.beginPath(); g.arc(px + w / 2, y + h * 0.5, w * 0.62, 0, 7); g.fill(); g.fillStyle = odcien(k, 0.12); g.beginPath(); g.arc(px + w * 0.45, y + h * 0.42, w * 0.46, 0, 7); g.fill(); g.fillStyle = odcien(k, 0.4); g.beginPath(); g.arc(px + w * 0.32, y + h * 0.25, w * 0.14, 0, 7); g.fill(); }); }
      else if (czyWarkocz(id)) {
        const n = szerokoscWarkocza(r, x), { wierzch, spod } = podzialWarkocza(n), lewo = id === 'L' || id === 'G', purl = id === 'G' || id === 'H';
        // pasmo = grupa oczek idąca skosem przez kilka rzędów; przednie ma ciemny brzeg, więc widać, że leży na wierzchu
        const wyz = Math.max(0, n - 6) * 0.6, G0 = y + h * (2.1 + wyz), G1 = y - h * (1.1 + wyz), KR = 4 + Math.round(wyz * 2);
        const pasmo = (od, ile, prz, lw, brzeg) => {
          const L0 = px + od * w, L1 = L0 + prz * w; if (brzeg) { g.fillStyle = odcien(kolor, -0.62); g.beginPath(); g.moveTo(L0 - w * 0.16, G0 + h); g.lineTo(L1 - w * 0.16, G1); g.lineTo(L1 + (ile + 0.16) * w, G1); g.lineTo(L0 + (ile + 0.16) * w, G0 + h); g.fill(); }
          for (let t = 0; t <= KR; t++) for (let q = 0; q < ile; q++) { const cx = L0 + (prz * w * t) / KR + q * w, cy = G0 + ((G1 - G0) * t) / KR; if (lw) lewe(cx, cy, k); else v(cx, cy, k, (prz / KR) * 0.85); }
        };
        for (let q = 0; q < n; q++) v(px + q * w, y, odcien2(k));
        wierzch2.push(() => { g.fillStyle = odcien(kolor, -0.42); g.fillRect(px, G1, n * w, G0 - G1 + h);
          if (lewo) { pasmo(0, spod, wierzch, purl, false); pasmo(spod, wierzch, -spod, false, true); } else { pasmo(wierzch, spod, -wierzch, purl, false); pasmo(0, wierzch, spod, false, true); } });
        x += n - 1;
      } else if (pw && pod?.[x] === 'o') { v(px, y, k); } else v(px, y, k);
    }
  }
  for (const f of wierzch2) f();
  return c;
}
const odcien2 = (hex) => { const v = parseInt(hex.slice(1), 16); return '#' + [v >> 16, (v >> 8) & 255, v & 255].map((q) => Math.round(q * 0.72).toString(16).padStart(2, '0')).join(''); };
function powrot(r) {
  const o = [];
  for (let x = 0; x < r.length; x++) {
    if (czyWarkocz(r[x])) { const n = szerokoscWarkocza(r, x), { wierzch, spod } = podzialWarkocza(n); if (r[x] === 'G') o.push(...Array(wierzch).fill('|'), ...Array(spod).fill('-')); else if (r[x] === 'H') o.push(...Array(spod).fill('-'), ...Array(wierzch).fill('|')); else o.push(...Array(n).fill('|')); x += n - 1; } else o.push(r[x] === '.' ? '.' : SYMBOLE[r[x]]?.wyglad === 'p' ? '-' : '|');
  }
  return o;
}
