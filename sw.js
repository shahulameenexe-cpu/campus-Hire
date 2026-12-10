/* CampusHire service worker: app shell cached for offline use, API always network-first */
const CACHE = 'campushire-v1';
const SHELL = ['index.html', 'signup.html', 'login.html', 'job-details.html', 'saved.html', 'about.html', 'contact.html', 'privacy.html', 'offline.html',
  'css/style.css', 'js/data.js', 'js/shared.js', 'js/main.js', 'js/auth.js', 'js/job-details.js', 'js/saved.js', 'js/contact.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // API calls and other origins go straight to the network
  e.respondWith(
    fetch(req)
      .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('offline.html') : undefined)))
  );
});
