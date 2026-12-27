// Małe pomocniki do budowania ekranów.
/** el('div.klasa#id', {atrybuty, onclick}, ...dzieci) */
export function el(sel, attr = {}, ...dzieci) {
  const m = sel.match(/^([a-z0-9]+)?(.*)$/i), e = document.createElement(m[1] || 'div');
  for (const t of m[2].match(/[.#][^.#]+/g) ?? []) if (t[0] === '.') e.classList.add(t.slice(1)); else e.id = t.slice(1);
  if (attr === null || typeof attr !== 'object' || attr instanceof Node || Array.isArray(attr)) { dzieci.unshift(attr); attr = {}; }
  for (const [k, v] of Object.entries(attr)) { if (v === null || v === undefined || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.classList.add(...String(v).split(/\s+/).filter(Boolean)); else if (k === 'html') e.innerHTML = v; else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v); else if (k in e && !['list', 'type', 'form'].includes(k) && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...dzieci.flat(9).filter((d) => d !== null && d !== undefined && d !== false)); return e;
}
const IK = { // ikony rysowane kreską, siatka 24
  start: 'M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5', wzory: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', aparat: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7', kurs: 'M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.6 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14', projekty: 'M3 6h7l2 2h9v11H3z',
  wstecz: 'M15 5l-7 7 7 7', cofnij: 'M9 7L4 12l5 5M4 12h11a5 5 0 010 10h-3', ponow: 'M15 7l5 5-5 5M20 12H9a5 5 0 000 10h3', wiecej: 'M12 5v.01M12 12v.01M12 19v.01', olowek: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', reka: 'M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3', powt: 'M4 4h4M4 4v4M20 4h-4M20 4v4M4 20h4M4 20v-4M20 20h-4M20 20v-4M9 12h6', zdjecie: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M16 9v.01', druty: 'M4 4l14 14M20 4L6 18M18 18l2 2M6 18l-2 2', kolo: 'M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  pobierz: 'M12 3v12M7 11l5 5 5-5M4 20h16', kosz: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', kopia: 'M8 8h12v12H8zM4 16V4h12', ok: 'M4 12l6 6L20 6', kropla: 'M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z', szukaj: 'M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L21 21', rozdzka: 'M4 20L15 9M17 3v4M15 5h4M20 10v3M18.5 11.5h3M9 3v3M7.5 4.5h3', wypelnij: 'M5 12l7-7 7 7-7 7zM19 15c1.5 2 2 3 2 4a2 2 0 01-4 0c0-1 .5-2 2-4' };
export function ikona(n, r = 24) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', r); s.setAttribute('height', r); s.setAttribute('aria-hidden', 'true'); s.classList.add('ikona'); s.innerHTML = `<path d="${IK[n]}"/>`; return s; }

let dymek; export function powiedz(t, ms = 2800) { dymek?.remove(); dymek = el('div.dymek', { role: 'status' }, t); document.body.append(dymek); const d = dymek; setTimeout(() => d.remove(), ms); }

/** Okienko od dołu ekranu. Zwraca { zamknij }. */
export function okienko(tytul, ...tresc) {
  const d = el('dialog.okno'); const zamknij = () => { d.close(); d.remove(); };
  d.append(el('div.okno-gora', el('h2', tytul), el('button.ikonowy', { type: 'button', 'aria-label': 'Zamknij', onclick: zamknij }, '✕')), el('div.okno-tresc', ...tresc));
  d.addEventListener('click', (e) => { if (e.target === d) zamknij(); }); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); return { zamknij, d };
}
export function zapytaj(tekst, tak = 'Tak', nie = 'Anuluj') { return new Promise((r) => { let w = false; const o = okienko(tekst, el('div.rzad-przyciskow', el('button.duzy', { type: 'button', onclick: () => { w = true; o.zamknij(); } }, tak), el('button.duzy.cichy', { type: 'button', onclick: () => o.zamknij() }, nie))); o.d.addEventListener('close', () => r(w)); }); }

export function suwak(etykieta, { min, max, krok = 1, wartosc, opis = (v) => v, onzmiana, id }) {
  const o = el('output', String(opis(wartosc))), i = el('input', { type: 'range', min: String(min), max: String(max), step: String(krok), value: String(wartosc), id: id ?? null, 'aria-label': etykieta, oninput: () => { o.textContent = opis(+i.value); onzmiana(+i.value); } });
  const krokuj = (d) => () => { i.value = +i.value + d * krok; i.dispatchEvent(new Event('input')); };
  const w = el('div.suwak', el('div.suwak-gora', el('span', etykieta), o), el('div.suwak-dol', el('button', { type: 'button', 'aria-label': `${etykieta}: mniej`, onclick: krokuj(-1) }, '−'), i, el('button', { type: 'button', 'aria-label': `${etykieta}: więcej`, onclick: krokuj(1) }, '+')));
  w.ustaw = (v) => { i.value = v; o.textContent = opis(+i.value); }; return w;
}
export function wybor(etykieta, opcje, wartosc, onzmiana) {
  const g = el('div.segmenty', { role: 'group', 'aria-label': etykieta }); const maluj = (v) => [...g.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(v))));
  for (const [v, t] of opcje) g.append(el('button', { type: 'button', 'data-v': String(v), onclick: () => { maluj(v); onzmiana(v); } }, t)); maluj(wartosc); const w = el('div.pole', el('span.pole-nazwa', etykieta), g); w.ustaw = maluj; return w;
}
export function przelacznik(etykieta, wl, onzmiana, opis) { return el('label.przelacznik', el('input', { type: 'checkbox', checked: wl, onchange: (e) => onzmiana(e.target.checked) }), el('span', etykieta, opis && el('small', opis))); }
export const opoznij = (f, ms = 160) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
export function pobierz(blob, nazwa) { const a = el('a', { href: URL.createObjectURL(blob), download: nazwa }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
export const bezpiecznaNazwa = (n) => n.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'schemat';
