// Permet de jouer sans internet. Changer le numéro à chaque mise à jour du jeu.
const PREFIXE = "tortue-", CACHE = PREFIXE + "2";
const FICHIERS = ["./", "index.html", "style.css", "anecdotes.css", "amis2.css", "dessins.js", "images2.js", "anecdotes.js", "amis2.js", "donnees.js", "jeu.js", "plus.js", "voix.json", "voix-a.mp3", "voix-l.mp3", "voix-n.mp3", "voix-m.mp3",
  "police/andika-latin-400-normal.woff2", "police/andika-latin-700-normal.woff2", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS))); self.skipWaiting(); });
// n'efface que les anciennes versions de CE jeu : d'autres jeux partagent la même adresse
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith(PREFIXE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), garde = await c.match(e.request, { ignoreSearch: true });
    const reseau = fetch(e.request).then(r => { if (r.status === 200) e.waitUntil(c.put(e.request, r.clone())); return r; });
    // réseau d'abord pour recevoir les mises à jour ; la copie gardée sert si le réseau est absent ou trop lent
    if (!garde) return reseau.catch(async () => (e.request.mode === "navigate" && await c.match("index.html")) || Response.error());
    return Promise.race([reseau.then(r => r.ok ? r : garde).catch(() => garde), new Promise(r => setTimeout(r, 3000, garde))]);
  })());
});
