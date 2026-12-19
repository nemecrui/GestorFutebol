/* Service worker — Gestor de Futebol
   Network-first (fica sempre atualizado quando há net) com fallback à cache (funciona offline). */
const CACHE = "gestor-v30";
const CORE = [
  "./", "./index.html", "./engine.js", "./ui.js", "./data.js", "./plantel.js",
  "./leagues.js", "./relato.js", "./relato_anim.js", "./avatar.js", "./chars.js", "./momentos.js", "./media.js", "./feedback.js", "./minipitch.js", "./newspaper.js", "./player_card.js", "./matchcards.js", "./cloud.js",
  "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png",
  "./apple-touch-icon.png", "./favicon-32.png"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (new URL(req.url).origin !== self.location.origin) return;   // outros sites (nuvem, estatísticas) não passam pela cache
  e.respondWith(
    fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match("./index.html")))
  );
});
