// NOISE DOJO Service Worker：アプリ本体をキャッシュして、オフラインでも開けるようにする
const CACHE = "noise-dojo-v2";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./sounds/pencil.mp3", "./sounds/pen.mp3", "./sounds/sharp.mp3", "./sounds/cough.mp3", "./sounds/sneeze.mp3", "./sounds/sniff.mp3", "./sounds/page.mp3", "./sounds/chair.mp3", "./sounds/eraser.mp3", "./sounds/foot.mp3", "./sounds/sigh.mp3", "./sounds/whisper.mp3"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put("./index.html", cp)); return res; })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return res;
  })));
});
