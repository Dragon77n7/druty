// Szydełko: liczenie oczek, zapis, opisy, wzory z biblioteki i odczyt schematów narysowanych przez aplikację.
import { czytajZapis, przelicz, dobryRzad, opisRzedu, opisSzydelko, powtorzenia, uklad, zFiletu, scal, poprawneSzydelko, wbijany, ksztaltOkr, plaskie } from '../js/model/szydelko.js';
import { WZORY_SZ, zrobSz, bazaSz } from '../js/dane/wzory-szydelko.js';
export default function (t) {
  for (const w of WZORY_SZ) for (const n of [w.min, w.min + 1, w.n, w.n + 3].filter((q) => q <= w.max)) {
    const s = zrobSz(w, n), r = przelicz(s); t(`${w.nazwa}, ${n} powtórzeń: oczka się zgadzają`, r.every(dobryRzad), JSON.stringify(r.map((q, i) => [i, q.bledy, q.zostalo]).filter((q) => q[1].length || q[2])));
    t(`${w.nazwa}, ${n}: szerokość się nie zmienia`, r[0].liczba === bazaSz(w, n)); const u = uklad(s), z = u.rzedy.flatMap((q) => q.znaki); t(`${w.nazwa}, ${n}: rysunek ma wszystkie znaki`, z.every((q) => Number.isFinite(q.x) && Number.isFinite(q.y)) && u.x0 > -4 && u.x1 < s.baza + 4);
    t(`${w.nazwa}, ${n}: poprawny projekt`, poprawneSzydelko(JSON.parse(JSON.stringify(s)))); t(`${w.nazwa}, ${n}: opisy`, opisSzydelko(s).every((q) => q.tekst.length > 8 && !/undefined|NaN/.test(q.tekst)));
  }
  const o = opisRzedu(czytajZapis('z1 ps (p2 5sl= p2 ps)3')); t('opis muszelek', o === '1 oczko łańcuszka na początek; powtórz 3 razy: [ 1 półsłupek, pomiń 2 oczka, 5 słupków w jedno oczko, pomiń 2 oczka ]; 1 półsłupek.', o);
  t('za dużo oczek to błąd', przelicz({ baza: 3, rzedy: [czytajZapis('z1 5ps')] })[1].bledy.length === 1); t('zostają oczka', przelicz({ baza: 6, rzedy: [czytajZapis('z1 5ps')] })[1].zostalo === 1); t('brak łuku', przelicz({ baza: 6, rzedy: [czytajZapis('z1 ps@')] })[1].bledy.length === 1);
  t('scalanie', JSON.stringify(scal(czytajZapis('sl sl sl'))) === '[{"z":"sl","n":3,"jak":"k"}]'); t('filet: 4 kratki', zFiletu([[1, 0, 0, 1]]).baza === 13); t('powtórzenia', powtorzenia(czytajZapis('(o5 p3 ps)4')).razy === 4); t('łańcuszka nie wbijasz', !wbijany('ol') && wbijany('sl'));
  t('złe dane odrzucone', !poprawneSzydelko({ typ: 'szydelko', nazwa: 'x', baza: 4, rzedy: [[{ z: '<img>', n: 1 }]] }));
  // Okrążenia
  for (const ksztalt of ['kolo', 'kula', 'czapka', 'koszyk']) for (const scieg of ['ps', 'sl']) for (const okr of [2, 3, 8, 20]) { const s = { typ: 'szydelko', id: 'x', nazwa: 'x', ...ksztaltOkr({ ksztalt, scieg, okr, scianka: 5 }) }, r = przelicz(s); t(`${ksztalt} ${scieg} ${okr}: oczka się zgadzają`, r.every(dobryRzad), JSON.stringify(r.map((q) => [q.liczba, q.bledy, q.zostalo]))); t(`${ksztalt} ${scieg} ${okr}: poprawny projekt`, poprawneSzydelko(s)); if (ksztalt === 'kolo') t('koło: równy przyrost', r[okr].liczba === okr * (scieg === 'sl' ? 12 : 6) && plaskie(s)); if (ksztalt === 'kula') t('kula kończy się 6 oczkami', r.at(-1).liczba === 6 && r[okr].liczba === 6 * okr); }
  t('okrążenia: opis', /w magiczne kółko/.test(opisSzydelko(ksztaltOkr({ ksztalt: 'kolo' }))[0].tekst));
}
