// Zdjęcie → szydełko: odczyt narysowanego schematu (z poprawianiem palcem) i zamiana obrazka na kratki filet albo kolorowe półsłupki.
import { el, suwak, wybor, przelacznik, opoznij, powiedz, okienko } from './dom.js';
import { wczytajZdjecie, piksele, kadrowanie, wybierakZdjecia, rogiProstokata, zPikseli } from './kadr.js';
import { wyprostuj, znajdzKartke } from '../obraz/geometria.js';
import { naKolory } from '../obraz/kolor.js';
import { analizaWTle } from '../obraz/licz.js';
import { naRzedy } from '../obraz/czytaj-szydelko.js';
import { SCIEGI, nowySzydelko, przelicz, dobryRzad, zFiletu, zKolorow } from '../model/szydelko.js';
import { LITERY } from '../model/schemat.js';
import { odmien, ileOczek } from '../model/symbole.js';
import { obrazSzydelka } from './szydelko-rys.js';
import { opisSz, legendaSz } from './szydelko.js';
import { zapiszProjekt } from '../magazyn.js';

const BARWY = ['#1d1a26', '#d6245c', '#1f6fd0', '#0e9150', '#e07b00', '#8a2fc0', '#0092a8']; const barwa = (r) => (r === null ? '#777' : r ? BARWY[1 + ((r - 1) % 6)] : BARWY[0]);
const ZNAKI = ['ol', 'ps', 'pn', 'sl', 'sd', 'st', 'os', 'pi']; let przekazane = null; export const przekazSzydelko = (z) => { przekazane = z; };

export function ekranCzytajSz() {
  const kor = el('main.ekran'); let zdj, kadr;
  const start = async (plik) => { try { zdj = plik instanceof HTMLCanvasElement ? plik : await wczytajZdjecie(plik); } catch (e) { powiedz(e.message); return; } const m = 0.002; krok(rogiProstokata({ x: zdj.width * m, y: zdj.height * m, w: zdj.width * (1 - 2 * m), h: zdj.height * (1 - 2 * m) })); };
  const krok = (rogi) => { kadr = kadrowanie(zdj, rogi); kor.replaceChildren(el('h1', 'Zaznacz schemat'), el('p', 'Obejmij ramką tylko rysunek ze znakami. Zostaw poza nią zdjęcie robótki, napisy i strzałki.'), kadr, el('div.rzad-przyciskow', el('button.duzy#czytaj-sz', { type: 'button', onclick: () => { wynik(wyprostuj(piksele(zdj), kadr.rogi(), 1600), () => krok(kadr.rogi())); scrollTo(0, 0); } }, 'Czytaj schemat'), el('button.duzy.cichy', { type: 'button', onclick: poczatek }, 'Inne zdjęcie'))); };
  const wynik = async (img, wroc) => {
    const praca = analizaWTle(); kor.replaceChildren(el('h1', 'Czytam schemat…'), el('p.info', 'Szukam kółek łańcuszka i słupków. Na telefonie może to potrwać kilkanaście sekund.')); let o; try { o = await praca.wykonaj('szydelko', { img }); } catch (e) { console.error(e); } praca.zakoncz(); if (!kor.isConnected) return;
    if (!o?.znaki.length || o.znaki.length < 6) { powiedz('Nie widzę tu znaków szydełkowych. Popraw ramkę albo zrób ostrzejsze zdjęcie.', 5000); wroc(); return; }
    pokazOdczytSz(kor, img, o, wroc);
  };
  function poczatek() { kor.replaceChildren(el('h1', 'Zdjęcie schematu na szydełko'), el('p', 'Schemat szydełkowy to rysunek z małych kółek (łańcuszek), krzyżyków (półsłupki) i kresek z ukośnikami (słupki). Połóż kartkę płasko i zrób ostre zdjęcie z góry. Im większe znaki na zdjęciu, tym mniej poprawek.'), wybierakZdjecia(start), el('p.podpowiedz', 'Czytam schematy robione rzędami, tam i z powrotem. Okrągłych serwetek jeszcze nie umiem. Z samego zdjęcia robótki, bez schematu, też nie da się pewnie odczytać oczek.')); }
  poczatek(); kor.start = start; if (przekazane) { const z = przekazane; przekazane = null; start(z); } return kor;
}

function pokazOdczytSz(kor, img, o, wroc) {
  const zdj = zPikseli(img), Lo = o.Lo; let rzad = 0, s = null; const foto = el('div.podglad-pole.foto-sz'), info = el('div'), pasek = el('div.wybor-rzedu'), pole = el('div'); let duze = false;
  const ile = () => Math.max(0, ...o.znaki.map((q) => q.rzad ?? 0));
  const rysuj = () => {
    const c = el('canvas.wynik'), g = c.getContext('2d'); c.width = zdj.width; c.height = zdj.height; g.drawImage(zdj, 0, 0); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(0, 0, c.width, c.height); g.lineCap = 'round';
    for (const q of o.znaki) { const teraz = !rzad || q.rzad === rzad; g.globalAlpha = teraz ? 0.95 : 0.22; g.strokeStyle = g.fillStyle = barwa(q.rzad); g.lineWidth = Math.max(3, Lo * 0.13); g.beginPath(); if (q.z === 'ol' || q.z === 'pi') { g.ellipse(q.x, q.y, Lo * (q.z === 'pi' ? 0.28 : 0.45), Lo * 0.25, q.kat ?? 0, 0, 7); g.stroke(); } else { g.moveTo(q.x0, q.y0); g.lineTo(q.x, q.y); g.stroke(); const n = { sl: 1, sd: 2, st: 3 }[q.z] ?? 0, d = Math.hypot(q.x - q.x0, q.y - q.y0) || 1, nx = -(q.y - q.y0) / d, ny = (q.x - q.x0) / d, bar = (t, r) => { const x = q.x0 + (q.x - q.x0) * t, y = q.y0 + (q.y - q.y0) * t; g.beginPath(); g.moveTo(x - nx * r, y - ny * r); g.lineTo(x + nx * r, y + ny * r); g.stroke(); }; if (q.z === 'ps') bar(0.5, Lo * 0.35); else { bar(1, Lo * 0.3); for (let i = 0; i < n; i++) bar(0.45 + i * 0.17, Lo * 0.18); } } if (!q.pewny && teraz) { g.globalAlpha = 0.9; g.fillStyle = '#ffb300'; g.beginPath(); g.arc(q.x, q.y - Lo * 0.3, Lo * 0.13, 0, 7); g.fill(); } }
    g.globalAlpha = 1; if (duze) { c.style.maxWidth = 'none'; c.style.width = `${Math.max(900, foto.clientWidth * 2.4)}px`; }
    c.addEventListener('click', (e) => { const b = c.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * c.width, y = ((e.clientY - b.top) / b.height) * c.height, d = (q) => { const dx = q.x - q.x0, dy = q.y - q.y0, t = Math.max(0, Math.min(1, ((x - q.x0) * dx + (y - q.y0) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - q.x0 - dx * t, y - q.y0 - dy * t); }; const l = o.znaki.filter((q) => !rzad || q.rzad === rzad).map((q) => [d(q), q]).sort((a, b) => a[0] - b[0])[0]; if (l && l[0] < Lo * 0.7) zmien(l[1]); else zmien(null, x, y); });
    const [sx, sy] = [foto.scrollLeft, foto.scrollTop]; foto.replaceChildren(c); foto.scrollLeft = sx; foto.scrollTop = sy;
  };
  const zmien = (q, x, y) => {
    const nowy = !q; if (nowy) { const b = o.znaki.filter((p) => p.rzad !== null).map((p) => [Math.hypot(p.x - x, (p.y - y) * 2), p]).sort((a, c) => a[0] - c[0])[0]?.[1]; q = { z: b?.z ?? 'ps', x, y: y - Lo * 0.4, x0: x, y0: y + Lo * 0.4, kat: 0, rzad: rzad || (b?.rzad ?? 1), pewny: true }; }
    const w = { z: q.z, rzad: q.rzad, zwrot: !!q.zwrot, wyzej: false }, sel = el('select', { 'aria-label': 'Rodzaj znaku', onchange: () => { w.z = sel.value; } }, ZNAKI.map((z) => el('option', { value: z }, SCIEGI[z].nazwa))); sel.value = w.z;
    const gotowe = (f) => () => { ok.zamknij(); f(); uloz(); }; const ok = okienko(nowy ? 'Dodaj brakujący znak' : 'Popraw znak', el('label.pole', el('span.pole-nazwa', 'Co to jest?'), sel), suwak('W którym rzędzie?', { min: 0, max: ile() + 1, wartosc: w.rzad ?? 0, opis: (v) => (v ? `rząd ${v}` : 'łańcuszek na dole'), onzmiana: (v) => { w.rzad = v; } }), przelacznik('Łańcuszek na początku rzędu', w.zwrot, (v) => { w.zwrot = v; }, 'Kółka ustawione jedno nad drugim przy brzegu.'), nowy ? '' : przelacznik('Przesuń też znaki nad nim', false, (v) => { w.wyzej = v; }, 'Gdy pomyłka w numerze rzędu ciągnie się w górę.'),
      el('div.rzad-przyciskow', el('button.duzy#znak-ok', { type: 'button', onclick: gotowe(() => { const o0 = q.rzad, roz = o0 === null ? 0 : w.rzad - o0; if (w.wyzej && roz) for (const p of o.znaki) if (p !== q && p.rzad > 0 && p.y0 < q.y0 - Lo * 0.3 && Math.abs((p.x + p.x0) / 2 - (q.x + q.x0) / 2) < Lo * 0.45) p.rzad = Math.max(1, p.rzad + roz); Object.assign(q, { z: w.z, rzad: w.rzad, zwrot: w.zwrot, pewny: true }); if (w.z !== 'ol') q.zwrot = false; if (nowy) o.znaki.push(q); }) }, nowy ? 'Dodaj' : 'Zapisz'), nowy ? '' : el('button.duzy.cichy#znak-usun', { type: 'button', onclick: gotowe(() => { o.znaki.splice(o.znaki.indexOf(q), 1); }) }, 'Usuń znak')));
  };
  const uloz = () => {
    const w = naRzedy(o, { odPrawej: o.odPrawej }); s = nowySzydelko({ nazwa: 'Schemat ze zdjęcia', baza: w.baza, rzedy: w.rzedy }); rzad = Math.min(rzad, ile()); const p = przelicz(s), zle = p.map((r, i) => (dobryRzad(r) ? 0 : i)).filter(Boolean), nic = o.znaki.filter((q) => q.rzad === null && !q.poza).length;
    pasek.replaceChildren(el('button', { type: 'button', 'aria-label': 'Niższy rząd', disabled: !rzad, onclick: () => { rzad--; uloz(); } }, '−'), el('strong', rzad ? `Rząd ${rzad} z ${ile()}` : 'Wszystkie rzędy'), el('button', { type: 'button', 'aria-label': 'Wyższy rząd', disabled: rzad >= ile(), onclick: () => { rzad++; uloz(); } }, '+'), el('button.maly.cichy', { type: 'button', onclick: () => { duze = !duze; uloz(); } }, duze ? 'Pomniejsz' : 'Powiększ'));
    // łańcuszek na początku rzędu stoi po złej stronie: autor schematu opuścił rzędy albo rząd 1 zaczyna się z drugiej strony
    const xs = o.znaki.filter((q) => q.rzad !== null).map((q) => q.x), sr = (Math.min(...xs) + Math.max(...xs)) / 2, odwrotnie = [...new Set(o.znaki.filter((q) => q.zwrot && q.rzad && (q.x > sr) !== ((q.rzad % 2 === 1) === o.odPrawej)).map((q) => q.rzad))].sort((a, b) => a - b);
    info.replaceChildren(el('p.info', `${o.znaki.length} ${odmien(o.znaki.length, 'znak', 'znaki', 'znaków')}, ${w.rzedy.length} ${odmien(w.rzedy.length, 'rząd', 'rzędy', 'rzędów')}, łańcuszek na początek: ${ileOczek(w.baza)}.`), zle.length ? el('p.wazne', `Do sprawdzenia: ${zle.length === 1 ? 'rząd' : 'rzędy'} ${zle.join(', ')}. Liczba oczek się tam nie zgadza, więc pewnie brakuje jakiegoś znaku.`) : el('p.dobrze', 'Liczba oczek zgadza się we wszystkich rzędach. To dobry znak, ale i tak porównaj rysunki.'), odwrotnie.length ? el('p.podpowiedz', `Rząd ${odwrotnie[0]} zaczyna się na rysunku z innej strony, niż wynika z kolejności. Czasem autor pomija na schemacie powtarzające się rzędy i zostawia przerwę. Sprawdź, czy przed tym rzędem nie trzeba czegoś dorobić.`) : '', nic ? el('p.podpowiedz', `Szare znaki (${nic}) nie pasują do żadnego rzędu. Dotknij ich i wybierz rząd albo je usuń.`) : '');
    const c = obrazSzydelka(s, { k: 22 }); c.classList.add('wynik'); pole.replaceChildren(el('h2', 'Tak to rozumiem'), el('div.podglad-pole', c), el('h2', 'Znaki'), legendaSz(s), el('h2', 'Opis słowny'), opisSz(s)); rysuj();
  };
  kor.replaceChildren(el('h1', 'Odczytany schemat'), el('p', 'Każdy rząd ma swój kolor. Dotknij znaku, żeby go poprawić, albo pustego miejsca, żeby dodać brakujący. Żółta kropka oznacza, że nie mam pewności.'), pasek, foto, info, wybor('Rząd 1 zaczyna się', [['true', 'Z prawej strony'], ['false', 'Z lewej strony']], String(o.odPrawej), (v) => { o.odPrawej = v === 'true'; uloz(); }),
    el('div.rzad-przyciskow', el('button.duzy#sz-zapisz', { type: 'button', onclick: async () => { await zapiszProjekt(s); location.hash = `#/szedytor/${s.id}`; } }, 'Zapisz i otwórz'), el('button.duzy.cichy', { type: 'button', onclick: wroc }, 'Zmień ramkę')), pole); uloz(); kor.odczyt = o;
}

// ───────────── Obrazek → filet albo kolorowe półsłupki ─────────────
export function ekranObrazekSz() {
  const kor = el('main.ekran'), o = { tryb: 'filet', szer: 24, kolory: 3, odwroc: false, jasnosc: 0 }; let zdj, kadr, s = null; const pole = el('div.podglad-pole'), info = el('p.info', { 'aria-live': 'polite' }), tylkoKol = el('div'), tylkoFil = el('div'), opis = el('div');
  const licz = opoznij(() => {
    if (!zdj) return; const R = kadr.rogi(), x = R[0][0], y = R[0][1], w = Math.max(4, Math.round(R[2][0] - x)), h = Math.max(4, Math.round(R[2][1] - y)), img = zdj.getContext('2d', { willReadFrequently: true }).getImageData(Math.round(x), Math.round(y), w, h), fil = o.tryb === 'filet';
    const r = naKolory(img, { szer: o.szer, kolory: fil ? 2 : o.kolory, czysc: fil ? 0 : 1, symetria: 'brak', jasnosc: o.jasnosc, kontrast: fil ? 30 : 0, probka: { oczka: 20, rzedy: fil ? 20 : 21 } });
    if (fil) { const jas = r.paleta.map((p) => { const v = parseInt(p.hex.slice(1), 16); return (v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11; }), pelna = (jas[0] <= (jas[1] ?? 999)) !== o.odwroc ? 0 : 1; s = nowySzydelko({ nazwa: 'Obrazek filet', ...zFiletu(r.komorki.map((q) => q.map((c) => (c === pelna ? 1 : 0)))) }); } else s = nowySzydelko({ nazwa: 'Kolorowy obrazek', ...zKolorow(r.komorki), paleta: r.paleta.map((p, i) => ({ hex: p.hex, nazwa: p.nazwa, litera: LITERY[i] })) });
    const c = obrazSzydelka(s, { k: Math.max(6, Math.min(20, 1100 / s.baza)), tryb: 'wloczka', numery: false, kolor: '#efe6d2' }); c.classList.add('wynik'); pole.replaceChildren(c); tylkoKol.hidden = fil; tylkoFil.hidden = !fil;
    info.textContent = `Łańcuszek na początek: ${ileOczek(s.baza)}, ${s.rzedy.length} ${odmien(s.rzedy.length, 'rząd', 'rzędy', 'rzędów')}. Przy 16 oczkach na 10 cm wyjdzie około ${Math.round((s.baza / 16) * 10)} cm szerokości.`; opis.replaceChildren(el('details', el('summary', 'Pokaż cały opis'), opisSz(s)));
  }, 120);
  const start = async (plik) => {
    try { zdj = plik instanceof HTMLCanvasElement ? plik : await wczytajZdjecie(plik); } catch (e) { powiedz(e.message); return; } kadr = kadrowanie(zdj, rogiProstokata({ x: 0, y: 0, w: zdj.width, h: zdj.height }), { prostokat: true, onzmiana: licz });
    tylkoKol.replaceChildren(suwak('Liczba kolorów', { min: 2, max: 6, wartosc: o.kolory, onzmiana: (v) => { o.kolory = v; licz(); } }), el('p.podpowiedz', 'Kolor zmieniasz przy ostatnim przeciągnięciu nitki w poprzednim półsłupku. Nieużywaną nitkę prowadź wzdłuż robótki i obrabiaj ją półsłupkami.')); tylkoFil.replaceChildren(przelacznik('Zamień pełne z pustymi', o.odwroc, (v) => { o.odwroc = v; licz(); }, 'Zwykle ciemne miejsca są pełne.'), suwak('Jasność', { min: -60, max: 60, krok: 5, wartosc: o.jasnosc, onzmiana: (v) => { o.jasnosc = v; licz(); } }));
    kor.replaceChildren(el('h1', 'Obrazek na szydełko'), wybor('Technika', [['filet', 'Kratki (filet)'], ['kolor', 'Kolorowe półsłupki']], o.tryb, (v) => { o.tryb = v; licz(); }), el('div.dwie', el('div', el('details', el('summary', 'Przytnij zdjęcie'), kadr), suwak('Szerokość', { min: 6, max: 90, wartosc: o.szer, id: 'sz-szer', opis: (v) => `${v} ${odmien(v, 'kratka', 'kratki', 'kratek')}`, onzmiana: (v) => { o.szer = v; licz(); } }), tylkoFil, tylkoKol), el('div.lepkie', pole, info, el('button.duzy#zapisz-obrazek-sz', { type: 'button', onclick: async () => { if (!s) return; await zapiszProjekt(s); location.hash = `#/szedytor/${s.id}`; } }, 'Zapisz i otwórz'))), opis); licz();
  };
  kor.append(el('h1', 'Obrazek na szydełko'), el('p', 'Najlepiej działają proste obrazki z wyraźnym kształtem: serce, kot, litera, liść. Jedna kratka obrazka to jedna kratka robótki.'), el('p', el('strong', 'Kratki (filet)'), ' to siatka z pustych okienek, w której pełne kratki rysują obrazek jednym kolorem. ', el('strong', 'Kolorowe półsłupki'), ' dają gęstą robótkę z obrazkiem w kilku kolorach.'), wybierakZdjecia(start)); kor.start = start; return kor;
}
