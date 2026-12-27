// Start aplikacji: nawigacja między ekranami (adres po znaku #) i dolne menu.
import { el, ikona } from './ui/dom.js';
import { ekranStart, ekranUstawienia, zastosujUstawienia } from './ui/start.js';
import { ekranNowy, ekranPusty, ekranKolor, ekranDzianina, ekranCzytaj, ekranCzytajSz, ekranObrazekSz, ekranPustySz, ekranOkrazenia } from './ui/nowy.js';
import { ekranWzory, ekranWzor, ekranProjekty } from './ui/wzory.js';
import { ekranKurs, ekranLekcja, ekranSlownik } from './ui/kurs.js';
import { ekranEdytor } from './ui/edytor.js';
import { ekranSzydelko, ekranWzorSz, ekranSzydelkuj, ekranEdytorSz } from './ui/szydelko.js';
import { ekranTechniki, ekranTechnika } from './ui/techniki.js';
import { ekranDziergaj } from './ui/dziergaj.js';

const MENU = [['', 'start', 'Start'], ['wzory', 'wzory', 'Wzory'], ['nowy', 'aparat', 'Nowy'], ['kurs', 'kurs', 'Kurs'], ['projekty', 'projekty', 'Projekty']];
const TRASY = { '': ekranStart, nowy: (x) => ({ kolor: ekranKolor, dzianina: ekranDzianina, schemat: ekranCzytaj, szydelko: ekranCzytajSz, 'obrazek-szydelko': ekranObrazekSz, 'pusty-szydelko': ekranPustySz, okrazenia: ekranOkrazenia, pusty: ekranPusty }[x] ?? ekranNowy)(), wzory: ekranWzory, wzor: ekranWzor, kurs: (id) => (id ? ekranLekcja(id) : ekranKurs()), slownik: ekranSlownik, techniki: ekranTechniki, technika: ekranTechnika, projekty: ekranProjekty, edytor: ekranEdytor, dziergaj: ekranDziergaj, szydelko: ekranSzydelko, szwzor: ekranWzorSz, szydelkuj: ekranSzydelkuj, szedytor: ekranEdytorSz, ustawienia: ekranUstawienia };
const gdzie = el('div#ekran'), menu = el('nav.menu', { 'aria-label': 'Główne menu' }); document.body.append(gdzie, menu);
let teraz = null, nr = 0; const przewin = new Map(); let poprz = null;
async function pokaz() {
  const moj = ++nr, h = location.hash.slice(2), [t = '', a] = h.split('/').map(decodeURIComponent); document.querySelectorAll('dialog.okno').forEach((d) => d.close());
  if (poprz !== null) przewin.set(poprz, scrollY); let e;
  try { e = await (TRASY[t] ?? ekranStart)(a); } catch (b) { console.error(b); e = el('main.ekran', el('h1', 'Coś poszło nie tak'), el('p', 'Nie udało się otworzyć tego ekranu. Twoje projekty są bezpieczne.'), el('a.duzy', { href: '#/' }, 'Wróć na start')); }
  if (moj !== nr) return e.sprzataj?.(); teraz?.sprzataj?.(); teraz = e; window.ekran = e; gdzie.replaceChildren(e); poprz = h; scrollTo(0, ['wzory', 'szydelko', 'kurs', 'techniki', 'projekty'].includes(h) ? przewin.get(h) ?? 0 : 0);
  const pelny = ['edytor', 'dziergaj', 'szydelkuj'].includes(t); menu.hidden = pelny; document.body.classList.toggle('pelny-ekran', pelny); const gl = { wzor: 'wzory', szydelko: 'wzory', szwzor: 'wzory', szedytor: 'projekty', slownik: 'kurs', techniki: 'kurs', technika: 'kurs', ustawienia: '' }[t] ?? t;
  menu.replaceChildren(...MENU.map(([m, i, n]) => el('a', { href: `#/${m}`, 'aria-current': m === gl ? 'page' : null }, ikona(i), el('span', n)))); document.title = `${e.querySelector('h1, .nazwa')?.textContent ?? 'Druty'} · Druty`;
}
zastosujUstawienia(); addEventListener('hashchange', pokaz); pokaz();
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && !new URLSearchParams(location.search).has('bezsw')) navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Tryb offline niedostępny', e));
