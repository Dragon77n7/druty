# Wiedza o drutach użyta w aplikacji

Notatki własnymi słowami. Z podanych stron nie skopiowano tekstów, zdjęć ani schematów.

## Czytanie schematu
- Jedna kratka to jedno oczko, jeden wiersz to jeden rząd. Czyta się od dołu do góry.
- Rzędy prawej strony czyta się od prawej do lewej, rzędy lewej strony od lewej do prawej. W okrążeniach zawsze od prawej do lewej.
- Schemat pokazuje przód. Ten sam symbol w rzędzie lewej strony przerabia się odwrotnie: kreska to wtedy oczko lewe.
- W ażurach często rysuje się tylko rzędy nieparzyste, a powrotne przerabia na lewo.
- „Brak oczka” to pusta kratka, która wyrównuje rysunek, gdy zmienia się liczba oczek.
- Źródła: [Craft Yarn Council, symbole](https://www.craftyarncouncil.com/standards/knit-chart-symbols), [skróty](https://www.craftyarncouncil.com/standards/knitting-abbreviations), [gathered.how](https://www.gathered.how), [Purl Soho](https://www.purlsoho.com), [Brooklyn Tweed](https://www.brooklyntweed.com).

## Rachunek oczek
- Narzut dodaje jedno oczko, 2 razem zabiera jedno, 3 razem zabiera dwa. Jeśli szerokość ma zostać stała, te liczby muszą się w rzędzie znieść.
- Każdy rząd musi zużyć dokładnie tyle oczek, ile zostawił poprzedni. Na tej zasadzie działają ostrzeżenia i automatyczne poprawki.
- 2 razem na prawo pochyla się w prawo, przeciągnięcie i ssk w lewo, a s2kp układa się prosto.
- Warkocz: oczka trzymane z przodu idą w lewo, trzymane z tyłu w prawo.

## Próbka
- Oczko jest szersze niż wyższe. Typowo na 10 cm wypada 20 oczek i 28 rzędów, dlatego kratka nie jest kwadratem, a zdjęcie trzeba przeliczyć.
- Grubości włóczki i druty: [Craft Yarn Council](https://www.craftyarncouncil.com/standards/yarn-weight-system).

## Wzory kolorowe
- Żakard: zwykle dwa kolory w rzędzie, a nitki z tyłu mają być krótkie. Zalecana granica to 3–5 oczek; aplikacja ostrzega powyżej 5.
- Intarsja: osobny kłębek na każdą plamę.

## Początkujący
- Jasna, gładka włóczka średniej grubości, druty 4–5 mm, około 20 oczek na pierwszą próbkę.
- Błędy: spuszczone oczko ratuje się szydełkiem, a w ażurze pomaga nitka ratunkowa.

## Blokowanie
- Wełnę i ażur moczy się co najmniej 15 minut w letniej wodzie, odciska w ręczniku, rozpina nierdzewnymi szpilkami i zostawia do wyschnięcia.
- Akryl reaguje słabo. Używa się lekkiej pary bez dotykania żelazkiem, bo włókno się topi, a zmiana jest trwała. Źródła nie są tu zgodne, więc najpierw próbka.
- Źródła: [gathered.how](https://www.gathered.how/knitting-and-crochet/knitting/how-to-block-lace-knitting), [Knit Picks](https://tutorials.knitpicks.com/blocking-lace/), [LoveCrafts](https://www.lovecrafts.com/en-gb/c/article/how-to-block-your-knitting-and-crochet-projects), [Moogly](https://www.mooglyblog.com/steam-blocking-cotton-killing-acrylic/).

## Polskie nazwy
- Sprawdzane w słowniczkach: poranadzierganie.pl, wiolett.blogspot.com, maranciaki.pl.

## Rozpoznawanie dzianiny ze zdjęcia
- Naukowcy używają do tego sieci neuronowych uczonych na tysiącach próbek: [Neural Inverse Knitting](https://arxiv.org/abs/1902.02752) i nowsza praca [arXiv 2504.14007](https://arxiv.org/abs/2504.14007).
- Ta aplikacja nie ma takiej sieci. Szuka dziurek, zgaduje siatkę i dopasowuje zmniejszenia tak, żeby zgadzał się rachunek oczek.

- Kolejność pracy: wyrównanie światła → dziurki → rzędy i kolumny → szukanie powtórzeń → uśredniony motyw → „dzierganie na niby” (prosty model sprężynek sprawdza, który układ zmniejszeń wygina dzianinę tak jak na zdjęciu) → schemat.
- Przy fakturze (oczka prawe i lewe) aplikacja porównuje jasne i ciemne pola w kratkach, szuka motywu i podaje nazwę ściegu.

## Czytanie narysowanego schematu
- `js/obraz/czytaj-schemat.js` szuka linii kratek, dzieli kratki na grupy podobnych znaków i zgaduje znaczenie każdej grupy. Niepewne znaki dobiera tak, żeby w kolejnych rzędach zgadzała się liczba oczek. Znaczenie potwierdza człowiek, bo każdy autor rysuje znaki po swojemu.
- Schematy szydełkowe nie mają kratek. Czyta je osobna część programu, opisana niżej w „Szydełko”.

## Zmierzona trafność (26.12.2026)
Pomiar: `npm run test:zdjecia` i narzędzia w `tests/lokalne`. Cudze zdjęcia służą tylko do pomiaru na tym komputerze.

| Zadanie | Wynik |
|---|---|
| Schemat na kartce, ramka na rogach siatki | 512 z 512 znaków |
| Ten sam schemat, ramka krzywo ustawiona | 498 z 512 |
| Ten sam schemat, ramka znaleziona przez aplikację bez poprawek | 510 z 512, zostaje do obcięcia kolumna z numerami |
| Mały wydruk 31 × 15 | rozmiar dobry, wszystkie rodzaje znaków rozpoznane; rodzaj podwójnego zmniejszenia warto sprawdzić w legendzie |
| Własne schematy narysowane przez aplikację | 12 z 12 bez błędu; przy kratkach 17 punktów rozmiar bywa zły |
| Zielona dzianina: dziurki dokładnie na miejscu | 70% wskazanych, 68% prawdziwych |
| Zielona dzianina: dziurki z tolerancją jednego oczka | 96% |
| Zielona dzianina: wszystkie kratki | 67% (same oczka prawe dałyby 56%) |
| Zielona dzianina: zmniejszenia | około 24–32% |
| Fioletowa dzianina z zamkniętymi dziurkami | 0 z 10 wskazanych narzutów, tego aplikacja nie umie |

- Starsze liczby (50% i 73%) pochodziły z błędnego pomiaru: wzorzec miał źle ustawione powtórzenie.
- Schemat ze zdjęcia samej dzianiny to szkic. Wzorcowe schematy są tylko do dwóch zdjęć, więc na innych wynik może być gorszy albo lepszy.
- Zdjęcie `zrób` nie ma wzorca, więc trafności nie zmierzono. Zdjęcie ma podpis, że utworzyła je sztuczna inteligencja, więc taki wzór może nie dać się wydziergać.
- Na obrazach narysowanych przez samą aplikację wyniki są dużo lepsze (dziurki 100%), ale to łatwiejsze zadanie niż prawdziwe zdjęcie.

## Szydełko
- Oczka od najniższego: ścisłe, półsłupek, półsłupek nawijany, słupek, słupek podwójny, słupek potrójny. Każde owinięcie nitki przed wbiciem dodaje wysokość.
- Łańcuszek na początku rzędu: 1 przy półsłupkach (nie liczy się), 2 przy nawijanych, 3 przy słupkach, 4 przy podwójnych (zwykle liczy się jako pierwsze oczko).
- Nazwy bywają różne. Aplikacja używa nazw z polskiej Wikipedii (półsłupek = single crochet). Część tłumaczonych wzorów nazywa to samo „oczkiem ścisłym”. Nazwy amerykańskie i brytyjskie też są przesunięte o jedno oczko.
- Schemat czyta się od dołu, rząd 1 od prawej, następny od lewej. Dół znaku pokazuje miejsce wbicia. Znaki schodzące się na dole to kilka oczek w jednym, a schodzące się u góry to oczka przerobione razem.
- Filet: kratka to słupek i 2 oczka łańcuszka (pusta) albo 3 słupki (pełna). Szerokość: 3 × kratki + 1.
- Program najpierw szuka kółek łańcuszka (białe wnętrza o kształcie elipsy), potem prostych kresek z ukośnikami i krzyżyków, a na końcu układa znaki w rzędy od dołu.

### Zmierzona trafność czytania schematów szydełkowych (27.12.2026)
- Schematy narysowane przez aplikację, także małe, przekrzywione i z cieniem: 12 wzorów w 3 odmianach, wszystkie rzędy dobrze. To łatwe rysunki, bo program był na nich strojony.
- Prawdziwy schemat z internetu (6 rzędów): rzędy 1–4 dobrze. Wyżej autor zostawił na rysunku przerwę zamiast powtórzonych rzędów, więc dwa górne rzędy wymagają poprawki. Aplikacja o tym ostrzega.
- Mały zrzut ekranu ze znakiem wodnym na środku (10 rzędów, około 300 znaków): większość znaków znaleziona, ale w każdym rzędzie trzeba coś poprawić.
- Okrągłych serwetek i zdjęć samej robótki szydełkowej program nie czyta.

Źródło nazw: https://pl.wikipedia.org/wiki/Szyde%C5%82kowanie

### W okrążeniach
- Płaskie koło z półsłupków: 6 oczek na start i 6 więcej w każdym okrążeniu. Ze słupków: 12 i 12, bo słupek jest wyższy.
- Kula: tyle samo okrążeń z dodawaniem, prostych i ze zmniejszaniem. Czapka: koło do potrzebnego obwodu (około 3 cm mniej niż głowa), potem prosto.
- To przeliczenia dla przeciętnych oczek. Kto robi bardzo ciasno albo luźno, musi je dopasować do swojej próbki.

## Techniki na druty (27.12.2026)
- Katalog jest w `js/dane/techniki.js`: grupy, kroki, powiązane wzory i techniki. Opisy i rysunki są własne.
- Oczko podwójne w niemieckich rzędach skróconych: nitka z przodu, zdjąć jak do lewego, pociągnąć nitkę nad drutem do tyłu. Potem obie nogi przerabia się razem. Wzór pisany na owijanie wymaga jednego oczka więcej przed zawrotem.
- Zszywanie oczek: przód „prawe zsuń, lewe zostaw”, tył „lewe zsuń, prawe zostaw”.
- Pięta na 30 oczek: 17 prawych, przeciągnięcie, 1 prawe, a z powrotem 5 lewych, 2 razem na lewo, 1 lewe. Po zakręcie zostaje 18 oczek.
- Mozaika: jeden wiersz schematu to dwa rzędy jednym kolorem. Kratkę drugiego koloru zdejmuje się, więc pod nią musi być ten sam kolor. Aplikacja tego pilnuje.
- Rozcinać (steek) wolno tylko wełnę, która się filcuje.
- Źródła: [Garnstudio](https://www.garnstudio.com/videos.php?lang=pl), [gathered.how](https://www.gathered.how/knitting-and-crochet/knitting/how-to-graft-knitting-with-kitchener-stitch), [Interweave](https://interweave.com/article/knitting/how-to-knit-german-short-rows-make-double-stitch), [Knitty](https://knitty.com/ISSUEspring06/FEATmagiccaston.html), [Purl Soho](https://www.purlsoho.com/create/horizontal-one-row-buttonhole/), [Knotions](https://knotions.com/tutorial-mosaic-knitting-chart-how-to-read/), [Modern Daily Knitting](https://moderndailyknitting.com/?p=96666), [Nimble Needles](https://nimble-needles.com/stitches/how-to-double-knit-for-beginners/), [Kate Davies](https://katedaviesdesigns.com/2012/04/29/steeks-1-introduction).
