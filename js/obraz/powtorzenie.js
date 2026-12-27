// Szuka „kraty” powtórzeń w chmurze dziurek i uśrednia wszystkie powtórzenia ze zdjęcia do jednego.
// Dziurka zasłonięta albo przesunięta w jednym motywie zwykle jest dobrze widoczna w innym.
const KR = 0.25; // dokładność szukania w poziomie (w oczkach)

/** Jak często dziurki przesunięte o (dx, dy) trafiają na inne dziurki. */
function tabela(u, r, w, h) {
  const maksY = Math.floor(h * 0.8), nx = Math.round(w / KR), wiersze = Array.from({ length: h }, () => []); u.forEach((v, i) => { if (r[i] >= 0 && r[i] < h) wiersze[r[i]].push(v); });
  const T = [];
  for (let dy = 0; dy <= maksY; dy++) {
    const t = new Float32Array(2 * nx + 1), n = new Float32Array(2 * nx + 1);
    for (let k = -nx; k <= nx; k++) {
      const dx = k * KR; let a = 0, b = 0;
      for (let y = 0; y + dy < h; y++) for (const [z, na, s] of [[wiersze[y], wiersze[y + dy], 1], [wiersze[y + dy], wiersze[y], -1]]) for (const v of z) { const c = v + s * dx; if (c < 0 || c > w - 1) continue; b++; let m = 9; for (const q of na) m = Math.min(m, Math.abs(q - c)); a += Math.max(0, 1 - m / 0.95); }
      n[k + nx] = b; t[k + nx] = b ? a / b : 0;
    }
    let s = 0, c = 0; for (let i = 0; i < t.length; i++) if (n[i] >= 4) { s += t[i]; c++; }
    T.push({ t, n, los: c ? s / c : 1 });
  }
  return { T, nx, maksY };
}

/** Zwraca { px, py, s, ocena }: motyw powtarza się co px oczek w bok i co py rzędów w górę (z przesunięciem s oczek). px = null, gdy na szerokość mieści się mniej niż jedno powtórzenie. */
export function znajdzKrate(u, r, w, h, { symetria = false } = {}) {
  if (u.length < 8) return null;
  const { T, nx, maksY } = tabela(u, r, w, h), q = (dy, dx) => { const i = Math.round(dx / KR) + nx, W = T[dy]; if (i < 0 || i > 2 * nx || W.n[i] < Math.max(5, u.length * 0.12)) return null; return { o: (W.t[i] - W.los) / (1 - Math.min(0.9, W.los)), n: W.n[i] }; };
  const poz = []; for (let dx = 2; dx <= w * 0.8; dx += KR) { const a = q(0, dx); if (a && a.o > 0.25) poz.push({ px: dx, ...a }); }
  const kand = [];
  for (let py = 1; py <= maksY; py++) {
    for (const p of poz) for (let s = 0; s < p.px - 0.1; s += KR) { if (symetria && s > 0.3 && Math.abs(s - p.px / 2) > 0.6 && p.px - s > 0.3) continue; const a = q(py, s), b = q(py, s - p.px); const l = [a, b].filter(Boolean); if (!l.length) continue; const n = p.n + l.reduce((z, v) => z + v.n, 0), o = (p.o * p.n + l.reduce((z, v) => z + v.o * v.n, 0)) / n; kand.push({ px: p.px, py, s, ocena: Math.min(o, p.o + 0.15, Math.max(...l.map((v) => v.o)) + 0.15), pole: p.px * py }); }
    if (py > 1) for (let s = symetria ? 0 : -3; s <= (symetria ? 0 : 3); s += KR) { const a = q(py, s); if (a) kand.push({ px: null, py, s, ocena: a.o - 0.08, pole: w * py }); }
  }
  // jeden rząd powtarzany w kółko to też wzór, ale wtedy wszystkie rzędy muszą być jednakowe
  if (!kand.length) return null; const naj = Math.max(...kand.map((k) => k.ocena)); if (naj < 0.3) return null;
  // najmniejsze pole, które tłumaczy zdjęcie prawie tak samo dobrze
  const dobre = kand.filter((k) => k.ocena >= naj * (k.py === 1 ? 0.93 : 0.86)), min = Math.min(...dobre.map((k) => k.pole)); return dobre.filter((k) => k.pole <= min * 1.12).sort((a, b) => b.ocena - a.ocena)[0];
}

/** Uśrednia dziurki po całej kracie. Zwraca dziurki jednego powtórzenia { u, r, pewnosc } (r: 0…py−1, u: 0…px). */
export function zloz(u, r, w, h, { px, py, s }, waga = null) {
  const P = px ?? w + 4, n = Math.round(P / KR), sygn = 0.4, gl = Array.from({ length: py }, () => new Float32Array(n)), spodz = Array.from({ length: py }, () => new Float32Array(n)), mod = (v) => ((v % P) + P) % P;
  u.forEach((v, i) => { const y = r[i]; if (y < 0 || y >= h) return; const m = Math.floor(y / py), c = mod(v - m * s); for (let k = 0; k < n; k++) { let d = Math.abs(k * KR - c); d = Math.min(d, P - d); if (d < 1.4) gl[y - m * py][k] += (waga?.[i] ?? 1) * Math.exp(-(d * d) / (2 * sygn * sygn)); } });
  for (let y = 0; y < h; y++) { const m = Math.floor(y / py); for (let k = 0; k < n; k++) for (let c = k * KR + m * s - P * Math.ceil((k * KR + m * s) / P); c <= w - 1; c += P) if (c >= 0) spodz[y - m * py][k]++; }
  const wyn = [];
  gl.forEach((t, y) => {
    const o = Array.from(t, (v, k) => (spodz[y][k] ? v / spodz[y][k] : 0)), wol = o.map(() => true);
    for (;;) { let b = -1; for (let k = 0; k < n; k++) if (wol[k] && (b < 0 || o[k] > o[b])) b = k; if (b < 0 || o[b] < (spodz[y][b] > 1 ? 0.42 : 0.6)) break; const c = b * KR; wyn.push({ u: c, r: y, pewnosc: Math.min(1, o[b]), ile: spodz[y][b] }); for (let k = 0; k < n; k++) { let d = Math.abs(k * KR - c); d = Math.min(d, P - d); if (d < 1.35) wol[k] = false; } }
  });
  return wyn;
}

/** Rozkłada dziurki jednego powtórzenia z powrotem na cały schemat w × h. */
export function rozloz(motyw, w, h, { px, py, s }) {
  const P = px ?? w + 4, wyn = [];
  for (let y = 0; y < h; y++) { const m = Math.floor(y / py); motyw.forEach((d, nr) => { if (d.r !== y - m * py) return; for (let c = (((d.u + m * s) % P) + P) % P - P; c <= w - 0.5; c += P) if (c > -0.5) wyn.push({ u: c, r: y, pewnosc: d.pewnosc, nr }); }); }
  return wyn;
}
