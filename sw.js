// Dzięki temu plikowi aplikacja działa bez internetu.
// Listę i numer wersji wpisuje program narzedzia/lista-plikow.mjs – nie zmieniaj ich ręcznie.
const WERSJA = 'druty-d280d88072';
const PLIKI = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'ikony/ikona-192.png',
  'ikony/ikona-512.png',
  'ikony/ikona-maska-512.png',
  'ikony/ikona.svg',
  'js/ai.js',
  'js/app.js',
  'js/dane/lekcje-szydelko.js',
  'js/dane/lekcje.js',
  'js/dane/rysunki-szydelko.js',
  'js/dane/rysunki-techniki.js',
  'js/dane/rysunki.js',
  'js/dane/slownik.js',
  'js/dane/techniki.js',
  'js/dane/wzory-nowe.js',
  'js/dane/wzory-szydelko.js',
  'js/dane/wzory.js',
  'js/eksport.js',
  'js/magazyn.js',
  'js/model/instrukcje.js',
  'js/model/rowno.js',
  'js/model/rozmiar.js',
  'js/model/schemat.js',
  'js/model/symbole.js',
  'js/model/szydelko.js',
  'js/obraz/analiza-zdjecia.js',
  'js/obraz/analiza.js',
  'js/obraz/czytaj-schemat.js',
  'js/obraz/czytaj-szydelko.js',
  'js/obraz/dzianina.js',
  'js/obraz/fizyka.js',
  'js/obraz/geometria.js',
  'js/obraz/kolor.js',
  'js/obraz/kolumny.js',
  'js/obraz/licz.js',
  'js/obraz/logika.js',
  'js/obraz/motyw-faktury.js',
  'js/obraz/motyw.js',
  'js/obraz/podobne.js',
  'js/obraz/porownaj-wzory.js',
  'js/obraz/powtorzenie.js',
  'js/obraz/robotnik.js',
  'js/ui/azur.js',
  'js/ui/dom.js',
  'js/ui/dziergaj.js',
  'js/ui/edytor.js',
  'js/ui/kadr.js',
  'js/ui/kurs.js',
  'js/ui/nowy.js',
  'js/ui/odczyt.js',
  'js/ui/okrazenia.js',
  'js/ui/propozycja.js',
  'js/ui/rozmiar.js',
  'js/ui/rysuj.js',
  'js/ui/start.js',
  'js/ui/szydelko-foto.js',
  'js/ui/szydelko-rys.js',
  'js/ui/szydelko.js',
  'js/ui/techniki.js',
  'js/ui/wzory.js',
];
self.addEventListener('install', (e) => e.waitUntil(caches.open(WERSJA).then((c) => c.addAll(PLIKI.map((p) => new Request(p, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('druty-') && n !== WERSJA).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
// Najpierw internet (świeża wersja), a gdy go nie ma lub jest bardzo wolny – kopia z telefonu.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(WERSJA), kopia = await c.match(e.request, { ignoreSearch: true }) ?? (e.request.mode === 'navigate' ? await c.match('index.html') : undefined);
    const siec = fetch(e.request).then((o) => { if (o.ok) e.waitUntil(c.put(e.request, o.clone())); return o; });
    if (!kopia) return siec; siec.catch(() => {});
    return Promise.race([siec.then((o) => (o.ok ? o : kopia), () => kopia), new Promise((r) => setTimeout(() => r(kopia), 2500))]);
  })());
});
