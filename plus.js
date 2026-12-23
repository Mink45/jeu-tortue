"use strict";
// Lagon, récompenses, croissance, album, cache-cache, atelier et coin des parents. À charger en dernier.

/* ───────── Le lagon (menu) ───────── */
const PLACES = [[14, 38], [84, 36], [23, 55], [73, 57], [30, 31], [90, 53], [8, 55], [69, 31]];
const DEBOUT = [[12, 32], [87, 31], [13, 51], [86, 51], [32, 28.5], [62, 55], [36, 55], [66, 28.5]];
const TAILLES = [23, 27, 31, 35, 39, 43, 47, 51, 55, 60]; // largeur de la tortue, en vmin, à chaque stade
const grands = { BALEINE: 1.5, REQUIN: 1.3, ORQUE: 1.35, NARVAL: 1.25, MORSE: 1.2 };
function lagon(salut) {
  if (seance >= 5) return dodo();
  const T = [["oeufs", "Compter", oeufs], ["lettres", "Lettres", lettres], ["lire", "Lire", lire], ["ecrire", "Écrire", tracer], ...(etat.amis ? [["cache", "Cache-cache", cache]] : []), ["atelier", "Atelier", atelier]];
  const P = innerWidth < innerHeight * .75 ? DEBOUT : PLACES, la = melange(AMIS.slice(0, etat.amis)).slice(0, 8);
  const v = ouvre("", mer(true) + la.map((a, i) => `<button class="ami" data-a="${a}" aria-label="${nomAmi(a)}" style="left:${P[i][0]}%;top:${P[i][1]}%;width:${(grands[a] || 1) * (P === DEBOUT ? 16 : 12.5)}vmin">${dessin(a)}</button>`).join("")
    + `<button class="heros" aria-label="Ma tortue" style="width:${TAILLES[stade() - 1]}vmin"><div class="flotte">${maTortue()}</div></button>
    <div class="tuiles n${T.length}">${T.map(t => `<button class="tuile" id="t-${t[0]}"><span>${TUILES[t[0]]}</span><em>${t[1]}</em></button>`).join("")}</div>
    ${etat.amis ? `<button class="rond livre" id="album" aria-label="Mes amis">${IMG.LIVRE()}</button>` : ""}<button class="rond parents" id="parents" aria-label="Coin des parents (appui long)">${ICO.roue}</button>`);
  document.querySelectorAll(".ami").forEach((b, i) => { b.firstElementChild.style.animationDelay = -i * .7 + "s"; touche(b, () => { son.pop(); b.classList.remove("saute"); void b.offsetWidth; b.classList.add("saute"); dire("a_" + b.dataset.a); }); });
  T.forEach(t => touche($("#t-" + t[0]), () => { son.pop(); t[2](); }));
  if (etat.amis) touche($("#album"), () => { son.pop(); album(); });
  touche($(".heros"), () => { son.pop(); const x = $(".heros .tortue"); x.classList.remove("saute"); void x.clientWidth; x.classList.add("saute"); dire(un("r")); });
  dire(...(salut ? [salut] : []), un("menu"));
  const p = $("#parents"); let m, bulle;
  p.addEventListener("pointerup", () => { // toucher trop court : on explique le geste
    if (!p.classList.contains("tient") || $(".papiers")) return;
    $(".aide-parents")?.remove(); clearTimeout(bulle); p.insertAdjacentHTML("afterend", `<div class="aide-parents" role="status">Pour les parents : gardez le doigt appuyé</div>`); bulle = v.apres(() => $(".aide-parents")?.remove(), 4000);
  });
  p.addEventListener("pointerdown", () => { p.classList.add("tient"); m = v.apres(() => { $(".aide-parents")?.remove(); parents(); }, 1200); });
  for (const e of ["pointerup", "pointerleave", "pointercancel"]) p.addEventListener(e, () => { clearTimeout(m); p.classList.remove("tient"); });
}
function dodo() {
  ouvre("", mer(true) + `<button class="dormeur" aria-label="Réveiller la tortue"><div class="t flotte dort">${maTortue()}</div><i class="z">z</i><i class="z">z</i></button>`);
  dire("dodo"); touche($(".dormeur"), () => { seance = 0; lagon("reveil"); });
}

/* ───────── Après une partie : 1. le cadeau  2. l'anecdote  3. le repas  4. la croissance ───────── */
const suivant = (f, cl = "") => `<button class="go ${cl}" aria-label="Continuer">${ICO.suite}</button>`;
function recompense() {
  const avant = stade(); etat.parties++; seance++;
  const p = etat.parties, resteA = etat.amis < AMIS.length, resteC = etat.collants < COLLANTS.length;
  const repas = () => { mange(avant); };
  if (resteA && (p <= 3 || p % 2 === 0 || !resteC)) { const a = AMIS[etat.amis++]; garde(); nouvelAmi(a, repas); }
  else if (resteC) { const m = COLLANTS[etat.collants++]; garde(); nouveauCollant(m, repas); }
  else {
    const conte = () => { const t = "t" + etat.faits++ % 5; garde(); theatre(t, repas); };
    if (etat.ors >= DORES.length) return conte();
    const a = DORES[etat.ors++]; garde(); nouvelOr(a, DONNEES.amis[a] ? () => theatre(a, repas) : etat.ors % 3 ? repas : conte);
  }
}
// quand tout est gagné, chaque ami et chaque autocollant se regagne en doré : un ami, puis deux autocollants
const DORES = [...AMIS.flatMap((a, i) => [a, ...COLLANTS.slice(i * 2, i * 2 + 2)]), ...COLLANTS.slice(AMIS.length * 2)];
const dore = a => DORES.indexOf(a) < etat.ors;
function nouvelOr(a, suite) {
  const ami = DONNEES.amis[a];
  voile.innerHTML = `<div class="halo dore entre gagne">${dessin(a)}</div><div class="nom">${cas(ami ? nomAmi(a).toUpperCase() : ecrit(a))}</div>${suivant()}`; voile.className = "on"; son.fete(); confettis(60);
  touche($(".go", voile), () => { son.pop(); suite(); }); dire("600", bravo(), (ami ? "a_" : "m_") + a);
}
async function nouvelAmi(a, suite) {
  const v = vie;
  voile.innerHTML = `<div class="halo entre">${IMG[a]()}</div><div class="nom">${cas(nomAmi(a).toUpperCase())}</div>`; voile.className = "on"; son.fete(); confettis();
  await dire("600", un("ami"), "a_" + a); await pause(500); if (v.vivant) theatre(a, suite);
}
async function nouveauCollant(m, suite) {
  voile.innerHTML = `<div class="halo entre gagne">${IMG[m]()}</div><div class="nom">${cas(ecrit(m))}</div>${suivant()}`; voile.className = "on"; son.fete(); confettis(24);
  touche($(".go", voile), () => { son.pop(); suite(); }); dire("500", un("collant"), "m_" + m);
}
// l'anecdote : un petit théâtre illustré, avec la voix de l'ami
const scenette = k => (ANECDOTES[k] || ANECDOTES2[k])();
function theatre(k, suite) {
  const cle = DONNEES.amis[k] ? "f_" + k : k;
  voile.innerHTML = `<div class="theatre">${scenette(k)}</div><div class="rangee"><button class="rond parle" aria-label="Réécouter">${ICO.voix}</button>${suivant()}</div>`; voile.className = "on rideau";
  touche($(".parle", voile), () => dire(cle)); touche($(".go", voile), () => { son.pop(); suite(); }); dire("500", cle);
}
// le repas : une feuille d'algue par partie, jusqu'à la prochaine taille
const FEUILLE = svg(`${forme("M100 190C40 160 34 80 100 12C166 80 160 160 100 190Z", "#4fae77")}<path d="M100 180V50M100 120L70 96M100 120L130 96M100 152L74 130M100 152L126 130" fill="none" stroke="#a9e0b4" stroke-width="7" stroke-linecap="round"/>`);
async function mange(avant) {
  const s = avant, bas = STADES[s - 1], haut = STADES[s], fini = haut === undefined, tot = fini ? 0 : haut - bas, ici = etat.parties - bas;
  const v = ouvre("", mer() + `<div class="repas"><div class="t">${maTortue({ stade: s })}</div>${fini ? "" : `<div class="jauge">${rep(tot, i => `<i class="${i < ici ? "ok" : ""} ${i === ici - 1 ? "neuve" : ""}">${FEUILLE}</i>`)}<b>${s + 1}</b></div>`}${suivant(0, "tard")}</div>`);
  const n = stade(); const apres = () => { son.pop(); n > s ? croissance(s, n) : lagon(); };
  v.apres(() => { son.croc(); $(".repas .tortue").classList.add("saute"); }, 900);
  if (n > s) { $(".go").remove(); await dire("900", un("mange")); await pause(300); if (v.vivant) apres(); }
  else { touche($(".go"), apres); dire("900", fini ? "encore" : un("mange")); }
}
// la croissance : une vraie étape, avec son décor doré, sa toise et son animation
async function croissance(s, n) {
  const cadeau = ACCESSOIRES[n - 2], v = ouvre("aurore", `<i class="soleilrond"></i><div class="toise">${rep(10, i => `<i class="${10 - i <= s ? "ok" : ""}" data-n="${10 - i}">${10 - i}</i>`)}<div class="curseur" style="--n:${s}">${tortue({ bebe: s < 4 })}</div></div>
    <div class="metamorphose" style="--a:.55;width:${42 + n * 2}vmin"><i class="cocon"></i><div class="ombre0">${tortue({ bebe: s < 4 })}</div><div class="t">${maTortue({ stade: s })}</div></div><div class="etape"></div>`);
  const M = $(".metamorphose"), R = [...document.querySelectorAll(".toise>i")], C = $(".curseur");
  v.repete = null; await pause(900); if (!v.vivant) return;
  M.classList.add("tremble"); for (let i = 0; i < 9; i++) note(262 * 2 ** (i / 6), i * .22, .24, "triangle", .09); await pause(2100); if (!v.vivant) return;
  M.classList.add("eclate"); $(".t", M).innerHTML = maTortue({ stade: n }); M.style.setProperty("--a", 1); son.fete(); confettis(90);
  C.style.setProperty("--n", n); C.innerHTML = tortue({ bebe: n < 4 }); R.filter(r => +r.dataset.n <= n).forEach(r => r.classList.add("ok")); R.find(r => +r.dataset.n === n).classList.add("la");
  $(".etape").innerHTML = `<b>${n}</b>`; await dire("900", un("grandi")); if (!v.vivant) return;
  if (cadeau) {
    etat.habits = [...etat.habits.filter(h => !(TETE.includes(h) && TETE.includes(cadeau.id))), cadeau.id]; garde();
    $(".t", M).innerHTML = maTortue({ stade: n, cl: "saute" }); son.bien(); confettis(30); await dire("300", "cadeau"); if (!v.vivant) return;
  }
  touche(el(suivant(), scene), () => { son.pop(); lagon(); });
}

/* ───────── L'album des amis ───────── */
function album() {
  const v = ouvre("", mer() + barre("") + `<div class="album">${AMIS.map((a, i) => `<button data-a="${a}" class="${i < etat.amis ? dore(a) ? "or" : "" : "ombre"}" aria-label="${i < etat.amis ? nomAmi(a) : "ami mystère"}">${i < etat.amis ? dessin(a) : IMG[a]()}</button>`).join("")}<hr>${COLLANTS.map((m, i) => `<button data-m="${m}" class="${i < etat.collants ? dore(m) ? "or" : "" : "ombre"}" aria-label="${i < etat.collants ? ecrit(m).toLowerCase() : "autocollant mystère"}">${i < etat.collants ? dessin(m) : IMG[m]()}</button>`).join("")}</div>`);
  branche(v); v.repete = () => dire("album"); v.repete();
  document.querySelectorAll(".album [data-m]").forEach(b => touche(b, () => { if (b.classList.contains("ombre")) return son.non(); son.pop(); carteMot(b.dataset.m); }));
  document.querySelectorAll(".album [data-a]").forEach(b => touche(b, () => { son.pop(); if (b.classList.contains("ombre")) return dire("inconnu"); theatre(b.dataset.a, () => { voile.className = ""; voile.replaceChildren(); silence(); }); }));
}

// un autocollant de l'album : son mot, lu syllabe par syllabe
async function carteMot(m) {
  const v = vie; casse = quelCas(etat.cas, alea(2));
  voile.innerHTML = `<div class="carte">${dessin(m)}${motHTML(m)}</div><div class="rangee"><button class="rond parle" aria-label="Réécouter">${ICO.voix}</button>${suivant()}</div>`; voile.className = "on";
  const lis = () => epelle(m, $(".mot", voile)); touche($(".parle", voile), lis);
  touche($(".go", voile), () => { son.pop(); voile.className = ""; voile.replaceChildren(); silence(); });
  await pause(300); if (v.vivant && $(".carte", voile)) lis();
}

/* ───────── Cache-cache : les mots de position ───────── */
const ROCHER = svg(`${forme("M10 184C4 130 30 104 56 98C62 60 104 40 134 66C168 72 190 116 192 184Z", "#8fa3b5")}<g fill="#b4c4d1" opacity=".8"><ellipse cx="84" cy="92" rx="16" ry="9"/><ellipse cx="140" cy="112" rx="13" ry="8"/><ellipse cx="52" cy="138" rx="11" ry="7"/></g><path d="M20 184C26 160 44 168 52 184M150 184C156 158 176 164 180 184" fill="#5bb487"/>`);
const CORAIL = svg(`<g fill="none" stroke="#f0806a" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><path d="M100 188V50M100 130C50 126 40 96 42 60M100 104C150 100 160 74 156 40M100 158C62 160 24 146 18 112M100 150C146 152 178 134 182 104M70 118C70 96 74 84 74 70"/></g><g fill="none" stroke="#ffb09c" stroke-width="5" stroke-linecap="round" opacity=".8"><path d="M95 180V54M37 86V62M151 66V42M14 124V114M177 116V106"/></g>`);
const LIEUX = [ // clé, dessin, x %, bas %, largeur vmin, sens de sortie
  ["derriere_algue", "ALGUE", 14, 5, 33, -1], ["dans_coffre", "COFFRE", 41, 3, 27, -1], ["dans_seau", "SEAU", 66, 4, 20, -1], ["derriere_rocher", "ROCHER", 86, 5, 33, -1], ["sous_bateau", "BATEAU", 28, 61, 30, 1], ["derriere_corail", "CORAIL", 74, 38, 26, -1]];
const LIEUX_DEBOUT = { derriere_algue: [22, 4, 40], dans_coffre: [70, 3, 38], dans_seau: [30, 28, 27], derriere_rocher: [76, 25, 42], sous_bateau: [32, 65, 44], derriere_corail: [74, 48, 34] };
const objet = k => k === "ROCHER" ? ROCHER : k === "CORAIL" ? CORAIL : IMG[k]();
function cache() {
  const v = ouvre("", mer(true) + barre(`<div class="perles">${"<i></i>".repeat(etat.amis >= 4 ? 7 : 4)}</div>`) + `<div class="cachette"></div>`);
  branche(v); const Z = $(".cachette"), perles = document.querySelectorAll(".perles i"), debout = innerWidth < innerHeight * .75; let faits = 0, occupe = false, rate, minuteur;
  Z.innerHTML = LIEUX.map(([k, o, x, y, w]) => { if (debout) [x, y, w] = LIEUX_DEBOUT[k]; return `<div class="lieu" data-k="${k}" style="left:${x}%;bottom:${y}%;width:${w}vmin"><div class="cache"></div><button aria-label="${DONNEES.lieux[k].replace(/^\S+ /, "")}">${objet(o)}</button></div>`; }).join("");
  const L = [...Z.children]; let qui, ou, invites = melange(AMIS.slice(0, etat.amis)), places = melange(L);
  const indice = () => { clearTimeout(minuteur); minuteur = v.apres(() => ou.classList.add("indice"), 9000); };
  function manche() {
    if (faits === 4) return etat.amis >= 4 ? quiEst() : recompense();
    qui = invites[faits % invites.length]; ou = places[faits]; rate = 0; occupe = false; $(".cache", ou).innerHTML = dessin(qui); indice(); v.repete = () => occupe || dire("ou_" + qui, "150", "ici_" + ou.dataset.k);
    dire(...(faits ? ["200"] : ["g_cache", "200"]), "ou_" + qui, "150", "ici_" + ou.dataset.k);
  }
  L.forEach(l => touche($("button", l), async () => {
    if (occupe) return; const b = $("button", l);
    if (l !== ou) { son.non(); b.classList.remove("non"); void b.offsetWidth; b.classList.add("non"); if (++rate > 1) ou.classList.add("indice"); return dire("non_vide", "150", "ici_" + ou.dataset.k); }
    occupe = true; clearTimeout(minuteur); l.classList.remove("indice"); l.classList.add("trouve", l.dataset.k === "sous_bateau" ? "bas" : "haut"); son.pop(); son.bien(); perles[faits++].classList.add("ok");
    await dire("250", un("coucou"), bravo()); await pause(300); if (!v.vivant) return; l.classList.remove("trouve"); await pause(450); if (v.vivant) manche();
  }));
  // deuxième partie : tout le monde est visible, on répond à « qui est… ? »
  function quiEst() {
    const P = melange(["sur", "devant", "derriere", "a_cote"]), I = melange(AMIS.slice(0, etat.amis)).slice(0, 4), pos = { sur: [50, 60, 4], devant: [50, 2, 5], derriere: [67, 47, 1], a_cote: [19, 8, 4] }; let k = 0, bloque = false;
    Z.innerHTML = `<div class="scenecoffre"><div class="gros">${IMG.COFFRE()}</div>${P.map((p, i) => `<button class="qui" data-p="${p}" data-a="${I[i]}" aria-label="${nomAmi(I[i])}" style="left:${pos[p][0]}%;bottom:${pos[p][1]}%;z-index:${pos[p][2]}">${dessin(I[i])}</button>`).join("")}</div>`;
    const q = () => dire(...(k ? ["200"] : ["g_qui", "200"]), "qui_" + P[k] + "_coffre"); v.repete = () => bloque || dire("qui_" + P[k] + "_coffre");
    document.querySelectorAll(".qui").forEach(b => touche(b, async () => {
      if (bloque) return; b.classList.remove("saute", "non"); void b.offsetWidth;
      if (b.dataset.p !== P[k]) { son.non(); b.classList.add("non"); return dire("a_" + b.dataset.a, "150", un("presque"), "150", "qui_" + P[k] + "_coffre"); }
      bloque = true; son.bien(); b.classList.add("saute"); perles[faits++].classList.add("ok"); await dire("a_" + b.dataset.a, bravo()); if (!v.vivant) return;
      if (++k === 3) return recompense(); bloque = false; q();
    })); q();
  }
  manche();
}

/* ───────── Compter des quantités : combien ? puis en ajouter ───────── */
function combien() {
  const v = ouvre("", mer() + barre(`<div class="perles">${"<i></i>".repeat(6)}</div>`) + `<div class="banc"></div><div class="nombres"></div>`); branche(v);
  const banc = $(".banc"), nb = $(".nombres"), perles = document.querySelectorAll(".perles i"); let k = 0, n = 0, occupe = true, enfants = [], consigne;
  const max = 5 + Math.floor((finesse("compter") - 1) * 2); let fautes = 0;
  function ajoute(m) { // range les bébés sur une grille un peu désordonnée
    for (let i = 0; i < m; i++) { const e = el(`<div class="bebe" style="animation-delay:${i * .12}s"><div class="flotte" style="animation-delay:${-Math.random() * 3}s">${tortue({ bebe: true, coque: pige(COQUES) })}</div><b></b></div>`, banc); enfants.push(e); }
    n += m; range();
  }
  const range = () => {
    enfants.forEach((e, i) => { const c = innerWidth > innerHeight ? 5 : 3, li = Math.ceil(enfants.length / c), r = Math.floor(i / c), dans = Math.min(c, enfants.length - r * c); e.style.left = ((i % c) + .5 + (c - dans) / 2) * 100 / c + (r % 2 ? 2 : -2) + "%"; e.style.top = (r + .5) * 100 / li + (i % 2 ? 3 : -3) + "%"; e.style.width = Math.min(100 / c * .82, 24) + "%"; });
  };
  // au niveau 3, des bébés s'en vont aussi
  function enleve(m) { n -= m; enfants.splice(-m).forEach(e => { e.classList.add("parti"); v.apres(() => e.remove(), 1100); }); v.apres(range, 700); }
  function pose() {
    occupe = false; const s = new Set([n]); while (s.size < 3) { const x = n + pige([-2, -1, 1, 2]); if (x > 0) s.add(x); }
    nb.innerHTML = [...s].sort((a, b) => a - b).map(x => `<button class="lettre">${x}</button>`).join(""); nb.querySelectorAll("button").forEach(b => touche(b, () => repond(b)));
  }
  async function compte() { for (let i = 0; i < enfants.length; i++) { const e = enfants[i]; $("b", e).textContent = i + 1; e.classList.add("vu"); if (!await dire("n" + (i + 1))) return false; if (!v.vivant) return false; } return true; }
  const nettoie = () => enfants.forEach(e => e.classList.remove("vu"));
  async function repond(b) {
    if (occupe) return; occupe = true;
    if (+b.textContent !== n) { fautes++; son.non(); b.classList.add("non", "grise"); await dire("an" + b.textContent, "on_compte"); if (!v.vivant) return; await compte(); if (!v.vivant) return; nettoie(); occupe = false; return; }
    b.classList.add("bon"); son.bien(); perles[k++].classList.add("ok"); await dire("n" + n, bravo()); if (!v.vivant) return;
    if (k === 6) { etat.compter++; bilan("compter", 1 - fautes / 6); return recompense(); }
    nb.replaceChildren(); if (k % 2) { consigne = niveau("compter") === 3 && k % 4 === 3 && n > 3 ? "combien_moins" : "combien_plus"; consigne === "combien_plus" ? ajoute(1 + alea(3)) : enleve(1 + alea(Math.min(3, n - 2))); dire("300", consigne); pose(); } else manche();
  }
  function manche() { banc.replaceChildren(); enfants = []; n = 0; ajoute(3 + alea(max - 2)); pose(); dire(...(k ? ["300"] : []), "g_combien"); }
  v.repete = () => occupe || dire(k % 2 ? consigne : "g_combien"); manche();
}

/* ───────── L'atelier : colorier, inventer une scène, s'habiller ───────── */
const PINCEAU = svg(`<path d="M172 20L92 104L112 122L184 34C190 24 180 14 172 20Z" fill="#f3b553"/><path d="M92 104L112 122L98 136L80 116Z" fill="#a9b8c2"/><path d="M80 116L98 136C92 166 60 180 20 176C44 164 42 126 80 116Z" fill="#f0745a"/>`);
TUILES.atelier = svg(`<rect width="200" height="200" fill="#f7c9d6"/><path d="M100 40C156 40 184 74 180 108C176 140 146 128 134 142C122 158 134 176 104 176C54 176 20 146 20 108C20 68 54 40 100 40Z" fill="#fffaf0"/><circle cx="62" cy="86" r="15" fill="#f0745a"/><circle cx="104" cy="70" r="15" fill="#ffc857"/><circle cx="146" cy="90" r="15" fill="#46a9c9"/><circle cx="52" cy="126" r="15" fill="#7cc98a"/><circle cx="88" cy="148" r="13" fill="#b089dc"/>`);
TUILES.cache = svg(`<rect width="200" height="200" fill="#3fa9b5"/><path d="M0 164Q60 146 110 162T200 156V200H0Z" fill="#f0d9a4"/><g transform="translate(66 22) scale(.62)">${IMG.POULPE().replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g><g transform="translate(18 78) scale(.56)">${IMG.ALGUE().replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g><g transform="translate(80 74) scale(.6)">${ROCHER.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g>`);
function atelier() {
  const v = ouvre("papier", barre("") + `<div class="portes"><button aria-label="Colorier"><span>${PINCEAU}</span><em>Colorier</em></button><button aria-label="Autocollants"><span>${dessin(etat.amis ? AMIS[etat.amis - 1] : "ÉTOILE")}</span><em>Coller</em></button><button aria-label="Costumes"><span>${maTortue()}</span><em>M'habiller</em></button></div>`);
  branche(v); v.repete = () => dire("atelier"); if (!atelier.vu) { atelier.vu = true; v.repete(); }
  document.querySelectorAll(".portes button").forEach((b, i) => touche(b, () => { son.pop(); [galerie, tableau2, costumes][i](); }));
}
const retourAtelier = () => { $("#maison").replaceWith(el(`<button class="rond" id="maison" aria-label="Retour à l'atelier">${ICO.retour}</button>`)); touche($("#maison"), () => { son.pop(); atelier(); }); };
ICO.retour = svg(`<path d="M160 100H50M92 52L44 100L92 148" fill="none" stroke="#0f5e73" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>`);
ICO.ok = svg(`<path d="M44 104L84 144L158 60" fill="none" stroke="#fff" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>`);

ICO.defaire = svg(`<path d="M58 78H122A38 38 0 0 1 122 154H74" fill="none" stroke="#0f5e73" stroke-width="20" stroke-linecap="round"/><path d="M84 38L42 78L84 118" fill="none" stroke="#0f5e73" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`);
ICO.gomme = svg(`<g transform="rotate(-38 100 96)"><rect x="34" y="62" width="132" height="68" rx="14" fill="#fff" stroke="#0f5e73" stroke-width="10"/><path d="M48 62H98V130H48A14 14 0 0 1 34 116V76A14 14 0 0 1 48 62Z" fill="#f28fb0" stroke="#0f5e73" stroke-width="10"/></g><path d="M60 178H164" stroke="#0f5e73" stroke-width="12" stroke-linecap="round"/>`);
// revenir en arrière et tout effacer. Pas de question à lire : si la gomme a été touchée par erreur, la flèche clignote et remet tout.
const OUTILS = `<div class="outils"><button class="rond" id="defaire" aria-label="Revenir en arrière">${ICO.defaire}</button><button class="rond" id="gomme" aria-label="Tout effacer">${ICO.gomme}</button></div>`;
function outils(photo, remet, vide) { // photo : copie de l'œuvre ; remet : la rétablit ; vide : l'efface, ou renvoie false s'il n'y a rien à effacer
  let passe = []; const D = $("#defaire"), montre = () => { D.classList.toggle("eteint", !passe.length); }; montre();
  touche(D, () => { D.classList.remove("rappel"); if (!passe.length) return; remet(passe.pop()); son.glisse(); montre(); });
  touche($("#gomme"), () => { const p = photo(); if (vide() === false) return; passe.push(p); son.glisse(); montre(); D.classList.add("rappel"); });
  return { note(p = photo()) { passe.push(p); if (passe.length > 60) passe.shift(); D.classList.remove("rappel"); montre(); }, oublie() { passe = []; D.classList.remove("rappel"); montre(); } };
}

const aColorier = () => [...AMIS.slice(0, etat.amis), ...COLLANTS.slice(0, etat.collants)];
function galerie() {
  const l = aColorier(); if (!l.length) l.push("ÉTOILE");
  const v = ouvre("papier", barre("") + `<div class="album feuilles">${l.map(a => `<button data-a="${a}" aria-label="${a.toLowerCase()}">${etat.coul[a] ? dessin(a) : pageBlanche(a)}</button>`).join("")}</div>`);
  branche(v); retourAtelier(); v.repete = () => { }; document.querySelectorAll(".album button").forEach(b => touche(b, () => { son.pop(); colorier(b.dataset.a); }));
}
// transforme un dessin en coloriage : chaque couleur du dessin devient une zone à remplir
const HORS = new Set(["#ffffff", "#fff", "#1d3345", "#ff8f86", "#12324a", "none"]);
function pageBlanche(a, c = {}) {
  const d = new DOMParser().parseFromString(IMG[a]().replaceAll("url(#meduse)", "#f0b4d8").replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '), "image/svg+xml").documentElement;
  const herite = (e, n) => { for (; e && e.getAttribute; e = e.parentNode) if (e.getAttribute(n)) return e.getAttribute(n).toLowerCase(); return "none"; };
  for (const e of [...d.querySelectorAll("path,circle,ellipse,rect,polygon,line")]) {
    if (e.closest(".oeil,defs,clipPath")) continue;
    const f = herite(e, "fill"), t = herite(e, "stroke"), plein = /^#/.test(f) && !HORS.has(f), trait = /^#/.test(t) && !HORS.has(t);
    if (/^url/.test(f) || /^url/.test(t)) { e.setAttribute("style", "pointer-events:none;opacity:.55"); continue; }
    if (plein) { e.setAttribute("fill", c[f] || "#fffefb"); e.dataset.z = f; if (!trait && t === "none") { e.setAttribute("stroke", "#8fa9b5"); e.setAttribute("stroke-width", "2.4"); e.setAttribute("stroke-linejoin", "round"); } }
    if (trait) {
      const o = e.cloneNode(), w = +herite(e, "stroke-width") || 1; if (!plein) { e.dataset.z = t; if (w > 4) { o.setAttribute("stroke", "#8fa9b5"); o.setAttribute("stroke-width", w + 4.5); o.setAttribute("fill", "none"); o.removeAttribute("data-z"); o.setAttribute("style", "pointer-events:none"); e.before(o); } }
      e.setAttribute("stroke", c[t] || (w > 4 ? "#fffefb" : "#b9cad2"));
      if (plein && t !== f) e.dataset.z = f;
    }
  }
  return d.outerHTML;
}
const PALETTE = ["#e8574a", "#f58a3c", "#ffc857", "#fff27a", "#8fd06a", "#3f9d77", "#5fd0c8", "#46a9e0", "#3a66b8", "#9a6fd0", "#f07fb0", "#ffc2d8", "#a9744a", "#5b6b78", "#fffefb"];
function colorier(a) {
  let c = { ...etat.coul[a] }, choisi = PALETTE[0];
  const v = ouvre("papier", barre(OUTILS) + `<div class="chevalet"><div class="feuille"></div><div class="pots">${PALETTE.map((p, i) => `<button class="${i ? "" : "la"}" style="background:${p}" aria-label="Couleur ${i + 1}"></button>`).join("")}</div></div><button class="go fini" aria-label="J'ai fini">${ICO.ok}</button>`);
  branche(v); $("#maison").replaceWith(el(`<button class="rond" id="maison" aria-label="Retour">${ICO.retour}</button>`)); touche($("#maison"), () => { son.pop(); galerie(); });
  v.repete = () => dire("colorier"); v.repete(); const F = $(".feuille"), dessine = () => F.innerHTML = pageBlanche(a, c); dessine();
  const retient = () => { dessine(); if (Object.keys(c).length) etat.coul[a] = { ...c }; else delete etat.coul[a]; garde(); };
  const O = outils(() => ({ ...c }), p => { c = p; retient(); }, () => { if (!Object.keys(c).length) return false; c = {}; retient(); });
  document.querySelectorAll(".pots button").forEach((b, i) => touche(b, () => { choisi = PALETTE[i]; note(330 + i * 40, 0, .12, "triangle", .12); $(".pots .la")?.classList.remove("la"); b.classList.add("la"); }));
  F.addEventListener("pointerdown", ev => {
    // vise aussi un peu autour du doigt, pour les petites zones
    let z; for (const [x, y] of [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9], [16, 16], [-16, -16], [16, -16], [-16, 16]]) if (z = document.elementFromPoint(ev.clientX + x, ev.clientY + y)?.closest?.("[data-z]")) break;
    if (!z) return; z = z.dataset.z; const teint = choisi === "#fffefb" ? undefined : choisi; son.pop(); if (c[z] === teint) return;
    O.note(); if (teint) c[z] = teint; else delete c[z]; retient();
  });
  touche($(".fini"), async () => { if (!etat.coul[a]) return galerie(); $(".fini").remove(); $(".outils").remove(); F.innerHTML = dessin(a); F.classList.add("saute"); son.fete(); confettis(40); await dire("300", DONNEES.amis[a] ? "colorie_ok" : bravo()); await pause(500); if (v.vivant) galerie(); });
}
// les autocollants : on tape pour en poser un, on le glisse, on le tape pour changer sa taille. Trois décors, donc trois tableaux gardés.
const DECORS = [["Le jour", () => mer(true)], ["Sous l'eau", () => mer()], ["La nuit", () => mer(true) + `<div class="nuit"><i></i></div>`]];
let decor = 0;
function tableau2() {
  const l = aColorier(), v = ouvre("", `<div class="scenerie"></div><div class="collage"></div>` + barre(OUTILS) + `<div class="decors">${DECORS.map((d, i) => `<button class="d${i}" aria-label="${d[0]}"></button>`).join("")}</div><div class="planche">${["TORTUE", ...l].map(a => `<button data-a="${a}" aria-label="${a.toLowerCase()}">${a === "TORTUE" ? maTortue() : dessin(a)}</button>`).join("")}</div>`);
  branche(v); retourAtelier(); v.repete = () => dire("tableau"); v.repete(); const Z = $(".collage"), tailles = [1, 1.5, 2.2, .65]; let haut = 1;
  const ici = () => etat.tableau.filter(o => (o.f || 0) === decor), photo = () => etat.tableau.map(o => ({ ...o })), ote = o => etat.tableau.splice(etat.tableau.indexOf(o), 1);
  const remplit = () => { Z.replaceChildren(); ici().forEach(o => pose(o)); };
  const O = outils(photo, p => { etat.tableau = p; garde(); remplit(); }, () => { if (!ici().length) return false; etat.tableau = etat.tableau.filter(o => (o.f || 0) !== decor); garde(); remplit(); });
  function pose(o, neuf) {
    const e = el(`<div class="collant ${neuf ? "neuf" : ""}">${o.a === "TORTUE" ? maTortue() : dessin(o.a)}</div>`, Z), place = () => { e.style.left = o.x + "%"; e.style.top = o.y + "%"; e.style.width = 15 * o.s + "vmin"; }; place(); e.style.zIndex = ++haut; let g = null;
    e.addEventListener("pointerdown", ev => { ev.stopPropagation(); if (!etat.tableau.includes(o)) return; try { e.setPointerCapture(ev.pointerId); } catch { } g = { x: ev.clientX, y: ev.clientY, ox: o.x, oy: o.y, bouge: false, avant: photo() }; e.style.zIndex = ++haut; ote(o); etat.tableau.push(o); e.classList.remove("neuf"); });
    e.addEventListener("pointermove", ev => { if (!g) return; const dx = ev.clientX - g.x, dy = ev.clientY - g.y; if (Math.hypot(dx, dy) > 9) g.bouge = true; if (g.bouge) { o.x = borne(g.ox + dx / Z.clientWidth * 100, 2, 98); o.y = borne(g.oy + dy / Z.clientHeight * 100, 4, 100); place(); e.classList.toggle("dehors", o.y > 84); } });
    const lache = () => { if (!g) return; if (!etat.tableau.includes(o)) { g = null; return; } O.note(g.avant); if (!g.bouge) { o.s = tailles[(tailles.indexOf(o.s) + 1) % 4]; place(); son.pop(); } else if (o.y > 84) { ote(o); e.remove(); son.glisse(); } g = null; garde(); };
    e.addEventListener("pointerup", lache); e.addEventListener("pointercancel", lache);
  }
  const choisit = i => { decor = i; $(".scenerie").innerHTML = DECORS[i][1](); document.querySelectorAll(".decors button").forEach((b, j) => b.classList.toggle("la", i === j)); O.oublie(); remplit(); }; choisit(decor);
  document.querySelectorAll(".decors button").forEach((b, i) => touche(b, () => { if (i === decor) return; son.pop(); choisit(i); }));
  document.querySelectorAll(".planche button").forEach(b => touche(b, () => { O.note(); const t = ici(); if (t.length >= 40) { ote(t[0]); Z.firstElementChild?.remove(); } const o = { a: b.dataset.a, x: 30 + alea(40), y: 34 + alea(26), s: 1, f: decor }; etat.tableau.push(o); pose(o, true); son.pop(); garde(); }));
}
function costumes() {
  const n = stade(), v = ouvre("papier", barre("") + `<div class="cabine"><div class="miroir"></div><div class="cintres">${ACCESSOIRES.map((a, i) => `<button data-i="${i}" class="${i < n - 1 ? "" : "ferme2"}" aria-label="Costume ${i + 1}">${i < n - 1 ? tortue({}).replace(a.couche === "dessous" ? /^\s*<svg[^>]*>/ : /<\/svg>\s*$/, x => a.couche === "dessous" ? x + a.svg : a.svg + x) : `<b>${i + 2}</b>`}</button>`).join("")}</div><div class="pots">${COQUES.map((c, i) => `<button class="${i === etat.couleur ? "la" : ""}" style="background:${c[0]}" aria-label="Couleur ${i + 1}"></button>`).join("")}</div></div>`);
  branche(v); retourAtelier(); v.repete = () => dire("habits"); v.repete(); const M = $(".miroir");
  const montre = () => { M.innerHTML = `<div class="flotte">${maTortue()}</div>`; document.querySelectorAll(".cintres button").forEach(b => b.classList.toggle("la", etat.habits.includes(ACCESSOIRES[b.dataset.i].id))); }; montre();
  document.querySelectorAll(".cintres button").forEach(b => touche(b, () => {
    if (b.classList.contains("ferme2")) { son.non(); return; } const id = ACCESSOIRES[b.dataset.i].id, porte = etat.habits.includes(id);
    etat.habits = etat.habits.filter(h => h !== id && !(TETE.includes(h) && TETE.includes(id) && !porte)); if (!porte) etat.habits.push(id); garde(); son.pop(); montre(); if (!porte) dire("habit_ok");
  }));
  document.querySelectorAll(".pots button").forEach((b, i) => touche(b, () => { etat.couleur = i; teinte(); garde(); son.pop(); $(".pots .la")?.classList.remove("la"); b.classList.add("la"); montre(); }));
}

/* ───────── Coin des parents ───────── */
const CAS = [["MAJ", "MAJUSCULES"], ["min", "minuscules"], ["deux", "Les deux"]];
const NIVEAUX = [["compter", "Compter", "1 : compter dans l'ordre. 2 : trouver le nombre caché, comparer deux nombres. 3 : nombres qui se ressemblent, retirer."], ["lettres", "Lettres", "1 : attraper les lettres du mot. 2 : lettres faciles à confondre, paires majuscule et minuscule. 3 : lettres dictées, jeu de mémoire."],
  ["lire", "Lire", "1 : choisir parmi trois. 2 : choisir parmi quatre, remettre les syllabes dans l'ordre. 3 : remettre les lettres dans l'ordre."], ["trace", "Écrire", "1 : une lettre à la fois. 2 : le mot entier sur une ligne. 3 : le mot entier, sans le chemin."]];
function parents() {
  silence(); const lus = Object.entries(etat.lus).filter(x => x[1] > 0).map(x => x[0].toLowerCase()), s = stade();
  const seg = (nom, liste, val) => `<div class="seg" data-n="${nom}">${liste.map(([k, t]) => `<button data-v="${k}" class="${String(k) === String(val) ? "ok" : ""}">${t}</button>`).join("")}</div>`, pl = n => n > 1 ? "s" : "";
  voile.innerHTML = `<div class="papiers"><h2>Coin des parents</h2>
  <fieldset><legend><label for="prenom">Prénom de l'enfant</label></legend><div class="seg"><input id="prenom" type="text" maxlength="16" value="${etat.prenom}" autocapitalize="words" autocomplete="off" autocorrect="off" spellcheck="false"><button id="ecoute">Écouter</button></div><p id="ecriture"></p></fieldset><p><b>${etat.parties}</b> partie${pl(etat.parties)} jouée${pl(etat.parties)}. La tortue est à l'étape <b>${s}</b> sur 10${STADES[s] ? ` (prochaine dans ${STADES[s] - etat.parties})` : ""}. <b>${etat.amis}</b> ami${pl(etat.amis)} sur ${AMIS.length}, <b>${etat.collants}</b> autocollant${pl(etat.collants)} sur ${COLLANTS.length}${etat.ors ? `, dont <b>${etat.ors}</b> dessin${pl(etat.ors)} doré${pl(etat.ors)} sur ${DORES.length}` : ""}.<br>Nombres vus : jusqu'à <b>${etat.compte}</b>. Mots écrits dans le sable : <b>${etat.trace}</b>.<br>Mots lus du premier coup (${lus.length} sur ${IMAGES.length}) : ${lus.length ? lus.join(", ") : "aucun pour l'instant"}.</p>
  <fieldset><legend>Les œufs commencent après</legend>${seg("compte", [0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map(n => [n, n]).concat([[100, "Jusqu'à 100 : acquis"]]), etat.compte)}</fieldset>
  <fieldset><legend>Lettres dans « Lettres » et « Lire »</legend>${seg("cas", CAS, etat.cas)}</fieldset>
  <fieldset><legend>Lettres à tracer dans « Écrire »</legend>${seg("casTrace", CAS, etat.casTrace)}</fieldset>
  <fieldset class="niveaux"><legend>Difficulté</legend><p>Auto : les jeux deviennent un peu plus difficiles après les réussites, et plus faciles quand l'enfant bute. De temps en temps, une partie plus simple permet de souffler.</p>${NIVEAUX.map(([j, nom, t]) => `<div><b>${nom}</b>${seg("niv." + j, [[0, `Auto${etat.niv[j] ? "" : ` (${palier(j)})`}`], [1, 1], [2, 2], [3, 3]], etat.niv[j] || 0)}<p>${t}</p></div>`).join("")}</fieldset>
  <fieldset><legend>Passer la progression sur un autre appareil</legend><textarea id="code" rows="2" aria-label="Code de sauvegarde" placeholder="Collez ici le code copié sur l'autre appareil" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea><div class="seg"><button id="copie">Copier mon code</button><button id="reprise">Reprendre ce code</button></div><p id="avis" role="status"></p></fieldset>
  <p>La progression reste sur cet appareil. Voix de la tortue : Christine, créée avec elevenlabs.io. Voix des amis et syllabes : Kyutai TTS (CC BY 4.0, mélodie modifiée). Police Andika (SIL).</p><button class="fin">Revenir au jeu</button><button class="raz">Tout recommencer</button></div>`;
  voile.className = "on";
  const montreNom = () => { const c = ecrit("JULINE"); $("#ecriture").textContent = `S'écrira ${c} dans les jeux.` + (autreNom() ? " Le prénom est dit par la voix de l'appareil." : ""); document.title = titre(); };
  $("#prenom").addEventListener("input", e => { const p = propreNom(e.target.value); if (!capitales(p)) return void ($("#ecriture").textContent = "Écrivez au moins une lettre."); etat.prenom = p; garde(); montreNom(); }); montreNom();
  $("#prenom").addEventListener("keydown", e => { if (e.key === "Enter") e.target.blur(); }); touche($("#ecoute"), () => { reveilleSon(); dire("m_JULINE"); });
  const avis = t => $("#avis").textContent = t;
  voile.querySelectorAll(".seg[data-n] button").forEach(b => touche(b, () => { const n = b.parentNode.dataset.n, y = $(".papiers").scrollTop; if (n.startsWith("niv.")) etat.niv = { ...etat.niv, [n.slice(4)]: +b.dataset.v }; else etat[n] = n === "compte" ? +b.dataset.v : b.dataset.v; garde(); parents(); $(".papiers").scrollTop = y; }));
  touche($("#copie"), async () => { const c = btoa(unescape(encodeURIComponent(JSON.stringify(etat)))); $("#code").value = c; $("#code").select(); try { await navigator.clipboard.writeText(c); avis("Code copié. Collez-le dans le coin des parents de l'autre appareil."); } catch { avis("Le code est affiché ci-dessus : sélectionnez-le et copiez-le."); } });
  touche($("#reprise"), () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($("#code").value.trim())))); if (typeof o.parties !== "number" || typeof o.amis !== "number") throw 0; etat = propre(o); garde(); teinte(); parents(); avis("Progression reprise."); } catch { avis("Ce code n'est pas valable. Copiez-le en entier depuis l'autre appareil."); } });
  touche($(".fin"), () => etat.couleur < 0 ? debut() : lagon()); const r = touche($(".raz"), () => { if (r.dataset.sur) { etat = { ...vide(), prenom: etat.prenom }; garde(); seance = 0; teinte(); choisir(); } else { r.dataset.sur = 1; r.textContent = "Toucher encore pour tout effacer"; } });
}
// ne garde d'un code collé que des valeurs attendues (il ne doit jamais pouvoir injecter autre chose)
function propre(o) {
  const e = vide(); e.prenom = reprend({ prenom: o.prenom }).prenom; const ent = (x, m) => Number.isFinite(x) ? borne(Math.floor(x), 0, m) : 0, hexa = /^#[0-9a-f]{6}$/i;
  for (const k of ["parties", "faits", "compter", "lettres", "lire", "trace"]) e[k] = ent(o[k], 1e6);
  e.couleur = Number.isFinite(o.couleur) ? borne(Math.floor(o.couleur), -1, COQUES.length - 1) : -1; e.compte = Math.floor(ent(o.compte, 100) / 10) * 10; e.amis = ent(o.amis, AMIS.length); e.collants = ent(o.collants, COLLANTS.length); e.ors = e.amis === AMIS.length && e.collants === COLLANTS.length ? ent(o.ors, DORES.length) : 0; for (const k of ["cas", "casTrace"]) e[k] = ["min", "deux"].includes(o[k]) ? o[k] : "MAJ"; const q = reprend({ trace: e.trace, lettres: e.lettres, compter: e.compter, lire: e.lire }); e.force = q.force;
  for (const j in JEUX) { if ([1, 2, 3].includes(o.niv?.[j])) e.niv[j] = o.niv[j]; if (Number.isFinite(o.force?.[j])) e.force[j] = borne(o.force[j], 1, 3.9); }
  for (const f of ["ecrits", "peches"]) if (o[f] && typeof o[f] === "object") { for (const m of MOTS) if (o[f][m]) e[f][m] = ent(o[f][m], 999); } else e[f] = q[f];
  for (const m of MOTS) if (o.lus?.[m]) e.lus[m] = ent(o.lus[m], 999);
  e.habits = Array.isArray(o.habits) ? [...new Set(o.habits)].filter(i => ACCESSOIRES.some(a => a.id === i)) : [];
  for (const a of [...AMIS, ...COLLANTS]) { const c = o.coul?.[a]; if (c && typeof c === "object") { const q = Object.fromEntries(Object.entries(c).filter(([x, y]) => hexa.test(x) && hexa.test(y))); if (Object.keys(q).length) e.coul[a] = q; } }
  if (Array.isArray(o.tableau)) e.tableau = o.tableau.filter(t => t && (t.a === "TORTUE" || aConnu(t.a)) && [t.x, t.y, t.s].every(Number.isFinite)).slice(0, 120).map(t => ({ a: t.a, x: borne(t.x, 0, 100), y: borne(t.y, 0, 100), s: borne(t.s, .5, 3), f: ent(t.f, 2) }));
  return e;
}
const aConnu = a => AMIS.includes(a) || COLLANTS.includes(a);

/* ───────── C'est parti ───────── */
document.body.insertAdjacentHTML("afterbegin", DEFS + DEFS_AN + DEFS_AB);
for (const e of ["contextmenu", "gesturestart", "dblclick"]) document.addEventListener(e, x => { if (!x.target.closest?.("textarea,input")) x.preventDefault(); });
teinte(); debut();
if (window === top && "serviceWorker" in navigator && document.querySelector("link[rel=manifest]")) navigator.serviceWorker.register("sw.js").catch(() => { });
