/* Hanli Reel service worker: app turant cache se khule, naya version peeche se aaye */
const CACHE = "hanli-reel-v2";
const SHELL = ["./", "./manifest.json", "./icon-192.png", "./icon-512.png"];
const SDK = "https://www.gstatic.com/firebasejs/";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("hanli-reel-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const url = new URL(req.url);
  const sdk = req.url.startsWith(SDK);
  if (!sdk && url.origin !== self.location.origin) return;

  const nav = req.mode === "navigate";
  const key = nav ? url.origin + url.pathname : req;   /* ?r= / ?u= wale link bhi cache se khulen */

  const cached = caches.match(key);
  const fresh = cached.then((hit) => {
    if (hit && sdk) return null;                        /* Firebase ki version wali file badalti nahi */
    return fetch(req.url, sdk ? { mode: "cors" } : { cache: "no-cache" }).then((res) => {
      if (res && res.ok && !res.redirected) {
        const copy = res.clone();
        return caches.open(CACHE).then((c) => c.put(key, copy)).catch(() => {}).then(() => res);
      }
      return res;
    });
  });

  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(
    cached.then((hit) => hit || fresh.catch(() => (nav ? caches.match("./") : Response.error())))
  );
});
