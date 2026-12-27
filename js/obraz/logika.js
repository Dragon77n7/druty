// Logika dziewiarska: każdy narzut (+1 oczko) musi mieć w rzędzie zmniejszenie (−1), inaczej liczba oczek ucieka.
import { SYMBOLE } from '../model/symbole.js';
import { oczkaRzedu, sprawdz } from '../model/schemat.js';

/**
 * Dokłada zmniejszenia do narzutów w jednym rzędzie.
 * kierunek[x] = −1 gdy ciąg dziurek wędruje w lewo (ku górze), +1 gdy w prawo, 0 gdy nie wiadomo.
 * nachylenie(x) = −1…1: jak mocno faktura w kratce pochyla się w lewo / w prawo (opcjonalnie, ze zdjęcia).
 * Zwraca { rzad, pewnosc, brakuje } – brakuje > 0, gdy zabrakło miejsca.
 */
export function dolozZmniejszenia(rzad, pewnosc, { kierunek = [], nachylenie = () => 0, os = null, ile = Infinity, osie = null } = {}) {
  const r = [...rzad], p = [...pewnosc], n = r.length, wolne = (x) => x >= 0 && x < n && r[x] === '|';
  let potrzeba = Math.min(ile, oczkaRzedu(r).tworzy - oczkaRzedu(r).zuzywa);
  const obsluzone = new Set();
  // zmniejszenia, które już są, przypisz do najbliższych narzutów
  const narzuty = r.flatMap((c, x) => (c === 'o' ? [x] : []));
  r.forEach((c, x) => { let m = (SYMBOLE[c]?.zuzywa ?? 1) - (SYMBOLE[c]?.tworzy ?? 1); while (m-- > 0) { const b = narzuty.filter((o) => !obsluzone.has(o)).sort((a, b2) => Math.abs(a - x) - Math.abs(b2 - x))[0]; if (b !== undefined) obsluzone.add(b); } });
  // 1. „narzut, oczko, narzut” na osi wzoru albo w pionowej kolumnie → 3 oczka razem w środku
  for (const x of narzuty) if (potrzeba >= 2 && r[x + 2] === 'o' && wolne(x + 1) && !obsluzone.has(x) && !obsluzone.has(x + 2) && (osie ? osie(x + 1) || (!kierunek[x] && !kierunek[x + 2]) : os === null ? !kierunek[x] && !kierunek[x + 2] : Math.abs(x + 1 - os) < 0.6)) {
    r[x + 1] = 'A'; p[x + 1] = 0.55; obsluzone.add(x); obsluzone.add(x + 2); potrzeba -= 2;
  }
  // 2. pozostałe: zmniejszenie obok narzutu, po stronie, w którą wędruje ciąg dziurek
  for (const x of narzuty) {
    if (potrzeba <= 0) break; if (obsluzone.has(x)) continue;
    const k = kierunek[x] || (os === null ? 0 : Math.sign(x - os)) || -1;
    const opcje = [[x - 1, 's'], [x + 1, '/'], [x + 1, 's'], [x - 1, '/']].map(([c, z]) => {
      const zgodne = (z === 's') === (c < x), lean = z === 's' ? -1 : 1;
      let o = zgodne ? (lean === k ? 1 : 0.35) : (lean === k ? 0.1 : 0.4); o += 0.35 * lean * (nachylenie(c) || 0);
      const zloz = (r[c] === '/' && z === 's') || (r[c] === 's' && z === '/');
      return { c, z, o: wolne(c) ? o : zloz ? o - 0.1 : -9, zloz };
    }).sort((a, b) => b.o - a.o);
    let w = opcje[0];
    if (w.o < -5) { let d = 2; while (d < n && !wolne(x - d) && !wolne(x + d)) d++; if (d >= n) continue; const c = wolne(x + k * d) ? x + k * d : wolne(x - d) ? x - d : x + d; w = { c, z: c < x ? 's' : '/', o: 0 }; }
    r[w.c] = w.zloz ? 'A' : w.z; p[w.c] = Math.max(0.2, Math.min(0.6, 0.25 + 0.3 * (w.o - (opcje[1]?.o > -5 ? opcje[1].o : 0)))); potrzeba--; obsluzone.add(x);
  }
  return { rzad: r, pewnosc: p, brakuje: Math.max(0, potrzeba) };
}

/** Dokąd wędrują dziurki: porównuje z najbliższym narzutem w rzędzie wyżej i niżej. */
export function kierunki(komorki, y) {
  const wyn = Array(komorki[y].length).fill(0), blisko = (r, x) => { if (!r) return null; for (const d of [0, 1, -1, 2, -2]) if (r[x + d] === 'o') return d; return null; };
  komorki[y].forEach((c, x) => { if (c !== 'o') return; const g = blisko(komorki[y + 1], x), d = blisko(komorki[y - 1], x); wyn[x] = Math.sign((g ?? 0) - (d ?? 0)); });
  return wyn;
}

/** Automatyczna poprawka: rusza tylko rzędy, w których rachunek się nie zgadza. Zwraca numery zmienionych rzędów. */
export function wyrownaj(s) {
  const zmienione = new Set(), zle = new Set(sprawdz(s).flatMap((u) => [u.y, u.y - 1]).filter((y) => y >= 0));
  s.pewnosc ??= s.komorki.map((r) => r.map(() => 1));
  for (const y of zle) {
    const { zuzywa, tworzy } = oczkaRzedu(s.komorki[y]); let d = tworzy - zuzywa;
    if (d > 0) {
      const w = dolozZmniejszenia(s.komorki[y], s.pewnosc[y], { kierunek: kierunki(s.komorki, y), os: null });
      if (w.rzad.join() !== s.komorki[y].join()) { s.komorki[y] = w.rzad; s.pewnosc[y] = w.pewnosc; zmienione.add(y); }
    } else while (d < 0) {
      // za dużo zmniejszeń: najmniej pewne zamieniamy na zwykłe oczko
      const kand = s.komorki[y].map((c, x) => ({ c, x, m: (SYMBOLE[c]?.zuzywa ?? 1) - (SYMBOLE[c]?.tworzy ?? 1) })).filter((k) => k.m > 0 && k.m <= -d).sort((a, b) => s.pewnosc[y][a.x] - s.pewnosc[y][b.x])[0];
      if (!kand) break; s.komorki[y][kand.x] = '|'; s.pewnosc[y][kand.x] = 0.4; d += kand.m; zmienione.add(y);
    }
  }
  return [...zmienione].sort((a, b) => a - b);
}
