// Analiza zdjęcia dzianiny (tryb B): dziurki, siatka oczek, faktura kratek.
import { rgbLab } from './kolor.js';

export function rozmyj(src, w, h, s) { // rozmycie Gaussa w dwóch przejściach
  if (s < 0.3) return Float32Array.from(src);
  const r = Math.ceil(s * 2.5), k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * s * s))), suma = k.reduce((a, b) => a + b);
  const t = new Float32Array(w * h), o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let i = -r; i <= r; i++) v += k[i + r] * src[y * w + Math.max(0, Math.min(w - 1, x + i))]; t[y * w + x] = v / suma; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let i = -r; i <= r; i++) v += k[i + r] * t[Math.max(0, Math.min(h - 1, y + i)) * w + x]; o[y * w + x] = v / suma; }
  return o;
}
const mediana = (t) => { const s = [...t].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; };
const kwantyl = (t, q) => { const s = Float32Array.from(t).sort(); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };

/** Cień albo lampa z jednej strony: zwraca funkcję (x, y) → ile razy rozjaśnić to miejsce. Gdy światło jest równe, nic nie zmienia. */
function wyrownajSwiatlo({ data, width: w, height: h }) {
  const nx = 8, ny = Math.max(4, Math.round((8 * h) / w)), t = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const l = []; for (let y = Math.floor((j * h) / ny); y < Math.floor(((j + 1) * h) / ny); y += 3) for (let x = Math.floor((i * w) / nx); x < Math.floor(((i + 1) * w) / nx); x += 3) { const q = (y * w + x) * 4; l.push(0.3 * data[q] + 0.59 * data[q + 1] + 0.11 * data[q + 2]); } t[j * nx + i] = Math.max(8, mediana(l)); }
  // gładka płaszczyzna w skali logarytmicznej: odróżnia cień od plam, palców i tła
  const lg = t.map(Math.log); let sx = 0, sy = 0, xx = 0, yy = 0, m = 0; lg.forEach((v) => { m += v / lg.length; }); lg.forEach((v, k) => { const x = (k % nx) - (nx - 1) / 2, y = Math.floor(k / nx) - (ny - 1) / 2; sx += x * v; sy += y * v; xx += x * x; yy += y * y; });
  const a = sx / xx, b = sy / yy; let r0 = 0, r1 = 0; lg.forEach((v, k) => { const x = (k % nx) - (nx - 1) / 2, y = Math.floor(k / nx) - (ny - 1) / 2; r0 += (v - m) ** 2; r1 += (v - m - a * x - b * y) ** 2; });
  if (Math.abs(a) * nx + Math.abs(b) * ny < 0.35 || r1 > 0.35 * r0) return () => 1;
  return (x, y) => Math.exp(-a * ((x / w) * nx - nx / 2) - b * ((y / h) * ny - ny / 2));
}

/** Rozdziela obraz na jasność i „obcość”, czyli jak bardzo piksel nie pasuje do koloru włóczki. */
export function warstwy(img, dziurki = 'auto') {
  const { data, width: w, height: h } = img, n = w * h, L = new Float32Array(n), A = new Float32Array(n), B = new Float32Array(n);
  const sw = wyrownajSwiatlo(img);
  for (let i = 0; i < n; i++) { const f = sw(i % w, (i / w) | 0), l = rgbLab(Math.min(255, data[i * 4] * f), Math.min(255, data[i * 4 + 1] * f), Math.min(255, data[i * 4 + 2] * f)); L[i] = l[0]; A[i] = l[1]; B[i] = l[2]; }
  // główny odcień włóczki = najwyższy słupek histogramu odcieni
  const hist = new Float32Array(36); let barwne = 0;
  for (let i = 0; i < n; i++) { const c = Math.hypot(A[i], B[i]); if (c > 9) { barwne++; hist[Math.floor(((Math.atan2(B[i], A[i]) + Math.PI) / (2 * Math.PI)) * 35.999)] += c; } }
  const gl = hist.map((v, i) => v + hist[(i + 1) % 36] + hist[(i + 35) % 36]), k = gl.indexOf(Math.max(...gl)), suma = hist.reduce((a, b) => a + b, 0);
  const kolorowa = barwne > 0.5 * n && gl[k] > 0.45 * suma;
  const obcosc = new Float32Array(n);
  if (kolorowa) {
    const kat = ((k + 0.5) / 36) * 2 * Math.PI - Math.PI, ux = Math.cos(kat), uy = Math.sin(kat);
    // typowe nasycenie włóczki przy danej jasności
    const kosze = Array.from({ length: 21 }, () => []); for (let i = 0; i < n; i += 3) kosze[Math.min(20, Math.floor(L[i] / 5))].push(A[i] * ux + B[i] * uy);
    const typ = kosze.map((t) => (t.length > n / 3000 ? kwantyl(t, 0.6) : null));
    const cal = kwantyl(Float32Array.from({ length: Math.ceil(n / 3) }, (_, j) => A[j * 3] * ux + B[j * 3] * uy), 0.6);
    for (let i = 0; i < 21; i++) if (typ[i] === null) typ[i] = cal * Math.min(1, (i * 5 + 5) / 45);
    for (let i = 0; i < 21; i++) typ[i] = Math.max(typ[i], cal * Math.min(1, (i * 5 + 5) / 60)); // jasne dziurki same wypełniają swój koszyk – nie dajmy się oszukać
    for (let i = 0; i < n; i++) { const p = A[i] * ux + B[i] * uy, q = -A[i] * uy + B[i] * ux, t = typ[Math.min(20, Math.floor(L[i] / 5))]; obcosc[i] = Math.max(0, Math.min(1.5, (t - p) / (t + 6) + 0.35 * Math.abs(q) / (t + 6))); }
    // bardzo ciemne dziurki nie mają koloru, więc dokładamy samą ciemność
    const T = 0.5 * mediana(Float32Array.from({ length: Math.ceil(n / 7) }, (_, j) => L[j * 7])), g = rozmyj(L, w, h, Math.min(w, h) / 200);
    for (let i = 0; i < n; i++) obcosc[i] = Math.min(1.5, obcosc[i] + 1.1 * Math.max(0, (T - g[i]) / T));
  } else {
    const tlo = rozmyj(L, w, h, Math.min(w, h) / 14), roz = Math.max(4, kwantyl(L, 0.9) - kwantyl(L, 0.1));
    let znak = dziurki === 'jasne' ? 1 : -1;
    if (dziurki === 'auto') { let sk = 0; const g = rozmyj(L, w, h, 1.5); for (let i = 0; i < n; i += 5) sk += ((g[i] - tlo[i]) / roz) ** 3; znak = sk > 0 ? 1 : -1; }
    for (let i = 0; i < n; i++) obcosc[i] = Math.max(0, znak * (L[i] - tlo[i]) / roz);
  }
  return { L, obcosc, w, h, kolorowa };
}

/** Przy szarej i kremowej włóczce szparki między oczkami są prawie tak ciemne jak dziurki, ale mniejsze. Gdy widać dwie wyraźne grupy, zostają większe plamy. */
function bezSzparek(dz) {
  if (dz.length < 20) return dz; const v = dz.map((d) => Math.log(d.pole * d.sila)), s = [...v].sort((a, b) => a - b), n = s.length, sum = [0]; for (const q of s) sum.push(sum.at(-1) + q);
  let naj = 0, prog = -Infinity, roz = 0; for (let i = Math.ceil(n * 0.1); i <= n - Math.max(8, n * 0.06); i++) { const a = sum[i] / i, b = (sum[n] - sum[i]) / (n - i), k = i * (n - i) * (b - a) ** 2; if (k > naj) { naj = k; prog = (s[i - 1] + s[i]) / 2; roz = b - a; } }
  const m = sum[n] / n, war = s.reduce((a, q) => a + (q - m) ** 2, 0), udzial = naj / n / (war || 1);
  return udzial > 0.58 && roz > 2.3 ? dz.filter((_, i) => v[i] > prog) : dz;
}

/** Szuka dziurek: plam „obcego” koloru o rozsądnej wielkości. oczko = przybliżona szerokość oczka w px. */
export function znajdzDziurki(war, { oczko, czulosc = 0.5 }) {
  const { w, h } = war, g = rozmyj(war.obcosc, w, h, oczko * 0.13);
  // próg między „włóczką” a wyraźnymi dziurkami
  const wys = kwantyl(g, 0.985), nis = kwantyl(g, 0.5), p0 = nis + (wys - nis) * (0.72 - 0.5 * czulosc), prog = war.kolorowa ? Math.max(0.12, Math.min(p0, 0.42 - 0.34 * czulosc)) : p0; // tło lub palec na zdjęciu nie może podnieść progu
  if (wys - nis < 0.08) return { dziurki: [], prog, g };
  const et = new Int32Array(w * h), wyn = [], P = oczko * oczko;
  for (let s = 0; s < w * h; s++) {
    if (et[s] || g[s] < prog) continue;
    const st = [s]; et[s] = 1; let n = 0, X = 0, Y = 0, x0 = w, x1 = 0, y0 = h, y1 = 0, m = 0, W = 0;
    while (st.length) { const i = st.pop(), x = i % w, y = (i / w) | 0, v = g[i] - prog + 1e-3; n++; W += v; X += x * v; Y += y * v; m = Math.max(m, g[i]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (const j of [x && i - 1, x + 1 < w && i + 1, i - w, i + w]) if (j !== false && j >= 0 && j < w * h && !et[j] && g[j] >= prog) { et[j] = 1; st.push(j); } }
    wyn.push({ x: X / W, y: Y / W, pole: n, sila: m, x0, x1, y0, y1 });
  }
  const siodlo = (p, q) => { let m = Infinity; for (let i = 1; i < 12; i++) m = Math.min(m, g[Math.round(p.y + ((q.y - p.y) * i) / 12) * w + Math.round(p.x + ((q.x - p.x) * i) / 12)]); return m; };
  // duża plama to często dwie dziurki przedzielone cienką nitką: dzielimy ją na szczyty
  const pewna = wyn.filter((d) => d.x1 - d.x0 < oczko * 1.9), typ = pewna.length > 4 ? mediana(pewna.map((d) => d.pole)) : 0.4 * P;
  const dobre = wyn.flatMap((d) => {
    if (d.pole <= 0.05 * P) return []; const sz = d.x1 - d.x0, wy = d.y1 - d.y0; if (sz < oczko * 1.9 && wy < oczko * 2.6) return [d]; if (d.pole > 0.45 * w * h * 0.1 || sz > oczko * 9 || wy > oczko * 9) return [];
    const szcz = []; for (let y = Math.max(1, d.y0); y <= Math.min(h - 2, d.y1); y++) for (let x = Math.max(1, d.x0); x <= Math.min(w - 2, d.x1); x++) { const i = y * w + x, v = g[i]; if (v >= prog && v > g[i - 1] && v >= g[i + 1] && v > g[i - w] && v >= g[i + w] && v > g[i - w - 1] && v > g[i - w + 1] && v >= g[i + w - 1] && v >= g[i + w + 1]) szcz.push({ x, y, v }); }
    szcz.sort((a, b) => b.v - a.v); const wyb = []; for (const s of szcz) if (s.v > 0.5 * szcz[0].v && wyb.every((q) => Math.hypot(q.x - s.x, q.y - s.y) > oczko * 0.95 && siodlo(q, s) < 0.82 * s.v)) wyb.push(s);
    if (wyb.length < 2 && sz < oczko * 3.2 && wy < oczko * 3.2) return [d]; if (wyb.length < 2) return [];
    return wyb.slice(0, Math.max(2, Math.ceil(d.pole / typ))).map((s) => ({ x: s.x, y: s.y, pole: d.pole / wyb.length, sila: s.v, x0: s.x, x1: s.x, y0: s.y, y1: s.y }));
  });
  return { dziurki: war.kolorowa ? dobre : bezSzparek(dobre), prog, g };
}

/**
 * Glosowanie małych okienek na odstęp oczek. Dzianina faluje, więc jeden okres dla całego zdjęcia zwykle nie istnieje;
 * dlatego każde okienko szuka powtórzenia osobno i dopuszcza lekki skos.
 */
export function glosyOkresu(war, os, maks = 50) {
  const { L, w, h } = war, a = rozmyj(L, w, h, 1), b = rozmyj(L, w, h, 8), d = a.map((v, i) => v - b[i]), okno = Math.min(70, Math.floor(Math.min(w, h) / 2)), glosy = new Float32Array(maks + 2), krok = Math.max(okno >> 1, Math.round(Math.sqrt((w * h) / 90)));
  for (let y0 = 0; y0 + okno <= h; y0 += krok) for (let x0 = 0; x0 + okno <= w; x0 += krok) {
    let e = 0; for (let y = y0; y < y0 + okno; y += 2) for (let x = x0; x < x0 + okno; x++) e += d[y * w + x] ** 2; e /= okno * Math.ceil(okno / 2);
    const c = []; let dol = 1;
    for (let k = 0; k <= maks; k++) {
      let naj = -1; const sk = Math.round(k * 0.35);
      for (let q = -sk; q <= sk; q += 2) {
        let s = 0, m = 0; const dx = os === 'x' ? k : q, dy = os === 'x' ? q : k;
        for (let y = Math.max(y0, -dy); y < Math.min(y0 + okno, h - dy); y += 2) for (let x = Math.max(x0, -dx), X = Math.min(x0 + okno, w - dx); x < X; x++) { s += d[y * w + x] * d[(y + dy) * w + x + dx]; m++; }
        naj = Math.max(naj, m ? s / m / (e || 1) : -1);
      }
      c.push(naj); const j = k - 1; if (j < 1) continue;
      dol = Math.min(dol, c[j]); if (j > 5 && c[j] > c[j - 1] && c[j] >= c[k] && c[j] - dol > 0.12) { glosy[j] += c[j] - dol; break; } // pierwszy wyraźny szczyt = odstęp
    }
  }
  return glosy;
}
/** Najmocniejszy odstęp w pobliżu spodziewanej wartości (albo w całym zakresie, gdy jej nie znamy). */
export function najlepszyOkres(glosy, od, do_) {
  const g = (i) => (glosy[i - 1] ?? 0) * 0.6 + (glosy[i] ?? 0) + (glosy[i + 1] ?? 0) * 0.6;
  let k = 0, v = 0; for (let i = Math.ceil(od); i <= Math.floor(do_); i++) if (g(i) > v) { v = g(i); k = i; }
  if (!k) return 0; let s = 0, m = 0; for (let i = k - 1; i <= k + 1; i++) { s += glosy[i] ?? 0; m += i * (glosy[i] ?? 0); } return s ? m / s : k;
}
/** Typowa odległość w pionie między kolejnymi dziurkami tego samego ciągu = jeden rząd schematu ażurowego. */
export function odstepDziurek(dziurki, w) {
  const dy = [];
  for (const d of dziurki) { let naj = Infinity; for (const e of dziurki) { const v = d.y - e.y, u = Math.abs(d.x - e.x); if (v > w / 45 && u < 0.75 * v) naj = Math.min(naj, v); } if (naj < w / 5) dy.push(naj); }
  if (dy.length < 3) return 0;
  // najliczniej powtarzająca się odległość (z tolerancją 12%), a nie średnia – omyłkowe pary nie psują wyniku
  let naj = 0, wart = 0; for (const v of dy) { const n = dy.reduce((a, q) => a + Math.max(0, 1 - Math.abs(q - v) / (0.12 * v)), 0); if (n > naj) { naj = n; wart = v; } }
  const bl = dy.filter((q) => Math.abs(q - wart) < 0.12 * wart); return bl.reduce((a, q) => a + q, 0) / bl.length;
}

/** Łączy dziurki w ciągi: następna dziurka w ciągu leży jeden rząd schematu wyżej. */
function ciagi(dz, P) {
  const nast = dz.map((d) => { let n = -1, k = Infinity; dz.forEach((e, j) => { const v = (d.y - e.y) / P, u = Math.abs(d.x - e.x) / P; if (v > 0.55 && v < 1.45 && u < 1) { const o = Math.abs(v - 1) + 0.6 * u; if (o < k) { k = o; n = j; } } }); return n; });
  const gr = dz.map(() => -1), wz = dz.map(() => 0); let ile = 0;
  for (let i = 0; i < dz.length; i++) if (gr[i] < 0) { const st = [i]; gr[i] = ile; while (st.length) { const a = st.pop(); for (let b = 0; b < dz.length; b++) if (gr[b] < 0 && (nast[a] === b || nast[b] === a)) { gr[b] = ile; wz[b] = wz[a] + (nast[a] === b ? 1 : -1); st.push(b); } } ile++; }
  return { gr, wz, ile };
}

/**
 * Przypisuje dziurkom numery rzędów (0 = najniższy). Rzędy na zdjęciu są wygięte, więc szukamy odstępu P i wygięcia:
 * y = y0 − P·r + a·u + b·u² (u od −1 do 1), a cały ciąg dziurek dostaje jedno wspólne przesunięcie.
 */
export function dopasujRzedy(dz, P0, w, os = null, maksA = 0.45) {
  if (!(P0 > 0)) P0 = w / 16; let naj = { ocena: -Infinity }; const c = ciagi(dz, P0), x0 = os ?? w / 2, U = (x) => (2 * (x - x0)) / w, A = os === null ? maksA : 0; // przy symetrii rzędy nie mogą być pochylone
  for (let P = P0 * 0.88; P <= P0 * 1.13; P += P0 * 0.0125) for (let a = -A; a <= A + 0.01; a += 0.15) for (let b = -1.5; b <= 1.51; b += 0.15) {
    const zc = new Float64Array(c.ile), zs = new Float64Array(c.ile);
    // cały ciąg głosuje wspólną fazą, dzięki czemu pojedyncze krzywe dziurki nie psują wyniku
    dz.forEach((d, i) => { const u = U(d.x), f = 2 * Math.PI * ((d.y - P * (a * u + b * u * u)) / P + c.wz[i]); zc[c.gr[i]] += Math.cos(f); zs[c.gr[i]] += Math.sin(f); });
    let C = 0, S = 0; for (let i = 0; i < c.ile; i++) { C += zc[i]; S += zs[i]; }
    const o = Math.hypot(C, S) / dz.length - 0.06 * Math.abs(b) - 0.12 * Math.abs(a) - 1.5 * Math.abs(P / P0 - 1);
    if (o > naj.ocena) naj = { ocena: o, P, a: a * P, b: b * P, y0: (Math.atan2(S, C) / (2 * Math.PI)) * P };
  }
  const { P, a, b, y0 } = naj, linia = (x) => { const u = U(x); return y0 + a * u + b * u * u; };
  const s = new Float64Array(c.ile), n = new Float64Array(c.ile); dz.forEach((d, i) => { s[c.gr[i]] += (linia(d.x) - d.y) / P - c.wz[i]; n[c.gr[i]]++; });
  const rz = dz.map((d, i) => Math.round(s[c.gr[i]] / n[c.gr[i]]) + c.wz[i]);
  return { ...naj, linia, rz };
}

/** Pochylenie rzędów na zdjęciu (tangens kąta) policzone z dziurek; 0, gdy nie da się go wiarygodnie ustalić. */
export function pochylenieRzedow(dz, P, w) {
  if (dz.length < 12 || !(P > 0)) return 0; const { rz, ocena } = dopasujRzedy(dz, P, w, null, 0.6); if (ocena < 0.45) return 0;
  // najmniejsze kwadraty: y = c0 + c1·r + c2·u + c3·u²
  const M = Array.from({ length: 4 }, () => new Float64Array(5)); dz.forEach((d, i) => { const u = (2 * d.x) / w - 1, v = [1, rz[i], u, u * u]; for (let a = 0; a < 4; a++) { for (let b = 0; b < 4; b++) M[a][b] += v[a] * v[b]; M[a][4] += v[a] * d.y; } });
  for (let a = 0; a < 4; a++) { M[a][a] += 1e-6; for (let b = 0; b < 4; b++) if (b !== a) { const f = M[b][a] / M[a][a]; for (let c = a; c < 5; c++) M[b][c] -= f * M[a][c]; } } return ((M[2][4] / M[2][2]) * 2) / w;
}

/** Oś symetrii w poziomie: miejsce, wokół którego lewe i prawe dziurki najlepiej się pokrywają. */
export function osSymetrii(dz, w, tol) {
  let naj = { ocena: 0, x: w / 2 };
  for (let x = w * 0.25; x <= w * 0.75; x += 1) {
    let s = 0, n = 0;
    for (const d of dz) { const m = 2 * x - d.x; if (m < 0 || m > w) continue; n++; let k = 0; for (const e of dz) { const q = Math.hypot(e.x - m, (e.y - d.y) * 0.8); if (q < tol) k = Math.max(k, 1 - q / tol); } s += k; }
    const o = n > dz.length * 0.5 ? s / n - 0.1 * Math.abs(x / w - 0.5) : 0; if (o > naj.ocena) naj = { ocena: o, x };
  }
  return naj;
}
