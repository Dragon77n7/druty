// Szuka w bibliotece ażuru, którego dziurki układają się tak jak na zdjęciu (także w innym rozmiarze motywu).
import { WZORY, ODMIANY, schematWzoru } from '../dane/wzory.js';
import { dopasujWzor } from './porownaj-wzory.js';

const jednostka = (w) => { const s = schematWzoru(w); return s.komorki.map((r) => r.slice(s.powt.x0, s.powt.x1 + 1)); };
export const KANDYDACI = [...WZORY.filter((w) => w.kat === 'azur' && !w.bezPowt && w.tp && !w.nowy), ...ODMIANY];

/**
 * Zwraca do `ile` wzorów [{ wzor, ocena 0–1, punkty }], z każdej rodziny najlepszy rozmiar. punkty = gdzie na zdjęciu wypadają dziurki wzoru (px).
 * Liczy po jednym wzorze i oddaje sterowanie przeglądarce, żeby ekran się nie zacinał. `przerwij()` zwraca true, gdy wynik nie jest już potrzebny.
 */
export async function podobneWzory(dz, W, H, { ile = 3, prog = 0.45, przerwij = () => false } = {}) {
  if (dz.length < 8) return []; const rodziny = new Map();
  for (const wzor of KANDYDACI) {
    await new Promise((r) => setTimeout(r)); if (przerwij()) return null; const w = dopasujWzor(jednostka(wzor), dz, W, H); if (w.ocena < prog) continue;
    const id = wzor.bazowy ?? wzor.id, st = rodziny.get(id), punkty = w.chmura.map(([x, y]) => w.na(x, y)).filter(([x, y]) => x > 0 && y > 0 && x < W && y < H); if (!st || w.ocena > st.ocena) rodziny.set(id, { wzor, ocena: w.ocena, punkty });
  }
  return [...rodziny.values()].sort((a, b) => b.ocena - a.ocena).slice(0, ile);
}
