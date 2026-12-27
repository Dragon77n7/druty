// Słownik symboli schematu. Każdy symbol to jedna kratka.
// zuzywa  = ile oczek z lewego drutu zabiera ta kratka
// tworzy  = ile oczek zostaje po niej na prawym drucie
// prawa / lewa = klucz czynności na prawej i lewej stronie robótki (patrz CZYNNOSCI)
// Symbol pokazuje, jak oczko wygląda od PRAWEJ strony, dlatego na lewej stronie wykonuje się czynność „odwrotną”.

export const SYMBOLE = {
  '|': { nazwa: 'oczko prawe', ang: 'k', zuzywa: 1, tworzy: 1, prawa: 'prawe', lewa: 'lewe', wyglad: 'k', grupa: 'podstawowe',
    opis: 'Podstawowe oczko. Z przodu wygląda jak mała litera V.' },
  '-': { nazwa: 'oczko lewe', ang: 'p', zuzywa: 1, tworzy: 1, prawa: 'lewe', lewa: 'prawe', wyglad: 'p', grupa: 'podstawowe',
    opis: 'Drugie podstawowe oczko. Z przodu wygląda jak poziomy supełek.' },
  'o': { nazwa: 'narzut', ang: 'yo', zuzywa: 0, tworzy: 1, prawa: 'narzut', lewa: 'narzut', wyglad: 'k', grupa: 'podstawowe',
    opis: 'Przerzuć nitkę przez prawy drut. Powstaje dziurka i jedno nowe oczko.' },
  '.': { nazwa: 'brak oczka', ang: 'no stitch', zuzywa: 0, tworzy: 0, prawa: null, lewa: null, wyglad: '', grupa: 'podstawowe',
    opis: 'Puste miejsce na schemacie. Pomiń tę kratkę, nic nie rób na drutach.' },

  '/': { nazwa: '2 oczka razem na prawo', ang: 'k2tog', zuzywa: 2, tworzy: 1, prawa: '2razem', lewa: '2razemL', wyglad: 'k', grupa: 'zmniejszanie',
    opis: 'Wbij drut w dwa oczka naraz i przerób je jak jedno prawe. Przechyla się w prawo. Ubywa 1 oczko.' },
  's': { nazwa: 'przeciągnięcie', ang: 'ssk', zuzywa: 2, tworzy: 1, prawa: 'przec', lewa: 'przecL', wyglad: 'k', grupa: 'zmniejszanie',
    opis: 'Zdejmij 1 oczko bez przerabiania, przerób 1 prawe i przełóż zdjęte oczko nad przerobionym. Przechyla się w lewo. Ubywa 1 oczko.' },
  'A': { nazwa: '3 oczka razem, środkowe na wierzchu', ang: 's2kp', zuzywa: 3, tworzy: 1, prawa: '3srodek', lewa: '3srodekL', wyglad: 'k', grupa: 'zmniejszanie',
    opis: 'Zdejmij 2 oczka razem (jak do 2 razem na prawo), przerób 1 prawe, przełóż nad nim oba zdjęte. Układa się prosto. Ubywają 2 oczka.' },
  'Z': { nazwa: '3 oczka razem na prawo', ang: 'k3tog', zuzywa: 3, tworzy: 1, prawa: '3razem', lewa: '3razemL', wyglad: 'k', grupa: 'zmniejszanie',
    opis: 'Wbij drut w trzy oczka naraz i przerób je jak jedno prawe. Przechyla się w prawo. Ubywają 2 oczka.' },
  'S': { nazwa: 'podwójne przeciągnięcie', ang: 'sk2p', zuzywa: 3, tworzy: 1, prawa: 'przec2', lewa: 'przec2L', wyglad: 'k', grupa: 'zmniejszanie',
    opis: 'Zdejmij 1 oczko, przerób 2 razem na prawo i przełóż zdjęte oczko nad wynikiem. Przechyla się w lewo. Ubywają 2 oczka.' },
  'd': { nazwa: '2 oczka razem na lewo', ang: 'p2tog', zuzywa: 2, tworzy: 1, prawa: '2razemL', lewa: '2razem', wyglad: 'p', grupa: 'zmniejszanie',
    opis: 'Przerób dwa oczka naraz jak jedno lewe. Ubywa 1 oczko.' },
  'M': { nazwa: '5 oczek razem', ang: 'k5tog', zuzywa: 5, tworzy: 1, prawa: '5razem', lewa: '5razemL', wyglad: 'k', grupa: 'zmniejszanie',
    opis: 'Przerób pięć oczek naraz jak jedno prawe. Ubywają 4 oczka.' },

  't': { nazwa: 'oczko prawe przekręcone', ang: 'k1 tbl', zuzywa: 1, tworzy: 1, prawa: 'przekr', lewa: 'przekrL', wyglad: 'k', grupa: 'ozdobne',
    opis: 'Zwykłe prawe, ale wbij drut w tylną nitkę oczka. Oczko skręca się i jest wyraźniejsze.' },
  'T': { nazwa: 'oczko lewe przekręcone', ang: 'p1 tbl', zuzywa: 1, tworzy: 1, prawa: 'przekrL', lewa: 'przekr', wyglad: 'p', grupa: 'ozdobne',
    opis: 'Zwykłe lewe, ale przerobione za tylną nitkę oczka.' },
  'v': { nazwa: 'oczko zdjęte, nitka z tyłu', ang: 'sl1 wyib', zuzywa: 1, tworzy: 1, prawa: 'zdjT', lewa: 'zdjP', wyglad: 'k', grupa: 'ozdobne',
    opis: 'Przełóż oczko na prawy drut bez przerabiania. Nitkę trzymaj z tyłu robótki.' },
  'w': { nazwa: 'oczko zdjęte, nitka z przodu', ang: 'sl1 wyif', zuzywa: 1, tworzy: 1, prawa: 'zdjP', lewa: 'zdjT', wyglad: 'k', grupa: 'ozdobne',
    opis: 'Przełóż oczko na prawy drut bez przerabiania. Nitkę trzymaj z przodu robótki.' },
  'b': { nazwa: 'bąbelek', ang: 'bobble', zuzywa: 1, tworzy: 1, prawa: 'babel', lewa: 'babel', wyglad: 'k', grupa: 'ozdobne',
    opis: 'Z jednego oczka zrób pięć, przerób na nich kilka krótkich rzędów i znów złącz je w jedno. Powstaje wypukła kulka.' },

  'l': { nazwa: 'dodane oczko, przechył w lewo', ang: 'm1l', zuzywa: 0, tworzy: 1, prawa: 'dodL', lewa: 'dodLl', wyglad: 'k', grupa: 'dodawanie',
    opis: 'Podnieś lewym drutem poprzeczną nitkę między oczkami od przodu i przerób ją za tylną część. Przybywa 1 oczko bez dziurki.' },
  'r': { nazwa: 'dodane oczko, przechył w prawo', ang: 'm1r', zuzywa: 0, tworzy: 1, prawa: 'dodP', lewa: 'dodPl', wyglad: 'k', grupa: 'dodawanie',
    opis: 'Podnieś lewym drutem poprzeczną nitkę między oczkami od tyłu i przerób ją za przednią część. Przybywa 1 oczko bez dziurki.' },
  'f': { nazwa: '2 oczka z jednego', ang: 'kfb', zuzywa: 1, tworzy: 2, prawa: '2z1', lewa: '2z1L', wyglad: 'k', grupa: 'dodawanie',
    opis: 'Przerób to samo oczko dwa razy: najpierw za przednią, potem za tylną nitkę. Przybywa 1 oczko.' },
  '3': { nazwa: '3 oczka z jednego', ang: '(k1, yo, k1) in 1 st', zuzywa: 1, tworzy: 3, prawa: '3z1', lewa: '3z1L', wyglad: 'k', grupa: 'dodawanie',
    opis: 'W jedno oczko wrób kolejno: 1 prawe, narzut, 1 prawe. Przybywają 2 oczka.' },
  '5': { nazwa: '5 oczek z jednego', ang: '(k1, yo, k1, yo, k1) in 1 st', zuzywa: 1, tworzy: 5, prawa: '5z1', lewa: '5z1L', wyglad: 'k', grupa: 'dodawanie',
    opis: 'W jedno oczko wrób: prawe, narzut, prawe, narzut, prawe. Przybywają 4 oczka.' },

  'L': { nazwa: 'warkocz w lewo', ang: 'LC', zuzywa: 1, tworzy: 1, wyglad: 'k', grupa: 'warkocze', warkocz: true,
    opis: 'Pierwszą połowę oczek zdejmij na drut pomocniczy i trzymaj Z PRZODU. Przerób na prawo drugą połowę, potem oczka z drutu pomocniczego.' },
  'R': { nazwa: 'warkocz w prawo', ang: 'RC', zuzywa: 1, tworzy: 1, wyglad: 'k', grupa: 'warkocze', warkocz: true,
    opis: 'Pierwszą połowę oczek zdejmij na drut pomocniczy i trzymaj Z TYŁU. Przerób na prawo drugą połowę, potem oczka z drutu pomocniczego.' },
  'G': { nazwa: 'wędrujące oczka w lewo', ang: 'LPC', zuzywa: 1, tworzy: 1, wyglad: 'k', grupa: 'warkocze', warkocz: true,
    opis: 'Oczka prawe zdejmij na drut pomocniczy Z PRZODU, przerób oczka tła na lewo, potem oczka z drutu pomocniczego na prawo.' },
  'H': { nazwa: 'wędrujące oczka w prawo', ang: 'RPC', zuzywa: 1, tworzy: 1, wyglad: 'k', grupa: 'warkocze', warkocz: true,
    opis: 'Oczka tła zdejmij na drut pomocniczy Z TYŁU, przerób oczka prawe, potem oczka z drutu pomocniczego na lewo.' },
  // Dalsza część warkocza: kratki należące do symbolu, który zaczyna się po ich lewej stronie.
  '_': { nazwa: 'dalsza część warkocza', ang: '', zuzywa: 1, tworzy: 1, wyglad: 'k', grupa: null, opis: '' },
};

export const GRUPY = [['podstawowe', 'Podstawowe'], ['zmniejszanie', 'Zmniejszanie'], ['dodawanie', 'Dodawanie'], ['ozdobne', 'Ozdobne'], ['warkocze', 'Warkocze']];

export const czyWarkocz = (id) => !!SYMBOLE[id]?.warkocz;

/** Podział warkocza o szerokości n: ile oczek idzie wierzchem, ile spodem. */
export function podzialWarkocza(n) { const wierzch = Math.ceil(n / 2); return { wierzch, spod: n - wierzch }; }

/** Polska odmiana: odmien(3, 'oczko', 'oczka', 'oczek') → 'oczka' */
export function odmien(n, jedno, kilka, wiele) {
  if (n === 1) return jedno;
  const d = n % 10, s = n % 100;
  return d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? kilka : wiele;
}
export const ileOczek = (n) => `${n} ${odmien(n, 'oczko', 'oczka', 'oczek')}`;

const przymiotnik = (a, b) => (n) => `${n} o. ${odmien(n, a, a, b)}`;
const razy = (tekst) => (n) => (n === 1 ? tekst : `${n} × (${tekst})`);
const angIle = (s) => (n) => `${s}${n}`;
const angRazy = (s) => (n) => (n === 1 ? s : `[${s}] ${n} times`);

// Czynności: tekst polski i angielski dla n powtórzeń.
export const CZYNNOSCI = {
  prawe: { pl: przymiotnik('prawe', 'prawych'), en: angIle('k') },
  lewe: { pl: przymiotnik('lewe', 'lewych'), en: angIle('p') },
  przekr: { pl: przymiotnik('prawe przekręcone', 'prawych przekręconych'), en: (n) => `k${n} tbl` },
  przekrL: { pl: przymiotnik('lewe przekręcone', 'lewych przekręconych'), en: (n) => `p${n} tbl` },
  narzut: { pl: (n) => (n === 1 ? 'narzut' : `${n} ${odmien(n, 'narzut', 'narzuty', 'narzutów')}`), en: angRazy('yo') },
  '2razem': { pl: razy('2 o. razem na prawo'), en: angRazy('k2tog') },
  '2razemL': { pl: razy('2 o. razem na lewo'), en: angRazy('p2tog') },
  przec: { pl: (n) => (n === 1 ? 'przeciągnięcie' : `${n} × przeciągnięcie`), en: angRazy('ssk') },
  przecL: { pl: razy('2 o. razem na lewo przekręcone'), en: angRazy('ssp') },
  '3srodek': { pl: razy('3 o. razem (środkowe na wierzchu)'), en: angRazy('s2kp') },
  '3srodekL': { pl: razy('3 o. razem na lewo (środkowe na wierzchu)'), en: angRazy('sspp2') },
  '3razem': { pl: razy('3 o. razem na prawo'), en: angRazy('k3tog') },
  '3razemL': { pl: razy('3 o. razem na lewo'), en: angRazy('p3tog') },
  przec2: { pl: (n) => (n === 1 ? 'podwójne przeciągnięcie' : `${n} × podwójne przeciągnięcie`), en: angRazy('sk2p') },
  przec2L: { pl: razy('3 o. razem na lewo przekręcone'), en: angRazy('sssp') },
  '5razem': { pl: razy('5 o. razem na prawo'), en: angRazy('k5tog') },
  '5razemL': { pl: razy('5 o. razem na lewo'), en: angRazy('p5tog') },
  zdjT: { pl: (n) => `${n} o. zdjąć (nitka z tyłu)`, en: (n) => `sl${n} wyib` },
  zdjP: { pl: (n) => `${n} o. zdjąć (nitka z przodu)`, en: (n) => `sl${n} wyif` },
  babel: { pl: (n) => (n === 1 ? 'bąbelek' : `${n} × bąbelek`), en: angRazy('MB') },
  dodL: { pl: razy('dodać 1 o. w lewo'), en: angRazy('m1l') },
  dodP: { pl: razy('dodać 1 o. w prawo'), en: angRazy('m1r') },
  dodLl: { pl: razy('dodać 1 o. lewe w lewo'), en: angRazy('m1lp') },
  dodPl: { pl: razy('dodać 1 o. lewe w prawo'), en: angRazy('m1rp') },
  '2z1': { pl: razy('z 1 o. zrobić 2'), en: angRazy('kfb') },
  '2z1L': { pl: razy('z 1 o. zrobić 2 (na lewo)'), en: angRazy('pfb') },
  '3z1': { pl: razy('z 1 o. zrobić 3'), en: angRazy('(k1, yo, k1) in 1 st') },
  '3z1L': { pl: razy('z 1 o. zrobić 3 (na lewo)'), en: angRazy('(p1, yo, p1) in 1 st') },
  '5z1': { pl: razy('z 1 o. zrobić 5'), en: angRazy('(k1, yo, k1, yo, k1) in 1 st') },
  '5z1L': { pl: razy('z 1 o. zrobić 5 (na lewo)'), en: angRazy('(p1, yo, p1, yo, p1) in 1 st') },
};

/** Tekst czynności; obsługuje też warkocze („w:L4”) i kolory („k:0”). */
export function tekstCzynnosci(klucz, n, jezyk = 'pl', paleta = []) {
  if (klucz.startsWith('w:')) {
    const typ = klucz[2], ile = Number(klucz.slice(3)), { wierzch, spod } = podzialWarkocza(ile);
    const wLewo = typ === 'L' || typ === 'G', tlo = typ === 'G' || typ === 'H';
    const t = jezyk === 'en' ? `${wierzch}/${spod} ${wLewo ? 'L' : 'R'}${tlo ? 'P' : ''}C`
      : tlo ? `wędrujące ${wierzch} nad ${spod} w ${wLewo ? 'lewo' : 'prawo'}` : `warkocz z ${ile} o. w ${wLewo ? 'lewo' : 'prawo'}`;
    return n === 1 ? t : jezyk === 'en' ? `[${t}] ${n} times` : `${n} × (${t})`;
  }
  if (klucz.startsWith('k:')) {
    const k = paleta[Number(klucz.slice(2))];
    return jezyk === 'en' ? `${n} ${k?.litera ?? '?'}` : `${n} o. ${k?.litera ?? '?'}`;
  }
  return CZYNNOSCI[klucz][jezyk](n);
}
