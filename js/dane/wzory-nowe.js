// Druga część biblioteki wzorów: ściągacze, wzory wypukłe i zdejmowane, dodatkowe ażury, warkocze, kolor i mozaika.
// Motywy są tradycyjne, a schematy rozrysowane od zera. Zapis taki sam jak w wzory.js (pierwszy napis = górny rząd).
// nowy: true = wzór nie bierze udziału w rozpoznawaniu zdjęć (tamta część była mierzona na starej liście).
const odDolu = (...r) => r.reverse();
const razy = (n, r) => Array(n).fill(r);
const siatka = (h, w, f) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => f(x, h - 1 - y)).join(''));
/** Mozaika: rzędy od dołu, na przemian w kolorze start i drugim; po bokach dochodzi oczko brzegowe w kolorze rzędu. */
const mozaika = (start, ...r) => ({ start, tp: 1, powt: [1, r[0].length], wiersze: odDolu(...r.map((q, y) => { const k = String(y % 2 ? 1 - start : start); return k + q + k; })) });

export const NOWE = [
  // ───── Proste faktury ─────
  { id: 'gofry', nazwa: 'Gofry', kat: 'tekstury', trud: 1, opis: 'Małe zagłębienia jak w gofrze. Trzy rzędy ściągacza, a czwarty cały na prawo.', na: 'ściereczki, ręczniki, koce', powt: [0, 2], wiersze: ['----------', '-||-||-||-', '-||-||-||-', '-||-||-||-'] },
  { id: 'prazki', nazwa: 'Poziome prążki', kat: 'tekstury', trud: 1, opis: 'Gładka dzianina, a co cztery rzędy wypukły prążek. Dobre ćwiczenie na liczenie rzędów.', na: 'swetry, kominy, kocyki', wiersze: ['--------', '||||||||', '||||||||', '||||||||'] },
  { id: 'andaluzyjski', nazwa: 'Ścieg andaluzyjski', kat: 'tekstury', trud: 1, opis: 'Trzy gładkie rzędy i jeden z supełkami co drugie oczko. Nie zwija się tak mocno jak gładki.', na: 'swetry, spodnie, poduszki', wiersze: odDolu('||||||||', '||||||||', '|-|-|-|-', '||||||||') },
  { id: 'romb-ryzowy', nowy: 1, nazwa: 'Romby wypełnione ryżem', kat: 'tekstury', trud: 2, opis: 'Duże romby z ziarenek na gładkim tle. Wystarczą dwa podstawowe oczka.', na: 'swetry, koce, poduszki', wiersze: siatka(12, 12, (x, y) => (Math.abs(x - 5.5) + Math.abs(y - 5.5) <= 5 && (x + y) % 2 ? '-' : '|')) },
  { id: 'parkiet', nowy: 1, nazwa: 'Parkiet', kat: 'tekstury', trud: 2, opis: 'Klepki pionowe i poziome na zmianę, jak drewniana podłoga.', na: 'koce, poszewki, torby', wiersze: siatka(12, 12, (x, y) => ((x < 6) === (y < 6) ? (x % 6 % 2 ? '-' : '|') : y % 6 % 3 === 2 || y % 6 % 3 === 1 ? '-' : '|')) },

  // ───── Ściągacze ─────
  { id: 'sciagacz-szeroki', nazwa: 'Ściągacz 3 × 1', kat: 'sciagacze', trud: 1, opis: 'Szerokie gładkie prążki przedzielone wąskim rowkiem.', na: 'swetry, skarpetki, czapki', wiersze: razy(4, '-|||-|||') },
  { id: 'sciagacz-przekrecony', nowy: 1, nazwa: 'Ściągacz przekręcony', kat: 'sciagacze', trud: 2, opis: 'Oczka prawe przerabiasz za tylną nitkę. Prążki są cieńsze, ostre i trzymają kształt.', na: 'mankiety, skarpetki, brzegi swetrów', wiersze: razy(4, '-t-t-t-t') },
  { id: 'sciagacz-przesuniety', nazwa: 'Ściągacz przesunięty', kat: 'sciagacze', trud: 1, opis: 'W każdym rzędzie robisz to samo: 2 prawe, 2 lewe. Liczba oczek przesuwa prążki o jedno i powstają głębokie fałdki.', na: 'szaliki, kominy, czapki', powt: [0, 3], wiersze: ['--||--||--|', '-||--||--||', '--||--||--|', '-||--||--||'] },
  { id: 'sciagacz-przerywany', nazwa: 'Ściągacz przerywany', kat: 'sciagacze', trud: 1, opis: 'Rząd gładki, rząd ściągacza i tak na zmianę. Wygląda miękko i leży płasko.', na: 'swetry, kocyki, szaliki', wiersze: ['|-|-|-|-', '||||||||', '|-|-|-|-', '||||||||'] },

  // ───── Wypukłe i zdejmowane ─────
  { id: 'babelki', nazwa: 'Bąbelki', kat: 'wypukle', trud: 2, opis: 'Wypukłe kulki rozsypane po gładkim tle.', na: 'swetry, czapki, poduszki', tp: 1, wiersze: odDolu('||||||||', '|b||||||', '||||||||', '||||||||', '|||||b||', '||||||||') },
  { id: 'maliny', nazwa: 'Maliny', kat: 'wypukle', trud: 2, opis: 'Z jednego oczka robisz trzy, a obok trzy łączysz w jedno. Powstają równe, okrągłe grudki.', na: 'swetry, czapki, kominy', wiersze: odDolu('--------', '3.Z.3.Z.', '--------', 'Z.3.Z.3.') },
  { id: 'lniany', nazwa: 'Ścieg lniany', kat: 'wypukle', trud: 2, opis: 'Wygląda jak tkanina, a nie jak dzianina. Jest gęsty i prawie się nie rozciąga. Weź druty o dwa numery grubsze.', na: 'torby, szaliki, podkładki, paski', wiersze: ['|w|w|w|w', 'w|w|w|w|', '|w|w|w|w', 'w|w|w|w|'] },
  { id: 'tkany', nazwa: 'Ścieg tkany', kat: 'wypukle', trud: 1, opis: 'Krótkie poziome nitki leżą na gładkim tle jak cegiełki.', na: 'żakiety, czapki, torebki', wiersze: odDolu('w|w|w|w|', '||||||||', '|w|w|w|w', '||||||||') },
  { id: 'pietowy', nazwa: 'Ścieg piętowy', kat: 'wypukle', trud: 1, opis: 'Co drugie oczko zdejmujesz, więc z tyłu robi się podwójna warstwa. Mocny i ciepły.', na: 'pięty skarpetek, rękawiczki', wiersze: ['||||||||', '|v|v|v|v', '||||||||', '|v|v|v|v'] },
  { id: 'kuropatwa', nazwa: 'Kuropatwie oko', kat: 'wypukle', trud: 1, opis: 'Jak ścieg piętowy, ale zdejmowane oczka są na przemian. W cieniowanej włóczce widać drobne oczka jak na piórach.', na: 'pięty skarpetek, etui', wiersze: odDolu('|v|v|v|v', '||||||||', 'v|v|v|v|', '||||||||') },

  // ───── Ażur ─────
  { id: 'drabinka', nazwa: 'Drabinki', kat: 'azur', trud: 1, opis: 'Dwa narzuty obok siebie robią dużą dziurę, a kolejne ustawiają się nad nią jak szczeble. Drugi z pary narzutów przerób w drodze powrotnej na prawo.', na: 'letnie bluzki, szale', tp: 1, nowy: 1, wiersze: ['|/oos||/oos|'] },
  { id: 'zeberka-azur', nazwa: 'Falowane żeberka', kat: 'azur', trud: 1, opis: 'Jeden rząd do zapamiętania. Wypukłe żeberka i dziurki, a brzeg robi się ząbkowany.', na: 'szale, kocyki, bluzki', tp: 1, nowy: 1, powt: [0, 5], wiersze: ['|o|A|o|o|A|o|'] },
  { id: 'sniezynki-azur', nazwa: 'Ażurowe śnieżynki', kat: 'azur', trud: 2, opis: 'Małe płatki z sześciu dziurek ułożone na przemian na gładkim tle.', na: 'swetry, kocyki, chusty', tp: 1, nowy: 1, powt: [2, 9], wiersze: odDolu('||||/o|os||||', '|||||oAo|||||', '||||/o|os||||', '|||||||||||||', '/o|os|||/o|os', '|oAo|||||oAo|', '/o|os|||/o|os', '|||||||||||||') },
  { id: 'azur-sciagacz', nazwa: 'Ażurowy ściągacz', kat: 'azur', trud: 2, opis: 'Pionowe pasy dziurek między rowkami z lewych oczek. Rozciąga się jak ściągacz, a jest lekki.', na: 'skarpetki, mankiety, bluzki', tp: 1, nowy: 1, powt: [0, 6], wiersze: ['--|oAo|--|oAo|--', '--/o|os--/o|os--'] },

  // ───── Warkocze ─────
  { id: 'warkocz8', nazwa: 'Szeroki warkocz (8 oczek)', kat: 'warkocze', trud: 2, opis: 'Cztery oczka nad czterema, co dziesięć rzędów. Mocny akcent na środek swetra.', na: 'swetry, koce, poduszki', tp: 1, wiersze: ['--||||||||--', '--||||||||--', '--R_______--', '--||||||||--', '--||||||||--'] },
  { id: 'rogi', nazwa: 'Rogi jelenia', kat: 'warkocze', trud: 3, opis: 'Małe skrzyżowania rozchodzą się od środka na boki i układają w rozłożyste poroże.', na: 'przód swetra, poduszki', tp: 1, wiersze: odDolu('--||||L___R___||||--', '--||L___||||R___||--', '--L___||||||||R___--') },
  { id: 'sowy', nazwa: 'Sowy', kat: 'warkocze', trud: 3, opis: 'Dwa skrzyżowania robią brzuszek i głowę, a zostawione na górze oczka to uszy. Oczy doszyj z guzików.', na: 'swetry dziecięce, czapki, mitenki', tp: 1, wiersze: odDolu('----------', '-||||||||-', '-L___R___-', '-||||||||-', '-||||||||-', '-||||||||-', '-L___R___-', '-||||||||-', '-||----||-', '-||----||-') },

  // ───── Kolor ─────
  { id: 'pepitka', nazwa: 'Pepitka', kat: 'kolor', trud: 2, opis: 'Klasyczny wzór z marynarek: postrzępione kwadraty w dwóch kolorach.', na: 'szaliki, torby, czapki', paleta: ['#f4f1ea', '#2b2833'], wiersze: siatka(8, 8, (x, y) => ((((x - y) % 4) + 4) % 4 < 2 ? x < 4 : y < 4) ? 1 : 0) },
  { id: 'pasy-wyspy', nazwa: 'Pasy z wysp', kat: 'kolor', trud: 2, opis: 'Drobne pasy w stylu Fair Isle. Kolorów jest cztery, ale w jednym rzędzie najwyżej dwa.', na: 'karczki swetrów, czapki, rękawiczki', paleta: ['#f3ead7', '#2f5d7c', '#b5473c', '#d9a441'], wiersze: ['00000000', '01010101', '11111111', '13131313', '11111111', '01010101', '00000000', '20002000', '22022202', '02220222', '22022202', '20002000'] },
  { id: 'lapki', nazwa: 'Ślady kota', kat: 'kolor', trud: 2, opis: 'Odciski łapek rozrzucone na tle.', na: 'swetry i czapki dziecięce, kocyk dla zwierzaka', paleta: ['#e9e2f2', '#5a4170'], wiersze: ['000000000000', '000000001010', '000000010001', '000000000100', '000000001110', '000000001110', '000000000000', '001010000000', '010001000000', '000100000000', '001110000000', '001110000000'] },

  // ───── Mozaika ─────
  { id: 'moz-cegielki', nazwa: 'Mozaikowe cegiełki', kat: 'mozaika', trud: 1, opis: 'Jasne cegły z ciemną fugą. Najprostszy wzór mozaikowy: zdejmujesz co czwarte oczko.', na: 'torby, koce, podkładki', paleta: ['#efe4d2', '#8a3b2e'], ...mozaika(1, '1111', '0001', '1111', '0100') },
  { id: 'moz-meander', nazwa: 'Mozaikowy meander', kat: 'mozaika', trud: 2, opis: 'Linie skręcają pod kątem prostym jak w greckim szlaczku, choć nigdy nie używasz dwóch nitek naraz.', na: 'szaliki, chusty, poduszki', paleta: ['#f1ece0', '#2e6a67'], ...mozaika(1, '111111', '000001', '111101', '000101', '110111', '010100', '011111', '010000') },
  { id: 'moz-labirynt', nazwa: 'Mozaikowy labirynt', kat: 'mozaika', trud: 2, opis: 'Kwadraty w kwadratach jak plan labiryntu. Wygląda na żakard, a w rzędzie jest jedna nitka.', na: 'koce, torby, poduszki', paleta: ['#f3efe6', '#30406e'], ...mozaika(1, '11111111', '10000000', '10111110', '10100010', '10101010', '10100010', '10111110', '10000000') },
];
