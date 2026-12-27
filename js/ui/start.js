// Ekran startowy i ustawienia.
import { el, wybor, przelacznik, powiedz } from './dom.js';
import { ustawienia, zmienUstawienia, listaProjektow } from '../magazyn.js';
import { USTAWIENIA_RYSUNKU, obrazSchematu } from './rysuj.js';
import { wzor, schematWzoru } from '../dane/wzory.js';
import { miniatura } from './wzory.js';
import { LEKCJE } from '../dane/lekcje.js';

export async function ekranStart() {
  const p = (await listaProjektow().catch(() => []))[0], u = ustawienia(), l = LEKCJE.find((x) => !u.lekcje.includes(x.id));
  const w = wzor('listki'), s = schematWzoru(w), dz = miniatura(s, 'azur', 16, 30, 26), sc = obrazSchematu(s, { k: 16, numery: false });
  return el('main.ekran.start', el('div.baner', { 'aria-hidden': 'true' }, el('div.pol', dz), el('div.pol', sc)), el('h1', 'Ze zdjęcia na druty i szydełko'), el('p.wstep', 'Zrób zdjęcie obrazka albo dzianiny, a dostaniesz schemat z opisem po polsku.'), el('a.duzy.pelny', { href: '#/nowy' }, 'Nowy schemat ze zdjęcia'),
    p ? el('a.wiersz', { href: `#/${p.typ === 'szydelko' ? (p.postep ? 'szydelkuj' : 'szedytor') : p.postep ? 'dziergaj' : 'edytor'}/${p.id}` }, el('span', el('strong', p.postep ? (p.typ === 'szydelko' ? 'Szydełkuj dalej' : 'Dziergaj dalej') : 'Ostatni projekt'), el('span', p.postep ? `${p.nazwa}, rząd ${p.postep.rzad + (p.typ === 'szydelko' ? 0 : 1)}` : p.nazwa))) : '',
    l ? el('a.wiersz', { href: `#/kurs/${l.id}` }, el('span', el('strong', u.lekcje.length ? 'Następna lekcja' : 'Pierwszy raz masz druty w ręku?'), el('span', `${l.nazwa}, ${l.czas}`))) : '',
    el('a.wiersz', { href: '#/wzory' }, el('span', el('strong', 'Gotowe wzory'), el('span', 'Ażury, warkocze, ściągacze, mozaika i motywy kolorowe'))), el('a.wiersz', { href: '#/techniki' }, el('span', el('strong', 'Techniki na druty'), el('span', 'Skarpetki, rzędy skrócone, zszywanie, dziurki na guziki'))), el('a.wiersz', { href: '#/szydelko' }, el('span', el('strong', 'Szydełko'), el('span', 'Wzory i instrukcje krok po kroku'))), el('a.wiersz', { href: '#/slownik' }, el('span', el('strong', 'Słownik'), el('span', 'Polskie nazwy, symbole i angielskie skróty'))), el('a.wiersz', { href: '#/ustawienia' }, el('span', el('strong', 'Ustawienia'), el('span', 'Wygląd, symbole i pomoc AI'))));
}
export function zastosujUstawienia() { const u = ustawienia(); USTAWIENIA_RYSUNKU.praweJakoKreska = u.praweJakoKreska; if (u.motyw === 'auto') delete document.documentElement.dataset.motyw; else document.documentElement.dataset.motyw = u.motyw; }
export function ekranUstawienia() {
  const u = ustawienia(), zm = (z) => { zmienUstawienia(z); zastosujUstawienia(); }; const k = el('input', { type: 'password', value: u.kluczAI, autocomplete: 'off', spellcheck: 'false', placeholder: 'sk-ant-…' }), m = el('input', { type: 'text', value: u.modelAI, spellcheck: 'false' });
  return el('main.ekran', el('h1', 'Ustawienia'), wybor('Wygląd', [['auto', 'Jak w telefonie'], ['jasny', 'Jasny'], ['ciemny', 'Ciemny']], u.motyw, (v) => zm({ motyw: v })), przelacznik('Oczko prawe jako kreska', u.praweJakoKreska, (v) => zm({ praweJakoKreska: v }), 'Po wyłączeniu kratka jest pusta, jak w wielu zagranicznych schematach.'),
    el('h2', 'Pomoc AI (nieobowiązkowa)'), el('p', 'Aplikacja działa bez AI. Jeśli masz własny klucz API do usługi Claude, przy zdjęciu dzianiny pojawi się dodatkowy przycisk. Po jego naciśnięciu wycięty fragment zdjęcia trafia do firmy Anthropic, a za zapytanie płaci właściciel klucza.'), el('p.wazne', 'Klucz jest zapisany tylko w tej przeglądarce, ale bez szyfrowania. Nie wpisuj go na cudzym telefonie i ustaw limit wydatków na koncie.'),
    el('label.pole', el('span.pole-nazwa', 'Klucz API'), k), el('label.pole', el('span.pole-nazwa', 'Model'), m), el('div.rzad-przyciskow', el('button.duzy', { type: 'button', onclick: () => { zm({ kluczAI: k.value.trim(), modelAI: m.value.trim() || 'claude-opus-5-6' }); powiedz(k.value.trim() ? 'Klucz zapisany w tej przeglądarce.' : 'Klucz usunięty.'); } }, 'Zapisz'), el('button.duzy.cichy', { type: 'button', onclick: () => { k.value = ''; zm({ kluczAI: '' }); powiedz('Klucz usunięty.'); } }, 'Usuń klucz')),
    el('h2', 'Prywatność'), el('p', 'Zdjęcia i projekty zostają na tym telefonie. Aplikacja niczego nie wysyła, chyba że samodzielnie użyjesz pomocy AI.'));
}
