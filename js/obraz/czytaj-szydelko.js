// Czyta schemat szydełkowy: najpierw kółka łańcuszka (małe zamknięte pętelki), potem kreski słupków, na końcu układa wszystko w rzędy.
import { rozmyj } from './dzianina.js';
import { scal } from '../model/szydelko.js';
const med = (t) => { const s = [...t].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; };

/** Czarno-biały obraz tuszu, niezależny od cieni na zdjęciu. */
function tusz(img) {
  const { data, width: w, height: h } = img, L = new Float32Array(w * h); for (let i = 0; i < L.length; i++) L[i] = 0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2];
  const tlo = rozmyj(L, w, h, Math.max(6, Math.max(w, h) / 40)), D = new Float32Array(w * h), pr = []; for (let i = 0; i < D.length; i++) { D[i] = tlo[i] - L[i]; if (i % 13 === 0 && D[i] > 10) pr.push(D[i]); }
  pr.sort((a, b) => a - b); const prog = Math.max(10, 0.42 * (pr[Math.floor(pr.length * 0.8)] ?? 40)), B = new Uint8Array(w * h); for (let i = 0; i < B.length; i++) B[i] = D[i] > prog ? 1 : 0; return { B, D, w, h, prog };
}
/** Spójne obszary o wartości v: { n, x, y, a, b (półosie), kat, zgodnosc z elipsą, x0, y0, x1, y1 }. */
function obszary(B, w, h, v, maks) {
  const zn = new Int32Array(w * h), st = new Int32Array(w * h), l = []; let nr = 0;
  for (let s = 0; s < B.length; s++) {
    if (B[s] !== v || zn[s]) continue; nr++; let k = 0, n = 0; st[k++] = s; zn[s] = nr; let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; const pk = [];
    while (k) { const i = st[--k], x = i % w, y = (i / w) | 0; n++; if (n <= maks) pk.push(i); sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x && B[i - 1] === v && !zn[i - 1]) { zn[i - 1] = nr; st[k++] = i - 1; } if (x < w - 1 && B[i + 1] === v && !zn[i + 1]) { zn[i + 1] = nr; st[k++] = i + 1; } if (y && B[i - w] === v && !zn[i - w]) { zn[i - w] = nr; st[k++] = i - w; } if (y < h - 1 && B[i + w] === v && !zn[i + w]) { zn[i + w] = nr; st[k++] = i + w; } }
    if (n > maks || n < 5 || !x0 || !y0 || x1 === w - 1 || y1 === h - 1) continue;
    const mx = sx / n, my = sy / n, cxx = sxx / n - mx * mx + 1 / 12, cyy = syy / n - my * my + 1 / 12, cxy = sxy / n - mx * my, t = Math.hypot((cxx - cyy) / 2, cxy), a = 2 * Math.sqrt((cxx + cyy) / 2 + t), b = 2 * Math.sqrt(Math.max(0.05, (cxx + cyy) / 2 - t)), kat = 0.5 * Math.atan2(2 * cxy, cxx - cyy), c = Math.cos(kat), q = Math.sin(kat);
    let w1 = 0; for (const i of pk) { const dx = (i % w) - mx, dy = ((i / w) | 0) - my, u = (dx * c + dy * q) / a, z = (dy * c - dx * q) / b; if (u * u + z * z <= 1.1) w1++; } l.push({ n, x: mx, y: my, a, b, kat, zg: w1 / Math.max(n, Math.PI * a * b), x0, y0, x1, y1 });
  } return l;
}
/** Kółka łańcuszka = białe wnętrza o podobnej wielkości i kształcie elipsy. */
function kolka(B, w, h) {
  const maks = Math.round((w * h) / 400), l = obszary(B, w, h, 0, maks).filter((o) => o.zg > 0.76 && o.a / o.b < 13 && o.a > 2.2); if (l.length < 2) return { l: [], a: 0 };
  // najczęstsza wielkość: przy której najwięcej kółek ma podobną długość
  let naj = null; for (const o of l) { const n = l.filter((q) => q.a > o.a * 0.8 && q.a < o.a * 1.25 && q.b > o.b * 0.6 && q.b < o.b * 1.7).length * Math.min(1.5, Math.sqrt(o.a / o.b)); if (!naj || n > naj.n) naj = { n, o }; }
  const gr = l.filter((q) => q.a > naj.o.a * 0.8 && q.a < naj.o.a * 1.25 && q.b > naj.o.b * 0.6 && q.b < naj.o.b * 1.7), a = med(gr.map((q) => q.a)), b = med(gr.map((q) => q.b));
  return { l: l.filter((q) => (q.a / q.b < 1.35 && q.zg > 0.9 && q.a > a * 0.38 && q.a < a) || (q.a > a * 0.6 && q.a < a * 1.5 && q.b > b * 0.4 && q.b < b * 2 && q.zg > 0.78)), a, b };
}
/** Bierzemy też kółka, które domykają się dopiero przy czulszym progu (cienkie, blade kreski), i wyrzucamy powtórki. */
function wszystkieKolka({ B, D, w, h, prog }) {
  const g = kolka(B, w, h), B2 = new Uint8Array(w * h); for (let i = 0; i < B2.length; i++) B2[i] = D[i] > prog * 0.5 ? 1 : 0; const d = kolka(B2, w, h); if (!g.l.length) return d; if (!d.l.length) return g; const l = [...g.l];
  for (const q of d.l) if (q.a > g.a * 0.55 && q.a < g.a * 1.45 && q.b > g.b * 0.4 && !l.some((p) => Math.hypot(p.x - q.x, p.y - q.y) < g.a)) l.push(q);
  return { a: g.a, b: g.b, l };
}
/** Grubość kreski: typowa szerokość ciągu tuszu w poziomie. */
function grubosc(B, w, h) { const hist = new Uint32Array(60); for (let y = 0; y < h; y += 2) for (let x = 0, r = 0; x <= w; x++) { if (x < w && B[y * w + x]) r++; else { if (r) hist[Math.min(59, r)]++; r = 0; } } let n = 0, s = 0; for (const q of hist) n += q; for (let i = 0; i < 60; i++) { s += hist[i]; if (s >= n * 0.45) return Math.max(1, i); } return 3; }

/** Proste kreski bliskie pionu (do ok. 65° w bok), od najdłuższych. */
function slupki(B, w, h, gr, Lo) {
  const K = []; for (let k = -65; k <= 65; k += 2.5) { const r = (k * Math.PI) / 180; K.push([Math.sin(r), -Math.cos(r), k]); }
  const jest = (x, y) => { const i = Math.round(x), j = Math.round(y); return i >= 0 && j >= 0 && i < w && j < h && B[j * w + i]; }, przerwa = Math.max(1, gr * 0.6), maks = 14 * Lo, kand = [];
  const srodek = (x, y) => { const i = y * w + x; let l = 1, p = 1; while (x - l >= 0 && B[i - l] && l < 40) l++; while (x + p < w && B[i + p] && p < 40) p++; let g = 1, d = 1; while (y - g >= 0 && B[i - g * w] && g < 40) g++; while (y + d < h && B[i + d * w] && d < 40) d++; return (l + p <= g + d ? Math.abs(l - p) : Math.abs(g - d)) <= 1; };
  const idz = (x, y, dx, dy) => { let t = 0, puste = 0, ost = 0; while (t < maks) { t++; if (jest(x + dx * t, y + dy * t)) { ost = t; puste = 0; } else if (++puste > przerwa) break; } return ost; };
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x++) { if (!B[y * w + x] || !srodek(x, y)) continue; let b = null, m = null; for (const [dx, dy, k] of K) { const g = idz(x, y, dx, dy), d = idz(x, y, -dx, -dy), o = g + d - Math.abs(k) * 0.02 * gr; if (!b || o > b.o) b = { o, g, d, dx, dy, k }; if (Math.abs(k) < 26 && (!m || o > m.o)) m = { o, g, d, dx, dy, k }; }
    if (Math.abs(b.k) > 26 && b.o < 1.6 * Lo && m.o > 0.5 * Lo) b = m; // poprzeczki sąsiednich krzyżyków układają się w schodki, a nas interesuje pion
    if (b.g + b.d >= 0.5 * Lo) kand.push({ dl: b.g + b.d, x: x + b.dx * b.g, y: y + b.dy * b.g, x0: x - b.dx * b.d, y0: y - b.dy * b.d, dx: b.dx, dy: b.dy }); }
  kand.sort((p, q) => q.dl - p.dl); const zaj = new Uint8Array(w * h), l = [], R = Math.max(1, Math.round(gr * 0.55));
  for (const s of kand) { let wolne = 0, n = 0; for (let t = 0; t <= s.dl; t += 1.5) { const i = Math.round(s.y0 + s.dy * t) * w + Math.round(s.x0 + s.dx * t); n++; if (!zaj[i]) wolne++; } if (wolne < 0.62 * n) continue;
    for (let t = 0; t <= s.dl; t++) for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const X = Math.round(s.x0 + s.dx * t) + i, Y = Math.round(s.y0 + s.dy * t) + j; if (X >= 0 && Y >= 0 && X < w && Y < h) zaj[Y * w + X] = 1; } l.push(s); }
  return l;
}
/** Co jest na kresce: ukośniki, daszek u góry, poprzeczka krzyżyka. */
function cechy(s, B, w, h, gr, Lo) {
  const nx = -s.dy, ny = s.dx, jest = (x, y) => { const i = Math.round(x), j = Math.round(y); return i >= 0 && j >= 0 && i < w && j < h && B[j * w + i]; };
  const zasieg = (t, z) => { let r = 0; for (let q = 1; q < 1.6 * Lo; q++) { if (jest(s.x0 + s.dx * t + nx * z * q, s.y0 + s.dy * t + ny * z * q)) r = q; else if (q - r > 1.5) break; } return r; };
  const szczyty = (z) => { const d = [gr * 0.5 + Math.max(1.5, gr * 0.55), gr * 0.5 + Math.max(2.2, gr * 0.9)], l = []; let od = -1; for (let t = 0; t <= s.dl + 1; t++) { const j = t <= s.dl && d.every((q) => jest(s.x0 + s.dx * t + nx * z * q, s.y0 + s.dy * t + ny * z * q)); if (j && od < 0) od = t; if (!j && od >= 0) { l.push({ t: (od + t - 1) / 2, sz: t - od }); od = -1; } } return l; };
  const P = szczyty(1), Q = szczyty(-1), srod = (l) => l.filter((q) => q.t > 0.22 * s.dl && q.t < s.dl - Math.max(gr * 1.6, 0.1 * s.dl)), p = srod(P), q = srod(Q);
  const wt = (t) => Math.max(...[-1.5, 0, 1.5].map((d) => Math.min(zasieg(t + d, 1), zasieg(t + d, -1)))); let krzyz = 0, tk = 0; const belki = [], nisko = (l) => l.filter((q) => q.t > Math.min(0.22 * s.dl, 0.3 * Lo) && q.t < s.dl - Math.max(gr * 1.6, 0.1 * s.dl)); for (const u of nisko(P)) for (const v of nisko(Q)) if (Math.abs(u.t - v.t) <= gr * 0.8 + 1) { const t = (u.t + v.t) / 2, z = wt(t); if (z > Math.max(gr * 1.2, gr * 0.5 + 0.18 * Lo)) belki.push(t); if (z > krzyz && t > 0.2 * s.dl) { krzyz = z; tk = t; } }
  // krótki krzyżyk: szukamy poprzeczki na całej długości, bo końce są blisko siebie
  if (s.dl < 1.4 * Lo && !belki.length) { let b = 0, tb = 0; for (let t = 0.12 * s.dl; t <= 0.97 * s.dl; t++) { const z = wt(t); if (z > b) { b = z; tb = t; } } if (b > gr * 0.5 + 0.13 * Lo) { belki.push(tb); krzyz = b; tk = tb; } }
  const gora = Math.max(...[0, 1, 2, 3].map((i) => { const t = s.dl - i * gr * 0.4; return Math.min(zasieg(t, 1), zasieg(t, -1)); })), goraJ = Math.max(...[0, 1, 2, 3].map((i) => { const t = s.dl - i * gr * 0.4; return Math.max(zasieg(t, 1), zasieg(t, -1)); }));
  const ile = p.length && q.length ? Math.min(p.length, q.length) : Math.max(p.length, q.length); return { ile, krzyz, tk: tk / s.dl, gora, belki, daszek: gora > Math.max(gr * 1.1, gr * 0.5 + 0.14 * Lo) || goraJ > Math.max(gr * 2.2, gr * 0.5 + 0.35 * Lo) };
}

/** Miejsca, w których krzyżują się pozioma i pionowa kreska (z ramionami w cztery strony). */
function plusy(B, C, w, h, gr, Lo) {
  const ramie = (x, y, dx, dy, m) => { let ost = 0, puste = 0; for (let t = 1; t <= m; t++) { const i = Math.round(x + dx * t), j = Math.round(y + dy * t); if (i >= 0 && j >= 0 && i < w && j < h && B[j * w + i]) { ost = t; puste = 0; } else if (++puste > gr * 0.4) break; } return ost; };
  const min = Math.max(0.24 * Lo, gr * 1.1), m = 0.55 * Lo, K = [-0.17, 0, 0.17], l = [], bok = Math.max(2, Math.round(gr * 1.1));
  for (let y = bok; y < h - bok; y++) for (let x = bok; x < w - bok; x++) { if (!C[y * w + x]) continue; let n = 0; for (const [i, j] of [[bok, bok], [-bok, bok], [bok, -bok], [-bok, -bok]]) if (!B[(y + j) * w + x + i]) n++; if (n < 3) continue; let b = 0; for (const k of K) { const c = Math.cos(k), s = Math.sin(k), r = Math.min(ramie(x, y, c, s, m), ramie(x, y, -c, -s, m), ramie(x, y, s, -c, m), ramie(x, y, -s, c, m)); if (r > b) b = r; } if (b >= min) l.push({ x, y, r: b }); }
  l.sort((a, b) => b.r - a.r); const wyn = []; for (const p of l) { const q = wyn.find((o) => Math.hypot(o.x - p.x, o.y - p.y) < 0.4 * Lo); if (!q) wyn.push({ ...p, sx: p.x, sy: p.y, n: 1 }); else if (p.r > q.r - 2) { q.sx += p.x; q.sy += p.y; q.n++; } } return wyn.map((q) => ({ x: q.sx / q.n, y: q.sy / q.n, r: q.r }));
}

/** Główna funkcja. Zwraca { znaki: [{ z, x, y, x0, y0, rzad, kat, pewny }], Lo, w, h } – współrzędne w punktach zdjęcia. */
export function znajdzZnaki(img) {
  const t = tusz(img), { B, w, h } = t, k = wszystkieKolka(t); if (k.l.length < 3) return { znaki: [], Lo: 0, w, h };
  if (med(k.l.map((q) => q.zg)) > 0.94) k.l = k.l.filter((q) => q.zg > 0.87); // na ostrym zdjęciu trójkąt między dwiema kreskami da się odróżnić od kółka
  const gr = grubosc(B, w, h), Lo = 2 * k.a + 1.6 * gr; k.l = k.l.filter((q) => !k.l.some((p) => p !== q && Math.hypot(p.x - q.x, p.y - q.y) < 0.5 * Lo && (p.zg > q.zg || (p.zg === q.zg && p.x < q.x)))); const C = Uint8Array.from(B), znaki = [];
  for (const o of k.l) { const A = o.a + gr * 1.15, b = o.b + gr * 1.15, c = Math.cos(o.kat), s = Math.sin(o.kat), R = Math.ceil(A) + 1; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const u = (i * c + j * s) / A, v = (j * c - i * s) / b, X = Math.round(o.x + i), Y = Math.round(o.y + j); if (u * u + v * v <= 1 && X >= 0 && Y >= 0 && X < w && Y < h) C[Y * w + X] = 0; } znaki.push({ z: 'ol', x: o.x, y: o.y, x0: o.x, y0: o.y, kat: o.kat, a: o.a + gr / 2, b: o.b + gr / 2, zg: o.zg, pewny: o.zg > 0.86 }); }
  // kreska biegnąca przez kilka rzędów: tniemy ją tam, gdzie z obu stron dochodzi łańcuszek, albo między dwiema poprzeczkami
  const kol = znaki.slice(), utnij = (s, T) => { const t = [0, ...T.sort((a, b) => a - b), s.dl]; return t.slice(1).map((b, i) => ({ ...s, dl: b - t[i], x0: s.x0 + s.dx * t[i], y0: s.y0 + s.dy * t[i], x: s.x0 + s.dx * b, y: s.y0 + s.dy * b })).filter((q) => q.dl > 0.4 * Lo); };
  const tnij = (s) => { const bok = [[], []]; for (const o of kol) { const px = o.x - s.x0, py = o.y - s.y0, t = px * s.dx + py * s.dy, d = px * -s.dy + py * s.dx; if (t > 0.45 * Lo && t < s.dl - 0.4 * Lo && Math.abs(d) > 0.3 * Lo && Math.abs(d) < (s.dl > 4 * Lo ? 1.6 : 1.25) * Lo && Math.abs(Math.cos(o.kat)) > 0.6) bok[d > 0 ? 1 : 0].push(t - 0.25 * Lo * Math.abs(Math.sin(o.kat))); } const T = []; for (const a of bok[0]) { const b = bok[1].find((v) => Math.abs(v - a) < 0.6 * Lo); if (b !== undefined) { const t = Math.max(a, b); if (!T.some((q) => Math.abs(q - t) < Lo)) T.push(t); } } return T.length ? utnij(s, T) : [s]; };
  const opisz = (s) => Object.assign(s, cechy(s, C, w, h, gr, Lo)); const stoi = kol.filter(pion);
  // dół kreski schowany pod łańcuszkiem stojącym na brzegu: idziemy dalej po tuszu z całego obrazu
  const wDol = (s) => { let ost = 0, puste = 0; for (let t = 1; t < 3 * Lo; t++) { const x = s.x0 - s.dx * t, y = s.y0 - s.dy * t; if (!stoi.some((o) => Math.hypot(o.x - x, o.y - y) < 0.62 * Lo)) break; const i = Math.round(y) * w + Math.round(x); if (B[i]) { ost = t; puste = 0; } else if (++puste > gr * 0.6) break; } return ost > 0.35 * Lo && Math.abs(s.dx) > 0.22 ? { ...s, dl: s.dl + ost, x0: s.x0 - s.dx * ost, y0: s.y0 - s.dy * ost } : s; };
  let l = slupki(C, w, h, gr, Lo).map(wDol); l = l.flatMap(tnij).map(opisz);
  const plus = plusy(B, C, w, h, gr, Lo), przy = (s, p) => { const t = (p.x - s.x0) * s.dx + (p.y - s.y0) * s.dy; return Math.abs((p.x - s.x0) * -s.dy + (p.y - s.y0) * s.dx) < 0.25 * Lo && t > -0.3 * Lo && t < s.dl + 0.1 * Lo ? t : null; };
  l = l.flatMap((s) => { if (s.dl < 2.6 * Lo) return [s]; const t = plus.map((p) => przy(s, p)).find((q) => q !== null && q > 0.2 * Lo && q < 1.2 * Lo); return t === undefined ? [s] : utnij(s, [t + 0.6 * Lo]).map(opisz); });
  // wysoki słupek stojący na krzyżyku: poprzeczka tuż przy dole, a wyżej ukośniki
  l = l.flatMap((s) => { const t = s.belki.find((q) => q > 0.25 * Lo && q < 1.15 * Lo); return s.dl > 3 * Lo && t !== undefined ? utnij(s, [t + 0.62 * Lo]).map(opisz) : [s]; });
  l = l.flatMap((s) => { if (s.belki.length < 2 || s.dl < 1.3 * Lo) return [s]; const T = []; s.belki.sort((a, b) => a - b).forEach((t, i) => { if (i && t - s.belki[i - 1] > 0.5 * Lo) T.push((t + s.belki[i - 1]) / 2); }); return T.length ? utnij(s, T).map(opisz) : [s]; }); const sr = (s) => [(s.x + s.x0) / 2, (s.y + s.y0) / 2];
  // ta sama kreska znaleziona dwa razy
  l = l.filter((s, i) => !l.some((d, j) => j !== i && (d.dl > s.dl || (d.dl === s.dl && j < i)) && (() => { const [x, y] = sr(s), od = Math.abs((x - d.x0) * -d.dy + (y - d.y0) * d.dx), t = (x - d.x0) * d.dx + (y - d.y0) * d.dy; return t > 0 && t < d.dl && od < gr * 1.1 && Math.abs(d.dx * s.dy - d.dy * s.dx) < 0.13 && Math.hypot(d.x0 - s.x0, d.y0 - s.y0) < 0.3 * Lo + Math.abs(d.dl - s.dl); })()));
  // resztki kółek z łańcuszka stojącego na brzegu
  l = l.filter((s) => s.dl > 1.25 * Lo || s.belki.length || !kol.some((o) => pion(o) && Math.hypot(o.x - sr(s)[0], o.y - sr(s)[1]) < 0.6 * Lo));
  // krótkie kreski leżące na środku dłuższych to ukośniki albo poprzeczki, a nie osobne oczka
  l = l.filter((s) => !l.some((d) => { if (d === s || d.dl < s.dl * 1.35) return false; const [x, y] = sr(s), t = (x - d.x0) * d.dx + (y - d.y0) * d.dy, od = Math.abs((x - d.x0) * -d.dy + (y - d.y0) * d.dx); return t > 0 && t < d.dl && od < Math.max(gr * 1.3, 0.22 * s.dl); }));
  // dwie równe kreski skrzyżowane w połowie = krzyżyk „x”, czyli półsłupek
  const zuzyte = new Set(), wyn = []; for (const s of l) { if (zuzyte.has(s)) continue; const [x, y] = sr(s), p = l.find((d) => d !== s && !zuzyte.has(d) && s.dl < 2 * Lo && Math.abs(d.dl - s.dl) < 0.35 * s.dl && Math.hypot(sr(d)[0] - x, sr(d)[1] - y) < 0.25 * s.dl && Math.abs(d.dx - s.dx) > 0.6); if (p) { zuzyte.add(p); wyn.push({ x, x0: x, y: Math.min(s.y, p.y), y0: Math.max(s.y0, p.y0), dl: s.dl, z: 'ps', pewny: true }); } else wyn.push(s); zuzyte.add(s); }
  for (const s of wyn) if (!s.z) {
    if (s.dl < 1.35 * Lo && s.belki.length) { s.z = 'ps'; s.pewny = Math.abs(s.dx) < 0.62; if (!s.pewny) s.dl = 0; continue; }
    if (s.belki.length && s.krzyz > 0.16 * s.dl && s.dl < 2.6 * Lo && s.krzyz > s.gora * 1.25) { s.z = 'ps'; s.pewny = s.tk > 0.2 && s.tk < 0.85; } else if (s.ile >= 1) { s.z = ['sl', 'sd', 'st'][Math.min(3, s.ile) - 1]; s.pewny = s.dl > 1.2 * Lo; } else if (s.daszek) { s.z = 'pn'; s.pewny = s.dl > Lo; } else { s.z = s.dl > 1.6 * Lo ? 'sl' : 'ps'; s.pewny = false; }
  }
  for (const s of wyn) if (!(s.z === 'ps' && s.pewny) && s.dl < 2.2 * Lo && Math.abs(s.dx) < 0.25 && s.ile < 2 && plus.some((p) => { const t = przy(s, p); return t !== null && t > 0.2 * s.dl && t < 0.75 * s.dl; })) { s.z = 'ps'; s.pewny = true; }
  if (plus.length > 5) for (let i = wyn.length - 1; i >= 0; i--) { const s = wyn[i]; if (s.dx && s.dl < 1.4 * Lo && Math.abs(s.dx) > 0.42 && !(s.z !== 'ps' && s.pewny)) wyn.splice(i, 1); }
  // krzyżyki zasłonięte częściowo przez łańcuszek, na którym stoją
  { const dl = med(wyn.filter((s) => s.z === 'ps' && s.pewny).map((s) => s.dl)) || 0.8 * Lo; for (const p of plus) if (!wyn.some((s) => przy(s, p) !== null || Math.hypot(sr(s)[0] - p.x, sr(s)[1] - p.y) < 0.4 * Lo)) wyn.push({ z: 'ps', x: p.x, x0: p.x, y: p.y - dl / 2, y0: p.y + dl / 2, dl, dx: 0, dy: -1, pewny: true }); }
  // bardzo krótkie, niepewne kreski to zwykle śmieci: litery, plamki, resztki kółek
  const krz = wyn.filter((s) => s.z === 'ps' && s.pewny).map((s) => s.dl).sort((a, b) => a - b), dlPs = krz[krz.length >> 2] ?? 0; for (const s of wyn) { if (!s.pewny && s.dl < Math.max(0.8 * Lo, 0.75 * dlPs)) continue; znaki.push({ z: s.z, x: s.x, y: s.y, x0: s.x0, y0: s.y0, pewny: s.pewny, dl: s.dl }); }
  return { znaki, Lo, gr, w, h };
}

/** Wysokość górnej krawędzi rzędu w miejscu x. */
const linia = (p) => (x) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const t = (x - p[i - 1][0]) / Math.max(1e-6, p[i][0] - p[i - 1][0]); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t; } return p.at(-1)[1]; };
const pion = (o) => Math.abs(Math.sin(o.kat ?? 0)) > 0.75;

/** Przydziela znaki do rzędów (pole rzad; 0 = łańcuszek na dole). */
export function ulozRzedy(o) {
  const { znaki, Lo } = o, ol = znaki.filter((q) => q.z === 'ol'), sl = znaki.filter((q) => q.z !== 'ol'); for (const q of znaki) q.rzad = null; if (!znaki.length) return o;
  const lezace = ol.filter((q) => !pion(q)), dol = Math.max(...lezace.map((q) => q.y), -1), gdzieDol = sl.length ? med(sl.map((q) => q.y0).sort((a, b) => b - a).slice(0, Math.max(3, sl.length >> 4))) : 0;
  let baza = lezace.filter((q) => q.y > dol - 0.75 * Lo); if (baza.length < 3 || dol < gdzieDol - Lo) baza = []; baza.forEach((q) => { q.rzad = 0; });
  // numery rzędów stoją poza łańcuszkiem z dołu; jest ich mało, więc je pomijamy
  if (baza.length > 4) { const bx = baza.map((q) => q.x), a = Math.min(...bx) - 1.15 * Lo, b = Math.max(...bx) + 1.15 * Lo, poza = znaki.filter((q) => (q.z === 'ol' ? q.x < a || q.x > b : ((m) => Math.min(q.x, q.x0) < a + m || Math.max(q.x, q.x0) > b - m)(q.dl < 1.2 * Lo || Math.abs(q.x - q.x0) > 0.3 * q.dl ? 0.55 * Lo : 0))); if (poza.length < 0.06 * znaki.length + 3) poza.forEach((q) => { q.poza = true; }); }
  const wszystkie = znaki, wez = (l) => l.filter((q) => !q.poza);
  let H = baza.length ? linia(baza.map((q) => [q.x, q.y]).sort((a, b) => a[0] - b[0])) : null, r = 0; const X = wez(wszystkie).map((q) => q.x), lewy = Math.min(...X), prawy = Math.max(...X);
  const wolne = () => sl.filter((q) => q.rzad === null && !q.poza);
  while (r < 400) {
    let kand = wolne(); if (!kand.length) break; let S = H ? kand.filter((q) => { const d = H(q.x0) - q.y0; return d > -0.9 * Lo && d < 1.05 * Lo && q.y < H(q.x0) - 0.25 * Lo; }) : [];
    if (S.length < Math.max(1, 0.15 * kand.filter((q) => !H || Math.abs(H(q.x0) - q.y0) < 4 * Lo).length)) { const d = H ? kand.map((q) => H(q.x0) - q.y0) : kand.map((q) => -q.y0), m = Math.min(...d.filter((v) => !H || v > -0.9 * Lo)); if (!Number.isFinite(m)) break; S = kand.filter((q, i) => d[i] < m + 0.9 * Lo && (!H || d[i] > -0.9 * Lo)); }
    if (!S.length) break; r++;
    // półsłupki rysuje się czasem w połowie wysokości wyższych sąsiadów: wszystko poniżej gór tego rzędu też do niego należy
    if (S.some((q) => q.dl > 1.5 * Lo)) { const G0 = linia(S.filter((q) => q.dl > 1.1 * Lo).map((q) => [q.x, q.y]).sort((a, b) => a[0] - b[0])); for (const q of kand) if (!S.includes(q) && q.dl < 1.7 * Lo && (q.y + q.y0) / 2 > G0(q.x) + 0.15 * Lo && (!H || q.y0 < H(q.x0) + 0.5 * Lo)) S.push(q); } S.forEach((q) => { q.rzad = r; }); const p = S.map((q) => [q.x, q.y]), wPoprz = H; H ??= linia(S.map((q) => [q.x0, q.y0 + 0.3 * Lo]).sort((a, b) => a[0] - b[0])); const dolna = wPoprz ?? H;
    // łańcuszki: przyczepiają się do gór tych oczek, jeden za drugim
    let zmiana = true; const wol = ol.filter((q) => q.rzad === null && !pion(q) && !q.poza); while (zmiana) { zmiana = false; for (const q of wol) { if (q.rzad !== null || q.y > dolna(q.x) - 0.45 * Lo) continue; if (p.some(([x, y]) => { const dx = Math.abs(x - q.x), dy = Math.abs(y - q.y); return dx < 1.45 * Lo && dy < 0.95 * Lo && Math.hypot(dx, dy) < 1.55 * Lo; })) { q.rzad = r; p.push([q.x, q.y]); zmiana = true; } } }
    const G = linia(p.sort((a, b) => a[0] - b[0])); for (const q of wol) if (q.rzad === null && Math.abs(q.y - G(q.x)) < 0.6 * Lo && q.y < dolna(q.x) - 0.45 * Lo) q.rzad = r;
    for (const q of ol) if (q.rzad === null && pion(q) && (q.x < lewy + 1.6 * Lo || q.x > prawy - 1.6 * Lo) && q.y < dolna(q.x) + 0.2 * Lo && q.y > G(q.x) - 0.04 * Lo) { q.rzad = r; q.zwrot = true; }
    const zw = ol.filter((q) => q.rzad === r && q.zwrot); for (const str of [lewy, prawy]) { const g = zw.filter((q) => Math.abs(q.x - str) < 1.7 * Lo); if (g.length) { const y = Math.min(...g.map((q) => q.y)) - 0.3 * Lo, x = med(g.map((q) => q.x)); if (!p.some((q) => Math.abs(q[0] - x) < 0.35 * Lo)) p.push([x, y]); } } H = linia(p.sort((a, b) => a[0] - b[0]));
  }
  // zgubione znaki dołączamy do rzędu sąsiada stojącego obok na tej samej wysokości
  for (let zm = true; zm;) { zm = false; for (const q of znaki) { if (q.rzad !== null || q.poza || (q.z === 'ol' && pion(q))) continue; const s = znaki.filter((p) => p.rzad && !p.zwrot && (p.z === 'ol') === (q.z === 'ol') && Math.abs(p.x - q.x) < 1.6 * Lo && Math.abs(p.y - q.y) < 0.45 * Lo && Math.abs(p.y0 - q.y0) < 0.6 * Lo).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x))[0]; if (s) { q.rzad = s.rzad; zm = true; } } }
  // pikot wisi trochę nad oczkami
  const wydl = med(ol.map((q) => q.a / q.b)); if (wydl > 1.6) for (const q of ol) if (q.rzad === null && !q.poza && q.a / q.b < 1.35) { const s = sl.filter((p) => p.rzad && Math.abs(p.x - q.x) < 1.2 * Lo && p.y - q.y > -0.2 * Lo && p.y - q.y < 1.5 * Lo).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0]; if (s) q.rzad = s.rzad; }
  // w jednym rzędzie kreski tej samej długości to ten sam rodzaj słupka
  for (let i = 1; i <= r; i++) { const g = sl.filter((q) => q.rzad === i && ['ps', 'pn', 'sl', 'sd', 'st'].includes(q.z)); for (const q of g) { const p = {}; for (const s of g) if (Math.abs(s.dl - q.dl) < (q.z === 'ps' || s.z === 'ps' ? 0.2 : 0.22) * q.dl) p[s.z] = (p[s.z] ?? 0) + (s.pewny ? 1 : 0.4); const n = Object.entries(p).sort((a, b) => b[1] - a[1])[0]; q.nowe = n[1] > ((q.z === 'ps') !== (n[0] === 'ps') ? 2 : 1.5) * (p[q.z] ?? 0) ? n[0] : q.z; } for (const q of g) { if (q.nowe !== q.z) q.z = q.nowe; delete q.nowe; } // przy łańcuszku na początku rzędu ukośnik bywa zasłonięty
    const m = med(g.filter((q) => q.z !== 'pn' && q.z !== 'ps').map((q) => q.dl)), typ = g.find((q) => q.z !== 'pn' && q.z !== 'ps')?.z; for (const q of g) if (q.z === 'pn' && typ && q.dl > 0.55 * m && ol.some((o) => o.zwrot && Math.hypot(o.x - (q.x + q.x0) / 2, o.y - (q.y + q.y0) / 2) < 1.1 * Lo)) q.z = typ; }
  // małe okrągłe kółko nad oczkami to pikot, a nie łańcuszek
  const pl = med(ol.map((q) => q.a / q.b)); if (pl > 1.6) for (const q of ol) if (q.rzad && !q.zwrot && q.a / q.b < 1.35) q.z = 'pi';
  o.ile = r; return o;
}

/** Znaki z rzędami → { baza, rzedy } w zapisie modelu. odPrawej = rząd 1 czytany od prawej. */
export function naRzedy(o, { odPrawej = true } = {}) {
  const { znaki, Lo } = o, ile = Math.max(0, ...znaki.map((q) => q.rzad ?? 0)); let baza = znaki.filter((q) => q.rzad === 0).sort((a, b) => a.x - b.x);
  if (baza.length > 2) { const bl = baza.slice(1).map((q, i) => q.x - baza[i].x).filter((q) => q < 1.4 * Lo), odst = bl.length > 1 ? med(bl) : Lo * 0.93, b = [baza[0]]; for (const q of baza.slice(1)) { const p = b.at(-1), n = Math.round((q.x - p.x) / odst); for (let i = 1; i < n && n < 6; i++) b.push({ z: 'ol', x: p.x + ((q.x - p.x) * i) / n, y: p.y }); b.push(q); } baza = b; } // zgubione kółko w łańcuszku
  // łańcuszek na obrót stoi obok ostatniego kółka, więc zajmuje jeszcze jedno oczko
  const z1 = znaki.filter((q) => q.rzad === 1 && q.zwrot); if (baza.length && z1.length > 1) { const x = med(z1.map((q) => q.x)); if (x > baza.at(-1).x + 0.6 * Lo) baza.push({ z: 'ol', x, y: baza.at(-1).y }); else if (x < baza[0].x - 0.6 * Lo) baza.unshift({ z: 'ol', x, y: baza[0].y }); }
  const r1 = znaki.filter((q) => q.rzad === 1 && q.z !== 'ol'); if (!baza.length) { const x = [...r1].sort((a, b) => a.x0 - b.x0); for (const q of x) if (!baza.length || q.x0 - baza.at(-1).x > 0.35 * Lo) baza.push({ z: 'ol', x: q.x0, y: q.y0 }); if (znaki.some((q) => q.rzad === 1 && q.zwrot)) { const zx = znaki.find((q) => q.rzad === 1 && q.zwrot).x; if (zx < baza[0].x - 0.3 * Lo) baza.unshift({ z: 'ol', x: zx, y: baza[0].y }); else if (zx > baza.at(-1).x + 0.3 * Lo) baza.push({ z: 'ol', x: zx, y: baza[0].y }); } }
  let cele = baza.map((q) => ({ x: q.x, y: q.y })); const rzedy = [];
  for (let r = 1; r <= ile; r++) {
    const wPr = (r % 2 === 0) === odPrawej, zn = znaki.filter((q) => q.rzad === r), zw = zn.filter((q) => q.zwrot), st = zn.filter((q) => !q.zwrot).sort((a, b) => a.x - b.x || a.x0 - b.x0); if (!wPr) st.reverse(); const cel = wPr ? cele : [...cele].reverse();
    const kraj = wPr ? Math.min(...cele.map((q) => q.x), 1e9) : Math.max(...cele.map((q) => q.x), -1e9), zwP = zw.filter((q) => Math.abs(q.x - kraj) < 2 * Lo), a = []; let poz = 0, ostC = -1, ostL = null; const nowe = [];
    const naj = (q) => { let b = 0, bo = 1e18; cel.forEach((c, i) => { const d = Math.abs(c.x - q.x0) + 0.35 * Math.abs(c.y - q.y0) + (i < poz - 1 ? 0.4 * Lo : 0); if (d < bo) { bo = d; b = i; } }); return b; };
    const wys = med(st.filter((q) => q.z !== 'ol' && q.z !== 'pi').map((q) => (q.z === 'ps' ? 1 : 3))); if (zwP.length) { const lic = zwP.length >= 3 || (zwP.length === 2 && wys > 1); a.push({ z: 'zw', n: zwP.length, lic }); if (lic) { poz = 1; ostC = 0; const g = zwP.reduce((p, q) => (q.y < p.y ? q : p)); nowe.push({ x: g.x, y: g.y - 0.3 * Lo }); } }
    const blisko = (a, b) => { const p = (s, t) => { const d = Math.hypot(s.x - s.x0, s.y - s.y0) || 1; return [s.x - ((s.x - s.x0) / d) * t, s.y - ((s.y - s.y0) / d) * t]; }; for (const i of [0, 0.15, 0.3]) for (const j of [0, 0.15, 0.3]) { const [ax, ay] = p(a, i * Lo), [bx, by] = p(b, j * Lo); if (Math.hypot(ax - bx, ay - by) < 0.3 * Lo) return true; } return false; };
    // zamykanie razem: góry kilku kresek schodzą się w jednym punkcie
    for (let i = 0; i < st.length; i++) {
      const q = st[i]; if (q.z === 'pi') { a.push({ z: 'pi', n: 1 }); continue; } if (q.z === 'ol') { a.push({ z: 'ol', n: 1 }); const poprzOl = i && st[i - 1].z === 'ol'; nowe.push({ x: q.x, y: q.y, luk: poprzOl ? nowe.at(-1).luk : {} }); continue; }
      let k = i; while (k + 1 < st.length && st[k + 1].z === q.z && q.z !== 'ps' && blisko(st[k + 1], q)) k++; const gr = st.slice(i, k + 1); i = k; const c = gr.map(naj), wspolne = c.every((v) => v === c[0]); nowe.push({ x: q.x, y: q.y });
      let c0 = Math.max(Math.min(...c), 0); if (cel[c0]?.luk) { if (ostL === cel[c0].luk) { a.push({ z: q.z, n: gr.length, jak: 't', ...(gr.length > 1 ? { r: true } : {}) }); continue; } let i0 = c0; while (i0 && cel[i0 - 1].luk === cel[c0].luk) i0--; let i1 = c0; while (cel[i1 + 1]?.luk === cel[c0].luk) i1++; if (i0 >= poz) { const inny = cel.findIndex((v, j) => j >= poz && v.luk); if (inny >= 0 && inny < i0) { a.push({ z: 'p', n: i0 - poz }); } a.push({ z: q.z, n: gr.length, jak: 'l', ...(gr.length > 1 ? { r: true } : {}) }); poz = i1 + 1; ostL = cel[c0].luk; ostC = -1; continue; } }
      ostL = null; if (c0 < poz) { a.push({ z: q.z, n: gr.length, jak: 't', ...(gr.length > 1 ? { r: true } : {}) }); if (!poz) poz = 1; continue; }
      if (c0 > poz) a.push({ z: 'p', n: c0 - poz }); if (gr.length > 1) { if (wspolne) { a.push({ z: q.z, n: gr.length, jak: 's', r: true }); poz = c0 + 1; } else { a.push({ z: q.z, n: gr.length, jak: 'k', r: true }); poz = c0 + gr.length; } } else { a.push({ z: q.z, n: 1, jak: 'k' }); poz = c0 + 1; } ostC = c0;
    }
    rzedy.push(scal(a)); cele = wPr ? nowe : nowe.reverse();
  }
  return { baza: Math.max(1, baza.length), rzedy };
}
export function czytajSzydelko(img) {
  // pusty margines dookoła, żeby nie zgubić znaków dotykających brzegu ramki
  const M = 14, w = img.width, h = img.height, W = w + 2 * M, H = h + 2 * M, d = new Uint8ClampedArray(W * H * 4), jas = []; for (let i = 0; i < w * h; i += 97) jas.push([img.data[i * 4], img.data[i * 4 + 1], img.data[i * 4 + 2]]); jas.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]); const p = jas[Math.floor(jas.length * 0.7)]; for (let i = 0; i < W * H; i++) { d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255; } for (let y = 0; y < h; y++) d.set(img.data.subarray(y * w * 4, (y + 1) * w * 4), ((y + M) * W + M) * 4);
  const o = ulozRzedy(znajdzZnaki({ data: d, width: W, height: H })); for (const q of o.znaki) { q.x -= M; q.x0 -= M; q.y -= M; q.y0 -= M; } o.w = w; o.h = h; if (!o.znaki.length) return o;
  // z której strony zaczyna się rząd 1: tam, gdzie stoi jego łańcuszek na obrót
  const xs = o.znaki.map((q) => q.x), sr = (Math.min(...xs) + Math.max(...xs)) / 2; let g = 0; for (const q of o.znaki) if (q.zwrot && q.rzad) g += (q.x > sr) === (q.rzad % 2 === 1) ? 1 : -1; o.odPrawej = g >= 0; return o;
}
