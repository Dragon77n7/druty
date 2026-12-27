// Przydziela dziurkom kolumny schematu. Sama odległość od brzegu myli się o jedno oczko, bo dzianina faluje,
// a narzuty rozpychają rząd. Dlatego ważniejsze są przeskoki między dziurkami tego samego ciągu: to prawie zawsze 0 albo 1 oczko.

/** u[i] = położenie dziurki w oczkach (ułamek), rz[i] = jej rząd. Zwraca całkowite kolumny. */
export function przydzielKolumny(u, rz, sila, { os = null, WU = 0.35, WC = 1.6, WR = 0.5 } = {}) {
  const n = u.length; if (!n) return [];
  const wRz = new Map(); rz.forEach((r, i) => { if (!wRz.has(r)) wRz.set(r, []); wRz.get(r).push(i); }); for (const l of wRz.values()) l.sort((a, b) => u[a] - u[b]);
  const pol = Array.from({ length: n }, () => []), dodaj = (i, j, d, w) => { pol[i].push([j, d, w]); pol[j].push([i, -d, w]); };
  for (const [r, l] of wRz) {
    for (let k = 1; k < l.length; k++) { const a = l[k - 1], b = l[k], d = u[b] - u[a]; if (d < 9) dodaj(a, b, d, WR / (1 + d * 0.25)); }
    const g = wRz.get(r + 1); if (!g) continue;
    // ciągi: wzajemnie najbliższe dziurki w sąsiednich rzędach
    const naj = (i, lista) => lista.reduce((p, j) => (Math.abs(u[j] - u[i]) < Math.abs(u[p] - u[i]) ? j : p), lista[0]);
    for (const i of l) { const j = naj(i, g); if (Math.abs(u[j] - u[i]) < 1.7 && naj(j, l) === i) dodaj(i, j, u[j] - u[i], WC); }
  }
  // energia jest mała, gdy odstępy w kolumnach zgadzają się z odstępami na zdjęciu; startujemy od zaokrągleń i poprawiamy
  const licz = (przes) => {
    const c = u.map((v) => Math.round(v + przes)), kolizja = (i, v) => wRz.get(rz[i]).some((j) => j !== i && c[j] === v);
    const koszt = (i, v) => { let e = WU * (v - u[i] - przes) ** 2; for (const [j, d, w] of pol[i]) e += w * (c[j] - v - d) ** 2; return e + (kolizja(i, v) ? 3 : 0); };
    // całe ciągi naraz
    const gr = grupy(pol, n, WC);
    for (let q = 0; q < 12; q++) {
      let zm = false;
      for (let i = 0; i < n; i++) { const k0 = koszt(i, c[i]); for (const v of [c[i] - 1, c[i] + 1]) if (koszt(i, v) < k0 - 1e-6) { c[i] = v; zm = true; break; } }
      for (const g of gr) { const w = new Set(g), E = (d) => { let e = 0; for (const i of g) { e += WU * (c[i] + d - u[i] - przes) ** 2; for (const [j, r, wg] of pol[i]) if (!w.has(j)) e += wg * (c[j] - c[i] - d - r) ** 2; if (wRz.get(rz[i]).some((j) => !w.has(j) && c[j] === c[i] + d)) e += 3; } return e; }; const e0 = E(0); for (const d of [-1, 1]) if (E(d) < e0 - 1e-6) { for (const i of g) c[i] += d; zm = true; break; } }
      if (!zm) break;
    }
    let e = 0; for (let i = 0; i < n; i++) { e += WU * (c[i] - u[i] - przes) ** 2; for (const [j, d, w] of pol[i]) if (j > i) e += w * (c[j] - c[i] - d) ** 2; if (kolizja(i, c[i])) e += 1.5; }
    return { c, e };
  };
  return licz(0).c;
}
function grupy(pol, n, WC) {
  const gr = [], byl = new Uint8Array(n);
  for (let s = 0; s < n; s++) if (!byl[s]) { const g = [s], st = [s]; byl[s] = 1; while (st.length) for (const [j, , w] of pol[st.pop()]) if (w === WC && !byl[j]) { byl[j] = 1; g.push(j); st.push(j); } if (g.length > 1) gr.push(g); }
  return gr;
}
