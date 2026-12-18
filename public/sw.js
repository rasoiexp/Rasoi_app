const C = 'rxv6';
const A = [
  './', './index.html', './manifest.json', './data/rasoi-data.json',
  './food/roti.webp', './food/chili-chicken.webp', './food/chili-chicken-half.webp',
  './food/chicken-kasa.webp', './food/chicken-bharta.webp', './food/egg-curry.webp',
  './food/egg-tarka-full.webp', './food/egg-tarka-half.webp'
];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(A))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k))))
));
self.addEventListener('fetch', e => {
  // JSON data: network first (so menu/price edits show up), fall back to cache offline
  if (e.request.url.includes('/data/')) {
    e.respondWith(
      fetch(e.request)
        .then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; })
        .catch(() => caches.match(e.request))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
