// Kolory: przeliczenia, podział obrazu na kilka barw i zamiana zdjęcia na schemat kolorowy (tryb A).
// Obraz to zawsze { data, width, height } jak ImageData, więc kod działa w przeglądarce i w testach.

const lin = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
/** sRGB (0–255) → Lab: odległości w tej przestrzeni przypominają różnice widziane okiem. */
export function rgbLab(r, g, b) {
  const R = lin[r | 0], G = lin[g | 0], B = lin[b | 0];
  const x = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), y = f(0.2126 * R + 0.7152 * G + 0.0722 * B), z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const rgbHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const hexLab = (h) => rgbLab(...hexRgb(h));
const odl2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

const NAZWY = [['biały', '#ffffff'], ['kremowy', '#f5ecd7'], ['jasnoszary', '#cfcfcf'], ['szary', '#8c8c8c'], ['ciemnoszary', '#4a4a4a'], ['czarny', '#101010'], ['czerwony', '#d22b2b'], ['bordowy', '#7a1f2e'], ['różowy', '#f29ab5'], ['malinowy', '#c2255c'], ['pomarańczowy', '#ee7a1c'], ['brzoskwiniowy', '#f7bd94'], ['żółty', '#f5d327'], ['musztardowy', '#c9982a'], ['beżowy', '#d8bf98'], ['brązowy', '#80522d'], ['ciemnobrązowy', '#452a1a'], ['jasnozielony', '#8fd08a'], ['zielony', '#38923f'], ['ciemnozielony', '#1f4d2e'], ['oliwkowy', '#7a7a34'], ['miętowy', '#a5e0cc'], ['turkusowy', '#1fa6a6'], ['błękitny', '#8fc7ec'], ['niebieski', '#2b6fc4'], ['granatowy', '#1c2b52'], ['liliowy', '#c8a6dc'], ['fioletowy', '#7b3fa0']].map(([n, h]) => [n, hexLab(h)]);
export function nazwaKoloru(hex) { const l = hexLab(hex); return NAZWY.reduce((a, b) => (odl2(l, b[1]) < odl2(l, a[1]) ? b : a))[0]; }

/** Zmniejsza obraz do sw × sh, uśredniając piksele (także przezroczyste – kładzie je na bieli). */
export function zmniejsz(img, sw, sh) {
  const { data, width: W, height: H } = img, wynik = new Float32Array(sw * sh * 3);
  for (let y = 0; y < sh; y++) {
    const y0 = Math.floor((y * H) / sh), y1 = Math.max(y0 + 1, Math.floor(((y + 1) * H) / sh));
    for (let x = 0; x < sw; x++) {
      const x0 = Math.floor((x * W) / sw), x1 = Math.max(x0 + 1, Math.floor(((x + 1) * W) / sw));
      let r = 0, g = 0, b = 0, n = 0;
      for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
        const p = (j * W + i) * 4, a = data[p + 3] / 255;
        r += data[p] * a + 255 * (1 - a); g += data[p + 1] * a + 255 * (1 - a); b += data[p + 2] * a + 255 * (1 - a); n++;
      }
      const q = (y * sw + x) * 3; wynik[q] = r / n; wynik[q + 1] = g / n; wynik[q + 2] = b / n;
    }
  }
  return wynik;
}

/** Grupowanie barw (k-średnich) z powtarzalnym startem. punkty: tablica [L,a,b]. Zwraca środki. */
export function grupuj(punkty, k, obroty = 14) {
  // start: najliczniejsza barwa, potem barwy jednocześnie częste i dalekie od już wybranych
  const kosze = new Map();
  for (const p of punkty) { const key = `${Math.round(p[0] / 8)},${Math.round(p[1] / 8)},${Math.round(p[2] / 8)}`; const o = kosze.get(key) ?? { n: 0, s: [0, 0, 0] }; o.n++; for (let i = 0; i < 3; i++) o.s[i] += p[i]; kosze.set(key, o); }
  const kand = [...kosze.values()].map((o) => ({ n: o.n, p: o.s.map((v) => v / o.n) })).sort((a, b) => b.n - a.n);
  const srodki = [kand[0].p];
  while (srodki.length < Math.min(k, kand.length)) {
    let naj = null, wart = 0;
    for (const c of kand) { const d = Math.min(...srodki.map((s) => odl2(s, c.p))), v = Math.sqrt(c.n) * d; if (v > wart) { wart = v; naj = c.p; } }
    if (!naj) break; srodki.push(naj);
  }
  for (let o = 0; o < obroty; o++) {
    const sumy = srodki.map(() => [0, 0, 0, 0]);
    for (const p of punkty) { const i = najblizszy(srodki, p), s = sumy[i]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; }
    let ruch = 0; sumy.forEach((s, i) => { if (s[3]) { const n = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; ruch += odl2(n, srodki[i]); srodki[i] = n; } });
    if (ruch < 0.01) break;
  }
  return srodki;
}
export function najblizszy(srodki, p) { let n = 0, d = Infinity; for (let i = 0; i < srodki.length; i++) { const e = odl2(srodki[i], p); if (e < d) { d = e; n = i; } } return n; }

/** Ile rzędów wyjdzie dla podanej szerokości: oczka są szersze niż wyższe, więc rzędów musi być więcej. */
export function ileRzedow(szer, imgW, imgH, probka) { return Math.max(1, Math.min(400, Math.round((szer * imgH / imgW) * (probka.rzedy / probka.oczka)))); }

/**
 * Tryb A: zdjęcie → { komorki (od dolnego rzędu), paleta }.
 * opcje: szer, kolory, probka, czysc (usuń plamki do tylu oczek), symetria: brak|lewo|prawo|gora|czworo, jasnosc, kontrast
 */
export function naKolory(img, { szer = 40, kolory = 4, probka = { oczka: 20, rzedy: 28 }, czysc = 1, symetria = 'brak', jasnosc = 0, kontrast = 0 } = {}) {
  const w = Math.max(2, Math.min(300, Math.round(szer))), h = ileRzedow(w, img.width, img.height, probka), S = 4, sw = w * S, sh = h * S;
  const maly = zmniejsz(img, sw, sh), kk = 1 + kontrast / 100;
  if (jasnosc || kontrast) for (let i = 0; i < maly.length; i++) maly[i] = Math.max(0, Math.min(255, (maly[i] - 128) * kk + 128 + jasnosc * 1.28));
  const lab = Array.from({ length: sw * sh }, (_, i) => rgbLab(maly[i * 3], maly[i * 3 + 1], maly[i * 3 + 2]));
  // Barwy dobieramy na gładkich miejscach – piksele z krawędzi to mieszanki i psułyby paletę.
  const gladkosc = lab.map((p, i) => { const x = i % sw, y = (i / sw) | 0; let d = 0; if (x + 1 < sw) d = Math.max(d, odl2(p, lab[i + 1])); if (y + 1 < sh) d = Math.max(d, odl2(p, lab[i + sw])); if (x) d = Math.max(d, odl2(p, lab[i - 1])); if (y) d = Math.max(d, odl2(p, lab[i - sw])); return d; });
  const prog = Math.max(4, [...gladkosc].sort((a, b) => a - b)[Math.floor(gladkosc.length * 0.7)]);
  let probki = lab.filter((_, i) => gladkosc[i] <= prog); const co = Math.ceil(probki.length / 12000); if (co > 1) probki = probki.filter((_, i) => i % co === 0);
  const srodki = grupuj(probki, Math.max(2, Math.min(12, kolory)));
  const etyk = lab.map((p) => najblizszy(srodki, p));
  // kolor palety = średnia prawdziwych pikseli grupy
  const sumy = srodki.map(() => [0, 0, 0, 0]);
  etyk.forEach((e, i) => { if (gladkosc[i] <= prog) { const s = sumy[e]; s[0] += maly[i * 3]; s[1] += maly[i * 3 + 1]; s[2] += maly[i * 3 + 2]; s[3]++; } });
  let kom = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => {
    const g = new Array(srodki.length).fill(0);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) g[etyk[(y * S + j) * sw + x * S + i]]++;
    return g.indexOf(Math.max(...g));
  }));
  kom = symetryzuj(usunPlamki(kom, czysc), symetria);
  // paleta: najczęstszy kolor pierwszy (tło), bez nieużywanych
  const ile = srodki.map((_, i) => kom.flat().filter((c) => c === i).length);
  const kol = ile.map((n, i) => [n, i]).filter(([n]) => n).sort((a, b) => b[0] - a[0]).map(([, i]) => i);
  const nowy = new Map(kol.map((s, i) => [s, i]));
  return { komorki: kom.map((r) => r.map((c) => nowy.get(c))).reverse(), paleta: kol.map((i) => { const s = sumy[i], n = s[3] || 1; const hex = s[3] ? rgbHex(s[0] / n, s[1] / n, s[2] / n) : '#808080'; return { hex, nazwa: nazwaKoloru(hex) }; }) };
}

/** Usuwa samotne oczka i plamki do `max` oczek (sąsiedztwo także po skosie, żeby nie rwać cienkich linii). */
export function usunPlamki(kom, max = 1) {
  if (!max) return kom.map((r) => [...r]);
  const h = kom.length, w = kom[0].length, wynik = kom.map((r) => [...r]), byl = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (byl[y * w + x]) continue;
    const kolor = kom[y][x], plama = [[x, y]], sasiedzi = new Map(); byl[y * w + x] = 1;
    for (let i = 0; i < plama.length; i++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = plama[i][0] + dx, ny = plama[i][1] + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      if (kom[ny][nx] === kolor) { if (!byl[ny * w + nx]) { byl[ny * w + nx] = 1; plama.push([nx, ny]); } } else sasiedzi.set(kom[ny][nx], (sasiedzi.get(kom[ny][nx]) ?? 0) + 1);
    }
    if (plama.length <= max && sasiedzi.size) { const naj = [...sasiedzi].sort((a, b) => b[1] - a[1])[0][0]; for (const [px, py] of plama) wynik[py][px] = naj; }
  }
  return wynik;
}

/** Wymusza symetrię, kopiując wybraną część (wiersze od góry). */
export function symetryzuj(kom, tryb) {
  const h = kom.length, w = kom[0].length, k = kom.map((r) => [...r]);
  if (tryb === 'lewo' || tryb === 'czworo') for (const r of k) for (let x = 0; x < w >> 1; x++) r[w - 1 - x] = r[x];
  if (tryb === 'prawo') for (const r of k) for (let x = 0; x < w >> 1; x++) r[x] = r[w - 1 - x];
  if (tryb === 'gora' || tryb === 'czworo') for (let y = 0; y < h >> 1; y++) k[h - 1 - y] = [...k[y]];
  return k;
}
