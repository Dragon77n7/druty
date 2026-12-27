// Tryb B: wyprostowane zdjęcie dzianiny → propozycja schematu z pewnością każdej kratki.
import { warstwy, rozmyj, znajdzDziurki, odstepDziurek, dopasujRzedy, pochylenieRzedow, osSymetrii, glosyOkresu, najlepszyOkres } from './dzianina.js';
import { znajdzKrate, rozloz } from './powtorzenie.js';
import { zloz, kafelkuj, dopasujMotyw } from './motyw.js';
import { motywFaktury } from './motyw-faktury.js';
import { porownaj } from './fizyka.js';
import { przydzielKolumny } from './kolumny.js';
import { dolozZmniejszenia, kierunki } from './logika.js';

const ogr = (v, a, b) => Math.max(a, Math.min(b, v));

/** Krok 1: rozpoznanie skali. Zwraca { rodzaj, w, h, os, symetria, dziurki, linia… } – wszystko można potem poprawić ręcznie. */
export function znajdzSiatke(img, { rodzaj = 'auto', czulosc = 0.5, dziurkiJakie = 'auto' } = {}) {
  const war = warstwy(img, dziurkiJakie), W = img.width, H = img.height, gx = glosyOkresu(war, 'x'), gy = glosyOkresu(war, 'y');
  // setki „dziurek” to cienie między oczkami lewymi albo w warkoczach, a nie ażur (liczenie na nich trwałoby bardzo długo)
  const MAKS = 450, szukaj = (oczko) => { const l = znajdzDziurki(war, { oczko, czulosc }).dziurki; if (l.length > MAKS) zaDuzo = true; return l.length > MAKS ? l.sort((a, b) => b.sila - a.sila).slice(0, MAKS) : l; }; let zaDuzo = false;
  let dz = szukaj(W / 32), P = odstepDziurek(dz, W);
  const sk = skalaFaktury(gx, gy);
  if (P) { zaDuzo = false; dz = szukaj(P / 2); P = odstepDziurek(dz, W) || P; }
  // dziurki co drugi rząd schematu (między nimi gładki rząd): widać to po fakturze oczek
  if (P && sk.pewna && P / sk.sx > 2.3) P /= Math.max(1, Math.round(P / sk.sx / 1.5)); else if (!P && sk.wiersz && dz.length >= 6) P = 2 * sk.wiersz;
  // najgęstszy ażur ma jedną dziurkę na cztery oczka; gdy „dziurek” jest więcej, to cienie między oczkami prawymi i lewymi
  const coRzad = !war.kolorowa && sk.wiersz && sk.wiersz < 0.9 * sk.sx && P && P < 1.35 * sk.wiersz, szer = coRzad ? sk.wiersz / 0.75 : Math.min(sk.sx || Infinity, P ? P * 0.8 : Infinity); if (Number.isFinite(szer) && (dz.length * 0.72 * szer * szer) / (W * H) > 0.34) zaDuzo = true;
  const kontrast = war.kolorowa ? 0.25 : 0.55, pewne = dz.filter((d) => d.sila > kontrast);
  // mało dziurek: odstępu nie da się policzyć z nich samych, ale bardzo wyraźne dziurki i tak oznaczają ażur
  const auto = rodzaj === 'auto'; if (auto) rodzaj = !zaDuzo && pewne.length >= 6 && (P || (war.kolorowa && pewne.filter((d) => d.sila > 0.6).length >= 6)) ? 'azur' : 'faktura';
  if (rodzaj === 'azur') {
    if (!P) { const sx = najlepszyOkres(gx, 7, 50) || W / 24; P = (najlepszyOkres(gy, Math.max(6, sx * 0.5), sx * 1.1) || sx * 0.72) * 2; }
    const sym = osSymetrii(dz, W, P * 0.6), rz = dz.length ? dopasujRzedy(dz, P, W, sym.ocena > 0.5 ? sym.x : null) : null;
    const nachylenie = sym.ocena > 0.85 ? 0 : pochylenieRzedow(dz, P, W); if (rz) P = rz.P;
    const sx = sk.pewna && sk.sx > P * 0.42 && sk.sx < P * 0.85 ? sk.sx : najlepszyOkres(gx, P * 0.42, P * 0.8) || P / 2; // od luźno zblokowanego ażuru do zwykłej dzianiny
    if (auto && dz.length > 0.7 * (W / sx) * (H / P)) return znajdzSiatke(img, { rodzaj: 'faktura', czulosc, dziurkiJakie }); // „dziurka” prawie w każdym oczku to nie ażur
    return { rodzaj, war, nachylenie, dziurki: dz, w: ogr(Math.round(W / sx), 4, 80), h: ogr(Math.round(H / P), 2, 80), symetria: sym };
  }
  let sx = najlepszyOkres(gx, 7, 50) || W / 24; const wolny = najlepszyOkres(gy, 7, 50);
  if (wolny && sx < wolny * 0.95) sx = najlepszyOkres(gx, sx * 1.8, sx * 2.2) || sx * 2; // oczko prawe ma dwie nóżki; oczko jest szersze niż wyższe, więc to była tylko nóżka
  // ścieg francuski: poziome prążki co dwa rzędy, a w prążku po dwa łuki na oczko
  const glosow = (a, b) => { let s = 0; for (let i = Math.ceil(a); i <= b; i++) s += gy[i] ?? 0; return s; }, francuski = sx < W / 24 && glosow(2.4 * sx, 3.4 * sx) > 0.15 * glosow(0, 60) && glosow(1.2 * sx, 1.65 * sx) < 0.05 * glosow(0, 60), prazek = francuski ? najlepszyOkres(gy, 2.4 * sx, 3.4 * sx) : 0; if (francuski) sx *= 2;
  const ry = francuski ? prazek / 2 : najlepszyOkres(gy, Math.max(6, sx * 0.5), sx * 1.1) || sx * 0.72;
  // Kilka możliwych rozmiarów oczka: wygrywa ten, w którym kratki są wyraźnie prawe albo lewe, a oczko ma zwykłe proporcje (wysokość około 0,72 szerokości).
  const fk = faktura(war), sprobuj = (a, b) => { const d = dopasujFakture(fk, W, H, ogr(Math.round(W / a), 3, 80), ogr(Math.round(H / b), 3, 100), 0.1), q = Math.log(d.sy / d.sx / 0.72) / 0.25; return { ...d, punkty: d.kontrast * Math.exp((-q * q) / 2) }; };
  let dokladna = sprobuj(sx, ry); if (dokladna.kontrast > 0.02) for (const [a, b, prog] of [[sx, sx * 0.72, 1.1], ...(sx < W / 14 ? [[2 * sx, 1.44 * sx, 1.25]] : [])]) { const d = sprobuj(a, b); if (d.punkty > prog * dokladna.punkty || (a > sx && d.punkty > 0.6 * dokladna.punkty && prazki(fk, W, H, d) > 0.85)) dokladna = d; }
  return { rodzaj, war, zaDuzo, dziurki: dz, w: dokladna.w, h: dokladna.h, dokladna, symetria: { ocena: 0, x: W / 2 } };
}

/** Szerokość oczka i wysokość rzędu odczytane z samej faktury. pewna = większość okienek na zdjęciu mówi to samo. */
function skalaFaktury(gx, gy) {
  const suma = (g) => g.reduce((a, b) => a + b, 0), wiersz = najlepszyOkres(gy, 7, 50); let sx = najlepszyOkres(gx, 7, 50); if (!sx) return { sx: 0, wiersz: 0, pewna: false };
  const okol = (g, s) => [-1, 0, 1].reduce((a, d) => a + (g[Math.round(s) + d] ?? 0), 0), pewna = okol(gx, sx) > 0.4 * suma(gx);
  if ((wiersz && sx < wiersz * 0.95) || okol(gx, 2 * sx) + okol(gx, 2 * sx + 2) > 0.35 * okol(gx, sx)) sx = najlepszyOkres(gx, sx * 1.8, sx * 2.4) || sx * 2; // to była tylko nóżka oczka
  return { sx, wiersz: okol(gy, wiersz) > 0.4 * suma(gy) ? wiersz : 0, pewna };
}

/** Kierunek faktury w kratkach: pion/poziom (oczko prawe czy lewe) i pochylenie (zmniejszenia). */
function faktura(war) {
  const { L, w, h } = war, g = rozmyj(L, w, h, 0.8), n = w * h, I = (t) => { const S = new Float64Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) for (let x = 0, s = 0; x < w; x++) { s += t[y * w + x]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + s; } return S; };
  const a = new Float32Array(n), b = new Float32Array(n), c = new Float32Array(n);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, dx = g[i + 1] - g[i - 1], dy = g[i + w] - g[i - w]; a[i] = dx * dx; b[i] = dy * dy; c[i] = dx * dy; }
  const A = I(a), B = I(b), C = I(c), pole = (S, x0, y0, x1, y1) => S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0];
  return (x0, y0, x1, y1) => { x0 = ogr(Math.round(x0), 0, w - 1); x1 = ogr(Math.round(x1), x0 + 1, w); y0 = ogr(Math.round(y0), 0, h - 1); y1 = ogr(Math.round(y1), y0 + 1, h); const e = pole(A, x0, y0, x1, y1), f = pole(B, x0, y0, x1, y1), k = pole(C, x0, y0, x1, y1), s = e + f + 1e-6; return { pion: (e - f) / s, skos: (2 * k) / s, sila: s / ((x1 - x0) * (y1 - y0)) }; };
}

/** Dotknięcie zdjęcia: usuwa dziurkę w tym miejscu albo dodaje nową. Zwraca 'dodana' lub 'usunieta'. */
export function przelaczDziurke(s, x, y) {
  const r = Math.max(8, Math.min((s.war.w / s.w) * 0.6, 24)); let n = -1, b = r; s.dziurki.forEach((d, i) => { const o = Math.hypot(d.x - x, d.y - y); if (o < b) { b = o; n = i; } });
  if (n >= 0) s.dziurki.splice(n, 1); else { const m = s.dziurki.map((d) => d.sila).sort((a, c) => a - c); s.dziurki.push({ x, y, sila: m[m.length >> 1] ?? 1, pole: 1, x0: x, x1: x, y0: y, y1: y, reczna: true }); }
  if (s.dziurki.length) s.symetria = osSymetrii(s.dziurki, s.war.w, (s.war.h / s.h) * 0.6); return n >= 0 ? 'usunieta' : 'dodana';
}

/** Podmienia całą listę dziurek (cofanie zmian). */
export function ustawDziurki(s, lista) { s.dziurki.splice(0, Infinity, ...lista); if (lista.length) s.symetria = osSymetrii(s.dziurki, s.war.w, (s.war.h / s.h) * 0.6); }

/** Krok 2: klasyfikacja kratek na siatce w × h. Zwraca { komorki, pewnosc, tylkoPrawa, … } (rzędy od dołu). */
export function rozpoznaj(siatka, { w = siatka.w, h = siatka.h, symetria = 'auto', logika = true, powtorzenia = true, fizyka = true, motywPx = null } = {}) {
  const { war, dziurki: dz } = siatka, W = war.w, H = war.h, fak = faktura(war);
  if (siatka.rodzaj === 'faktura') { const o = rozpoznajFakture(fak, W, H, siatka.dokladna?.w === w && siatka.dokladna.h === h ? siatka.dokladna : dopasujFakture(fak, W, H, w, h, 0.6 / Math.max(w, h))), m = powtorzenia ? motywFaktury(o.komorki) : null;
    return { ...o, motyw: m && { ...m, faktura: true }, tylkoPrawa: false, uwagi: siatka.zaDuzo && !(m?.zgodnosc > 0.95) ? ['Na zdjęciu są głębokie cienie. Jeśli to warkocz, wybierz podobny z gotowych wzorów, bo aplikacja nie umie odczytać skrzyżowanych oczek ze zdjęcia.'] : [] };
  }
  const sx = W / w, sy = H / h, sym = symetria === 'tak' || (symetria === 'auto' && siatka.symetria.ocena > 0.55), osX = siatka.symetria.x;
  const rz = dz.length ? dopasujRzedy(dz, sy, W, sym ? osX : null) : { rz: [], linia: () => H, P: sy };
  // przesunięcie w poziomie: dziurki powinny wypadać na środkach kratek
  let faza;
  if (sym) { const o = (q) => dz.reduce((a, d) => a + Math.cos((2 * Math.PI * (d.x - osX - q)) / sx), 0); const same = dz.filter((d) => Math.abs(d.x - osX) < 0.35 * sx).length; faza = same || o(0) >= o(sx / 2) ? osX : osX + sx / 2; } // dziurka dokładnie na osi = oś biegnie środkiem oczka
  else { let c = 0, s = 0; for (const d of dz) { c += Math.cos((2 * Math.PI * d.x) / sx); s += Math.sin((2 * Math.PI * d.x) / sx); } faza = (Math.atan2(s, c) / (2 * Math.PI)) * sx; }
  const c0 = Math.round((faza - sx / 2) / sx), srX = (c) => faza + (c - c0) * sx;
  // najniższy rząd: tak, żeby jak najwięcej dziurek mieściło się na schemacie
  const min = dz.length ? Math.min(...rz.rz) : 0, maks = dz.length ? Math.max(...rz.rz) : 0;
  let r0 = Math.ceil((rz.linia(W / 2) - H) / rz.P); r0 = maks - r0 >= h ? maks - h + 1 : r0; if (min < r0) r0 = Math.max(min, maks - h + 1);
  const srY = (y, x) => rz.linia(x) - (y + r0) * rz.P;
  const srodek = sym ? (osX - faza) / sx + c0 : null, mocna = dz.length ? [...dz].map((d) => d.sila).sort((a, b) => a - b)[dz.length >> 1] : 1, dziurki = dz, rzad = rz.rz.map((r) => r - r0);
  const u0 = dz.map((d) => (d.x - faza) / sx + c0);
  /** Z położeń dziurek (u – w oczkach) robi schemat: dziurki, symetria, zmniejszenia. */
  const zbuduj = (u, dz = dziurki, rzedy = rzad) => {
    const kom = Array.from({ length: h }, () => Array(w).fill('|')), pew = Array.from({ length: h }, () => Array(w).fill(0.7)), kolD = przydzielKolumny(u, rzedy), kolejnosc = [...dz.keys()].sort((a, b) => dz[b].sila - dz[a].sila), gdzie = dz.map(() => null);
    for (const i of kolejnosc) {
      const d = dz[i], y = rzedy[i]; let x = kolD[i]; if (y < 0 || y >= h) continue;
      if (kom[y][x] === 'o') { const k = u[i] > x ? 1 : -1; x += k; if (kom[y][x] === 'o') continue; }
      if (x < 0 || x >= w) continue;
      const reszta = Math.abs(u[i] - x) + Math.abs(d.y - srY(y, d.x)) / rz.P;
      kom[y][x] = 'o'; pew[y][x] = ogr(0.5 + 0.4 * Math.min(1.2, d.sila / mocna) - 0.35 * reszta, 0.25, 0.97); gdzie[i] = { x: d.x, y: d.y, r: y, c: x };
    }
    if (sym) wymusSymetrie(kom, pew, srodek);
    if (logika) for (let y = 0; y < h; y++) {
      const nach = (x) => { const cx = srX(x), cy = srY(y, cx); return -fak(cx - sx / 2, cy - sy / 2, cx + sx / 2, cy + sy / 2).skos; };
      const wy = dolozZmniejszenia(kom[y], pew[y], { kierunek: kierunki(kom, y), nachylenie: sym ? (x) => (nach(x) - nach(Math.round(2 * srodek - x))) / 2 : nach, os: srodek });
      kom[y] = wy.rzad; pew[y] = wy.pewnosc;
    }
    return { kom, pew, gdzie };
  };
  let naj = zbuduj(u0);
  if (fizyka && logika && dz.length >= 8) {
    // Dziergamy propozycję na niby i sprawdzamy, czy dziurki wypadają tam, gdzie na zdjęciu. Różnice poprawiają kolumny.
    const ocen = (z) => { const g = z.gdzie.flatMap((q, i) => (q ? [{ ...q, i }] : [])); const o = porownaj(z.kom, g, sx, { h: rz.P / sx }); z.blad = o.blad + 0.5 * (1 - g.length / dz.length); z.odch = dz.map(() => 0); g.forEach((q, k) => { z.odch[q.i] = o.odch[k]; }); return z; };
    let z = ocen(naj); for (let k = 0; k < 5; k++) { const p = z, n = ocen(zbuduj(u0.map((v, i) => (p.gdzie[i] ? p.gdzie[i].c + p.odch[i] : v)))); if (n.blad < naj.blad - 1e-4) naj = n; if (JSON.stringify(n.kom) === JSON.stringify(p.kom)) break; z = n; }
  }
  const uwagi = []; let motyw = null, pionowo = 0;
  if (powtorzenia && logika && dz.length >= 8) {
    const m = zMotywu({ u0, rzad, w, h, srodek, sym, dz, sila: dz.map((d) => Math.min(1.2, d.sila / mocna)), sx, hR: rz.P / sx , wymus: symetria === 'tak', motywPx });
    if (m?.motyw) { naj = m; motyw = m.motyw; }
    else if (m) { // powtarza się tylko w górę: uśredniamy rzędy i układamy schemat od nowa
      const l = m.punkty.map((p) => { const x = faza + (p.u - c0) * sx; return { ...p, x, y: srY(p.r, x), sila: mocna * p.pewnosc }; }), n = zbuduj(l.map((p) => p.u), l, l.map((p) => p.r)); naj = { ...n, blad: naj.blad }; pionowo = m.krata.py;
      // ten sam rząd wzoru ma wyglądać tak samo w każdym powtórzeniu
      for (let y = pionowo; y < h; y++) { naj.kom[y] = [...naj.kom[y % pionowo]]; naj.pew[y] = [...naj.pew[y % pionowo]]; }
    }
  }
  const { kom, pew } = naj;
  let okresy = null;
  if (powtorzenia) { okresy = znajdzPowtorzenia(kom); if (okresy.y && okresy.ocenaY > 0.7) uwagi.push(`Wygląda na to, że wzór powtarza się co ${okresy.y} rzędów schematu.`); if (okresy.x && okresy.ocenaX > 0.7) uwagi.push(`Wygląda na to, że wzór powtarza się co ${okresy.x} oczek.`); }
  // Pewność dopasowana do pomiaru na prawdziwym zdjęciu: wyraźne dziurki zwykle się zgadzają, gładkie kratki w około 2/3, a zmniejszenia są zgadywane z rachunku.
  kom.forEach((r, y) => r.forEach((k, x) => { if (k === '|') pew[y][x] = Math.min(pew[y][x], 0.6); else if (k !== 'o') pew[y][x] = Math.min(pew[y][x], 0.25); }));
  return { komorki: kom, pewnosc: pew, w, h, tylkoPrawa: true, symetria: sym, uwagi, okresy, motyw, pionowo, blad: naj.blad, srX, srY, sx, sy: rz.P };
}

/** Gdy wzór się powtarza: jeden motyw uśredniony ze wszystkich powtórzeń, a potem rozłożony na cały schemat. */
function zMotywu({ u0, rzad, w, h, srodek, sym, wymus, motywPx, dz, sila, sx, hR }) {
  const k0 = znajdzKrate(u0, rzad, w, h, { symetria: sym }); if (!k0) return null;
  if (k0.px === null) { const kr = { px: null, py: k0.py, s: 0 }, m = zloz(u0, rzad, w, h, kr, sila); return m.length < 4 ? null : { krata: kr, punkty: rozloz(m, w, h, kr) }; }
  // szerokość motywu musi być całkowita, a oś symetrii biegnie środkiem oczka albo między oczkami – sprawdzamy kilka możliwości naraz
  const srO = srodek ?? w / 2, proby = [];
  for (const px of motywPx ? [motywPx] : new Set([Math.floor(k0.px), Math.ceil(k0.px), Math.round(k0.px) - 1, Math.round(k0.px) + 1])) {
    const skala = px / k0.px; if (px < 2 || Math.abs(skala - 1) > (motywPx ? 0.6 : 0.16)) continue;
    const u = u0.map((v) => srO + (v - srO) * skala);
    for (const os of sym === null || sym ? [srO, srO - 0.5, srO + 0.5, null] : [null]) {
      if (os === null && wymus) continue;
      const s0 = k0.s * skala;
      for (const sp of os !== null ? [Math.min(k0.s, k0.px - k0.s) < k0.px / 4 ? 0 : px / 2] : new Set([Math.round(s0), Math.abs(s0 - Math.round(s0)) > 0.2 ? (Math.round(s0) > s0 ? Math.floor(s0) : Math.ceil(s0)) : Math.round(s0)])) {
      const s = ((sp % px) + px) % px; if (!Number.isInteger(s)) continue;
      // dzianina z ukośnym wzorem sama się pochyla: kolumny oczek na zdjęciu nie są pionowe, więc najpierw je prostujemy
      const pochyl = os === null ? (s0 - sp) / k0.py : 0, osC = os === null ? null : Math.round(os * 2) / 2, kr = { px, py: k0.py, s }, u2 = osC === null ? u.map((v, i) => v - pochyl * rzad[i]) : u.map((v) => v + osC - os), mot = zloz(u2, rzad, w, h, kr, sila); if (!mot.length) continue;
      const par = { u: u2, r: rzad, dz, h, sx: sx / skala, os: osC, hR: hR * skala }, sch = dopasujMotyw(mot, kr, { ...par, szybko: true }); if (sch) proby.push({ kr, u: u2, mot, par, os: osC, sch, e: sch.blad + 0.35 * Math.abs(Math.log(sch.szer / k0.px)) + (osC === null && sym ? 0.02 : 0) + (sch.kom.length > 2 * k0.py && mot.length > 2 ? 0.04 : 0) + 0.15 * sch.skos });
      }
    }
  }
  if (!proby.length) return null; proby.sort((a, b) => a.e - b.e);
  let wyb = null; for (const p of proby.slice(0, 3)) { const sch = dopasujMotyw(p.mot, p.kr, p.par), e = sch.blad + p.e - p.sch.blad; if (!wyb || e < wyb.e) wyb = { ...p, sch, e }; }
  const { kr, u, sch } = wyb;
  const kom = kafelkuj(sch.kom, w, h), pew = kom.map((r) => r.map(() => 0.6));
  kom.forEach((r, y) => r.forEach((z, x) => { if (z !== 'o') return; let b = 1.3, n = -1; u.forEach((v, i) => { if (rzad[i] === y && Math.abs(v - x) < b) { b = Math.abs(v - x); n = i; } }); pew[y][x] = n < 0 ? 0.6 : ogr(0.65 + 0.3 * Math.min(1, sila[n]) - 0.15 * b, 0.4, 0.95); }));
  return { kom, pew, blad: sch.blad, motyw: { ...kr, os: wyb.os, komorki: sch.kom, ocena: k0.ocena, blad: sch.blad, prob: sch.prob } };
}

/** Lewa i prawa strona mają mówić to samo: dziurki bez pary dostają parę albo znikają. */
function wymusSymetrie(kom, pew, os) {
  const w = kom[0].length;
  for (let y = 0; y < kom.length; y++) {
    const r = kom[y], p = pew[y], uz = new Set(), nowe = [];
    for (let x = 0; x < w; x++) if (r[x] === 'o' && !uz.has(x)) {
      const m = Math.round(2 * os - x); let para = null; for (const d of [0, 1, -1]) if (r[m + d] === 'o' && !uz.has(m + d) && m + d !== x) { para = m + d; break; }
      uz.add(x); if (para !== null) uz.add(para);
      const naOsi = Math.abs(x - os) < 0.6;
      if (naOsi && para === null) nowe.push([Math.round(os), p[x]]);
      else if (para !== null) { const odl = (Math.abs(x - os) + Math.abs(para - os)) / 2, o = Number.isInteger(os) ? Math.max(1, Math.round(odl)) : Math.floor(odl) + 0.5; const q = Math.min(0.97, (p[x] + p[para]) / 2 + 0.05); nowe.push([os - o, q], [os + o, q]); }
      else if (m < 0 || m >= w) nowe.push([x, p[x] * 0.8]);
      else if (p[x] > 0.55) nowe.push([x, 0.5], [m, 0.35]);
    }
    for (let x = 0; x < w; x++) if (r[x] === 'o') { r[x] = '|'; p[x] = 0.5; }
    for (const [x, q] of nowe) { const c = Math.round(x); if (c >= 0 && c < w) { r[c] = 'o'; p[c] = q; } }
  }
}

/** Szuka odstępu, po którym mapa dziurek powtarza się w poziomie i w pionie. */
export function znajdzPowtorzenia(kom) {
  const h = kom.length, w = kom[0].length, o = (x, y) => kom[y]?.[x] === 'o';
  const licz = (dx, dy) => { let t = 0, n = 0; for (let y = 0; y + dy < h; y++) for (let x = 0; x + dx < w; x++) { const a = o(x, y), b = o(x + dx, y + dy); if (a || b) n++; if (a && b) t++; else if (a && (o(x + dx + 1, y + dy) || o(x + dx - 1, y + dy))) t += 0.6; } return n > 5 ? t / n : 0; };
  const naj = (maks, f) => { let k = 0, v = 0; for (let d = 2; d <= maks; d++) { const q = f(d); if (q > v + 0.06) { v = q; k = d; } } return [k, v]; };
  const [x, ocenaX] = naj(Math.floor(w * 0.6), (d) => licz(d, 0)), [y, ocenaY] = naj(Math.floor(h * 0.6), (d) => licz(0, d));
  return { x, ocenaX, y, ocenaY };
}

/** Jaka część różnic między kratkami to różnice między całymi rzędami. Blisko 1 = poziome prążki, czyli ścieg francuski. */
function prazki(fak, W, H, g) {
  const v = Array.from({ length: g.h }, (_, y) => Array.from({ length: g.w }, (_, x) => fak(g.fx + (x + 0.12) * g.sx, H - g.fy - (y + 0.95) * g.sy, g.fx + (x + 0.88) * g.sx, H - g.fy - (y + 0.05) * g.sy).pion)).slice(1, -1), sr = (t) => t.reduce((a, b) => a + b, 0) / t.length, m = sr(v.flat()), all = sr(v.flat().map((q) => (q - m) ** 2)); return all ? sr(v.map((r) => (sr(r) - m) ** 2)) / all : 0;
}

/**
 * Dokładna siatka dla faktury. Gdy kratki trafiają dokładnie w oczka, każda jest wyraźnie prawa albo wyraźnie lewa;
 * gdy siatka się rozjeżdża, kratki robią się „pół na pół”. Szukamy więc rozmiaru i przesunięcia z największym kontrastem.
 */
function dopasujFakture(fak, W, H, w, h, zakres) {
  const ocena = (g) => { const nx = Math.floor((W - g.fx) / g.sx + 0.02), ny = Math.floor((H - g.fy) / g.sy + 0.02); let n = 0, s = 0, k = 0; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const v = fak(g.fx + (x + 0.12) * g.sx, H - g.fy - (y + 0.95) * g.sy, g.fx + (x + 0.88) * g.sx, H - g.fy - (y + 0.05) * g.sy).pion; n++; s += v; k += v * v; } return n ? k / n - (s / n) ** 2 : 0; };
  let g = { sx: W / w, sy: H / h, fx: 0, fy: 0 }; const start = ocena(g); let naj = { g, o: start };
  for (const [fx0, fy0] of [[0, 0], [0, 0.5], [0.5, 0], [0.5, 0.5]]) {
    let l = { g: { ...g, fx: fx0 * g.sx, fy: fy0 * g.sy } }; l.o = ocena(l.g);
    for (let q = 0; q < 3; q++) { const przed = l.o; for (const [s, f, n, D] of q % 2 ? [['sx', 'fx', w, W], ['sy', 'fy', h, H]] : [['sy', 'fy', h, H], ['sx', 'fx', w, W]]) { const baza = D / n, krok = baza / (3 * n), ile = Math.ceil((zakres * baza) / krok), b = l.g; for (let i = -ile; i <= ile; i++) for (let j = 0; j < 6; j++) { const sz = baza + i * krok, t = { ...b, [s]: sz, [f]: (j / 6) * sz }, o = ocena(t); if (o > l.o) l = { g: t, o }; } } if (l.o < przed + 1e-4) break; }
    if (l.o > naj.o) naj = l;
  }
  // gładka dzianina nie ma kontrastu, więc nie ma czego poprawiać
  if (naj.o < 0.01 || naj.o < start * 1.03) return { ...g, w, h, kontrast: Math.max(0, start) }; g = naj.g;
  // kratka przy brzegu, której widać ponad połowę, też należy do schematu
  if (g.fx > 0.55 * g.sx) g.fx -= g.sx; if (g.fy > 0.55 * g.sy) g.fy -= g.sy; return { ...g, kontrast: naj.o, w: Math.max(3, Math.round((W - g.fx) / g.sx)), h: Math.max(3, Math.round((H - g.fy) / g.sy)) };
}

function rozpoznajFakture(fak, W, H, siatka) {
  const { sx, sy, fx, fy, w, h } = siatka, c = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => fak(fx + (x + 0.08) * sx, H - fy - (y + 1) * sy, fx + (x + 0.92) * sx, H - fy - y * sy).pion));
  // próg między „pionowymi” (prawe) i „poziomymi” (lewe) – tylko gdy kratki naprawdę dzielą się na dwie grupy
  const v = c.flat().sort((a, b) => a - b); let prog = 0, naj = 0, roz = 0;
  for (let i = Math.ceil(v.length * 0.04); i < v.length * 0.96; i++) { const a = v.slice(0, i), b = v.slice(i), ma = a.reduce((s, q) => s + q, 0) / a.length, mb = b.reduce((s, q) => s + q, 0) / b.length, k = a.length * b.length * (mb - ma) ** 2; if (k > naj) { naj = k; prog = (ma + mb) / 2; roz = mb - ma; } }
  const m = v.reduce((s, q) => s + q, 0) / v.length, sd = Math.sqrt(v.reduce((s, q) => s + (q - m) ** 2, 0) / v.length);
  const dwie = roz > 0.3 && roz > 1.55 * sd; if (!dwie) { prog = m > -0.05 ? -2 : 2; roz = 1; }
  return { komorki: c.map((r) => r.map((q) => (q >= prog ? '|' : '-'))), pewnosc: c.map((r) => r.map((q) => (dwie ? ogr(0.4 + Math.abs(q - prog) / roz, 0.3, 0.95) : 0.55))), srX: (x) => fx + (x + 0.5) * sx, srY: (y) => H - fy - (y + 0.5) * sy, sx, sy, w, h };
}
