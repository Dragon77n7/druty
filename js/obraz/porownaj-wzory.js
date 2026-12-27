// Porównuje dziurki ze zdjęcia z gotowymi wzorami. Każdy wzór najpierw „dziergamy na niby”, więc porównujemy
// prawdziwe, pofalowane położenia dziurek, a nie równą kratkę.
import { ulozMotyw, dopasujPlasko, zPowrotnymi } from './fizyka.js';

/** Dziurki wzoru na kilku powtórzeniach w każdą stronę (w szerokościach oczka). */
export function chmura(unit) {
  const U = ulozMotyw(zPowrotnymi(unit), { h: 0.8, it: 100 }); if (!U || !U.dz.length) return null; const p = [], ni = Math.ceil(26 / U.a[0]), nj = Math.ceil(36 / U.b[1]);
  for (let i = -ni; i <= ni; i++) for (let j = -nj; j <= nj; j++) for (const d of U.dz) p.push([d.x + i * U.a[0] + j * U.b[0], d.y + i * U.a[1] + j * U.b[1]]);
  return { p, dz: U.dz, U };
}
/** Zgodność 0–1: ile dziurek ze zdjęcia ma parę we wzorze i ile dziurek wzoru (w kadrze) widać na zdjęciu. */
function zgodnosc(p, na, dz, { x0, y0, x1, y1 }, tol) {
  const m = []; for (const q of p) { const [x, y] = na(q[0], q[1]); if (x > x0 && x < x1 && y > y0 && y < y1) m.push([x, y, q]); }
  if (m.length < 5) return { o: 0, pary: [] }; const pary = []; let a = 0, b = 0;
  for (const d of dz) { let k = 9 * tol * tol, w = null; for (const q of m) { const o = (q[0] - d.x) ** 2 + (q[1] - d.y) ** 2; if (o < k) { k = o; w = q; } } a += Math.exp(-k / (2 * tol * tol)); if (w) pary.push([w[2][0], w[2][1], d.x, d.y, 1 / (1 + k / (tol * tol))]); }
  for (const q of m) { let k = Infinity; for (const d of dz) k = Math.min(k, (q[0] - d.x) ** 2 + (q[1] - d.y) ** 2); b += Math.exp(-k / (2 * tol * tol)); }
  const pr = a / dz.length, cz = b / m.length; return { o: (2 * pr * cz) / (pr + cz || 1), pary };
}
/** Typowa odległość do najbliższej sąsiedniej dziurki: z niej wynika skala, nawet gdy nie wiadomo, ile oczek jest na zdjęciu. */
function odstep(p) { const o = p.map(([x, y], i) => { let m = Infinity; for (let j = 0; j < p.length; j++) if (j !== i) m = Math.min(m, (p[j][0] - x) ** 2 + (p[j][1] - y) ** 2); return Math.sqrt(m); }).sort((a, b) => a - b); return o[o.length >> 1]; }
/** Dopasowuje wzór do zdjęcia: próbuje różnych skal i przesunięć, a najlepsze doszlifowuje. */
export function dopasujWzor(unit, dz, W, H) {
  // przy bardzo wielu dziurkach wystarczy środek zdjęcia
  const f = Math.min(0.98, Math.sqrt(60 / Math.max(1, dz.length))), okno = { x0: (W * (1 - f)) / 2, x1: (W * (1 + f)) / 2, y0: (H * (1 - f)) / 2, y1: (H * (1 + f)) / 2 }; if (f < 0.98) dz = dz.filter((d) => d.x > okno.x0 && d.x < okno.x1 && d.y > okno.y0 && d.y < okno.y1);
  const c = chmura(unit); if (!c || dz.length < 6) return { ocena: 0 }; const sk0 = odstep(dz.map((d) => [d.x, d.y])) / odstep(c.p), sx = sk0, P = sk0 * 1.7, tol = 0.33 * odstep(dz.map((d) => [d.x, d.y])), naj = [];
  const srodki = [...dz].sort((a, b) => Math.hypot(a.x - W / 2, a.y - H / 2) - Math.hypot(b.x - W / 2, b.y - H / 2)).slice(0, 4), kotw = c.dz.length > 12 ? c.dz.filter((_, i) => i % Math.ceil(c.dz.length / 12) === 0) : c.dz;
  for (const kx of [0.8, 0.92, 1.06, 1.22, 1.4]) for (const ky of [0.62, 0.74, 0.86, 1, 1.15]) for (const k of kotw) for (const s of srodki) { const a = sx * kx, b = (P * ky) / 1.7, na = (x, y) => [s.x + a * (x - k.x), s.y - b * (y - k.y)], z = zgodnosc(c.p, na, dz, okno, tol); naj.push({ ...z, na }); }
  naj.sort((a, b) => b.o - a.o); let wyn = { ocena: 0 };
  for (const n of naj.slice(0, 4)) { let z = n; for (let i = 0; i < 12 && z.pary.length >= 5; i++) { const t = dopasujPlasko(z.pary), sk = Math.hypot(t.p[0], t.p[1]) / sx, sy = Math.hypot(t.q[0], t.q[1]) / (P / 1.7); if (sk < 0.6 || sk > 1.7 || sy < 0.45 || sy > 1.5 || Math.abs(t.q[0]) > 0.5 * sx || Math.abs(t.p[1]) > 0.6 * sx) break; z = { ...zgodnosc(c.p, t.na, dz, okno, tol), na: t.na }; if (z.o > wyn.ocena) wyn = { ocena: z.o, na: z.na, chmura: c.p }; } if (n.o > wyn.ocena) wyn = { ocena: n.o, na: n.na, chmura: c.p }; }
  return wyn;
}
