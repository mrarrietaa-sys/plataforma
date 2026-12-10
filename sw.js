/* 📲 v884 · mrarrieta.com como app (instalable). No guarda nada en caché: la plataforma siempre carga la versión más reciente.
   🔔 Avisos (Etapa 2): muestra el aviso que envía el servidor y, al tocarlo, abre la plataforma. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let j = {}; try { j = e.data ? e.data.json() : {}; } catch (x) { try { j = { data: { body: e.data.text() } }; } catch (y) { } }
  const d = Object.assign({}, j.notification || {}, j.data || {});
  const title = d.title || 'mrarrieta.com';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || 'Tu lección de hoy te espera.',
    icon: 'app-icon-192.png?v=883', badge: 'app-icon-192.png?v=883',
    tag: d.tag || 'mra', renotify: false,
    data: { url: d.url || 'index.html?app=1' }
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || 'index.html?app=1', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((L) => {
    for (const c of L) { if (c.url.indexOf(self.registration.scope) === 0 && 'focus' in c) { try { c.navigate(url); } catch (x) { } return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
