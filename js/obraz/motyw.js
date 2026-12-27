// Składa jeden czysty motyw z całego zdjęcia i układa z niego równy, powtarzalny schemat.
import { zloz, rozloz } from './powtorzenie.js';
import { przydzielKolumny } from './kolumny.js';
import { ulozMotyw, dopasujPlasko, zPowrotnymi } from './fizyka.js';
import { oczkaRzedu } from '../model/schemat.js';

const mod = (v, p) => ((v % p) + p) % p;
const mediana = (t) => { const s = [...t].sort((a, b) => a - b); return s[s.length >> 1]; };

/** Dziurki motywu dostają całkowite kolumny. krata: { px, py, s } z całkowitym px i s. */
function kolumnyMotywu(motyw, krata, os) {
  const { px, py, s } = krata, w = 3 * px, h = Math.max(2 * py, 6), k = rozloz(motyw, w, h, krata), c = przydzielKolumny(k.map((d) => d.u), k.map((d) => d.r));
  const g = motyw.map(() => []); k.forEach((d, i) => { const m = Math.floor(d.r / py); g[d.nr].push(c[i] - d.u + motyw[d.nr].u); });
  let kol = motyw.map((d, i) => (g[i].length ? mediana(g[i]) : Math.round(d.u))).map((v) => mod(Math.round(v), px));
  if (os !== null) { // lewa i prawa strona motywu mają być lustrzane
    const uz = new Set(); motyw.forEach((d, i) => { if (uz.has(i)) return; let para = -1, b = 1.6; motyw.forEach((e, j) => { if (e.r !== d.r || uz.has(j)) return; let q = mod(2 * os - kol[j] - kol[i], px); q = Math.min(q, px - q); if (q < b && (j !== i || q < 0.6)) { b = q + (j === i ? 0.3 : 0); para = j; } }); uz.add(i); if (para >= 0) { uz.add(para); if (para !== i) { const roz = mod(kol[i] - os + px / 2, px) - px / 2, r2 = mod(os - kol[para] + px / 2, px) - px / 2; let o = (roz + r2) / 2; if (Math.abs(o * 2 - Math.round(o * 2)) < 0.01 && !Number.isInteger(o + os)) o = Math.abs(motyw[i].u - os - o) < 0.5 ? o + 0.5 * Math.sign(mod(motyw[i].u - os + px / 2, px) - px / 2 - o || 1) : o - 0.5; kol[i] = mod(Math.round(os + o), px); kol[para] = mod(Math.round(os - o), px); } } });
  }
  return kol;
}

/** Średnie położenie każdej dziurki motywu na zdjęciu (px) i wektory powtórzenia A (w bok), B (w górę o py rzędów). */
function srednieMiejsca(motyw, krata, u, r, dz, h) {
  const { px, py, s } = krata, wpisy = [];
  dz.forEach((d, i) => { if (r[i] < 0 || r[i] >= h) return; const m = Math.floor(r[i] / py); let nr = -1, b = 1.3, k = 0; motyw.forEach((q, j) => { if (q.r !== r[i] - m * py) return; const v = u[i] - m * s - q.u, kk = Math.round(v / px), o = Math.abs(v - kk * px); if (o < b) { b = o; nr = j; k = kk; } }); if (nr >= 0) wpisy.push({ i, nr, k, m, w: 1 }); });
  let A = null, B = null, M = null;
  for (let q = 0; q < 4; q++) {
    // na przemian: średnie dziurek przy danych wektorach i wektory przy danych średnich
    const roz = (os) => { // najmniejsze kwadraty po odjęciu średnich każdej dziurki
      const g = motyw.map(() => [0, 0, 0, 0]); for (const e of wpisy) { const z = g[e.nr]; z[0] += e.w; z[1] += e.w * e.k; z[2] += e.w * e.m; z[3] += e.w * dz[e.i][os]; }
      let kk = 1e-6, mm = 1e-6, km = 0, kx = 0, mx = 0; for (const e of wpisy) { const z = g[e.nr], k = e.k - z[1] / z[0], m = e.m - z[2] / z[0], x = dz[e.i][os] - z[3] / z[0]; kk += e.w * k * k; mm += e.w * m * m; km += e.w * k * m; kx += e.w * k * x; mx += e.w * m * x; }
      const D = kk * mm - km * km, va = Math.abs(D) > 1e-9 ? (kx * mm - mx * km) / D : kx / kk, vb = Math.abs(D) > 1e-9 ? (mx * kk - kx * km) / D : mx / mm; return { va, vb, sr: g.map((z) => (z[0] ? (z[3] - va * z[1] - vb * z[2]) / z[0] : null)) };
    };
    const X = roz('x'), Y = roz('y'); A = [X.va, Y.va]; B = [X.vb, Y.vb]; M = X.sr.map((x, i) => (x === null ? null : [x, Y.sr[i]]));
    for (const e of wpisy) { const o = Math.hypot(dz[e.i].x - M[e.nr][0] - e.k * A[0] - e.m * B[0], dz[e.i].y - M[e.nr][1] - e.k * A[1] - e.m * B[1]); e.w = 1 / (1 + (o / (0.02 * Math.hypot(...A) + 3)) ** 2); }
  }
  return { A, B, M, wpisy, wiarygodne: new Set(wpisy.map((e) => e.k)).size > 1 && new Set(wpisy.map((e) => e.m)).size > 1 };
}

/**
 * Szuka schematu jednego motywu. Położenie dziurek widać na zdjęciu, zmniejszeń nie. Ale każde ułożenie zmniejszeń inaczej
 * wygina dzianinę, więc dla wielu możliwości „dziergamy” motyw na niby i wybieramy ten, którego dziurki wypadają jak na zdjęciu.
 */
export function dopasujMotyw(motyw, krata, { u, r, dz, h, sx, os = null, hR = 1.7, szybko = false, jeden = false } = {}) {
  const { px, py, s } = krata, kol = kolumnyMotywu(motyw, krata, os), Z = srednieMiejsca(motyw, krata, u, r, dz, h); let ile = 1; while (mod(ile * s, px) !== 0 && ile * py < 60) ile++;
  const H = py * ile, dl = Math.min(6, Math.max(1, Math.floor(px / 2)));
  // orbity: przy symetrii dziurka i jej lustrzane odbicie to jedna decyzja. c = kolumna, d = przesunięcie zmniejszenia, i/j = numery dziurek
  const orb = [], uz = new Set(); motyw.forEach((m, i) => { if (uz.has(i)) return; let j = os === null ? -1 : motyw.findIndex((q, k) => !uz.has(k) && q.r === m.r && kol[k] === mod(Math.round(2 * os - kol[i]), px)); uz.add(i); if (j >= 0) uz.add(j); if (j === i) j = -1; orb.push({ r: m.r, i, j, c: kol[i], d: -1 }); });
  if (!orb.length) return null; const lustro = (c) => mod(Math.round(2 * os - c), px);
  const buduj = (st) => {
    const baza = Array.from({ length: py }, () => Array(px).fill('|')), gdzie = motyw.map(() => 0); for (const o of st) { for (const [n, c] of [[o.i, o.c], [o.j, o.j >= 0 ? lustro(o.c) : 0]]) if (n >= 0) { if (baza[o.r][c] === 'o') return null; baza[o.r][c] = 'o'; gdzie[n] = c; } }
    for (const o of st) for (const [n, c, d] of [[o.i, o.c, o.d], [o.j, o.j >= 0 ? lustro(o.c) : 0, -o.d]]) if (n >= 0) { const x = mod(c + d, px), z = d < 0 ? 's' : '/', w = baza[o.r]; if (w[x] === '|') w[x] = z; else if ((w[x] === 's' && z === '/') || (w[x] === '/' && z === 's')) w[x] = 'A'; else return null; }
    return { gdzie, kom: Array.from({ length: H }, (_, y) => { const q = y % py, p = mod(((y - q) / py) * s, px); return Array.from({ length: px }, (_, x) => baza[q][mod(x - p, px)]); }) };
  };
  const pam = new Map(), szer = new Map(), skosy = new Map(), koszt = (st) => {
    const kl = st.map((o) => `${o.c},${o.d}`).join(';'); if (pam.has(kl)) return pam.get(kl); let e = Infinity; const b = buduj(st), U = b && ulozMotyw(zPowrotnymi(b.kom), { h: hR / 2, it: 56 });
    if (U) {
      const mp = new Map(U.dz.map((d) => [(d.r / 2) * 1000 + d.c, d])), pary = [], Bp = [ile * Z.B[0] - ((ile * s) / px) * Z.A[0], ile * Z.B[1] - ((ile * s) / px) * Z.A[1]];
      motyw.forEach((q, n) => { if (!Z.M[n]) return; for (let m = 0; m < ile; m++) { const c = b.gdzie[n] + m * s, k = jeden ? 0 : Math.floor(c / px) - Math.floor((b.gdzie[n] - Math.round(q.u) + px / 2) / px), d = mp.get((q.r + m * py) * 1000 + mod(c, px)); const x = Z.M[n][0] + m * Z.B[0] - k * Z.A[0], y = Z.M[n][1] + m * Z.B[1] - k * Z.A[1]; pary.push([d.x, d.y, x, y, 1]); if (!jeden) pary.push([d.x + U.a[0], d.y + U.a[1], x + Z.A[0], y + Z.A[1], 1]); pary.push([d.x + U.b[0], d.y + U.b[1], x + Bp[0], y + Bp[1], 1]); } });
      const P = dopasujPlasko(pary); { const [ox, oy] = P.na(0, 0), [ax, ay] = P.na(1, 0), [bx, by] = P.na(0, 1); skosy.set(kl, Math.abs(((ax - ox) * (bx - ox) + (ay - oy) * (by - oy)) / (Math.hypot(ax - ox, ay - oy) * Math.hypot(bx - ox, by - oy) || 1))); }
      let q = 0; for (const p of pary) { const [x, y] = P.na(p[0], p[1]), v = ((x - p[2]) ** 2 + (y - p[3]) ** 2) / (sx * sx); q += v / (1 + v); } e = Math.sqrt(q / pary.length);
      // przy remisie wygrywa prostszy wzór: zmniejszenie blisko dziurki, a w kolejnych rzędach ta sama zasada albo ta sama kolumna
      let kara = 0; for (const o of st) { kara += 0.008 * (Math.abs(o.d) - 1) ** 0.5; const n = st.filter((q) => q !== o && q.r === (o.r + 1) % py && Math.abs(mod(q.c - o.c + px / 2, px) - px / 2) <= 1); if (n.length && !n.some((q) => q.d === o.d || q.c + q.d === o.c + o.d)) kara += 0.012; } e += kara / st.length;
    }
    if (U) szer.set(kl, Math.hypot(...U.a)); // skos = jak bardzo trzeba by pochylić zdjęcie, żeby pasowało
 pam.set(kl, e); return e;
  };
  const doOsi = (o, x) => { const d = Math.trunc(mod(o - x + px / 2, px) - px / 2) || 1; return Math.abs(d) > dl ? Math.sign(d) : d; }, starty = [() => -1, () => 1];
  if (os !== null) for (const o of [os, os + px / 2]) starty.push((q) => doOsi(o, q.c), (q) => Math.sign(doOsi(o, q.c)));
  const sas = (q, dr) => { const rr = q.r + dr, m = Math.floor(rr / py), w = motyw.map((v, n) => ({ v, n })).filter(({ v }) => v.r === rr - m * py).map(({ n }) => mod(kol[n] + m * s - q.c + px / 2, px) - px / 2).filter((d) => Math.abs(d) <= 1); return w.length ? w.sort((a, b) => Math.abs(a) - Math.abs(b))[0] : 0; }, bieg = (q) => Math.sign(sas(q, 1) - sas(q, -1)) || -1; starty.push(bieg, (q) => -bieg(q));
  let naj = null; for (const f of starty) { const st = orb.map((o) => ({ ...o, d: f(o) })), e = koszt(st); if (!naj || e < naj.e) naj = { st, e }; }
  if (!Number.isFinite(naj.e)) { // żadna prosta zasada nie działa: ustawiamy zmniejszenia po kolei
    const st = orb.map((o) => ({ ...o, d: -1 })); const szukaj = (n) => { if (n === st.length) return true; for (const d of [-1, 1, -2, 2, -3, 3]) { st[n].d = d; if (buduj(st.slice(0, n + 1).concat()) && szukaj(n + 1)) return true; } return false; }; if (!szukaj(0)) return null; naj = { st: st.map((o) => ({ ...o })), e: koszt(st) }; if (!Number.isFinite(naj.e)) return null;
  }
  for (let q = 0; q < 4 && !szybko; q++) {
    let zm = false;
    for (let k = 0; k < orb.length; k++) {
      let lok = naj; const prob = (c, d) => { if (!d || Math.abs(d) > dl) return; const st = naj.st.map((o) => ({ ...o })); st[k].c = mod(c, px); st[k].d = d; const e = koszt(st); if (e < lok.e - (lok === naj ? 0.004 : 0)) lok = { st, e }; };
      const { c, d } = naj.st[k]; for (let v = -dl; v <= dl; v++) prob(c, v); for (const v of [-1, 1]) { prob(c + v, d); prob(c + v, d - v); prob(c + v, 1); prob(c + v, -1); }
      if (lok !== naj) { naj = lok; zm = true; }
    }
    if (!zm) break;
  }
  const b = buduj(naj.st), kl = naj.st.map((o) => `${o.c},${o.d}`).join(';'); return { kom: b.kom, blad: naj.e, szer: szer.get(kl) ?? px, skos: skosy.get(kl) || 0, prob: pam.size, Z };
}

/** Powtarza motyw na całym schemacie w × h i porządkuje brzegi, na których motyw jest przecięty. */
export function kafelkuj(unit, w, h) {
  const H = unit.length, P = unit[0].length;
  return Array.from({ length: h }, (_, y) => wyrownajBrzegi(Array.from({ length: w }, (_, x) => unit[y % H][x % P])));
}
/** Schemat do wydziergania z jednego motywu: motyw w środku (zaznaczony do powtarzania), po bokach jego połówki, żeby brzegi się zgadzały. */
export function schematZMotywu({ px, os, komorki }) {
  const pol = os !== null && !Number.isInteger(os), w = pol || os === null ? 2 * px : 2 * px + 1, od = os === null ? 0 : Math.ceil(os - px), kom = komorki.map((r) => { const q = Array.from({ length: w }, (_, x) => r[mod(od + x, px)]); if (q[0] === 'A' && q[w - 1] === 'A') { q[0] = 's'; q[w - 1] = '/'; } return wyrownajBrzegi(q); }), x0 = Math.floor((w - px) / 2);
  return { komorki: kom, powt: { x0, x1: x0 + px - 1, y0: 0, y1: kom.length - 1 } };
}
/** Gdy brzeg uciął parę narzut–zmniejszenie, osierocony symbol przy brzegu zamienia się w zwykłe oczko. */
export function wyrownajBrzegi(r) {
  const o = (z) => { const v = oczkaRzedu(z); return v.tworzy - v.zuzywa; }; let d = o(r);
  for (let k = 0; d !== 0 && k < r.length; k++) { const x = k % 2 ? r.length - 1 - (k >> 1) : k >> 1, z = r[x];
    if (d > 0 && z === 'o') { r[x] = '|'; d--; } else if (d < 0 && (z === '/' || z === 's')) { r[x] = '|'; d++; } else if (d < 0 && 'AZS'.includes(z)) { r[x] = d === -1 ? (x < r.length / 2 ? 's' : '/') : '|'; d += d === -1 ? 1 : 2; } }
  return r;
}
export { zloz };
