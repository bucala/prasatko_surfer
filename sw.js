// Hra bez internetu. Uložená verzia sa otvára hneď a sama sa nikdy nevymení:
// novú stiahne až tlačidlo Aktualizovať (adresa s ?v=číslo).
// Výnimka: uložená verzia staršia ako MIN sa vymení na pozadí a spustí sa pri ďalšom otvorení hry.
// Otvorená stránka sa odtiaľto neobnovuje, prerušilo by to beh. MIN zvyšuj len pri vynútenej aktualizácii.
const MIN = 8;
const C = 'nufko', HOME = new URL('./', self.location).pathname;
const isPage = u => u.pathname === HOME || u.pathname === HOME + 'index.html';
const keep = async (key, req) => {
  const res = await fetch(req, { cache: 'reload' });
  if (res.ok) await (await caches.open(C)).put(key, res.clone());
  return res;
};
const verOf = async res => +((await res.clone().text()).slice(0, 255).match(/<html[^>]* data-v="(\d+)"/) || [])[1] || 0;
const first = async () => {
  const cache = await caches.open(C), old = await cache.match(HOME);
  if (old && await verOf(old) >= MIN) return;
  const res = await fetch(HOME + '?sw=' + Date.now(), { cache: 'reload' });
  // web ešte nemá novú verziu: inštalácia zlyhá a prehliadač ju skúsi nabudúce
  if (!res.ok || await verOf(res) < MIN) throw new Error('nova verzia este nie je na webe');
  await cache.put(HOME, res);
};
self.addEventListener('install', e => e.waitUntil(Promise.all([
  // nová hodnota v adrese obíde staré kópie v medzipamätiach
  first(),
  ...['manifest.webmanifest', 'icons/180.png', 'icons/192.png', 'icons/512.png'].map(f => keep(HOME + f, HOME + f))
]).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.searchParams.has('check')) return;
  const saved = () => caches.match(isPage(u) ? HOME : u.pathname, { cacheName: C });
  if (isPage(u) && e.request.mode === 'navigate') {
    if (u.searchParams.has('v')) e.respondWith(keep(HOME, u.href).catch(async () => await saved() || Response.error()));
    else e.respondWith(saved().then(r => r || keep(HOME, u.href)));
  } else if (/^(manifest\.webmanifest|icons\/)/.test(u.pathname.slice(HOME.length))) e.respondWith(saved().then(r => r || fetch(e.request)));
});
