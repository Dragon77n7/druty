// Odczytuje narysowany schemat ze zdjęcia: szuka linii kratek, dzieli kratki na grupy podobnych znaków i zgaduje, co który znak oznacza.
import { rozmyj } from './dzianina.js';
import { SYMBOLE } from '../model/symbole.js';

const N = 16; // każda kratka jest pomniejszana do N × N punktów
const kw = (t, q) => { const s = Float32Array.from(t).sort(); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };

/** Ciemność tuszu względem papieru w pobliżu (0 = papier), niezależna od cieni na zdjęciu. */
function tusz(img) {
  const { data, width: w, height: h } = img, L = new Float32Array(w * h); for (let i = 0; i < L.length; i++) L[i] = 0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2];
  const tlo = rozmyj(L, w, h, Math.max(4, Math.min(w, h) / 45)), D = new Float32Array(w * h); for (let i = 0; i < D.length; i++) D[i] = tlo[i] - L[i]; return { D, L, w, h };
}

/** Linie siatki w jednym kierunku. Linia jest ciemna na całej długości, a znaki tylko kawałkami, dlatego w paskach liczymy medianę. */
function linie(D, w, h, pion, ile = 0) {
  const kreska = Math.max(12, 0.5 * kw(D.filter((_, i) => i % 7 === 0), 0.985));
  const dl = pion ? w : h, wz = pion ? h : w, PAS = 6, prof = [], ciagle = [], znaki = [], v = (a, b) => (pion ? D[b * w + a] : D[a * w + b]);
  for (let p = 0; p < PAS; p++) { const od = Math.floor((p * wz) / PAS), do_ = Math.floor(((p + 1) * wz) / PAS), t = new Float32Array(dl), u = new Float32Array(dl), tmp = new Float32Array(Math.ceil((do_ - od) / 2)); for (let a = 0; a < dl; a++) { for (let b = od, k = 0; b < do_; b += 2) tmp[k++] = v(a, b); t[a] = Math.max(-3, kw(tmp, 0.3)); u[a] = Math.max(0, kw(tmp, 0.1)); } prof.push(t); ciagle.push(u);
    const z = new Float32Array(dl); for (let a = 0; a < dl; a++) { let s = 0; for (let b = od; b < do_; b++) if (v(a, b) > kreska) s++; z[a] = s / (do_ - od); } const m = kw(z, 0.9) || 1; znaki.push(z.map((q) => Math.min(1, q / m))); }
  const grube = prof.map((t) => t.map((_, i) => Math.max(t[i], t[i - 1] ?? -9, t[i + 1] ?? -9, t[i - 2] ?? -9, t[i + 2] ?? -9))); // na początku linia może się lekko wyginać
  const srodki = znaki.map((t) => t.map((_, i) => Math.max(t[i], t[i - 1] ?? 0, t[i + 1] ?? 0))); // znaki stoją na środku kratek, a między kratkami jest pusto
  const sr = prof.map((t) => t.reduce((a, b) => a + b, 0) / dl), od = (p, x) => { const t = prof[p], i = Math.round(x); return i < 0 || i >= dl ? null : Math.max(t[i], t[i - 1] ?? -9, t[i + 1] ?? -9) - sr[p]; };
  const mocne = prof.flatMap((t, p) => [...t].map((q) => q - sr[p])).sort((a, b) => b - a), SZCZYT = Math.max(1, mocne[Math.floor(mocne.length * 0.03)]); // tyle „ciemności” wystarczy, żeby uznać linię
  // x = f + k·s + c·(pasek − środek)
  const ocen = (s, f, c, p0 = 0, p1 = PAS) => { let t = 0, n = 0; for (let p = p0; p < p1; p++) for (let x = f + c * (p - (PAS - 1) / 2); x < dl; x += s) { const q = od(p, x); if (q !== null) { t += Math.max(-0.3 * SZCZYT, Math.min(q, SZCZYT)) / SZCZYT; n++; } } return n ? t / n : -9; };
  const zgrubnie = (s, f, c) => { let t = 0, n = 0, z = 0; for (let p = 0; p < PAS; p++) for (let x = f + c * (p - (PAS - 1) / 2); x < dl; x += s) { const i = Math.round(x); if (i < 0) continue; t += Math.max(-0.3 * SZCZYT, Math.min(grube[p][i] - sr[p], SZCZYT)); n++; z += (srodki[p][Math.round(x + s / 2)] ?? 0) - znaki[p][i]; } return n ? t / n / SZCZYT + 0.8 * (z / n) - 0.45 / Math.sqrt(n / PAS) : -9; };
  const kand = []; const smin = ile ? (dl / ile) * 0.94 : Math.max(6, dl / 110), smax = ile ? (dl / ile) * 1.06 : dl / 3.5;
  for (let s = smin; s <= smax; s += (2 * s) / dl) { let b = { o: -99 }; for (let f = 0; f < s; f += Math.max(2, s / 24)) for (const c of [-1.5, 0, 1.5]) { const o = zgrubnie(s, f, c); if (o > b.o) b = { o, s, f, c }; } kand.push(b); }
  const naj = Math.max(...kand.map((k) => k.o)), dobre = kand.filter((k) => k.o > 0.85 * naj); let g = dobre[0]; for (const k of dobre) if (k.s < g.s * 1.08 && k.o > g.o) g = k; // najgęstsza siatka, która wciąż trafia w linie
  const popraw = () => { for (let r = 0; r < 3; r++) { const b0 = g; for (let ds = -3; ds <= 3; ds++) for (let df = -2; df <= 2; df += 0.5) for (let dc = -1; dc <= 1; dc += 0.5) { const s = b0.s + (ds * b0.s) / dl / 3, q = ocen(s, b0.f + df, b0.c + dc); if (q > g.o) g = { o: q, s, f: b0.f + df, c: b0.c + dc }; } } };
  g.o = ocen(g.s, g.f, g.c); popraw();
  // co piąta albo co dziesiąta linia bywa pogrubiona – sprawdzamy, czy między znalezionymi liniami nie ma jeszcze cieńszych
  if (!ile) for (let m = 10; m > 1; m--) {
    const s = g.s / m; if (s < smin) continue; let jest = 0, n = 0, zn = 0, od0 = g.f; while (od0 - s > 0) od0 -= s;
    for (let k = 0, x; (x = od0 + k * s) < dl; k++) { let y = 0; for (let p = 0; p < PAS; p++) { const i = Math.round(x + g.c * (p - (PAS - 1) / 2)), z = Math.max(1, Math.round(s * 0.12)), okolica = []; let tu = -9; for (let d = -Math.floor(s / 2); d <= s / 2; d++) { const v = ciagle[p][i + d]; if (v === undefined) continue; if (Math.abs(d) <= z + 1) tu = Math.max(tu, v); else if (Math.abs(d) <= z + 1 + Math.max(2, s * 0.15)) okolica.push(v); } if (okolica.length && tu - kw(okolica, 0.6) > Math.max(0.8, 0.035 * SZCZYT)) y++; zn += ((srodki[p][Math.round(i + s / 2)] ?? 0) - (znaki[p][i] ?? 0)) / PAS; } n++; if (y >= PAS * 0.6) jest++; }
    if (jest / n > 0.85 || (m === 5 && jest / n > 0.42 && zn / n > 0.3)) { let f = g.f; while (f - s >= 0) f -= s; g = { ...g, s, f }; break; }
  }
  g = { ...g, o: ocen(g.s, g.f, g.c) };
  popraw();
  // drobne wygięcie kartki: każda linia w każdym pasku może się lekko przesunąć, ale wygładzamy to z sąsiadami
  const n0 = Math.floor(-g.f / g.s - 0.5), linieN = []; for (let k = n0; g.f + k * g.s < dl + 0.5 * g.s; k++) if (g.f + k * g.s > -0.5 * g.s) linieN.push(k);
  const przes = Array.from({ length: PAS }, (_, p) => linieN.map((k) => { const x = g.f + k * g.s + g.c * (p - (PAS - 1) / 2); let b = 0, o = -99; for (let d = -Math.ceil(g.s * 0.22); d <= g.s * 0.22; d++) { const q = od(p, x + d); if (q !== null && q / SZCZYT - Math.abs(d) * 0.04 > o) { o = q / SZCZYT - Math.abs(d) * 0.04; b = d; } } return o > 0.35 ? b : null; }));
  const gladkie = przes.map((t, p) => t.map((_, i) => { const l = []; for (let q = p - 1; q <= p + 1; q++) for (let j = i - 2; j <= i + 2; j++) if (przes[q]?.[j] != null) l.push(przes[q][j]); return l.length ? kw(l, 0.5) : 0; }));
  const poz = (i, u) => { const p = Math.max(0, Math.min(PAS - 1.001, (u / wz) * PAS - 0.5)), a = Math.floor(p), t = p - a; return g.f + linieN[i] * g.s + g.c * (p - (PAS - 1) / 2) + gladkie[a][i] * (1 - t) + gladkie[Math.min(PAS - 1, a + 1)][i] * t; };
  return { n: linieN.length - 1, poz, s: g.s, ocena: g.o, brzeg: poz(0, wz / 2) };
}

/** Wzorce znaków spotykanych w schematach: [znak w aplikacji, funkcja „jak daleko od kreski” dla punktu 0–1]. */
const odc = (x1, y1, x2, y2) => (x, y) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - x1 - t * dx, y - y1 - t * dy); };
const suma = (...f) => (x, y) => Math.min(...f.map((g) => g(x, y))), kolo = (r) => (x, y) => Math.abs(Math.hypot(x - 0.5, y - 0.5) - r), kropka = (r) => (x, y) => Math.max(0, Math.hypot(x - 0.5, y - 0.5) - r);
const trojkat = (x, y) => Math.max(0, y - 0.68, (0.2 - y) * 0.9, Math.abs(x - 0.5) - 0.02 - (y - 0.2) * 0.55); // zamalowany grot
const ZNAKI = [
  ['Z', suma(trojkat, odc(0.5, 0.6, 0.3, 0.8), odc(0.5, 0.6, 0.7, 0.8), odc(0.3, 0.8, 0.7, 0.8))], ['t', suma((x, y) => Math.abs(Math.hypot(x - 0.5, y - 0.34) - 0.15), odc(0.45, 0.6, 0.7, 0.8), odc(0.55, 0.6, 0.3, 0.8))], ['3', suma(odc(0.24, 0.3, 0.5, 0.88), odc(0.76, 0.22, 0.5, 0.88))],
  ['s', suma(odc(0.36, 0.2, 0.8, 0.8), odc(0.54, 0.46, 0.24, 0.8))], ['/', suma(odc(0.64, 0.2, 0.2, 0.8), odc(0.46, 0.46, 0.76, 0.8))], ['Z', trojkat], ['Z', suma(trojkat, odc(0.5, 0.2, 0.5, 0.88))],
  ['t', suma((x, y) => Math.abs(Math.hypot(x - 0.5, (y - 0.4) * 0.95) - 0.2), odc(0.4, 0.58, 0.72, 0.85), odc(0.6, 0.58, 0.28, 0.85), odc(0.2, 0.85, 0.8, 0.85))], ['3', suma(odc(0.15, 0.2, 0.5, 0.9), odc(0.85, 0.2, 0.5, 0.9), (x, y) => Math.max(0, Math.hypot(x - 0.5, y - 0.3) - 0.12))],
  ['|', odc(0.5, 0.22, 0.5, 0.78)], ['-', odc(0.22, 0.5, 0.78, 0.5)], ['-', kropka(0.1)], ['o', kolo(0.27)], ['o', kolo(0.2)],
  ['/', odc(0.22, 0.8, 0.78, 0.2)], ['/', suma(odc(0.22, 0.8, 0.72, 0.2), odc(0.47, 0.5, 0.78, 0.8))], ['/', suma(odc(0.18, 0.8, 0.8, 0.2), odc(0.8, 0.2, 0.8, 0.8), odc(0.18, 0.8, 0.8, 0.8))],
  ['s', odc(0.22, 0.2, 0.78, 0.8)], ['s', suma(odc(0.78, 0.8, 0.28, 0.2), odc(0.53, 0.5, 0.22, 0.8))], ['s', suma(odc(0.2, 0.2, 0.82, 0.8), odc(0.2, 0.2, 0.2, 0.8), odc(0.2, 0.8, 0.82, 0.8))],
  ['A', suma(odc(0.2, 0.8, 0.5, 0.2), odc(0.8, 0.8, 0.5, 0.2), odc(0.5, 0.2, 0.5, 0.8))], ['A', suma(odc(0.2, 0.8, 0.5, 0.2), odc(0.8, 0.8, 0.5, 0.2))], ['A', suma(odc(0.2, 0.8, 0.5, 0.2), odc(0.8, 0.8, 0.5, 0.2), odc(0.2, 0.8, 0.8, 0.8))],
  ['A', suma(odc(0.2, 0.8, 0.5, 0.2), odc(0.8, 0.8, 0.5, 0.2), odc(0.5, 0.2, 0.5, 0.95))], ['Z', suma(odc(0.5, 0.25, 0.32, 0.62), odc(0.5, 0.25, 0.68, 0.62), odc(0.5, 0.25, 0.5, 0.85), odc(0.4, 0.5, 0.6, 0.5), odc(0.32, 0.62, 0.68, 0.62))],
  ['t', suma((x, y) => Math.abs(Math.hypot(x - 0.5, y - 0.38) - 0.17), odc(0.42, 0.53, 0.72, 0.8), odc(0.58, 0.53, 0.28, 0.8))], ['3', suma(odc(0.2, 0.2, 0.5, 0.85), odc(0.8, 0.2, 0.5, 0.85), odc(0.5, 0.15, 0.5, 0.45))],
  ['v', suma(odc(0.2, 0.2, 0.5, 0.8), odc(0.8, 0.2, 0.5, 0.8))], ['-', suma(odc(0.25, 0.25, 0.75, 0.75), odc(0.25, 0.75, 0.75, 0.25))], ['b', kropka(0.3)],
];
const norma = (t) => { let m = 0; for (const v of t) m += v / t.length; let s = 0; const o = Float32Array.from(t, (v) => v - m); for (const v of o) s += v * v; s = Math.sqrt(s) || 1; for (let i = 0; i < o.length; i++) o[i] /= s; return o; };
/** Wycina sam znak i powiększa go do całego kwadratu (z zachowaniem proporcji), żeby wielkość znaku nie przeszkadzała w porównaniu. */
function wytnij(t) {
  const m = kw(t, 0.985), z = m * 0.38; let a = N, b = -1, c = N, d = -1; for (let i = 0; i < t.length; i++) if (t[i] > z) { const x = i % N, y = Math.floor(i / N); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
  if (b < 0) return { n: norma(t), r: 1 }; const r = Math.max(b - a, d - c) + 1, cx = (a + b + 1) / 2, cy = (c + d + 1) / 2, s = Math.max(4, r) * 1.15, o = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = cx + ((i + 0.5) / N - 0.5) * s - 0.5, y = cy + ((j + 0.5) / N - 0.5) * s - 0.5, p = Math.floor(x), q = Math.floor(y), f = x - p, g = y - q, v = (e, h) => (e < 0 || h < 0 || e >= N || h >= N ? 0 : Math.max(0, t[h * N + e])); o[j * N + i] = Math.min(m, (v(p, q) * (1 - f) + v(p + 1, q) * f) * (1 - g) + (v(p, q + 1) * (1 - f) + v(p + 1, q + 1) * f) * g); }
  return { n: norma(o), r: r / N };
}
let wzorce = null; const dajWzorce = () => (wzorce ??= ZNAKI.map(([z, f]) => [z, wytnij(Float32Array.from({ length: N * N }, (_, i) => { const x = ((i % N) + 0.5) / N, y = (Math.floor(i / N) + 0.5) / N; return Math.max(0, 1 - Math.max(0, f(x * 0.8 + 0.1, y * 0.8 + 0.1) - 0.03) / 0.09); }))]));
/** Podobieństwo dwóch kratek (−1…1), z małym przesunięciem znaku w kratce. */
function podob(a, b, M = 2) { let naj = -1; for (let dy = -M; dy <= M; dy++) for (let dx = -M; dx <= M; dx++) { let s = 0; for (let y = Math.max(0, -dy); y < Math.min(N, N - dy); y++) for (let x = Math.max(0, -dx); x < Math.min(N, N - dx); x++) s += a[y * N + x] * b[(y + dy) * N + x + dx]; naj = Math.max(naj, s); } return naj; }

/**
 * Niepewne znaki sprawdzamy rachunkiem: każdy rząd musi zużyć tyle oczek, ile zostawił poprzedni.
 * Zmieniamy znaczenie grupy tylko wtedy, gdy kształt też na to pozwala i rachunek wyraźnie się poprawia.
 */
function uzgodnij(grupy, kratki) {
  const ile = kratki.map((r) => { const l = Array(grupy.length).fill(0); for (const g of r) l[g]++; return l; }), kary = (z) => { const s = (l, co) => l.reduce((a, n, i) => a + n * SYMBOLE[z[i]][co], 0); let k = 0; for (let y = 1; y < ile.length; y++) k += Math.min(4, Math.abs(s(ile[y - 1], 'tworzy') - s(ile[y], 'zuzywa'))); return k; };
  const z = grupy.map((g) => g.znak), kand = grupy.map((g) => (g.t && g.cel.length > 1 && g.traf < 0.93 ? g.t.filter(([q, o]) => SYMBOLE[q] && o > g.traf - 0.3) : []).slice(0, 7)), koszt = (i, q) => { const t = kand[i].find((r) => r[0] === q); return t ? 12 * Math.max(0, grupy[i].traf - t[1]) : 0; }, razem = () => kary(z) + z.reduce((a, q, i) => a + koszt(i, q), 0);
  const koniec = performance.now() + 1500; let naj = razem(); for (let r = 0; r < 4; r++) { let zmiana = null; const proby = []; kand.forEach((l, i) => l.forEach(([q]) => q !== z[i] && proby.push([[i, q]]))); const n = proby.length; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (proby[a][0][0] !== proby[b][0][0]) proby.push([proby[a][0], proby[b][0]]); // po jednej i po dwie naraz
    for (const l of proby) { if (performance.now() > koniec) break; const stare = l.map(([i]) => z[i]); for (const [i, q] of l) z[i] = q; const o = razem(); if (o < naj - 0.5) { naj = o; zmiana = l; } l.forEach(([i], k) => { z[i] = stare[k]; }); } if (!zmiana) break; for (const [i, q] of zmiana) z[i] = q; }
  grupy.forEach((g, i) => { if (z[i] !== g.znak) { g.znak = z[i]; g.traf = Math.min(g.traf, 0.6); } });
}

/**
 * img = wyprostowany wycinek z samą siatką schematu. w, h – liczba kratek (0 = policz sam).
 * Zwraca { w, h, grupy: [{ znak, ile, obraz, pewnosc }], kratki[rząd od dołu][kolumna] = numer grupy, pewnosc, srodkiX, srodkiY }.
 */
export function czytajSchemat(img, { w: chceW = 0, h: chceH = 0 } = {}) {
  const { D, w: W, h: H } = tusz(img), X = linie(D, W, H, true, chceW), Y = linie(D, W, H, false, chceH);
  // linie od pierwszej do ostatniej; niepełne kratki przy brzegu odpadają
  const zakres = (G, dl, wz) => { let a = 0, b = G.n; while (a < b && G.poz(a + 1, wz / 2) < 0.55 * G.s) a++; while (b > a && G.poz(b - 1, wz / 2) > dl - 0.55 * G.s) b--; return [a, b]; };
  const [xa, xb] = zakres(X, W, H), [ya, yb] = zakres(Y, H, W), w = xb - xa, h = yb - ya, cele = [], blade = 0.3 * kw(D.filter((_, i) => i % 7 === 0), 0.985); // blade linie kratek to nie tusz
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { // r = 0 to górny rząd na zdjęciu
    const cy = (Y.poz(ya + r, 0) + Y.poz(ya + r + 1, 0)) / 2 + (Y.poz(ya + r, W * ((c + 0.5) / w)) - Y.poz(ya + r, 0)), x0 = X.poz(xa + c, cy), x1 = X.poz(xa + c + 1, cy), cx = (x0 + x1) / 2, y0 = Y.poz(ya + r, cx), y1 = Y.poz(ya + r + 1, cx), t = new Float32Array(N * N), kol = [[], [], []];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = x0 + (0.14 + (0.72 * (i + 0.5)) / N) * (x1 - x0) - 0.5, y = y0 + (0.14 + (0.72 * (j + 0.5)) / N) * (y1 - y0) - 0.5, a = Math.max(0, Math.min(W - 2, Math.floor(x))), b = Math.max(0, Math.min(H - 2, Math.floor(y))), p = Math.max(0, Math.min(1, x - a)), q = Math.max(0, Math.min(1, y - b)), z = (S) => (S[b * W + a] * (1 - p) + S[b * W + a + 1] * p) * (1 - q) + (S[(b + 1) * W + a] * (1 - p) + S[(b + 1) * W + a + 1] * p) * q; t[j * N + i] = Math.max(0, z(D) - blade); const o = (b * W + a) * 4; for (let q = 0; q < 3; q++) kol[q].push(img.data[o + q]); }
    cele.push({ r, c, t, tusz: kw(t, 0.97), tlo: kol.map((l) => kw(l, 0.65)), cx, cy: (y0 + y1) / 2 });
  }
  if (!cele.length) return null;
  // zamalowana kratka: jej tło ma inny kolor niż papier w pobliżu
  const kartka = [0, 1, 2].map((q) => kw(cele.map((c) => c.tlo[q]), 0.7)), obok = (c) => { const l = cele.filter((e) => Math.abs(e.r - c.r) < 5 && Math.abs(e.c - c.c) < 5); return [0, 1, 2].map((q) => kw(l.map((e) => e.tlo[q]), 0.75)); };
  for (const c of cele) { const p = obok(c); c.zamal = Math.min(Math.hypot(...p.map((v, q) => v - c.tlo[q])), Math.hypot(...kartka.map((v, q) => v - c.tlo[q]))); }
  // pusta kratka: prawie bez tuszu w porównaniu z typową kratką ze znakiem
  const moc = kw(cele.map((c) => c.tusz), 0.9), pusta = (c) => c.tusz < 0.3 * moc, szara = (c) => c.zamal > 38 && c.tusz < 0.5 * moc;
  const gr = [], dodaj = (c) => { const n = norma(c.t); c.n = n; let b = null, o = 0.78; for (const g of gr) { if (!g.n) continue; const p = podob(n, g.n); if (p > o) { o = p; b = g; } } if (!b) { b = { cel: [], s: new Float32Array(N * N) }; gr.push(b); } b.cel.push(c); for (let i = 0; i < n.length; i++) b.s[i] += n[i]; b.n = norma(b.s); };
  const znaczone = cele.filter((c) => !pusta(c) && !szara(c)).sort((a, b) => b.tusz - a.tusz); for (const c of znaczone) dodaj(c);
  for (let k = 0; k < 3; k++) { // poprawki: każda kratka do najbliższej grupy, bardzo podobne grupy łączymy
    for (let i = 0; i < gr.length; i++) for (let j = gr.length - 1; j > i; j--) if (gr[i].n && podob(gr[i].n, gr[j].n) > 0.86) { gr[i].cel.push(...gr[j].cel); const s = new Float32Array(N * N); for (const c of gr[i].cel) for (let q = 0; q < s.length; q++) s[q] += c.n[q]; gr[i].n = norma(s); gr.splice(j, 1); }
    for (const g of gr) g.cel = []; for (const c of znaczone) { let b = gr[0], o = -2; for (const g of gr) { const p = podob(c.n, g.n); if (p > o) { o = p; b = g; } } c.pew = o; b.cel.push(c); }
    for (let i = gr.length - 1; i >= 0; i--) { const g = gr[i]; if (!g.cel.length) { gr.splice(i, 1); continue; } const s = new Float32Array(N * N); for (const c of g.cel) for (let q = 0; q < s.length; q++) s[q] += c.n[q]; g.n = norma(s); }
  }
  // kratki przy wygiętym brzegu mają znak przesunięty na bok – sprawdzamy je jeszcze raz, pozwalając na większe przesunięcie
  const duze = gr.filter((g) => g.cel.length > Math.max(3, znaczone.length / 60)); if (duze.length > 1) { for (const g of gr) for (const c of [...g.cel]) if (c.pew < 0.72 || !duze.includes(g)) { let b = null, o = 0.62; for (const d of duze) { const p = podob(c.n, d.n, 5); if (p > o) { o = p; b = d; } } if (b && b !== g) { g.cel.splice(g.cel.indexOf(c), 1); b.cel.push(c); c.pew = Math.min(0.6, o); } } for (let i = gr.length - 1; i >= 0; i--) if (!gr[i].cel.length) gr.splice(i, 1); }
  const grupy = gr.map((g) => { const sr = new Float32Array(N * N); for (const c of g.cel) for (let i = 0; i < sr.length; i++) sr[i] += c.t[i]; const ja = wytnij(sr); const t = dajWzorce().map(([z, q]) => [z, podob(ja.n, q.n, 1) - (z === 'Z' || z === 't' || z === 'v' ? 0.06 : 0) - 0.25 * Math.max(0, Math.abs(Math.log(ja.r / q.r)) - 0.35)]).sort((a, b) => b[1] - a[1]); return { cel: g.cel, n: g.n, znak: t[0][0], traf: t[0][1], t: t.filter((q, i) => t.findIndex((r) => r[0] === q[0]) === i) }; });
  // kreski narysowane raz mocniej, raz słabiej tworzą kilka grup – łączymy te, które na pewno są tym samym znakiem
  for (let i = 0; i < grupy.length; i++) for (let j = grupy.length - 1; j > i; j--) if (grupy[i].znak === grupy[j].znak && grupy[i].traf > 0.6 && grupy[j].traf > 0.6 && podob(grupy[i].n, grupy[j].n) > 0.72) { grupy[i].cel.push(...grupy[j].cel); grupy.splice(j, 1); }
  const puste = cele.filter((c) => pusta(c) && !szara(c)), szare = cele.filter(szara), maPrawe = grupy.some((g) => g.znak === '|');
  if (puste.length) grupy.push({ cel: puste, znak: '|', traf: maPrawe ? 0.4 : 0.8, pusta: true }); if (szare.length) grupy.push({ cel: szare, znak: '.', traf: 0.7, szara: true });
  grupy.sort((a, b) => b.cel.length - a.cel.length);
  const kratki = Array.from({ length: h }, () => Array(w).fill(0)), pewnosc = Array.from({ length: h }, () => Array(w).fill(0.8)); grupy.forEach((g, i) => { for (const c of g.cel) { kratki[h - 1 - c.r][c.c] = i; pewnosc[h - 1 - c.r][c.c] = Math.max(0.2, Math.min(0.95, (c.pew ?? 0.8) * (g.traf > 0.55 ? 1 : 0.6))); } });
  uzgodnij(grupy, kratki);
  const sr = (l, f) => l.reduce((a, c) => a + f(c), 0) / l.length;
  return { w, h, kratki, pewnosc, srodkiX: Array.from({ length: w }, (_, x) => sr(cele.filter((c) => c.c === x), (c) => c.cx)), srodkiY: Array.from({ length: h }, (_, y) => cele.filter((c) => c.r === h - 1 - y).map((c) => c.cy)), linie: [X.ocena, Y.ocena],
    grupy: grupy.map((g) => { const c = [...g.cel].sort((a, b) => (b.pew ?? 0) - (a.pew ?? 0))[0]; return { znak: g.znak, ile: g.cel.length, pewnosc: g.traf, pusta: !!g.pusta, szara: !!g.szara, przyklad: [c.cx, c.cy, (X.s + Y.s) / 2] }; }) };
}
