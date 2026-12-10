/* 📲 v878 · mrarrieta.com como app (instalable). No guarda nada en caché: la plataforma siempre carga la versión más reciente.
   Aquí llegarán después los avisos (notificaciones) de la Etapa 2. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
