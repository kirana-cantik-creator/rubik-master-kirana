// Service worker RUBIK MASTER KIRANA: cache-first agar bisa offline.
// js/config.js milik pemilik repo (tidak ada di ZIP) dan tidak ikut di-cache awal, jadi boleh tidak ada.
// Naikkan VERSI setiap kali file game diubah.
const VERSI = 'rmk-v22';
const FILE = ['./', 'index.html', 'css/style.css', 'js/engine.js', 'js/app.js', 'lib/three.min.js',
  'manifest.json', 'icons/logo.webp', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(FILE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSI).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return; // permintaan ke server lain (Firebase) tidak disentuh
  if (u.pathname.endsWith('/config.js')) { e.respondWith(fetch(e.request).catch(() => caches.match(e.request))); return; }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
