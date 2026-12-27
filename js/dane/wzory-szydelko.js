// Wzory na szydełko. baza(n) = długość łańcuszka przy n powtórzeniach, rzedy(n) = zapis skrócony (opis w model/szydelko.js).
import { czytajZapis, nowySzydelko, zFiletu } from '../model/szydelko.js';
const pow = (l, ile) => Array.from({ length: ile }, (_, i) => l[i % l.length]);
export const WZORY_SZ = [
  { id: 'sz-polslupki', nazwa: 'Gładkie półsłupki', trud: 1, n: 12, min: 3, max: 200, a: 1, b: 0, opis: 'Gęsta, sztywna robótka. Najlepszy pierwszy wzór.', na: 'podkładki, koszyki, torby', wz: ['z1 (ps)n'], rz: 6 },
  { id: 'sz-slupki', nazwa: 'Gładkie słupki', trud: 1, n: 13, min: 3, max: 200, a: 1, b: 0, opis: 'Rośnie dużo szybciej niż półsłupki i jest bardziej miękka.', na: 'szaliki, koce', wz: ['Z3 (sl)n-1'], rz: 5 },
  { id: 'sz-cytrynka', nazwa: 'Drobna skórka', trud: 1, n: 7, min: 2, max: 100, a: 2, b: 0, opis: 'Półsłupek i słupek na zmianę. Robótka jest nierówna w dotyku, jak skórka cytryny.', na: 'ściereczki, czapki', wz: ['z1 (ps sl)n'], rz: 6 },
  { id: 'sz-mech', nazwa: 'Mech', trud: 1, n: 7, min: 2, max: 100, a: 2, b: 1, opis: 'Półsłupki przedzielone jednym oczkiem łańcuszka. Od drugiego rzędu wbijasz się w te małe dziurki.', na: 'szaliki, koce', wz: ['z1 ps (o1 p1 ps)n', 'z1 ps (ps@ o1)n-1 ps@ ps', 'z1 ps o1 (p1 ps@ o1)n-1 p1 ps'], od: 1, rz: 7 },
  { id: 'sz-siatka', nazwa: 'Prosta siatka', trud: 1, n: 7, min: 2, max: 100, a: 2, b: 1, opis: 'Równe okienka ze słupków i pojedynczych oczek łańcuszka.', na: 'siatki na zakupy, lekkie chusty', wz: ['Z3 (o1 p1 sl)n'], rz: 5 },
  { id: 'sz-v', nazwa: 'Ptaszki', trud: 2, n: 5, min: 1, max: 80, a: 3, b: 2, opis: 'Dwa słupki z jednym oczkiem łańcuszka między nimi tworzą literę V.', na: 'chusty, kocyki', wz: ['Z3 (p1 sl o1 slt p1)n sl', 'Z3 (sl@ o1 slt)n p1 sl'], od: 1, rz: 5 },
  { id: 'sz-muszelki', nazwa: 'Muszelki', trud: 2, n: 3, min: 1, max: 40, a: 6, b: 1, opis: 'Pięć słupków w jednym oczku rozkłada się jak muszla. Muszle w kolejnych rzędach się mijają.', na: 'chusty, kocyki, wykończenia', wz: ['z1 ps (p2 5sl= p2 ps)n', 'Z3 2slt (p2 ps p2 5sl=)n-1 p2 ps p2 3sl='], rz: 6 },
  { id: 'sz-wachlarze', nazwa: 'Duże wachlarze', trud: 2, n: 3, min: 1, max: 30, a: 8, b: 1, opis: 'Jak muszelki, ale z siedmiu słupków. Brzeg wychodzi mocno falisty.', na: 'chusty, narzuty', wz: ['z1 ps (p3 7sl= p3 ps)n', 'Z3 3slt (p3 ps p3 7sl=)n-1 p3 ps p3 4sl='], rz: 4 },
  { id: 'sz-luki', nazwa: 'Siatka z łuków', trud: 2, n: 5, min: 2, max: 60, a: 4, b: 1, opis: 'Łuki z pięciu oczek łańcuszka przypięte półsłupkami. Bardzo lekka i rozciągliwa.', na: 'chusty, siatki, letnie bluzki', wz: ['z1 ps (o5 p3 ps)n', 'Z3 o2 ps@ (o5 ps@)n-1 o2 sl', 'z1 ps o5 p3 ps@ (o5 ps@)n-2 o5 p3 ps'], od: 1, rz: 7 },
  { id: 'sz-zygzak', nazwa: 'Zygzak', trud: 2, n: 2, min: 1, max: 30, a: 10, b: 1, opis: 'Dodawanie i zamykanie słupków w stałych miejscach wygina rzędy w fale. Świetnie wygląda w paski.', na: 'koce, szaliki', wz: ['Z3 slt (3sl 3slr 3sl 3sl=)n-1 3sl 3slr 3sl 2sl='], rz: 5 },
  { id: 'sz-peczki', nazwa: 'Pęczki', trud: 2, n: 7, min: 2, max: 80, a: 2, b: 1, opis: 'Trzy słupki zamknięte razem w jednym oczku tworzą wypukły guzek.', na: 'czapki, poduszki, koce', wz: ['z1 ps (ps ps)n', 'Z3 (3slr= o1 p1)n-1 3slr= sl'], rz: 6 },
  { id: 'sz-brzeg', nazwa: 'Koronkowy brzeg z pikotem', trud: 3, n: 3, min: 1, max: 60, a: 6, b: 1, opis: 'Rząd półsłupków, a na nim wachlarzyki z małym czubkiem. Zrób je na końcu robótki.', na: 'wykończenie chusty, serwetki, kocyka', wz: ['z1 (ps)n (ps ps ps ps ps)n ps', 'z1 ps (p2 3sl= pi 3slt p2 ps)n'], rz: 2, stale: true },
  { id: 'sz-serce', nazwa: 'Serce z kratek', trud: 2, n: 1, min: 1, max: 1, opis: 'Technika filet: pełne kratki ze słupków rysują obrazek na siatce pustych okienek.', na: 'zazdrostki, serwetki, obrazki', filet: ['00000000000', '00110001100', '01111011110', '01111111110', '01111111110', '00111111100', '00011111000', '00001110000', '00000100000', '00000000000'] },
];
export const wzorSz = (id) => WZORY_SZ.find((w) => w.id === id);
export const bazaSz = (w, n) => (w.filet ? 3 * w.filet[0].length + 1 : w.a * n + w.b);
export function zrobSz(w, n = w.n, ile = w.rz) {
  if (w.filet) return nowySzydelko({ nazwa: w.nazwa, ...zFiletu([...w.filet].reverse().map((r) => [...r].map(Number))) });
  const od = w.od ?? 0, wz = [...w.wz.slice(0, od), ...pow(w.wz.slice(od), Math.max(0, ile - od))]; return nowySzydelko({ nazwa: w.nazwa, baza: bazaSz(w, n), rzedy: wz.map((t) => czytajZapis(t, n)), wzor: w.id, n });
}
