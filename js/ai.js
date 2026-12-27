// Opcjonalna pomoc AI (Claude). Działa tylko wtedy, gdy ktoś wpisze własny klucz API w ustawieniach.
// Aplikacja jest zwykłą stroną bez serwera i bez instalowania paczek, dlatego zapytanie idzie bezpośrednio przez fetch.
import { SYMBOLE } from './model/symbole.js';
const DOZWOLONE = ['|', '-', 'o', '/', 's', 'A', 'Z', 'S', 't', '.'];

export function zapytanie(obraz64, { model, w, h, tylkoPrawa }) {
  const opis = DOZWOLONE.map((z) => `"${z}" = ${SYMBOLE[z].ang}`).join(', ');
  return {
    model, max_tokens: 16000, fallbacks: 'default',
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: { type: 'object', additionalProperties: false, required: ['rows', 'comment'], properties: { rows: { type: 'array', items: { type: 'string' }, description: 'Chart rows, top row first' }, comment: { type: 'string', description: 'One or two short sentences in simple Polish: what pattern it is and what is uncertain' } } } } },
    messages: [{ role: 'user', content: [
      { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: obraz64 } },
      { type: 'text', text: `This photo shows hand-knitted fabric, straightened so that knitting rows run horizontally and the cast-on edge is at the bottom. Read it as a knitting chart that is ${w} stitches wide and ${h} chart rows tall${tylkoPrawa ? ' (chart shows right-side rows only; wrong-side rows are worked as the stitches appear)' : ' (every knitted row is charted)'}.\n\nReturn exactly ${h} strings of exactly ${w} characters, top row first, each character one chart cell as seen from the right side: ${opis}. A hole in the fabric is a yarn over. In each row the decreases must balance the yarn overs unless the stitch count really changes; use "." only for cells where no stitch exists. If part of the photo is unclear, continue the pattern in the most plausible knittable way and mention that in the comment.` }] }],
  };
}

/** Sprawdza i dopasowuje odpowiedź do rozmiaru siatki. Zwraca rzędy od dołu albo rzuca błąd. */
export function odczytaj(rows, w, h) {
  if (!Array.isArray(rows) || !rows.length) throw new Error('AI nie zwróciło schematu.');
  const r = rows.slice(0, h).map((t) => Array.from({ length: w }, (_, x) => (DOZWOLONE.includes(t[x]) ? t[x] : '|'))); while (r.length < h) r.push(Array(w).fill('|')); return r.reverse();
}

export async function zapytajAI(canvas, { klucz, model, w, h, tylkoPrawa }) {
  let o; const cialo = zapytanie(canvas.toDataURL('image/jpeg', 0.9).split(',')[1], { model, w, h, tylkoPrawa });
  try { o = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': klucz, 'anthropic-version': '2023-06-01', 'anthropic-beta': 'server-side-fallback-2026-07-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify(cialo) }); } catch { throw new Error('Brak połączenia z internetem albo z usługą AI.'); }
  if (!o.ok) { const b = await o.json().catch(() => null); throw new Error({ 401: 'Klucz API jest nieprawidłowy. Sprawdź go w ustawieniach.', 403: 'Ten klucz nie ma dostępu do wybranego modelu.', 404: 'Nie ma takiego modelu. Sprawdź nazwę w ustawieniach.', 429: 'Za dużo zapytań naraz. Spróbuj za chwilę.', 529: 'Usługa AI jest teraz przeciążona. Spróbuj za chwilę.' }[o.status] ?? `Usługa AI zwróciła błąd ${o.status}${b?.error?.message ? `: ${b.error.message}` : '.'}`); }
  const d = await o.json();
  if (d.stop_reason === 'refusal') throw new Error('AI odmówiło analizy tego zdjęcia.');
  if (d.stop_reason !== 'end_turn') throw new Error('AI nie dokończyło odpowiedzi. Spróbuj jeszcze raz.');
  let j; try { j = JSON.parse(d.content.filter((b) => b.type === 'text').map((b) => b.text).join('')); } catch { throw new Error('Nie udało się odczytać odpowiedzi AI. Spróbuj jeszcze raz.'); }
  return { komorki: odczytaj(j.rows, w, h), komentarz: String(j.comment ?? '') };
}
