// Robotnik w tle (Web Worker): liczy analizę zdjęcia, żeby ekran telefonu się nie zacinał. Rozmawia z nim licz.js.
import { nowaAnaliza } from './analiza-zdjecia.js';

const praca = nowaAnaliza();
self.onmessage = async ({ data: { nr, co, dane } }) => {
  try { self.postMessage({ nr, wynik: await praca[co](dane) }); } catch (e) { self.postMessage({ nr, blad: e?.message ?? String(e) }); }
};
