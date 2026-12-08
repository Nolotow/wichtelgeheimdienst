// WWG: network-only service worker. Never store case data in Cache Storage.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request, {cache: 'no-store'}).catch(() => new Response(
    '<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>WWG – Verbindung unterbrochen</title><body style="background:#000;color:#fff;font:18px system-ui;padding:2rem"><h1>WWG</h1><p>Keine Verbindung zur Zentralen Dienststelle. Bitte stellen Sie die Internetverbindung wieder her.</p><a style="color:#e6c778" href="/">Erneut verbinden</a></body></html>',
    {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
});

self.addEventListener('push', event => {
  let m = {}; try { m = event.data?.json() || {}; } catch {}
  event.waitUntil(self.registration.showNotification(m.title || 'WWG', {
    body: m.body || '', icon: '/assets/pwa/icon-192.png',
    tag: m.id || undefined, data: {url: '/'}
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const url = new URL('/', self.location.origin).href;
    const windows = await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const existing = windows.find(c => c.url === url);
    if (existing) return existing.focus();
    return self.clients.openWindow(url);
  })());
});
