// Szydełko: zapis rzędów, liczenie oczek, opis po polsku i układ znaków na rysunku.
// Rząd to lista ruchów { z, n, jak, r, lic }:
//   z   - co robisz: ol, os, ps, pn, sl, sd, st, pi (pikot), p (pomiń), zw (łańcuszek na początku rzędu)
//   n   - ile razy
//   jak - gdzie wbijasz: k = w kolejne oczka, s = wszystkie w jedno oczko, t = w to samo miejsce co przed chwilą, l = w łuk z łańcuszka
//   r   - przerobione razem (n oczek kończy się jednym), lic - łańcuszek na początku liczy się jako oczko
import { odmien } from './symbole.js';

export const SCIEGI = {
  ol: { nazwa: 'oczko łańcuszka', f: ['oczko łańcuszka', 'oczka łańcuszka', 'oczek łańcuszka'], wys: 0.5, ang: 'ch (chain)' },
  os: { nazwa: 'oczko ścisłe', f: ['oczko ścisłe', 'oczka ścisłe', 'oczek ścisłych'], wys: 0.35, ang: 'sl st (slip stitch)' },
  ps: { nazwa: 'półsłupek', f: ['półsłupek', 'półsłupki', 'półsłupków'], wys: 1, ang: 'sc (single crochet)' },
  pn: { nazwa: 'półsłupek nawijany', f: ['półsłupek nawijany', 'półsłupki nawijane', 'półsłupków nawijanych'], wys: 1.6, ang: 'hdc (half double crochet)' },
  sl: { nazwa: 'słupek', f: ['słupek', 'słupki', 'słupków'], wys: 2.2, ang: 'dc (double crochet)' },
  sd: { nazwa: 'słupek podwójny', f: ['słupek podwójny', 'słupki podwójne', 'słupków podwójnych'], wys: 3, ang: 'tr (treble)' },
  st: { nazwa: 'słupek potrójny', f: ['słupek potrójny', 'słupki potrójne', 'słupków potrójnych'], wys: 3.8, ang: 'dtr (double treble)' },
  pi: { nazwa: 'pikot', f: ['pikot', 'pikoty', 'pikotów'], wys: 0.5, ang: 'picot' },
};
export const RUCHY = [...Object.keys(SCIEGI), 'p', 'zw'];
export const wbijany = (z) => z !== 'ol' && z !== 'pi' && z !== 'p' && z !== 'zw';
const oczek = (n) => `${n} ${odmien(n, 'oczko', 'oczka', 'oczek')}`;

/** Zapis skrócony → ruchy. „z1 ps (p2 5sl= p2 ps)3”; Z3 = łańcuszek liczony jako oczko, @ = w łuk, t = w to samo miejsce, r = razem. */
export function czytajZapis(t, n = 1) {
  const rozwin = (s) => { let p; while ((p = s.match(/\(([^()]*)\)(n[+-]?\d*|\d+)/))) { const ile = p[2][0] === 'n' ? n + (+p[2].slice(1) || 0) : +p[2]; s = s.replace(p[0], () => ` ${Array(Math.max(0, ile)).fill(p[1]).join(' ')} `); } return s; };
  return scal(rozwin(t).trim().split(/\s+/).filter(Boolean).map((q) => {
    let m; if ((m = q.match(/^([zZ])(\d+)$/))) return { z: 'zw', n: +m[2], lic: m[1] === 'Z' }; if ((m = q.match(/^o(\d+)$/))) return { z: 'ol', n: +m[1] }; if ((m = q.match(/^p(\d+)$/))) return { z: 'p', n: +m[1] };
    m = q.match(/^(\d*)(os|ps|pn|sl|sd|st|pi)(r?)([=@t]?)$/); if (!m) throw new Error(`Nieznany zapis: ${q}`); return { z: m[2], n: +(m[1] || 1), jak: { '=': 's', '@': 'l', t: 't' }[m[4]] ?? 'k', ...(m[3] ? { r: true } : {}) };
  }));
}
/** Łączy sąsiednie takie same ruchy: 2 słupki + 3 słupki = 5 słupków. */
export function scal(l) {
  const w = []; for (const a of l) { if (!(a.n > 0)) continue; const o = w.at(-1); if (o && o.z === a.z && o.kol === a.kol && !a.r && !o.r && a.z !== 'zw' && ((o.jak === a.jak && (a.jak === 'k' || a.jak === 't' || !a.jak)) || (a.jak === 't' && o.jak !== 'k') || (a.jak === 't' && o.jak === 'k' && o.n === 1))) { o.n += a.n; if (a.jak === 't' && o.jak === 'k') o.jak = 's'; } else w.push({ ...a }); } return w;
}

/** Miejsca, w które można wbić szydełko, widziane w kolejności następnego rzędu. */
const cele = (ocz) => ocz.filter((o) => !o.zwrot || o.lic).reverse();
/**
 * Przelicza wzór na pojedyncze oczka. s = { baza, rzedy, okrazenia? }
 * Zwraca rzędy: { oczka: [{ z, cel, luk, zwrot, lic }], bledy: [], zostalo, liczba }.
 */
export function przelicz(s) {
  const wyn = [{ oczka: Array.from({ length: s.baza }, () => ({ z: 'ol', baza: true })), bledy: [], zostalo: 0, liczba: s.baza }]; let nrLuku = 0;
  for (const rz of s.rzedy) {
    const cel = s.okr ? cele(wyn.at(-1).oczka).reverse() : cele(wyn.at(-1).oczka), ocz = [], bledy = []; let poz = 0, ost = null;
    const wez = (i) => { if (i >= cel.length) { if (!bledy.length) bledy.push('W tym rzędzie jest więcej oczek, niż zmieści się na poprzednim.'); return Math.max(0, cel.length - 1); } return i; };
    const ruch = (a) => {
      if (a.z === 'zw') { ocz.push({ z: 'ol', zwrot: true, lic: !!a.lic, n: a.n, cel: [0] }); if (a.lic) { poz = 1; ost = { cel: 0 }; } return; }
      if (a.z === 'p') { poz += a.n; if (poz > cel.length) wez(poz); return; }
      if (a.z === 'ol') { const l = ++nrLuku; for (let i = 0; i < a.n; i++) ocz.push({ z: 'ol', nrLuku: l }); return; }
      if (a.z === 'pi') { for (let i = 0; i < a.n; i++) ocz.push({ z: 'pi' }); return; }
      const dodaj = (c, luk) => { ost = { cel: c, luk }; ocz.push({ z: a.z, cel: [c], luk }); };
      if (a.jak === 't') { const c = ost?.cel ?? 0; if (!ost) poz = Math.max(poz, 1); if (a.r) ocz.push({ z: a.z, cel: [c], luk: ost?.luk, razem: a.n }); else for (let i = 0; i < a.n; i++) dodaj(c, ost?.luk); return; }
      if (a.jak === 'l') {
        let i = poz; while (i < cel.length && !cel[i].nrLuku) i++; if (i >= cel.length) { bledy.push('W poprzednim rzędzie nie ma już łuku, w który można się wbić.'); return; }
        let k = i; while (k + 1 < cel.length && cel[k + 1].nrLuku === cel[i].nrLuku) k++; const c = (i + k) / 2; ost = { cel: c, luk: k - i + 1 }; if (a.r) ocz.push({ z: a.z, cel: [c], luk: k - i + 1, razem: a.n }); else for (let q = 0; q < a.n; q++) dodaj(c, k - i + 1); poz = k + 1; return;
      }
      if (a.jak === 's') { const c = wez(poz++); if (a.r) { ocz.push({ z: a.z, cel: [c], razem: a.n }); ost = { cel: c }; } else for (let i = 0; i < a.n; i++) dodaj(c); return; }
      if (a.r) { const c = Array.from({ length: a.n }, () => wez(poz++)); ocz.push({ z: a.z, cel: c, razem: a.n }); ost = { cel: c.at(-1) }; return; }
      for (let i = 0; i < a.n; i++) dodaj(wez(poz++));
    };
    rz.forEach((a, nr) => { const od = ocz.length; ruch(a); for (let i = od; i < ocz.length; i++) { ocz[i].krok = nr; if (a.kol !== undefined) ocz[i].kol = a.kol; } });
    const zostalo = Math.max(0, cel.length - poz), poprz = wyn.at(-1).oczka; wyn.push({ oczka: ocz.map((o) => ({ ...o })), bledy, zostalo, liczba: ocz.filter((o) => (!o.zwrot || o.lic) && o.z !== 'pi').length, cele: cel.length, poprz: poprz.length });
    // pikot nie jest miejscem do wbijania
    wyn.at(-1).oczka.forEach((o) => { if (o.z === 'pi') { o.zwrot = true; o.lic = false; } });
  }
  return wyn;
}
export const dobryRzad = (r) => !r.bledy.length && !r.zostalo;

// ───────────── Opis słowny ─────────────
export const ileSciegow = (z, n) => `${n} ${odmien(n, ...SCIEGI[z].f)}`;
export function tekstRuchu(a, pelny = true, paleta = null) {
  if (a.kol !== undefined && paleta?.[a.kol]) { const { kol, ...b } = a; return `${tekstRuchu(b, pelny)} kolorem ${paleta[kol].litera} (${paleta[kol].nazwa})`; }
  if (a.z === 'zw') return `${ileSciegow('ol', a.n)} na początek${pelny && a.lic ? ' (liczy się jako pierwsze oczko)' : ''}`;
  if (a.z === 'p') return `pomiń ${oczek(a.n)}`; if (a.z === 'ol' || a.z === 'pi') return ileSciegow(a.z, a.n);
  const co = a.r ? `${ileSciegow(a.z, a.n)} ${a.n < 5 ? 'przerobione' : 'przerobionych'} razem` : ileSciegow(a.z, a.n);
  if (a.jak === 'l') return `${co} w łuk`; if (a.jak === 't') return `${co} w to samo miejsce`; if (a.jak === 's') return `${co} w ${a.n > 1 ? 'jedno oczko' : 'następne oczko'}`; return co;
}
const klucz = (a) => `${a.z}${a.n}${a.jak ?? ''}${a.r ? 'r' : ''}${a.lic ? 'L' : ''}${a.kol ?? ''}`;
/** Szuka powtarzającego się fragmentu: { przed, motyw, razy, po }. */
export function powtorzenia(l) {
  const k = l.map(klucz); let naj = null;
  for (let dl = 1; dl <= l.length / 2; dl++) for (let i = 0; i + 2 * dl <= l.length; i++) { let r = 1; while (i + (r + 1) * dl <= l.length && k.slice(i, i + dl).every((q, j) => q === k[i + r * dl + j])) r++; if (r < 2) continue; const zysk = dl * (r - 1); if (!naj || zysk > naj.zysk) naj = { zysk, i, dl, r }; }
  if (!naj || naj.zysk < 2) return { przed: l, motyw: [], razy: 0, po: [] }; return { przed: l.slice(0, naj.i), motyw: l.slice(naj.i, naj.i + naj.dl), razy: naj.r, po: l.slice(naj.i + naj.dl * naj.r) };
}
/** Dzieli rząd na fragmenty: { razy, kroki: [numery ruchów pierwszego powtórzenia] }. */
export function fragmenty(l, od = 0) {
  if (!l.length) return []; const p = powtorzenia(l); if (!p.razy) return [{ razy: 1, od, dl: l.length }];
  const i = od + p.przed.length; return [...fragmenty(p.przed, od), { razy: p.razy, od: i, dl: p.motyw.length }, ...fragmenty(p.po, i + p.motyw.length * p.razy)];
}
export function opisRzedu(l, paleta, start = false) {
  const t0 = `${fragmenty(l).map((f) => { const t = l.slice(f.od, f.od + f.dl).map((a) => tekstRuchu(a, true, paleta)).join(', '); return f.razy > 1 ? `powtórz ${f.razy} ${odmien(f.razy, 'raz', 'razy', 'razy')}: [ ${t} ]` : t; }).join('; ')}.`; return start ? wKolko(t0) : t0;
}
/** Pierwsze okrążenie wbija się w magiczne kółko, a nie w oczko. */
export const wKolko = (t) => t.replace(/w (jedno oczko|to samo miejsce|następne oczko)/g, 'w magiczne kółko');
export const nazwaRz = (s) => (s.okr ? 'Okrążenie' : 'Rząd');
export const wPrawo = (nr) => nr % 2 === 0; // rząd 1 idzie na rysunku od prawej do lewej
export function wstepSzydelko(s) { if (s.okr) return `Zacznij od magicznego kółka. Nie obracaj robótki, cały czas rób w tę samą stronę. ${s.zamykane ? 'Każde okrążenie zamknij oczkiem ścisłym w górę łańcuszka, od którego się zaczęło.' : 'Rób po spirali, bez zamykania okrążeń. Pierwsze oczko każdego okrążenia oznacz agrafką albo kawałkiem nitki.'}${s.koniec ? ` ${s.koniec}` : ''}`; return `Zrób łańcuszek: ${ileSciegow('ol', s.baza)}. Nie licz pętelki, która jest na szydełku. Po każdym rzędzie obróć robótkę.`; }
export function opisSzydelko(s) { const r = przelicz(s); return s.rzedy.map((l, i) => ({ nr: i + 1, tekst: opisRzedu(l, s.paleta, s.okr && !i), liczba: r[i + 1].liczba, bledy: r[i + 1].bledy, zostalo: r[i + 1].zostalo })); }

// ───────────── Układ na rysunku ─────────────
/** Położenie znaków: x w oczkach, y w górę. Zwraca { w, h, rzedy: [{ y, wys, znaki: [{ z, x, y, x0, y0, razem, krok }] }] }. */
export function uklad(s) {
  const r = przelicz(s), wyn = [], pr = { y: 0, wys: 0.5, znaki: r[0].oczka.map((o, i) => ({ z: 'ol', x: i, y: 0, x0: i, y0: 0, baza: true, o })) }; wyn.push(pr); let y = 0;
  for (let n = 1; n < r.length; n++) {
    const ocz = r[n].oczka, wst = wyn[n - 1], cel = wst.znaki.filter((q) => !q.o.zwrot || q.o.lic); const kol = [...cel].reverse(), kier = wPrawo(n) ? 1 : -1;
    const wys = Math.max(0.9, ...ocz.map((o) => (o.zwrot && o.z === 'ol' ? Math.min(o.n, 5) * 0.72 : SCIEGI[o.z].wys))), gora = wst.y + wys + 0.35; const punkt = (c) => { const a = kol[Math.floor(c)] ?? kol.at(-1), b = kol[Math.ceil(c)] ?? a; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, luk: a.luk }; };
    const z = ocz.map((o) => { if (!o.cel) return { z: o.z, o }; const c = o.cel.map(punkt), x0 = c.reduce((q, w) => q + w.x, 0) / c.length; const y0 = Math.max(...c.map((q) => q.y)); return { z: o.z, o, x: x0, y: y0 + (o.zwrot ? (o.lic ? o.n * 0.72 : 1) : SCIEGI[o.z].wys) + 0.35, x0, y0, nogi: o.razem ? (c.length > 1 ? c.map((q) => [q.x, q.y]) : Array.from({ length: o.razem }, (_, i) => [x0 + (i - (o.razem - 1) / 2) * 0.35, c[0].y])) : null }; });
    // wachlarz: oczka wbite w jedno miejsce rozchodzą się u góry
    for (let i = 0; i < z.length;) { if (z[i].x === undefined || z[i].o.zwrot) { i++; continue; } let k = i; const gr = [i]; for (let j = i + 1; j < z.length; j++) { if (z[j].x === undefined) { if (z[j].z === 'pi' || z[j].z === 'ol') continue; break; } if (z[j].x0 === z[i].x0 && !z[j].o.zwrot) { gr.push(j); k = j; } else break; }
      if (gr.length > 1 || (i > 0 && z[i - 1]?.o?.zwrot && z[i - 1].o.lic && z[i - 1].x0 === z[i].x0)) { const brzegP = z[i - 1]?.o?.zwrot && z[i - 1].x0 === z[i].x0, ost = gr.at(-1) === z.length - 1, m = z.slice(i, k + 1).filter((q) => q.z !== 'pi').length, miejsce = (g) => z.slice(i, g).filter((q) => q.z !== 'pi').length, szer = z[i].o.luk ? Math.min(1, Math.max(m > gr.length ? 0.9 : 0.6, (z[i].o.luk + 1) / m)) : 0.85; gr.forEach((g) => { const q = miejsce(g); const p = brzegP ? q + 1 : ost ? q - (m - 1) : q - (m - 1) / 2; z[g].x += kier * p * szer; if (z[g].o.luk) z[g].x0 += kier * (q - (m - 1) / 2) * Math.min(0.5, z[g].o.luk / m); }); } i = k + 1; }
    // łańcuszek i pikoty: równo między sąsiadami, lekko łukiem
    for (let i = 0; i < z.length; i++) if (z[i].x === undefined) { let k = i; while (k + 1 < z.length && z[k + 1].x === undefined) k++; const a = z[i - 1], b = z[k + 1], ax = a?.x ?? (kier > 0 ? 0 : s.baza - 1), bx = b?.x ?? ax + kier * (k - i + 2), m = k - i + 1; for (let q = i; q <= k; q++) { const t = (q - i + 1) / (m + 1); z[q].x = ax + (bx - ax) * t; const ya = a && !(a.o.zwrot && !a.o.lic) ? a.y : b?.y ?? gora, yb = b?.y ?? ya; z[q].y = ya + (yb - ya) * t + Math.sin(Math.PI * t) * Math.min(0.9, Math.max(0, (m - Math.abs(bx - ax) + 1.2) * 0.35)); z[q].x0 = z[q].x; z[q].y0 = z[q].y; z[q].kat = Math.atan2(((yb - ya) / (m + 1)) * kier * Math.sign(bx - ax || 1) * 0.8 + Math.cos(Math.PI * t) * 0.3 * Math.max(0, m - Math.abs(bx - ax)), Math.abs(bx - ax)) * kier; if (z[q].z === 'pi') z[q].y = Math.max(ya, yb) + 0.35; } i = k; }
    // zygzak: tyle samo oczek co niżej, ale z zamykaniem i dodawaniem – rozkładamy je równo
    if (ocz.some((o) => o.razem && o.cel?.length > 1)) { const m = z.filter((q) => !q.o.zwrot || q.o.lic), a = m[0].x, b = kol.at(-1).x; if (m.length === kol.length) m.forEach((q, i) => { const n = m.length > 1 ? a + ((b - a) * i) / (m.length - 1) : a; if (q.z === 'ol' && !q.o.zwrot) q.x0 = n; q.x = n; if (q.o.zwrot) q.x0 = n; }); }
    y = Math.max(...z.filter((q) => !(q.o.zwrot && !q.o.lic) || z.length === 1).map((q) => q.y)); wyn.push({ y, wys: y - Math.min(...z.map((q) => q.y0)) - 0.35, znaki: z });
  }
  const X = wyn.flatMap((q) => q.znaki.map((k) => k.x)); return { x0: Math.min(...X) - 0.6, x1: Math.max(...X) + 0.6, h: y + 0.9, rzedy: wyn };
}
export const RAZEM_MAX = 400;
export function nowySzydelko(d) { return { id: `sz${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, typ: 'szydelko', nazwa: 'Wzór na szydełko', baza: 13, rzedy: [], ...d }; }
/** Czy projekt z pliku kopii jest poprawny. */
export function poprawneSzydelko(p) {
  return p?.typ === 'szydelko' && typeof p.nazwa === 'string' && Number.isInteger(p.baza) && p.baza > 0 && p.baza <= 1000 && Array.isArray(p.rzedy) && p.rzedy.length > 0 && p.rzedy.length <= 1000
    && p.rzedy.every((r) => Array.isArray(r) && r.length <= 2000 && r.every((a) => a && RUCHY.includes(a.z) && Number.isInteger(a.n) && a.n > 0 && a.n <= 1000 && (a.kol === undefined || (Number.isInteger(a.kol) && /^#[0-9a-f]{6}$/i.test(p.paleta?.[a.kol]?.hex))) && (a.jak === undefined || ['k', 's', 't', 'l'].includes(a.jak))));
}
/** Siatka pełnych i pustych kratek (technika filet) → rzędy. kratki[0] = dolny rząd, 1 = kratka pełna. */
export function zFiletu(kratki) {
  const w = kratki[0].length; return { baza: 3 * w + 1, rzedy: kratki.map((r, y) => { const l = wPrawo(y + 1) ? r : [...r].reverse(), a = [{ z: 'zw', n: 3, lic: true }]; for (const c of l) if (c) a.push({ z: 'sl', n: 3, jak: 'k' }); else a.push({ z: 'ol', n: 2 }, { z: 'p', n: 2 }, { z: 'sl', n: 1, jak: 'k' }); return scal(a); }) };
}
/** Kolorowy obrazek → półsłupki: jedna kratka to jeden półsłupek. */
export function zKolorow(kratki) { return { baza: kratki[0].length, rzedy: kratki.map((r, y) => scal([{ z: 'zw', n: 1 }, ...(wPrawo(y + 1) ? r : [...r].reverse()).map((kol) => ({ z: 'ps', n: 1, jak: 'k', kol }))])) }; }

// ───────────── Okrążenia ─────────────
/** Czy robótka w okrążeniach leży płasko: w każdym okrążeniu przybywa mniej więcej tyle samo oczek. */
export function plaskie(s) { const l = przelicz(s).slice(1).map((r) => r.liczba); return l.every((v, i) => !i || v - l[i - 1] >= 0.6 * l[0]); }
/** Koło, kula, czapka albo koszyk → { okr, zamykane, baza, rzedy }. Półsłupki: 6 oczek więcej co okrążenie, słupki: 12. */
export function ksztaltOkr({ ksztalt, scieg = 'ps', okr = 8, scianka = 0, glowa = 56, wys = 21, na10 = 16, rz10 = 9 }) {
  if (ksztalt === 'czapka') { scieg = 'sl'; okr = Math.max(2, Math.round(((glowa - 3) * na10) / 10 / 12)); scianka = Math.max(1, Math.round((wys * rz10) / 10) - okr); } if (ksztalt === 'kula') scieg = 'ps';
  const sl = scieg === 'sl', n = (q) => (q > 0 ? `${q}${scieg}` : ''), rz = [sl ? 'Z3 11slt' : '6ps=']; for (let i = 2; i <= okr; i++) rz.push(sl ? `Z3 slt ${n(i - 2)} (2sl= ${n(i - 2)})11` : `(${n(i - 2)} 2ps=)6`);
  const prosto = sl ? `Z3 ${12 * okr - 1}sl` : `${6 * okr}ps`; if (ksztalt === 'kula') { for (let i = 0; i < okr; i++) rz.push(prosto); for (let i = okr; i > 1; i--) rz.push(`(${n(i - 2)} 2psr)6`); } else if (ksztalt !== 'kolo') for (let i = 0; i < scianka; i++) rz.push(prosto);
  return { okr: true, zamykane: sl, odGory: ksztalt === 'czapka', baza: 1, rzedy: rz.map((t) => czytajZapis(t)), ...(ksztalt === 'kula' ? { koniec: 'Zanim otwór zrobi się mały, włóż wypełnienie. Na końcu utnij nitkę, przewlecz ją igłą przez ostatnie 6 oczek i zaciągnij.' } : {}) };
}
