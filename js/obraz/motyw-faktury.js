// Powtarzający się motyw we wzorach z oczek prawych i lewych oraz szukanie takiego samego wzoru w bibliotece.
import { WZORY, schematWzoru } from '../dane/wzory.js';

/** Najmniejszy fragment, z którego da się ułożyć całą próbkę. Zwraca { px, py, komorki, zgodnosc } albo null. */
export function motywFaktury(kom) {
  const h = kom.length, w = kom[0].length, wPion = [], wPoziom = [];
  const zgoda = (dx, dy) => { let t = 0, n = 0; for (let y = 0; y + dy < h; y++) for (let x = 0; x + dx < w; x++) { n++; if (kom[y][x] === kom[y + dy][x + dx]) t++; } return n ? t / n : 0; };
  for (let d = 1; d <= w / 2; d++) if (zgoda(d, 0) > 0.93) wPoziom.push(d); for (let d = 1; d <= h / 2; d++) if (zgoda(0, d) > 0.93) wPion.push(d);
  if (!wPion.length || !wPoziom.length) return null;
  // rzędy przerabia się na zmianę z prawej i lewej strony, więc motyw musi mieć parzystą liczbę rzędów
  const px = wPoziom[0]; let py = wPion[0]; if (py % 2) py = wPion.find((d) => d % 2 === 0) ?? py * 2;
  const komorki = Array.from({ length: py }, (_, y) => Array.from({ length: px }, (_, x) => { let p = 0, l = 0; for (let j = y; j < h; j += py) for (let i = x; i < w; i += px) if (kom[j][i] === '-') l++; else p++; return l > p ? '-' : '|'; }));
  let t = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (komorki[y % py][x % px] === kom[y][x]) t++; return { px, py, komorki, zgodnosc: t / (w * h) };
}

/** Wzory z biblioteki, które ułożone na całej próbce dają (prawie) te same oczka prawe i lewe. */
export function podobneFaktury(kom, { ile = 3, prog = 0.93 } = {}) {
  const h = kom.length, w = kom[0].length, wyn = [];
  for (const wzor of WZORY) {
    if (!['tekstury', 'sciagacze'].includes(wzor.kat) || wzor.nowy) continue; const s = schematWzoru(wzor), p = s.powt ?? { x0: 0, x1: s.w - 1 }, u = s.komorki.map((r) => r.slice(p.x0, p.x1 + 1)); if (u.flat().some((c) => c !== '|' && c !== '-')) continue; const P = u[0].length, H = u.length; let naj = 0;
    if (wzor.bezPowt) { if (Math.abs(P - w) > 3 || Math.abs(H - h) > 4) continue; for (let dy = -4; dy <= 4; dy++) for (let dx = -3; dx <= 3; dx++) { let t = 0, n = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = u[y + dy]?.[x + dx]; if (c) { n++; if (c === kom[y][x]) t++; } } if (n > 0.8 * w * h) naj = Math.max(naj, t / n); } } else for (let dy = 0; dy < H; dy++) for (let dx = 0; dx < P; dx++) { let t = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (u[(y + dy) % H][(x + dx) % P] === kom[y][x]) t++; naj = Math.max(naj, t / (w * h)); }
    if (naj >= prog) wyn.push({ wzor, ocena: naj });
  }
  return wyn.sort((a, b) => b.ocena - a.ocena).slice(0, ile);
}
