// Podgląd ażuru tak, jak układa się w rzeczywistości: rzędy falują, oczka pochylają się w stronę zmniejszeń, a narzuty rozpychają dziurki.
import { SYMBOLE, czyWarkocz } from '../model/symbole.js';
import { odbijRzad } from '../model/schemat.js';
import { siec, uloz, ulozMotyw } from '../obraz/fizyka.js';

const WYS = 0.76; // wysokość jednego rzędu w szerokościach oczka
/** Czy ten schemat umiemy pokazać z wyginaniem: są narzuty, nie ma warkoczy ani pustych kratek. */
export const falujacy = (s) => s.typ === 'oczka' && s.komorki.some((r) => r.includes('o')) && !s.komorki.some((r) => r.some((c) => czyWarkocz(c) || c === '.' || (SYMBOLE[c]?.tworzy ?? 1) !== 1));

/** Rzędy schematu razem z powrotnymi (powrotny widziany z przodu to zwykłe gładkie oczka). */
function wszystkieRzedy(kom, tylkoPrawa) { return tylkoPrawa ? kom.flatMap((r) => [r, r.map((c) => (SYMBOLE[c]?.wyglad === 'p' ? '-' : '|'))]) : kom; }

/** Czy motyw jest symetryczny (dla jakiejś osi)? Wtedy dzianina nie ma prawa pochylać się w bok. */
function lustrzany(u) { const P = u[0].length, o = u.map((r) => odbijRzad(r)); for (let q = 0; q < P; q++) if (u.every((r, y) => r.every((c, x) => c === o[y][(x + q) % P]))) return true; return false; }

/** Układ oczek: lista { x, y, k, rodzice: [[x, y]…], kat } w szerokościach oczka (y rośnie w górę) oraz rozmiar obrazka. */
export function ukladAzuru(s, razyX, razyY) {
  const p = s.powt; if (p && (p.y0 > 0 || p.y1 < s.h - 1)) return null; const pun = [];
  if (p) {
    const u = wszystkieRzedy(s.komorki.map((r) => r.slice(p.x0, p.x1 + 1)), s.tylkoPrawa), H = u.length, P = u[0].length, U = ulozMotyw(u, { h: WYS, narzut: 0.45, it: 160, ukos: !lustrzany(s.komorki.map((r) => r.slice(p.x0, p.x1 + 1))) }); if (!U) return null;
    const A = U.a[0], B = U.b[1], miejsce = (i, y, x) => { const q = Math.floor(x / P), m = Math.floor(y / H), n = (y - m * H) * P + x - q * P; return [U.X[n] + q * U.a[0] + (m + i[1]) * U.b[0] + i[0] * U.a[0], U.Y[n] + q * U.a[1] + (m + i[1]) * U.b[1] + i[0] * U.a[1]]; };
    const x0 = Math.min(...U.X), y0 = Math.min(...U.Y);
    const zap = 1 + Math.ceil((Math.abs(U.b[0]) * (razyY + 1)) / A);
    for (let j = -1; j <= razyY; j++) for (let i = -zap; i < razyX + zap; i++) for (let y = 0; y < H; y++) for (let x = 0; x < P; x++) { const [a, b] = miejsce([i, j], y, x), l = miejsce([i, j], y, x - 1), r = miejsce([i, j], y, x + 1); pun.push({ x: a - x0, y: b - y0, k: u[y][x], rodzice: U.rodzice[y * P + x].map(([yy, xx]) => { const [c, d] = miejsce([i, j], yy, xx); return [c - x0, d - y0]; }), kat: Math.atan2(r[1] - l[1], r[0] - l[0]) }); }
    return { pun, w: razyX * A, h: razyY * B };
  }
  const kom = wszystkieRzedy(s.komorki, s.tylkoPrawa); for (let y = 1; y < kom.length; y++) if (kom[y].reduce((a, c) => a + (SYMBOLE[c]?.zuzywa ?? 1), 0) !== kom[y - 1].length) return null;
  const S = siec(kom, { h: WYS, narzut: 0.45 }), u = uloz(S, { it: 220 }), x0 = Math.min(...u.X) - 0.6, y0 = Math.min(...u.Y) - 0.4;
  S.rz.forEach((t, y) => { let w = 0; t.forEach((o, i) => { const rodz = []; if (y) for (let q = 0; q < o.z; q++, w++) { const z = S.rz[y - 1][w]; if (z) rodz.push([u.X[z.id] - x0, u.Y[z.id] - y0]); } const l = t[Math.max(0, i - 1)].id, r = t[Math.min(t.length - 1, i + 1)].id; pun.push({ x: u.X[o.id] - x0, y: u.Y[o.id] - y0, k: o.k, rodzice: y ? rodz : [[u.X[o.id] - x0, u.Y[o.id] - y0 - WYS]], kat: Math.atan2(u.Y[r] - u.Y[l], u.X[r] - u.X[l]) }); }); });
  return { pun, w: Math.max(...u.X) - x0 + 0.6, h: Math.max(...u.Y) - y0 + 0.5, wolny: true };
}

/** Rysuje falującą dzianinę. Zwraca canvas albo null, gdy trzeba użyć zwykłego podglądu. */
export function obrazAzuru(s, { oczko, kolor, tlo, razyX, razyY, odcien }) {
  if (!falujacy(s)) return null; const U = ukladAzuru(s, razyX, razyY); if (!U) return null;
  const w = oczko, c = document.createElement('canvas'); c.width = Math.max(1, Math.round(U.w * w)); c.height = Math.max(1, Math.round(U.h * w)); const g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round';
  const X = (x) => x * w, Y = (y) => c.height - y * w, cien = odcien(kolor, -0.55); g.fillStyle = U.wolny ? tlo : cien; g.fillRect(0, 0, c.width, c.height);
  if (U.wolny) { g.fillStyle = cien; for (const p of U.pun) { g.beginPath(); g.ellipse(X(p.x), Y(p.y - 0.4), w * 0.62, w * 0.72, 0, 0, 7); g.fill(); } }
  const barwy = [[1, odcien(kolor, -0.38)], [0.72, kolor], [0.24, odcien(kolor, 0.28)]];
  const nitka = (x1, y1, x2, y2, gr, wyg = 0) => { for (const [f, b] of barwy) { g.strokeStyle = b; g.lineWidth = w * gr * f; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2 + wyg, (y1 + y2) / 2, x2, y2); g.stroke(); } };
  const pun = U.pun.filter((p) => p.x > -2 && p.y > -2 && p.x < U.w + 2 && p.y < U.h + 2).sort((a, b) => b.y - a.y), dziurki = pun.filter((p) => p.k === 'o');
  for (const p of pun) {
    const ux = Math.cos(p.kat), uy = -Math.sin(p.kat), x = X(p.x), y = Y(p.y); if (p.k === 'o') continue;
    if (SYMBOLE[p.k]?.wyglad === 'p') { for (const [f, b] of [[0.5, barwy[0][1]], [0.34, kolor], [0.12, barwy[2][1]]]) { g.strokeStyle = b; g.lineWidth = w * f; g.beginPath(); g.moveTo(x - ux * w * 0.42, y - uy * w * 0.42 + w * 0.42); g.quadraticCurveTo(x, y - w * 0.02, x + ux * w * 0.42, y + uy * w * 0.42 + w * 0.42); g.stroke(); } continue; }
    if (p.rodzice.length > 1) { // zmniejszenie: kilka oczek zbiega się w jedno; to, na którego stronę się pochyla, leży na wierzchu
      const kol = p.rodzice.map((r, i) => [r, i]), na = p.k === '/' || p.k === 'Z' ? 0 : p.k === 'A' || p.k === 'M' ? p.rodzice.length >> 1 : p.rodzice.length - 1; kol.sort((a, b) => Math.abs(b[1] - na) - Math.abs(a[1] - na)); for (const [r] of kol) nitka(X(r[0]), Y(r[1] - 0.12), x, y - w * 0.04, 0.46); continue;
    }
    const r = p.rodzice[0]; if (!r) continue; const dx = X(r[0]), dy = Y(r[1]) + w * 0.12;
    nitka(x - ux * w * 0.35, y - uy * w * 0.35, dx - ux * w * 0.06, dy - uy * w * 0.06, 0.4, -w * 0.04); nitka(x + ux * w * 0.35, y + uy * w * 0.35, dx + ux * w * 0.06, dy + uy * w * 0.06, 0.4, w * 0.04);
  }
  // dziurki na końcu, z nitką narzutu dookoła
  for (const p of dziurki) { const e = () => { g.beginPath(); g.ellipse(X(p.x), Y(p.y - 0.2), w * 0.45, w * 0.55, -p.kat, 0, 7); }; e(); g.fillStyle = tlo; g.fill(); g.strokeStyle = barwy[0][1]; g.lineWidth = w * 0.2; g.stroke(); g.strokeStyle = kolor; g.lineWidth = w * 0.12; g.stroke(); }
  return c;
}
