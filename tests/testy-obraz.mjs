// Testy zamiany zdjęcia na schemat – bez przeglądarki, na obrazach rysowanych w kodzie.
import * as K from '../js/obraz/kolor.js';
import * as G from '../js/obraz/geometria.js';
import * as A from '../js/obraz/analiza.js';
import * as L from '../js/obraz/logika.js';
import * as M from '../js/model/schemat.js';
const obraz = (w, h, f) => { const d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d.set([...f(x, y), 255], (y * w + x) * 4); return { width: w, height: h, data: d }; };
export default (t) => {
  // kolory
  const R = [200, 30, 40], N = [30, 60, 160], B = [250, 250, 245], prob = { oczka: 20, rzedy: 20 };
  const a = K.naKolory(obraz(200, 200, (x, y) => (y < 100 ? (x < 100 ? R : N) : B)), { szer: 10, kolory: 3, probka: prob }), kom = a.komorki, naz = (y, x) => K.hexRgb(a.paleta[kom[y][x]].hex);
  const blisko = (p, q) => p.every((v, i) => Math.abs(v - q[i]) < 12);
  t('kolor: rozmiar', kom.length === 10 && kom[0].length === 10); t('kolor: rząd 1 to dół obrazka', blisko(naz(0, 0), B)); t('kolor: lewa góra', blisko(naz(9, 0), R)); t('kolor: prawa góra', blisko(naz(9, 9), N)); t('kolor: paleta ma 3 barwy', a.paleta.length === 3);
  t('kolor: próbka zmienia liczbę rzędów', K.ileRzedow(20, 100, 100, { oczka: 20, rzedy: 28 }) === 28);
  const pl = Array.from({ length: 9 }, () => Array(9).fill(0)); pl[4][4] = 1; const cz = K.usunPlamki(pl, 1); t('kolor: samotne oczko znika', (cz.komorki ?? cz).flat().every((v) => v === 0));
  const sy = K.symetryzuj([[1, 0, 0, 0]], 'lewo'); t('kolor: symetria', (sy.komorki ?? sy)[0].join('') === '1001', JSON.stringify(sy));
  // perspektywa: rogi trapezu trafiają w rogi prostokąta
  const tr = [[10, 20], [180, 5], [195, 190], [2, 170]], m = G.homografia(tr), rogi = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => G.przeksztalc(m, u, v)); t('perspektywa: rogi', rogi.every((p, i) => Math.hypot(p[0] - tr[i][0], p[1] - tr[i][1]) < 0.01), JSON.stringify(rogi));
  // ażur syntetyczny: znany układ dziurek na prążkowanej dzianinie
  const w = 21, h = 11, k = 26, kh = 34, jest = new Set(); for (let y = 0; y < h; y++) for (const c of [10 - (y % 6) - 1, 10 + (y % 6) + 1]) jest.add(`${c},${y}`);
  const im = obraz(w * k, h * kh, (x, y) => { const c = Math.floor(x / k), r = Math.floor(y / kh), dx = x / k - c - 0.5, dy = y / kh - r - 0.5; if (jest.has(`${c},${r}`) && (dx / 0.33) ** 2 + (dy / 0.3) ** 2 < 1) return [238, 232, 224]; const v = 0.75 + 0.25 * Math.cos(2 * Math.PI * (Math.abs(dx) * 1.2 + (y / kh) * 2)); return [40 * v, 150 * v, 140 * v]; });
  const o = A.rozpoznaj(A.znajdzSiatke(im), { w, h }), zn = new Set(); o.komorki.forEach((r, y) => r.forEach((s, x) => { if (s === 'o') zn.add(`${x},${h - 1 - y}`); })); const tp = [...zn].filter((q) => jest.has(q)).length;
  t('ażur: ≥90% dziurek na dokładnym miejscu', tp / jest.size >= 0.9 && tp / zn.size >= 0.9, `${tp}/${jest.size}, wskazano ${zn.size}`);
  t('ażur: rachunek oczek się zgadza', M.sprawdz(M.nowySchemat({ komorki: o.komorki, tylkoPrawa: true })).length === 0);
  t('ażur: każda kratka ma pewność 0–1', o.pewnosc.flat().every((p) => p >= 0 && p <= 1));
  // logika
  const s = M.zNapisow(['||||||||', '||o||o||', '||||||||'], { tylkoPrawa: true }); L.wyrownaj(s); t('logika: automat wyrównuje narzuty', M.sprawdz(s).length === 0, M.naNapisy(s).join('/'));
};
