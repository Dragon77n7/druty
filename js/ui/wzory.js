// Biblioteka wzorów i lista projektów.
import { el, ikona, powiedz, zapytaj, pobierz } from './dom.js';
import { WZORY, ODMIANY, KATEGORIE, TRUDNOSC, schematWzoru, wzor } from '../dane/wzory.js';
import { obrazDzianiny, obrazSchematu } from './rysuj.js';
import { falujacy } from './azur.js';
import { kalkulator } from './rozmiar.js';
import { opisSlowny } from './edytor.js';
import { zapiszProjekt, listaProjektow, usunProjekt, poprawnyProjekt } from '../magazyn.js';
import { nowySchemat, noweId, liczbaRzedow, napraw } from '../model/schemat.js';
import { SYMBOLE, ileOczek, odmien } from '../model/symbole.js';

const BARWY = { tekstury: '#d9a05b', azur: '#5fa8a0', warkocze: '#8e6bb0' };
export function miniatura(s, kat = 'azur', oczko = 9, szer = 26, rzedow = 34) { const p = s.powt, pw = p ? p.x1 - p.x0 + 1 : s.w, h = liczbaRzedow(s); return obrazDzianiny(s, { oczko, kolor: BARWY[kat] ?? BARWY.azur, razyX: p ? Math.max(falujacy(s) && pw < 24 ? 2 : 1, Math.ceil((szer - (falujacy(s) ? 0 : s.w - pw)) / pw)) : 1, razyY: p ? Math.max(1, Math.ceil(rzedow / h)) : 1 }); }
let filtr = { kat: '', trud: 0, szukaj: '' };
export function ekranWzory() {
  const siatka = el('div.siatka-wzorow'), licz = el('p.info', { 'aria-live': 'polite' }); const ob = new IntersectionObserver((w) => { for (const q of w) if (q.isIntersecting) { ob.unobserve(q.target); const d = wzor(q.target.dataset.id), c = miniatura(schematWzoru(d), d.kat); q.target.append(c); } }, { rootMargin: '300px' });
  const zeton = (t, war, pole, v) => el('button.zeton', { type: 'button', 'aria-pressed': String(war), onclick: () => { filtr[pole] = v; maluj(); } }, t); const f1 = el('div.zetony', { role: 'group', 'aria-label': 'Rodzaj wzoru' }), f2 = el('div.zetony', { role: 'group', 'aria-label': 'Trudność' });
  const maluj = () => { f1.replaceChildren(zeton('Wszystkie', !filtr.kat, 'kat', ''), ...Object.entries(KATEGORIE).map(([k, t]) => zeton(t, filtr.kat === k, 'kat', k))); f2.replaceChildren(zeton('Każda trudność', !filtr.trud, 'trud', 0), ...Object.entries(TRUDNOSC).map(([k, t]) => zeton(t, filtr.trud === +k, 'trud', +k)));
    const q = filtr.szukaj.toLowerCase(), l = WZORY.filter((w) => (!filtr.kat || w.kat === filtr.kat) && (!filtr.trud || w.trud === filtr.trud) && (!q || `${w.nazwa} ${w.opis} ${w.na}`.toLowerCase().includes(q))); licz.textContent = l.length ? `${l.length} ${odmien(l.length, 'wzór', 'wzory', 'wzorów')}` : 'Nic nie pasuje. Zmień filtry albo szukane słowo.';
    siatka.replaceChildren(...l.map((w) => { const o = el('div.mini', { 'data-id': w.id }); ob.observe(o); return el('a.karta-wzoru', { href: `#/wzor/${w.id}` }, o, el('strong', w.nazwa), el('span.trud', { 'data-t': String(w.trud) }, TRUDNOSC[w.trud])); })); };
  maluj(); return el('main.ekran.szeroki', el('h1', 'Wzory'), el('input.szukaj', { type: 'search', placeholder: 'Szukaj, np. serce, szalik, czapka', 'aria-label': 'Szukaj wzoru', value: filtr.szukaj, oninput: (e) => { filtr.szukaj = e.target.value; maluj(); } }), f1, f2, licz, siatka);
}
export function ekranWzor(id) {
  const w = wzor(id); if (!w) return el('main.ekran', el('h1', 'Nie ma takiego wzoru'), el('a.duzy', { href: '#/wzory' }, 'Wszystkie wzory')); const s = schematWzoru(w), m = miniatura(s, w.kat, 16, 24, 32); m.classList.add('wynik');
  const rodz = w.bazowy ?? w.id, szerMotywu = (q) => q.powt[1] - q.powt[0] + 1, inne = ODMIANY.filter((q) => q.bazowy === rodz), rozmiary = inne.length ? [wzor(rodz), ...inne].sort((a, b) => szerMotywu(a) - szerMotywu(b)) : [];
  let roz = {}; const nowy = async (gdzie) => { const n = Object.assign(schematWzoru(w), roz); await zapiszProjekt(n); location.hash = `#/${gdzie}/${n.id}`; }; const sch = obrazSchematu(s, { k: Math.max(16, Math.min(34, Math.floor(1000 / s.w))) }); sch.classList.add('wynik');
  return el('main.ekran.szeroki', el('a.powrot', { href: '#/wzory' }, ikona('wstecz', 18), 'Wzory'), el('h1', w.nazwa), el('p', el('span.trud', { 'data-t': String(w.trud) }, TRUDNOSC[w.trud]), ` ${w.opis}`), el('p.info', `Pasuje na: ${w.na}.`),
    el('div.rzad-przyciskow', el('button.duzy#wzor-dziergaj', { type: 'button', onclick: () => nowy('dziergaj') }, 'Dziergaj'), el('button.duzy.cichy#wzor-edytor', { type: 'button', onclick: () => nowy('edytor') }, 'Otwórz w edytorze')),
    rozmiary.length ? el('div.pole', el('span.pole-nazwa', 'Szerokość motywu'), el('div.zetony', rozmiary.map((q) => el('a.zeton', { href: `#/wzor/${q.id}`, 'aria-current': q.id === w.id ? 'true' : null }, ileOczek(szerMotywu(q)))))) : '',
    el('div.dwie', el('div', el('h2', 'Tak to wygląda'), el('div.podglad-pole', m)), el('div', el('h2', 'Schemat'), el('div.podglad-pole', sch), el('p.podpowiedz', s.tylkoPrawa ? 'Schemat pokazuje tylko rzędy nieparzyste. Rzędy parzyste są w opisie.' : 'Czytaj od dołu. Rzędy z numerem po prawej czytaj od prawej do lewej, a z numerem po lewej od lewej do prawej.'))), el('h2', 'Ile oczek nabrać?'), kalkulator(s, (r) => { roz = r; }), el('h2', 'Opis słowny'), opisSlowny(s));
}

export async function ekranProjekty() {
  const l = await listaProjektow(); const kor = el('main.ekran.szeroki', el('h1', 'Moje projekty'));
  const wgraj = el('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { try { const d = JSON.parse(await wgraj.files[0].text()), lista = (Array.isArray(d.projekty) ? d.projekty : []).filter(poprawnyProjekt); if (!lista.length) throw new Error('pusto'); for (const p of lista) { const n = nowySchemat({ ...p }); n.id = noweId(); if (n.typ === 'oczka') n.komorki = n.komorki.map((r) => r.map((c) => (SYMBOLE[c] ? c : '|'))); napraw(n); if (typeof n.zdjecie !== 'string' || !n.zdjecie.startsWith('data:image/')) { delete n.zdjecie; delete n.siatka; } delete n.postep; await zapiszProjekt(n); } powiedz(`Wczytano: ${lista.length} ${odmien(lista.length, 'projekt', 'projekty', 'projektów')}.`); location.hash = '#/projekty'; dispatchEvent(new HashChangeEvent('hashchange')); } catch { powiedz('To nie jest kopia zapasowa z tej aplikacji.', 4000); } } });
  if (!l.length) kor.append(el('p', 'Nie masz jeszcze żadnego projektu. Zacznij od gotowego wzoru albo od zdjęcia.'), el('div.rzad-przyciskow', el('a.duzy', { href: '#/wzory' }, 'Wybierz wzór'), el('a.duzy.cichy', { href: '#/nowy' }, 'Nowy schemat')));
  kor.append(el('div.lista-projektow', l.map((s) => { const c = obrazSchematu(s, { k: Math.max(3, Math.min(14, Math.floor(260 / s.w))), numery: false }); return el('article.projekt', el('a.mini', { href: `#/edytor/${s.id}`, 'aria-label': `Otwórz ${s.nazwa}` }, c), el('div', el('a.tytul', { href: `#/edytor/${s.id}` }, s.nazwa), el('span.info', `${ileOczek(s.w)} × ${liczbaRzedow(s)} ${odmien(liczbaRzedow(s), 'rząd', 'rzędy', 'rzędów')}${s.postep ? `, jesteś w rzędzie ${s.postep.rzad + 1}` : ''}`), el('div.rzad-przyciskow', el('a.maly', { href: `#/dziergaj/${s.id}` }, s.postep ? 'Dziergaj dalej' : 'Dziergaj'), el('button.maly.cichy', { type: 'button', onclick: async (e) => { const k = e.target.closest('article'); if (await zapytaj(`Usunąć projekt „${s.nazwa}”?`, 'Usuń')) { await usunProjekt(s.id); k.remove(); } } }, 'Usuń')))); })),
    el('h2', 'Kopia zapasowa'), el('p', 'Projekty są zapisane tylko na tym telefonie. Wyczyszczenie danych przeglądarki je usuwa, dlatego co jakiś czas zapisz kopię do pliku.'), wgraj, el('div.rzad-przyciskow', l.length ? el('button.duzy.cichy', { type: 'button', onclick: async () => pobierz(new Blob([JSON.stringify({ aplikacja: 'druty', wersja: 1, projekty: await listaProjektow() })], { type: 'application/json' }), `druty-kopia-${new Date().toISOString().slice(0, 10)}.json`) }, 'Zapisz kopię') : '', el('button.duzy.cichy', { type: 'button', onclick: () => wgraj.click() }, 'Wczytaj kopię'))); return kor;
}
