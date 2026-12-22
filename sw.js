// Permet de jouer sans internet. Changer le numéro à chaque mise à jour du jeu.
const PREFIXE = "tortue-", CACHE = PREFIXE + "7";
const FICHIERS = ["./", "index.html", "style.css", "anecdotes.css", "amis2.css", "dessins.js", "images2.js", "images3.js", "anecdotes.js", "amis2.js", "donnees.js", "jeu.js", "exercices.js", "plus.js", "voix.json", "voix-a.mp3", "voix-l.mp3", "voix-n.mp3", "voix-m.mp3",
  "police/andika-latin-400-normal.woff2", "police/andika-latin-700-normal.woff2", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
// tous les fichiers d'une version sont gardés ensemble : jamais de voix d'une version avec les textes d'une autre
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: "reload" }))))));
// n'efface que les anciennes versions de CE jeu : d'autres jeux partagent la même adresse
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith(PREFIXE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// copie gardée d'abord ; une nouvelle version se télécharge en arrière-plan et sert au lancement suivant
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), garde = await c.match(e.request, { ignoreSearch: true }); if (garde) return garde;
    try { const r = await fetch(e.request); if (r.ok && r.status === 200) e.waitUntil(c.put(e.request, r.clone())); return r; } // copie effacée par l'appareil : on la refait
    catch { return (e.request.mode === "navigate" && await c.match("index.html")) || Response.error(); }
  })());
});
