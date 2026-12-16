/* service worker پوسته پژوهش یار: فقط فایل‌های پوسته را کش می‌کند؛ اپ اصلی همیشه آخرین نسخه را از گوگل می‌گیرد */
const CACHE = 'pzyar-shell-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './maskable-192.png', './maskable-512.png', './apple-touch-icon.png', './favicon-32.png', './favicon-48.png', './offline.html', './config.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;            // اپ گوگل: بدون کش
  // صفحه اصلی و تنظیمات: اول شبکه (تا تغییرات فوری برسد)، در قطعی از کش
  if (e.request.mode === 'navigate' || url.pathname.endsWith('/config.json')) {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')).then(r => r || caches.match('./offline.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});

/* کلیک روی اعلان: پنجره اپ را جلو بیاور و صفحه مربوط را باز کن */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const link = (e.notification.data && e.notification.data.link) || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs[0];
    if (c) { c.postMessage({ type: 'pz-open', link }); return c.focus(); }
    return self.clients.openWindow('./');
  }));
});
