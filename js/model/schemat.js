// Model schematu: zwykłe dane (łatwe do zapisania jako JSON) + funkcje, które na nich działają.
// komorki[y][x]: y = 0 to DOLNY rząd (rząd 1), x = 0 to LEWA krawędź.
// typ 'oczka' -> w kratce jest id symbolu; typ 'kolor' -> numer koloru z palety.
import { SYMBOLE, czyWarkocz, ileOczek } from './symbole.js';

export const LITERY = 'ABCDEFGHIJKLMNOPRSTUWZ';
let licznik = 0;
export const noweId = () => `p${Date.now().toString(36)}${(licznik++).toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;

export function nowySchemat({ nazwa = 'Nowy schemat', typ = 'oczka', w = 12, h = 12, komorki, paleta = [], tylkoPrawa = false, okrazenia = false, powt = null, probka = { oczka: 20, rzedy: 28 }, ...reszta } = {}) {
  const pusta = typ === 'kolor' ? 0 : '|';
  const k = komorki ? komorki.map((r) => [...r]) : Array.from({ length: h }, () => Array(w).fill(pusta));
  return { id: noweId(), wersja: 1, nazwa, typ, w: k[0]?.length ?? w, h: k.length, komorki: k, paleta: paleta.map((p, i) => ({ ...p, litera: LITERY[i] })), tylkoPrawa, okrazenia, powt, probka, ...reszta };
}

/** Schemat z napisów pisanych tak, jak się go widzi: pierwszy napis = górny rząd. */
export function zNapisow(wiersze, opcje = {}) {
  const komorki = [...wiersze].reverse().map((r) => (opcje.typ === 'kolor' ? [...r].map(Number) : [...r]));
  return nowySchemat({ ...opcje, komorki });
}
export const naNapisy = (s) => s.komorki.map((r) => r.join('')).reverse();
export const kopia = (s) => structuredClone(s);

export const nrRzedu = (s, y) => (s.tylkoPrawa ? 2 * y + 1 : y + 1);
/** Czy rząd y przerabia się na prawej stronie robótki (wtedy schemat czyta się od prawej do lewej). */
export const czyPrawa = (s, y) => s.okrazenia || s.tylkoPrawa || y % 2 === 0;
export const liczbaRzedow = (s) => (s.tylkoPrawa ? 2 * s.h : s.h);

/** Szerokość warkocza zaczynającego się w kolumnie x (łącznie z kratkami „_”). */
export function szerokoscWarkocza(rzad, x) { let n = 1; while (rzad[x + n] === '_') n++; return n; }
function poczatekWarkocza(rzad, x) { while (x > 0 && rzad[x] === '_') x--; return x; }

/** Ile oczek rząd zużywa z lewego drutu i ile zostawia na prawym. */
export function oczkaRzedu(rzad, typ = 'oczka') {
  if (typ === 'kolor') return { zuzywa: rzad.length, tworzy: rzad.length };
  let zuzywa = 0, tworzy = 0;
  for (const id of rzad) { zuzywa += SYMBOLE[id]?.zuzywa ?? 1; tworzy += SYMBOLE[id]?.tworzy ?? 1; }
  return { zuzywa, tworzy };
}

/** Zapis kratki z dbałością o warkocze: nadpisanie fragmentu rozbija cały stary warkocz. */
export function ustaw(s, x, y, wartosc, szerokosc = 1) {
  if (x < 0 || y < 0 || x >= s.w || y >= s.h) return false;
  const r = s.komorki[y];
  if (s.typ === 'kolor') { if (r[x] === wartosc) return false; r[x] = wartosc; return true; }
  const n = czyWarkocz(wartosc) ? Math.max(2, szerokosc) : 1;
  if (n > 1) x = Math.max(0, Math.min(x, s.w - n));
  if (n > s.w) return false;
  if (r[x] === wartosc && (n === 1 || szerokoscWarkocza(r, x) === n)) return false;
  for (let i = x; i < x + n; i++) {
    const p = poczatekWarkocza(r, i);
    if (czyWarkocz(r[p])) { const m = szerokoscWarkocza(r, p); for (let j = p; j < p + m; j++) r[j] = '|'; }
  }
  r[x] = wartosc;
  for (let i = 1; i < n; i++) r[x + i] = '_';
  if (s.pewnosc?.[y]) for (let i = x; i < x + n; i++) s.pewnosc[y][i] = 1; // poprawione ręcznie = pewne
  return true;
}

/** Usuwa „osierocone” części warkoczy, np. po wycięciu kolumny. */
export function napraw(s) {
  if (s.typ === 'kolor') return s;
  for (const r of s.komorki) for (let x = 0; x < r.length; x++) {
    if (r[x] === '_' && !czyWarkocz(r[poczatekWarkocza(r, x)])) r[x] = '|';
    if (czyWarkocz(r[x]) && r[x + 1] !== '_') r[x] = '|';
  }
  return s;
}

export function wstawRzad(s, y) {
  s.komorki.splice(y, 0, Array(s.w).fill(s.typ === 'kolor' ? 0 : '|')); s.pewnosc?.splice(y, 0, Array(s.w).fill(1)); s.h++;
  if (s.powt) { if (s.powt.y0 >= y) s.powt.y0++; if (s.powt.y1 >= y) s.powt.y1++; }
}
export function usunRzad(s, y) {
  if (s.h < 2) return; s.komorki.splice(y, 1); s.pewnosc?.splice(y, 1); s.h--; przytnijPowt(s, 'y', y);
}
export function wstawKolumne(s, x) {
  s.komorki.forEach((r) => r.splice(x, 0, s.typ === 'kolor' ? (r[Math.min(x, r.length - 1)] ?? 0) : '|')); s.pewnosc?.forEach((r) => r.splice(x, 0, 1)); s.w++;
  if (s.powt) { if (s.powt.x0 >= x) s.powt.x0++; if (s.powt.x1 >= x) s.powt.x1++; }
  napraw(s);
}
export function usunKolumne(s, x) {
  if (s.w < 2) return; s.komorki.forEach((r) => r.splice(x, 1)); s.pewnosc?.forEach((r) => r.splice(x, 1)); s.w--; przytnijPowt(s, 'x', x); napraw(s);
}
function przytnijPowt(s, os, nr) {
  if (!s.powt) return;
  for (const k of [os + '0', os + '1']) if (s.powt[k] > nr || (k.endsWith('1') && s.powt[k] === nr)) s.powt[k]--;
  if (s.powt[os + '1'] < s.powt[os + '0']) s.powt = null;
}

const LUSTRO = { '/': 's', s: '/', Z: 'S', S: 'Z', l: 'r', r: 'l', L: 'R', R: 'L', G: 'H', H: 'G' };
/** Odbicie rzędu lewo-prawo (zmniejszenia i warkocze zmieniają kierunek). */
export function odbijRzad(rzad, typ = 'oczka') {
  if (typ === 'kolor') return [...rzad].reverse();
  const wynik = [];
  for (let x = 0; x < rzad.length;) {
    const n = czyWarkocz(rzad[x]) ? szerokoscWarkocza(rzad, x) : 1;
    wynik.unshift(LUSTRO[rzad[x]] ?? rzad[x], ...Array(n - 1).fill('_')); x += n;
  }
  return wynik;
}
export function odbij(s) {
  s.komorki = s.komorki.map((r) => odbijRzad(r, s.typ)); s.pewnosc = s.pewnosc?.map((r) => [...r].reverse());
  if (s.powt) { const { x0, x1 } = s.powt; s.powt.x0 = s.w - 1 - x1; s.powt.x1 = s.w - 1 - x0; }
  return s;
}

/** Rząd z sekcją powtórzenia przerobioną `razy` razy. */
export function rozwinRzad(s, y, razy) {
  const r = s.komorki[y]; if (!s.powt) return [...r];
  const { x0, x1 } = s.powt, srodek = r.slice(x0, x1 + 1);
  return [...r.slice(0, x0), ...Array(razy).fill(srodek).flat(), ...r.slice(x1 + 1)];
}

/**
 * Kontrola dziewiarska. Zwraca listę ostrzeżeń { y, tekst, roznica }.
 * Zasada: rząd musi zużyć dokładnie tyle oczek, ile zostawił rząd poprzedni.
 */
/** Kolor nitki, którą w mozaice przerabia się wiersz y. Kolory zmieniają się co wiersz, a pierwszy wiersz jest w kolorze s.mozaika.start. */
export const kolorMozaiki = (s, y) => (y % 2 ? 1 - s.mozaika.start : s.mozaika.start);
/** W mozaice kratkę innego koloru zdejmuje się z poprzedniego rzędu, więc pod nią musi być ten sam kolor. */
function sprawdzMozaike(s) {
  const uwagi = [];
  for (let y = 0; y < s.h; y++) { const zle = s.komorki[y].findIndex((c, x) => c !== kolorMozaiki(s, y) && (y ? s.komorki[y - 1][x] !== c : true)); if (zle >= 0) uwagi.push({ y, roznica: 0, tekst: `Rząd ${nrRzedu(s, y)}: oczka ${s.w - zle} od prawej nie da się zdjąć w tym kolorze, bo pod nim jest inny kolor.` }); }
  return uwagi;
}

export function sprawdz(s) {
  if (s.mozaika) return sprawdzMozaike(s);
  if (s.typ === 'kolor') return [];
  const uwagi = [], licz = s.komorki.map((r) => oczkaRzedu(r));
  for (let y = 1; y < s.h; y++) {
    const jest = licz[y - 1].tworzy, trzeba = licz[y].zuzywa;
    if (jest !== trzeba) uwagi.push({ y, roznica: jest - trzeba, tekst: `Rząd ${nrRzedu(s, y)}: potrzebuje ${ileOczek(trzeba)}, a po poprzednim rzędzie na drucie jest ${ileOczek(jest)}.` });
  }
  if (s.powt) {
    const { x0, x1, y0, y1 } = s.powt;
    s.komorki.forEach((r, y) => {
      if (r[x0] === '_' || r[x1 + 1] === '_') uwagi.push({ y, roznica: 0, tekst: `Rząd ${nrRzedu(s, y)}: granica powtórzenia przecina warkocz.` });
    });
    if (licz[y1].tworzy !== licz[y0].zuzywa && y1 > y0) uwagi.push({ y: y0, roznica: licz[y1].tworzy - licz[y0].zuzywa, tekst: `Powtarzanie rzędów ${nrRzedu(s, y0)}–${nrRzedu(s, y1)}: po ostatnim rzędzie jest ${ileOczek(licz[y1].tworzy)}, a pierwszy potrzebuje ${ileOczek(licz[y0].zuzywa)}.` });
  }
  return uwagi;
}

/** Symbole użyte w schemacie (do legendy), w kolejności ze słownika. */
export function uzyteSymbole(s) {
  if (s.typ === 'kolor') return [];
  const jest = new Set(s.komorki.flat());
  return Object.keys(SYMBOLE).filter((id) => id !== '_' && jest.has(id));
}

/** Najdłuższe odcinki jednego koloru: długa luźna nitka z tyłu żakardu zahacza się o palce. */
export function dlugieNitki(s, limit = 5) {
  const uwagi = [];
  s.komorki.forEach((r, y) => {
    if (new Set(r).size < 2) return;
    let od = 0, naj = 0;
    for (let x = 1; x <= r.length; x++) if (r[x] !== r[od]) { naj = Math.max(naj, x - od); od = x; }
    if (naj > limit) uwagi.push({ y, dlugosc: naj });
  });
  return uwagi;
}
export const koloryRzedu = (s, y) => [...new Set(s.komorki[y])];

/** Historia zmian do „cofnij / ponów”. */
export class Historia {
  constructor(max = 100) { this.max = max; this.wstecz = []; this.wprzod = []; }
  zapisz(s) { this.wstecz.push(JSON.stringify(s)); if (this.wstecz.length > this.max) this.wstecz.shift(); this.wprzod = []; }
  cofnij(s) { if (!this.wstecz.length) return s; this.wprzod.push(JSON.stringify(s)); return JSON.parse(this.wstecz.pop()); }
  ponow(s) { if (!this.wprzod.length) return s; this.wstecz.push(JSON.stringify(s)); return JSON.parse(this.wprzod.pop()); }
}
