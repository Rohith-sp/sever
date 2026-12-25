// Saves the whole game on the first visit. After that it opens from the phone, with or without a connection.
// VERSION is a fingerprint of the files, written by: node tests/check.mjs --stamp
// When it changes, players get the update the next time they open the game.
const VERSION = 'sever-8961dd8574';
const FILES = ['./', 'boot.js', 'style.css', 'game.js', 'gl.js', 'shaders.js', 'music.js', 'sfx.js', 'data.js', 'chaos.js', 'daily.js', 'card.js', 'lib/saira-600.woff2', 'lib/saira-800.woff2', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('sever-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
