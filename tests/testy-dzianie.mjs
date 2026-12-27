// Testy „dziergania na niby”, szukania powtórzeń i dopasowania gotowych wzorów. Zdjęcia zastępują tu dziurki policzone z modelu.
import { WZORY, ODMIANY, wzor, schematWzoru } from '../js/dane/wzory.js';
import { sprawdz, nowySchemat, czyPrawa } from '../js/model/schemat.js';
import * as F from '../js/obraz/fizyka.js';
import * as M from '../js/obraz/motyw.js';
import * as P from '../js/obraz/powtorzenie.js';
import * as A from '../js/obraz/analiza.js';
import { motywFaktury, podobneFaktury } from '../js/obraz/motyw-faktury.js';
import { podzialOczek, policzRozmiar, oczkaPoRzedzie } from '../js/model/rozmiar.js';
import { podobneWzory } from '../js/obraz/podobne.js';
import { nowaAnaliza } from '../js/obraz/analiza-zdjecia.js';

const jednostka = (w) => { const s = schematWzoru(w); return s.komorki.map((r) => r.slice(s.powt.x0, s.powt.x1 + 1)); };
/** Dziurki wzoru tak, jak wyszłyby na zdjęciu W × H (sx = szerokość oczka w px), z małym drżeniem. */
function zdjecie(id, { W = 640, H = 560, sx = 25, drzenie = 0.12 } = {}) {
  const u = F.zPowrotnymi(jednostka(wzor(id))), U = F.ulozMotyw(u, { h: 0.78, it: 150 }), dz = []; let z = 7; const los = () => ((z = (z * 16807) % 2147483647) / 2147483647 - 0.5) * 2 * drzenie * sx;
  for (let j = -9; j < 40; j++) for (let i = -30; i < 40; i++) for (const d of U.dz) { const x = (d.x + i * U.a[0] + j * U.b[0]) * sx + los(), y = H - (d.y + i * U.a[1] + j * U.b[1]) * sx + los(); if (x > 8 && y > 8 && x < W - 8 && y < H - 8) dz.push({ x, y, sila: 1, pole: 60, x0: x - 5, x1: x + 5, y0: y - 6, y1: y + 6 }); }
  return { dz, W, H };
}
export default async (t) => {
  // ile oczek nabrać: brzegi raz, motyw wiele razy
  { const s = schematWzoru(wzor('szyszki')), p = podzialOczek(s), r = policzRozmiar(s, { szer: 50, dl: 100, probka: { oczka: 20, rzedy: 28 } }); t('rozmiar: podział oczek', p.motyw === 10 && p.brzeg === 11, JSON.stringify(p)); t('rozmiar: 50 cm to 101 oczek', r.oczka === 101 && r.razy === 9 && Math.abs(r.szer - 50.5) < 0.01, JSON.stringify(r)); t('rozmiar: rzędy to pełne powtórzenia', r.rzedy % 16 === 0 && Math.abs(r.dl - 100) < 4, JSON.stringify(r)); t('rozmiar: oczka po rzędzie', oczkaPoRzedzie(s, 0, 9) === 101); }
  for (const w of WZORY) { const s = schematWzoru(w); for (const razy of [1, 4]) for (let y = 1; y < s.h; y++) if (!w.bezPowt && s.typ === 'oczka' && !s.komorki.flat().includes('.') && oczkaPoRzedzie(s, y, razy) - oczkaPoRzedzie(s, y - 1, razy) !== oczkaPoRzedzie(s, y, 1) - oczkaPoRzedzie(s, y - 1, 1)) t(`${w.id}: motyw nie zmienia liczby oczek, rząd ${y}`, false); }
  for (const w of ODMIANY) { const s = schematWzoru(w); t(`${w.id}: rachunek oczek`, sprawdz(s).length === 0); t(`${w.id}: wzór bazowy istnieje`, WZORY.some((q) => q.id === w.bazowy) && wzor(w.id) === w); }
  // gładka dzianina się nie wygina, a narzut i zmniejszenie ją przesuwają
  const g = F.ulozMotyw(Array.from({ length: 4 }, () => Array(6).fill('|')), {}); t('model: gładka dzianina jest równa', Math.abs(g.a[0] - 6) < 0.05 && Math.abs(g.a[1]) < 0.01, JSON.stringify(g.a));
  t('model: odrzuca rzędy, które się nie zgadzają', F.ulozMotyw([['|', 'o', '|'], ['|', '|', '|']], {}) === null);
  // krata powtórzeń: idealne kolumny
  { const u = [], r = []; for (let y = 0; y < 12; y++) for (let x = 0; x < 30; x++) if ((x + (y % 4)) % 10 === 0) { u.push(x); r.push(y); } const k = P.znajdzKrate(u, r, 30, 12); t('krata: motyw 10 × 4', k?.px === 10 && k?.py === 4 && k.s === 0, JSON.stringify(k)); }
  t('krata: za mało dziurek to brak odpowiedzi', P.znajdzKrate([1, 2], [0, 1], 20, 10) === null);
  // schemat z motywu: do wydziergania bez poprawek
  for (const w of [...WZORY, ...ODMIANY].filter((q) => q.kat === 'azur' && !q.bezPowt && q.tp && !q.nowy)) { const kom = jednostka(w), px = kom[0].length; for (const os of [null, 0, (px - 1) / 2]) { const m = M.schematZMotywu({ px, os, komorki: kom }), s = nowySchemat({ komorki: m.komorki, powt: m.powt, tylkoPrawa: true }); if (sprawdz(s).length || s.powt.x1 - s.powt.x0 + 1 !== px) t(`${w.id}: schemat z motywu (oś ${os})`, false, JSON.stringify(sprawdz(s)[0])); } }
  t('schemat z motywu: policzone', true);
  // dopasowanie do biblioteki
  for (const id of ['romby', 'zygzak', 'szyszki']) { const z = zdjecie(id), l = await podobneWzory(z.dz, z.W, z.H); t(`biblioteka: poznaje ${id}`, l[0]?.wzor.id === id && l[0].ocena > 0.7, l.map((q) => `${q.wzor.id} ${q.ocena.toFixed(2)}`).join()); }
  { let z = 5; const los = () => (z = (z * 16807) % 2147483647) / 2147483647, dz = Array.from({ length: 60 }, () => ({ x: los() * 640, y: los() * 560 })), l = await podobneWzory(dz, 640, 560); t('biblioteka: przypadkowe kropki to nie wzór', l.length === 0, l.map((q) => `${q.wzor.id} ${q.ocena.toFixed(2)}`).join()); }
  t('biblioteka: można przerwać', (await podobneWzory(zdjecie('romby').dz, 640, 560, { przerwij: () => true })) === null);
  // krzywe zdjęcie i cień: narysowane oczka V z dziurkami w romby
  { const w = 640, h = 480, k = 25, kh = 36, kat = 0.05, c = Math.cos(kat), si = Math.sin(kat), rys = (obr, cien) => { const o = { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X0 = x - w / 2, Y0 = y - h / 2, X = obr ? X0 * c + Y0 * si + 2000 : X0 + 2000, Y = obr ? -X0 * si + Y0 * c + 3600 : Y0 + 3600, kol = Math.floor(X / k), r = Math.floor(Y / kh), dx = X / k - kol - 0.5, dy = Y / kh - r - 0.5, m = ((kol % 10) + 10) % 10, j = r % 8 < 4 ? r % 8 : 7 - (r % 8), dz = (m === 5 + j || m === 5 - j) && (dx / 0.36) ** 2 + (dy / 0.3) ** 2 < 1, v = (dz ? 1 : 0.72 + 0.28 * Math.cos(2 * Math.PI * (Math.abs(dx) * 1.2 + (Y / kh) * 2))) * (cien ? 0.35 + (0.7 * x) / w : 1); o.data.set(dz ? [240 * v, 232 * v, 222 * v, 255] : [45 * v, 150 * v, 140 * v, 255], (y * w + x) * 4); } return o; };
    const pr = nowaAnaliza().siatka({ img: rys(false), opcje: {} }), kr = nowaAnaliza().siatka({ img: rys(true), opcje: {} }), ci = nowaAnaliza().siatka({ img: rys(false, true), opcje: {} }); t('proste zdjęcie zostaje bez zmian', !pr.img); t('krzywe zdjęcie jest prostowane', kr.img?.width > 500, JSON.stringify([kr.w, kr.h, kr.dziurki.length])); t('cień nie zmienia dziurek', Math.abs(ci.dziurki.length - pr.dziurki.length) <= 2 && ci.w === pr.w, `${ci.dziurki.length} i ${pr.dziurki.length}`); }
  // faktury: motyw i nazwa ściegu z samych oczek prawych i lewych, także z kilkoma błędami
  for (const w of WZORY.filter((q) => ['tekstury', 'sciagacze'].includes(q.kat) && !q.nowy && !q.bezPowt)) { const u = jednostka(w), kom = Array.from({ length: 30 }, (_, y) => Array.from({ length: 23 }, (_, x) => u[(y + 1) % u.length][(x + 2) % u[0].length])); for (const [y, x] of [[3, 4], [17, 11], [25, 20]]) kom[y][x] = kom[y][x] === '|' ? '-' : '|'; const m = motywFaktury(kom), l = podobneFaktury(kom); t(`faktura ${w.id}: motyw`, m && u[0].length % m.px === 0 && m.py % 2 === 0 && m.zgodnosc > 0.98, m && `${m.px}x${m.py}`); t(`faktura ${w.id}: nazwa`, l[0]?.wzor.id === w.id, l.map((q) => q.wzor.id).join()); }
  // dotykanie dziurek
  const w = 640, h = 480, img = { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = Math.floor(x / 32), r = Math.floor(y / 40), dx = (x % 32) - 16, dy = (y % 40) - 20, d = (c + (r % 2) * 2) % 4 === 1 && dx * dx + dy * dy < 90, v = 0.8 + 0.2 * Math.cos((2 * Math.PI * dx) / 32); img.data.set(d ? [240, 235, 225, 255] : [30 * v, 120 * v, 130 * v, 255], (y * w + x) * 4); }
  const a = nowaAnaliza(), s0 = a.siatka({ img, opcje: {} }), n = s0.dziurki.length, d0 = s0.dziurki[5]; t('dotyk: są dziurki', n > 20, String(n));
  const bez = a.przelacz({ x: d0.x + 2, y: d0.y }); t('dotyk: usuwa dziurkę', bez.co === 'usunieta' && bez.dziurki.length === n - 1); const zn = a.przelacz({ x: d0.x, y: d0.y }); t('dotyk: dodaje dziurkę', zn.co === 'dodana' && zn.dziurki.length === n);
  t('cofanie: wraca stara lista', a.dziurki({ lista: s0.dziurki }).dziurki.length === n); const o = a.rozpoznaj({}); t('analiza: wynik da się wysłać z robotnika', (() => { try { structuredClone(o); return true; } catch { return false; } })());
  t('analiza: środki kratek', o.srodkiX.length === o.w && o.srodkiY.length === o.h && o.srodkiY[0][0] > o.srodkiY[1][0]); t('analiza: rachunek całego schematu', sprawdz(nowySchemat({ komorki: o.komorki, tylkoPrawa: true })).length === 0);
};
