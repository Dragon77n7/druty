// Biblioteka wzorów. Wszystkie schematy są rozrysowane od zera w formacie tej aplikacji
// (motywy są tradycyjne, wspólne dla dziewiarstwa z całego świata).
// Napisy czyta się tak, jak wygląda schemat: pierwszy = górny rząd, ostatni = rząd 1.
import { zNapisow } from '../model/schemat.js';
import { NOWE } from './wzory-nowe.js';

export const KATEGORIE = { tekstury: 'Proste faktury', sciagacze: 'Ściągacze', wypukle: 'Wypukłe i zdejmowane', azur: 'Ażur', warkocze: 'Warkocze', kolor: 'Wzory kolorowe', mozaika: 'Mozaika' };
export const TRUDNOSC = { 1: 'łatwy', 2: 'średni', 3: 'trudny' };

/** Rząd o szerokości w: same prawe, a w podanych kolumnach inne symbole. Dwa zmniejszenia w tym samym miejscu dają potrójne. */
function rz(w, wpisy) {
  const r = Array(w).fill('|');
  for (const [x, z] of wpisy) if (x >= 0 && x < w) r[x] = (z === 's' && r[x] === '/') || (z === '/' && r[x] === 's') ? 'A' : z;
  return r.join('');
}
/** Dziurki rozchodzące się od środków c na odległość j; zmniejszenia po zewnętrznej stronie. */
const rozchodz = (w, srodki, j) => rz(w, srodki.flatMap((c) => [[c - j, 'o'], [c - j - 1, 's'], [c + j, 'o'], [c + j + 1, '/']]));
/** Dziurki schodzące się do środków; zmniejszenia po wewnętrznej stronie. */
const schodz = (w, srodki, j) => rz(w, srodki.flatMap((c) => [[c - j, 'o'], [c - j + 1, '/'], [c + j, 'o'], [c + j - 1, 's']]));
const odDolu = (...r) => r.reverse();
const razy = (n, r) => Array(n).fill(r);
/** Symetryczny motyw z jednej ćwiartki (ostatni wiersz i ostatnia kolumna to osie symetrii). */
function zCwiartki(q) { const g = q.map((r) => r + [...r.slice(0, -1)].reverse().join('')); return [...g, ...g.slice(0, -1).reverse()]; }

const W = [
  // ───── Proste faktury ─────
  { id: 'ponczoszniczy', nazwa: 'Ścieg pończoszniczy', kat: 'tekstury', trud: 1, opis: 'Najpopularniejsza dzianina świata: gładki przód z rzędami literek V. Brzegi lubią się zwijać, to normalne.', na: 'swetry, czapki, tło dla innych wzorów', wiersze: razy(4, '||||||||') },
  { id: 'francuski', nazwa: 'Ścieg francuski', kat: 'tekstury', trud: 1, opis: 'Przerabiasz ciągle na prawo, z obu stron. Najlepszy pierwszy wzór: nie zwija się i wygląda tak samo z przodu i z tyłu.', na: 'pierwszy szalik, kocyki, brzegi', wiersze: ['--------', '||||||||', '--------', '||||||||'] },
  { id: 'sciagacz1', nazwa: 'Ściągacz 1 × 1', kat: 'sciagacze', trud: 1, opis: 'Na zmianę jedno prawe i jedno lewe. Rozciąga się i sprężyście wraca.', na: 'mankiety, brzegi czapek, dekolty', wiersze: razy(4, '|-|-|-|-') },
  { id: 'sciagacz2', nazwa: 'Ściągacz 2 × 2', kat: 'sciagacze', trud: 1, opis: 'Dwa prawe, dwa lewe. Wyraźniejsze prążki niż w ściągaczu 1 × 1.', na: 'czapki, golfy, skarpetki', wiersze: razy(4, '||--||--') },
  { id: 'ryz', nazwa: 'Ryż', kat: 'tekstury', trud: 1, opis: 'Oczka prawe i lewe na przemian, a w każdym rzędzie odwrotnie. Powierzchnia wygląda jak rozsypane ziarenka.', na: 'szaliki, brzegi, torebki', wiersze: ['-|-|-|-|', '|-|-|-|-', '-|-|-|-|', '|-|-|-|-'] },
  { id: 'ryz-podwojny', nazwa: 'Ryż podwójny', kat: 'tekstury', trud: 1, opis: 'Jak ryż, ale zamiana następuje co dwa rzędy. Ziarenka są wyższe i bardziej wyraźne.', na: 'swetry, kominy', wiersze: ['-|-|-|-|', '-|-|-|-|', '|-|-|-|-', '|-|-|-|-'] },
  { id: 'koszyczek', nazwa: 'Koszyczek', kat: 'tekstury', trud: 1, opis: 'Kwadraty z oczek prawych i lewych układają się jak plecionka z wikliny.', na: 'koce, poduszki, szaliki', wiersze: [...razy(4, '----||||'), ...razy(4, '||||----')] },
  { id: 'ziarenka', nazwa: 'Ziarenka', kat: 'tekstury', trud: 1, opis: 'Gładkie tło z pojedynczymi lewymi oczkami jak kropeczki.', na: 'ubranka dziecięce, swetry', wiersze: ['||||||||', '|||-|||-', '||||||||', '|-|||-||'] },
  { id: 'schodki', nazwa: 'Ukośne schodki', kat: 'tekstury', trud: 1, opis: 'Ściągacz, który z każdą parą rzędów przesuwa się o jedno oczko. Powstają skośne paski.', na: 'szaliki, ściereczki', wiersze: odDolu('|||---|||---', '|||---|||---', '||---|||---|', '||---|||---|', '|---|||---||', '|---|||---||', '---|||---|||', '---|||---|||', '--|||---|||-', '--|||---|||-', '-|||---|||--', '-|||---|||--') },
  { id: 'romby-lewe', nazwa: 'Romby z kropeczek', kat: 'tekstury', trud: 2, opis: 'Delikatna siatka rombów z lewych oczek na gładkim tle. Tylko dwa podstawowe oczka, a wygląda elegancko.', na: 'poduszki, swetry, kocyki', wiersze: odDolu('-|||||||', '|-|||||-', '||-|||-|', '|||-|-||', '||||-|||', '|||-|-||', '||-|||-|', '|-|||||-'), powt: [0, 7] },
  { id: 'trojkaty', nazwa: 'Trójkąty', kat: 'tekstury', trud: 2, opis: 'Małe proporczyki z oczek lewych. Ćwiczy uważne liczenie, a nie ma w nim nic trudnego.', na: 'kocyki, poszewki', wiersze: odDolu('-------|', '||------', '-----|||', '||||----', '---|||||', '||||||--', '-|||||||', '||||||||') },
  { id: 'serce-lewe', nazwa: 'Wypukłe serce', kat: 'tekstury', trud: 2, opis: 'Serce ułożone z lewych oczek na gładkim tle.', na: 'ściereczki, kocyki dla dzieci, kieszonki', bezPowt: true, wiersze: ['|||||||||||||', '||---|||---||', '|-----|-----|', '|-----------|', '|-----------|', '|-----------|', '||---------||', '|||-------|||', '||||-----||||', '|||||---|||||', '||||||-||||||', '|||||||||||||'] },

  // ───── Ażur (schematy pokazują tylko rzędy nieparzyste) ─────
  { id: 'dziurki', nazwa: 'Proste dziurki', kat: 'azur', trud: 1, opis: 'Pierwszy ażur w życiu: narzut robi dziurkę, a 2 oczka razem pilnują, żeby liczba oczek się zgadzała.', na: 'szaliki, letnie bluzki', tp: 1, wiersze: ['|||||o/|', '||||||||', '|o/|||||', '||||||||'] },
  { id: 'siateczka', nazwa: 'Siateczka', kat: 'azur', trud: 1, opis: 'Same dziurki, jedna przy drugiej. Lekka jak firanka.', na: 'chusty, torby na zakupy, szale', tp: 1, wiersze: ['|sososo|', '|o/o/o/|'], powt: [1, 2] },
  { id: 'skosy', nazwa: 'Ażurowe skosy', kat: 'azur', trud: 1, opis: 'Dziurki wędrują po skosie, za każdym razem o jedno oczko.', na: 'szale, bluzki', tp: 1, powt: [3, 9], wiersze: odDolu(...[0, 1, 2, 3, 4, 5, 6].map((k) => rz(18, [[9 - k, 'o'], [8 - k, 's'], [16 - k, 'o'], [15 - k, 's']]))) },
  { id: 'zygzak', nazwa: 'Ażurowy zygzak', kat: 'azur', trud: 2, opis: 'Linia dziurek idzie raz w lewo, raz w prawo.', na: 'szale, kominy', tp: 1, powt: [2, 10], wiersze: odDolu(...[7, 6, 5, 4].map((x) => rz(13, [[x + 2, 'o'], [x + 1, 's']])), ...[5, 6, 7, 8].map((x) => rz(13, [[x, 'o'], [x + 1, '/']]))) },
  { id: 'kocia-lapka', nazwa: 'Kocia łapka', kat: 'azur', trud: 2, opis: 'Tradycyjny motyw z Szetlandów: pięć dziurek układa się w odcisk łapki.', na: 'chusty, kocyki dla niemowląt', tp: 1, wiersze: odDolu('||/o|os||', '|/o|||os|', '|||oAo|||', '|||||||||') },
  { id: 'fale', nazwa: 'Fale (pióra i wachlarz)', kat: 'azur', trud: 2, opis: 'Klasyk z Szetlandów. Tylko jeden z czterech rzędów wymaga uwagi, a brzeg sam faluje.', na: 'szale, kocyki', wiersze: ['------------------', '///o|o|o|o|o|o|///', '||||||||||||||||||', '||||||||||||||||||'] },
  { id: 'podkowa', nazwa: 'Podkowy', kat: 'azur', trud: 2, opis: 'Dziurki schodzą się ku środkowi i rysują odcisk końskiego kopyta. Bardzo stary wzór szetlandzki.', na: 'szale, zasłonki', tp: 1, powt: [0, 9], wiersze: odDolu('|o|||A|||o|', '||o||A||o||', '|||o|A|o|||', '||||oAo||||') },
  { id: 'strzalki', nazwa: 'Strzałki', kat: 'azur', trud: 2, opis: 'Rzędy ptasich „V” ustawione jedno nad drugim.', na: 'szaliki, bluzki', tp: 1, powt: [4, 11], wiersze: odDolu(...[1, 2, 3].map((j) => rozchodz(17, [4, 12], j)), '|'.repeat(17)) },
  { id: 'jodelka', nazwa: 'Ażurowa jodełka', kat: 'azur', trud: 2, opis: 'Dziurki zbiegają się ku górze jak gałązki świerku.', na: 'szale, świąteczne ozdoby', tp: 1, powt: [0, 9], wiersze: odDolu(...[4, 3, 2, 1].map((j) => schodz(11, [5], j))) },
  { id: 'pnacze', nazwa: 'Pnącze', kat: 'azur', trud: 2, opis: 'Falujące łodyżki. Dwa rzędy ażuru różnią się tylko przesunięciem o jedno oczko.', na: 'szale, swetry', tp: 1, powt: [2, 10], wiersze: ['|||o||/s||o||', '||o||/s||o|||'] },
  { id: 'romby', nazwa: 'Ażurowe romby', kat: 'azur', trud: 2, opis: 'Okienka w kształcie rombów, obrysowane dziurkami.', na: 'chusty, bluzki', tp: 1, powt: [5, 14], wiersze: odDolu(...[1, 2, 3, 4].map((j) => rozchodz(21, [5, 15], j)), ...[3, 2, 1].map((j) => schodz(21, [5, 15], j)), '|'.repeat(21)) },
  { id: 'szyszki', nazwa: 'Szyszki', kat: 'azur', trud: 3, opis: 'Szyszki ułożone jak cegły w murze. Wzór wymaga skupienia tylko przy zmianie miejsca zmniejszeń.', na: 'chusty, szale', tp: 1, powt: [5, 14], wiersze: [...razy(4, 's|||o|o|||A|||o|o|||/'), ...razy(4, '|o|||A|||o|o|||A|||o|')] },
  { id: 'listki', nazwa: 'Listki', kat: 'azur', trud: 3, opis: 'Rzędy liści, każdy wyrasta spomiędzy dwóch niższych. Jeden z najładniejszych klasycznych ażurów.', na: 'chusty, szale, swetry', tp: 1, powt: [5, 14], wiersze: odDolu('s|||o|o|||A|||o|o|||/', 's||o|||o||A||o|||o||/', 's|o|||||o|A|o|||||o|/', 'so|||||||oAo|||||||o/', '|o|||A|||o|o|||A|||o|', '||o||A||o|||o||A||o||', '|||o|A|o|||||o|A|o|||', '||||oAo|||||||oAo||||') },
  { id: 'wachlarze', nazwa: 'Wachlarze w rombach', kat: 'azur', trud: 3, opis: 'Rzędy dziurek krzyżują się i tworzą pola w kształcie wachlarzy, a brzeg robótki delikatnie faluje.', na: 'chusty, szale, tuniki', tp: 1, powt: [6, 17], wiersze: odDolu(...[1, 2, 3, 4, 5].map((j) => rozchodz(25, [6, 18], j)), ...[1, 2, 3, 4, 5].map((j) => rozchodz(25, [0, 12, 24], j))) },
  { id: 'serce-azur', nazwa: 'Ażurowe serce', kat: 'azur', trud: 3, opis: 'Serce narysowane dziurkami na gładkim tle. Jeden motyw, nie trzeba go powtarzać.', na: 'kocyki, sweterki, poduszki', tp: 1, bezPowt: true, wiersze: ['|'.repeat(17), rz(17, [[5, 'o'], [6, '/'], [11, 'o'], [10, 's']]), rz(17, [[7, 'o'], [6, 's'], [9, 'o'], [10, '/'], [4, 'o'], [5, '/'], [12, 'o'], [11, 's']]), rz(17, [[8, 'o'], [9, '/'], [3, 'o'], [4, '/'], [13, 'o'], [12, 's']]), rozchodz(17, [8], 5), ...[5, 4, 3, 2, 1].map((j) => rozchodz(17, [8], j)), rz(17, [[8, 'o'], [9, '/']]), '|'.repeat(17)] },

  // ───── Warkocze ─────
  { id: 'miniwarkocz', nazwa: 'Miniwarkoczyki', kat: 'warkocze', trud: 2, opis: 'Skrzyżowane są tylko dwa oczka, więc można obyć się bez drutu pomocniczego.', na: 'czapki, skarpetki, mankiety', tp: 1, wiersze: ['-||--||-', '-R_--R_-'] },
  { id: 'warkocz4', nazwa: 'Warkocz klasyczny (4 oczka)', kat: 'warkocze', trud: 2, opis: 'Najprostszy prawdziwy warkocz: co cztery rzędy zamieniasz miejscami dwie pary oczek.', na: 'czapki, szaliki, swetry', tp: 1, wiersze: ['--L___--', '--||||--'] },
  { id: 'warkocz6', nazwa: 'Gruby warkocz (6 oczek)', kat: 'warkocze', trud: 2, opis: 'Trzy oczka nad trzema, co osiem rzędów. Sznur jak na rybackim swetrze.', na: 'swetry, koce, kominy', tp: 1, wiersze: ['--||||||--', '--R_____--', '--||||||--', '--||||||--'] },
  { id: 'fala-warkocz', nazwa: 'Wędrująca fala', kat: 'warkocze', trud: 2, opis: 'Krzyżowanie raz w lewo, raz w prawo. Zamiast sznura powstaje falująca wstążka.', na: 'opaski, swetry', tp: 1, wiersze: ['--||||--', '--R___--', '--||||--', '--L___--'] },
  { id: 'podwojny', nazwa: 'Podwójny warkocz', kat: 'warkocze', trud: 2, opis: 'Dwa warkocze skręcone w przeciwne strony wyglądają jak rząd podków.', na: 'przód swetra, czapki', tp: 1, wiersze: ['--||||||||--', '--R___L___--', '--||||||||--'] },
  { id: 'plecionka', nazwa: 'Plecionka z trzech pasm', kat: 'warkocze', trud: 3, opis: 'Prawdziwy warkocz jak z włosów: trzy pasma na zmianę przechodzą górą.', na: 'opaski, swetry, paski', tp: 1, wiersze: ['--||||||--', '--||R___--', '--||||||--', '--L___||--'] },
  { id: 'plaster', nazwa: 'Plaster miodu', kat: 'warkocze', trud: 3, opis: 'Małe warkocze obok siebie tworzą gruby, trójwymiarowy plaster. Pochłania dużo włóczki, ale grzeje jak kołdra.', na: 'swetry, poduszki, kominy', tp: 1, wiersze: ['||||||||', 'L___R___', '||||||||', 'R___L___'] },
  { id: 'romb-warkocz', nazwa: 'Warkoczowy romb', kat: 'warkocze', trud: 3, opis: 'Dwa pasma krzyżują się, rozchodzą na boki po lewym tle i wracają. Typowy motyw swetrów z wysp Aran.', na: 'swetry, poduszki', tp: 1, wiersze: ['---H__G__---', '--H__--G__--', '-H__----G__-', '-||------||-', '-G__----H__-', '--G__--H__--', '---G__H__---', '----L___----'] },

  // ───── Kolor ─────
  { id: 'kropeczki', nazwa: 'Śnieg (kropeczki)', kat: 'kolor', trud: 1, opis: 'Pojedyncze oczka drugiego koloru rozsypane po tle. Dobry pierwszy żakard.', na: 'swetry, czapki', paleta: ['#24476b', '#ffffff'], wiersze: ['0000', '0010', '0000', '1000'] },
  { id: 'szachownica', nazwa: 'Szachownica', kat: 'kolor', trud: 1, opis: 'Równe kwadraty w dwóch kolorach.', na: 'koce, czapki, torby', paleta: ['#f3ede2', '#8a2f3b'], wiersze: [...razy(3, '111000'), ...razy(3, '000111')] },
  { id: 'zygzak-kolor', nazwa: 'Górski zygzak', kat: 'kolor', trud: 1, opis: 'Szeroki zygzak jak pasmo gór.', na: 'karczki swetrów, czapki', paleta: ['#f4f1ea', '#2f6b5e'], wiersze: ['000000', '001000', '011100', '110110', '100011', '000001', '000000'] },
  { id: 'serduszka', nazwa: 'Serduszka', kat: 'kolor', trud: 1, opis: 'Małe serca ułożone na przemian. Odcinki jednego koloru są krótkie, więc nitki z tyłu nie wiszą.', na: 'czapki, skarpetki, mankiety', paleta: ['#fbeef0', '#c22f4e'], wiersze: ['010100', '111110', '111110', '011100', '001000', '000000', '100010', '110111', '110111', '100011', '000001', '000000'] },
  { id: 'tulipany', nazwa: 'Tulipany', kat: 'kolor', trud: 2, opis: 'Rząd wiosennych kwiatów w trzech kolorach. W każdym rzędzie używa się najwyżej dwóch.', na: 'swetry dziecięce, poduszki', paleta: ['#fdf8e8', '#d8433b', '#3d7f45'], wiersze: ['00000000', '01010100', '01111100', '01111100', '00111000', '00020000', '02020200', '00222000', '00020000', '00000000'] },
  { id: 'choinki', nazwa: 'Choinki', kat: 'kolor', trud: 2, opis: 'Świąteczny las ze śnieżynkami między drzewkami.', na: 'swetry świąteczne, skarpety na prezenty', paleta: ['#f6f3ec', '#1f5c3d'], wiersze: ['0000000000', '0000100001', '0001110000', '0000100000', '0001110001', '0011111000', '0001110000', '0011111000', '0111111100', '0000100000', '0000000000'] },
  { id: 'gwiazda', nazwa: 'Norweska gwiazda', kat: 'kolor', trud: 2, opis: 'Ośmioramienna gwiazda znana z norweskich rękawiczek i swetrów.', na: 'rękawiczki, czapki, swetry', paleta: ['#f7f4ee', '#1d2f4f'], wiersze: ['0'.repeat(17), ...zCwiartki(['00010000', '00011000', '00011100', '11101110', '01110110', '00111010', '00011100', '00000000']).map((r) => `0${r}0`), '0'.repeat(17)] },
  { id: 'sniezynka', nazwa: 'Śnieżynka', kat: 'kolor', trud: 2, opis: 'Duży płatek śniegu na ciemnym tle.', na: 'poduszki, swetry zimowe', paleta: ['#35608f', '#ffffff'], wiersze: ['0'.repeat(15), ...zCwiartki(['0000101', '0000011', '0010001', '0001001', '1000101', '0100011', '1111111']).map((r) => `0${r}0`), '0'.repeat(15)] },
  { id: 'renifer', nazwa: 'Renifer', kat: 'kolor', trud: 3, opis: 'Bohater świątecznych swetrów. Najłatwiej zrobić go intarsją, czyli osobnym kłębkiem.', na: 'swetry świąteczne, poduszki', bezPowt: true, paleta: ['#a3262e', '#fdf9f0'],
    wiersze: ['000000000000000000', '010010100100000000', '011010101100000000', '001110111000000000', '000011100000000000', '000111100000000000', '011111110000000000', '011101110000000110', '000001111111111100', '000001111111111000', '000000111111111000', '000000111111111000', '000000110000011000', '000000101000010100', '000001001000100100', '000001000100100010', '000001000100100010', '000000000000000000'] },
  { id: 'kotek', nazwa: 'Siedzący kotek', kat: 'kolor', trud: 2, opis: 'Mały kot z podwiniętym ogonem. Dobry na kieszonkę albo poduszkę.', na: 'kieszonki, poduszki, swetry dla dzieci', bezPowt: true, paleta: ['#f2dfc4', '#3a3340', '#e0a526'],
    wiersze: ['0000000000000000', '0010001000000000', '0011011000000000', '0011111000000000', '0012121000001100', '0011111000000010', '0001110000000010', '0011111100000010', '0011111110000010', '0011111111000110', '0011111111101100', '0011011111111000', '0011011111110000', '0000000000000000'] },
];
W.push(...NOWE); { const kol = Object.keys(KATEGORIE); W.sort((a, b) => kol.indexOf(a.kat) - kol.indexOf(b.kat) || a.trud - b.trud); } // grupami, od najłatwiejszych

/** Zwraca nowy, niezależny schemat wzoru (do podglądu albo edytora). */
export function schematWzoru(w) {
  const h = w.wiersze.length, sz = w.wiersze[0].length;
  const zakres = w.powt ?? [0, sz - 1];
  const s = zNapisow(w.wiersze, { nazwa: w.nazwa, typ: w.kat === 'kolor' || w.kat === 'mozaika' ? 'kolor' : 'oczka', tylkoPrawa: !!w.tp, ...(w.kat === 'mozaika' ? { mozaika: { start: w.start } } : {}), paleta: (w.paleta ?? []).map((hex) => ({ hex })), powt: w.bezPowt ? null : { x0: zakres[0], x1: zakres[1], y0: 0, y1: h - 1 } });
  s.zWzoru = w.id;
  return s;
}
export const WZORY = W;

/** Te same ażury w innych rozmiarach. Nie zaśmiecają listy wzorów, ale pomagają znaleźć wzór pasujący do zdjęcia. */
const ROZMIARY = {
  wachlarze: [[3, 4, 6, 7, 8], (n) => ({ powt: [n + 1, 3 * n + 2], wiersze: odDolu(...rzedyDo(n).map((j) => rozchodz(4 * n + 5, [n + 1, 3 * n + 3], j)), ...rzedyDo(n).map((j) => rozchodz(4 * n + 5, [0, 2 * n + 2, 4 * n + 4], j))) })],
  romby: [[3, 5, 6, 7], (n) => ({ powt: [n + 1, 3 * n + 2], wiersze: odDolu(...rzedyDo(n).map((j) => rozchodz(4 * n + 5, [n + 1, 3 * n + 3], j)), ...rzedyDo(n - 1).reverse().map((j) => schodz(4 * n + 5, [n + 1, 3 * n + 3], j)), '|'.repeat(4 * n + 5)) })],
  strzalki: [[2, 4, 5, 6], (n) => ({ powt: [n + 1, 3 * n + 2], wiersze: odDolu(...rzedyDo(n).map((j) => rozchodz(4 * n + 5, [n + 1, 3 * n + 3], j)), '|'.repeat(4 * n + 5)) })],
  jodelka: [[3, 5, 6], (n) => ({ powt: [0, 2 * n + 1], wiersze: odDolu(...rzedyDo(n).reverse().map((j) => schodz(2 * n + 3, [n + 1], j))) })],
  podkowa: [[3, 5, 6], (n) => ({ powt: [0, 2 * n + 1], wiersze: odDolu(...rzedyDo(n).reverse().map((j) => rz(2 * n + 3, [[n + 1 - j, 'o'], [n + 1, 'A'], [n + 1 + j, 'o']]))) })],
};
const rzedyDo = (n) => Array.from({ length: n }, (_, i) => i + 1);
export const ODMIANY = Object.entries(ROZMIARY).flatMap(([id, [rozm, f]]) => rozm.map((n) => { const b = W.find((w) => w.id === id), o = f(n), ile = o.powt[1] - o.powt[0] + 1; return { ...b, ...o, id: `${id}-${n}`, bazowy: id, nazwa: `${b.nazwa} (motyw ${ile} oczek)` }; }));
export const wzor = (id) => W.find((w) => w.id === id) ?? ODMIANY.find((w) => w.id === id);
