// Prostowanie zdjęcia (perspektywa) i szukanie dzianiny na zdjęciu.
import { rgbLab } from './kolor.js';

/** Macierz przekształcenia: prostokąt 1×1 → cztery rogi [lg, pg, pd, ld] (punkty [x,y]). */
export function homografia([a, b, c, d]) {
  const dx1 = b[0] - c[0], dx2 = d[0] - c[0], sx = a[0] - b[0] + c[0] - d[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1], sy = a[1] - b[1] + c[1] - d[1];
  const m = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / m, h = (dx1 * sy - sx * dy1) / m;
  return [b[0] - a[0] + g * b[0], d[0] - a[0] + h * d[0], a[0], b[1] - a[1] + g * b[1], d[1] - a[1] + h * d[1], a[1], g, h, 1];
}
export function przeksztalc(m, u, v) { const w = m[6] * u + m[7] * v + m[8]; return [(m[0] * u + m[1] * v + m[2]) / w, (m[3] * u + m[4] * v + m[5]) / w]; }

/** Wycina czworokąt i rozciąga go do prostokąta (dłuższy bok = maks pikseli). */
export function wyprostuj(img, rogi, maks = 640) {
  const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), [a, b, c, e] = rogi;
  let w = (d(a, b) + d(e, c)) / 2, h = (d(a, e) + d(b, c)) / 2; const k = maks / Math.max(w, h);
  w = Math.max(8, Math.round(w * k)); h = Math.max(8, Math.round(h * k));
  const m = homografia(rogi), wy = new Uint8ClampedArray(w * h * 4), { data, width: W, height: H } = img;
  // przy zmniejszaniu bierzemy średnią z kilku punktów, żeby nie gubić szczegółów
  const n = Math.max(1, Math.min(4, Math.round(1 / k)));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = [0, 0, 0];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      let [px, py] = przeksztalc(m, (x + (i + 0.5) / n) / w, (y + (j + 0.5) / n) / h);
      px = Math.max(0, Math.min(W - 1.001, px - 0.5)); py = Math.max(0, Math.min(H - 1.001, py - 0.5));
      const x0 = px | 0, y0 = py | 0, fx = px - x0, fy = py - y0, p = (y0 * W + x0) * 4, q = p + W * 4;
      for (let t = 0; t < 3; t++) s[t] += (data[p + t] * (1 - fx) + data[p + 4 + t] * fx) * (1 - fy) + (data[q + t] * (1 - fx) + data[q + 4 + t] * fx) * fy;
    }
    const o = (y * w + x) * 4; for (let t = 0; t < 3; t++) wy[o + t] = s[t] / (n * n); wy[o + 3] = 255;
  }
  return { data: wy, width: w, height: h };
}

/**
 * Szuka największego prostokąta, w którym jest dzianina: gęsta faktura w jednym odcieniu.
 * Zwraca { x, y, w, h } w pikselach albo null.
 */
export function znajdzDzianine(img) {
  const { data, width: W, height: H } = img, b = Math.max(6, Math.round(Math.min(W, H) / 36)), kw = Math.floor(W / b), kh = Math.floor(H / b);
  const plytki = [];
  for (let ty = 0; ty < kh; ty++) for (let tx = 0; tx < kw; tx++) {
    let L = 0, A = 0, B = 0, n = 0, g = 0;
    for (let y = ty * b; y < (ty + 1) * b; y++) for (let x = tx * b; x < (tx + 1) * b; x++) {
      const p = (y * W + x) * 4, l = rgbLab(data[p], data[p + 1], data[p + 2]); L += l[0]; A += l[1]; B += l[2]; n++;
      if (x + 1 < W) g += Math.abs(data[p + 1] - data[p + 5]); if (y + 1 < H) g += Math.abs(data[p + 1] - data[p + 1 + W * 4]);
    }
    plytki.push({ L: L / n, A: A / n, B: B / n, g: g / n });
  }
  // najczęstsza barwa wśród płytek z wyraźną fakturą
  const fak = plytki.filter((p) => p.g > 6); if (fak.length < 12) return null;
  const blisko = (p, q) => { const cp = Math.hypot(p.A, p.B), cq = Math.hypot(q.A, q.B); if (cp > 10 && cq > 10) { const k = Math.abs(Math.atan2(p.A * q.B - p.B * q.A, p.A * q.A + p.B * q.B)); return k < 0.35; } return cp <= 12 && cq <= 12 && Math.abs(p.L - q.L) < 28; };
  // na zdjęciu bywa kilka „faktur” (dzianina, drewniany stół, kartka), więc sprawdzamy kilka barw i wybieramy duży obszar z najmocniejszą fakturą
  let reszta = fak, najlepsza = null, wynik = 0; for (let proba = 0; proba < 4 && reszta.length > fak.length * 0.08; proba++) {
  let wz = null, naj = 0; for (const p of reszta) { const n = reszta.filter((q) => blisko(p, q)).length; if (n > naj) { naj = n; wz = p; } }
  reszta = reszta.filter((q) => !blisko(wz, q));
  const dobra = plytki.map((p) => (p.g > 4.5 && blisko(p, wz) ? 1 : 0));
  // największy prostokąt, w którym co najmniej 90% płytek to dzianina (sumy częściowe)
  const S = new Int32Array((kw + 1) * (kh + 1)); for (let y = 0; y < kh; y++) for (let x = 0; x < kw; x++) S[(y + 1) * (kw + 1) + x + 1] = dobra[y * kw + x] + S[y * (kw + 1) + x + 1] + S[(y + 1) * (kw + 1) + x] - S[y * (kw + 1) + x];
  const sum = (x0, y0, x1, y1) => S[y1 * (kw + 1) + x1] - S[y0 * (kw + 1) + x1] - S[y1 * (kw + 1) + x0] + S[y0 * (kw + 1) + x0];
  let wyn = null, pole = 0;
  for (let y0 = 0; y0 < kh; y0++) for (let y1 = y0 + 3; y1 <= kh; y1++) for (let x0 = 0; x0 < kw; x0++) for (let x1 = x0 + 3; x1 <= kw; x1++) {
    const P = (x1 - x0) * (y1 - y0); if (P <= pole) continue;
    if (sum(x0, y0, x1, y1) >= 0.9 * P) {
      const r = 0.7; // brzegi też muszą być z dzianiny
      if (sum(x0, y0, x1, y0 + 1) >= r * (x1 - x0) && sum(x0, y1 - 1, x1, y1) >= r * (x1 - x0) && sum(x0, y0, x0 + 1, y1) >= r * (y1 - y0) && sum(x1 - 1, y0, x1, y1) >= r * (y1 - y0)) { pole = P; wyn = { x: x0 * b, y: y0 * b, w: (x1 - x0) * b, h: (y1 - y0) * b }; }
    }
  }
  if (wyn) { let g = 0, n = 0; for (let y = wyn.y / b; y < (wyn.y + wyn.h) / b; y++) for (let x = wyn.x / b; x < (wyn.x + wyn.w) / b; x++) { g += plytki[y * kw + x].g; n++; } const o = pole * Math.min(25, g / n) * (wz.L > 80 && Math.hypot(wz.A, wz.B) < 12 ? 0.3 : 1); /* jasna i bez koloru to raczej kartka */ if (o > wynik) { wynik = o; najlepsza = wyn; } }
  }
  return najlepsza;
}
/** Obraca wycinek tak, żeby linie o nachyleniu n (tangens) stały się poziome, i przycina puste rogi. */
export function obroc(img, n) {
  const { width: w, height: h } = img, k = Math.atan(n), c = Math.cos(k), s = Math.sin(k), z = Math.min(w / (w * c + h * Math.abs(s)), h / (h * c + w * Math.abs(s)));
  return wyprostuj(img, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const x = (a * z * (w - 1)) / 2, y = (b * z * (h - 1)) / 2; return [(w - 1) / 2 + x * c - y * s, (h - 1) / 2 + x * s + y * c]; }), Math.max(w, h));
}

/** Szuka na zdjęciu jasnej kartki z siatką: największy obszar, w którym jasne tło przeplata się z drobnymi ciemnymi znakami. Zwraca cztery rogi albo null. */
export function znajdzKartke(img) {
  const { data, width: W, height: H } = img, b = Math.max(5, Math.round(Math.min(W, H) / 45)), kw = Math.floor(W / b), kh = Math.floor(H / b), jas = new Float32Array(kw * kh), kon = new Float32Array(kw * kh), kol = new Float32Array(kw * kh);
  for (let ty = 0; ty < kh; ty++) for (let tx = 0; tx < kw; tx++) { const l = []; let k = 0; for (let y = ty * b; y < (ty + 1) * b; y++) for (let x = tx * b; x < (tx + 1) * b; x++) { const p = (y * W + x) * 4; l.push(0.3 * data[p] + 0.59 * data[p + 1] + 0.11 * data[p + 2]); k += Math.max(data[p], data[p + 1], data[p + 2]) - Math.min(data[p], data[p + 1], data[p + 2]); } l.sort((a, c) => a - c); const i = ty * kw + tx; jas[i] = l[Math.floor(l.length * 0.8)]; kon[i] = jas[i] - l[Math.floor(l.length * 0.04)]; kol[i] = k / l.length; }
  const prog = Math.max(150, 0.84 * [...jas].sort((a, c) => a - c)[Math.floor(jas.length * 0.96)]), papier = (i) => jas[i] > prog && kon[i] > 14 && kol[i] < 95, byl = new Uint8Array(kw * kh); let naj = [];
  for (let s = 0; s < byl.length; s++) { if (byl[s] || !papier(s)) continue; const l = [s]; byl[s] = 1; for (let q = 0; q < l.length; q++) { const x = l[q] % kw, y = Math.floor(l[q] / kw); for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1], [x + 1, y + 1], [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1]]) { const j = ny * kw + nx; if (nx >= 0 && ny >= 0 && nx < kw && ny < kh && !byl[j] && papier(j)) { byl[j] = 1; l.push(j); } } } if (l.length > naj.length) naj = l; }
  for (let q = 0; q < 6; q++) { // cienkie odnogi (napisy, ikony) odpadają
    const wx = new Map(), wy = new Map(); for (const i of naj) { const x = i % kw, y = Math.floor(i / kw); wx.set(x, (wx.get(x) ?? 0) + 1); wy.set(y, (wy.get(y) ?? 0) + 1); } const mx = 0.4 * [...wx.values()].sort((a, c) => c - a)[Math.floor(wx.size / 4)], my = 0.4 * [...wy.values()].sort((a, c) => c - a)[Math.floor(wy.size / 4)], n = naj.filter((i) => wx.get(i % kw) >= mx && wy.get(Math.floor(i / kw)) >= my); if (n.length === naj.length) break; naj = n; }
  if (naj.length < 30) return null; const r = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, c]) => { let m = Infinity, w = null; for (const i of naj) { const x = i % kw, y = Math.floor(i / kw), v = a * x + c * y; if (v < m) { m = v; w = [(x + (a > 0 ? 0 : 1)) * b, (y + (c > 0 ? 0 : 1)) * b]; } } return w; });
  const dobre = (q) => Math.min(q[1][0] - q[0][0], q[2][0] - q[3][0], q[3][1] - q[0][1], q[2][1] - q[1][1]) > 40; if (!dobre(r)) return null;
  // zacieśniamy ramkę z brzegów kartki do skrajnych znaków schematu
  const wsr = new Set(naj), tusz = []; let barwne = 0; for (let ty = Math.ceil(r[0][1] / b); ty < Math.floor(r[2][1] / b); ty++) for (let tx = Math.ceil(r[0][0] / b); tx < Math.floor(r[2][0] / b); tx++) { const i = ty * kw + tx; if (!wsr.has(i) && jas[i] > 175 && kol[i] > 34) barwne++; } for (const i of naj) { const tx = i % kw, ty = Math.floor(i / kw); let brzeg = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!wsr.has((ty + dy) * kw + tx + dx)) brzeg = true; if (brzeg) continue; for (let y = ty * b; y < (ty + 1) * b; y++) for (let x = tx * b; x < (tx + 1) * b; x++) { const p = (y * W + x) * 4; if (0.3 * data[p] + 0.59 * data[p + 1] + 0.11 * data[p + 2] < jas[i] - 70) tusz.push([x, y]); } }
  if (tusz.length < 60 || barwne > naj.length * 0.03) return r; // zamalowane kratki w rogach nie mają znaków, więc zostaje cała kartka
  const zap = b * 0.4, c = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, d]) => { const l = tusz.map(([x, y]) => [a * x + d * y, x, y]).sort((u, v) => u[0] - v[0])[Math.min(8, tusz.length - 1)]; return [Math.max(0, Math.min(W, l[1] - a * zap)), Math.max(0, Math.min(H, l[2] - d * zap))]; });
  const pole = (q) => Math.abs(q.reduce((s, p, i) => { const n = q[(i + 1) % 4]; return s + p[0] * n[1] - n[0] * p[1]; }, 0)) / 2; return dobre(c) && pole(c) > 0.5 * pole(r) ? c : r;
}
