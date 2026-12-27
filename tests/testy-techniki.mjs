// Katalog technik, równe rozłożenie zmian i mozaika.
import { GRUPY_T, TECHNIKI, technikaId } from '../js/dane/techniki.js';
import { RYS_T } from '../js/dane/rysunki-techniki.js';
import { LEKCJE } from '../js/dane/lekcje.js';
import { KATEGORIE, WZORY, wzor, schematWzoru } from '../js/dane/wzory.js';
import { SYMBOLE } from '../js/model/symbole.js';
import { rozloz, opisRozlozenia } from '../js/model/rowno.js';
import { zNapisow, sprawdz, kopia } from '../js/model/schemat.js';
import { instrukcje } from '../js/model/instrukcje.js';

export default async function (t) {
  t('techniki: unikalne id', new Set(TECHNIKI.map((q) => q.id)).size === TECHNIKI.length);
  for (const [k] of GRUPY_T) t(`grupa ${k} ma techniki`, TECHNIKI.filter((q) => q.gr === k).length >= 4);
  const uzyte = new Set();
  for (const q of TECHNIKI) {
    t(`technika ${q.id}: podstawy`, GRUPY_T.some(([k]) => k === q.gr) && q.nazwa && q.ang && q.po && [1, 2, 3].includes(q.trud));
    if (q.lekcja) { t(`technika ${q.id}: lekcja istnieje`, LEKCJE.some((l) => l.id === q.lekcja)); continue; }
    t(`technika ${q.id}: kroki`, q.kroki.length >= 2 && q.kroki.every((k) => k.t.length > 20 && /[.?!]$/.test(k.t)));
    for (const k of q.kroki) { if (k.r) { uzyte.add(k.r); t(`technika ${q.id}: rysunek ${k.r}`, RYS_T[k.r]?.().startsWith('<svg') && !/undefined|NaN/.test(RYS_T[k.r]())); } if (k.s) { t(`technika ${q.id}: schemat`, k.s.every((r) => r.length === k.s[0].length && [...r].every((c) => SYMBOLE[c]))); t(`technika ${q.id}: rachunek`, !sprawdz(zNapisow(k.s, { tylkoPrawa: !!k.tp })).length); } }
    for (const w of q.wzory ?? []) t(`technika ${q.id}: wzór ${w}`, !!wzor(w));
    for (const o of q.obok ?? []) t(`technika ${q.id}: obok ${o}`, !!technikaId(o) && o !== q.id);
  }
  t('każdy rysunek jest użyty', Object.keys(RYS_T).every((k) => uzyte.has(k)));
  for (const k of Object.keys(KATEGORIE)) t(`kategoria ${k} ma wzory`, WZORY.filter((w) => w.kat === k).length >= 3);

  // równe rozłożenie: każde oczko użyte dokładnie raz, odcinki prawie równe
  for (const wKolo of [false, true]) for (const ujmij of [false, true]) for (let oczek = 10; oczek <= 130; oczek += 7) for (const zmian of [1, 2, 3, 5, 8]) {
    const w = rozloz({ oczek, zmian, ujmij, wKolo }); if (w.blad) { t('za dużo zmian', ujmij ? 2 * zmian > oczek : zmian + 1 > oczek); continue; }
    const suma = w.odcinki.reduce((a, b) => a + b, 0); t(`rozłożenie ${oczek}/${zmian}`, suma + (ujmij ? 2 * zmian : 0) === oczek && w.odcinki.length === zmian + (wKolo ? 0 : 1) && Math.max(...w.odcinki) - Math.min(...w.odcinki) <= 1 && w.po === oczek + (ujmij ? -zmian : zmian));
  }
  t('rozłożenie: opis', opisRozlozenia({ oczek: 80, zmian: 8, wKolo: true }).tekst === '(10 prawych, dodaj 1) × 8', opisRozlozenia({ oczek: 80, zmian: 8, wKolo: true }).tekst);
  t('rozłożenie: ujmowanie', opisRozlozenia({ oczek: 11, zmian: 1, ujmij: true }).tekst === '4 prawe, 2 razem na prawo, 5 prawych', opisRozlozenia({ oczek: 11, zmian: 1, ujmij: true }).tekst);

  // mozaika: z opisu odtwarzamy kolory i porównujemy ze schematem
  for (const w of WZORY.filter((q) => q.kat === 'mozaika')) {
    const s = schematWzoru(w); let druty = null, dobrze = true;
    s.komorki.forEach((r, y) => { const k = y % 2 ? 1 - w.start : w.start; druty = r.map((c, x) => (c === k ? k : druty[x])); if (druty.join() !== r.join()) dobrze = false; }); t(`${w.id}: zdejmowane oczka mają dobry kolor`, dobrze);
    const o = instrukcje(s); t(`${w.id}: gwiazdki w rzędach powrotnych`, o.every((i) => /wszystkie|\*.+\*/.test(i.tekst))); t(`${w.id}: dwa rzędy na wiersz`, o.length === 2 * s.h && o[0].kolor === o[1].kolor && o[1].kolor !== o[2].kolor); t(`${w.id}: brzegi zawsze przerabiane`, s.komorki.every((r, y) => { const k = y % 2 ? 1 - w.start : w.start; return r[0] === k && r.at(-1) === k; }));
    t(`${w.id}: nitka po dobrej stronie`, o.every((i) => (i.powrotny ? !i.tekst.includes('nitka z tyłu') : !i.tekst.includes('nitka z przodu'))), o.map((i) => i.tekst).join('|'));
    const zl = kopia(s); zl.komorki[1][2] = w.start; zl.komorki[2][2] = 1 - w.start; t(`${w.id}: błąd wykryty`, sprawdz(zl).some((u) => u.y === 2));
  }
}
