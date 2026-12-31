/* Celestial Oracle — offline cache (same-origin static assets only; no personal data is ever cached). */
const VERSION = 'co-v5';
const EXTRA = ['./manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

/**
 * Pre-cache the app shell AND every hashed Next.js asset referenced by the page, so the app opens offline
 * right after the very first visit (assets fetched before this worker took control are otherwise never cached).
 */
async function precacheShell() {
  const cache = await caches.open(VERSION);
  const shellUrl = new URL('./', self.location.href).href;
  const res = await fetch(shellUrl, { cache: 'reload' });
  const html = await res.clone().text();
  await cache.put(shellUrl, res);

  const urls = new Set(EXTRA.map((p) => new URL(p, self.location.href).href));
  const abs = /[^"'\s\\(]*_next\/static\/[^"'\s\\)]+\.(?:js|css|woff2?)/g;
  for (const m of html.match(abs) || []) {
    try {
      const u = new URL(m, self.location.origin);
      if (u.origin === self.location.origin) urls.add(u.href);
    } catch (e) {
      /* ignore malformed */
    }
  }
  const rel = /static\/(?:chunks|css|media)\/[^"'\s\\)]+\.(?:js|css|woff2?)/g;
  for (const m of html.match(rel) || []) {
    try {
      urls.add(new URL('./_next/' + m, self.location.href).href);
    } catch (e) {
      /* ignore */
    }
  }

  await Promise.allSettled(
    [...urls].slice(0, 80).map(async (u) => {
      const r = await fetch(u);
      if (r.ok) await cache.put(u, r);
    })
  );
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(precacheShell().catch(() => undefined));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.includes('/api/')) return;

  // Navigation: network first, fall back to the cached shell when offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./')))
    );
    return;
  }

  // Hashed Next.js assets: cache first.
  if (url.pathname.includes('/_next/static/')) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
            return res;
          })
      )
    );
    return;
  }

  // Everything else: stale-while-revalidate.
  event.respondWith(
    caches.match(req).then((hit) => {
      const network = fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => hit);
      return hit || network;
    })
  );
});
