// Tryb dziergania: jeden rząd na raz, duże litery, licznik i pamięć miejsca, w którym przerwano pracę.
import { el, ikona, powiedz, okienko, zapytaj } from './dom.js';
import { wczytajProjekt, zapiszProjekt } from '../magazyn.js';
import { instrukcje, czynnosciRzedu, czynnosciPowrotne, wstepOpisu } from '../model/instrukcje.js';
import { tekstCzynnosci, ileOczek, odmien } from '../model/symbole.js';
import { rysujSchemat, wysKratki, jasny } from './rysuj.js';
import { legenda } from './edytor.js';
import { kalkulator } from './rozmiar.js';
import { oczkaPoRzedzie, podzialOczek } from '../model/rozmiar.js';

export async function ekranDziergaj(id) {
  const s = await wczytajProjekt(id); if (!s) return el('main.ekran', el('h1', 'Nie ma takiego projektu'), el('a.duzy', { href: '#/projekty' }, 'Moje projekty'));
  const rz = instrukcje(s); const p = s.postep = { rzad: 0, okrazenie: 1, krok: 0, motyw: 0, ...(s.postep ?? {}) }; p.rzad = Math.min(p.rzad, rz.length - 1);
  const y0 = s.powt?.y0 ?? 0, y1 = s.powt?.y1 ?? s.h - 1, pierwszy = rz.findIndex((i) => i.y === y0), ostatni = rz.findLastIndex((i) => i.y === y1), pionowo = !!s.powt;
  const tresc = el('div.dz-tresc'); let blokada = null;
  const obudz = async () => { try { blokada = await navigator.wakeLock?.request('screen'); } catch { /* telefon może odmówić, np. przy słabej baterii */ } }; obudz(); const wroc = () => { if (document.visibilityState === 'visible') obudz(); }; document.addEventListener('visibilitychange', wroc);
  const zapisz = () => zapiszProjekt(s).catch(() => powiedz('Nie udało się zapisać postępu.'));
  const strefa = (x) => (!s.powt || x === undefined ? 1 : x < s.powt.x0 ? 0 : x > s.powt.x1 ? 2 : 1), powtarza = s.powt && podzialOczek(s).motyw > 0; let naSzer = Math.max(1, s.razy ?? 1);
  /** Kroki rzędu: kolejne takie same czynności razem, ale osobno dla motywu i dla brzegów (strefa 1 = motyw). */
  const kroki = (i) => { const l = i.powrotny ? czynnosciPowrotne(s, i.y) : czynnosciRzedu(s, i.y), w = []; for (const c of l) { const o = w.at(-1); if (o && o.klucz === c.klucz && o.strefa === strefa(c.x)) { o.n++; if (c.x !== undefined) { o.x0 = Math.min(o.x0, c.x); o.x1 = Math.max(o.x1, c.x + c.n - 1); } } else w.push({ klucz: c.klucz, n: 1, x0: c.x, x1: c.x + (c.n ?? 1) - 1, strefa: strefa(c.x) }); } return w; };
  const dalej = () => { navigator.vibrate?.(30); p.krok = 0; p.motyw = 0; if (p.rzad === ostatni && pionowo) { p.rzad = pierwszy; p.okrazenie++; powiedz(`Zaczynasz powtórzenie nr ${p.okrazenie}.`); } else if (p.rzad < rz.length - 1) p.rzad++; else powiedz('To był ostatni rząd. Teraz zamknij oczka. Brawo!', 5000); zapisz(); maluj(); };
  const cofnij = () => { p.krok = 0; p.motyw = 0; if (p.rzad === pierwszy && pionowo && p.okrazenie > 1) { p.rzad = ostatni; p.okrazenie--; } else if (p.rzad > 0) p.rzad--; zapisz(); maluj(); };
  const licznik = () => { const dl = ostatni - pierwszy + 1; return p.rzad + 1 + (p.okrazenie - 1) * dl; };
  function maluj() {
    const i = rz[p.rzad], k = kroki(i), prawoLewo = i.powrotny ? !!s.okrazenia : i.prawa; p.krok = Math.min(p.krok, k.length);
    const m0 = k.findIndex((c) => c.strefa === 1), m1 = k.findLastIndex((c) => c.strefa === 1); p.motyw = Math.min(p.motyw ?? 0, naSzer - 1);
    /** Po ostatnim kroku motywu wracamy na jego początek, aż zrobione będą wszystkie powtórzenia. */
    const odhacz = (n) => { if (n < p.krok) p.krok = n; else if (powtarza && n === m1 && p.motyw < naSzer - 1) { p.krok = m0; p.motyw++; navigator.vibrate?.(15); } else { p.krok = n + 1; if (n + 1 === m0) p.motyw = 0; } };
    const guziki = k.map((c, n) => { const kol = c.klucz.startsWith('k:') ? s.paleta[+c.klucz.slice(2)] : null; return el('button.krok', { type: 'button', class: n < p.krok ? 'zrobiony' : n === p.krok ? 'teraz' : null, style: kol ? { background: kol.hex, color: jasny(kol.hex) ? '#1d1a26' : '#fff' } : null, 'aria-label': `${tekstCzynnosci(c.klucz, c.n, 'pl', s.paleta)}${n < p.krok ? ', zrobione' : ''}`, onclick: () => { odhacz(n); zapisz(); const st = chipy.scrollTop; maluj(); tresc.querySelector('.kroki').scrollTop = st; } }, tekstCzynnosci(c.klucz, c.n, 'pl', s.paleta)); });
    const wMotywie = p.krok >= m0 && p.krok <= m1, chipy = !powtarza ? el('div.kroki', guziki) : el('div.kroki', guziki.slice(0, m0), el('div.motyw-ramka', el('span.motyw-nazwa', naSzer > 1 ? (wMotywie ? `Motyw ${p.motyw + 1} z ${naSzer}` : `Powtórz ${naSzer} ${odmien(naSzer, 'raz', 'razy', 'razy')}`) : 'Motyw. Chcesz szerzej? Powtarzaj ten fragment'), el('div.kroki', guziki.slice(m0, m1 + 1))), guziki.slice(m1 + 1));
    const c = el('canvas.dz-schemat'); tresc.replaceChildren(
      el('div.dz-rzad', el('span.dz-nr', `${s.okrazenia ? 'Okrążenie' : 'Rząd'} ${i.nr}`), el('span.dz-strona', { class: i.prawa ? 'prawa' : 'lewa' }, s.okrazenia ? 'zawsze prawa strona' : i.prawa ? 'prawa strona' : 'lewa strona'), i.kolor ? el('span.dz-strona.dz-kolor', el('span.probka', { style: { background: s.paleta.find((q) => q.litera === i.kolor)?.hex } }), `kolor ${i.kolor}`) : ''),
      c, el('p.dz-kier', i.powrotny ? (s.mozaika ? 'Wracasz tym samym kolorem. Zdejmij te same oczka co przed chwilą.' : 'Tego rzędu nie ma na schemacie. Przerabiaj oczka tak, jak wyglądają.') : prawoLewo ? 'Czytaj ten rząd od prawej do lewej ←' : 'Czytaj ten rząd od lewej do prawej →'), i.powrotny && new Set(k.map((q) => q.klucz)).size === 1 ? el('p.dz-calosc', i.tekst) : chipy,
      el('p.info', `Po tym rzędzie masz na drucie ${ileOczek(oczkaPoRzedzie(s, i.y, naSzer))}${powtarza && naSzer === 1 ? ' (gdy motyw jest jeden na szerokość)' : ''}. Licznik: ${licznik()} ${pionowo ? `, powtórzenie ${p.okrazenie}` : `z ${rz.length}`}.`.replace(' ,', ',')));
    requestAnimationFrame(() => { // wycinek schematu: bieżący rząd i sąsiedzi
      const W = c.clientWidth, d = Math.min(devicePixelRatio || 1, 2.5), k0 = Math.max(9, Math.min(34, (W - 64) / s.w)), kh = wysKratki(s, k0), ile = Math.min(s.h, 5), H = ile * kh + 24; c.style.height = `${H}px`; c.width = W * d; c.height = H * d; const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      const szer = s.w * k0; let x0 = (W - szer) / 2; if (szer > W - 64) { const a = k[Math.min(p.krok, k.length - 1)], sr = a?.x0 !== undefined && !Number.isNaN(a.x0) ? ((a.x0 + a.x1 + 1) / 2) * k0 : prawoLewo ? szer : 0; x0 = Math.min(32, Math.max(W - szer - 32, W / 2 - sr)); }
      const dol = Math.max(0, Math.min(s.h - ile, i.y - 2)), yy = 4 - (s.h - dol - ile) * kh; rysujSchemat(g, s, { x0, y0: yy, k: k0, rzad: i.y, przygas: true, okno: { x: 0, y: -kh, w: W, h: H + kh }, kolorNumerow: getComputedStyle(c).getPropertyValue('--tusz').trim() });
      const a = k[p.krok]; if (a && a.x0 !== undefined && !i.powrotny) { g.fillStyle = 'rgba(194,37,92,.22)'; g.fillRect(x0 + a.x0 * k0, yy + (s.h - 1 - i.y) * kh, (a.x1 - a.x0 + 1) * k0, kh); }
    });
  }
  const kor = el('main.edytor.dziergaj', el('header.pasek', el('a.ikonowy', { href: `#/edytor/${s.id}`, 'aria-label': 'Wróć do edytora' }, ikona('wstecz')), el('strong.nazwa', s.nazwa), el('button.maly.cichy', { type: 'button', onclick: () => okienko('Pomoc do wzoru', el('p', wstepOpisu(s)), el('details', el('summary', 'Ile oczek nabrać?'), kalkulator(s, (r) => { Object.assign(s, r); naSzer = r.razy; zapisz(); maluj(); })), legenda(s), el('button.duzy.cichy', { type: 'button', onclick: async () => { document.querySelector('dialog.okno')?.close(); if (await zapytaj('Zacząć liczyć od pierwszego rzędu?', 'Od nowa')) { Object.assign(p, { rzad: 0, okrazenie: 1, krok: 0, motyw: 0 }); zapisz(); maluj(); } } }, 'Zacznij od pierwszego rzędu')) }, 'Pomoc')), tresc,
    el('div.dz-dol', el('button.duzy.cichy#poprzedni', { type: 'button', onclick: cofnij }, 'Cofnij'), el('button.duzy#gotowe', { type: 'button', onclick: dalej }, 'Rząd gotowy')));
  maluj(); kor.sprzataj = () => { blokada?.release?.(); document.removeEventListener('visibilitychange', wroc); }; return kor;
}
