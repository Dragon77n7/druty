// Własne rysunki do kursu: funkcje zwracają gotowy kod SVG. Kolory biorą się ze stylów aplikacji (klasy w css).
const W = 320, H = 200;
export const svg = (t, opis, h = H) => `<svg class="rysunek" viewBox="0 0 ${W} ${h}" role="img" aria-label="${opis}">${t}</svg>`;
/** Nitka: ciemny obrys + jaśniejszy środek. kl: '' zwykła, 'n2' wyróżniona (nowa), 'n3' trzecia. */
export const nit = (d, kl = '', gr = 9, anim = false) => `<path class="nit-o ${kl}" d="${d}" stroke-width="${gr + 3}"/><path class="nit ${kl}${anim ? ' plynie' : ''}" d="${d}" stroke-width="${gr}"${anim ? ' pathLength="100"' : ''}/>`;
/** Drut od (x1,y1) do ostrego końca w (x2,y2). */
export function drut(x1, y1, x2, y2, kl = '') { const L = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / L, v = (y2 - y1) / L, r = 5.5, p = (t, s) => `${(x1 + u * t - v * s).toFixed(1)} ${(y1 + v * t + u * s).toFixed(1)}`; return `<path class="drut ${kl}" d="M${p(0, -r)}L${p(L - 22, -r)}L${p(L, 0)}L${p(L - 22, r)}L${p(0, r)}Z"/>`; }
export const strz = (d, kl = '') => `<path class="strz ${kl}" d="${d}" marker-end="url(#grot)"/>`;
export const GROT = '<defs><marker id="grot" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path class="grot" d="M0 0L10 5L0 10Z"/></marker></defs>';
export const txt = (x, y, t, a = 'middle', kl = '') => `<text class="${kl}" x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;

const Y = 74; // wysokość, na której leżą druty
export const petlaTyl = (x, kl, y = Y) => nit(`M${x - 8} ${y + 52}C${x - 15} ${y + 24} ${x - 14} ${y - 14} ${x} ${y - 15}`, kl);
export const petlaPrzod = (x, kl, y = Y) => nit(`M${x} ${y - 15}C${x + 14} ${y - 14} ${x + 15} ${y + 24} ${x + 8} ${y + 52}`, kl);
/** Kolumna dzianiny pod oczkiem: litery V. */
export const kolumna = (x, ile = 3, kl = '', y = Y + 50) => Array.from({ length: ile }, (_, i) => { const a = y + (ile - 1 - i) * 22; return nit(`M${x - 9} ${a}Q${x - 8} ${a + 14} ${x} ${a + 24}`, kl, 8) + nit(`M${x + 9} ${a}Q${x + 8} ${a + 14} ${x} ${a + 24}`, kl, 8); }).join('');
const LX = [150, 122, 94, 66, 38], PX = [206, 234, 262, 290];

/**
 * Scena z dwoma drutami. lewe/prawe – ile oczek na drucie; razem – ile oczek nabiera prawy drut;
 * faza: 'spokoj' | 'wbij' | 'owin' | 'przeciagnij' | 'zsun'; rodzaj: 'prawe' | 'lewe' | 'przekr'.
 */
function scena({ lewe = 4, prawe = 1, razem = 1, faza = 'spokoj', rodzaj = 'prawe', opis, nowe = 0, extra = '' }) {
  const L = LX.slice(0, lewe), P = PX.slice(0, prawe), z = L.slice(0, razem), aktywne = faza !== 'spokoj' && faza !== 'zsun', xk = z.at(-1) ?? 150, lew = rodzaj === 'lewe';
  let t = GROT; for (const x of [...L, ...P]) t += kolumna(x);
  const skosny = aktywne ? drut(300, lew ? 176 : 190, xk - (lew ? 26 : 20), lew ? 42 : 34, 'd2') : '', plaski = aktywne ? '' : drut(332, Y, 180, Y, 'd2');
  const kl = (x) => (aktywne && z.includes(x) ? 'n3' : ''), klP = (i) => (faza === 'zsun' && i < Math.max(1, nowe) ? 'n2' : '');
  // nitka robocza: przy prawych za robótką, przy lewych przed nią
  const zrodlo = P.length ? P[0] - 8 : 186; const zPrzodu = lew;
  const robocza = faza === 'owin' ? nit(lew ? `M${zrodlo} 126C190 110 188 60 ${xk + 14} 52C${xk - 14} 40 ${xk - 22} 76 ${xk + 8} 84C230 104 250 150 262 198` : `M${zrodlo} 126C200 60 180 26 ${xk + 4} 38C${xk - 20} 52 ${xk + 2} 78 ${xk + 28} 66C220 40 250 20 268 -4`, 'n2', 8, true) : faza === 'przeciagnij' ? nit(`M${zrodlo} 126C196 110 ${xk + 40} 104 ${xk + 14} 96C${xk - 16} 84 ${xk - 6} 54 ${xk + 14} 60C${xk + 34} 66 ${xk + 32} 88 ${xk + 30} 100C220 110 ${lew ? '250 150 262 198' : '250 40 268 -4'}`, 'n2', 8) : nit(zPrzodu ? `M${zrodlo} 126C200 140 236 160 262 198` : `M${zrodlo} 126C190 80 230 30 262 -4`, 'n2', 8);
  if (!zPrzodu && faza !== 'przeciagnij' && faza !== 'owin') t += robocza;
  L.forEach((x) => { t += petlaTyl(x, kl(x)); }); P.forEach((x, i) => { t += petlaTyl(x, klP(i)); });
  if (skosny && !lew) t += skosny; if (faza === 'owin' && !lew) t += robocza;
  t += drut(-14, Y, aktywne ? 178 : 172, Y); if (skosny && lew) t += skosny; t += plaski;
  L.forEach((x) => { t += petlaPrzod(x, kl(x)); }); P.forEach((x, i) => { t += petlaPrzod(x, klP(i)); });
  if ((faza === 'owin' && lew) || faza === 'przeciagnij' || (zPrzodu && !aktywne) || (zPrzodu && faza === 'wbij')) t += robocza;
  return svg(t + extra, opis);
}

export const owalPalec = (x, y, w, h, o = 0) => `<g transform="rotate(${o} ${x} ${y})"><rect class="palec" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${w / 2}"/><path class="paznokiec" d="M${x - w * 0.28} ${y - h / 2 + w * 0.5}a${w * 0.28} ${w * 0.32} 0 0 1 ${w * 0.56} 0v${w * 0.3}h-${w * 0.56}z"/></g>`;

export const RYS = {
  prawe: [
    () => scena({ faza: 'spokoj', opis: 'Oczka na lewym drucie, nitka z tyłu', extra: txt(290, 34, 'nitka') + txt(290, 48, 'z tyłu') }),
    () => scena({ faza: 'wbij', opis: 'Prawy drut wchodzi w pierwsze oczko od przodu do tyłu', extra: strz('M250 188L205 146', 's2') }),
    () => scena({ faza: 'owin', opis: 'Nitka owija się wokół prawego drutu' }),
    () => scena({ faza: 'przeciagnij', opis: 'Prawy drut wyciąga nową pętelkę przez stare oczko', extra: strz('M96 26C120 14 150 18 166 34', 's2') }),
    () => scena({ lewe: 3, prawe: 2, faza: 'zsun', opis: 'Nowe oczko jest na prawym drucie, stare zsunęło się z lewego' })],
  lewe: [
    () => scena({ faza: 'spokoj', rodzaj: 'lewe', opis: 'Oczka na lewym drucie, nitka z przodu', extra: txt(292, 172, 'nitka') + txt(292, 187, 'z przodu') }),
    () => scena({ faza: 'wbij', rodzaj: 'lewe', opis: 'Prawy drut wchodzi w oczko od prawej do lewej, przed lewym drutem', extra: strz('M262 118L216 94', 's2') }),
    () => scena({ faza: 'owin', rodzaj: 'lewe', opis: 'Nitka owija się wokół prawego drutu od góry' }),
    () => scena({ faza: 'przeciagnij', rodzaj: 'lewe', opis: 'Prawy drut wypycha nową pętelkę do tyłu przez stare oczko' }),
    () => scena({ lewe: 3, prawe: 2, faza: 'zsun', rodzaj: 'lewe', opis: 'Nowe oczko jest na prawym drucie' })],
  narzut: [
    () => svg(`${GROT}${[206, 234].map((x) => kolumna(x)).join('')}${LX.slice(0, 4).map((x) => kolumna(x)).join('')}${LX.slice(0, 4).map((x) => petlaTyl(x, '')).join('')}${[206, 234].map((x) => petlaTyl(x, '')).join('')}${drut(-14, Y, 162, Y)}${drut(332, Y, 178, Y, 'd2')}${LX.slice(0, 4).map((x) => petlaPrzod(x, '')).join('')}${[206, 234].map((x) => petlaPrzod(x, '')).join('')}${nit('M198 126C186 140 172 120 176 96C178 70 184 52 192 54C200 58 196 90 190 112C186 130 210 150 240 188', 'n2', 8, true)}`, 'Nitka przechodzi do przodu i kładzie się na prawym drucie'),
    () => svg(`${GROT}${[178, 234, 262].map((x) => kolumna(x)).join('')}${LX.slice(1, 4).map((x) => kolumna(x)).join('')}${LX.slice(1, 4).map((x) => petlaTyl(x, '')).join('')}${[178, 234, 262].map((x) => petlaTyl(x, '')).join('')}${drut(-14, Y, 134, Y)}${drut(332, Y, 150, Y, 'd2')}${LX.slice(1, 4).map((x) => petlaPrzod(x, '')).join('')}${[178, 234, 262].map((x) => petlaPrzod(x, '')).join('')}${nit('M186 128C196 118 192 58 206 56C222 58 214 118 226 128', 'n2', 8)}<ellipse class="dziurka" cx="206" cy="150" rx="13" ry="18"/>${strz('M206 24L206 44', 's2')}${txt(206, 18, 'narzut')}`, 'Po następnym oczku na drucie leży dodatkowa pętelka, a pod nią powstaje dziurka')],
  razem: [
    () => scena({ razem: 2, faza: 'wbij', opis: 'Prawy drut wchodzi w dwa oczka naraz', extra: strz('M250 188L205 146', 's2') }),
    () => scena({ razem: 2, faza: 'owin', opis: 'Nitka owija prawy drut, który przechodzi przez dwa oczka' }),
    () => scena({ lewe: 2, prawe: 2, faza: 'zsun', opis: 'Z dwóch oczek zostało jedno' })],
  przeciagniecie: [
    () => scena({ lewe: 4, prawe: 1, faza: 'wbij', opis: 'Pierwsze oczko zdejmujemy na prawy drut bez przerabiania', extra: txt(62, 32, 'tylko przełóż') }),
    () => scena({ lewe: 2, prawe: 3, nowe: 1, faza: 'zsun', opis: 'Następne oczko przerobione na prawo', extra: txt(150, 34, 'przerobione') + txt(292, 40, 'zdjęte') + strz('M272 40L244 54') + strz('M182 38L198 54') }),
    () => svg(`${GROT}${[...LX.slice(0, 2), 206, 234, 262].map((x) => kolumna(x)).join('')}${LX.slice(0, 2).map((x) => petlaTyl(x, '')).join('')}${petlaTyl(206, 'n2')}${petlaTyl(262, '')}${drut(332, Y, 180, Y, 'd2')}${drut(-14, Y + 24, 246, Y + 4)}${LX.slice(0, 2).map((x) => petlaPrzod(x, '')).join('')}${petlaPrzod(206, 'n2')}${petlaPrzod(262, '')}${nit('M226 126C214 100 214 66 232 64C250 66 250 100 242 126', 'n3')}${strz('M236 48C222 22 190 22 178 52', 's2')}`, 'Lewy drut podnosi zdjęte oczko i przekłada je nad przerobionym')],
  dodane: [
    () => svg(`${GROT}${[122, 94, 66].map((x) => kolumna(x)).join('')}${[206, 234, 262].map((x) => kolumna(x)).join('')}${nit('M131 124C150 132 178 132 197 124', 'n2', 8)}${[122, 94, 66].map((x) => petlaTyl(x, '')).join('')}${[206, 234, 262].map((x) => petlaTyl(x, '')).join('')}${drut(-14, Y, 150, Y)}${drut(332, Y, 180, Y, 'd2')}${[122, 94, 66].map((x) => petlaPrzod(x, '')).join('')}${[206, 234, 262].map((x) => petlaPrzod(x, '')).join('')}${strz('M164 186L164 144', 's2')}${txt(164, 198, 'ta nitka')}`, 'Pozioma nitka między dwoma oczkami'),
    () => svg(`${GROT}${[122, 94, 66].map((x) => kolumna(x)).join('')}${[206, 234, 262].map((x) => kolumna(x)).join('')}${petlaTyl(152, 'n2')}${[122, 94, 66].map((x) => petlaTyl(x, '')).join('')}${[206, 234, 262].map((x) => petlaTyl(x, '')).join('')}${drut(-14, Y, 176, Y)}${drut(332, Y, 184, Y, 'd2')}${petlaPrzod(152, 'n2')}${[122, 94, 66].map((x) => petlaPrzod(x, '')).join('')}${[206, 234, 262].map((x) => petlaPrzod(x, '')).join('')}${txt(152, 40, 'nowe oczko')}`, 'Podniesiona nitka leży na lewym drucie jak zwykłe oczko')],
  warkocz: [
    () => svg(`${GROT}${[38, 66, 150, 178].map((x) => kolumna(x, 3)).join('')}${[94, 122].map((x) => kolumna(x, 3, 'n2')).join('')}${[234, 262].map((x) => kolumna(x)).join('')}${[38, 66].map((x) => petlaTyl(x, '')).join('')}${[234, 262].map((x) => petlaTyl(x, '')).join('')}${drut(-14, Y, 86, Y)}${drut(332, Y, 210, Y, 'd2')}${[38, 66].map((x) => petlaPrzod(x, '')).join('')}${[234, 262].map((x) => petlaPrzod(x, '')).join('')}${[94, 122].map((x) => petlaTyl(x, 'n2', Y + 12)).join('')}${drut(78, Y + 20, 146, Y + 4, 'd3')}${[94, 122].map((x) => petlaPrzod(x, 'n2', Y + 12)).join('')}${txt(112, 40, 'drut pomocniczy')}${txt(112, 54, 'z przodu')}`, 'Dwa oczka czekają na krótkim drucie pomocniczym przed robótką'),
    () => svg(`${nit('M96 186C96 130 176 90 176 20', '', 15)}${nit('M122 186C122 130 202 90 202 20', '', 15)}${nit('M176 186C176 130 96 90 96 20', 'n2', 15)}${nit('M202 186C202 130 122 90 122 20', 'n2', 15)}${txt(262, 110, 'przód idzie')}${txt(262, 126, 'w lewo')}`, 'Dwa pasma oczek krzyżują się, przednie idzie w lewo')],
  nabieranie: [
    () => svg(`${nit('M20 120C80 120 150 160 176 120C196 84 130 60 118 100C108 134 160 146 190 118C220 90 190 60 176 76C160 96 210 120 306 116', '', 8)}${txt(40, 146, 'krótki koniec')}${txt(270, 146, 'do kłębka')}`, 'Pętelka z nitki, przez którą przeciągnięto drugą pętelkę'),
    () => svg(`${GROT}${owalPalec(70, 130, 44, 150, -14)}${owalPalec(246, 110, 38, 180, 14)}${nit('M160 62C120 70 92 76 66 82C40 92 60 116 92 106C120 130 140 170 150 198', 'n3', 7)}${nit('M160 62C200 60 230 48 258 40C284 40 280 66 256 66C220 100 186 150 172 198', 'n2', 7)}${drut(160, 6, 160, 116, 'd2')}${nit('M150 62C150 50 172 50 172 62C172 74 150 74 150 62', '', 7)}${txt(40, 30, 'kciuk')}${txt(214, 14, 'palec')}${txt(214, 28, 'wskazujący')}`, 'Nitka rozpięta na kciuku i palcu wskazującym, drut pośrodku'),
    () => svg(`${GROT}${owalPalec(60, 130, 44, 150, -14)}${owalPalec(256, 110, 38, 180, 14)}${nit('M176 82C140 90 100 60 58 80C34 96 60 118 96 104C120 130 140 170 150 198', 'n3', 7)}${nit('M176 82C210 60 240 48 268 40C292 42 288 66 264 68C224 100 190 150 172 198', 'n2', 7)}${drut(200, 6, 96, 120, 'd2')}${strz('M52 150C72 156 92 136 104 116', 's2')}${strz('M108 40C150 14 196 26 214 52', 's2')}${txt(52, 180, '1. pod nitkę')}${txt(84, 20, '2. nad nitkę palca')}`, 'Drut wchodzi pod nitkę na kciuku, a potem łapie nitkę z palca wskazującego'),
    () => svg(`${GROT}${[70, 100, 130, 160, 190].map((x) => petlaTyl(x, x === 70 ? 'n2' : '')).join('')}${drut(332, Y, 20, Y, 'd2')}${[70, 100, 130, 160, 190].map((x) => petlaPrzod(x, x === 70 ? 'n2' : '')).join('')}${nit('M58 128C74 140 88 116 100 128C116 140 118 116 130 128C146 140 148 116 160 128C176 140 178 116 198 128', '', 8)}${txt(70, 40, 'nowe')}${txt(150, 172, 'równe odstępy, luźne pętelki')}`, 'Rząd nabranych oczek na drucie')],
  zamykanie: [
    () => scena({ lewe: 3, prawe: 2, faza: 'spokoj', opis: 'Dwa przerobione oczka na prawym drucie' }),
    () => svg(`${GROT}${[...LX.slice(0, 3), 206, 234].map((x) => kolumna(x)).join('')}${LX.slice(0, 3).map((x) => petlaTyl(x, '')).join('')}${petlaTyl(206, 'n2')}${drut(332, Y, 180, Y, 'd2')}${drut(-14, Y + 22, 248, Y + 4)}${LX.slice(0, 3).map((x) => petlaPrzod(x, '')).join('')}${petlaPrzod(206, 'n2')}${nit('M226 126C214 100 214 66 232 64C250 66 250 100 242 126', 'n3')}${strz('M236 48C222 22 190 22 178 52', 's2')}`, 'Pierwsze oczko przechodzi nad drugim'),
    () => svg(`${GROT}${[...LX.slice(0, 3), 206, 234, 262, 290].map((x) => kolumna(x)).join('')}${LX.slice(0, 3).map((x) => petlaTyl(x, '')).join('')}${petlaTyl(206, 'n2')}${drut(-14, Y, 172, Y)}${drut(332, Y - 6, 180, Y, 'd2')}${LX.slice(0, 3).map((x) => petlaPrzod(x, '')).join('')}${petlaPrzod(206, 'n2')}${[234, 262, 290].map((x) => nit(`M${x - 16} 124C${x - 6} 110 ${x + 6} 112 ${x + 14} 124`, 'n3', 9)).join('')}${txt(262, 100, 'zamknięte')}`, 'Zamknięte oczka tworzą łańcuszek wzdłuż brzegu')],
  proba: [() => { let t = ''; for (let y = 0; y < 7; y++) for (let x = 0; x < 10; x++) { const a = 80 + x * 17, b = 34 + y * 18; t += nit(`M${a - 6} ${b}Q${a - 5} ${b + 10} ${a} ${b + 17}`, '', 5) + nit(`M${a + 6} ${b}Q${a + 5} ${b + 10} ${a} ${b + 17}`, '', 5); } return svg(`${t}<rect class="miarka" x="98" y="48" width="119" height="90"/>${txt(158, 24, '10 cm: policz oczka')}<g transform="rotate(-90 60 94)">${txt(60, 94, '10 cm: policz rzędy')}</g>${txt(160, 188, 'liczymy pełne literki V')}`, 'Próbka dzianiny z zaznaczonym kwadratem 10 na 10 centymetrów'); }],
  sprzet: [() => svg(`${drut(20, 40, 210, 20)}<circle class="galka" cx="18" cy="40" r="10"/>${drut(20, 66, 210, 46)}<circle class="galka" cx="18" cy="66" r="10"/>${txt(110, 88, 'druty proste')}${drut(60, 124, 20, 176, 'd2')}${drut(196, 124, 236, 176, 'd2')}<path class="zylka" d="M60 124C70 92 186 92 196 124"/>${txt(128, 150, 'druty z żyłką')}${nit('M262 36a26 26 0 1 0 .1 0M244 44c14 8 30 24 36 40M238 60c10 2 24 14 30 26M262 36c12 6 22 18 24 30', 'n2', 5)}${txt(264, 108, 'kłębek')}${drut(262, 176, 306, 132, 'd3')}${txt(314, 194, 'drut pomocniczy', 'end')}`, 'Druty proste, druty z żyłką, kłębek włóczki i drut pomocniczy')],
  spuszczone: [
    () => { let t = ''; for (const x of [60, 90, 120, 200, 230, 260]) t += kolumna(x, 5, '', 56); for (let i = 0; i < 3; i++) t += nit(`M129 ${72 + i * 24}C145 ${78 + i * 24} 175 ${78 + i * 24} 191 ${72 + i * 24}`, 'n3', 5); return svg(`${t}${nit('M150 170C142 150 150 134 160 134C170 134 178 150 170 170', 'n2', 8)}${txt(160, 194, 'spuszczone oczko')}${txt(160, 44, 'szczebelki')}`, 'Spuszczone oczko, nad nim poziome nitki jak szczebelki drabiny'); },
    () => { let t = ''; for (const x of [60, 90, 120, 200, 230, 260]) t += kolumna(x, 5, '', 56); t += nit('M129 72C145 78 175 78 191 72', 'n3', 5) + nit('M129 96C145 102 175 102 191 96', 'n3', 5); return svg(`${GROT}${t}<path class="drut d2" d="M156 200L156 104C156 92 172 92 170 104L166 102C166 98 162 98 162 104L162 200Z"/>${nit('M150 170C142 150 150 134 160 134C170 134 178 150 170 170', 'n2', 8)}${strz('M186 172C198 150 194 120 176 108', 's2')}`, 'Szydełko przeciąga kolejny szczebelek przez spuszczone oczko'); }],
  blokowanie: [() => { let t = '<rect class="mata" x="24" y="20" width="272" height="150" rx="8"/><path class="chusta" d="M60 46Q90 36 120 46T180 46T240 46T260 46L252 144Q220 154 190 144T130 144T68 144Z"/>'; for (const [x, y] of [[60, 46], [110, 42], [160, 46], [210, 43], [260, 46], [257, 95], [252, 144], [200, 147], [150, 147], [100, 147], [68, 144], [63, 95]]) t += `<circle class="szpilka" cx="${x}" cy="${y}" r="5"/>`; for (let y = 64; y < 136; y += 16) for (let x = 84; x < 244; x += 20) t += `<circle class="dziurka" cx="${x + ((y / 16) % 2) * 10}" cy="${y}" r="3.5"/>`; return svg(`${t}${txt(160, 190, 'mokra dzianina naciągnięta szpilkami')}`, 'Ażur rozpięty szpilkami na macie do wyschnięcia'); }],
  nitki: [() => { let t = ''; const k = '0011100110'; for (let y = 0; y < 3; y++) { for (let x = 0; x < 10; x++) { const a = 62 + x * 22, b = 40 + y * 40; t += nit(`M${a - 9} ${b + 14}Q${a} ${b - 8} ${a + 9} ${b + 14}`, k[x] === '1' ? 'n2' : '', 7); } t += nit(`M${62 + 44 - 12} ${54 + y * 40}C${62 + 55} ${72 + y * 40} ${62 + 100} ${72 + y * 40} ${62 + 112} ${54 + y * 40}`, '', 4) + nit(`M${62 + 100} ${50 + y * 40}C${62 + 112} ${64 + y * 40} ${62 + 124} ${64 + y * 40} ${62 + 134} ${50 + y * 40}`, 'n2', 4); } return svg(`${t}${txt(160, 184, 'lewa strona żakardu: luźne nitki z tyłu')}`, 'Tył żakardu z luźno prowadzonymi nitkami'); }],
};
