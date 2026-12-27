// Jedna analiza zdjęcia dzianiny krok po kroku. Wyniki to zwykłe dane (bez funkcji), więc można je przesłać z robotnika do ekranu.
import { czytajSchemat } from './czytaj-schemat.js';
import { czytajSzydelko } from './czytaj-szydelko.js';
import { znajdzSiatke, rozpoznaj, przelaczDziurke, ustawDziurki } from './analiza.js';
import { podobneFaktury } from './motyw-faktury.js';
import { obroc } from './geometria.js';
import { podobneWzory } from './podobne.js';

export function nowaAnaliza() {
  let siatka = null, zlecenie = 0, ostatni = null;
  const opis = () => ({ rodzaj: siatka.rodzaj, w: siatka.w, h: siatka.h, dziurki: siatka.dziurki.map((d) => ({ ...d })) });
  return {
    /** Szuka dziurek i liczy, ile oczek i rzędów jest na zdjęciu. */
    siatka({ img, opcje }) {
      siatka = znajdzSiatke(img, opcje); const n = siatka.nachylenie ?? 0; if (Math.abs(n) < 0.012 || Math.abs(n) > 0.12) return opis();
      // krzywo zrobione zdjęcie: obracamy je tak, żeby rzędy leżały poziomo, i szukamy jeszcze raz
      const prosty = obroc(img, n), s = znajdzSiatke(prosty, opcje); if (s.rodzaj !== 'azur' || Math.abs(s.nachylenie) >= Math.abs(n)) return opis(); siatka = s; return { ...opis(), img: prosty };
    },
    /** Dotknięcie zdjęcia w punkcie (x, y): dodaje albo usuwa dziurkę. */
    przelacz({ x, y }) { const co = przelaczDziurke(siatka, x, y); return { ...opis(), co }; },
    /** Przywraca listę dziurek (cofanie). */
    dziurki({ lista }) { ustawDziurki(siatka, lista); return opis(); },
    /** Układa schemat. srodkiX[kolumna] i srodkiY[rząd][kolumna] to środki kratek na zdjęciu. */
    rozpoznaj(opcje) { const { srX, srY, ...o } = rozpoznaj(siatka, opcje); ostatni = o.komorki; const srodkiX = Array.from({ length: o.w }, (_, x) => srX(x)); return { ...o, srodkiX, srodkiY: Array.from({ length: o.h }, (_, y) => srodkiX.map((x) => srY(y, x))) }; },
    /** Podobne wzory z biblioteki; nowe zlecenie przerywa poprzednie. Identyfikatory zamiast całych wzorów. */
    async podobne() {
      const nr = ++zlecenie; if (siatka.rodzaj === 'faktura') return podobneFaktury(ostatni).map(({ wzor, ocena }) => ({ id: wzor.id, ocena }));
      const l = await podobneWzory(siatka.dziurki, siatka.war.w, siatka.war.h, { przerwij: () => nr !== zlecenie }); return l && l.map(({ wzor, ocena, punkty }) => ({ id: wzor.id, ocena, punkty }));
    },
    przerwij() { zlecenie++; },
    /** Czyta narysowany schemat (kratki ze znakami). */
    schemat({ img, opcje }) { return czytajSchemat(img, opcje); },
    /** Czyta schemat szydełkowy (kółka, krzyżyki, słupki). */
    szydelko({ img }) { return czytajSzydelko(img); },
  };
}
