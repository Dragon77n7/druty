// Testy bez przeglądarki: node tests/testy.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M from '../js/model/schemat.js';
import { instrukcje, wierszOpisu, skroc, wstepOpisu } from '../js/model/instrukcje.js';
import { SYMBOLE, CZYNNOSCI, odmien } from '../js/model/symbole.js';
import { WZORY, schematWzoru } from '../js/dane/wzory.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let ok = 0, zle = 0;
export function t(nazwa, warunek, info = '') { if (warunek) ok++; else { zle++; console.log('✗', nazwa, info); } }
const rowne = (nazwa, a, b) => t(nazwa, JSON.stringify(a) === JSON.stringify(b), `\n   jest:   ${JSON.stringify(a)}\n   miało:  ${JSON.stringify(b)}`);

// ── Odmiana i symbole
rowne('odmiana', [1, 2, 4, 5, 12, 22, 25, 101].map((n) => odmien(n, 'a', 'b', 'c')), ['a', 'b', 'b', 'c', 'c', 'b', 'c', 'c']);
for (const [id, s] of Object.entries(SYMBOLE)) for (const k of [s.prawa, s.lewa]) if (k) t(`czynność ${id}/${k}`, CZYNNOSCI[k]);

// ── Schemat → opis
const a = M.zNapisow(['-----', '|o/s|'], {});
rowne('opis prawej strony czyta od prawej do lewej', instrukcje(a)[0].tekst, '1 o. prawe, przeciągnięcie, 2 o. razem na prawo, narzut, 1 o. prawe');
rowne('lewa strona: lewe na schemacie = prawe na drutach', instrukcje(a)[1].tekst, '5 o. prawych');
rowne('liczba oczek w rzędzie', instrukcje(a).map((i) => i.oczka), [5, 5]);
t('pełny wiersz', wierszOpisu(instrukcje(a)[0], a).startsWith('Rząd 1 (prawa strona): 1 o. prawe') && wierszOpisu(instrukcje(a)[0], a).endsWith('[5 oczek]'));
rowne('angielski opis', instrukcje(a, { jezyk: 'en' })[0].tekst, 'k1, ssk, k2tog, yo, k1');
const lewa = M.zNapisow(['|/--', '||||'], {});
rowne('rząd lewej strony czyta od lewej do prawej i odwraca oczka', instrukcje(lewa)[1].tekst, '1 o. lewe, 2 o. razem na lewo, 2 o. prawe');
const tp = M.zNapisow(['-|o/|-'], { tylkoPrawa: true });
rowne('rząd powrotny', instrukcje(tp)[1].tekst, '1 o. prawe, 4 o. lewe, 1 o. prawe');
rowne('numery przy samej prawej stronie', instrukcje(tp).map((i) => i.nr), [1, 2]);
rowne('podwójny narzut: jeden lewy, drugi prawy', instrukcje(M.zNapisow(['/oos'], { tylkoPrawa: true }))[1].tekst, '2 o. lewe, 1 o. prawe, 1 o. lewe');
rowne('rząd powrotny w okrążeniach', instrukcje(M.zNapisow(['-||'], { tylkoPrawa: true, okrazenia: true }))[1].tekst, '2 o. prawe, 1 o. lewe');
rowne('skracanie powtórzeń', instrukcje(M.zNapisow(['o|o|o|'], {}))[0].tekst, '(1 o. prawe, narzut) × 3');
rowne('skróć zostawia pojedyncze', skroc(['a', 'a', 'b']).length, 2);
const p = M.zNapisow(['|o/|'], { powt: { x0: 1, x1: 2, y0: 0, y1: 0 } });
rowne('gwiazdki powtórzenia', instrukcje(p)[0].tekst, '1 o. prawe, *2 o. razem na prawo, narzut*, 1 o. prawe');
rowne('warkocz w opisie', instrukcje(M.zNapisow(['-L___-'], {}))[0].tekst, '1 o. lewe, warkocz z 4 o. w lewo, 1 o. lewe');
rowne('po wędrujących oczkach wracają właściwe oczka', instrukcje(M.zNapisow(['G__H__'], { tylkoPrawa: true }))[1].tekst, '2 o. lewe, 2 o. prawe, 2 o. lewe');
const kol = M.zNapisow(['0011'], { typ: 'kolor', paleta: [{ hex: '#fff' }, { hex: '#000' }] });
rowne('opis kolorów', instrukcje(kol)[0].tekst, '2 o. B, 2 o. A');

// ── Kontrola liczby oczek
rowne('dobry ażur bez uwag', M.sprawdz(M.zNapisow(['|o/|', '||||'], {})).length, 0);
const zlyS = M.zNapisow(['||||', '|oo|', '||||'], {});
rowne('zła liczba oczek wykryta', M.sprawdz(zlyS).map((u) => [u.y, u.roznica]), [[1, 2]]);
const przyb = M.zNapisow(['|||||', '||o||'], {});
rowne('celowe dodanie oczka jest poprawne', M.sprawdz(przyb).length, 0);

// ── Edycja
const e = M.zNapisow(['||||||'], {});
M.ustaw(e, 1, 0, 'L', 4); rowne('wstawienie warkocza', M.naNapisy(e), ['|L___|']);
M.ustaw(e, 3, 0, '-'); rowne('nadpisanie rozbija warkocz', M.naNapisy(e), ['|||-||']);
M.ustaw(e, 5, 0, 'R', 4); rowne('warkocz przy brzegu się mieści', M.naNapisy(e), ['||R___']);
M.usunKolumne(e, 2); t('po usunięciu kolumny nie ma osieroconych części', !M.naNapisy(e)[0].includes('_'));
rowne('odbicie', M.odbijRzad([...'/oL___-']).join(''), '-R___os');
const h = new M.Historia(); let hs = M.zNapisow(['||'], {}); h.zapisz(hs); M.ustaw(hs, 0, 0, 'o'); hs = h.cofnij(hs);
rowne('cofnij', M.naNapisy(hs), ['||']); hs = h.ponow(hs); rowne('ponów', M.naNapisy(hs), ['o|']);

// ── Biblioteka
t('co najmniej 30 wzorów', WZORY.length >= 30, WZORY.length);
t('unikalne id', new Set(WZORY.map((w) => w.id)).size === WZORY.length);
for (const w of WZORY) {
  t(`${w.id}: równe wiersze`, w.wiersze.every((r) => r.length === w.wiersze[0].length), w.wiersze.map((r) => r.length).join());
  const s = schematWzoru(w);
  if (s.typ === 'oczka') t(`${w.id}: znane symbole`, s.komorki.flat().every((c) => SYMBOLE[c]));
  else t(`${w.id}: kolory z palety`, s.komorki.flat().every((c) => s.paleta[c]));
  rowne(`${w.id}: liczba oczek`, M.sprawdz(s).map((u) => u.tekst), []);
  if (s.powt && s.typ === 'oczka') for (const n of [1, 2, 3]) { // przy dowolnej liczbie powtórzeń rachunek musi się zgadzać
    const l = s.komorki.map((_, y) => M.oczkaRzedu(M.rozwinRzad(s, y, n)));
    t(`${w.id}: ${n} powtórzeń`, l.every((x, y) => x.zuzywa === l[(y + l.length - 1) % l.length].tworzy), JSON.stringify(l));
  }
  if (s.typ === 'kolor' && !w.bezPowt && s.mozaika) t(`${w.id}: mozaika łączy się w pionie`, s.h % 2 === 0 && s.komorki[0].every((c) => c === s.mozaika.start));
  for (const i of instrukcje(s)) t(`${w.id}: opis rzędu ${i.nr}`, i.tekst && !/undefined|NaN|\?/.test(i.tekst), i.tekst);
  t(`${w.id}: wstęp`, wstepOpisu(s).startsWith('Nabierz'));
}
for (const plik of ['testy-obraz.mjs', 'testy-dzianie.mjs', 'testy-pliki.mjs', 'testy-szydelko.mjs', 'testy-techniki.mjs']) if (fs.existsSync(path.join(ROOT, 'tests', plik))) await (await import('./' + plik)).default(t, ROOT);

console.log(`${zle ? '✗' : '✓'} ${ok} sprawdzeń dobrych, ${zle} złych`);
process.exitCode = zle ? 1 : 0;
