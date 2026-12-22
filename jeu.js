"use strict";
// Cœur du jeu : son, scènes, lagon et les quatre jeux d'apprentissage. La suite est dans plus.js.
/* ───────── Outils ───────── */
const $ = (s, r = document) => r.querySelector(s);
const scene = $("#scene"), voile = $("#voile");
const alea = n => Math.floor(Math.random() * n), pige = a => a[alea(a.length)];
const melange = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = alea(i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const el = (html, parent) => { const t = document.createElement("template"); t.innerHTML = html.trim(); const e = t.content.firstChild; if (parent) parent.append(e); return e; };
const borne = (v, a, b) => Math.max(a, Math.min(b, v));

/* ───────── Contenu (voir donnees.js) ───────── */
const SYL = Object.fromEntries(Object.entries(DONNEES.mots).map(([m, d]) => [m, d[1]]));
const SONS = Object.fromEntries(Object.entries(DONNEES.mots).map(([m, d]) => [m, d[2].split("-")]));
const MOTS = Object.keys(SYL), IMAGES = MOTS.filter(m => m !== "JULINE"), AMIS = Object.keys(DONNEES.amis), COLLANTS = DONNEES.autocollants;
// le prénom de l'enfant, réglé dans le coin des parents. Le « mot » JULINE désigne partout ce prénom.
const propreNom = p => String(p ?? "").normalize("NFC").replace(/[’`]/g, "'").replace(/[^\p{L}' -]/gu, "").replace(/^[' -]+/, "").replace(/([' -])[' -]+/g, "$1").slice(0, 16);
const capitales = p => [...p.trim().toUpperCase().replace(/Œ/g, "OE").replace(/Æ/g, "AE").replace(/[' ]/g, "-")].map(c => /[A-ZÉÈÊËÂÎÏÔÇ-]/.test(c) ? c : c.normalize("NFD").replace(/[^A-Z]/g, "")).join("").replace(/^-+|-+$/g, "").slice(0, 18);
const ecrit = m => m === "JULINE" ? capitales(etat.prenom) || m : m;
const autreNom = () => ecrit("JULINE") !== "JULINE";
const titre = () => "La tortue " + (/^[aeiouàâéèêëîïôœ]/i.test(etat.prenom) ? "d'" : "de ") + etat.prenom.trim();
const nomAmi = a => DONNEES.amis[a][0].replace(/^(le |la |l')/, "");
// un dessin, avec les couleurs que l'enfant lui a données dans l'atelier
const dessin = a => { const c = etat.coul[a]; let s = IMG[a](); if (c) s = s.replaceAll("url(#meduse)", c["#f0b4d8"] || "url(#meduse)").replace(/#[0-9a-f]{6}/gi, x => c[x.toLowerCase()] || x); return s; };
// la tortue de l'enfant, à son stade de croissance, avec ses costumes
const STADES = [0, 3, 7, 12, 18, 25, 33, 42, 52, 64]; // parties jouées pour atteindre chaque taille
const stade = (n = etat.parties) => STADES.filter(x => n >= x).length;
const TETE = ["noeud", "couronne", "pirate", "fleurs", "fete"];
function maTortue(o = {}) {
  const st = o.stade ?? stade(), bebe = st < 4; let s = tortue({ bebe, cl: o.cl || "" });
  for (const a of ACCESSOIRES) if ((o.habits ?? etat.habits).includes(a.id)) {
    const g = bebe && (TETE.includes(a.id) || a.id === "lunettes") ? `<g transform="translate(232 128) scale(1.28) translate(-232 -128)">${a.svg}</g>` : `<g>${a.svg}</g>`;
    s = a.couche === "dessous" ? s.replace(/^\s*<svg[^>]*>/, x => x + g) : s.replace(/<\/svg>\s*$/, g + "</svg>");
  }
  return s;
}

/* ───────── Progression, gardée sur l'appareil ───────── */
const CLE = "tortue-juline-1";
const vide = () => ({ prenom: "Juline", couleur: -1, compte: 0, parties: 0, amis: 0, collants: 0, faits: 0, compter: 0, lettres: 0, lire: 0, trace: 0, lus: {}, cas: "MAJ", habits: [], coul: {}, tableau: [] });
// accepte aussi les sauvegardes de la première version
const reprend = o => { const e = { ...vide(), ...o }; if (o.parties === undefined) e.parties = e.amis; e.prenom = propreNom(e.prenom); if (!capitales(e.prenom)) e.prenom = "Juline"; return e; };
let etat = vide();
try { etat = reprend(JSON.parse(localStorage.getItem(CLE) || "{}")); } catch { }
const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { } };
const cas = t => etat.cas === "min" ? t.toLowerCase() : t;
const teinte = () => { const c = COQUES[Math.max(0, etat.couleur)]; document.documentElement.style.setProperty("--c", c[0]); document.documentElement.style.setProperty("--c2", c[1]); };

/* ───────── Son ───────── */
let ctx, index = {}, source = null, tour = 0, parle = false; const pret = {}, banques = {};
// les voix : « a » (phrases) d'abord, puis lettres, nombres et mots
const charge = fetch("voix.json").then(r => r.json()).then(x => { index = x; }).catch(() => { });
const banque = b => banques[b] ??= fetch(`voix-${b}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { setTimeout(() => delete banques[b], 3000); return null; });
banque("a").then(() => "lnm".split("").forEach(banque));
function reveilleSon() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = "playback"; // iPhone : son même en mode silencieux
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== "running") ctx.resume();
  } catch { }
}
addEventListener("pointerdown", reveilleSon, true); addEventListener("pointerup", reveilleSon, true);
document.addEventListener("visibilitychange", () => { if (document.hidden) { silence(); ctx?.suspend?.(); } else ctx?.resume?.(); });
const pause = ms => new Promise(r => setTimeout(r, ms));
function silence() { tour++; try { source?.stop(); } catch { } source = null; try { speechSynthesis.cancel(); } catch { } }
async function clip(k) {
  if (pret[k]) return pret[k];
  const l0 = Object.keys(pret); if (l0.length > 60) l0.slice(0, 30).forEach(x => delete pret[x]); // garde la mémoire légère sur les vieux iPad
  const [b, o, l] = index[k], d = await Promise.race([banque(b), pause(12000)]);
  return pret[k] = await ctx.decodeAudioData(d.slice(o, o + l));
}
// voix de l'appareil : pour les prénoms, et en secours
async function parleAppareil(t) {
  if (!t || !window.speechSynthesis) return pause(300);
  const u = new SpeechSynthesisUtterance(t), fr = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)); u.lang = "fr-FR"; u.rate = .9; const v = fr.find(v => v.lang.replace("_", "-") === "fr-FR") || fr[0]; if (v) u.voice = v;
  await Promise.race([new Promise(r => { u.onend = u.onerror = r; speechSynthesis.speak(u); }), pause(800 + t.length * 95)]);
}
// pour un autre prénom : phrases enregistrées sans prénom, et le prénom dit par l'appareil
const traduit = k => !autreNom() ? k : k === "m_JULINE" || k === "am_JULINE" ? "prenom" : k === "tm_JULINE" ? ["_" + k, "prenom"] : DONNEES.neutres[k] ? "_" + k : k;
async function lance(k, moi) {
  if (k === "prenom") return parleAppareil(etat.prenom.trim());
  if (/^\d+$/.test(k)) return pause(+k);
  try {
    const buf = await clip(k); if (moi !== tour) return;
    const s = source = ctx.createBufferSource(); s.buffer = buf; s.connect(ctx.destination);
    await Promise.race([new Promise(r => { s.onended = r; s.start(); }), pause(buf.duration * 1000 + 500)]);
  } catch { // secours : voix de l'appareil
    if (moi === tour) await parleAppareil(index[k]?.[3]);
  }
}
// dit plusieurs clips à la suite ; renvoie false si une autre phrase a pris la place
async function dire(...ks) {
  silence(); const moi = tour; parle = true;
  await Promise.race([charge, pause(9000)]);
  for (const k of ks.flat().flatMap(traduit)) { if (moi !== tour) return false; await lance(k, moi); if (moi !== tour) return false; await pause(60); }
  parle = false; return true;
}
// une variante au hasard (« bravo » → bravo1, bravo2…), jamais deux fois de suite la même
const variantes = {}, derniere = {};
function un(p) {
  const l = variantes[p] ??= Object.keys(DONNEES.phrases).filter(k => k.replace(/\d+$/, "") === p);
  let k; do k = pige(l); while (l.length > 1 && k === derniere[p]); return derniere[p] = k;
}
function note(f, t = 0, d = .16, type = "sine", v = .13, f2 = f) {
  if (!ctx || ctx.state !== "running") return;
  const o = ctx.createOscillator(), g = ctx.createGain(), q = ctx.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, q); o.frequency.exponentialRampToValueAtTime(f2, q + d);
  g.gain.setValueAtTime(0.0001, q); g.gain.exponentialRampToValueAtTime(v, q + .012); g.gain.exponentialRampToValueAtTime(.0001, q + d);
  o.connect(g).connect(ctx.destination); o.start(q); o.stop(q + d + .02);
}
const son = {
  pop: () => note(420, 0, .11, "sine", .2, 900), bien: () => [523, 659, 784].forEach((f, i) => note(f, i * .08, .22, "triangle")),
  non: () => note(260, 0, .22, "sine", .14, 190), croc: () => [0, .07, .13].forEach(t => note(900 + alea(500), t, .04, "square", .04, 300)),
  fete: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => note(f, i * .11, .3, "triangle", .12)), glisse: () => note(320, 0, .3, "sine", .07, 640),
};
const bravo = () => un("bravo");

/* ───────── Scènes ───────── */
let vie = null, seance = 0;
function ouvre(cl, html) {
  vie?.fin.forEach(f => f()); silence(); parle = false;
  voile.className = ""; voile.replaceChildren(); document.querySelectorAll(".conf").forEach(c => c.remove());
  const v = vie = { fin: [], vivant: true, repete: null };
  v.fin.push(() => v.vivant = false);
  v.apres = (f, ms) => setTimeout(() => v.vivant && f(), ms);
  v.ecoute = (cible, ev, f, o) => { cible.addEventListener(ev, f, o); v.fin.push(() => cible.removeEventListener(ev, f, o)); };
  v.boucle = f => { let der = 0; const t = n => { if (!v.vivant) return; f(Math.min(.05, der ? (n - der) / 1000 : .016), n / 1000); der = n; requestAnimationFrame(t); }; requestAnimationFrame(t); };
  scene.className = cl; scene.innerHTML = html;
  return v;
}
const touche = (e, f) => { e.addEventListener("click", ev => { ev.stopPropagation(); f(ev); }); return e; };
const barre = milieu => `<div class="barre"><button class="rond" id="maison" aria-label="Retour à la maison">${ICO.maison}</button>${milieu}<button class="rond parle" id="redis" aria-label="Réécouter">${ICO.voix}</button></div>`;
function branche(v) { touche($("#maison"), () => { son.pop(); lagon(); }); touche($("#redis"), () => v.repete?.()); }
const bulles = n => rep(n, i => { const t = 8 + alea(22); return `<i class="bul" style="left:${alea(100)}%;width:${t}px;height:${t}px;animation-duration:${9 + alea(9)}s;animation-delay:-${alea(16)}s"></i>`; });
const FOND = `<svg class="fond" viewBox="0 0 1200 160" preserveAspectRatio="none"><path d="M0 60Q200 0 420 46T820 40T1200 52V160H0Z" fill="#d9c08c"/><path d="M0 96Q260 50 560 90T1200 84V160H0Z" fill="#f0d9a4"/></svg>`;
const mer = (jour = false) => `<div class="decor ${jour ? "jour" : ""}">${jour ? `<i class="astre"></i><i class="nuage"></i><i class="nuage b"></i>${ile}<i class="vague"></i>` : ""}<i class="rayon" style="left:16%"></i><i class="rayon b" style="left:44%"></i><i class="rayon" style="left:68%"></i>${FOND}${corailG}${corailD}${bulles(9)}</div>`;
const COUL = ["#f0745a", "#ffc857", "#7cc9a0", "#86bdeb", "#f7a3c3", "#fff"];
function confettis(n = 46) { for (let i = 0; i < n; i++) { const c = el(`<i class="conf" style="left:${alea(100)}%;background:${pige(COUL)};animation-duration:${2 + Math.random() * 2}s;animation-delay:${Math.random() * .7}s"></i>`, $("#app")); setTimeout(() => c.remove(), 5000); } }
const spans = m => (m === "JULINE" && autreNom() ? [ecrit(m)] : SYL[m].split("-")).map(s => `<span>${cas(s)}</span>`).join("");
const motHTML = m => `<div class="mot" style="--n:${ecrit(m).length}">${spans(m)}</div>`;
// lit un mot syllabe par syllabe en les éclairant, puis en entier
async function epelle(m, boite) {
  const s = [...boite.querySelectorAll("span")], v = vie;
  for (let i = 0; i < s.length && s.length > 1; i++) { s.forEach((x, j) => x.classList.toggle("on", i === j)); if (!await dire("s_" + SONS[m][i], "120") || !v.vivant) { s.forEach(x => x.classList.remove("on")); return false; } }
  s.forEach(x => x.classList.add("on")); const ok = await dire("m_" + m); s.forEach(x => x.classList.remove("on")); return ok && v.vivant;
}

/* ───────── Départ ───────── */
function debut() {
  ouvre("", mer() + `<div id="debut"><h1>${titre()}</h1><div class="t flotte">${maTortue()}</div><button class="go" aria-label="Jouer">${ICO.jouer}</button>${etat.couleur < 0 ? `<button class="autre">Changer le prénom</button>` : ""}</div>`);
  if ($(".autre")) touche($(".autre"), parents); document.title = titre();
  touche($(".go"), () => { reveilleSon(); son.bien(); etat.couleur < 0 ? choisir() : lagon(un("retour")); });
}
function choisir() {
  const v = ouvre("", mer() + `<div class="heros flotte" style="width:min(72vw,54vh);top:40%">${tortue()}</div><div class="couleurs">${COQUES.map((c, i) => `<button aria-label="Couleur ${i + 1}" style="background:radial-gradient(circle at 34% 28%,${c[1]},${c[0]} 70%)"></button>`).join("")}</div>`);
  let fait = false; dire("bonjour");
  v.apres(() => fait || dire("bonjour"), 14000);
  document.querySelectorAll(".couleurs button").forEach((b, i) => touche(b, async () => {
    etat.couleur = i; teinte(); garde(); son.bien(); $(".heros .tortue").classList.remove("saute"); void scene.offsetWidth; $(".heros .tortue").classList.add("saute");
    if (fait) return; fait = true; await pause(900); await dire("couleur"); if (v.vivant) lagon();
  }));
}

async function montreMot(m, suite) {
  const v = vie;
  voile.innerHTML = `<div class="carte">${IMG[m]()}${motHTML(m)}</div>`; voile.className = "on"; son.bien();
  if (!await dire("300", "em_" + m, "200") || !v.vivant) return;
  await epelle(m, $(".mot", voile)); await pause(600); if (!v.vivant) return;
  voile.className = ""; voile.replaceChildren(); suite();
}

/* ───────── 1. Compter les œufs ───────── */
const TOURS = ["suite", "suite", "combien", "suite", "envers", "suite", "trouve", "suite", "dizaines"];
function oeufs() {
  let mode = etat.compte >= 100 ? ["trouve", "combien", "dizaines", "trouve", "envers"][etat.compter % 5] : TOURS[etat.compter % TOURS.length];
  if (mode === "trouve" && etat.compte < 20) mode = "suite"; if (mode === "dizaines" && etat.compte < 30) mode = "suite";
  mode === "combien" ? combien() : champOeufs(mode);
}
function champOeufs(mode) {
  const libre = mode === "trouve", envers = mode === "envers", d = etat.compte;
  let ordre, demandes, i = 0, rate = 0, occupe = false, minuteur;
  if (libre) { // nombres qui se ressemblent : 47, 74, 57, 48…
    const max = Math.max(20, d), s = new Set(); while (s.size < 10) { const n = 11 + alea(max - 10); [n, +String(n).split("").reverse().join(""), n + 10, n + 1].forEach(x => x > 0 && x <= max && s.size < 10 && s.add(x)); }
    ordre = [...s]; demandes = melange(ordre).slice(0, 6);
  } else demandes = ordre = Array.from({ length: 10 }, (_, k) => mode === "dizaines" ? (k + 1) * 10 : envers ? 10 - k : d + k + 1);
  const intro = { suite: "g_oeufs", trouve: "g_trouve", dizaines: "g_dizaines", envers: "g_envers" }[mode];
  const v = ouvre("", (envers ? mer() : `<div class="plage"><i class="ecume"></i><i class="grain"></i></div>`) + barre(libre ? `<div class="perles">${"<i></i>".repeat(6)}</div>` : `<div class="cases" style="--n:10">${ordre.map(n => `<div class="case n">${n}</div>`).join("")}</div>`));
  branche(v);
  const cases = [...document.querySelectorAll(".case,.perles i")];
  const O = melange(ordre).map(n => { const b = el(`<button class="oeuf" aria-label="${n}">${envers ? "" : oeufSVG}<b class="${envers ? "lettre" : ""}">${n}</b></button>`, scene); b.n = n; b.jx = Math.random() - .5; b.jy = Math.random() - .5; touche(b, () => tape(b)); return b; });
  const place = () => {
    const W = scene.clientWidth, H = scene.clientHeight, L = W > H * 1.05 ? [5, 5] : [3, 2, 3, 2], y0 = Math.max(H * .25, 110), dh = (H - y0 - 16) / L.length;
    const w = Math.min(W / (Math.max(...L) + .5) * .82, dh * .72); scene.style.setProperty("--w", w + "px");
    let k = 0; L.forEach((nb, r) => { for (let c = 0; c < nb; c++) { const b = O[k++], dw = W / nb; b.style.left = dw * (c + .5) + b.jx * Math.max(0, Math.min(dw - w * 1.15, w * .5)) + "px"; b.style.top = y0 + dh * (r + .5) + b.jy * Math.max(0, dh - w * 1.32) + "px"; } });
  };
  place(); v.ecoute(window, "resize", place);
  const but = () => demandes[i], bon = () => O.find(b => b.n === but());
  const vise = () => { rate = 0; O.forEach(b => b.classList.remove("aide")); cases.forEach((c, k) => { c.classList.toggle("la", k === i && !libre); c.classList.toggle("ok", k < i); }); clearTimeout(minuteur); minuteur = v.apres(() => bon()?.classList.add("aide"), 11000); };
  v.repete = () => !occupe && (i ? dire("cn" + but()) : dire(intro, "150", "cn" + but()));
  async function tape(b) {
    if (occupe || b.classList.contains("eclos")) return;
    if (b.n !== but()) {
      son.non(); b.classList.remove("non"); void b.offsetWidth; b.classList.add("non");
      if (++rate > 1) bon().classList.add("aide");
      return dire("an" + b.n, "150", "cn" + but());
    }
    envers ? son.pop() : son.croc(); b.classList.remove("aide", "non"); b.classList.add("eclos");
    if (!envers) naissance(b);
    const n = b.n; i++;
    if (i < demandes.length) { vise(); return libre ? dire(bravo(), "120", "cn" + but()) : dire("n" + n); }
    occupe = true; vise(); clearTimeout(minuteur); await dire("n" + n, ...(envers ? ["decollage"] : ["300", bravo()])); if (!v.vivant) return;
    if (envers) { const f = el(`<div class="fusee">${maTortue()}</div>`, scene); son.fete(); confettis(70); await pause(2600); f.remove(); } else await pause(300);
    if (!v.vivant) return; etat.compter++;
    if (mode !== "suite") return recompense();
    etat.compte = d + 10; garde(); tableau(d);
  }
  function naissance(b) {
    const p = el(`<div class="petit" style="left:${b.style.left};top:${b.style.top}">${tortue({ bebe: true, coque: pige(COQUES) })}</div>`, scene);
    requestAnimationFrame(() => requestAnimationFrame(() => { p.style.left = 12 + alea(76) + "%"; p.style.top = "13%"; p.style.opacity = 0; }));
    v.apres(() => { son.glisse(); b.classList.add("fini"); }, 700); v.apres(() => p.remove(), 2700);
  }
  vise(); v.repete();
}
// le tableau des nombres jusqu'à 100
async function tableau(d) {
  const v = ouvre("", `<div class="plage"><i class="ecume"></i><i class="grain"></i></div>` + barre("") + `<div class="centmer"><div class="cent">${rep(100, k => { const n = k + 1; return `<button class="${n <= etat.compte ? "ok" : ""} ${Math.floor(k / 10) % 2 ? "p" : ""} ${n > d && n <= etat.compte ? "neuf" : ""}" style="animation-delay:${n > d ? (n - d) * .1 : 0}s">${n}</button>`; })}</div><button class="go" aria-label="Continuer">${ICO.suite}</button></div>`);
  branche(v); v.repete = () => dire(etat.compte === 100 ? "cent" : "nid" + etat.compte);
  document.querySelectorAll(".cent button").forEach((b, k) => touche(b, () => { son.pop(); dire("n" + (k + 1)); }));
  touche($(".go"), recompense);
  son.fete(); if (etat.compte === 100) { confettis(110); await dire("600", "cent"); } else await dire("600", "nid" + etat.compte);
}

/* ───────── 2. Pêcher les lettres ───────── */
function lettres() {
  let reste = 2;
  const suivant = () => reste-- > 0 ? peche(MOTS[etat.lettres++ % MOTS.length], suivant, reste === 1) : recompense();
  suivant();
}
function peche(mot, suite, premier) {
  const m = ecrit(mot), nu = m.normalize("NFD");
  garde();
  const v = ouvre("", mer() + `<div class="champ"></div>` + barre(`<div class="cases" style="--n:${m.length}">${[...m].map(l => `<div class="case">${cas(l)}</div>`).join("")}</div>`) + `<div class="image-mot">${IMG[mot]()}</div>`);
  branche(v);
  const champ = $(".champ"), cases = [...document.querySelectorAll(".case")];
  let W, H, R, haut, i = 0, fini = false, calme = 0, lent = 0, der = 0, dejaMiam = false, vuSac = premier ? 0 : 1;
  const T = { x: 0, y: 0, vx: 0, vy: 0, s: 1, a: 0, e: el(`<div class="mobile" style="z-index:5"><div>${maTortue()}</div></div>`, champ) };
  const but = { x: 0, y: 0 };
  const mesure = () => { W = scene.clientWidth; H = scene.clientHeight; R = borne(Math.min(W, H) * .078, 31, 62); haut = $(".image-mot").getBoundingClientRect().bottom + R * .6; scene.style.setProperty("--w", R * 2 + "px"); T.e.firstChild.style.width = R * 3.3 + "px"; };
  mesure(); v.ecoute(window, "resize", mesure);
  T.x = but.x = W / 2; T.y = but.y = H * .74;
  const leurres = melange([..."AEIOULMNPRSTBCDFJ"].filter(l => !nu.includes(l))).slice(0, Math.min(5, 2 + Math.floor(etat.lettres / 5)));
  const B = [];
  const lieu = r => { let p, n = 0; do p = { x: r + 8 + Math.random() * (W - 2 * r - 16), y: haut + r + Math.random() * Math.max(10, H - haut - 2 * r - 20) }; while (n++ < 60 && (Math.hypot(p.x - T.x, p.y - T.y) < R * 3.2 || B.some(b => Math.hypot(p.x - b.x, p.y - b.y) < b.r + r + 14))); return p; };
  const ajoute = (genre, l, r, html) => { const e = el(`<div class="mobile">${html}</div>`, champ); B.push({ genre, l, r, e, ...lieu(r), vx: 0, vy: 0, ph: Math.random() * 9, repos: 0 }); };
  for (const l of melange([...m, ...leurres])) ajoute("lettre", l, R, `<div class="lettre">${cas(l)}</div>`);
  ajoute("meduse", "", R * .8, `<div style="width:${R * 1.7}px">${IMG.MÉDUSE()}</div>`); ajoute("sac", "", R * .75, `<div style="width:${R * 1.5}px">${IMG.SAC()}</div>`);
  const vers = ev => { but.x = ev.clientX; but.y = ev.clientY; };
  v.ecoute(champ, "pointerdown", vers); v.ecoute(champ, "pointermove", ev => { if (ev.buttons || ev.pointerType === "touch") vers(ev); });
  const vise = () => { der = 0; B.forEach(b => b.e.firstChild.classList.remove("aide")); cases.forEach((c, k) => { c.classList.toggle("la", k === i); c.classList.toggle("ok", k < i); }); };
  v.repete = () => fini || dire(...(i ? [] : ["g_lettres", "tm_" + mot, "150"]), "cl" + m[i]);
  const relance = b => { b.dort = performance.now() + 7000; b.e.style.opacity = 0; };
  function contact(b, t) {
    if (b.genre === "lettre" && b.l === m[i]) {
      son.pop(); son.bien(); B.splice(B.indexOf(b), 1); b.e.remove(); const l = b.l; i++; vise();
      if (i < m.length) return void dire("l" + l, "80", "cl" + m[i]);
      fini = true; T.e.querySelector(".tortue").classList.add("saute"); dire("l" + l, bravo()).then(() => v.vivant && montreMot(mot, suite)); return;
    }
    const a = Math.atan2(b.y - T.y, b.x - T.x); b.repos = t + 1.2;
    if (b.genre === "lettre") { b.vx = Math.cos(a) * R * 7; b.vy = Math.sin(a) * R * 7; son.non(); if (t > calme) { calme = t + 3; dire("al" + b.l, "120", "cl" + m[i]); } }
    else if (b.genre === "meduse") { son.croc(); relance(b); if (!parle && !dejaMiam) { dejaMiam = true; dire(un("miam")); } }
    else { son.non(); lent = t + 1.6; const x = T.e.querySelector(".tortue"); x.classList.remove("etourdi"); void x.clientWidth; x.classList.add("etourdi"); relance(b); dire(vuSac++ ? "sac2" : "sac", "150", "cl" + m[i]); }
  }
  v.boucle((dt, t) => {
    const dx = but.x - T.x, dy = borne(but.y, haut, H - R) - T.y, dist = Math.hypot(dx, dy), vit = Math.min(dist * 3.2, R * (t < lent ? 2 : 9));
    const k = 1 - Math.exp(-dt * 6); T.vx += ((dist > 4 ? dx / dist * vit : 0) - T.vx) * k; T.vy += ((dist > 4 ? dy / dist * vit : 0) - T.vy) * k;
    T.x += T.vx * dt; T.y += T.vy * dt; if (Math.abs(T.vx) > R * .5) T.s += (Math.sign(T.vx) - T.s) * Math.min(1, dt * 9);
    T.a += (borne(T.vy / (R * 9), -1, 1) * 28 - T.a) * k;
    T.e.style.transform = `translate(${T.x}px,${T.y + Math.sin(t * 2) * 4}px) scaleX(${Math.abs(T.s) < .12 ? .12 : T.s}) rotate(${T.a}deg)`;
    der += dt; if (der > 10 && !fini) B.forEach(b => b.genre === "lettre" && b.e.firstChild.classList.toggle("aide", b.l === m[i]));
    for (const b of [...B]) {
      if (b.dort) { if (performance.now() < b.dort) continue; b.dort = 0; Object.assign(b, lieu(b.r)); b.e.style.opacity = 1; }
      const f = Math.exp(-dt * 2.2); b.vx = b.vx * f + Math.sin(t * .5 + b.ph) * R * .16 * dt * 6; b.vy = b.vy * f + Math.cos(t * .43 + b.ph * 2) * R * .16 * dt * 6;
      for (const c of B) if (c !== b && !c.dort) { const ex = b.x - c.x, ey = b.y - c.y, q = Math.hypot(ex, ey) || 1, mini = b.r + c.r + 6; if (q < mini) { b.vx += ex / q * (mini - q) * 6 * dt; b.vy += ey / q * (mini - q) * 6 * dt; } }
      b.x = borne(b.x + b.vx * dt, b.r + 4, W - b.r - 4); b.y = borne(b.y + b.vy * dt, haut + b.r * .6, H - b.r - 8);
      b.e.style.transform = `translate(${b.x}px,${b.y}px)`;
      if (!fini && t > b.repos && Math.hypot(b.x - T.x, b.y - T.y) < b.r + R * .72) contact(b, t);
    }
  });
  vise(); premier ? v.repete() : dire("tm_" + mot, "150", "cl" + m[0]);
}

/* ───────── 3. Lire ───────── */
function lire() {
  const N = 6; let k = 0, bonne, occupe, rate, genre;
  const v = ouvre("", mer() + barre(`<div class="perles">${"<i></i>".repeat(N)}</div>`) + `<div class="lire"></div>`);
  branche(v); const zone = $(".lire"), perles = document.querySelectorAll(".perles i");
  // d'abord les mots les moins bien connus, parmi une liste qui s'allonge peu à peu
  const liste = IMAGES.slice(0, Math.min(IMAGES.length, 8 + Math.floor(etat.lire / 4)));
  const serie = melange(liste).sort((a, b) => (etat.lus[a] || 0) - (etat.lus[b] || 0)).slice(0, N);
  const vus = { image: 0, mot: 0, syl: 0 }, syl1 = m => SYL[m].split("-")[0];
  function question() {
    if (k >= N) return recompense();
    bonne = serie[k]; occupe = false; rate = 0; genre = ["image", "mot", "syl"][k % (etat.lire + k >= 8 ? 3 : 2)]; if (genre === "syl" && !SYL[bonne].includes("-")) genre = "mot";
    const autres = melange(liste.filter(x => x !== bonne)), memes = autres.filter(x => x[0] === bonne[0]), diff = autres.filter(x => x[0] !== bonne[0]);
    const choix = genre === "syl" ? melange([bonne, ...IMAGES.slice(0, 40).sort(() => Math.random() - .5).filter((x, j, t) => syl1(x) !== syl1(bonne) && SONS[x][0] !== SONS[bonne][0] && SYL[x].includes("-") && t.findIndex(y => syl1(y) === syl1(x)) === j).slice(0, 2)]) : melange([bonne, ...(etat.lus[bonne] >= 2 ? [...memes, ...diff] : [...diff, ...memes]).slice(0, 2)]);
    zone.innerHTML = `<div class="coque">${conque}${genre === "image" ? `<button aria-label="Aide pour lire">${motHTML(bonne)}</button>` : `<button class="vue" aria-label="Écouter">${IMG[bonne]()}</button>`}</div><div class="choix ${genre !== "image" ? "mots" : ""}">${choix.map((c, j) => `<button data-m="${c}" style="animation-delay:${.12 * j}s">${genre === "image" ? IMG[c]() : cas(genre === "syl" ? syl1(c) : c)}</button>`).join("")}</div>`;
    touche($(".coque button"), () => { if (occupe) return; genre === "image" ? epelle(bonne, $(".coque .mot")) : dire("m_" + bonne); });
    zone.querySelectorAll(".choix button").forEach(b => touche(b, () => repond(b)));
    if (!vus[genre]++) v.repete(); else if (genre !== "image") dire(...(genre === "syl" ? ["ecoute"] : ["200"]), "m_" + bonne);
  }
  v.repete = () => occupe || (genre === "image" ? dire("g_lire") : dire(genre === "syl" ? "g_syl" : "g_mot", "150", "m_" + bonne));
  async function repond(b) {
    if (occupe) return; const c = b.dataset.m;
    if (c !== bonne) {
      son.non(); rate++; b.classList.add("grise");
      if (!await dire(...(genre === "syl" ? ["s_" + SONS[c][0]] : ["am_" + c]), "200", "ecoute") || !v.vivant || occupe) return;
      return genre === "image" ? epelle(bonne, $(".coque .mot")) : dire("m_" + bonne);
    }
    occupe = true; b.classList.add("bon"); son.bien(); perles[k++].classList.add("ok");
    etat.lire++; if (!rate) etat.lus[bonne] = (etat.lus[bonne] || 0) + 1; garde();
    await dire(bravo(), "120"); if (!v.vivant) return;
    if (genre === "image") await epelle(bonne, $(".coque .mot")); else { if (genre === "syl") b.classList.add("large"); b.innerHTML = `<div class="mot" style="font-size:inherit">${spans(bonne)}</div>`; await epelle(bonne, b); }
    await pause(500); if (v.vivant) question();
  }
  question();
}

/* ───────── 4. Écrire dans le sable ───────── */
// sens d'écriture des capitales, trait par trait (boîte 100 × 140)
const O_ = "M50 5C-2 5 -2 135 50 135C102 135 102 5 50 5";
const TRAITS = {
  A: ["M50 5L10 135", "M50 5L90 135", "M25 88H75"], B: ["M20 5V135", "M20 5H48C86 5 86 66 48 66H20", "M20 66H52C96 66 96 135 52 135H20"], C: ["M86 28C70 -4 12 -4 12 70C12 144 70 144 86 112"], D: ["M20 5V135", "M20 5H40C102 5 102 135 40 135H20"],
  E: ["M20 5V135", "M20 5H82", "M20 68H72", "M20 135H82"], F: ["M20 5V135", "M20 5H82", "M20 68H72"], G: ["M86 28C70 -4 12 -4 12 70C12 144 88 146 88 82H56"], H: ["M16 5V135", "M84 5V135", "M16 70H84"], I: ["M50 5V135"],
  J: ["M68 5V98C68 146 18 146 18 104"], K: ["M20 5V135", "M82 5L20 76", "M40 56L86 135"], L: ["M22 5V135H82"], M: ["M10 135V5L50 88L90 5V135"], N: ["M16 135V5L84 135V5"], O: [O_], P: ["M20 5V135", "M20 5H48C92 5 92 74 48 74H20"],
  Q: [O_, "M58 100L92 138"], R: ["M20 5V135", "M20 5H48C92 5 92 74 48 74H20", "M48 74L88 135"], S: ["M82 26C66 -4 16 0 18 36C20 72 82 64 84 102C84 142 28 146 14 112"], T: ["M50 5V135", "M10 5H90"], U: ["M16 5V90C16 150 84 150 84 90V5"],
  V: ["M10 5L50 135L90 5"], W: ["M4 5L27 135L50 40L73 135L96 5"], X: ["M14 5L86 135", "M86 5L14 135"], Y: ["M12 5L50 70", "M88 5L50 70V135"], Z: ["M14 5H86L14 135H86"],
};
TRAITS.É = [...TRAITS.E, "M66 -34L44 -16"]; TRAITS.Â = [...TRAITS.A, "M30 -14L50 -34L70 -14"];
TRAITS.È = [...TRAITS.E, "M36 -34L58 -16"]; TRAITS.Ê = [...TRAITS.E, "M30 -14L50 -34L70 -14"]; TRAITS.Ë = [...TRAITS.E, "M32 -30V-18", "M68 -30V-18"]; TRAITS.Î = [...TRAITS.I, "M30 -14L50 -34L70 -14"]; TRAITS.Ï = [...TRAITS.I, "M32 -30V-18", "M68 -30V-18"];
TRAITS.Ô = [...TRAITS.O, "M30 -14L50 -34L70 -14"]; TRAITS.Ç = [...TRAITS.C, "M50 128V138C64 138 64 150 44 149"]; TRAITS["-"] = ["M24 74H76"];
function tracer() {
  const mot = ["JULINE", ...MOTS.filter(x => x !== "JULINE")][etat.trace % MOTS.length], m = ecrit(mot);
  const v = ouvre("", `<div class="sable"><i class="grain"></i><div class="coin" style="left:3%">${IMG.ÉTOILE()}</div><div class="coin" style="right:3%">${IMG.CRABE()}</div></div><svg class="trace" viewBox="-14 -46 128 200"></svg>` + barre(`<div class="cases" style="--n:${m.length}">${[...m].map(l => `<div class="case">${l}</div>`).join("")}</div>`));
  branche(v);
  const S = $(".trace"), cases = [...document.querySelectorAll(".case")]; let i = 0, j = 0, pts = [], p = 0, tient = null, occupe = false, plein, plein2, guide, long;
  // dessine la zone la plus grande possible en gardant les proportions
  const taille = () => { const h = scene.clientHeight - parseFloat(getComputedStyle(S).top) - 16; const w = Math.min(h * .64, scene.clientWidth * .94); S.style.width = w + "px"; S.style.height = w / .64 + "px"; };
  taille(); v.ecoute(window, "resize", taille);
  v.repete = () => occupe || dire(...(i ? [] : ["g_tracer", "tm_" + mot, "100"]), "l" + m[i]);
  const bouge = () => {
    const [x, y] = pts[p], [a, b] = pts[Math.min(p + 3, pts.length - 1)], [c, d] = pts[Math.max(0, Math.min(p, pts.length - 4))];
    const g = Math.abs(a - c) < 2 ? 1 : Math.sign(a - c), an = Math.atan2(b - d, Math.abs(a - c)) * 57.3; guide.setAttribute("transform", `translate(${x} ${y}) scale(${g} 1) rotate(${borne(an, -70, 70)}) scale(.115) translate(-165 -112)`);
    for (const q of [plein, plein2]) { q.style.strokeDasharray = `${p / (pts.length - 1) * long} ${long + 50}`; q.style.opacity = p ? 1 : 0; }
  };
  function lettre() {
    S.classList.remove("belle"); cases.forEach((c, k) => { c.classList.toggle("la", k === i); c.classList.toggle("ok", k < i); });
    S.innerHTML = ["creux", "creux2", "fil"].map(c => TRAITS[m[i]].map(d => `<path class="${c}" d="${d}"/>`).join("")).join("") + `<g class="faits"></g><path class="plein"/><path class="plein2"/><circle class="but" r="6" fill="#ffc857" stroke="#fff" stroke-width="2.500"/><g class="guide">${tortue({ bebe: true }).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g>`;
    [plein, plein2, guide] = [$(".plein", S), $(".plein2", S), $(".guide", S)]; j = 0; trait();
  }
  function trait() {
    const d = TRAITS[m[i]][j]; plein.setAttribute("d", d); plein2.setAttribute("d", d); long = plein.getTotalLength();
    const n = Math.max(6, Math.round(long / 3)); pts = Array.from({ length: n + 1 }, (_, k) => { const q = plein.getPointAtLength(long * k / n); return [q.x, q.y]; }); p = 0; tient = null;
    const f = pts[n]; $(".but", S).setAttribute("cx", f[0]); $(".but", S).setAttribute("cy", f[1]); bouge();
  }
  const pos = ev => { const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(S.getScreenCTM().inverse()); return [q.x, q.y]; };
  function avance([x, y]) { // le doigt doit suivre le chemin : on n'avance que de proche en proche
    let k = p; for (let q = p + 1; q <= Math.min(p + 9, pts.length - 1); q++) if (Math.hypot(pts[q][0] - x, pts[q][1] - y) < Math.min(19, 13 + (q - p))) k = q;
    // avec la tolérance, on reste au plus près du doigt
    while (k > p + 1 && Math.hypot(pts[k - 1][0] - x, pts[k - 1][1] - y) < Math.hypot(pts[k][0] - x, pts[k][1] - y)) k--;
    if (k > p) { p = k; bouge(); if (p >= pts.length - 3) { p = pts.length - 1; bouge(); fini(); return true; } }
  }
  function mouvement(ev) {
    if (!tient || occupe || ev.pointerId !== tient.id) return; const b = pos(ev), a = tient.p, n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4) || 1; tient.p = b;
    for (let q = 1; q <= n; q++) if (avance([a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n])) return;
  }
  v.ecoute(scene, "pointerdown", ev => { if (occupe || ev.target.closest("button")) return; const q = pos(ev); if (Math.hypot(q[0] - pts[p][0], q[1] - pts[p][1]) < 30) { tient = { id: ev.pointerId, p: q }; ev.preventDefault(); } });
  v.ecoute(window, "pointermove", mouvement); for (const e of ["pointerup", "pointercancel"]) v.ecoute(window, e, () => tient = null);
  async function fini() {
    tient = null; $(".faits", S).append(...[plein, plein2].map(q => { const c = q.cloneNode(); c.style.strokeDasharray = "none"; return c; }));
    if (++j < TRAITS[m[i]].length) { son.pop(); trait(); if (j === 1 && i < 2) dire("trait"); return; }
    occupe = true; son.bien(); guide.style.opacity = 0; $(".but", S).style.opacity = 0; plein.style.opacity = plein2.style.opacity = 0; S.classList.add("belle"); const l = m[i++];
    cases[i - 1].className = "case ok"; await dire(...(i === 1 || i === 4 ? [un("belle")] : []), "l" + l); if (!v.vivant) return; await pause(250); if (!v.vivant) return;
    if (i < m.length) { occupe = false; lettre(); return void dire("l" + m[i]); }
    etat.trace++; garde(); montreMot(mot, recompense);
  }
  lettre(); v.repete();
}

