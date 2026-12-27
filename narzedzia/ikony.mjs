// Tworzy ikony PNG z ikona.svg (potrzebny Chrome). Uruchom tylko po zmianie rysunku.
import fs from 'node:fs'; import path from 'node:path'; import { uruchom, ROOT } from '../tests/przegladarka.mjs';
const p = await uruchom({ port: 8919, debug: 9419 }); await p.idz('ustawienia');
for (const [n, r, m] of [['ikona-192', 192, 0], ['ikona-512', 512, 0], ['ikona-maska-512', 512, 1]]) { const d = await p.js(`const i=new Image();i.src='ikony/ikona.svg';await i.decode();const c=document.createElement('canvas');c.width=c.height=${r};const g=c.getContext('2d');if(${m}){g.fillStyle='#ad2453';g.fillRect(0,0,${r},${r});g.drawImage(i,${r * 0.1},${r * 0.1},${r * 0.8},${r * 0.8})}else g.drawImage(i,0,0,${r},${r});return c.toDataURL('image/png').split(',')[1]`); fs.writeFileSync(path.join(ROOT, 'ikony', `${n}.png`), Buffer.from(d, 'base64')); }
await p.stop(); console.log('Ikony gotowe.');
