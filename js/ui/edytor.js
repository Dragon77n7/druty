// Edytor schematu: dotyk, powiększanie dwoma palcami, cofanie, paleta symboli, zdjęcie obok, opis i podgląd.
import { el, ikona, powiedz, okienko, zapytaj, suwak, wybor, przelacznik, opoznij, pobierz, bezpiecznaNazwa } from './dom.js';
import * as M from '../model/schemat.js';
import { SYMBOLE, GRUPY, czyWarkocz, ileOczek, odmien } from '../model/symbole.js';
import { instrukcje, wierszOpisu, wstepOpisu } from '../model/instrukcje.js';
import { rysujSchemat, rysujSymbol, wysKratki, obrazDzianiny, BRAK, jasny } from './rysuj.js';
import { wyrownaj } from '../obraz/logika.js';
import { nazwaKoloru } from '../obraz/kolor.js';
import { zapiszProjekt, wczytajProjekt, usunProjekt } from '../magazyn.js';
import { kalkulator } from './rozmiar.js';
import { png, pdf, drukuj } from '../eksport.js';

export function kafelek(id, r = 36, n = czyWarkocz(id) ? 4 : 1) { const d = 2, c = el('canvas.glif'); c.width = r * d * (n > 1 ? 1.6 : 1); c.height = r * d; c.style.width = `${c.width / d}px`; c.style.height = `${r}px`; const g = c.getContext('2d'), k = n > 1 ? c.width / n : c.height; g.fillStyle = id === '.' ? BRAK : '#fff'; g.fillRect(0, 0, c.width, c.height); if (id !== '.') rysujSymbol(g, id, 0, (c.height - k) / 2, k, n); return c; }

export function legenda(s) {
  if (s.typ === 'kolor') return el('ul.legenda', s.paleta.map((p) => el('li', el('span.probka', { style: { background: p.hex } }), el('span', el('strong', p.litera), ` ${p.nazwa ?? ''}`))));
  return el('ul.legenda', M.uzyteSymbole(s).map((id) => el('li', kafelek(id, 34), el('span', el('strong', SYMBOLE[id].nazwa), el('span.ang', ` ${SYMBOLE[id].ang}`), el('br'), SYMBOLE[id].opis))));
}
export function opisSlowny(s) {
  const kor = el('div'); let jezyk = 'pl';
  const maluj = () => { lista.replaceChildren(...instrukcje(s, { jezyk }).map((i) => el('li', { class: i.powrotny ? 'powrotny' : null }, wierszOpisu(i, s, jezyk)))); };
  const lista = el('ol.opis'); kor.append(el('p.info', wstepOpisu(s)), s.typ === 'oczka' ? wybor('Język opisu', [['pl', 'Polski'], ['en', 'Angielskie skróty']], 'pl', (v) => { jezyk = v; maluj(); }) : '', lista,
    el('button.cichy.duzy', { type: 'button', onclick: async () => { try { await navigator.clipboard.writeText([s.nazwa, wstepOpisu(s), ...instrukcje(s, { jezyk }).map((i) => wierszOpisu(i, s, jezyk))].join('\n')); powiedz('Opis skopiowany.'); } catch { powiedz('Przeglądarka nie pozwoliła skopiować tekstu.'); } } }, 'Kopiuj opis'), el('h2', 'Legenda'), legenda(s)); maluj(); return kor;
}

export async function ekranEdytor(id) {
  let s = await wczytajProjekt(id); if (!s) return el('main.ekran', el('h1', 'Nie ma takiego projektu'), el('a.duzy', { href: '#/projekty' }, 'Moje projekty'));
  const hist = new M.Historia(); let narz = 'maluj', sym = s.typ === 'kolor' ? Math.min(1, s.paleta.length - 1) : 'o', szerW = 4, akt = { x: Math.floor(s.w / 2), y: 0 }, widok = { k: 24, x: 0, y: 0 }, pokazPew = !!s.pewnosc, pokazZdj = !!s.zdjecie, karta = 'schemat', dopas = false;
  const cv = el('canvas.plotno', { tabindex: '0', 'aria-label': 'Schemat do edycji. Strzałki przesuwają kratkę, Enter wstawia symbol.' }), g = cv.getContext('2d'), stan = el('div.stan', { 'aria-live': 'polite' }), uw = el('button.uwagi', { type: 'button', hidden: true }), pal = el('div.paleta', { role: 'group', 'aria-label': 'Symbole' }), narzedzia = el('div.narzedzia'), zdjPole = el('div.zdj-pole'), bC = el('button.ikonowy#cofnij', { type: 'button', 'aria-label': 'Cofnij', onclick: () => zHist('cofnij') }, ikona('cofnij')), bP = el('button.ikonowy#ponow', { type: 'button', 'aria-label': 'Ponów', onclick: () => zHist('ponow') }, ikona('ponow'));
  const nazwa = el('strong.nazwa', s.nazwa); let obrZdj = null; if (s.zdjecie) { obrZdj = new Image(); obrZdj.onload = () => malujZdj(); obrZdj.src = s.zdjecie; }
  const zapisz = opoznij(() => zapiszProjekt(s).catch(() => powiedz('Nie udało się zapisać. Sprawdź, czy telefon ma wolne miejsce.', 5000)), 500);

  const marg = () => ({ l: 40, d: 26 });
  const dopasuj = () => { const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return; const m = marg(), kx = (W - 2 * m.l) / s.w, stos = wysKratki(s, 100) / 100, ky = (H - m.d - 14) / (s.h * stos); widok.k = Math.max(5, Math.min(44, Math.min(kx, ky))); if (widok.k < 15) widok.k = Math.min(20, Math.max(widok.k, Math.min(kx, 20)));
    const w = s.w * widok.k, h = s.h * wysKratki(s, widok.k); widok.x = w + 2 * m.l <= W ? (W - w) / 2 : W - w - m.l; widok.y = h + m.d + 14 <= H ? (H - m.d - h) / 2 + 4 : H - h - m.d; dopas = true; };
  let klatka = 0; const maluj = () => { if (!klatka) klatka = requestAnimationFrame(() => { klatka = 0; rysuj(); }); };
  function rysuj() {
    const d = Math.min(devicePixelRatio || 1, 2.5), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } if (!dopas) dopasuj();
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); const ciemny = getComputedStyle(cv).getPropertyValue('--tusz').trim() || '#333';
    rysujSchemat(g, s, { x0: widok.x, y0: widok.y, k: widok.k, pewnosc: pokazPew, bledy: new Set(M.sprawdz(s).map((u) => u.y)), okno: { x: 0, y: 0, w: W, h: H }, kolorNumerow: ciemny });
    const kh = wysKratki(s, widok.k); g.strokeStyle = '#c2255c'; g.lineWidth = 2.5; g.strokeRect(widok.x + akt.x * widok.k, widok.y + (s.h - 1 - akt.y) * kh, widok.k, kh); malujZdj();
  }
  const zc = el('canvas');
  function malujZdj() { if (!pokazZdj || !obrZdj?.complete || !obrZdj.naturalWidth) return; if (!zc.isConnected) zdjPole.replaceChildren(zc); const c = zc, q = c.getContext('2d'); c.width = obrZdj.naturalWidth; c.height = obrZdj.naturalHeight; q.drawImage(obrZdj, 0, 0); const px = s.siatka?.x?.[akt.x], py = s.siatka?.y?.[akt.y]?.[akt.x]; if (px !== undefined && py !== undefined) { const r = c.width / s.w; q.lineWidth = 5; q.strokeStyle = '#fff'; q.strokeRect(px * c.width - r / 2, py * c.height - r / 2, r, r); q.lineWidth = 3; q.strokeStyle = '#c2255c'; q.strokeRect(px * c.width - r / 2, py * c.height - r / 2, r, r); } }
  function odswiez() {
    const u = M.sprawdz(s), rz = new Set(u.map((q) => q.y)).size; uw.hidden = !u.length; uw.textContent = `Rachunek oczek nie zgadza się w ${rz} ${odmien(rz, 'rzędzie', 'rzędach', 'rzędach')}. Zobacz`; bC.disabled = !hist.wstecz.length; bP.disabled = !hist.wprzod.length; nazwa.textContent = s.nazwa; opiszKratke(); maluj();
  }
  const opiszKratke = () => { const v = s.komorki[akt.y]?.[akt.x]; if (v === undefined) return; let x = akt.x; while (v === '_' && s.komorki[akt.y][x] === '_') x--; const nr = M.czyPrawa(s, akt.y) ? s.w - akt.x : akt.x + 1, c = s.typ === 'kolor' ? `${s.paleta[v].litera} ${s.paleta[v].nazwa ?? ''}` : SYMBOLE[s.komorki[akt.y][x]].nazwa, p = pokazPew && s.pewnosc?.[akt.y] ? `, pewność ${Math.round(s.pewnosc[akt.y][akt.x] * 100)}%` : ''; stan.textContent = `Rząd ${M.nrRzedu(s, akt.y)}, oczko ${nr}: ${c}${p}. W rzędzie ${ileOczek(M.oczkaRzedu(s.komorki[akt.y], s.typ).tworzy)}.`; };
  const zmiana = (f) => { hist.zapisz(s); f(s); akt.x = Math.max(0, Math.min(s.w - 1, akt.x)); akt.y = Math.max(0, Math.min(s.h - 1, akt.y)); s.siatka = s.siatka && s.siatka.x.length === s.w && s.siatka.y.length === s.h ? s.siatka : null; zapisz(); odswiez(); };
  function zHist(co) { const st = s; s = hist[co](s); if (s !== st) { akt.x = Math.min(akt.x, s.w - 1); akt.y = Math.min(akt.y, s.h - 1); zapisz(); malujPalete(); odswiez(); } }

  // ── dotyk
  const palce = new Map(); let poc = null, przedKreska = null, szczypta = null, powtStart = null;
  const kratka = (e) => { const b = cv.getBoundingClientRect(), x = Math.floor((e.clientX - b.left - widok.x) / widok.k), y = s.h - 1 - Math.floor((e.clientY - b.top - widok.y) / wysKratki(s, widok.k)); return x >= 0 && y >= 0 && x < s.w && y < s.h ? { x, y } : null; };
  const stawiaj = (k) => { if (!k) return; akt = k; if (M.ustaw(s, k.x, k.y, sym, szerW)) { przedKreska.zmiana = true; } odswiez(); };
  const wypelnij = (k) => { const v = s.komorki[k.y][k.x]; if (v === sym || (s.typ === 'oczka' && (czyWarkocz(sym) || czyWarkocz(v) || v === '_'))) return; zmiana(() => { const st = [[k.x, k.y]]; while (st.length) { const [x, y] = st.pop(); if (s.komorki[y]?.[x] !== v) continue; s.komorki[y][x] = sym; st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } }); };
  cv.addEventListener('pointerdown', (e) => {
    cv.setPointerCapture(e.pointerId); palce.set(e.pointerId, e); cv.focus({ preventScroll: true });
    if (palce.size === 2) { if (przedKreska?.zmiana) s = JSON.parse(przedKreska.kopia); przedKreska = null; powtStart = null; const [a, b] = [...palce.values()]; szczypta = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), mx: (a.clientX + b.clientX) / 2, my: (a.clientY + b.clientY) / 2 }; odswiez(); return; }
    if (palce.size > 2) return; const k = kratka(e); poc = { x: e.clientX, y: e.clientY };
    if (narz === 'maluj' && e.button !== 1) { przedKreska = { kopia: JSON.stringify(s), zmiana: false }; stawiaj(k); } else if (k) { akt = k; if (narz === 'powt') powtStart = k; if (narz === 'wypelnij') wypelnij(k); odswiez(); }
  });
  cv.addEventListener('pointermove', (e) => {
    if (!palce.has(e.pointerId)) return; const st = palce.get(e.pointerId); palce.set(e.pointerId, e);
    if (palce.size === 2 && szczypta) { const [a, b] = [...palce.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), mx = (a.clientX + b.clientX) / 2, my = (a.clientY + b.clientY) / 2; powieksz(d / (szczypta.d || 1), mx, my); widok.x += mx - szczypta.mx; widok.y += my - szczypta.my; szczypta = { d, mx, my }; maluj(); return; }
    if (palce.size !== 1) return; if (narz === 'maluj' && przedKreska) { const n = Math.max(1, Math.ceil(Math.hypot(e.clientX - st.clientX, e.clientY - st.clientY) / (widok.k / 2))); if (!czyWarkocz(sym)) for (let i = 1; i <= n; i++) { const k = kratka({ clientX: st.clientX + ((e.clientX - st.clientX) * i) / n, clientY: st.clientY + ((e.clientY - st.clientY) * i) / n }); if (k && (k.x !== akt.x || k.y !== akt.y)) stawiaj(k); } }
    else if (narz === 'przesun' || narz === 'wypelnij') { widok.x += e.clientX - st.clientX; widok.y += e.clientY - st.clientY; maluj(); }
    else if (narz === 'powt' && powtStart) { const k = kratka(e); if (k) { s.powt = { x0: Math.min(k.x, powtStart.x), x1: Math.max(k.x, powtStart.x), y0: Math.min(k.y, powtStart.y), y1: Math.max(k.y, powtStart.y) }; maluj(); } }
  });
  const pusc = (e) => { palce.delete(e.pointerId); if (palce.size < 2) szczypta = null; if (przedKreska) { if (przedKreska.zmiana) { hist.wstecz.push(przedKreska.kopia); hist.wprzod = []; if (hist.wstecz.length > hist.max) hist.wstecz.shift(); zapisz(); } przedKreska = null; odswiez(); } if (powtStart) { powtStart = null; zapisz(); odswiez(); } };
  cv.addEventListener('pointerup', pusc); cv.addEventListener('pointercancel', pusc);
  function powieksz(f, cx, cy) { const b = cv.getBoundingClientRect(), x = cx - b.left, y = cy - b.top, k = Math.max(4, Math.min(80, widok.k * f)), q = k / widok.k; widok.x = x - (x - widok.x) * q; widok.y = y - (y - widok.y) * q; widok.k = k; }
  cv.addEventListener('wheel', (e) => { e.preventDefault(); powieksz(Math.exp(-e.deltaY / 400), e.clientX, e.clientY); maluj(); }, { passive: false });
  cv.addEventListener('keydown', (e) => { const r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (r) { e.preventDefault(); akt = { x: Math.max(0, Math.min(s.w - 1, akt.x + r[0])), y: Math.max(0, Math.min(s.h - 1, akt.y + r[1])) }; odswiez(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zmiana(() => M.ustaw(s, akt.x, akt.y, sym, szerW)); } else if (e.ctrlKey && e.key === 'z') { e.preventDefault(); zHist('cofnij'); } else if (e.ctrlKey && e.key === 'y') { e.preventDefault(); zHist('ponow'); } });

  // ── paleta i narzędzia
  function malujPalete() {
    pal.replaceChildren();
    if (s.typ === 'kolor') { sym = Math.min(sym, s.paleta.length - 1); s.paleta.forEach((p, i) => pal.append(el('button.symbol', { type: 'button', 'aria-pressed': String(i === sym), onclick: () => { sym = i; naMaluj(); } }, el('span.kolor', { style: { background: p.hex, color: jasny(p.hex) ? '#1d1a26' : '#fff' } }, p.litera), el('span', p.nazwa ?? '')))); pal.append(el('button.symbol', { type: 'button', onclick: kolory }, el('span.kolor.plus', '+'), el('span', 'zmień kolory'))); return; }
    if (czyWarkocz(sym)) pal.append(el('div.szer', el('span', 'Z ilu oczek?'), [2, 3, 4, 6, 8].map((n) => el('button', { type: 'button', 'aria-pressed': String(n === szerW), onclick: () => { szerW = n; malujPalete(); } }, String(n)))));
    for (const [gr] of GRUPY) for (const [i, q] of Object.entries(SYMBOLE)) if (q.grupa === gr) pal.append(el('button.symbol', { type: 'button', title: q.opis, 'data-id': i, 'aria-pressed': String(i === sym), onclick: () => { sym = i; naMaluj(); } }, kafelek(i, 32), el('span', q.nazwa)));
  }
  const naMaluj = () => { if (narz !== 'wypelnij') narz = 'maluj'; const p = pal.scrollLeft; malujPalete(); pal.scrollLeft = p; malujNarz(); };
  const malujNarz = () => narzedzia.replaceChildren(...[['maluj', 'olowek', 'Rysuj'], ['przesun', 'reka', 'Przesuń'], ['wypelnij', 'wypelnij', 'Wypełnij'], ['powt', 'powt', 'Powtórzenie']].map(([n, i, t]) => el('button', { type: 'button', 'data-n': n, 'aria-pressed': String(narz === n), onclick: () => { narz = n; malujNarz(); if (n === 'powt') powiedz('Przeciągnij palcem po fragmencie, który ma się powtarzać.'); } }, ikona(i, 20), el('span', t))),
    s.zdjecie ? el('button', { type: 'button', 'aria-pressed': String(pokazZdj), onclick: () => { pokazZdj = !pokazZdj; zdjPole.hidden = !pokazZdj; dopas = false; malujNarz(); maluj(); } }, ikona('zdjecie', 20), el('span', 'Zdjęcie')) : '', s.pewnosc ? el('button', { type: 'button', 'aria-pressed': String(pokazPew), onclick: () => { pokazPew = !pokazPew; malujNarz(); odswiez(); } }, ikona('kropla', 20), el('span', 'Pewność')) : '');
  function kolory() {
    const l = el('div.paleta-edycja'); const rys = () => { l.replaceChildren(...s.paleta.map((p, i) => el('label.barwa', el('input', { type: 'color', value: p.hex, onchange: (e) => { zmiana(() => { s.paleta[i].hex = e.target.value; s.paleta[i].nazwa = nazwaKoloru(e.target.value); }); rys(); malujPalete(); } }), el('span', `${p.litera} ${p.nazwa ?? ''}`)))); };
    rys(); okienko('Kolory', l, s.paleta.length < M.LITERY.length ? el('button.duzy.cichy', { type: 'button', onclick: () => { zmiana(() => s.paleta.push({ hex: '#e0a526', nazwa: nazwaKoloru('#e0a526'), litera: M.LITERY[s.paleta.length] })); rys(); malujPalete(); } }, 'Dodaj kolor') : '');
  }
  uw.onclick = () => { const u = M.sprawdz(s); const o = okienko('Rachunek oczek', el('p', 'Każdy rząd musi zabrać z drutu dokładnie tyle oczek, ile zostawił poprzedni. Narzut dodaje oczko, a zmniejszenie je odejmuje.'), el('ul.lista-uwag', u.map((q) => el('li', el('button', { type: 'button', onclick: () => { akt = { x: akt.x, y: q.y }; o.zamknij(); odswiez(); } }, q.tekst)))), el('button.duzy', { type: 'button', onclick: () => { let z = []; zmiana(() => { z = wyrownaj(s); }); o.zamknij(); const zost = M.sprawdz(s).length; powiedz(z.length ? `Poprawione rzędy: ${z.map((y) => M.nrRzedu(s, y)).join(', ')}.${zost ? ' Część wymaga ręcznej poprawki.' : ''}` : 'Tego nie umiem poprawić automatycznie. Popraw rząd ręcznie.', 4500); } }, 'Popraw automatycznie'), el('p.podpowiedz', 'Automat dodaje zmniejszenia przy narzutach albo usuwa nadmiarowe. Można to cofnąć.')); };

  function menu() {
    const o = okienko('Schemat', el('label.pole', el('span.pole-nazwa', 'Nazwa'), el('input', { type: 'text', value: s.nazwa, maxlength: '80', onchange: (e) => zmiana(() => { s.nazwa = e.target.value.trim() || 'Bez nazwy'; }) })),
      el('h3', 'Zapisz lub wydrukuj'), el('div.rzad-przyciskow', ...[['Obrazek PNG', async () => pobierz(await png(s), `${bezpiecznaNazwa(s.nazwa)}.png`)], ['Plik PDF', async () => pobierz(await pdf(s), `${bezpiecznaNazwa(s.nazwa)}.pdf`)], ['Drukuj', () => { o.zamknij(); return drukuj(s); }]].map(([t, f]) => el('button', { type: 'button', onclick: async () => { try { await f(); } catch (e) { console.error(e); powiedz('Nie udało się przygotować pliku.'); } } }, t))),
      el('h3', `Rząd ${M.nrRzedu(s, akt.y)} i zaznaczona kolumna`), el('div.rzad-przyciskow', ...[['Wstaw rząd wyżej', () => M.wstawRzad(s, akt.y + 1)], ['Wstaw rząd niżej', () => M.wstawRzad(s, akt.y)], ['Usuń rząd', () => M.usunRzad(s, akt.y)], ['Wstaw kolumnę z lewej', () => M.wstawKolumne(s, akt.x)], ['Wstaw kolumnę z prawej', () => M.wstawKolumne(s, akt.x + 1)], ['Usuń kolumnę', () => M.usunKolumne(s, akt.x)], ['Odbij lewo–prawo', () => M.odbij(s)], ...(s.powt ? [['Usuń znacznik powtórzenia', () => { s.powt = null; }]] : [])].map(([t, f]) => el('button', { type: 'button', onclick: () => { zmiana(f); dopas = false; maluj(); powiedz('Gotowe.'); } }, t))),
      el('h3', 'Jak przerabiać'), s.typ === 'oczka' ? przelacznik('Schemat pokazuje tylko rzędy nieparzyste', s.tylkoPrawa, (v) => zmiana(() => { s.tylkoPrawa = v; }), 'Typowe dla ażuru. Rzędy powrotne dopisze aplikacja.') : '', przelacznik('Robótka w okrążeniach', s.okrazenia, (v) => zmiana(() => { s.okrazenia = v; }), 'Czapka, komin, skarpeta: cały czas widać prawą stronę.'),
      s.typ === 'kolor' ? el('div', suwak('Oczek na 10 cm', { min: 8, max: 40, wartosc: s.probka.oczka, onzmiana: (v) => { s.probka.oczka = v; zapisz(); maluj(); } }), suwak('Rzędów na 10 cm', { min: 8, max: 60, wartosc: s.probka.rzedy, onzmiana: (v) => { s.probka.rzedy = v; zapisz(); maluj(); } })) : '',
      el('details', el('summary', 'Ile oczek nabrać?'), kalkulator(s, (r) => { Object.assign(s, r); zapisz(); })),
      el('h3', 'Projekt'), el('div.rzad-przyciskow', el('button', { type: 'button', onclick: async () => { const k = M.kopia(s); k.id = M.noweId(); k.nazwa += ' (kopia)'; delete k.utworzono; delete k.postep; await zapiszProjekt(k); o.zamknij(); location.hash = `#/edytor/${k.id}`; } }, 'Zrób kopię'), el('button.grozny', { type: 'button', onclick: async () => { o.zamknij(); if (await zapytaj(`Usunąć projekt „${s.nazwa}”? Tego nie da się cofnąć.`, 'Usuń')) { await usunProjekt(s.id); location.hash = '#/projekty'; } } }, 'Usuń projekt')));
  }

  const srodek = el('div.edytor-srodek'), kZakl = el('div.segmenty.zakladki', { role: 'group', 'aria-label': 'Widok' });
  const zakladka = (z) => { karta = z; kZakl.replaceChildren(...[['schemat', 'Schemat'], ['opis', 'Opis'], ['podglad', 'Podgląd']].map(([v, t]) => el('button', { type: 'button', 'data-v': v, 'aria-pressed': String(v === z), onclick: () => zakladka(v) }, t)));
    if (z === 'schemat') { zdjPole.hidden = !pokazZdj; srodek.replaceChildren(el('div.edytor-pola', zdjPole, el('div.plotno-pole', cv, uw)), stan, narzedzia, pal); dopas = false; requestAnimationFrame(odswiez); }
    else if (z === 'opis') srodek.replaceChildren(el('div.przewijane', opisSlowny(s)));
    else { let kol = '#4a8fa8'; const pole = el('div.podglad-pole'); const r = () => { const p = s.powt, pw = p ? p.x1 - p.x0 + 1 : s.w, rx = Math.max(1, Math.min(6, Math.round(40 / pw))), ry = Math.max(1, Math.min(6, Math.round((s.tylkoPrawa ? 24 : 48) / s.h))); const c = obrazDzianiny(s, { oczko: Math.max(7, Math.min(24, Math.floor(1000 / (pw * rx)))), kolor: kol, razyX: s.typ === 'kolor' && !p ? 1 : rx, razyY: s.typ === 'kolor' && !p ? 1 : ry }); c.classList.add('wynik'); pole.replaceChildren(c); }; r();
      srodek.replaceChildren(el('div.przewijane', el('p.podpowiedz', 'Tak mniej więcej będzie wyglądać dzianina. Prawdziwa jest bardziej miękka.'), s.typ === 'oczka' ? el('label.barwa', el('input', { type: 'color', value: kol, oninput: (e) => { kol = e.target.value; r(); } }), el('span', 'Kolor włóczki')) : '', pole)); } };
  const kor = el('main.edytor', el('header.pasek', el('a.ikonowy', { href: '#/projekty', 'aria-label': 'Wróć do projektów' }, ikona('wstecz')), nazwa, bC, bP, el('a.duzy.maly#dziergaj', { href: `#/dziergaj/${s.id}`, onclick: () => zapiszProjekt(s) }, 'Dziergaj'), el('button.ikonowy#menu', { type: 'button', 'aria-label': 'Więcej opcji', onclick: menu }, ikona('wiecej'))), kZakl, srodek);
  malujNarz(); malujPalete(); zakladka('schemat'); new ResizeObserver(() => { dopas = false; maluj(); }).observe(cv);
  kor.stan = () => ({ s, widok, akt }); return kor;
}
