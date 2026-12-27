// Łącznik między ekranem a robotnikiem w tle. Gdy przeglądarka nie obsługuje robotników, liczy na miejscu.
export function analizaWTle() {
  let robotnik = null, nr = 0, koniec = false, odebrano = false; const czeka = new Map();
  const naMiejscu = async () => (await import('./analiza-zdjecia.js')).nowaAnaliza(); let zapas = null;
  const przejdzNaMiejsce = () => { if (zapas) return; zapas = naMiejscu(); robotnik?.terminate(); robotnik = null; const l = [...czeka.values()]; czeka.clear(); zapas.then(async (a) => { for (const z of l) try { z.ok(await a[z.co](z.dane)); } catch (e) { z.zle(e); } }); };
  try {
    robotnik = new Worker(new URL('./robotnik.js', import.meta.url), { type: 'module' });
    robotnik.onmessage = ({ data }) => { const z = czeka.get(data.nr); if (!z) return; czeka.delete(data.nr); odebrano = true; if (data.blad) z.zle(new Error(data.blad)); else z.ok(data.wynik); };
    robotnik.onerror = () => { if (!odebrano) przejdzNaMiejsce(); else { for (const z of czeka.values()) z.zle(new Error('Analiza zdjęcia się nie udała.')); czeka.clear(); } };
  } catch { robotnik = null; zapas = naMiejscu(); }
  return {
    async wykonaj(co, dane) {
      if (koniec) throw new Error('Analiza zakończona.');
      if (zapas) { await new Promise((r) => setTimeout(r, 30)); return (await zapas)[co](dane); }
      return new Promise((ok, zle) => { czeka.set(++nr, { co, dane, ok, zle }); robotnik.postMessage({ nr, co, dane }); });
    },
    zakoncz() { koniec = true; robotnik?.terminate(); robotnik = null; czeka.clear(); },
  };
}
