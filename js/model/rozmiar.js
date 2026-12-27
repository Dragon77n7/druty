// Ile oczek nabrać i ile razy powtórzyć motyw, żeby robótka miała potrzebny wymiar.
import { oczkaRzedu, liczbaRzedow } from './schemat.js';

/** Oczka potrzebne na początek: motyw = ile oczek ma jedno powtórzenie, brzeg = ile zostaje po bokach. Bez zaznaczonego powtórzenia motyw = 0. */
export function podzialOczek(s) {
  const start = oczkaRzedu(s.komorki[0], s.typ).zuzywa; if (!s.powt) return { motyw: 0, brzeg: start };
  const motyw = oczkaRzedu(s.komorki[0].slice(s.powt.x0, s.powt.x1 + 1), s.typ).zuzywa; return { motyw, brzeg: start - motyw };
}
/** Oczka na drucie po rzędzie y, gdy motyw powtarza się `razy` razy na szerokość. */
export function oczkaPoRzedzie(s, y, razy = 1) {
  const o = (r) => oczkaRzedu(r, s.typ).tworzy, r = s.komorki[y]; return o(r) + (s.powt ? (razy - 1) * o(r.slice(s.powt.x0, s.powt.x1 + 1)) : 0);
}
/** Dobiera liczbę powtórzeń do wymiaru w cm. Próbka: ile oczek i rzędów mieści się w 10 cm. */
export function policzRozmiar(s, { szer, dl, probka }) {
  const { motyw, brzeg } = podzialOczek(s), chce = (szer / 10) * probka.oczka, razy = motyw ? Math.max(1, Math.round((chce - brzeg) / motyw)) : 1, oczka = brzeg + razy * motyw;
  const rz = s.powt ? (s.powt.y1 - s.powt.y0 + 1) * (s.tylkoPrawa ? 2 : 1) : liczbaRzedow(s), poza = liczbaRzedow(s) - rz, rzedy = (dl / 10) * probka.rzedy, wGore = s.powt ? Math.max(1, Math.round((rzedy - poza) / rz)) : 1, wszystkie = poza + wGore * rz;
  return { motyw, brzeg, razy, oczka, szer: (oczka / probka.oczka) * 10, wGore, rzedy: wszystkie, dl: (wszystkie / probka.rzedy) * 10 };
}
