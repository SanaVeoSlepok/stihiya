// Включает crossOriginIsolated (SharedArrayBuffer + 4 потока WebAssembly) на GitHub Pages
// с мягким режимом COEP: credentialless, чтобы не ломать Telegram Mini App и внешние ресурсы.
// v2027-01-01-dome-lens: принудительно обходим устаревший HTTP-кэш для HTML-навигации (cache: 'reload')
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (ev) => ev.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (ev) => {
  const req = ev.request;
  if (req.cache === 'only-if-cached' && req.mode !== 'same-origin') return;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isHtmlNav = req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html');

  ev.respondWith(
    fetch(req, isHtmlNav ? { cache: 'reload' } : undefined).then((res) => {
      if (!res || res.status === 0 || res.type === 'opaque') return res;
      const headers = new Headers(res.headers);
      headers.set('Cross-Origin-Opener-Policy', 'same-origin');
      headers.set('Cross-Origin-Embedder-Policy', 'credentialless');
      headers.set('Cross-Origin-Resource-Policy', 'cross-origin');
      return new Response(res.body, {
        status: res.status,
        statusText: res.statusText,
        headers
      });
    })
  );
});
