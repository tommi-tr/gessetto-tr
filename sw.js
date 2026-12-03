/* Gessetto: funziona anche senza internet dopo la prima apertura.
   Pagina: prima la versione in rete (cosi' gli aggiornamenti arrivano subito), se la rete tarda o manca
   quella salvata. Il resto: risposta subito dalla copia salvata, aggiornamento in background. */
var CACHE = 'gessetto-v3';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(new Promise(function (resolve) {
      var done = false;
      function fromCache(last) {
        caches.match('./index.html').then(function (hit) { if (!done && (hit || last)) { done = true; resolve(hit || Response.error()); } });
      }
      var t = setTimeout(function () { fromCache(false); }, 4000);
      fetch(req, { cache: 'no-cache' }).then(function (res) {
        if (res && res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put('./index.html', cp); }); if (!done) { done = true; clearTimeout(t); resolve(res); } }
        else { clearTimeout(t); caches.match('./index.html').then(function (hit) { if (!done) { done = true; resolve(hit || res); } }); }
      }, function () { clearTimeout(t); fromCache(true); });
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) { if (res && res.ok) c.put(req, res.clone()); return res; })['catch'](function () { return hit; });
      return hit || net;
    });
  }));
});
