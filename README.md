# Druty

Aplikacja na telefon (PWA), która zamienia zdjęcie w schemat na druty albo szydełko. Działa w przeglądarce, bez serwera i po pierwszym otwarciu bez internetu.

## Uruchomienie na komputerze
1. Zainstaluj [Node.js](https://nodejs.org) (jeśli jeszcze go nie ma).
2. Kliknij dwa razy `start.bat`. Otworzy się http://localhost:8910.

Na telefon trafia przez GitHub Pages: patrz [PUBLIKACJA.md](PUBLIKACJA.md).

## Co gdzie jest
| Folder | Zawartość |
|---|---|
| `js/model` | schemat, szydełko (rzędy, liczenie oczek, układ rysunku), symbole, rachunek oczek, opis słowny, rozmiar robótki |
| `js/obraz` | analiza zdjęć: kolory, perspektywa, dziurki, faktura, czytanie narysowanych schematów; `robotnik.js` liczy w tle |
| `js/ui` | ekrany, edytor, tryb dziergania, rysowanie |
| `js/dane` | wzory, techniki w grupach, lekcje, rysunki, słownik |
| `js/ai.js` | nieobowiązkowa pomoc AI z własnym kluczem |
| `narzedzia` | serwer lokalny, lista plików offline, ikony |
| `tests` | testy |

## Po każdej zmianie
```
node narzedzia/lista-plikow.mjs
npm test
npm run test:ui
```
Pierwsze polecenie odświeża listę plików i numer wersji w `sw.js`. Bez niego telefon może pokazywać starą wersję.
