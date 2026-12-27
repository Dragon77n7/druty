// Eksport: obrazek PNG, PDF (własny, mały generator – strony są obrazami, więc polskie litery zawsze działają) i druk.
import { instrukcje, wierszOpisu, wstepOpisu } from './model/instrukcje.js';
import { uzyteSymbole, liczbaRzedow } from './model/schemat.js';
import { SYMBOLE, ileOczek, odmien } from './model/symbole.js';
import { obrazSchematu, rysujSymbol, BRAK } from './ui/rysuj.js';

/** Składa PDF A4 z obrazów JPEG. strony: [{ bajty:Uint8Array, w, h }] */
export function zlozPdf(strony, { pw = 595.28, ph = 841.89 } = {}) {
  const enc = new TextEncoder(), cz = [], poz = []; let dl = 0; const dodaj = (d) => { const b = typeof d === 'string' ? enc.encode(d) : d; cz.push(b); dl += b.length; };
  const ob = (n, tresc) => { poz[n] = dl; dodaj(`${n} 0 obj\n`); for (const t of [tresc].flat()) dodaj(t); dodaj('\nendobj\n'); };
  dodaj('%PDF-1.4\n%\u00e2\u00e3\n'); const n = strony.length;
  ob(1, '<< /Type /Catalog /Pages 2 0 R >>'); ob(2, `<< /Type /Pages /Count ${n} /Kids [${strony.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  strony.forEach((s, i) => { const a = 3 + i * 3, tr = `q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`;
    ob(a, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Contents ${a + 1} 0 R /Resources << /XObject << /I ${a + 2} 0 R >> >> >>`);
    ob(a + 1, `<< /Length ${tr.length} >>\nstream\n${tr}\nendstream`);
    ob(a + 2, [`<< /Type /XObject /Subtype /Image /Width ${s.w} /Height ${s.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${s.bajty.length} >>\nstream\n`, s.bajty, '\nendstream']); });
  const x = dl, ile = 3 + n * 3; dodaj(`xref\n0 ${ile}\n0000000000 65535 f \n`); for (let i = 1; i < ile; i++) dodaj(`${String(poz[i]).padStart(10, '0')} 00000 n \n`);
  dodaj(`trailer\n<< /Size ${ile} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`);
  const wy = new Uint8Array(dl); let o = 0; for (const b of cz) { wy.set(b, o); o += b.length; } return wy;
}

const SW = 1654, SH = 2339, M = 110; // A4 w 200 punktach na cal
/** Strony do druku jako canvasy: tytuł, schemat, legenda, opis. */
export function strony(s) {
  const wyn = []; let c, g, y;
  const nowa = () => { c = document.createElement('canvas'); c.width = SW; c.height = SH; g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, SW, SH); g.fillStyle = '#1d1a26'; g.textBaseline = 'top'; y = M; wyn.push(c); };
  const miejsce = (h) => { if (y + h > SH - M) nowa(); };
  const tekst = (t, r = 30, waga = 400, x = M) => { g.font = `${waga} ${r}px system-ui, sans-serif`; let l = ''; const linie = []; for (const sl of t.split(' ')) { const p = l ? `${l} ${sl}` : sl; if (g.measureText(p).width > SW - M - x && l) { linie.push(l); l = sl; } else l = p; } linie.push(l);
    for (const q of linie) { miejsce(r * 1.4); g.font = `${waga} ${r}px system-ui, sans-serif`; g.fillStyle = '#1d1a26'; g.fillText(q, x, y); y += r * 1.4; } };
  nowa(); tekst(s.nazwa, 56, 700); y += 8;
  tekst(`${ileOczek(s.w)} × ${liczbaRzedow(s)} ${odmien(liczbaRzedow(s), 'rząd', 'rzędy', 'rzędów')}. Schemat czytaj od dołu do góry. ${s.okrazenia ? 'Każde okrążenie czytaj od prawej do lewej.' : 'Rzędy z numerem po prawej czytaj od prawej do lewej, a z numerem po lewej od lewej do prawej.'}`, 28); tekst(wstepOpisu(s), 28); y += 20;
  let ob = obrazSchematu(s, { k: 40 }); const sk = Math.min((SW - 2 * M) / ob.width, (SH - M - y) / ob.height, 1.4); g.imageSmoothingQuality = 'high'; if (sk < 0.55) ob = obrazSchematu(s, { k: Math.max(5, Math.round(40 * sk * 1.5)) });
  const f = Math.min((SW - 2 * M) / ob.width, (SH - M - y) / ob.height, 1.4); g.drawImage(ob, (SW - ob.width * f) / 2, y, ob.width * f, ob.height * f); y += ob.height * f + 40;
  miejsce(120); tekst('Legenda', 38, 700); y += 6;
  if (s.typ === 'kolor') for (const p of s.paleta) { miejsce(56); g.fillStyle = p.hex; g.fillRect(M, y, 44, 44); g.strokeStyle = '#555'; g.lineWidth = 2; g.strokeRect(M, y, 44, 44); const q = y; y += 5; tekst(`${p.litera} – ${p.nazwa ?? p.hex}`, 28, 400, M + 64); y = Math.max(y, q + 56); }
  else for (const id of uzyteSymbole(s)) { const wk = SYMBOLE[id].warkocz; miejsce(100); const q = y; g.fillStyle = id === '.' ? BRAK : '#fff'; g.fillRect(M, y, wk ? 88 : 44, 44); g.strokeStyle = '#555'; g.lineWidth = 2; g.strokeRect(M, y, wk ? 88 : 44, 44); if (id !== '.') rysujSymbol(g, id, M, y, wk ? 22 : 44, wk ? 4 : 1); tekst(`${SYMBOLE[id].nazwa} (${SYMBOLE[id].ang}): ${SYMBOLE[id].opis}`, 26, 400, M + 110); y = Math.max(y, q + 54) + 6; }
  y += 24; miejsce(160); tekst('Opis rząd po rzędzie', 38, 700); y += 6;
  for (const i of instrukcje(s)) { tekst(wierszOpisu(i, s), 26); y += 8; }
  wyn.forEach((p, i) => { const q = p.getContext('2d'); q.font = '400 24px system-ui, sans-serif'; q.fillStyle = '#6d6480'; q.textAlign = 'center'; q.fillText(`${i + 1} / ${wyn.length}`, SW / 2, SH - 70); }); return wyn;
}
const naBlob = (c, typ, j) => new Promise((ok, zle) => c.toBlob((b) => (b ? ok(b) : zle(new Error('Nie udało się utworzyć obrazu.'))), typ, j));
export async function png(s) { const k = Math.max(6, Math.min(40, Math.floor(6000 / Math.max(s.w, s.h)))); return naBlob(obrazSchematu(s, { k }), 'image/png'); }
export async function pdf(s) { const w = []; for (const c of strony(s)) w.push({ bajty: new Uint8Array(await (await naBlob(c, 'image/jpeg', 0.88)).arrayBuffer()), w: c.width, h: c.height }); return new Blob([zlozPdf(w)], { type: 'application/pdf' }); }
export async function drukuj(s) {
  document.getElementById('druk')?.remove(); const d = document.createElement('div'); d.id = 'druk';
  for (const c of strony(s)) { const i = new Image(); i.src = c.toDataURL('image/jpeg', 0.9); i.alt = ''; await i.decode(); d.append(i); }
  document.body.append(d); addEventListener('afterprint', () => d.remove(), { once: true }); window.print();
}
