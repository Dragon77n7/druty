// „Dzianie na niby”: liczy, jak ułoży się prawdziwa dzianina zrobiona według schematu.
// Każde oczko to punkt połączony sprężynkami z sąsiadami w rzędzie i z oczkami, z których wyrosło.
// Zmniejszenie ściąga kilka oczek do jednego, narzut rozpycha rząd – stąd biorą się fale i pochylone kolumny.
import { SYMBOLE } from '../model/symbole.js';

const SZTYW = 0.3; // jak mocno rzędy chcą leżeć poziomo, a kolumny pionowo (rozłożona dzianina nie marszczy się dowolnie)

/** Schemat ażuru pokazuje co drugi rząd. W prawdziwej dzianinie między nimi leży gładki rząd powrotny i on też się wygina. */
export const zPowrotnymi = (kom) => kom.flatMap((r) => [r, r.map((c) => (c === '.' ? '.' : '|'))]);

/** Buduje siatkę oczek. h = wysokość rzędu schematu liczona w szerokościach oczka. */
export function siec(kom, { narzut = 0.4, zmn = -0.1, h = 1.9 } = {}) {
  const rz = []; let n = 0; const K = [], L = [], S = [];
  for (const r of kom) { const t = []; for (let x = 0; x < r.length; x++) { const s = SYMBOLE[r[x]], z = s?.zuzywa ?? 1, m = s?.tworzy ?? 1; for (let i = 0; i < m; i++) { t.push({ k: r[x], x, z: i ? 0 : z, id: n++ }); S.push(r[x] === 'o' ? 1 + narzut : z > 1 ? 1 + zmn : 1); } } rz.push(t); }
  rz.forEach((t, y) => {
    for (let i = 1; i < t.length; i++) { K.push(t[i - 1].id, t[i].id); L.push((S[t[i - 1].id] + S[t[i].id]) / 2); }
    if (y) { const p = rz[y - 1]; let j = 0; for (const o of t) for (let i = 0; i < o.z && j < p.length; i++, j++) { K.push(p[j].id, o.id); L.push(-h); } } // ujemna długość = połączenie pionowe
  });
  // sąsiedzi każdego oczka w płaskich tablicach – to liczy się setki razy
  const ile = new Int32Array(n + 1), m = L.length; for (let e = 0; e < m; e++) { ile[K[2 * e] + 1]++; ile[K[2 * e + 1] + 1]++; } for (let i = 0; i < n; i++) ile[i + 1] += ile[i];
  const wsk = ile.slice(), ko = new Int32Array(2 * m), dl = new Float64Array(2 * m), nx = new Float64Array(2 * m), ny = new Float64Array(2 * m); for (let e = 0; e < m; e++) { const a = K[2 * e], b = K[2 * e + 1], l = Math.abs(L[e]), p = L[e] < 0; let t = wsk[a]++; ko[t] = b; dl[t] = l; (p ? ny : nx)[t] = -l * SZTYW; t = wsk[b]++; ko[t] = a; dl[t] = l; (p ? ny : nx)[t] = l * SZTYW; }
  return { rz, n, S, h, od: ile, ko, dl, nx, ny };
}

/** Układa oczka tak, żeby sprężynki były jak najbliżej swoich długości. */
export function uloz(s, { it = 60, start = null } = {}) {
  const { n, od, ko, dl, nx, ny } = s, X = new Float64Array(n), Y = new Float64Array(n);
  if (start && start.X.length === n) { X.set(start.X); Y.set(start.Y); } else s.rz.forEach((t, y) => { let c = 0; for (const o of t) c += s.S[o.id]; let x = -c / 2; for (const o of t) { X[o.id] = x + s.S[o.id] / 2; x += s.S[o.id]; Y[o.id] = y * s.h; } });
  for (let q = 0; q < it; q++) for (let k = 0; k < n; k++) {
    const i = q & 1 ? n - 1 - k : k; let sx = 0, sy = 0; const a = od[i], b = od[i + 1], xi = X[i], yi = Y[i];
    for (let e = a; e < b; e++) { const j = ko[e], dx = xi - X[j], dy = yi - Y[j], w = ((1 - SZTYW) * dl[e]) / (Math.sqrt(dx * dx + dy * dy) || 1); sx += X[j] + dx * w + nx[e]; sy += Y[j] + dy * w + ny[e]; }
    if (b > a) { X[i] += 1.6 * (sx / (b - a) - xi); Y[i] += 1.6 * (sy / (b - a) - yi); }
  }
  return { X, Y };
}
/** Położenie dziurek w ułożonej dzianinie (w szerokościach oczka, y rośnie do góry). */
export const dziurkiUkladu = (s, p) => s.rz.flatMap((t, r) => t.filter((o) => o.k === 'o').map((o) => ({ x: p.X[o.id], y: p.Y[o.id], r, c: o.x })));

/** Najlepsze przekształcenie płaskie (przesunięcie, skala, skos) punktów modelu na punkty zdjęcia. pary: [xm, ym, xz, yz, waga] */
export function dopasujPlasko(pary) {
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], bx = [0, 0, 0], by = [0, 0, 0];
  for (const [xm, ym, xz, yz, w = 1] of pary) { const v = [xm, ym, 1]; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) A[i][j] += w * v[i] * v[j]; bx[i] += w * v[i] * xz; by[i] += w * v[i] * yz; } }
  for (let i = 0; i < 2; i++) A[i][i] += 1e-3; // zabezpieczenie, gdy wszystkie dziurki leżą w jednej linii
  const rozw = (b) => { const M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < 3; i++) { let p = i; for (let j = i + 1; j < 3; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; for (let j = 0; j < 3; j++) if (j !== i) { const f = M[j][i] / (M[i][i] || 1e-9); for (let k = i; k < 4; k++) M[j][k] -= f * M[i][k]; } } return M.map((r, i) => r[3] / (r[i] || 1e-9)); };
  const p = rozw(bx), q = rozw(by); return { na: (x, y) => [p[0] * x + p[1] * y + p[2], q[0] * x + q[1] * y + q[2]], p, q };
}

/**
 * Porównuje schemat ze zdjęciem: układa dzianinę na niby i mierzy, jak daleko są jej dziurki od prawdziwych.
 * gdzie: lista { x, y, c, r } – dziurka ze zdjęcia (px) i kratka schematu, w której ma leżeć.
 * Zwraca błąd (w szerokościach oczka) i dla każdej dziurki odchyłkę w poziomie.
 */
export function porownaj(kom, gdzie, sx, { it = 80, start = null, h = 1.7, ...par } = {}) {
  const s = siec(zPowrotnymi(kom), { ...par, h: h / 2 }), u = uloz(s, { it, start }), mapa = new Map(); for (const d of dziurkiUkladu(s, u)) mapa.set((d.r / 2) * 1000 + d.c, d);
  const pary = [], kto = []; gdzie.forEach((g, i) => { const m = mapa.get(g.r * 1000 + g.c); if (m) { pary.push([m.x, m.y, g.x, g.y, 1]); kto.push(i); } });
  if (pary.length < 5) return { blad: Infinity, odch: gdzie.map(() => 0), uklad: u };
  let P = dopasujPlasko(pary); for (let k = 0; k < 3; k++) { for (const p of pary) { const [x, y] = P.na(p[0], p[1]); p[4] = 1 / (1 + (Math.hypot(x - p[2], y - p[3]) / (0.6 * sx)) ** 2); } P = dopasujPlasko(pary); }
  const odch = gdzie.map(() => 0); let b = 0; pary.forEach((p, k) => { const [x, y] = P.na(p[0], p[1]), dx = (p[2] - x) / sx, dy = (p[3] - y) / sx, r2 = dx * dx + dy * dy; odch[kto[k]] = dx; b += r2 / (r2 + 1); });
  return { blad: b / pary.length, odch, uklad: u, P, siec: s };
}

/**
 * To samo dla jednego powtórzenia, które z każdej strony sąsiaduje z samym sobą (jak kafelek w łazience).
 * Nie ma wtedy brzegów, które się wyginają, a oczek jest mało, więc liczy się szybko i dokładnie.
 * Zwraca położenia wszystkich dziurek oraz wektory powtórzenia a (w bok) i b (w górę).
 */
export function ulozMotyw(unit, { narzut = 0.35, zmn = -0.1, h = 1.7, it = 140, ukos = true, sztyw = SZTYW } = {}) {
  const H = unit.length, P = unit[0].length, n = H * P, X = new Float64Array(n), Y = new Float64Array(n), S = new Float64Array(n), E = [], rodzice = Array.from({ length: n }, () => []); // E: i, j, kx, ky, długość, pion
  unit.forEach((r, y) => r.forEach((k, x) => { const i = y * P + x, z = SYMBOLE[k]?.zuzywa ?? 1; S[i] = k === 'o' ? 1 + narzut : z > 1 ? 1 + zmn : 1; Y[i] = y * h; X[i] = x; }));
  for (let y = 0; y < H; y++) {
    const r = unit[y]; for (let x = 0; x < P; x++) { const j = x + 1 < P ? x + 1 : 0; E.push([y * P + x, y * P + j, j ? 0 : 1, 0, (S[y * P + x] + S[y * P + j]) / 2, 0]); }
    // które oczka z dołu bierze każda kratka; przy przeciętym motywie wskaźnik przesuwamy tak, żeby kolumny szły jak najprościej
    const D = []; let d = 0; for (const k of r) { const z = SYMBOLE[k]?.zuzywa ?? 1; D.push(d + (z - 1) / 2); d += z - 1; } if (d) return null; const prz = -[...D].sort((p, q) => p - q)[P >> 1]; let w = Math.round(prz);
    const y0 = y ? y - 1 : H - 1; r.forEach((k, x) => { const z = SYMBOLE[k]?.zuzywa ?? 1; for (let i = 0; i < z; i++, w++) { const q = Math.floor(w / P); E.push([y0 * P + w - q * P, y * P + x, -q, y ? 0 : 1, h, 1]); rodzice[y * P + x].push([y - 1, w]); } });
  }
  let ax = P, ay = 0, bx = 0, by = H * h; const m = E.length, ile = new Int32Array(n + 1); for (const e of E) { ile[e[0] + 1]++; ile[e[1] + 1]++; } for (let i = 0; i < n; i++) ile[i + 1] += ile[i];
  const wsk = ile.slice(), ko = new Int32Array(2 * m), kx = new Float64Array(2 * m), ky = new Float64Array(2 * m), dl = new Float64Array(2 * m), nx = new Float64Array(2 * m), ny = new Float64Array(2 * m), B0 = sztyw, B1 = 1 - sztyw; for (const [i, j, p, q, l, pion] of E) { let t = wsk[i]++; ko[t] = j; kx[t] = p; ky[t] = q; dl[t] = l; nx[t] = pion ? 0 : -l * B0; ny[t] = pion ? -l * B0 : 0; t = wsk[j]++; ko[t] = i; kx[t] = -p; ky[t] = -q; dl[t] = l; nx[t] = pion ? 0 : l * B0; ny[t] = pion ? l * B0 : 0; }
  for (let q = 0; q < it; q++) {
    for (let k = 0; k < n; k++) { const i = q & 1 ? n - 1 - k : k; let sx = 0, sy = 0; for (let e = ile[i]; e < ile[i + 1]; e++) { const j = ko[e], qx = X[j] + kx[e] * ax + ky[e] * bx, qy = Y[j] + kx[e] * ay + ky[e] * by, dx = X[i] - qx, dy = Y[i] - qy, w = (B1 * dl[e]) / (Math.sqrt(dx * dx + dy * dy) || 1); sx += qx + dx * w + nx[e]; sy += qy + dy * w + ny[e]; } const c = ile[i + 1] - ile[i]; X[i] += 1.5 * (sx / c - X[i]); Y[i] += 1.5 * (sy / c - Y[i]); }
    if (q % 4 === 3) { // rozciąganie i pochylanie całości – bez tego długie fale zbiegałyby się bardzo wolno
      let xx = 0, yy = 0, xr = 0, yr = 0, yx = 0, xy = 0; for (const [i, j, p, r, l, pion] of E) { const dx = X[j] + p * ax + r * bx - X[i], dy = Y[j] + p * ay + r * by - Y[i], w = (B1 * l) / (Math.sqrt(dx * dx + dy * dy) || 1), rx = dx * w + (pion ? 0 : B0 * l), ry = dy * w + (pion ? B0 * l : 0); xx += dx * dx; yy += dy * dy; xr += dx * rx; yr += dy * ry; yx += dy * (rx - dx); xy += dx * (ry - dy); }
      const fx = xr / xx, fy = yr / yy, g = ukos ? yx / yy : 0, v = ukos ? xy / xx : 0, prze = (x, y) => [x * fx + g * y, y * fy + v * x]; for (let i = 0; i < n; i++) [X[i], Y[i]] = prze(X[i], Y[i]); [ax, ay] = prze(ax, ay); [bx, by] = prze(bx, by);
    }
  }
  const dz = []; unit.forEach((r, y) => r.forEach((k, x) => { if (k === 'o') dz.push({ x: X[y * P + x], y: Y[y * P + x], r: y, c: x }); })); return { dz, a: [ax, ay], b: [bx, by], X, Y, rodzice };
}
