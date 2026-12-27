// Kalkulator „Ile oczek nabrać?”: suwaki z wymiarami i próbką, wynik jednym zdaniem.
import { el, suwak } from './dom.js';
import { policzRozmiar } from '../model/rozmiar.js';
import { ileOczek, odmien } from '../model/symbole.js';

const cm = (v) => `${Math.round(v)} cm`, razy = (n) => `${n} ${odmien(n, 'raz', 'razy', 'razy')}`;
/** Zwraca element z kalkulatorem. zmiana({ razy, probka, wGore }) woła się po każdym przesunięciu suwaka. */
export function kalkulator(s, zmiana = () => {}) {
  const d = { szer: 30, dl: 100, probka: { ...s.probka }, ...(s.wymiar ?? {}) }, wynik = el('p.wynik-rozmiaru', { 'aria-live': 'polite' }), dod = el('p.info');
  const licz = (pierwszy) => {
    const r = policzRozmiar(s, d);
    wynik.replaceChildren(el('strong', `Nabierz ${ileOczek(r.oczka)}`), r.motyw ? el('span', r.brzeg ? `${razy(r.razy)} motyw po ${ileOczek(r.motyw)} i ${ileOczek(r.brzeg)} na brzegach` : `${razy(r.razy)} motyw po ${ileOczek(r.motyw)}`) : '');
    dod.textContent = `Wyjdzie około ${cm(r.szer)} szerokości. ${s.powt ? `Na ${cm(r.dl)} długości wydziergaj wszystkie rzędy schematu ${razy(r.wGore)} (razem ${r.rzedy} ${odmien(r.rzedy, 'rząd', 'rzędy', 'rzędów')}).` : 'Ten wzór się nie powtarza, więc jego rozmiar zależy tylko od próbki.'}`;
    if (!pierwszy) zmiana({ razy: r.razy, wGore: r.wGore, probka: { ...d.probka }, wymiar: { szer: d.szer, dl: d.dl } });
  };
  const ust = (f) => (v) => { f(v); licz(); }; licz(true);
  return el('div.kalkulator', s.powt ? [suwak('Szerokość', { min: 5, max: 200, wartosc: d.szer, opis: cm, id: 'kalk-szer', onzmiana: ust((v) => { d.szer = v; }) }), suwak('Długość', { min: 5, max: 250, krok: 5, wartosc: d.dl, opis: cm, onzmiana: ust((v) => { d.dl = v; }) })] : '',
    suwak('Oczek na 10 cm', { min: 8, max: 40, wartosc: d.probka.oczka, id: 'kalk-oczka', onzmiana: ust((v) => { d.probka.oczka = v; }) }), suwak('Rzędów na 10 cm', { min: 8, max: 60, wartosc: d.probka.rzedy, onzmiana: ust((v) => { d.probka.rzedy = v; }) }), wynik, dod,
    el('p.podpowiedz', 'Liczbę oczek i rzędów na 10 cm weź z próbki: wydziergaj tym wzorem kawałek około 12 × 12 cm, upierz go, wysusz i dopiero zmierz. Ażur po praniu mocno się rozciąga.'));
}
