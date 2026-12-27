// Ekran z propozycją schematu ze zdjęcia dzianiny: poprawianie dziurek palcem, jeden motyw albo całość, podobne gotowe wzory.
import { el, suwak, wybor, opoznij, powiedz } from './dom.js';
import { zPikseli } from './kadr.js';
import { analizaWTle } from '../obraz/licz.js';
import { schematZMotywu } from '../obraz/motyw.js';
import { wzor, schematWzoru } from '../dane/wzory.js';
import { nowySchemat, sprawdz } from '../model/schemat.js';
import { ileOczek, odmien } from '../model/symbole.js';
import { rysujSchemat } from './rysuj.js';
import { zapiszProjekt, ustawienia } from '../magazyn.js';
import { zapytajAI } from '../ai.js';

const idz = (h) => { location.hash = h; }, rzedow = (n) => `${n} ${odmien(n, 'rząd', 'rzędy', 'rzędów')}`;

/** prosty = wyprostowany wycinek zdjęcia. Rysuje ekran w elemencie kor; zmienRamke wraca do kadrowania. */
export function pokazPropozycje(kor, prosty, opcje, zmienRamke) {
  let siatka = null, wynik = null, w, h, widok = 'auto', motywPx = null, seria = 0, trwa = false, nastepne = null; let zdjC = zPikseli(prosty), krzywe = false; const cofki = [], oryginal = prosty, praca = analizaWTle();
  const czekam = el('p.liczenie', { role: 'status', hidden: true }, 'Liczę…');
  /** Liczy w tle. Gdy ktoś szybko przesuwa suwak, liczą się tylko ostatnie ustawienia. zmiana: 'nowa' | { x, y } | { lista } | null */
  async function licz(zmiana) {
    if (trwa) { nastepne = zmiana === 'nowa' || nastepne?.zmiana === 'nowa' ? { zmiana: 'nowa' } : { zmiana }; return; } trwa = true; czekam.hidden = false; seria++;
    try {
      if (wynik) await praca.wykonaj('przerwij');
      if (zmiana === 'nowa') { siatka = await praca.wykonaj('siatka', { img: { width: oryginal.width, height: oryginal.height, data: oryginal.data }, opcje: { ...opcje } }); prosty = siatka.img ?? oryginal; krzywe = !!siatka.img; zdjC = zPikseli(prosty); w = siatka.w; h = siatka.h; motywPx = null; cofki.length = 0; }
      else if (zmiana) { siatka = await praca.wykonaj('lista' in zmiana ? 'dziurki' : 'przelacz', zmiana); if (wynik) malujZdjecie(); }
      const n = await praca.wykonaj('rozpoznaj', { w, h, symetria: opcje.symetria, motywPx }); if (!nastepne) { wynik = n; warstwa = null; if (kor.isConnected) maluj(); else praca.zakoncz(); }
    } catch (e) { powiedz(e.message, 6000); }
    trwa = false; czekam.hidden = true; if (nastepne) { const z = nastepne.zmiana; nastepne = null; licz(z); }
  }
  const pole = el('div.podglad-pole.zdj-dziurki'), opisDz = el('p.info', { 'aria-live': 'polite' }), cofnij = el('button', { type: 'button', hidden: true, onclick: () => { if (!trwa) licz({ lista: cofki.pop() }); } }, 'Cofnij'), pod = el('section.podobne', { 'aria-live': 'polite' }), motyw = el('div'), sch = el('div.podglad-pole'), info = el('div');
  let warstwa = null; // punkty podobnego wzoru narysowane na zdjęciu

  function malujZdjecie() {
    const c = el('canvas.wynik', { 'aria-label': 'Zdjęcie ze znalezionymi dziurkami. Dotknij, aby dodać albo usunąć dziurkę.' }); c.width = prosty.width; c.height = prosty.height; const g = c.getContext('2d'); g.drawImage(zdjC, 0, 0);
    if (wynik.tylkoPrawa) {
      const r = Math.max(6, Math.min(12, wynik.sx * 0.42)); for (const d of siatka.dziurki) { g.lineWidth = 5; g.strokeStyle = 'rgba(30,20,40,.55)'; g.beginPath(); g.arc(d.x, d.y, r, 0, 7); g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#ffdf3f'; g.stroke(); }
      if (warstwa) for (const [x, y] of warstwa) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill(); g.fillStyle = '#d3135a'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
      c.addEventListener('click', (e) => { const b = c.getBoundingClientRect(); if (trwa) { powiedz('Jeszcze chwilę, kończę liczyć.'); return; } cofki.push(siatka.dziurki); licz({ x: ((e.clientX - b.left) / b.width) * c.width, y: ((e.clientY - b.top) / b.height) * c.height }); });
    } else {
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; for (let x = 0; x <= wynik.w; x++) { const px = wynik.srodkiX[0] + (x - 0.5) * wynik.sx; g.beginPath(); g.moveTo(px, 0); g.lineTo(px, c.height); g.stroke(); } for (let y = 0; y <= wynik.h; y++) { const py = wynik.srodkiY[0][0] - (y - 0.5) * wynik.sy; g.beginPath(); g.moveTo(0, py); g.lineTo(c.width, py); g.stroke(); }
    }
    pole.replaceChildren(c); cofnij.hidden = !cofki.length; const n = siatka.dziurki.length;
    opisDz.textContent = wynik.tylkoPrawa ? `${krzywe ? 'Zdjęcie było trochę krzywe, więc je wyprostowałem. ' : ''}Znalezione dziurki: ${n}. Brakuje którejś albo jest za dużo? Dotknij zdjęcia: puste miejsce doda dziurkę, a kółko ją usunie.` : 'Nie widać tu regularnych dziurek, więc szukam oczek prawych i lewych. Białe linie powinny trafiać między oczka. Jeśli nie trafiają, popraw liczbę oczek na dole.';
  }
  const jakoMotyw = () => wynik.motyw && widok !== 'calosc';
  function schemat(zeZdjeciem) {
    if (jakoMotyw() && wynik.motyw.faktura) { const m = wynik.motyw, nx = m.px < 6 ? Math.ceil(12 / m.px) : 1, kom = m.komorki.map((r) => Array.from({ length: nx }, () => r).flat()); return nowySchemat({ nazwa: 'Wzór ze zdjęcia', komorki: kom, powt: { x0: 0, x1: kom[0].length - 1, y0: 0, y1: m.py - 1 }, pewnosc: kom.map((r) => r.map(() => (m.zgodnosc > 0.97 ? 0.9 : 0.6))), ...(zeZdjeciem ? { zdjecie: zdjC.toDataURL('image/jpeg', 0.82) } : {}) }); }
    if (jakoMotyw()) { const m = schematZMotywu(wynik.motyw), pz = wynik.motyw.blad < 0.12 ? 0.6 : 0.3; return nowySchemat({ nazwa: 'Wzór ze zdjęcia', komorki: m.komorki, powt: m.powt, tylkoPrawa: true, pewnosc: m.komorki.map((r) => r.map((c) => (c === 'o' ? 0.9 : c === '|' ? 0.7 : pz))), ...(zeZdjeciem ? { zdjecie: zdjC.toDataURL('image/jpeg', 0.82) } : {}) }); }
    const s = nowySchemat({ nazwa: 'Wzór ze zdjęcia', komorki: wynik.komorki, tylkoPrawa: wynik.tylkoPrawa, pewnosc: wynik.pewnosc.map((r) => [...r]) });
    if (zeZdjeciem) { s.zdjecie = zdjC.toDataURL('image/jpeg', 0.82); s.siatka = { W: prosty.width, H: prosty.height, x: Array.from({ length: s.w }, (_, x) => wynik.srodkiX[x] / prosty.width), y: Array.from({ length: s.h }, (_, y) => Array.from({ length: s.w }, (_, x) => +(wynik.srodkiY[y][x] / prosty.height).toFixed(4))) }; } return s;
  }
  function malujSchemat() {
    const m = wynik.motyw, s = schemat(); sch.replaceChildren(obrazZPewnoscia(s)); const uw = sprawdz(s);
    motyw.replaceChildren(...(m ? [
      el('p', `Wzór się powtarza. Jeden motyw ma ${ileOczek(m.px)} i ${rzedow(m.faktura ? m.py : 2 * m.komorki.length)}${m.faktura ? '' : ' robótki'}.`, ' ', m.faktura ? (m.zgodnosc > 0.97 ? 'Wszystkie powtórzenia na zdjęciu mówią to samo.' : 'Powtórzenia trochę się różnią, więc pokazuję to, co widać najczęściej.') : m.blad < 0.12 ? 'Sprawdziłem go „dziergając na niby”: dziurki wypadają prawie tam, gdzie na zdjęciu.' : 'Próba „dziergania na niby” nie pasuje dokładnie do zdjęcia, więc sprawdź go uważnie.'),
      wybor('Co pokazać', [['auto', 'Motyw do powtarzania'], ['calosc', 'Całe zdjęcie']], widok, (v) => { widok = v; malujSchemat(); }),
      m.faktura ? '' : suwak('Ile oczek ma motyw', { min: Math.max(2, m.px - 5), max: m.px + 5, wartosc: m.px, id: 'motyw', opis: ileOczek, onzmiana: (v) => { motywPx = v; przelicz(null); } })] : wynik.pionowo ? [el('p', `Wzór powtarza się co ${rzedow(2 * wynik.pionowo)} robótki, więc uśredniłem powtórzenia. Na szerokość widać mniej niż jeden pełny motyw. Jeśli możesz, zrób szersze zdjęcie.`)] : []));
    info.replaceChildren(el('p.info', jakoMotyw() ? (wynik.motyw.faktura ? 'Powtarzaj cały ten fragment na szerokość i w górę. ' : 'W czerwonej ramce jest fragment do powtarzania na szerokość, a po bokach oczka brzegowe. ') : '', wynik.tylkoPrawa ? 'Schemat pokazuje co drugi rząd. Rzędy powrotne przerabia się na lewo. ' : '', uw.length ? `Rachunek oczek nie zgadza się w ${uw.length} ${odmien(uw.length, 'rzędzie', 'rzędach', 'rzędach')}.` : 'Rachunek oczek się zgadza.'), ...(m && !m.faktura ? [] : wynik.uwagi.map((u) => el('p.info', u))));
  }
  const maluj = () => { if (!wynik.tylkoPrawa) { w = wynik.w; h = wynik.h; } sw.ustaw(w); sh.ustaw(h); if (!pole.isConnected) calosc(); napisy(); sh.firstChild.firstChild.textContent = wynik.tylkoPrawa ? 'Ile rzędów dziurek' : 'Ile rzędów'; malujZdjecie(); malujSchemat(); szukajPodobnych(); };
  const przelicz = opoznij(licz, 160);

  async function szukajPodobnych() {
    const nr = ++seria; if (wynik.tylkoPrawa && siatka.dziurki.length < 8) { pod.replaceChildren(); return; }
    pod.replaceChildren(el('h2', 'Podobny gotowy wzór'), el('p.info', 'Przymierzam wzory z biblioteki do zdjęcia…')); 
    const l = (await praca.wykonaj('podobne').catch(() => null))?.map((q) => ({ ...q, wzor: wzor(q.id) })); if (!l || nr !== seria) return; if (!kor.isConnected) { praca.zakoncz(); return; }
    if (!l.length && wynik.tylkoPrawa && siatka.dziurki.length > 60 && !wynik.motyw) { pod.replaceChildren(el('p.wazne', 'Nie widzę tu układu oczek dzianiny z drutów. Czy to szydełko? Z samego zdjęcia robótki szydełkowej nie odczytam oczek, ale umiem przeczytać jej narysowany schemat: ', el('a', { href: '#/nowy/szydelko' }, 'Zdjęcie schematu na szydełko'), '.')); return; }
    if (!l.length) { pod.replaceChildren(el('h2', 'Podobny gotowy wzór'), el('p.info', 'Żaden wzór z biblioteki nie pasuje do tego zdjęcia.')); return; }
    const pewny = l[0].ocena > 0.7 && l[0].ocena - (l[1]?.ocena ?? 0) > 0.1, karta = (p) => {
      const s = schematWzoru(p.wzor), c = obrazZPewnoscia(s), pokaz = el('button', { type: 'button', 'aria-pressed': String(warstwa === p.punkty), onclick: () => { warstwa = warstwa === p.punkty ? null : p.punkty; malujZdjecie(); for (const b of pod.querySelectorAll('[data-pokaz]')) b.setAttribute('aria-pressed', 'false'); pokaz.setAttribute('aria-pressed', String(!!warstwa)); if (warstwa) pole.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 'data-pokaz': '' }, 'Pokaż na zdjęciu');
      return el('div.podobny', el('a.mini-schemat', { href: `#/wzor/${p.wzor.id}`, 'aria-label': `Zobacz wzór: ${p.wzor.nazwa}` }, c), el('div', el('strong', p.wzor.nazwa), el('span.info', p.ocena > 0.8 ? 'Pasuje bardzo dobrze' : p.ocena > 0.55 ? 'Pasuje dość dobrze' : 'Trochę podobny'), el('div.rzad-przyciskow', p.punkty ? pokaz : '', el('button.maly', { type: 'button', onclick: async () => { const k = schematWzoru(p.wzor); await zapiszProjekt(k); idz(`#/edytor/${k.id}`); } }, 'Użyj tego wzoru'))));
    };
    const blisko = l[0].ocena > 0.7 && l[1] && l[0].ocena - l[1].ocena < 0.06;
    pod.replaceChildren(el('h2', pewny ? 'To wygląda na ten wzór' : 'Podobny gotowy wzór'), el('p.podpowiedz', 'Gotowy wzór jest sprawdzony co do oczka, więc łatwiej go wydziergać niż schemat odczytany ze zdjęcia. ' + (wynik.tylkoPrawa ? 'Porównaj różowe kropki wzoru z dziurkami na zdjęciu.' : '')), blisko && wynik.tylkoPrawa ? el('p.podpowiedz', `„${l[0].wzor.nazwa}” i „${l[1].wzor.nazwa}” mają prawie te same dziurki, a różnią się miejscem zmniejszeń. Przyjrzyj się na zdjęciu, gdzie dwa oczka schodzą się w jedno.`) : '', ...l.filter((p) => p.ocena > l[0].ocena - 0.3).map(karta));
  }

  const sw = suwak('Ile oczek na szerokość', { min: 3, max: 80, wartosc: 20, id: 'oczek', onzmiana: (v) => { w = v; przelicz(null); } }), sh = suwak('Ile rzędów', { min: 2, max: 100, wartosc: 10, id: 'rzedow', onzmiana: (v) => { h = v; przelicz(null); } }), klucz = ustawienia().kluczAI;
  const ostrz = el('p.wazne'), nagl = el('h2'), napisy = () => { nagl.textContent = wynik.tylkoPrawa ? 'Dziurki na zdjęciu' : 'Oczka na zdjęciu'; ostrz.textContent = `To szkic, a nie gotowy schemat. ${wynik.tylkoPrawa ? 'Dziurki aplikacja widzi zwykle dobrze, ale zmniejszenia zgaduje z tego, jak wygina się dzianina.' : 'Na ostrym zdjęciu prawe i lewe oczka zwykle się zgadzają, ale na rozmazanym aplikacja może się pomylić.'} Zanim zaczniesz duży projekt, zrób małą próbkę.`; };
  const calosc = () => kor.replaceChildren(el('h1', 'Propozycja schematu'), czekam, ostrz,
    nagl, pole, opisDz, cofnij, pod,
    el('h2', 'Schemat ze zdjęcia'), motyw, sch, el('p.podpowiedz', 'Zielone kratki widać wyraźnie, żółte warto sprawdzić, czerwone to zgadywanie.'), info,
    klucz ? el('button.duzy.cichy#ai', { type: 'button', onclick: async (e) => { const b = e.target; b.disabled = true; b.textContent = 'AI ogląda zdjęcie…'; try { const r = await zapytajAI(zdjC, { klucz, model: ustawienia().modelAI, w, h, tylkoPrawa: wynik.tylkoPrawa }); wynik = { ...wynik, motyw: null, pionowo: 0, komorki: r.komorki, pewnosc: r.komorki.map((q, y) => q.map((c, x) => (c === wynik.komorki[y]?.[x] ? 0.85 : 0.5))) }; malujSchemat(); if (r.komentarz) info.prepend(el('p.info', `AI: ${r.komentarz}`)); } catch (err) { powiedz(err.message, 6000); } b.disabled = false; b.textContent = 'Zapytaj AI o lepszą propozycję'; } }, 'Zapytaj AI o lepszą propozycję') : '',
    el('details#popraw', el('summary', 'Coś się nie zgadza? Popraw ustawienia'), el('p.podpowiedz', 'Policz na zdjęciu oczka (literki V) w jednym rzędzie i wpisz tę liczbę. To najbardziej pomaga aplikacji.'), sw, sh, wybor('Co jest na zdjęciu', [['auto', 'Rozpoznaj'], ['azur', 'Ażur'], ['faktura', 'Prawe i lewe']], opcje.rodzaj, (v) => { opcje.rodzaj = v; przelicz(true); }), wybor('Symetria lewo–prawo', [['auto', 'Rozpoznaj'], ['tak', 'Tak'], ['nie', 'Nie']], opcje.symetria, (v) => { opcje.symetria = v; przelicz(false); }), suwak('Czułość na dziurki', { min: 0, max: 100, krok: 5, wartosc: Math.round(opcje.czulosc * 100), opis: (v) => `${v}%`, onzmiana: (v) => { opcje.czulosc = v / 100; przelicz(true); } })),
    el('div.rzad-przyciskow', el('button.duzy#do-edytora', { type: 'button', onclick: async () => { const s = schemat(true); await zapiszProjekt(s); idz(`#/edytor/${s.id}`); } }, 'Popraw w edytorze'), el('button.duzy.cichy', { type: 'button', onclick: () => { praca.zakoncz(); zmienRamke(); } }, 'Zmień ramkę')));
  kor.replaceChildren(el('h1', 'Propozycja schematu'), czekam, el('div.podglad-pole', el('canvas.wynik')), el('p.info', 'Szukam dziurek, a potem próbuję „wydziergać” wzór na niby i porównuję go ze zdjęciem. To może potrwać kilkanaście sekund.'));
  { const c = kor.querySelector('canvas'); c.width = prosty.width; c.height = prosty.height; c.getContext('2d').drawImage(zdjC, 0, 0); }
  window.addEventListener('hashchange', () => praca.zakoncz(), { once: true });
  kor.propozycja = () => ({ siatka, wynik, trwa }); licz('nowa');
}
function obrazZPewnoscia(s) { const k = Math.max(12, Math.min(26, Math.floor(1000 / s.w))), c = el('canvas.wynik'); c.width = s.w * k + 2.6 * k; c.height = s.h * k + 30; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); rysujSchemat(g, s, { x0: 0.6 * k, y0: 4, k, pewnosc: true, bledy: new Set(sprawdz(s).map((u) => u.y)) }); return c; }
