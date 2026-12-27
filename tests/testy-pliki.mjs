// Pilnuje, żeby aplikacja działała offline i nie zawierała cudzych zdjęć ani kluczy.
import fs from 'node:fs';
import path from 'node:path';
import { pliki, skrot } from '../narzedzia/lista-plikow.mjs';
export default (t, ROOT) => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), l = pliki(); t('sw.js: pełna lista plików', l.every((p) => sw.includes(`'${p}'`)), 'uruchom: node narzedzia/lista-plikow.mjs'); t('sw.js: aktualna wersja', sw.includes(skrot(l)), 'uruchom: node narzedzia/lista-plikow.mjs');
  for (const p of l) { const c = fs.readFileSync(path.join(ROOT, p)); t(`${p}: bez klucza i cudzych materiałów`, !/sk-ant-[a-z0-9]{4}|averchev|data:image\/(png|jpeg);base64,/i.test(c.toString('utf8'))); if (p.endsWith('.js')) for (const [, d] of c.toString('utf8').matchAll(/from '(\.[^']+)'/g)) t(`${p} → ${d}`, fs.existsSync(path.join(ROOT, path.dirname(p), d))); }
  t('zdjęcia testowe nie trafią do publikacji', ['przykład/', 'zrób/', 'tests/lokalne/'].every((x) => fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8').includes(x)));
};
