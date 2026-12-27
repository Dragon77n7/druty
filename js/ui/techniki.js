// Katalog technik na druty: lista w grupach i strona jednej techniki.
import { el, ikona, wybor } from './dom.js';
import { GRUPY_T, TECHNIKI, technikaId } from '../dane/techniki.js';
import { RYS_T } from '../dane/rysunki-techniki.js';
import { TRUDNOSC, wzor, schematWzoru } from '../dane/wzory.js';
import { zNapisow } from '../model/schemat.js';
import { opisRozlozenia } from '../model/rowno.js';
import { ileOczek, odmien } from '../model/symbole.js';
import { obrazSchematu, obrazDzianiny } from './rysuj.js';
import { miniatura } from './wzory.js';
import { ustawienia, zmienUstawienia } from '../magazyn.js';

const adres = (t) => (t.lekcja ? `#/kurs/${t.lekcja}` : `#/technika/${t.id}`);
const umiem = () => { const u = ustawienia(); return new Set([...u.techniki, ...TECHNIKI.filter((t) => u.lekcje.includes(t.lekcja)).map((t) => t.id)]); };
const bezOgonkow = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/’/g, "'");
export function listaTechnik(l, znane = umiem()) { return el('ul.techniki', l.map((t) => el('li', el('a', { href: adres(t) }, el('strong', t.nazwa, znane.has(t.id) ? ikona('ok', 18) : ''), el('span.trud', { 'data-t': String(t.trud) }, TRUDNOSC[t.trud]), el('small', t.po))))); }

const filtr = { gr: '', szukaj: '' };
export function ekranTechniki() {
  const f = el('div.zetony', { role: 'group', 'aria-label': 'Grupa technik' }), tresc = el('div'), licz = el('p.info', { 'aria-live': 'polite' }), znane = umiem();
  const zeton = (t, v) => el('button.zeton', { type: 'button', 'aria-pressed': String(filtr.gr === v), onclick: () => { filtr.gr = v; maluj(); } }, t);
  const maluj = () => {
    const q = bezOgonkow(filtr.szukaj.trim()), l = TECHNIKI.filter((t) => (!filtr.gr || t.gr === filtr.gr) && (!q || bezOgonkow(`${t.nazwa} ${t.ang} ${t.po}`).includes(q)));
    f.replaceChildren(zeton('Wszystkie', ''), ...GRUPY_T.map(([k, n]) => zeton(n, k)));
    licz.textContent = l.length ? `${l.length} ${odmien(l.length, 'technika', 'techniki', 'technik')}${znane.size ? `, umiesz już ${znane.size}` : ''}` : 'Nic nie pasuje. Wybierz inną grupę albo wpisz inne słowo.';
    tresc.replaceChildren(...GRUPY_T.map(([k, n, o]) => { const w = l.filter((t) => t.gr === k); return w.length ? el('section.grupa-t', el('h2', n), el('p.info', o), listaTechnik(w, znane)) : ''; }).filter(Boolean));
  };
  maluj();
  return el('main.ekran.szeroki', el('a.powrot', { href: '#/kurs' }, ikona('wstecz', 18), 'Kurs'), el('h1', 'Techniki na druty'), el('p', 'Sposoby, które przydają się przy konkretnej robótce. Nie trzeba uczyć się ich po kolei. Jeśli dopiero zaczynasz, najpierw przejdź kurs.'),
    el('input.szukaj', { type: 'search', placeholder: 'Szukaj, np. skarpetka, guzik, i-cord', 'aria-label': 'Szukaj techniki', value: filtr.szukaj, oninput: (e) => { filtr.szukaj = e.target.value; maluj(); } }), f, licz, tresc);
}

function kalkulatorRowno() {
  const d = { oczek: 80, zmian: 8, ujmij: false, wKolo: false }, wynik = el('p.wynik-rowno', { 'aria-live': 'polite' }), po = el('p.info');
  const licz = () => { const w = opisRozlozenia(d); wynik.textContent = w.blad ?? `${w.tekst[0].toUpperCase()}${w.tekst.slice(1)}.`; po.textContent = w.blad ? '' : `Po tym ${d.wKolo ? 'okrążeniu' : 'rzędzie'} masz na drucie ${ileOczek(w.po)}.`; };
  const pole = (t, k, id) => el('label.pole', el('span.pole-nazwa', t), el('input', { type: 'number', inputmode: 'numeric', min: '1', max: '2000', id, value: String(d[k]), oninput: (e) => { d[k] = Math.floor(+e.target.value) || 0; licz(); } })); licz();
  return el('div.kalkulator', el('div.pola-dwa', pole('Oczek na drucie', 'oczek', 'rowno-oczek'), pole('Ile zmienić', 'zmian', 'rowno-zmian')), wybor('Co robisz', [['', 'Dodaję'], ['1', 'Ujmuję']], '', (v) => { d.ujmij = !!v; licz(); }), wybor('Robótka', [['', 'Rzędy'], ['1', 'W koło']], '', (v) => { d.wKolo = !!v; licz(); }), wynik, po);
}

export function ekranTechnika(id) {
  const t = technikaId(id); if (!t || t.lekcja) return el('main.ekran', el('h1', 'Nie ma takiej techniki'), el('a.duzy', { href: '#/techniki' }, 'Wszystkie techniki'));
  const krok = (k) => { const s = k.s && zNapisow(k.s, { tylkoPrawa: !!k.tp }); return el('li', el('p', k.t), k.r ? el('div.rys-pole', { html: RYS_T[k.r]() }) : '', s ? el('div.para', obrazSchematu(s, { k: 28 }), k.bezDzianiny ? '' : obrazDzianiny({ ...s, powt: { x0: 0, x1: s.w - 1, y0: 0, y1: s.h - 1 } }, { oczko: 18, razyX: s.w < 9 ? 2 : 1, razyY: k.tp ? 1 : 2, kolor: '#5fa8a0' })) : ''); };
  const guzik = el('button.duzy', { type: 'button', id: 'umiem' }), stan = () => ustawienia().techniki.includes(id), maluj = () => { guzik.classList.toggle('cichy', stan()); guzik.setAttribute('aria-pressed', String(stan())); guzik.textContent = stan() ? 'Umiem to. Cofnij' : 'Umiem to'; };
  guzik.onclick = () => { const l = ustawienia().techniki; zmienUstawienia({ techniki: stan() ? l.filter((q) => q !== id) : [...l, id] }); maluj(); }; maluj();
  const wz = (t.wzory ?? []).map(wzor), obok = (t.obok ?? []).map(technikaId), gr = GRUPY_T.find(([k]) => k === t.gr);
  return el('main.ekran', el('a.powrot', { href: '#/techniki' }, ikona('wstecz', 18), 'Techniki'), el('h1', t.nazwa), el('p.info', el('span.trud', { 'data-t': String(t.trud) }, TRUDNOSC[t.trud]), `, ${gr[1].toLowerCase()}. Po angielsku: `, el('span', { lang: 'en' }, t.ang)), el('p.wstep', t.po),
    t.liczy ? kalkulatorRowno() : '', el('ol.kroki-lekcji', t.kroki.map(krok)), t.rada ? el('p.rada', el('strong', 'Wskazówka: '), t.rada) : '',
    wz.length ? [el('h2', 'Wypróbuj na wzorze'), el('div.siatka-wzorow', wz.map((w) => el('a.karta-wzoru', { href: `#/wzor/${w.id}` }, el('div.mini', miniatura(schematWzoru(w), w.kat)), el('strong', w.nazwa), el('span.trud', { 'data-t': String(w.trud) }, TRUDNOSC[w.trud]))))] : '',
    obok.length ? [el('h2', 'Podobne i przydatne'), listaTechnik(obok)] : '', el('div.rzad-przyciskow', guzik, el('a.duzy.cichy', { href: '#/techniki' }, 'Wszystkie techniki')));
}
