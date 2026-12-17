// Service worker: ưu tiên mạng (luôn lấy bản mới nhất khi online), mất mạng thì dùng bản đã lưu.
const C = 'vault-forex-v1';
const FILES = ['./', 'index.html', 'ethers.min.js', 'qrcode.min.js', 'jsqr.min.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(C).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return; // chỉ xử lý file của chính app
  e.respondWith(
    fetch(r, { cache: 'no-cache' })
      .then((res) => { if (res.ok) { const cp = res.clone(); caches.open(C).then((c) => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || caches.match('index.html')))
  );
});
