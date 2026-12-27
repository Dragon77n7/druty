// Kadrowanie zdjęcia czterema rogami (działa palcem). Rogi mogą być skośne – wtedy zdjęcie zostanie wyprostowane.
import { el } from './dom.js';

/** Wczytuje plik jako canvas (uwzględnia obrót z aparatu, ogranicza rozmiar). */
export async function wczytajZdjecie(plik, maks = 1600) {
  let b; try { b = await createImageBitmap(plik, { imageOrientation: 'from-image' }); } catch { throw new Error('Nie udało się otworzyć tego pliku. Wybierz zdjęcie JPG albo PNG.'); }
  const k = Math.min(1, maks / Math.max(b.width, b.height)), c = el('canvas'); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, c.width, c.height); b.close?.(); return c;
}
export const piksele = (c) => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
export function zPikseli(img) { const c = el('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').putImageData(new ImageData(img.data, img.width, img.height), 0, 0); return c; }
export const rogiProstokata = ({ x, y, w, h }) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

export function kadrowanie(zdj, rogi, { onzmiana, prostokat = false } = {}) {
  const c = el('canvas.kadr', { 'aria-label': 'Zdjęcie z ramką. Przeciągnij rogi ramki.' }), g = c.getContext('2d'); let R = rogi.map((p) => [...p]), akt = -1, ostatni = null;
  const rysuj = () => {
    const sz = c.clientWidth || 340, d = Math.min(devicePixelRatio || 1, 2), k = sz / zdj.width; c.style.aspectRatio = `${zdj.width} / ${zdj.height}`; c.width = Math.round(sz * d); c.height = Math.round(zdj.height * k * d); g.setTransform(k * d, 0, 0, k * d, 0, 0); g.drawImage(zdj, 0, 0);
    g.fillStyle = 'rgba(20,14,28,.55)'; g.beginPath(); g.rect(0, 0, zdj.width, zdj.height); R.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill('evenodd');
    g.strokeStyle = '#fff'; g.lineWidth = 2 / k; g.beginPath(); R.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.stroke();
    R.forEach((p, i) => { g.beginPath(); g.arc(p[0], p[1], (i === akt ? 15 : 11) / k, 0, 7); g.fillStyle = '#c2255c'; g.fill(); g.lineWidth = 3 / k; g.stroke(); });
    if (akt >= 0 && akt < 4) lupa(k, sz);
  };
  /** Palec zasłania róg, więc powiększony fragment pokazujemy w przeciwległym rogu zdjęcia. */
  const lupa = (k, sz) => {
    const [x, y] = R[akt], r = Math.min(58, sz * 0.2) / k, z = 2.4, cx = x > zdj.width / 2 ? r * 1.15 : zdj.width - r * 1.15, cy = y > zdj.height / 2 ? r * 1.15 : zdj.height - r * 1.15; g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = '#17131e'; g.fill(); g.clip(); g.translate(cx, cy); g.scale(z, z); g.translate(-x, -y); g.drawImage(zdj, 0, 0);
    g.strokeStyle = '#fff'; g.lineWidth = 2 / k / z; g.beginPath(); R.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.stroke(); g.restore(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.strokeStyle = '#fff'; g.lineWidth = 3 / k; g.stroke();
  };
  const pkt = (e) => { const b = c.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * zdj.width, ((e.clientY - b.top) / b.height) * zdj.height]; };
  const ogr = ([x, y]) => [Math.max(0, Math.min(zdj.width, x)), Math.max(0, Math.min(zdj.height, y))];
  c.addEventListener('pointerdown', (e) => { const p = pkt(e), k = zdj.width / c.clientWidth; const o = R.map((r) => Math.hypot(r[0] - p[0], r[1] - p[1])), m = o.indexOf(Math.min(...o)); const wewn = p[0] > Math.min(R[0][0], R[3][0]) && p[0] < Math.max(R[1][0], R[2][0]) && p[1] > Math.min(R[0][1], R[1][1]) && p[1] < Math.max(R[2][1], R[3][1]); akt = o[m] < 34 * k ? m : wewn ? 4 : -1; ostatni = p; if (akt >= 0) { e.preventDefault(); c.setPointerCapture(e.pointerId); rysuj(); } });
  c.addEventListener('pointermove', (e) => { if (akt < 0) return; const p = pkt(e); const dx = p[0] - ostatni[0], dy = p[1] - ostatni[1];
    if (akt === 4) { const n = R.map(([x, y]) => [x + dx, y + dy]); if (n.every(([x, y]) => x >= 0 && y >= 0 && x <= zdj.width && y <= zdj.height)) R = n; }
    else { const n = R.map((r) => [...r]); n[akt] = ogr([R[akt][0] + dx, R[akt][1] + dy]); if (prostokat) { const s = [3, 2, 1, 0][akt], t = [1, 0, 3, 2][akt]; n[s][0] = n[akt][0]; n[t][1] = n[akt][1]; } const m = 24, dobrze = n[1][0] - n[0][0] > m && n[2][0] - n[3][0] > m && n[3][1] - n[0][1] > m && n[2][1] - n[1][1] > m; if (dobrze) R = n; }
    ostatni = p; rysuj(); });
  const koniec = () => { if (akt < 0) return; akt = -1; rysuj(); onzmiana?.(R); }; c.addEventListener('pointerup', koniec); c.addEventListener('pointercancel', koniec);
  c.addEventListener('touchmove', (e) => { if (akt >= 0) e.preventDefault(); }, { passive: false });
  c.style.width = `min(100%, calc(58vh * ${(zdj.width / zdj.height).toFixed(4)}))`; new ResizeObserver(rysuj).observe(c); c.rogi = () => R; c.ustaw = (r) => { R = r.map((p) => [...p]); rysuj(); onzmiana?.(R); }; return c;
}

/** Przyciski „zrób zdjęcie” i „wybierz z galerii”. */
export function wybierakZdjecia(onplik) {
  const pole = (aparat) => { const i = el('input', { type: 'file', accept: 'image/*', capture: aparat ? 'environment' : null, hidden: true, onchange: () => { if (i.files[0]) onplik(i.files[0]); i.value = ''; } }); return i; };
  const a = pole(true), b = pole(false); return el('div.rzad-przyciskow', a, b, el('button.duzy', { type: 'button', onclick: () => a.click() }, 'Zrób zdjęcie'), el('button.duzy.cichy', { type: 'button', onclick: () => b.click() }, 'Wybierz z telefonu'));
}
