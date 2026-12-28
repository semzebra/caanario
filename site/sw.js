// O app já morou na raiz do domínio. Este arquivo substitui o service worker daquela época,
// apaga o cache dele e sai de cena. Os dados do app (figuras, vozes, código) não são tocados.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const scope = self.registration.scope;
      for (const name of await caches.keys()) {
        if (name.startsWith('workbox-') && name.endsWith(scope)) await caches.delete(name);
      }
      await self.clients.claim();
      const windows = await self.clients.matchAll({ type: 'window' });
      await self.registration.unregister();
      for (const client of windows) client.navigate(client.url).catch(() => {});
    })(),
  );
});
