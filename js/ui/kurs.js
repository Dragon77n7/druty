// Kurs i słownik.
import { el, ikona } from './dom.js';
import { LEKCJE } from '../dane/lekcje.js';
import { LEKCJE_SZ, SLOWNIK_SZ } from '../dane/lekcje-szydelko.js';
import { RYS_SZ } from '../dane/rysunki-szydelko.js';
import { obrazOkr } from './okrazenia.js';
import { czytajZapis, ksztaltOkr } from '../model/szydelko.js';
import { obrazSzydelka, znaczek } from './szydelko-rys.js';
import { RYS } from '../dane/rysunki.js';
import { SLOWNIK } from '../dane/slownik.js';
import { zNapisow } from '../model/schemat.js';
import { obrazSchematu, obrazDzianiny } from './rysuj.js';
import { kafelek } from './edytor.js';
import { TECHNIKI } from '../dane/techniki.js';
import { ustawienia, zmienUstawienia } from '../magazyn.js';

export function ekranKurs() {
  const zr = new Set(ustawienia().lekcje);
  const lista = (L) => el('ol.lekcje', L.map((l) => el('li', el('a', { href: `#/kurs/${l.id}`, class: zr.has(l.id) ? 'zrobiona' : null }, el('span', el('strong', l.nazwa), el('small', l.czas)), zr.has(l.id) ? ikona('ok', 22) : ''))));
  return el('main.ekran', el('h1', 'Kurs od zera'), el('p', 'Krótkie lekcje po kolei. Najlepiej czytać z drutami albo szydełkiem w ręku.'), el('a.wiersz', { href: '#/techniki' }, el('span', el('strong', 'Techniki na druty'), el('span', `${TECHNIKI.length} sposobów w grupach: nabieranie, skarpetki, kolor, wykończenie i inne`))), el('h2', 'Druty'), lista(LEKCJE), el('h2', 'Szydełko'), lista(LEKCJE_SZ), el('a.duzy.cichy', { href: '#/slownik' }, 'Słownik pojęć i skrótów'));
}
export function ekranLekcja(id) {
  const SZ = LEKCJE_SZ.some((l) => l.id === id), L = SZ ? LEKCJE_SZ : LEKCJE, n = L.findIndex((l) => l.id === id), l = L[n]; if (!l) return el('main.ekran', el('h1', 'Nie ma takiej lekcji'), el('a.duzy', { href: '#/kurs' }, 'Wszystkie lekcje')); const nast = L[n + 1];
  const krok = (k) => { const s = k.s && zNapisow(k.s, { tylkoPrawa: !!k.tp }); return el('li', el('p', k.t), k.sz ? el('div.rys-pole', { html: RYS_SZ[k.sz]() }) : '', k.kolo ? el('div.podglad-pole.kolo-lekcja', obrazOkr(ksztaltOkr({ ksztalt: 'kolo', okr: k.kolo }), { k: 30 })) : '', k.w ? el('div.podglad-pole', (() => { const c = obrazSzydelka({ baza: k.w[0], rzedy: k.w[1].map((q) => czytajZapis(q)) }, { k: 30 }); c.classList.add('wynik'); return c; })()) : '', k.r ? el('div.rys-pole', { html: RYS[k.r[0]][k.r[1]]() }) : '', s ? el('div.para', obrazSchematu(s, { k: 28 }), k.bezDzianiny ? '' : obrazDzianiny({ ...s, powt: { x0: 0, x1: s.w - 1, y0: 0, y1: s.h - 1 } }, { oczko: 18, razyX: s.w < 9 ? 2 : 1, razyY: k.tp ? 1 : 2, kolor: '#5fa8a0' })) : ''); };
  return el('main.ekran', el('a.powrot', { href: '#/kurs' }, ikona('wstecz', 18), 'Kurs'), el('h1.z-glifem', l.symbol ? kafelek(l.symbol, 40) : '', l.nazwa), el('p.wstep', l.wstep), el('ol.kroki-lekcji', l.kroki.map(krok)),
    l.tabela ? el('div.tabela', el('table', el('caption', l.tabela.nazwa), el('thead', el('tr', l.tabela.glowka.map((g) => el('th', { scope: 'col' }, g)))), el('tbody', l.tabela.wiersze.map((w) => el('tr', w.map((c) => el('td', c))))))) : '', l.rada ? el('p.rada', el('strong', 'Wskazówka: '), l.rada) : '',
    el('div.rzad-przyciskow', el('a.duzy', { href: nast ? `#/kurs/${nast.id}` : SZ ? '#/szydelko' : '#/wzory', onclick: () => zmienUstawienia({ lekcje: [...new Set([...ustawienia().lekcje, id])] }) }, nast ? `Dalej: ${nast.nazwa}` : 'Koniec kursu. Wybierz wzór')));
}
export function ekranSlownik() {
  const lista = el('ul.slownik'); const maluj = (q = '') => { const s = q.trim().toLowerCase(), l = [...SLOWNIK, ...SLOWNIK_SZ].filter((w) => w.join(' ').toLowerCase().includes(s)); lista.replaceChildren(...(l.length ? l : []).map(([pl, sym, skr, en, op]) => el('li', sym.length === 2 ? znaczek(sym, 36) : sym ? kafelek(sym, 36) : el('span.bez-symbolu'), el('div', el('strong', pl), el('span.ang', ` ${skr} `), el('span.en', `(${en})`), el('br'), op)))); if (!l.length) lista.append(el('li', el('p', 'Nie ma takiego słowa. Spróbuj krótszego fragmentu.'))); }; maluj();
  return el('main.ekran', el('a.powrot', { href: '#/kurs' }, ikona('wstecz', 18), 'Kurs'), el('h1', 'Słownik'), el('p', 'Wpisz polskie słowo albo angielski skrót z zagranicznego wzoru.'), el('input.szukaj', { type: 'search', 'aria-label': 'Szukaj w słowniku', placeholder: 'np. k2tog, narzut, słupek', oninput: (e) => maluj(e.target.value) }), lista);
}
