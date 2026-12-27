// Katalog technik na druty, pogrupowany według tego, do czego służą. Teksty własne.
// Technika: { id, gr: grupa, nazwa, ang, trud: 1–3, po: do czego służy, kroki, rada, wzory: [id wzorów], obok: [id technik], liczy: true = kalkulator }.
// Krok jak w lekcjach: { t: tekst, r: nazwa rysunku z rysunki-techniki.js, s: schemat z napisów, tp: tylko rzędy nieparzyste }.
// Wpis z polem „lekcja” prowadzi do kursu, bo ta technika jest tam opisana od podstaw.

export const GRUPY_T = [
  ['start', 'Nabieranie oczek', 'Różne początki robótki. Od nich zależy, czy brzeg jest sztywny, elastyczny albo niewidoczny.'],
  ['koniec', 'Zamykanie oczek', 'Zwykłe zakończenie bywa za ciasne. Tu są sposoby rozciągliwe i ozdobne.'],
  ['brzegi', 'Brzegi i łączenie', 'Równe boki, zszywanie części i dorabianie kołnierzy lub plis.'],
  ['ksztalt', 'Kształtowanie', 'Jak robótkę poszerzyć, zwęzić albo wygiąć, żeby pasowała do ciała.'],
  ['kolo', 'Robótki w koło', 'Czapki, skarpetki, rękawy i wszystko, co ma być bez szwu.'],
  ['faktura', 'Faktury i ozdoby', 'Wypukłe, puszyste i plecione powierzchnie.'],
  ['kolor', 'Praca z kolorem', 'Paski, żakard, mozaika i dzianina dwustronna.'],
  ['finisz', 'Wykończenie i naprawa', 'Chowanie nitek, dziurki na guziki, kieszenie i ratowanie błędów.'],
];

export const TECHNIKI = [
  // ───── Nabieranie ─────
  { id: 'dlugi-koniec', gr: 'start', nazwa: 'Z długim końcem', ang: 'long-tail cast on', trud: 1, po: 'Podstawowy sposób, dobry prawie do wszystkiego.', lekcja: 'nabieranie' },
  { id: 'nab-dziergane', gr: 'start', nazwa: 'Nabieranie dziergane', ang: 'knitted cast on', trud: 1, po: 'Nie trzeba odmierzać długiego końca nitki. Umiesz oczko prawe, więc umiesz i to.', kroki: [
    { t: 'Zrób pętelkę i załóż ją na drut w lewej ręce.' },
    { t: 'Wbij prawy drut jak do oczka prawego, owiń nitkę i wyciągnij nową pętelkę. Starej nie zsuwaj z lewego drutu.' },
    { t: 'Nową pętelkę przełóż na lewy drut, obok starej. Masz dwa oczka.' },
    { t: 'Powtarzaj, zawsze wbijając się w ostatnio dodane oczko.' }], rada: 'Tak samo dobierzesz oczka w środku robótki, na przykład na początku rzędu.', obok: ['nab-kablowe'] },
  { id: 'nab-kablowe', gr: 'start', nazwa: 'Nabieranie sznurkowe', ang: 'cable cast on', trud: 1, po: 'Mocny, równy brzeg, który się nie wyciąga. Dobry do kieszeni i dziurek na guziki.', kroki: [
    { t: 'Nabierz dwa oczka sposobem dzierganym.' },
    { t: 'Wbij prawy drut nie w oczko, ale w przerwę między dwoma ostatnimi oczkami.' },
    { t: 'Owiń nitkę, wyciągnij pętelkę do przodu i przełóż ją na lewy drut.' },
    { t: 'Powtarzaj, zawsze wchodząc między dwa ostatnie oczka.' }], rada: 'Brzeg jest mało elastyczny. Na czapkę lub mankiet wybierz inny sposób.', obok: ['nab-dziergane', 'dziurka-jednorzedowa'] },
  { id: 'nab-petelkowe', gr: 'start', nazwa: 'Nabieranie pętelkowe', ang: 'backward loop cast on', trud: 1, po: 'Szybkie dołożenie kilku oczek na końcu rzędu, na przykład pod pachą swetra.', kroki: [
    { t: 'Trzymaj drut z oczkami w prawej ręce. Nitkę z kłębka owiń wokół lewego kciuka.', r: 'petelkowe' },
    { t: 'Wsuń czubek drutu od dołu pod nitkę leżącą na przodzie kciuka.' },
    { t: 'Wyjmij kciuk i zaciągnij pętelkę na drucie. To jedno nowe oczko. Dodaj ich tyle, ile trzeba.' }], rada: 'Nie zaczynaj tak całego swetra. Brzeg jest luźny, a pierwszy rząd trudno się przerabia.' },
  { id: 'nab-tymczasowe', gr: 'start', nazwa: 'Nabieranie tymczasowe', ang: 'provisional cast on', trud: 2, po: 'Początek, który później wypruwasz, żeby dziergać w drugą stronę albo połączyć końce bez szwu.', kroki: [
    { t: 'Weź szydełko i gładką nitkę w innym kolorze. Zrób na szydełku pętelkę. Drut trzymaj obok, a nitkę poprowadź za drutem.' },
    { t: 'Sięgnij szydełkiem nad drutem, złap nitkę i przeciągnij ją przez pętelkę. Nitka objęła drut i powstało oczko.', r: 'tymczasowe' },
    { t: 'Przełóż nitkę z powrotem za drut i powtarzaj. Na koniec zrób kilka oczek łańcuszka już bez drutu. Po nich poznasz, od której strony pruć.' },
    { t: 'Pierwszy rząd przerób właściwą włóczką i dziergaj dalej jak zwykle.' },
    { t: 'Gdy przyjdzie pora, rozwiąż koniec z dodatkowym łańcuszkiem i pruj go po jednym oczku. Każde uwolnione oczko od razu nakładaj na drut.' }], rada: 'Użyj śliskiej bawełny. Puchata nitka zostawi kłaczki i trudno ją wypruć.', obok: ['zszywanie-oczek'] },
  { id: 'nab-wloskie', gr: 'start', nazwa: 'Początek rurkowy do ściągacza', ang: 'tubular cast on', trud: 3, po: 'Zaokrąglony brzeg jak w swetrze ze sklepu. Idealny do ściągacza 1 × 1.', kroki: [
    { t: 'Policz, ile oczek ma mieć ściągacz. Liczba powinna być nieparzysta. Dodaj 1 i podziel przez 2. Tyle oczek nabierz nitką w innym kolorze.' },
    { t: 'Rząd 1, już właściwą włóczką: 1 prawe, a potem do końca na zmianę narzut i 1 prawe. Oczek jest teraz tyle, ile trzeba.' },
    { t: 'Rząd 2: zdejmij 1 oczko z nitką z przodu, przełóż nitkę do tyłu i przerób narzut na prawo. Powtarzaj, a ostatnie oczko zdejmij z nitką z przodu.' },
    { t: 'Rząd 3: 1 prawe, zdejmij 1 z nitką z przodu, i tak do końca. Ostatnie jest prawe.' },
    { t: 'Rząd 4 rób jak rząd 2. Od następnego rzędu zacznij zwykły ściągacz: 1 prawe, 1 lewe.' },
    { t: 'Po kilku centymetrach wypruj nitkę w innym kolorze. Zostaje gładki, okrągły brzeg.' }], rada: 'W rzędach 2–4 przerabiasz to, co wygląda jak prawe, a to, co wygląda jak lewe, tylko zdejmujesz.', wzory: ['sciagacz1'], obok: ['zam-rurkowe'] },
  { id: 'nab-judy', gr: 'start', nazwa: 'Magiczne nabieranie na dwa druty', ang: 'Judy’s magic cast on', trud: 3, po: 'Skarpetki od palców. Dzianina rośnie w obie strony, więc na czubku nie ma szwu.', kroki: [
    { t: 'Złóż dwa druty równolegle, jeden nad drugim, czubkami w lewo. Załóż pętelkę na górny drut.', r: 'judy' },
    { t: 'Krótki koniec nitki przełóż przez palec wskazujący, a nitkę z kłębka przez kciuk. To odwrotnie niż w nabieraniu z długim końcem.' },
    { t: 'Nitką z palca wskazującego obejmij dolny drut, tak jak przy narzucie, i dociągnij. To oczko na dolnym drucie.' },
    { t: 'Nitką z kciuka obejmij górny drut. To oczko na górnym drucie.' },
    { t: 'Rób na zmianę: dół, góra. Na końcu na obu drutach ma być tyle samo oczek.' },
    { t: 'Obróć druty i przerób najpierw oczka z jednego, potem z drugiego. Między nimi od razu widać gładką dzianinę.' }], rada: 'Jeśli w pierwszym okrążeniu oczka na jednym drucie są skręcone, przerób je za tylne nitki. Potem wszystko wraca do normy.', obok: ['magic-loop', 'palce'] },
  { id: 'nab-kolo', gr: 'start', nazwa: 'Początek od środka koła', ang: 'circular cast on, Emily Ocker', trud: 3, po: 'Okrągłe serwety, chusty i czubki czapek zaczynane od środka. Dziurkę można całkiem zaciągnąć.', kroki: [
    { t: 'Ułóż z nitki kółko, a koniec zostaw długi na około 15 cm.' },
    { t: 'Szydełkiem wejdź w kółko, złap nitkę i wyciągnij pętelkę. Złap nitkę jeszcze raz, już nad kółkiem, i przeciągnij przez tę pętelkę. To jedno oczko. Zostaw je na szydełku.' },
    { t: 'Powtarzaj, aż będzie tyle oczek, ile trzeba. Najczęściej 6 albo 8.' },
    { t: 'Rozłóż oczka na druty pończosznicze i zacznij dziergać w koło. Po kilku okrążeniach pociągnij za koniec nitki i środek się zamknie.' }], obok: ['ponczosznicze'] },

  // ───── Zamykanie ─────
  { id: 'zam-zwykle', gr: 'koniec', nazwa: 'Zwykłe zamykanie', ang: 'basic bind off', trud: 1, po: 'Prosty, płaski brzeg jak łańcuszek.', lekcja: 'zamykanie' },
  { id: 'zam-luzne', gr: 'koniec', nazwa: 'Luźne zamykanie', ang: 'k2tog tbl bind off', trud: 1, po: 'Brzeg, który się rozciąga. Dobre do chust i ażurów, które potem mocno się naciąga.', kroki: [
    { t: 'Przerób 1 oczko prawe.' },
    { t: 'Przerób następne oczko prawe. Na prawym drucie są dwa.' },
    { t: 'Wsuń lewy drut w oba te oczka od przodu, z lewej na prawą, i przerób je razem na prawo za tylne nitki. Zostaje jedno.' },
    { t: 'Powtarzaj dwa ostatnie kroki do końca. Przez ostatnie oczko przeciągnij nitkę.' }], rada: 'Użyj drutu o jeden lub dwa numery grubszego.' },
  { id: 'zam-bardzo-elastyczne', gr: 'koniec', nazwa: 'Bardzo elastyczne zamykanie', ang: 'Jeny’s surprisingly stretchy bind off', trud: 2, po: 'Skarpetki od palców i golfy. Brzeg rozciąga się tak bardzo jak ściągacz.', kroki: [
    { t: 'Przed każdym oczkiem prawym zrób narzut odwrotny: połóż nitkę na prawym drucie od tyłu do przodu. Przerób oczko na prawo i przełóż nad nim ten narzut.' },
    { t: 'Przed każdym oczkiem lewym zrób zwykły narzut, od przodu do tyłu. Przerób oczko na lewo i przełóż nad nim narzut.' },
    { t: 'Gdy na prawym drucie są dwa takie oczka, przełóż pierwsze nad drugim, jak w zwykłym zamykaniu.' },
    { t: 'Powtarzaj do końca. Dodatkowy narzut przy każdym oczku daje brzegowi zapas nitki.' }], rada: 'Na zwykłym, nierozciągliwym ściegu ten brzeg będzie falował. Zostaw go do ściągaczy.', wzory: ['sciagacz1', 'sciagacz2'] },
  { id: 'zam-szyte', gr: 'koniec', nazwa: 'Zamykanie igłą', ang: 'sewn bind off', trud: 2, po: 'Miękki, elastyczny brzeg, który pasuje do ściegu francuskiego i do skarpetek.', kroki: [
    { t: 'Utnij nitkę trzy razy dłuższą niż brzeg i nawlecz ją na tępą igłę. Drut z oczkami trzymaj w lewej ręce.' },
    { t: 'Przełóż igłę przez dwa pierwsze oczka od prawej do lewej. Oczka zostają na drucie.' },
    { t: 'Wróć igłą przez pierwsze oczko od lewej do prawej i zsuń je z drutu.' },
    { t: 'Powtarzaj: do przodu przez dwa, z powrotem przez jedno. Nie zaciągaj nitki mocno.' }] },
  { id: 'zam-trzy-druty', gr: 'koniec', nazwa: 'Na trzy druty', ang: 'three-needle bind off', trud: 2, po: 'Zamyka i jednocześnie łączy dwie części. Najczęściej ramiona swetra.', kroki: [
    { t: 'Oczka obu części mają zostać na drutach, po tyle samo na każdym. Złóż części prawymi stronami do środka i trzymaj oba druty razem w lewej ręce.', r: 'trzydruty' },
    { t: 'Trzecim drutem wbij się naraz w pierwsze oczko z przedniego i pierwsze z tylnego drutu. Przerób je razem na prawo.' },
    { t: 'Tak samo przerób następną parę. Potem przełóż pierwsze oczko na prawym drucie nad drugim.' },
    { t: 'Powtarzaj do końca. Po rozłożeniu szew jest w środku, prosty i mocny.' }], obok: ['zszywanie-oczek'] },
  { id: 'zam-sznurek', gr: 'koniec', nazwa: 'Zamykanie sznurkiem', ang: 'i-cord bind off', trud: 2, po: 'Gruby, okrągły brzeg jak lamówka. Ładny na chustach, kocach i dekoltach.', kroki: [
    { t: 'Na lewym drucie, obok oczek robótki, dobierz 3 nowe oczka sposobem dzierganym.' },
    { t: 'Przerób 2 oczka prawe. Trzecie oczko sznurka przerób razem z pierwszym oczkiem robótki, na prawo za tylne nitki.' },
    { t: 'Wszystkie 3 oczka przełóż z powrotem na lewy drut, bez obracania robótki. Nitka jest z tyłu.' },
    { t: 'Powtarzaj, aż zostaną tylko 3 oczka sznurka. Zamknij je zwyczajnie.' }], rada: 'Brzeg ściąga robótkę? Weź grubszy drut.', obok: ['sznurek', 'brzeg-sznurek'] },
  { id: 'zam-pikotki', gr: 'koniec', nazwa: 'Zamykanie z pikotkami', ang: 'picot bind off', trud: 2, po: 'Brzeg z małymi ząbkami, do chust i ubranek dziecięcych.', kroki: [
    { t: 'Na lewym drucie dobierz 2 oczka sposobem dzierganym.' },
    { t: 'Zamknij zwyczajnie 4 oczka: te 2 nowe i 2 z robótki. Na prawym drucie zostaje jedno.' },
    { t: 'Przełóż je na lewy drut i zacznij od nowa: dobierz 2, zamknij 4.' }], rada: 'Chcesz rzadsze ząbki? Zamykaj po 5 albo 6 oczek zamiast 4.' },
  { id: 'zam-rurkowe', gr: 'koniec', nazwa: 'Rurkowe zakończenie ściągacza', ang: 'tubular bind off', trud: 3, po: 'Niewidoczny, okrągły brzeg ściągacza 1 × 1. Para do początku rurkowego.', kroki: [
    { t: 'Zrób 2 lub 4 rzędy, w których oczka prawe przerabiasz, a lewe tylko zdejmujesz z nitką z przodu. Brzeg stanie się podwójny.' },
    { t: 'Rozdziel oczka: prawe przełóż na jeden drut, lewe na drugi, tak żeby lewe były z tyłu.' },
    { t: 'Masz teraz dwa równoległe rzędy oczek. Zszyj je igłą dokładnie tak, jak w zszywaniu oczek.' }], rada: 'Do igły zostaw nitkę cztery razy dłuższą niż brzeg.', obok: ['zszywanie-oczek', 'nab-wloskie'] },

  // ───── Brzegi i łączenie ─────
  { id: 'brzeg-lancuszek', gr: 'brzegi', nazwa: 'Brzeg łańcuszkowy', ang: 'slipped stitch selvedge', trud: 1, po: 'Równe, gładkie boki szalika bez supełków.', kroki: [
    { t: 'Pierwsze oczko każdego rzędu zdejmij bez przerabiania, a ostatnie zawsze przerób. Na boku powstaje łańcuszek, w którym jedno ogniwo to dwa rzędy.' },
    { t: 'W ściegu francuskim zdejmuj pierwsze oczko z nitką z przodu, jak do lewego. Potem przełóż nitkę między drutami do tyłu i rób dalej na prawo.' },
    { t: 'W ściegu pończoszniczym nitka czeka po tej stronie, po której i tak jest potrzebna: z tyłu przed prawymi, z przodu przed lewymi.' }], rada: 'Jeśli brzeg będziesz zszywać albo dorabiać do niego plisę, lepiej go nie zdejmuj. Zwykłe oczka dają mocniejszy szew.', wzory: ['francuski', 'ryz'] },
  { id: 'brzeg-sznurek', gr: 'brzegi', nazwa: 'Brzeg ze sznurka', ang: 'i-cord edge', trud: 1, po: 'Zaokrąglone, eleganckie boki szalika lub koca, robione od razu z całością.', kroki: [
    { t: 'Do szerokości wzoru dodaj 6 oczek, po 3 na każdy bok.' },
    { t: 'W każdym rzędzie pierwsze 3 oczka przerób na prawo.' },
    { t: 'Dojdź do ostatnich 3 oczek, przełóż nitkę do przodu i zdejmij te 3 oczka bez przerabiania, jak do lewego.' },
    { t: 'Obróć robótkę. Gdy zaczniesz rząd, nitka dociągnie 3 oczka i zwiną się w rurkę.' }], obok: ['sznurek'] },
  { id: 'nabieranie-z-brzegu', gr: 'brzegi', nazwa: 'Oczka z gotowego brzegu', ang: 'pick up and knit', trud: 2, po: 'Dorobienie golfu, plisy z guzikami, rękawa albo ozdobnego brzegu.', kroki: [
    { t: 'Trzymaj robótkę prawą stroną do siebie i zacznij od prawego końca brzegu.' },
    { t: 'Wbij drut pod obie nitki brzegowego oczka, owiń nitkę i wyciągnij pętelkę. Masz nowe oczko.', r: 'zbrzegu' },
    { t: 'Na brzegu nabranym lub zamkniętym bierz jedno oczko z każdego oczka.' },
    { t: 'Na boku robótki rzędów jest więcej niż oczek. W ściegu pończoszniczym bierz 3 oczka z każdych 4 rzędów, a we francuskim jedno oczko z każdego prążka.' }], rada: 'Brzeg faluje? Oczek jest za dużo. Ściąga się? Za mało.' },
  { id: 'szew-materacowy', gr: 'brzegi', nazwa: 'Szew materacowy', ang: 'mattress stitch', trud: 2, po: 'Niewidoczne zszycie boków swetra. Robisz go od prawej strony i cały czas widzisz efekt.', kroki: [
    { t: 'Połóż obie części obok siebie prawą stroną do góry. Nawlecz igłę tą samą włóczką.' },
    { t: 'Rozchyl brzeg między pierwszym a drugim oczkiem. Widać tam poziome szczebelki.', r: 'materac' },
    { t: 'Przełóż igłę pod jednym lub dwoma szczebelkami po jednej stronie, a potem pod tyloma samymi po drugiej.' },
    { t: 'Co kilka centymetrów pociągnij nitkę. Brzegi schodzą się i szew znika.' }], rada: 'Zacznij od dołu i spinaj części klamerkami, żeby na górze wypadły równo.' },
  { id: 'zszywanie-oczek', gr: 'brzegi', nazwa: 'Zszywanie oczek', ang: 'Kitchener stitch, grafting', trud: 3, po: 'Igła udaje rząd oczek, więc połączenia w ogóle nie widać. Czubki skarpetek, ramiona, końce komina.', kroki: [
    { t: 'Na dwóch drutach ma być po tyle samo oczek. Trzymaj je równolegle, lewymi stronami do siebie. Nitka na igle wychodzi z prawej strony.' },
    { t: 'Przygotowanie, tylko raz: na przednim drucie przełóż igłę przez pierwsze oczko jak do lewego i zostaw je. Na tylnym przełóż przez pierwsze jak do prawego i też zostaw.' },
    { t: 'Przedni drut: przez pierwsze oczko jak do prawego i zsuń je. Przez następne jak do lewego i zostaw.', r: 'zszywanie' },
    { t: 'Tylny drut: przez pierwsze oczko jak do lewego i zsuń je. Przez następne jak do prawego i zostaw.' },
    { t: 'Powtarzaj dwa ostatnie kroki. Na końcu na każdym drucie zostaje jedno oczko: przełóż i zsuń oba.' }], rada: 'Mów sobie pod nosem. Przód: prawe zsuń, lewe zostaw. Tył: lewe zsuń, prawe zostaw.', obok: ['palce', 'zam-trzy-druty'] },

  // ───── Kształtowanie ─────
  { id: 'l-dodawanie', gr: 'ksztalt', nazwa: 'Dodawanie oczek', ang: 'm1l, m1r, kfb', trud: 1, po: 'Podstawowe sposoby na poszerzenie robótki.', lekcja: 'dodawanie' },
  { id: 'l-zmniejszanie', gr: 'ksztalt', nazwa: 'Zmniejszanie liczby oczek', ang: 'k2tog, ssk, s2kp', trud: 1, po: 'Podstawowe sposoby na zwężenie robótki.', lekcja: 'zmniejszanie' },
  { id: 'rowno', gr: 'ksztalt', nazwa: 'Równe rozłożenie zmian', ang: 'increase / decrease evenly', trud: 1, po: 'We wzorze jest napisane „dodaj równomiernie 8 oczek”? Tu policzysz gdzie.', liczy: true, kroki: [
    { t: 'Wpisz, ile masz oczek i ile chcesz dodać albo ująć. Aplikacja rozłoży zmiany w równych odstępach.' },
    { t: 'Dodawaj sposobem bez dziurki, a ujmuj przez 2 oczka razem.' }], obok: ['raglan'] },
  { id: 'dodane-podnoszone', gr: 'ksztalt', nazwa: 'Dodawanie z oczka niżej', ang: 'lifted increase, RLI, LLI', trud: 2, po: 'Najmniej widoczne dodanie oczka w gładkiej dzianinie.', kroki: [
    { t: 'Przechył w prawo: spójrz na oczko pod pierwszym oczkiem z lewego drutu. Podnieś jego prawą nitkę na lewy drut i przerób na prawo. Potem przerób samo oczko.' },
    { t: 'Przechył w lewo: najpierw przerób oczko. Potem znajdź oczko dwa rzędy pod nim, na prawym drucie. Lewym drutem podnieś jego lewą nitkę i przerób ją na prawo za tylną część.' },
    { t: 'Używaj ich parami, po obu stronach środkowego oczka. Skosy wyjdą symetryczne.' }], rada: 'Między takimi dodaniami zrób co najmniej jeden zwykły rząd, inaczej dzianina się ściągnie.' },
  { id: 'skos', gr: 'ksztalt', nazwa: 'Skosy przy brzegu', ang: 'full-fashioned shaping', trud: 1, po: 'Dekolt w serek, podkrój rękawa, trójkątna chusta.', kroki: [
    { t: 'Zmiany rób nie na samym skraju, ale jedno lub dwa oczka od brzegu. Brzeg zostaje równy i łatwo go zszyć.' },
    { t: 'Zwężanie: na początku rzędu prawej strony 1 prawe i przeciągnięcie, a na końcu 2 razem na prawo i 1 prawe. Linie układają się wzdłuż brzegu.', s: ['...|||||...', '...|/|s|...', '..|/|||s|..', '.|/|||||s|.', '|/|||||||s|'], tp: true, bezDzianiny: true },
    { t: 'Im częściej powtarzasz zwężanie, tym mocniejszy skos. Co drugi rząd daje wyraźny skos, a co czwarty łagodny.' }], rada: 'Chcesz poszerzać? W tych samych miejscach dodawaj oczka zamiast je ujmować.' },
  { id: 'skrocone-owijane', gr: 'ksztalt', nazwa: 'Rzędy skrócone z owijaniem', ang: 'wrap and turn, w&t', trud: 2, po: 'Wyższy kark swetra, skos ramion, wypukła pięta. W jednym miejscu dzianina robi się dłuższa.', kroki: [
    { t: 'Rząd skrócony to taki, którego nie kończysz. W pewnym miejscu zawracasz i dziergasz z powrotem.', r: 'skrocone' },
    { t: 'W miejscu zawrotu zdejmij następne oczko na prawy drut, jak do lewego. Przełóż nitkę na drugą stronę robótki, oddaj oczko na lewy drut i obróć robótkę. Oczko jest owinięte.' },
    { t: 'W kolejnych rzędach zawracaj wcześniej lub później, tak jak mówi wzór.' },
    { t: 'Gdy później trafisz na owinięte oczko, podnieś owijającą je nitkę na drut i przerób razem z oczkiem. Dziurka zniknie.' }], rada: 'W ściegu francuskim owinięć nie trzeba podnosić, bo chowają się w prążkach.', obok: ['skrocone-niemieckie'] },
  { id: 'skrocone-niemieckie', gr: 'ksztalt', nazwa: 'Niemieckie rzędy skrócone', ang: 'German short rows, double stitch', trud: 2, po: 'To samo co z owijaniem, ale szybciej i bez szukania owiniętych nitek.', kroki: [
    { t: 'Dojdź do miejsca zawrotu i obróć robótkę.', r: 'skrocone' },
    { t: 'Nitka ma być z przodu. Zdejmij pierwsze oczko na prawy drut jak do lewego.' },
    { t: 'Pociągnij nitkę mocno do góry, nad drutem i do tyłu. Oczko obróci się i na drucie widać dwie jego nogi. To oczko podwójne.' },
    { t: 'Dziergaj dalej. Przed oczkami prawymi nitka już jest z tyłu. Przed lewymi przełóż ją między drutami z powrotem do przodu.' },
    { t: 'Gdy wrócisz do oczka podwójnego, przerób obie jego nogi razem, jak jedno oczko.' }], rada: 'Oczko podwójne liczy się jako jedno. Jeśli wzór jest napisany na owijanie, przerób przed zawrotem jedno oczko więcej.', obok: ['skrocone-owijane'] },
  { id: 'raglan', gr: 'ksztalt', nazwa: 'Raglan od góry', ang: 'top-down raglan', trud: 2, po: 'Sweter bez szwów. Zaczynasz od szyi i możesz go przymierzać w trakcie.', kroki: [
    { t: 'Nabierz oczka na szyję i połącz w koło. Czterema znacznikami podziel je na tył, rękaw, przód i drugi rękaw.', r: 'raglan' },
    { t: 'Co drugie okrążenie dodaj po jednym oczku z obu stron każdego znacznika. Przybywa 8 oczek naraz.' },
    { t: 'Rób tak, aż linie dojdą do pach. Oczka rękawów przełóż na nitkę pomocniczą.' },
    { t: 'Pod pachami dobierz kilka oczek i dziergaj tułów w koło do dołu. Potem wróć do rękawów.' }], obok: ['nab-petelkowe', 'dodane-podnoszone', 'magic-loop'] },

  // ───── Okrążenia ─────
  { id: 'laczenie-w-kolo', gr: 'kolo', nazwa: 'Połączenie w koło', ang: 'join in the round', trud: 1, po: 'Pierwszy krok do czapki i komina.', kroki: [
    { t: 'Nabierz oczka na drut z żyłką. Obwód robótki powinien być trochę większy niż długość całego drutu z żyłką.' },
    { t: 'Rozłóż oczka tak, żeby brzeg nabrania był wszędzie u dołu i nigdzie nie skręcał się wokół żyłki.' },
    { t: 'Drut z nitką z kłębka trzymaj w prawej ręce. Załóż znacznik i przerób pierwsze oczko z lewego drutu. Nitkę dobrze dociągnij.' },
    { t: 'Dziergaj w kółko. Znacznik mówi, gdzie zaczyna się nowe okrążenie.' }], rada: 'Skręconego nabrania nie da się później rozkręcić. Sprawdź je jeszcze raz po pierwszym okrążeniu.' },
  { id: 'ponczosznicze', gr: 'kolo', nazwa: 'Druty pończosznicze', ang: 'double-pointed needles', trud: 2, po: 'Małe obwody: skarpetki, rękawiczki, czubek czapki.', kroki: [
    { t: 'Rozłóż oczka równo na trzech albo czterech drutach. Jeszcze jeden zostaje wolny.' },
    { t: 'Ułóż druty w trójkąt lub kwadrat. Brzeg nabrania ma być w środku, na dole.' },
    { t: 'Wolnym drutem przerób oczka z pierwszego drutu. Gdy się opróżni, staje się nowym wolnym drutem.' },
    { t: 'Pracujesz tylko dwoma drutami naraz. Pozostałe po prostu trzymają oczka.' }], rada: 'Na przejściach między drutami powstają luźne linie? Dociągaj drugie oczko na każdym drucie, a nie tylko pierwsze.', obok: ['magic-loop'] },
  { id: 'magic-loop', gr: 'kolo', nazwa: 'Magiczna pętla', ang: 'magic loop', trud: 2, po: 'Skarpetka lub rękaw na jednym długim drucie z żyłką.', kroki: [
    { t: 'Weź drut z żyłką długości 80–100 cm. Nabierz oczka i zsuń je na żyłkę.' },
    { t: 'Podziel oczka na pół i między połówkami wyciągnij pętlę z żyłki.', r: 'magicloop' },
    { t: 'Przednią połowę zsuń na lewy czubek. Tylna zostaje na żyłce, a prawy czubek jest wolny. Przerób przednią połowę.' },
    { t: 'Obróć robótkę. Przesuń czekające oczka na czubek, wyciągnij drugi koniec i przerób drugą połowę. To jedno okrążenie.' }], obok: ['ponczosznicze', 'nab-judy'] },
  { id: 'paski-w-kolo', gr: 'kolo', nazwa: 'Paski bez schodka', ang: 'jogless stripes', trud: 2, po: 'Okrążenie to spirala, więc przy zmianie koloru widać uskok. Tak go schowasz.', kroki: [
    { t: 'Zacznij nowy kolor i przerób nim całe pierwsze okrążenie.' },
    { t: 'Na początku drugiego okrążenia podnieś na lewy drut prawą nitkę oczka, które leży pod pierwszym oczkiem. Jest w starym kolorze.' },
    { t: 'Przerób ją razem z pierwszym oczkiem. Stary kolor podciąga się i uskok prawie znika.' }], rada: 'Tak samo rób przy każdej zmianie koloru.' , obok: ['paski'] },
  { id: 'pieta', gr: 'kolo', nazwa: 'Pięta z klapką i klinem', ang: 'heel flap and gusset', trud: 3, po: 'Klasyczna pięta skarpetki. Dobrze leży i długo się nie przeciera.', kroki: [
    { t: 'Skarpetka składa się z kilku prostych części. Przykład niżej jest na 60 oczek.', r: 'skarpeta' },
    { t: 'Klapka: na połowie oczek (30) rób 30 rzędów tam i z powrotem. Prawa strona: na zmianę zdejmij 1 i 1 prawe. Lewa strona: zdejmij 1, reszta na lewo.' },
    { t: 'Zakręt, rząd 1: 17 prawych, przeciągnięcie, 1 prawe i obróć. Rząd 2: zdejmij 1, 5 lewych, 2 razem na lewo, 1 lewe i obróć.' },
    { t: 'Dalej w każdym rzędzie dochodź do oczka przed przerwą. Oczka z obu stron przerwy przerób razem, zrób jeszcze 1 i obróć. Na końcu zostaje 18 oczek.' },
    { t: 'Klin: nabierz po 15 oczek z obu boków klapki i wróć do dziergania w koło. Co drugie okrążenie zmniejszaj po jednym oczku z każdej strony, aż znów będzie 60.' }], rada: 'Zdejmowane oczka na klapce tworzą grube, mocne żeberka. Ten sam ścieg jest wśród wzorów jako „Ścieg piętowy”.', wzory: ['pietowy', 'kuropatwa'], obok: ['palce'] },
  { id: 'palce', gr: 'kolo', nazwa: 'Czubek skarpetki', ang: 'wedge toe', trud: 2, po: 'Klinowe zakończenie skarpetki albo rękawiczki z jednym palcem.', kroki: [
    { t: 'Podziel oczka na wierzch i spód stopy, po tyle samo.' },
    { t: 'W okrążeniu ze zmniejszaniem na każdej połówce zrób: 1 prawe, przeciągnięcie, prawe aż do 3 ostatnich, 2 razem na prawo, 1 prawe. Ubywają 4 oczka.' },
    { t: 'Następne okrążenie zrób bez zmian. Powtarzaj oba, aż zostanie mniej więcej połowa oczek, a potem zmniejszaj w każdym okrążeniu.' },
    { t: 'Gdy zostanie po około 8 oczek na połówce, zszyj je igłą.' }], obok: ['zszywanie-oczek', 'pieta'] },
  { id: 'kciuk', gr: 'kolo', nazwa: 'Kciuk na nitce pomocniczej', ang: 'waste yarn thumb', trud: 2, po: 'Najprostszy kciuk w rękawiczce. Tak samo zrobisz kieszeń albo piętę dorabianą na końcu.', kroki: [
    { t: 'W miejscu na kciuk przerób kilka oczek (na przykład 8) krótką nitką w innym kolorze.' },
    { t: 'Przełóż te oczka z powrotem na lewy drut i przerób je jeszcze raz właściwą włóczką. Dziergaj dalej, jakby nic się nie stało.' },
    { t: 'Gdy rękawiczka jest gotowa, nałóż na druty oczka nad i pod kolorową nitką, a potem ją wypruj.' },
    { t: 'Masz otwór z żywymi oczkami. Dobierz po jednym lub dwóch oczkach po bokach, żeby nie było dziurek, i dziergaj kciuk w koło.' }], obok: ['kieszen', 'ponczosznicze'] },

  // ───── Faktury ─────
  { id: 'l-warkocze', gr: 'faktura', nazwa: 'Warkocze', ang: 'cables', trud: 2, po: 'Krzyżowanie grup oczek.', lekcja: 'warkocze' },
  { id: 'warkocz-bez-drutu', gr: 'faktura', nazwa: 'Warkocz bez drutu pomocniczego', ang: 'cabling without a cable needle', trud: 2, po: 'Szybsze krzyżowanie, gdy warkoczyków jest dużo.', kroki: [
    { t: 'Dwa oczka w prawo: przejdź przed pierwszym oczkiem, przerób drugie na prawo i nie zsuwaj go. Potem przerób pierwsze i zsuń oba razem.', s: ['-||--||-', '-R_--R_-', '-||--||-', '-R_--R_-'], tp: true },
    { t: 'Dwa oczka w lewo: przejdź za pierwszym oczkiem i przerób drugie za tylną nitkę. Potem przerób pierwsze normalnie i zsuń oba.' },
    { t: 'Szerszy warkocz: zsuń z drutu potrzebne oczka, przytrzymaj je palcami z przodu albo z tyłu, przełóż na lewy drut w nowej kolejności i przerób.' }], rada: 'Na wełnie puszczone oczka spokojnie poczekają. Na śliskiej bawełnie lepiej użyć drutu pomocniczego.', wzory: ['miniwarkocz', 'plaster', 'rogi'] },
  { id: 'patentowy', gr: 'faktura', nazwa: 'Ścieg patentowy (angielski)', ang: 'fisherman’s rib, brioche', trud: 2, po: 'Bardzo gruby, puszysty i rozciągliwy ściągacz, taki sam z obu stron. Szaliki i czapki.', kroki: [
    { t: 'Nabierz nieparzystą liczbę oczek. Pierwsze i ostatnie oczko każdego rzędu rób na prawo, to brzeg.' },
    { t: 'Ważny ruch, „zdejmij z narzutem”: przełóż nitkę do przodu, zdejmij oczko jak do lewego i poprowadź nitkę nad drutem do tyłu. Na drucie leży oczko, a na nim narzut.', r: 'patent' },
    { t: 'Rząd przygotowujący: po brzegu rób na zmianę 1 prawe i 1 zdjęte z narzutem. Przed brzegiem wypada 1 prawe.' },
    { t: 'Każdy następny rząd: oczko, na którym leży narzut, przerób razem z nim na prawo. Oczko bez narzutu zdejmij z narzutem.' },
    { t: 'Nie licz narzutów osobno. Oczko z narzutem to wciąż jedno oczko.' }], rada: 'Ten ścieg rozchodzi się na boki. Nabierz mniej oczek niż na zwykły ściągacz i weź cieńsze druty.', obok: ['zam-bardzo-elastyczne'] },
  { id: 'babelek', gr: 'faktura', nazwa: 'Bąbelek', ang: 'bobble', trud: 2, po: 'Wypukła kulka na gładkim tle.', kroki: [
    { t: 'W jedno oczko wrób 5: prawe, narzut, prawe, narzut, prawe. Dopiero teraz zsuń je z lewego drutu.' },
    { t: 'Obróć robótkę i przerób tylko te 5 oczek na lewo. Obróć i przerób je na prawo.' },
    { t: 'Obróć: 2 razem na lewo, 1 lewe, 2 razem na lewo. Zostają 3 oczka.' },
    { t: 'Obróć i przerób 3 razem ze środkowym na wierzchu. Znów jest jedno oczko, a z przodu kulka.', s: ['|||||||||', '||||b||||', '|||||||||'], tp: true }], rada: 'Następne oczko przerób ciasno. Bąbelek nie będzie wtedy uciekał na tył.', wzory: ['babelki'], obok: ['nupek'] },
  { id: 'nupek', gr: 'faktura', nazwa: 'Nupek', ang: 'nupp', trud: 3, po: 'Mały, miękki pączek z estońskich chust. Bez obracania robótki.', kroki: [
    { t: 'Po prawej stronie wrób w jedno oczko 7 oczek, bardzo luźno: na zmianę prawe i narzut, zakończ prawym.' },
    { t: 'W następnym rzędzie, po lewej stronie, przerób wszystkie 7 razem na lewo.' }], rada: 'Zbyt ciasne pętelki nie dadzą się przerobić razem. Wyciągnij każdą na około 1 cm.', obok: ['babelek'] },
  { id: 'wydluzone', gr: 'faktura', nazwa: 'Wydłużone oczka', ang: 'drop stitch, elongated stitch', trud: 1, po: 'Lekki, przewiewny pas długich oczek. Szal powstaje błyskawicznie.', kroki: [
    { t: 'Przerabiaj oczka prawe, ale przy każdym owiń nitkę wokół drutu dwa lub trzy razy zamiast raz.' },
    { t: 'W następnym rzędzie przerób z każdego oczka tylko jedną pętelkę, a dodatkowe puść. Oczko się wydłuży.', r: 'wydluzone' },
    { t: 'Po rzędzie lekko pociągnij robótkę w dół, żeby wszystkie oczka były równe. Potem zrób kilka rzędów ściegu francuskiego.' }] },
  { id: 'stokrotka', gr: 'faktura', nazwa: 'Gwiazdki', ang: 'star stitch, daisy stitch', trud: 2, po: 'Drobne kwiatki z trzech oczek. Gęsty ścieg na czapki i torebki.', kroki: [
    { t: 'Gwiazdki robi się w rzędach lewej strony. Rzędy prawej strony przerabia się zwyczajnie na prawo.' },
    { t: 'Przerób 3 oczka razem na lewo, ale nie zsuwaj ich z lewego drutu.' },
    { t: 'Zrób narzut i jeszcze raz przerób te same 3 oczka razem na lewo. Teraz je zsuń. Z trzech oczek znów są trzy.' },
    { t: 'Między gwiazdkami zrób 1 lewe. W następnym rzędzie z gwiazdkami przesuń wszystko o 2 oczka.' }], rada: 'Dziergaj luźno, bo dwa razy wbijasz się w te same oczka.' },
  { id: 'maliny-t', gr: 'faktura', nazwa: 'Maliny', ang: 'trinity stitch, blackberry stitch', trud: 2, po: 'Powierzchnia z równych, okrągłych grudek. Swetry i czapki.', kroki: [
    { t: 'Zasada jest prosta: z jednego oczka robisz trzy, a obok trzy przerabiasz razem. Liczba oczek się nie zmienia.' },
    { t: 'Rzędy prawej strony: wszystko na lewo.' },
    { t: 'Rzędy lewej strony: na zmianę 3 oczka z jednego i 3 razem na lewo. Następnym razem odwrotnie, żeby grudki ułożyły się jak cegły.' }], wzory: ['maliny'] },
  { id: 'zakladka', gr: 'faktura', nazwa: 'Zakładka', ang: 'welt, tuck', trud: 2, po: 'Wypukły wałek w poprzek robótki. Ozdoba albo tunel na gumkę.', kroki: [
    { t: 'Zrób kilka rzędów ściegiem pończoszniczym, na przykład 6. Mogą być w innym kolorze.' },
    { t: 'Po lewej stronie znajdź supełki z rzędu, od którego zakładka ma się zacząć.' },
    { t: 'W rzędzie prawej strony podnieś taki supełek na lewy drut i przerób razem z oczkiem, które jest dokładnie nad nim.' },
    { t: 'Zrób tak z każdym oczkiem. Dzianina składa się i powstaje wałek.' }], rada: 'Zanim zaczniesz, przewlecz przez dolny rząd supełków cienką nitkę. Łatwiej trafisz we właściwe miejsca.' },
  { id: 'zbierane', gr: 'faktura', nazwa: 'Oczka zebrane nitką', ang: 'smocking, wrapped stitches', trud: 2, po: 'Ściągacz związany w plaster miodu, jak marszczenie na sukience.', kroki: [
    { t: 'Zrób kilka rzędów ściągacza 2 × 2.' },
    { t: 'Zdejmij na drut pomocniczy 6 oczek: 2 prawe, 2 lewe, 2 prawe. Owiń je nitką dwa razy i lekko ściągnij.' },
    { t: 'Przerób je z drutu pomocniczego tak, jak wyglądają.' },
    { t: 'Po kolejnych 4–6 rzędach zbierz sąsiednie grupy, przesunięte o połowę.' }], wzory: ['sciagacz2'] },
  { id: 'petelki', gr: 'faktura', nazwa: 'Futerko z pętelek', ang: 'loop stitch', trud: 2, po: 'Grzywa maskotki, kołnierz, dywanik.', kroki: [
    { t: 'Rób to w rzędach prawej strony. Przerób oczko na prawo, ale nie zsuwaj go z lewego drutu.' },
    { t: 'Przełóż nitkę między drutami do przodu, owiń nią kciuk i przełóż z powrotem do tyłu.' },
    { t: 'Przerób to samo oczko jeszcze raz, dopiero teraz je zsuń i wyjmij kciuk z pętelki.' },
    { t: 'Na prawym drucie są dwa oczka. Pierwsze przełóż nad drugim. Pętelka jest zabezpieczona.' }], rada: 'Między rzędami pętelek zrób jeden zwykły rząd na lewo.' },
  { id: 'koraliki', gr: 'faktura', nazwa: 'Wplatanie koralików', ang: 'beading with a crochet hook', trud: 2, po: 'Błyszczące punkty na chuście, bez nawlekania wszystkich koralików z góry.', kroki: [
    { t: 'Nabij koralik na bardzo cienkie szydełko.' },
    { t: 'Złap szydełkiem oczko z lewego drutu i zsuń na nie koralik.' },
    { t: 'Odłóż oczko na lewy drut i przerób je na prawo. Koralik siedzi u jego podstawy.' }], rada: 'Sprawdź wcześniej, czy przez dziurkę koralika przejdzie podwójna nitka.' },
  { id: 'sznurek', gr: 'faktura', nazwa: 'Dziergany sznurek', ang: 'i-cord', trud: 1, po: 'Okrągły sznurek na troczki, uszy torby i rączki maskotek.', kroki: [
    { t: 'Na krótki drut ostry z obu stron nabierz 3–5 oczek i przerób je na prawo.' },
    { t: 'Nie obracaj robótki. Przesuń oczka na drugi koniec drutu. Nitka zwisa teraz z ostatniego oczka.', r: 'sznurek' },
    { t: 'Poprowadź nitkę z tyłu, dobrze ją dociągnij i znów przerób wszystkie oczka na prawo.' },
    { t: 'Po kilku takich rzędach pociągnij sznurek w dół. Szczelina z tyłu się zamknie.' }], obok: ['brzeg-sznurek', 'zam-sznurek'] },
  { id: 'entrelac', gr: 'faktura', nazwa: 'Plecione kwadraty', ang: 'entrelac', trud: 3, po: 'Dzianina wygląda jak spleciona ze skośnych pasków, a robi się ją jednym ciągiem.', kroki: [
    { t: 'Całość to małe prostokąty. Każdy następny wyrasta z boku poprzedniego.', r: 'entrelac' },
    { t: 'Trójkąty na dole (rząd 1): przerób 2 oczka i zawróć, potem 3 i zawróć, i tak dalej, aż w trójkącie będzie na przykład 6. Obok zacznij następny.' },
    { t: 'Prostokąty (rząd 2): z boku trójkąta nabierz 6 oczek. Dziergaj je tam i z powrotem.' },
    { t: 'Na końcu co drugiego rzędu przerób ostatnie oczko prostokąta razem z pierwszym czekającym oczkiem sąsiada. Gdy zużyjesz wszystkie 6 czekających, prostokąt jest gotowy.' },
    { t: 'Następny rząd pochylaj w drugą stronę. Na bokach i na górze zrób trójkąty, żeby brzegi były proste.' }], rada: 'Zacznij od wełny farbowanej w długie pasma kolorów. Każdy prostokąt sam dostanie inny odcień.', obok: ['nabieranie-z-brzegu', 'skrocone-owijane'] },

  // ───── Kolor ─────
  { id: 'l-kolory', gr: 'kolor', nazwa: 'Żakard i intarsja', ang: 'stranded, intarsia', trud: 2, po: 'Podstawy wzorów kolorowych.', lekcja: 'kolory' },
  { id: 'paski', gr: 'kolor', nazwa: 'Paski', ang: 'stripes', trud: 1, po: 'Najprostszy sposób na kolor. Jedna nitka w rzędzie.', kroki: [
    { t: 'Kolor zmieniaj na początku rzędu prawej strony. Nową nitkę po prostu zacznij przerabiać, a koniec zostaw na 15 cm.' },
    { t: 'Przy wąskich paskach o parzystej liczbie rzędów nie ucinaj nitki. Zostaw ją z boku, aż znów będzie potrzebna.' },
    { t: 'Gdy pasek ma więcej niż 4 rzędy, co drugi rząd skrzyżuj obie nitki na brzegu. Nie zostanie tam długa pętla.' }], rada: 'Po lewej stronie zmiana koloru daje kropkowaną linię. W ściągaczu przerób pierwszy rząd nowego koloru na prawo, a przejście będzie czyste.', wzory: ['sciagacz2'], obok: ['paski-w-kolo'] },
  { id: 'lapanie-nitek', gr: 'kolor', nazwa: 'Łapanie długich nitek', ang: 'catching floats', trud: 2, po: 'W żakardzie nitka z tyłu nie może wisieć na długości wielu oczek.', kroki: [
    { t: 'Zrób 3–4 oczka jednym kolorem.' },
    { t: 'Przed następnym oczkiem połóż nieużywaną nitkę na tej, którą dziergasz, i przerób oczko jak zwykle. Luźna nitka zostaje przytrzymana z tyłu.' },
    { t: 'Przy kolejnym oczku wróć nitkami na swoje miejsca. Rób tak co 3–5 oczek.', r: 'lapanie' }], rada: 'W kolejnych rzędach łap w innych miejscach. Złapane jedno nad drugim mogą prześwitywać z przodu.', wzory: ['gwiazda', 'sniezynka'] },
  { id: 'mozaika', gr: 'kolor', nazwa: 'Mozaika', ang: 'mosaic knitting', trud: 2, po: 'Dwukolorowy wzór, choć w każdym rzędzie używasz tylko jednej nitki.', kroki: [
    { t: 'Każdy kolor dostaje na zmianę po dwa rzędy: tam i z powrotem. Drugi kolor czeka z boku.' },
    { t: 'Na schemacie jeden wiersz to te dwa rzędy. W danym wierszu przerabiasz tylko kratki aktualnego koloru.' },
    { t: 'Kratki drugiego koloru zdejmujesz bez przerabiania, jak do lewego. Po prawej stronie trzymaj nitkę z tyłu, po lewej z przodu.' },
    { t: 'W drodze powrotnej powtarzasz to samo: przerobione przerób na lewo, zdjęte zdejmij.' }], rada: 'Aplikacja wypisuje, co przerobić, a co zdjąć. Zdejmowane oczka ściągają dzianinę, więc dziergaj luźno.', wzory: ['moz-cegielki', 'moz-labirynt', 'moz-meander'] },
  { id: 'haft', gr: 'kolor', nazwa: 'Haft na oczkach', ang: 'duplicate stitch, Swiss darning', trud: 1, po: 'Mały kolorowy motyw dodany na gotowej dzianinie. Umie też zakryć przetarcie albo błąd w żakardzie.', kroki: [
    { t: 'Nawlecz igłę włóczką tej samej grubości. Wyjdź na prawą stronę u dołu wybranego oczka V.' },
    { t: 'Przełóż igłę za obiema nogami oczka, które jest wyżej.', r: 'haft' },
    { t: 'Wróć igłą w to samo miejsce u dołu. Kolorowe V przykryło stare.' },
    { t: 'Przejdź do następnego oczka według schematu kolorowego. Nie zaciągaj nitki.' }], wzory: ['serduszka', 'kotek'] },
  { id: 'sciagacz-dwukolorowy', gr: 'kolor', nazwa: 'Ściągacz dwukolorowy', ang: 'corrugated ribbing', trud: 2, po: 'Kolorowy dół swetra albo czapki w stylu Fair Isle.', kroki: [
    { t: 'Przerabiaj prawe jednym kolorem, a lewe drugim. Najłatwiej w okrążeniach, bo ciągle widzisz przód.' },
    { t: 'Zanim zrobisz lewe, przełóż jego nitkę do przodu. Zaraz po nim odłóż ją do tyłu.' },
    { t: 'Obie nitki biegną zawsze po lewej stronie robótki. Z przodu widać czyste kolorowe prążki.' }], rada: 'Taki ściągacz jest gruby, ale słabo się rozciąga. Nie nabieraj na niego mniej oczek niż na resztę.' },
  { id: 'dwustronna', gr: 'kolor', nazwa: 'Dzianina dwustronna', ang: 'double knitting', trud: 3, po: 'Dwie warstwy naraz. Obie strony są gładkie, a kolory na odwrocie są zamienione. Grube szaliki i podkładki.', kroki: [
    { t: 'Każda kratka schematu to para oczek: prawe dla warstwy z przodu i lewe dla warstwy z tyłu.', r: 'dwustronna' },
    { t: 'Oczko prawe: obie nitki z tyłu, przerób na prawo kolorem, który ma być z przodu.' },
    { t: 'Oczko lewe: obie nitki z przodu, przerób na lewo drugim kolorem.' },
    { t: 'Rób tak na zmianę do końca rzędu. Żeby na danej kratce zamienić kolory, w tej parze użyj ich odwrotnie.' },
    { t: 'Na początku rzędu skrzyżuj nitki. Bez tego warstwy rozejdą się na brzegu jak kieszeń.' }], rada: 'Oczek na drucie jest dwa razy więcej niż kratek w schemacie. Weź druty o jeden numer cieńsze.', wzory: ['serduszka', 'szachownica'] },
  { id: 'steek', gr: 'kolor', nazwa: 'Rozcinanie dzianiny', ang: 'steek', trud: 3, po: 'Rozpinany sweter w żakard zrobiony wygodnie w koło, a potem przecięty z przodu.', kroki: [
    { t: 'W miejscu przyszłego rozcięcia dodaj 5–7 oczek więcej. To mostek, który później się schowa.' },
    { t: 'Po obu stronach środkowej kolumny mostka wzmocnij oczka szydełkiem albo gęstym szwem na maszynie.', r: 'steek' },
    { t: 'Przetnij ostrożnie między wzmocnieniami, dokładnie przez środek.' },
    { t: 'Z brzegu nabierz oczka na plisę, a resztę mostka podszyj od lewej strony.' }], rada: 'Rób to tylko na wełnie, która się filcuje. Bawełna i wełna typu superwash mogą się spruć. Najpierw przetnij próbkę, bo tego nie da się cofnąć.', obok: ['nabieranie-z-brzegu'] },

  // ───── Wykończenie ─────
  { id: 'l-proba', gr: 'finisz', nazwa: 'Próbka', ang: 'gauge swatch', trud: 1, po: 'Żeby rozmiar się zgadzał.', lekcja: 'proba' },
  { id: 'l-bledy', gr: 'finisz', nazwa: 'Naprawianie błędów', ang: 'fixing mistakes', trud: 1, po: 'Spuszczone oczko, prucie i nitka ratunkowa.', lekcja: 'bledy' },
  { id: 'l-blokowanie', gr: 'finisz', nazwa: 'Blokowanie', ang: 'blocking', trud: 1, po: 'Moczenie i rozpinanie na końcu pracy.', lekcja: 'blokowanie' },
  { id: 'chowanie', gr: 'finisz', nazwa: 'Chowanie nitek', ang: 'weaving in ends', trud: 1, po: 'Końcówki, które nie wyjdą po pierwszym praniu.', kroki: [
    { t: 'Zostawiaj końce długie na co najmniej 15 cm.' },
    { t: 'Nawlecz igłę i po lewej stronie prowadź nitkę wzdłuż supełków, powtarzając ich falisty ślad, na długości 4–5 cm.', r: 'chowanie' },
    { t: 'Zawróć i poprowadź ją kawałek w przeciwną stronę, o rząd wyżej.' },
    { t: 'Naciągnij dzianinę we wszystkie strony i dopiero wtedy utnij resztę.' }], rada: 'Każdy kolor chowaj w polu tego samego koloru.' },
  { id: 'laczenie-nitek', gr: 'finisz', nazwa: 'Łączenie nitek bez supła', ang: 'spit splice, Russian join', trud: 1, po: 'Skończył się kłębek w środku rzędu? Połącz nitki tak, żeby nie było co chować.', kroki: [
    { t: 'Na sfilcowanie: rozdziel oba końce na długości 5 cm, połóż na siebie, zwilż i energicznie pocieraj w dłoniach, aż się zrosną. Działa tylko na zwykłej wełnie, nie na superwash, bawełnie i akrylu.' },
    { t: 'Rosyjskie: przełóż końce przez siebie jak dwa haczyki. Każdy koniec igłą wsuń z powrotem w środek jego własnej nitki, na kilka centymetrów.', r: 'rosyjskie' },
    { t: 'Pociągnij za obie strony, wygładź i utnij wystające resztki.' }], rada: 'Dwa kłębki różnych kolorów łącz drugim sposobem. Miejsce zmiany koloru będzie dokładne.' },
  { id: 'dziurka-prosta', gr: 'finisz', nazwa: 'Mała dziurka na guzik', ang: 'yarn over buttonhole', trud: 1, po: 'Ubranka dziecięce i małe guziki.', kroki: [
    { t: 'W miejscu dziurki zrób 2 oczka razem na prawo i narzut.', s: ['|||||||', '||/o|||', '|||||||'], tp: true },
    { t: 'W następnym rzędzie przerób narzut jak zwykłe oczko. Dziurka jest gotowa.' }], rada: 'Guziki kup przed zrobieniem dziurek. Dopasowanie w drugą stronę jest dużo trudniejsze.', obok: ['dziurka-jednorzedowa'], wzory: ['dziurki'] },
  { id: 'dziurka-jednorzedowa', gr: 'finisz', nazwa: 'Mocna dziurka w jednym rzędzie', ang: 'one-row buttonhole', trud: 2, po: 'Sweter i płaszcz. Brzeg dziurki się nie rozciąga i nie wymaga obszywania.', kroki: [
    { t: 'Przełóż nitkę do przodu, zdejmij 1 oczko jak do lewego i przełóż nitkę do tyłu. Zostaw ją tam.', r: 'guzik' },
    { t: 'Zdejmij następne oczko i przełóż nad nim poprzednie. Jedno oczko jest zamknięte bez użycia nitki. Powtórz, aż dziurka będzie miała szerokość guzika. Ostatnie oczko oddaj na lewy drut.' },
    { t: 'Obróć robótkę. Dobierz oczka sposobem sznurkowym: o jedno więcej, niż było zamkniętych.' },
    { t: 'Obróć z powrotem. Zdejmij 1 oczko z lewego drutu na prawy, przełóż nad nim ostatnie dobrane i dociągnij. Dalej rób według wzoru.' }], rada: 'Dziurka ma być trochę mniejsza niż guzik, bo dzianina i tak się rozciąga.', obok: ['nab-kablowe', 'dziurka-prosta'] },
  { id: 'kieszen', gr: 'finisz', nazwa: 'Kieszeń dorabiana na końcu', ang: 'afterthought pocket', trud: 2, po: 'Najpierw cały sweter, potem przymiarka i decyzja, gdzie ma być kieszeń.', kroki: [
    { t: 'Zaznacz miejsce i nabierz na dwa druty rząd oczek nad kieszenią i rząd pod nią. Między nimi zostaje jeden rząd.' },
    { t: 'Przetnij nitkę w środku tego jednego rzędu i wypruj ją w obie strony. Oczka są już bezpieczne na drutach.' },
    { t: 'Z dolnych oczek zrób kilka rzędów ściągacza, to brzeg kieszeni. Z górnych dziergaj worek w dół i przyszyj go od środka.' }], rada: 'Boisz się cięcia? Wrób w tym miejscu kolorową nitkę już w trakcie, tak jak przy kciuku.', obok: ['kciuk'] },
  { id: 'poprawka-w-pionie', gr: 'finisz', nazwa: 'Poprawka jednego oczka niżej', ang: 'ladder down', trud: 2, po: 'Pomylone oczko prawe z lewym kilka rzędów wcześniej. Nie trzeba pruć całości.', kroki: [
    { t: 'Dziergaj, aż dojdziesz do oczka dokładnie nad błędem.' },
    { t: 'Zsuń je z drutu i pozwól mu zjechać aż do pomyłki. Zostanie drabinka z nitek.', r: 'drabinka' },
    { t: 'Szydełkiem odbuduj oczka szczebelek po szczebelku. Na oczka prawe wkładaj szydełko od przodu, na lewe od tyłu.' },
    { t: 'Ostatnie oczko odłóż na lewy drut i przerób jak zwykle.' }], rada: 'Dobre dla oczek prawych i lewych. W ażurze lepiej pruć do nitki ratunkowej.' },
  { id: 'fredzle', gr: 'finisz', nazwa: 'Frędzle', ang: 'fringe', trud: 1, po: 'Proste wykończenie szalika.', kroki: [
    { t: 'Owiń włóczkę wokół kartonika o szerokości frędzli i przetnij wzdłuż jednego brzegu. Masz równe kawałki.' },
    { t: 'Złóż 2–4 nitki na pół. Szydełkiem przeciągnij zgięcie przez brzeg szalika.', r: 'fredzle' },
    { t: 'Przez powstałą pętlę przełóż końce i zaciągnij. Na koniec przytnij wszystko równo.' }] },
];

export const technikaId = (id) => TECHNIKI.find((t) => t.id === id);
/** Techniki, które przydają się przy danym wzorze. */
export const technikiWzoru = (id) => TECHNIKI.filter((t) => t.wzory?.includes(id));
