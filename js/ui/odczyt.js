// Ekran po odczytaniu narysowanego schematu: co znaczy który znak, przycinanie brzegów, podgląd i zapis.
import { el, suwak, wybor, powiedz, opoznij } from './dom.js';
import { zPikseli } from './kadr.js';
import { obrazSchematu, obrazDzianiny } from './rysuj.js';
import { analizaWTle } from '../obraz/licz.js';
import { nowySchemat, sprawdz } from '../model/schemat.js';
import { SYMBOLE, odmien, ileOczek } from '../model/symbole.js';
import { zapiszProjekt } from '../magazyn.js';

const ZNAKI = ['|', '-', 'o', '/', 's', 'A', 'Z', 'S', 'd', 'M', 't', 'T', 'v', 'w', 'b', 'l', 'r', 'f', '3', '.'].filter((z) => SYMBOLE[z]);
export function pokazOdczyt(kor, img, wroc) {
  const praca = analizaWTle(), zdj = zPikseli(img), ciecie = { lewa: 0, prawa: 0, gora: 0, dol: 0 }; let o = null, wybrane = [], numeracja = 'co2', schemat = null, sw = null, sh = null;
  const info = el('p.info', { 'aria-live': 'polite' }), blad = el('div'), lista = el('div.znaki'), pole = el('div.podglad-pole'), foto = el('div.podglad-pole');
  const uloz = () => {
    const w = o.w - ciecie.lewa - ciecie.prawa, k = o.kratki.slice(ciecie.dol, o.h - ciecie.gora).map((r) => r.slice(ciecie.lewa, ciecie.lewa + w).map((g) => wybrane[g])), pew = o.pewnosc.slice(ciecie.dol, o.h - ciecie.gora).map((r) => r.slice(ciecie.lewa, ciecie.lewa + w));
    schemat = nowySchemat({ nazwa: 'Schemat ze zdjęcia', komorki: k, tylkoPrawa: numeracja === 'co2', okrazenia: numeracja === 'kolo' }); schemat.pewnosc = pew;
    const c = obrazSchematu(schemat, { k: Math.max(12, Math.min(26, Math.floor(1100 / w))) }); c.classList.add('wynik'); pole.replaceChildren(c);
    info.textContent = `${ileOczek(schemat.w)} × ${schemat.h} ${odmien(schemat.h, 'rząd', 'rzędy', 'rzędów')} kratek.`;
    const u = sprawdz(schemat); blad.replaceChildren(u.length ? el('p.wazne', `W ${u.length} ${u.length === 1 ? 'rzędzie' : 'rzędach'} liczba oczek się nie zgadza. Najczęściej to źle dobrane znaczenie jakiegoś znaku. Sprawdź listę niżej, a pojedyncze kratki poprawisz w edytorze.`) : el('p.dobrze', 'Liczba oczek zgadza się w każdym rzędzie. To dobry znak.')); malujFoto();
  };
  const malujFoto = () => { const c = el('canvas.wynik'), g = c.getContext('2d'); c.width = zdj.width; c.height = zdj.height; g.drawImage(zdj, 0, 0); g.fillStyle = 'rgba(20,14,28,.6)'; const X = o.srodkiX, Y = o.srodkiY.map((r) => r[Math.floor(o.w / 2)]), sx = (X[X.length - 1] - X[0]) / Math.max(1, X.length - 1) / 2, sy = (Y[0] - Y[Y.length - 1]) / Math.max(1, Y.length - 1) / 2; if (ciecie.lewa) g.fillRect(0, 0, X[ciecie.lewa] - sx, c.height); if (ciecie.prawa) g.fillRect(X[o.w - 1 - ciecie.prawa] + sx, 0, c.width, c.height); if (ciecie.gora) g.fillRect(0, 0, c.width, Y[o.h - 1 - ciecie.gora] - sy); if (ciecie.dol) g.fillRect(0, Y[ciecie.dol] + sy, c.width, c.height); g.fillStyle = '#e0245e'; for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { g.beginPath(); g.arc(X[x] + sx * 0.75, o.srodkiY[y][x] + sy * 0.75, 1.8, 0, 7); g.fill(); } foto.replaceChildren(c); };
  const wycinek = ([x, y, r]) => { const c = el('canvas', { width: 88, height: 88, 'aria-hidden': 'true' }); c.getContext('2d').drawImage(zdj, x - r * 0.62, y - r * 0.62, r * 1.24, r * 1.24, 0, 0, 88, 88); return c; };
  const malujListe = () => lista.replaceChildren(...o.grupy.map((g, i) => { const s = el('select', { 'aria-label': `Znaczenie znaku ${i + 1}`, onchange: () => { wybrane[i] = s.value; uloz(); } }, ZNAKI.map((z) => el('option', { value: z }, SYMBOLE[z].nazwa))); s.value = wybrane[i]; return el('label.znak', wycinek(g.przyklad), el('span', el('strong', g.pusta ? 'Pusta kratka albo blady znak' : g.szara ? 'Zamalowana kratka' : 'Ten znak'), el('span.info', `${g.ile} ${odmien(g.ile, 'raz', 'razy', 'razy')}${g.pewnosc < 0.64 && !g.pusta ? ', sprawdź znaczenie' : ''}`), s)); }));
  const czytaj = async (opcje = {}) => {
    info.textContent = 'Czytam kratki… Na telefonie może to potrwać kilkanaście sekund.'; let n; try { n = await praca.wykonaj('schemat', { img, opcje }); } catch (e) { console.error(e); } if (!kor.isConnected) { praca.zakoncz(); return; }
    if (!n || n.w < 2 || n.h < 2) { info.textContent = ''; powiedz('Nie widzę tu kratek. Popraw ramkę albo zrób ostrzejsze zdjęcie.'); if (!o) { praca.zakoncz(); wroc(); } return; }
    o = n; wybrane = o.grupy.map((g) => g.znak); for (const k in ciecie) ciecie[k] = 0; ekran(); malujListe(); uloz();
  };
  const inaczej = opoznij(() => czytaj({ w: +sw.dataset.v, h: +sh.dataset.v }), 500);
  const utnij = (co, t) => el('button', { type: 'button', onclick: () => { const [a, b] = co === 'lewa' || co === 'prawa' ? [ciecie.lewa + ciecie.prawa, o.w] : [ciecie.gora + ciecie.dol, o.h]; if (a < b - 2) { ciecie[co]++; uloz(); } } }, t);
  const ekran = () => {
    const ile = (t, v) => { const e = suwak(t, { min: 2, max: 120, wartosc: v, onzmiana: (q) => { e.dataset.v = q; inaczej(); } }); e.dataset.v = v; return e; }; sw = ile('Kratek na szerokość', o.w); sh = ile('Kratek na wysokość', o.h);
    kor.replaceChildren(el('h1', 'Odczytany schemat'), pole, info, blad,
      el('h2', 'Co znaczą znaki?'), el('p.podpowiedz', 'Autorzy schematów rysują te same oczka na różne sposoby. Porównaj z legendą przy swoim schemacie i w razie potrzeby zmień znaczenie.'), lista,
      wybor('Numery rzędów przy schemacie', [['co2', '1, 3, 5…'], ['kazdy', '1, 2, 3… z obu stron'], ['kolo', '1, 2, 3… z jednej strony']], numeracja, (v) => { numeracja = v; opisN(); uloz(); }), numOpis,
      el('div.rzad-przyciskow', el('button.duzy#zapisz-odczyt', { type: 'button', onclick: async () => { praca.zakoncz(); await zapiszProjekt(schemat); location.hash = `#/edytor/${schemat.id}`; } }, 'Otwórz w edytorze'), el('button.duzy.cichy', { type: 'button', onclick: () => { praca.zakoncz(); wroc(); } }, 'Zmień ramkę')),
      el('details', el('summary', 'Kratki się nie zgadzają?'), el('p.podpowiedz', 'Kropki powinny leżeć w prawym dolnym rogu każdej kratki. Jeśli ramka objęła numery rzędów albo pusty margines, obetnij brzeg. Jeśli kratek jest za dużo albo za mało, wpisz właściwą liczbę.'), foto, el('div.rzad-przyciskow', utnij('lewa', 'Utnij z lewej'), utnij('prawa', 'Utnij z prawej'), utnij('gora', 'Utnij z góry'), utnij('dol', 'Utnij z dołu'), el('button', { type: 'button', onclick: () => { for (const k in ciecie) ciecie[k] = 0; uloz(); } }, 'Przywróć brzegi')), sw, sh));
  };
  const numOpis = el('p.podpowiedz'), opisN = () => { numOpis.textContent = { co2: 'Narysowane są tylko rzędy prawej strony. Rzędy powrotne przerabiasz tak, jak układają się oczka, a narzuty na lewo.', kazdy: 'Narysowany jest każdy rząd. Numery nieparzyste stoją po prawej, parzyste po lewej.', kolo: 'Każdy rząd czytasz od prawej do lewej, jak przy dzierganiu w kółko. Jeśli autor numeruje tak zwykłe rzędy tylko z prawej strony robótki, wybierz „1, 3, 5…”.' }[numeracja]; }; opisN();
  kor.replaceChildren(el('h1', 'Odczytany schemat'), info); czytaj();
}
