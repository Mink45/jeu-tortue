"use strict";
// Exercices de la version 3 : niveaux, minuscules, nombres cachés, majuscule et minuscule, mots mélangés. À charger entre jeu.js et plus.js.

/* ───────── Minuscules d'imprimerie, trait par trait (ligne de pied à 135, hauteur des petites lettres à 50) ───────── */
const ROND = "M80 74C72 42 18 40 18 93C18 146 74 144 80 108", BOSSE = "M22 78C32 41 78 40 78 80V135", PANSE = "M22 78C32 41 82 40 82 93C82 146 32 144 22 108";
Object.assign(TRAITS, {
  a: [ROND, "M80 50V135"], b: ["M22 5V135", PANSE], c: ["M82 68C66 40 18 42 18 93C18 144 66 146 82 118"], d: [ROND, "M80 5V135"], e: ["M20 92H82C84 36 18 36 18 93C18 146 66 146 82 120"],
  f: ["M72 9C52 0 38 10 38 34V135", "M16 52H66"], g: [ROND, "M80 50V150C80 190 34 190 22 172"], h: ["M22 5V135", BOSSE], i: ["M50 50V135", "M50 18V25"], j: ["M58 50V154C58 184 34 188 24 178", "M58 18V25"],
  k: ["M24 5V135", "M74 50L24 100", "M42 83L80 135"], l: ["M40 5V112C40 132 52 138 64 132"], m: ["M8 50V135", "M8 78C14 41 50 40 50 80V135", "M50 78C56 41 92 40 92 80V135"], n: ["M22 50V135", BOSSE], o: ["M50 50C6 50 6 135 50 135C94 135 94 50 50 50"],
  p: ["M22 50V185", PANSE], q: [ROND, "M80 50V185"], r: ["M34 50V135", "M34 84C38 56 54 46 74 52"], s: ["M74 62C60 42 24 44 26 68C28 94 74 88 76 112C78 142 32 144 20 122"], t: ["M42 22V112C42 134 58 140 74 131", "M20 50H70"], u: ["M22 50V102C22 146 68 146 78 104", "M78 50V135"],
  v: ["M16 50L50 135L84 50"], w: ["M4 50L27 135L50 56L73 135L96 50"], x: ["M20 50L80 135", "M80 50L20 135"], y: ["M18 50L52 130", "M84 50L36 185"], z: ["M22 50H78L20 135H82"],
});
{ const chapeau = "M30 34L50 14L70 34", points = ["M34 18V25", "M66 18V25"];
  Object.assign(TRAITS, { é: [...TRAITS.e, "M66 10L46 30"], è: [...TRAITS.e, "M36 10L56 30"], ê: [...TRAITS.e, chapeau], ë: [...TRAITS.e, ...points], â: [...TRAITS.a, chapeau], ô: [...TRAITS.o, chapeau], î: [TRAITS.i[0], chapeau], ï: [TRAITS.i[0], ...points], ç: [...TRAITS.c, "M50 135V145C64 145 64 160 44 159"] }); }

/* ───────── Compter : le nombre caché, puis le plus grand ou le plus petit ───────── */
const porteur = n => `${tortue({ bebe: true, coque: pige(COQUES) })}<b>${n}</b>`;
const entre = (n, max) => n >= 1 && n <= max;
function trou() {
  const N = 6, max = Math.max(10, etat.compte); let dur = niveau("compter") === 3, justes = 0, suite = 0, k = 0, n, occupe, rate;
  const v = ouvre("", mer() + barre(`<div class="perles">${"<i></i>".repeat(N)}</div>`) + `<div class="file"></div><div class="nombres"></div>`); branche(v);
  const Z = $(".file"), nb = $(".nombres"), perles = document.querySelectorAll(".perles i"); v.repete = () => occupe || dire("g_trou");
  function manche() {
    occupe = false; rate = 0; const pas = dur && max >= 60 && k % 3 === 2 ? 10 : 1, d = pas === 10 ? 10 * (1 + alea(max / 10 - 4)) : 1 + alea(max - 4); let S = [0, 1, 2, 3, 4].map(x => d + x * pas); if (dur && k % 3 === 1) S.reverse(); // à l'envers
    const c = k ? alea(5) : 2; n = S[c]; const faux = new Set(), veut = dur ? 3 : 2;
    for (const x of melange([n + 10, n - 10, +String(n).split("").reverse().join(""), Math.max(...S) + pas, Math.min(...S) - pas])) if (entre(x, Math.max(20, max)) && !S.includes(x) && faux.size < veut) faux.add(x);
    while (faux.size < veut) { const x = 1 + alea(Math.max(20, max)); if (!S.includes(x)) faux.add(x); }
    Z.innerHTML = S.map((x, i) => `<div class="${i === c ? "vide" : ""}" style="animation-delay:${i * .1}s">${porteur(i === c ? "?" : x)}</div>`).join("");
    nb.innerHTML = [n, ...faux].sort((a, b) => a - b).map(x => `<button class="lettre">${x}</button>`).join(""); nb.style.setProperty("--k", veut + 1); nb.querySelectorAll("button").forEach(b => touche(b, () => repond(b)));
    dire("200", "g_trou");
  }
  async function repond(b) {
    if (occupe) return; const x = +b.textContent;
    if (x !== n) { son.non(); b.classList.add("non", "grise"); if (++rate > 1) [...nb.children].find(q => +q.textContent === n).classList.add("aide"); return dire("an" + x, "120", un("presque")); }
    occupe = true; son.bien(); b.classList.remove("aide"); b.classList.add("bon"); const t = $(".vide", Z); t.className = "trouvee"; $("b", t).textContent = n; perles[k++].classList.add("ok");
    await dire("n" + n, "100", bravo()); await pause(250); if (!v.vivant) return; if (!rate) { justes++; suite = 0; } else if (++suite === 2) dur = false; if (k < N) return manche(); etat.compter++; bilan("compter", justes / N); recompense();
  }
  manche();
}
function duel() {
  const N = 8, max = Math.max(10, etat.compte); let dur = niveau("compter") === 3, justes = 0, suite = 0, k = 0, grand, bon, occupe, rate;
  const v = ouvre("", mer() + barre(`<div class="perles">${"<i></i>".repeat(N)}</div>`) + `<div class="file duel"></div>`); branche(v);
  const Z = $(".file"), perles = document.querySelectorAll(".perles i"), consigne = () => grand ? "g_grand" : "g_petit"; v.repete = () => occupe || dire(consigne());
  function manche() {
    occupe = false; rate = 0; grand = k < 3 || !!alea(2) && k !== 3; const S = new Set();
    if (dur && max >= 20) { const n = 12 + alea(max - 11), r = +String(n).split("").reverse().join(""); for (const x of [n, ...melange([r, n + 1, n - 1, n + 10, n - 10])]) if (entre(x, max) && S.size < 3) S.add(x); } // 47, 74, 48…
    while (S.size < (dur ? 3 : 2)) { const x = 1 + alea(max); if ([...S].every(y => Math.abs(x - y) >= (dur ? 1 : 3))) S.add(x); }
    bon = (grand ? Math.max : Math.min)(...S); Z.innerHTML = melange([...S]).map((x, i) => `<button data-n="${x}" style="animation-delay:${i * .12}s">${porteur(x)}</button>`).join("");
    Z.querySelectorAll("button").forEach(b => touche(b, () => repond(b))); dire("200", consigne());
  }
  async function repond(b) {
    if (occupe) return; const x = +b.dataset.n; b.classList.remove("non"); void b.offsetWidth;
    if (x !== bon) { son.non(); b.classList.add("non"); if (++rate > 1) $(`[data-n="${bon}"]`, Z).classList.add("indice2"); return dire("an" + x, "150", consigne()); }
    occupe = true; son.bien(); b.classList.add("gagnee"); perles[k++].classList.add("ok"); await dire("n" + x, "100", bravo()); await pause(250); if (!v.vivant) return; if (!rate) { justes++; suite = 0; } else if (++suite === 2) dur = false; if (k < N) return manche(); etat.compter++; bilan("compter", justes / N); recompense();
  }
  manche();
}

/* ───────── Lettres : chaque majuscule avec sa minuscule (au niveau 3, cartes retournées) ───────── */
function paires() {
  const memo = niveau("lettres") === 3, N = 6, nom = [...new Set(ecrit("JULINE").normalize("NFD").replace(/[^A-Z]/g, ""))], debut = etat.lettres; etat.lettres += 2; garde();
  // d'abord les lettres du prénom, puis tout l'alphabet
  const L = [...new Set([...(debut < 12 ? nom : []), ...melange([..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"])])].slice(0, N);
  const v = ouvre("", mer() + barre(`<div class="perles">${"<i></i>".repeat(N)}</div>`) + `<div class="paires">${melange(L.flatMap(l => [[l, l], [l, l.toLowerCase()]])).map(([l, t], i) => `<button class="${t === l ? "" : "petite"}" data-l="${l}" style="animation-delay:${i * .05}s"><i>${t}</i></button>`).join("")}</div>`); branche(v);
  const C = [...document.querySelectorAll(".paires button")], perles = document.querySelectorAll(".perles i"); let un1 = null, k = 0, occupe = memo, rate = 0, fautes = 0, vu = false;
  v.repete = () => occupe || dire(vu || !memo ? "g_paires" : "g_memo");
  C.forEach(b => touche(b, async () => {
    if (occupe || b === un1 || b.classList.contains("ok")) return; const l = b.dataset.l; b.classList.add("la"); b.classList.remove("dos", "aide");
    if (!un1) { un1 = b; son.pop(); return void dire("l" + l); }
    const a = un1; un1 = null;
    if (a.dataset.l === l) { son.bien(); rate = 0; a.classList.add("ok"); b.classList.add("ok"); C.forEach(x => x.classList.remove("aide")); perles[k++].classList.add("ok"); if (k < N) return void dire("l" + l, "80", bravo()); occupe = true; confettis(30); await dire("l" + l, bravo()); await pause(300); if (!v.vivant) return; bilan("lettres", 1 - Math.max(0, fautes - (memo ? 9 : 1)) / N); return recompense(); }
    occupe = true; fautes++; son.non(); a.classList.add("non"); b.classList.add("non"); await dire("l" + l); await pause(memo ? 900 : 250); if (!v.vivant) return;
    for (const x of [a, b]) { x.classList.remove("la", "non"); if (memo) x.classList.add("dos"); } occupe = false;
    if (++rate > (memo ? 5 : 1)) { C.filter(x => x.dataset.l === a.dataset.l).forEach(x => x.classList.add("aide")); rate = 0; }
  }));
  (async () => { if (!memo) return dire("g_paires"); await dire("g_paires"); if (!v.vivant) return; await pause(1500); if (!v.vivant) return; C.forEach(b => b.classList.add("dos")); son.glisse(); occupe = false; dire("g_memo"); })();
}
