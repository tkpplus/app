// La versión anterior del sitio registró un service worker. Este se da de baja solo.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.registration.unregister()));
