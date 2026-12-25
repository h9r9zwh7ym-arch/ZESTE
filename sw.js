// Zeste — service worker (repris d'ASCEN) : l'app s'ouvre instantanément, avec ou sans réseau.
// Stratégie « cache d'abord, mise à jour en arrière-plan » : la page s'ouvre depuis la copie locale,
// puis la dernière version est téléchargée discrètement. Si elle a changé, la page est prévenue
// (« Nouvelle version prête ») ; hors réseau, le téléchargement échoue en silence et rien ne casse.
const CACHE = "zeste-v46";
const CORE = ["./", "./index.html", "./apple-touch-icon.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// empreinte d'une réponse : ETag, sinon date de modification, sinon taille
const tag = r => r && (r.headers.get("etag") || r.headers.get("last-modified") || r.headers.get("content-length"));
// télécharge et met en cache ; prévient les pages ouvertes si le contenu a changé. id : la page qui est en train de s'ouvrir.
// Sur un téléphone lent, la nouvelle version arrive avant qu'elle existe : clients.get l'attend, matchAll ne la voit pas encore.
async function refresh(req, key, id) {
  const cache = await caches.open(CACHE);
  const res = await fetch(req, { cache: "no-cache" });
  if (!res || !res.ok) return res;
  const old = await cache.match(key);
  const oldTag = tag(old), newTag = tag(res);
  await cache.put(key, res.clone());
  if (old && oldTag && newTag && oldTag !== newTag) {
    const page = id ? await self.clients.get(id).catch(() => null) : null;
    const pages = new Map((await self.clients.matchAll({ type: "window" })).concat(page || []).map(c => [c.id, c]));
    pages.forEach(c => c.postMessage({ type: "zeste-updated" }));
  }
  return res;
}
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const nav = req.mode === "navigate";
  const key = nav ? "./index.html" : req;
  e.respondWith((async () => {
    const hit = await caches.match(key, { ignoreSearch: nav });
    const update = refresh(req, key, nav && e.resultingClientId).catch(() => null);
    if (hit) { e.waitUntil(update); return hit; }
    // premier lancement : réseau, avec la copie en cache en dernier recours
    const res = await update;
    return res || (await caches.match("./index.html")) || Response.error();
  })());
});
// la page demande une vérification (retour au premier plan) : on revérifie la page principale
self.addEventListener("message", e => {
  if (e.data && e.data.type === "zeste-check") e.waitUntil(refresh(new Request("./index.html"), "./index.html").catch(() => null));
});
