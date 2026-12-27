# Jak opublikować aplikację za darmo i zainstalować ją na telefonie

## 1. Konto
Załóż konto na https://github.com. Repozytorium (miejsce na pliki) utworzy za Ciebie program z następnego kroku.

## 2. Wysłanie plików
Najprościej programem **GitHub Desktop** (https://desktop.github.com), bo sam pominie prywatne zdjęcia:
1. Zainstaluj go i zaloguj się.
2. Wybierz **File → Add local repository** i wskaż folder `C:\Gra\druty`.
3. Po lewej zobaczysz listę plików. **Sprawdź, że nie ma na niej folderów `przykład` i `zrób`.** Są tam zdjęcia do testów, w tym cudzy schemat.
4. Na dole wpisz „Pierwsza wersja” i kliknij **Commit to main**.
5. Kliknij **Publish repository**, w nazwie wpisz `druty`, odznacz **Keep this code private** i potwierdź.

Nie przeciągaj całego folderu na stronę GitHuba: wtedy zdjęcia też zostaną wysłane.

## 3. Włączenie strony
1. Na stronie repozytorium otwórz **Settings → Pages**.
2. W **Source** wybierz **Deploy from a branch**, niżej gałąź **main** i folder **/ (root)**. Kliknij **Save**.
3. Po kilku minutach pojawi się adres, na przykład `https://twoja-nazwa.github.io/druty/`.

## 4. Instalacja na Androidzie
1. Otwórz ten adres w **Chrome** na telefonie.
2. Poczekaj chwilę, aż strona się wczyta (wtedy zapisuje się kopia offline).
3. Dotknij menu **⋮** i wybierz **Dodaj do ekranu głównego** albo **Zainstaluj aplikację**.
4. Włącz tryb samolotowy i otwórz aplikację, żeby sprawdzić działanie bez internetu.

## 5. Nowa wersja
1. Uruchom w folderze `node narzedzia/lista-plikow.mjs`, a potem `npm test`.
2. W GitHub Desktop kliknij **Commit to main**, potem **Push origin**.
3. Na telefonie zamknij aplikację i otwórz ją ponownie przy włączonym internecie.

## Warto wiedzieć
- Projekty są tylko na telefonie. Kopię zrobisz w **Projekty → Zapisz kopię**.
- Klucza AI nie wpisuj nigdy do plików. Jest na niego miejsce w **Ustawieniach** aplikacji.
