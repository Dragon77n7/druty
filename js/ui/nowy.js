// Ekrany tworzenia: wybór trybu, zdjęcie → kolory (A), zdjęcie dzianiny → ażur/faktura (B), pusty schemat.
import { el, suwak, wybor, przelacznik, opoznij, powiedz } from './dom.js';
import { wczytajZdjecie, piksele, kadrowanie, wybierakZdjecia, rogiProstokata } from './kadr.js';
import { wyprostuj, znajdzDzianine, znajdzKartke } from '../obraz/geometria.js';
import { naKolory, ileRzedow, nazwaKoloru } from '../obraz/kolor.js';
import { pokazPropozycje } from './propozycja.js';
import { ekranCzytajSz, ekranObrazekSz } from './szydelko-foto.js';
import { ekranOkrazenia, obrazOkr } from './okrazenia.js';
import { pustySzydelko } from './szydelko.js';
import { nowySzydelko, ksztaltOkr } from '../model/szydelko.js';
import { obrazSzydelka } from './szydelko-rys.js';
import { wzorSz, zrobSz } from '../dane/wzory-szydelko.js';
import { pokazOdczyt } from './odczyt.js';
import { nowySchemat, dlugieNitki } from '../model/schemat.js';
import { ileOczek, odmien } from '../model/symbole.js';
import { obrazDzianiny, obrazSchematu } from './rysuj.js';
import { zapiszProjekt } from '../magazyn.js';

const idz = (h) => { location.hash = h; };
export { ekranOkrazenia, ekranCzytajSz, ekranObrazekSz };
export function ekranNowy() {
  const karta = (href, tyt, op, rys) => el('a.wybor-trybu', { href }, rys, el('span', el('strong', tyt), el('span', op)));
  const mini = (w, typ, pal) => { const s = nowySchemat({ typ, paleta: pal, komorki: [...w].reverse().map((r) => [...r].map((c) => (typ === 'kolor' ? +c : c))) }); return obrazSchematu(s, { k: 13, numery: false }); };
  return el('main.ekran', el('h1', 'Nowy schemat'), el('h2', 'Na druty'),
    karta('#/nowy/kolor', 'Obrazek na wzór kolorowy', 'Zdjęcie, rysunek albo logo zamieni się w kolorową kratkę do żakardu lub intarsji.', mini(['0100010', '1110111', '1111111', '0111110', '0011100', '0001000'], 'kolor', [{ hex: '#fbeef0' }, { hex: '#c22f4e' }])),
    karta('#/nowy/dzianina', 'Zdjęcie dzianiny na schemat', 'Aplikacja odszuka dziurki i oczka, zaproponuje schemat, a poprawki zrobisz palcem.', mini(['||oAo||', '|o/|so|', 'o/|||so'], 'oczka')),
    karta('#/nowy/schemat', 'Zdjęcie schematu', 'Masz schemat na kartce albo w gazecie? Aplikacja przeczyta kratki i poprowadzi Cię rząd po rzędzie.', mini(['o|/-s|o', '|o/-so|', '||/-s||'], 'oczka')),
    karta('#/nowy/pusty', 'Pusty schemat', 'Narysuj własny wzór od zera, kratka po kratce.', mini(['|||||||', '|||||||', '|||||||'], 'oczka')),
    el('h2', 'Na szydełko'),
    karta('#/nowy/szydelko', 'Zdjęcie schematu na szydełko', 'Kółka, krzyżyki i słupki z rysunku zamienią się w instrukcję rząd po rzędzie.', obrazSzydelka(zrobSz(wzorSz('sz-muszelki'), 2, 3), { k: 9, numery: false })),
    karta('#/nowy/obrazek-szydelko', 'Obrazek na szydełko', 'Zdjęcie albo rysunek zamieni się w siatkę z pełnych kratek albo w kolorowe półsłupki.', obrazSzydelka(zrobSz(wzorSz('sz-serce')), { k: 4, numery: false, tryb: 'wloczka', kolor: '#efe6d2' })),
    karta('#/nowy/okrazenia', 'Koło, kula, czapka, koszyk', 'Podaj wielkość, a dostaniesz opis okrążenie po okrążeniu.', obrazOkr(ksztaltOkr({ ksztalt: 'kolo', okr: 5 }), { k: 9, numery: false })),
    karta('#/nowy/pusty-szydelko', 'Własny wzór na szydełko', 'Ułóż rzędy samodzielnie, a aplikacja policzy oczka.', obrazSzydelka(nowySzydelko({ ...pustySzydelko() }), { k: 9, numery: false })));
}

export async function ekranPustySz() { const s = nowySzydelko({ nazwa: 'Mój wzór na szydełko', ...pustySzydelko() }); await zapiszProjekt(s); history.replaceState(null, '', `#/szedytor/${s.id}`); return (await import('./szydelko.js')).ekranEdytorSz(s.id); }
export function ekranPusty() {
  let typ = 'oczka', w = 20, h = 20;
  return el('main.ekran', el('h1', 'Pusty schemat'), wybor('Rodzaj', [['oczka', 'Oczka (ażur, warkocze)'], ['kolor', 'Kolory']], typ, (v) => { typ = v; }),
    suwak('Szerokość', { min: 2, max: 120, wartosc: w, opis: ileOczek, onzmiana: (v) => { w = v; } }), suwak('Wysokość', { min: 2, max: 150, wartosc: h, opis: (v) => `${v} ${odmien(v, 'rząd', 'rzędy', 'rzędów')}`, onzmiana: (v) => { h = v; } }),
    el('button.duzy', { type: 'button', onclick: async () => { const s = nowySchemat({ typ, w, h, nazwa: typ === 'kolor' ? 'Mój wzór kolorowy' : 'Mój wzór', paleta: typ === 'kolor' ? ['#f7f3ea', '#b3305a', '#2f6b5e'].map((hex) => ({ hex, nazwa: nazwaKoloru(hex) })) : [] }); await zapiszProjekt(s); idz(`#/edytor/${s.id}`); } }, 'Zacznij rysować'));
}

// ───────────── Tryb A ─────────────
export function ekranKolor() {
  const kor = el('main.ekran'), o = { szer: 40, kolory: 4, czysc: 1, symetria: 'brak', jasnosc: 0, kontrast: 0, probka: { oczka: 20, rzedy: 28 } }; let zdj = null, kadr = null, wynik = null, widok = 'schemat';
  const poka = el('div.podglad-pole'), info = el('p.info', { 'aria-live': 'polite' }), paletaEl = el('div.paleta-edycja');
  const przelicz = opoznij(() => {
    if (!zdj) return; const R = kadr.rogi(), x = R[0][0], y = R[0][1], w = Math.max(4, Math.round(R[2][0] - x)), h = Math.max(4, Math.round(R[2][1] - y)), img = zdj.getContext('2d', { willReadFrequently: true }).getImageData(Math.round(x), Math.round(y), w, h);
    const r = naKolory(img, o); wynik = nowySchemat({ typ: 'kolor', nazwa: 'Wzór ze zdjęcia', komorki: r.komorki, paleta: r.paleta, probka: { ...o.probka } }); pokaz(); malujPalete();
  }, 60);
  const pokaz = () => {
    if (!wynik) return; const c = widok === 'schemat' ? obrazSchematu(wynik, { k: Math.max(5, Math.min(24, Math.floor(1100 / wynik.w))) }) : obrazDzianiny(wynik, { oczko: Math.max(6, Math.min(26, Math.floor(1000 / wynik.w))) }); c.classList.add('wynik'); poka.replaceChildren(c);
    const cm = (v) => `${v.toFixed(0)} cm`, nit = dlugieNitki(wynik), max = Math.max(...wynik.komorki.map((r) => new Set(r).size));
    info.replaceChildren(`${ileOczek(wynik.w)} × ${wynik.h} ${odmien(wynik.h, 'rząd', 'rzędy', 'rzędów')}, czyli około ${cm((wynik.w / o.probka.oczka) * 10)} × ${cm((wynik.h / o.probka.rzedy) * 10)}. `, max > 2 || nit.length > wynik.h * 0.3 ? 'Ten obrazek lepiej zrobić intarsją: każda plama koloru ma własny kłębek.' : 'Ten obrazek nadaje się na żakard: dwa kolory w rzędzie prowadzone razem.');
  };
  const malujPalete = () => paletaEl.replaceChildren(...wynik.paleta.map((p) => {
    const opis = el('span', `${p.litera} ${p.nazwa}`);
    return el('label.barwa', el('input', { type: 'color', value: p.hex, 'aria-label': `Kolor ${p.litera}`, oninput: (e) => { p.hex = e.target.value; p.nazwa = nazwaKoloru(p.hex); opis.textContent = `${p.litera} ${p.nazwa}`; pokaz(); } }), opis);
  }));
  const start = async (plik) => {
    try { zdj = await wczytajZdjecie(plik); } catch (e) { powiedz(e.message); return; }
    kadr = kadrowanie(zdj, rogiProstokata({ x: 0, y: 0, w: zdj.width, h: zdj.height }), { prostokat: true, onzmiana: przelicz });
    kor.replaceChildren(el('h1', 'Obrazek na wzór kolorowy'), el('div.dwie', el('div',
      el('details', { open: false }, el('summary', 'Przytnij zdjęcie'), kadr),
      suwak('Szerokość', { min: 8, max: 150, wartosc: o.szer, id: 'szer', opis: ileOczek, onzmiana: (v) => { o.szer = v; przelicz(); } }),
      suwak('Liczba kolorów', { min: 2, max: 10, wartosc: o.kolory, id: 'kolory', onzmiana: (v) => { o.kolory = v; przelicz(); } }),
      suwak('Usuwanie plamek', { min: 0, max: 8, wartosc: o.czysc, id: 'czysc', opis: (v) => (v ? `do ${v} ${odmien(v, 'oczka', 'oczek', 'oczek')}` : 'wyłączone'), onzmiana: (v) => { o.czysc = v; przelicz(); } }),
      wybor('Symetria', [['brak', 'Brak'], ['lewo', 'Z lewej'], ['prawo', 'Z prawej'], ['gora', 'Z góry'], ['czworo', 'Cztery strony']], 'brak', (v) => { o.symetria = v; przelicz(); }),
      el('details', el('summary', 'Próbka i wygląd zdjęcia'), el('p.podpowiedz', 'Oczko jest szersze niż wyższe. Zrób próbkę 10 × 10 cm i policz, ile masz oczek i rzędów, a obrazek nie wyjdzie spłaszczony. Zwykle próbka jest też podana na etykiecie włóczki.'),
        suwak('Oczek na 10 cm', { min: 8, max: 40, wartosc: 20, onzmiana: (v) => { o.probka.oczka = v; przelicz(); } }), suwak('Rzędów na 10 cm', { min: 8, max: 60, wartosc: 28, onzmiana: (v) => { o.probka.rzedy = v; przelicz(); } }),
        suwak('Jasność', { min: -60, max: 60, krok: 5, wartosc: 0, onzmiana: (v) => { o.jasnosc = v; przelicz(); } }), suwak('Kontrast', { min: -50, max: 100, krok: 5, wartosc: 0, onzmiana: (v) => { o.kontrast = v; przelicz(); } }))),
    el('div.lepkie', wybor('Podgląd', [['schemat', 'Schemat'], ['dzianina', 'Jak dzianina']], widok, (v) => { widok = v; pokaz(); }), poka, info, paletaEl,
      el('button.duzy#zapisz-kolor', { type: 'button', onclick: async () => { if (!wynik) return; await zapiszProjekt(wynik); idz(`#/edytor/${wynik.id}`); } }, 'Otwórz w edytorze'))));
    przelicz();
  };
  kor.append(el('h1', 'Obrazek na wzór kolorowy'), el('p', 'Najlepiej działają proste obrazki z wyraźnymi kolorami: serce, logo, zwierzę na gładkim tle.'), wybierakZdjecia(start)); kor.start = start; return kor;
}

// ───────────── Tryb B ─────────────
export function ekranDzianina() {
  const kor = el('main.ekran'); let zdj, kadr, kartka = false; const opcje = { rodzaj: 'auto', czulosc: 0.5, symetria: 'auto' };
  const start = async (plik) => {
    try { zdj = await wczytajZdjecie(plik); } catch (e) { powiedz(e.message); return; }
    const z = znajdzDzianine(piksele(zdj)); kartka = !!znajdzKartke(piksele(zdj)); const m = Math.min(zdj.width, zdj.height) * 0.08; krokKadr(z ? rogiProstokata(z) : rogiProstokata({ x: m, y: m, w: zdj.width - 2 * m, h: zdj.height - 2 * m }), !!z);
  };
  const krokKadr = (rogi, znal) => {
    kadr = kadrowanie(zdj, rogi);
    kor.replaceChildren(el('h1', 'Zaznacz dzianinę'), el('p', `${znal ? 'Tu widzę dzianinę. Popraw rogi, jeśli trzeba.' : 'Przeciągnij rogi tak, żeby w ramce była tylko dzianina.'} Najlepiej, gdy wzór powtarza się w ramce co najmniej dwa razy.`),
      kartka ? el('div.wazne', el('p', 'Wygląda na to, że na zdjęciu jest też narysowany schemat. Odczytanie go da dużo pewniejszy wynik niż zgadywanie z dzianiny.'), el('button#jest-schemat', { type: 'button', onclick: () => { przekazane = zdj; idz('#/nowy/schemat'); } }, 'Przeczytaj schemat')) : '',
      kadr, el('details', el('summary', 'Jak dobrze zaznaczyć?'), el('ul.wskazowki', el('li', 'Dół ramki ma leżeć tam, gdzie zaczyna się robótka.'), el('li', 'Omiń palce, druty, napisy i tło.'), el('li', 'Dzianina jest pochyła? Ustaw rogi wzdłuż rzędów, a aplikacja ją wyprostuje.'), el('li', 'Zaznacz co najmniej dwa powtórzenia wzoru na szerokość i na wysokość. Aplikacja je porówna i uśredni.'))), el('div.rzad-przyciskow', el('button.duzy#analizuj', { type: 'button', onclick: (e) => { e.target.disabled = true; e.target.textContent = 'Szukam oczek…'; setTimeout(() => { try { pokazPropozycje(kor, wyprostuj(piksele(zdj), kadr.rogi(), 640), opcje, () => krokKadr(kadr.rogi(), false)); window.scrollTo(0, 0); } catch (err) { console.error(err); powiedz('Nie udało się przeanalizować tego fragmentu. Zaznacz większy.'); e.target.disabled = false; e.target.textContent = 'Szukaj oczek'; } }, 40); } }, 'Szukaj oczek'), el('button.duzy.cichy', { type: 'button', onclick: poczatek }, 'Inne zdjęcie')));
  };
  function poczatek() { kor.replaceChildren(el('h1', 'Zdjęcie dzianiny na schemat'), el('p', 'Zrób zdjęcie z góry, w dziennym świetle. Rozłóż dzianinę płasko na gładkim tle w innym kolorze niż włóczka, wtedy dziurki będą dobrze widoczne.'), wybierakZdjecia(start)); }
  poczatek(); kor.start = start; return kor;
}

// ───────────── Zdjęcie narysowanego schematu ─────────────
let przekazane = null; // zdjęcie przeniesione z ekranu „Zdjęcie dzianiny”
export function ekranCzytaj() {
  const kor = el('main.ekran'); let zdj, kadr;
  const start = async (plik) => { try { zdj = plik instanceof HTMLCanvasElement ? plik : await wczytajZdjecie(plik); } catch (e) { powiedz(e.message); return; } const m = 0.06; krok(znajdzKartke(piksele(zdj)) ?? rogiProstokata({ x: zdj.width * m, y: zdj.height * m, w: zdj.width * (1 - 2 * m), h: zdj.height * (1 - 2 * m) })); };
  const krok = (rogi) => {
    kadr = kadrowanie(zdj, rogi);
    kor.replaceChildren(el('h1', 'Zaznacz schemat'), el('p', 'Ustaw rogi ramki dokładnie na rogach siatki. Numery rzędów i opisy zostaw poza ramką.'), kadr,
      el('div.rzad-przyciskow', el('button.duzy#czytaj', { type: 'button', onclick: () => { pokazOdczyt(kor, wyprostuj(piksele(zdj), kadr.rogi(), 1000), () => krok(kadr.rogi())); window.scrollTo(0, 0); } }, 'Czytaj schemat'), el('button.duzy.cichy', { type: 'button', onclick: poczatek }, 'Inne zdjęcie')));
  };
  function poczatek() { kor.replaceChildren(el('h1', 'Zdjęcie schematu'), el('p', 'Połóż kartkę płasko i zrób ostre zdjęcie z góry. Schemat musi mieć kratki, a w każdej kratce jeden znak.'), el('p.podpowiedz', 'Schematy szydełkowe (łańcuszki i słupki bez kratek) to co innego. Do nich służy osobny ekran: ', el('a', { href: '#/nowy/szydelko' }, 'Zdjęcie schematu na szydełko'), '.'), wybierakZdjecia(start)); }
  poczatek(); kor.start = start; if (przekazane) { const z = przekazane; przekazane = null; start(z); } return kor;
}
