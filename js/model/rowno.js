// Równe rozłożenie dodawanych albo ujmowanych oczek w jednym rzędzie lub okrążeniu.
import { ileOczek, odmien } from './symbole.js';

/**
 * Dzieli rząd na odcinki zwykłych oczek przedzielone zmianami.
 * Rząd: przed pierwszą i po ostatniej zmianie też są oczka. Okrążenie: każda zmiana stoi po swoim odcinku.
 * Zwraca { odcinki, po } albo { blad }.
 */
export function rozloz({ oczek, zmian, ujmij = false, wKolo = false }) {
  if (!(oczek > 0) || !(zmian > 0)) return { blad: 'Wpisz liczby większe od zera.' };
  const zwykle = oczek - (ujmij ? 2 * zmian : 0), ile = wKolo ? zmian : zmian + 1;
  if (zwykle < 0) return { blad: `Z ${ileOczek(oczek)} można w jednym rzędzie ująć najwyżej ${Math.floor(oczek / 2)}.` };
  if (!ujmij && zwykle < ile) return { blad: 'To za dużo dodanych oczek na jeden rząd. Rozłóż je na dwa lub trzy rzędy.' };
  // różnica długości odcinków wynosi najwyżej 1, a dłuższe rozchodzą się równo po całym rzędzie
  const odcinki = Array.from({ length: ile }, (_, i) => Math.floor(((i + 1) * zwykle) / ile) - Math.floor((i * zwykle) / ile));
  return { odcinki, po: oczek + (ujmij ? -zmian : zmian) };
}

/** Opis: „9 prawych, dodaj 1, (10 prawych, dodaj 1) × 3, 10 prawych”. */
export function opisRozlozenia(d) {
  const w = rozloz(d); if (w.blad) return w;
  const ruch = d.ujmij ? '2 razem na prawo' : 'dodaj 1', pr = (n) => (n ? `${n} ${odmien(n, 'prawe', 'prawe', 'prawych')}` : ''), g = [];
  w.odcinki.forEach((n, i) => { const t = [pr(n), i < d.zmian ? ruch : ''].filter(Boolean).join(', '), o = g.at(-1); if (!t) return; if (o?.t === t) o.n++; else g.push({ t, n: 1 }); });
  return { ...w, tekst: g.map((q) => (q.n > 1 ? `(${q.t}) × ${q.n}` : q.t)).join(', ') };
}
