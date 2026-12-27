// Zamienia schemat na opis słowny, rząd po rzędzie.
import { SYMBOLE, czyWarkocz, podzialWarkocza, tekstCzynnosci, ileOczek } from './symbole.js';
import { kolorMozaiki, czyPrawa, nrRzedu, oczkaRzedu, szerokoscWarkocza } from './schemat.js';

/** Czynności rzędu w kolejności przerabiania. Zwraca [{klucz, x, n}] – x to lewa kratka, n to liczba kratek. */
export function czynnosciRzedu(s, y) {
  const r = s.komorki[y], prawa = czyPrawa(s, y), lista = [];
  if (s.mozaika) { const k = kolorMozaiki(s, y); return r.map((c, x) => ({ klucz: c === k ? 'prawe' : 'zdjT', x, n: 1 })).reverse(); }
  for (let x = 0; x < r.length;) {
    const id = r[x];
    if (s.typ === 'kolor') { lista.push({ klucz: `k:${id}`, x, n: 1 }); x++; continue; }
    if (czyWarkocz(id)) { const n = szerokoscWarkocza(r, x); lista.push({ klucz: `w:${id}${n}`, x, n }); x += n; continue; }
    const sym = SYMBOLE[id];
    const klucz = prawa ? sym.prawa : sym.lewa;
    if (klucz) lista.push({ klucz, x, n: 1 });
    x++;
  }
  return prawa ? lista.reverse() : lista;
}

/**
 * Rząd „powrotny” (parzysty), gdy schemat pokazuje tylko prawą stronę:
 * oczka przerabia się tak, jak wyglądają. Zwraca czynności w kolejności przerabiania.
 */
export function czynnosciPowrotne(s, y) {
  if (s.mozaika) { const k = kolorMozaiki(s, y); return s.komorki[y].map((c, x) => ({ klucz: c === k ? 'lewe' : 'zdjP', x, n: 1 })); }
  const r = s.komorki[y], wyglad = [], gdzie = []; // wygląd kolejnych oczek (od lewej na schemacie): 'k' albo 'p'
  for (let x = 0; x < r.length; x++) {
    const id = r[x], x0 = x; while (gdzie.length < wyglad.length) gdzie.push(x0 - 1);
    if (czyWarkocz(id)) {
      const n = szerokoscWarkocza(r, x), { wierzch, spod } = podzialWarkocza(n);
      if (id === 'G') wyglad.push(...Array(wierzch).fill('k'), ...Array(spod).fill('p'));
      else if (id === 'H') wyglad.push(...Array(spod).fill('p'), ...Array(wierzch).fill('k'));
      else wyglad.push(...Array(n).fill('k'));
      x += n - 1; continue;
    }
    if (id === 'o' && r[x - 1] === 'o' && wyglad.at(-1) === 'k') { wyglad.push('p'); continue; } // dwa narzuty obok siebie: jeden lewy, drugi prawy
    wyglad.push(...Array(SYMBOLE[id].tworzy).fill(SYMBOLE[id].wyglad));
  }
  while (gdzie.length < wyglad.length) gdzie.push(r.length - 1);
  const klucze = wyglad.map((w) => (s.okrazenia ? (w === 'k' ? 'prawe' : 'lewe') : (w === 'k' ? 'lewe' : 'prawe')));
  const l = klucze.map((klucz, i) => ({ klucz, x: gdzie[i], n: 1 })); return s.okrazenia ? l.reverse() : l;
}

/** Skraca listę: łączy takie same czynności, a potem szuka powtarzających się grup. */
export function skroc(klucze) {
  const grupy = [];
  for (const k of klucze) { const o = grupy.at(-1); if (o && o.klucz === k) o.n++; else grupy.push({ klucz: k, n: 1 }); }
  const rowne = (i, j, d) => { for (let t = 0; t < d; t++) if (grupy[i + t]?.klucz !== grupy[j + t]?.klucz || grupy[i + t].n !== grupy[j + t].n) return false; return true; };
  const wynik = [];
  for (let i = 0; i < grupy.length;) {
    let naj = null;
    for (let d = 2; d <= (grupy.length - i) / 2; d++) {
      let razy = 1; while (i + (razy + 1) * d <= grupy.length && rowne(i, i + razy * d, d)) razy++;
      const zysk = (razy - 1) * d; if (razy > 1 && zysk >= 2 && (!naj || zysk > naj.zysk)) naj = { d, razy, zysk };
    }
    if (naj) { wynik.push({ grupa: grupy.slice(i, i + naj.d), razy: naj.razy }); i += naj.d * naj.razy; } else wynik.push(grupy[i++]);
  }
  return wynik;
}

function tekst(klucze, jezyk, paleta) {
  const jeden = (g) => tekstCzynnosci(g.klucz, g.n, jezyk, paleta);
  return skroc(klucze).map((g) => (g.grupa
    ? (jezyk === 'en' ? `[${g.grupa.map(jeden).join(', ')}] ${g.razy} times` : `(${g.grupa.map(jeden).join(', ')}) × ${g.razy}`)
    : jeden(g))).join(', ');
}

/** Pełny opis. Zwraca [{ nr, y, powrotny, prawa, tekst, oczka }]. y = rząd schematu, którego dotyczy. */
export function instrukcje(s, { jezyk = 'pl' } = {}) {
  const wynik = [], en = jezyk === 'en';
  for (let y = 0; y < s.h; y++) {
    const lista = czynnosciRzedu(s, y);
    let t;
    const zGwiazdkami = (lista, prawa) => {
      const { x0, x1 } = s.powt;
      const lewy = lista.filter((c) => c.x < x0), srodek = lista.filter((c) => c.x >= x0 && c.x <= x1), prawy = lista.filter((c) => c.x > x1);
      const [pocz, kon] = prawa ? [prawy, lewy] : [lewy, prawy], k = (l) => tekst(l.map((c) => c.klucz), jezyk, s.paleta);
      return [pocz.length && k(pocz), srodek.length && `*${k(srodek)}*`, kon.length && k(kon)].filter(Boolean).join(', ');
    }, boki = s.powt && (s.powt.x0 > 0 || s.powt.x1 < s.w - 1);
    if (boki) t = zGwiazdkami(lista, czyPrawa(s, y)); else t = tekst(lista.map((c) => c.klucz), jezyk, s.paleta);
    const oczka = oczkaRzedu(s.komorki[y], s.typ).tworzy, kolor = s.mozaika ? s.paleta[kolorMozaiki(s, y)].litera : null; if (kolor) t = `${en ? 'colour' : 'kolor'} ${kolor}: ${t}`;
    wynik.push({ nr: nrRzedu(s, y), y, powrotny: false, prawa: czyPrawa(s, y), kolor, tekst: t || (en ? 'nothing' : 'nic'), oczka });
    if (s.tylkoPrawa) {
      const wracam = czynnosciPowrotne(s, y), klucze = wracam.map((c) => c.klucz), pocz = kolor ? `${en ? 'colour' : 'kolor'} ${kolor}: ` : '', jedno = new Set(klucze).size === 1;
      const jak = klucze[0] === 'lewe' ? ['wszystkie oczka na lewo', 'purl all sts'] : ['wszystkie oczka na prawo', 'knit all sts'];
      wynik.push({ nr: nrRzedu(s, y) + 1, y, powrotny: true, prawa: !!s.okrazenia, oczka, kolor,
        tekst: pocz + (jedno ? jak[en ? 1 : 0] : boki ? zGwiazdkami(wracam, !!s.okrazenia) : tekst(klucze, jezyk, s.paleta)) });
    }
  }
  return wynik;
}

/** Wiersz w postaci „Rząd 1 (prawa strona): …  [21 oczek]”. */
export function wierszOpisu(i, s, jezyk = 'pl') {
  if (jezyk === 'en') return `${s.okrazenia ? 'Rnd' : 'Row'} ${i.nr}${s.okrazenia ? '' : i.prawa ? ' (RS)' : ' (WS)'}: ${i.tekst}. [${i.oczka} sts]`;
  return `${s.okrazenia ? 'Okrążenie' : 'Rząd'} ${i.nr}${s.okrazenia ? '' : i.prawa ? ' (prawa strona)' : ' (lewa strona)'}: ${i.tekst}. [${ileOczek(i.oczka)}]`;
}

/** Zdanie o tym, ile oczek nabrać i co powtarzać. */
export function wstepOpisu(s) {
  const start = oczkaRzedu(s.komorki[0], s.typ).zuzywa, zdania = [];
  if (s.powt && (s.powt.x0 > 0 || s.powt.x1 < s.w - 1)) {
    const n = oczkaRzedu(s.komorki[0].slice(s.powt.x0, s.powt.x1 + 1), s.typ).zuzywa;
    zdania.push(`Nabierz ${ileOczek(start)}. Chcesz szerzej? Dodawaj po ${ileOczek(n)} na każde kolejne powtórzenie (fragment między gwiazdkami *…*).`);
  } else if (s.powt) zdania.push(`Nabierz ${ileOczek(start)} albo dowolną wielokrotność tej liczby i powtarzaj cały rząd.`);
  else zdania.push(`Nabierz ${ileOczek(start)}.`);
  if (s.powt && s.powt.y1 > s.powt.y0) zdania.push(`Powtarzaj rzędy ${nrRzedu(s, s.powt.y0)}–${nrRzedu(s, s.powt.y1) + (s.tylkoPrawa ? 1 : 0)}.`);
  if (s.mozaika) zdania.push(`Kolor zmieniaj co dwa rzędy. Zacznij kolorem ${s.paleta[s.mozaika.start].litera}. Oczka zdejmuj jak do lewego.`);
  else if (s.typ === 'kolor') zdania.push(s.okrazenia ? 'Przerabiaj wszystko na prawo, zmieniając kolory według opisu.' : 'Rzędy nieparzyste przerabiaj na prawo, parzyste na lewo, zmieniając kolory według opisu.');
  return zdania.join(' ');
}
