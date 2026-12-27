import { poprawneSzydelko } from './model/szydelko.js';
// Zapis na telefonie: projekty w IndexedDB, ustawienia w localStorage.
let baza;
const otworz = () => baza ??= new Promise((ok, zle) => { const r = indexedDB.open('druty', 1); r.onupgradeneeded = () => r.result.createObjectStore('projekty', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => { baza = null; zle(r.error); }; });
const akcja = async (tryb, f) => { const b = await otworz(); return new Promise((ok, zle) => { const t = b.transaction('projekty', tryb), r = f(t.objectStore('projekty')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => zle(t.error); }); };

export async function zapiszProjekt(s) { s.zmieniono = Date.now(); s.utworzono ??= s.zmieniono; await akcja('readwrite', (m) => m.put(structuredClone(s))); localStorage.setItem('druty.ostatni', s.id); return s; }
export const wczytajProjekt = (id) => akcja('readonly', (m) => m.get(id));
export const usunProjekt = (id) => akcja('readwrite', (m) => m.delete(id));
export async function listaProjektow() { return (await akcja('readonly', (m) => m.getAll())).sort((a, b) => b.zmieniono - a.zmieniono); }

const DOMYSLNE = { motyw: 'auto', praweJakoKreska: true, kluczAI: '', modelAI: 'claude-opus-5-6', lekcje: [], techniki: [] };
export function ustawienia() { try { return { ...DOMYSLNE, ...JSON.parse(localStorage.getItem('druty.ustawienia') || '{}') }; } catch { return { ...DOMYSLNE }; } }
export function zmienUstawienia(z) { const u = { ...ustawienia(), ...z }; localStorage.setItem('druty.ustawienia', JSON.stringify(u)); return u; }

/** Sprawdza plik kopii zapasowej, zanim cokolwiek trafi do bazy. */
export function poprawnyProjekt(p) {
  if (p?.typ === 'szydelko') return poprawneSzydelko(p);
  return !!p && typeof p === 'object' && ['oczka', 'kolor'].includes(p.typ) && typeof p.nazwa === 'string' && Array.isArray(p.komorki) && p.komorki.length > 0 && p.komorki.length <= 1000 && Array.isArray(p.komorki[0]) && p.komorki.every((r) => Array.isArray(r) && r.length === p.komorki[0].length && r.length <= 1000 && r.every((c) => (p.typ === 'kolor' ? Number.isInteger(c) && c >= 0 && c < (p.paleta?.length ?? 0) : typeof c === 'string' && c.length === 1)))
    && (p.typ !== 'kolor' || p.paleta.every((k) => /^#[0-9a-f]{6}$/i.test(k.hex)));
}
