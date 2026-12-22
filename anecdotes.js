// Les anecdotes en images animées (mouvements dans anecdotes.css). À charger après dessins.js.
// Chaque scène se comprend sans le son ; sans animation, l'image fixe montre déjà l'idée.
var DEFS_AN = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="an-mer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd8d4"/><stop offset=".5" stop-color="#3aa9b4"/><stop offset="1" stop-color="#1c728c"/></linearGradient>
<linearGradient id="an-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe9ee"/><stop offset="1" stop-color="#ffe9c4"/></linearGradient>
<linearGradient id="an-sable" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe5b6"/><stop offset="1" stop-color="#ecc888"/></linearGradient>
<linearGradient id="an-nuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2f62"/><stop offset="1" stop-color="#5a6fae"/></linearGradient>
<linearGradient id="an-sablenuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9b9a8"/><stop offset="1" stop-color="#8f8494"/></linearGradient>
<linearGradient id="an-voile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4dbcc0" stop-opacity=".3"/><stop offset="1" stop-color="#1c728c" stop-opacity=".5"/></linearGradient>
<linearGradient id="an-rayon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="an-pre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d98c"/><stop offset="1" stop-color="#6fb06f"/></linearGradient>
<clipPath id="an-cloche"><path d="M30 100C28 50 58 18 100 18C142 18 172 50 170 100C162 112 152 112 146 102C138 114 124 114 117 103C110 115 90 115 83 103C76 114 62 114 54 102C48 112 38 112 30 100Z"/></clipPath>
</defs></svg>`;

var ANECDOTES = (() => {
  // pose un dessin existant (sans sa balise svg) : évite que les tailles CSS du jeu s'y appliquent
  const coeurDe = s => s.replace(/^\s*<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  const pose = (s, x, y, k, cl = "", st = "") => `<g transform="translate(${x} ${y}) scale(${k})"><g class="${cl}" style="${st}">${coeurDe(s)}</g></g>`;
  const teinte = c => `--c:${c[0]};--c2:${c[1]}`;
  const cadre = (cl, s) => `<svg viewBox="0 0 640 400" class="anecdote an-${cl}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
  const chiffre = (n, x, y, r = 19) => `<g transform="translate(${x} ${y})"><g class="an-num an-n${n - 1}"><circle r="${r}" fill="#fffaf0"/><circle r="${r - 3.5}" fill="#ffc857"/><text class="txt" y="${r * .42}" font-size="${r * 1.2}">${n}</text></g></g>`;
  const bulle = (x, y, r, i = 0) => `<circle class="an-bul" style="animation-delay:${-i * 1.7}s" cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".16" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>`;
  const touffe = (x, y, k, a = "#4fae77", b = "#7cc98a") => `<g transform="translate(${x} ${y}) scale(${k})"><g class="an-ondule"><path d="M-6 0C-30 -34 12 -58 -10 -92C-22 -112 -10 -132 -2 -148C12 -122 12 -104 8 -86C6 -56 26 -32 8 0Z" fill="${a}"/><path d="M14 0C-2 -22 30 -44 20 -68C14 -84 24 -98 32 -108C42 -86 40 -72 38 -58C38 -36 44 -20 30 0Z" fill="${b}"/></g></g>`;
  const fondMarin = (sol = true) => `<rect width="640" height="400" fill="url(#an-mer)"/><path d="M90 0H170L70 330H-30ZM300 0H350L270 300H200ZM480 0H580L500 340H380Z" fill="url(#an-rayon)"/>${sol ? `<path d="M0 340Q120 306 260 330T640 322V400H0Z" fill="#d9c08c"/><path d="M0 364Q160 334 330 358T640 350V400H0Z" fill="#f0d9a4"/>` : ""}`;
  const vagues = (y, c, o = 1, cl = "an-houle") => `<path class="${cl}" d="M-80 ${y}${rep(10, i => `Q${-60 + i * 80} ${y - 11} ${-40 + i * 80} ${y}T${i * 80} ${y}`)}V420H-80Z" fill="${c}" opacity="${o}"/><path class="${cl}" d="M-80 ${y}${rep(10, i => `Q${-60 + i * 80} ${y - 11} ${-40 + i * 80} ${y}T${i * 80} ${y}`)}" fill="none" stroke="#fff" stroke-width="4" opacity=".75"/>`;
  const nuage = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#fff" opacity=".85"><rect x="-50" y="-14" width="100" height="26" rx="13"/><circle cx="-12" cy="-16" r="20"/><circle cx="16" cy="-12" r="14"/></g>`;
  const soleil = (x, y) => `<circle cx="${x}" cy="${y}" r="42" fill="#ffe6a5" opacity=".6"/><circle cx="${x}" cy="${y}" r="28" fill="#ffd45e"/>`;
  const palmier = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0C4 -40 14 -76 34 -104" stroke="#a97a4c" stroke-width="13" fill="none" stroke-linecap="round"/><g fill="#4fa877"><path d="M34 -104C2 -136 -38 -122 -50 -88C-20 -104 8 -106 34 -104Z"/><path d="M34 -104C18 -146 48 -160 76 -150C66 -128 52 -116 34 -104Z"/><path d="M34 -104C76 -128 104 -98 108 -68C84 -90 60 -98 34 -104Z"/></g><path d="M34 -104C2 -98 -12 -70 -6 -48C10 -66 24 -82 34 -104Z" fill="#7cc98a"/></g>`;
  const dino = (cl = "") => `<g class="${cl}"><g fill="#5f9f74"><path d="M128 120L122 182C122 190 152 190 152 182L160 130Z"/><path d="M226 128L224 182C224 190 254 190 254 182L256 118Z"/></g>
    ${forme("M4 122C50 118 80 92 120 78C165 60 225 62 262 92C286 114 276 142 250 150C215 162 150 162 112 142C76 126 40 128 4 122Z", "#86c48d")}
    <g class="an-cou">${forme("M216 78C268 98 298 64 316 32C326 8 352 0 374 8C398 15 400 36 384 41C370 47 354 42 347 56C336 102 312 150 236 150C214 132 206 100 216 78Z", "#86c48d", 0)}${oeil(356, 20, 6.5)}${joue(350, 34, 6)}<path d="M368 34Q380 36 387 29" fill="none" stroke="#1d3345" stroke-width="2.6" stroke-linecap="round"/><g fill="#5f9f74" opacity=".55"><circle cx="318" cy="60" r="5"/><circle cx="306" cy="82" r="6.5"/><circle cx="288" cy="100" r="5"/></g></g>
    <g fill="#86c48d"><path d="M100 124L92 182C92 191 124 191 124 182L138 134Z"/><path d="M196 134L194 182C194 191 226 191 226 182L236 128Z"/></g><g fill="#5f9f74" opacity=".5"><ellipse cx="150" cy="88" rx="13" ry="8"/><ellipse cx="184" cy="82" rx="10" ry="7"/><ellipse cx="118" cy="102" rx="8" ry="6"/></g></g>`;
  const patte = (d, c, l) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const miroir = s => `<g transform="scale(-1 1)">${s}</g>`;

  return {
    CRABE: () => {
      const pinces = `${patte("M-78 -28C-116 -40 -132 -62 -128 -88", "#d1553f", 16)}${forme("M-124 -82C-176 -88 -184 -146 -140 -178C-144 -152 -132 -140 -120 -138C-116 -158 -106 -168 -90 -172C-72 -132 -82 -82 -124 -82Z", "#f0745a")}`;
      const pattes = i => patte(["M-84 6L-146 -8L-186 34", "M-82 24L-138 28L-168 78", "M-70 40L-118 60L-134 110", "M-50 52L-82 86L-88 130"][i], "#d1553f", 14);
      const cote = `${pinces}${rep(4, i => `<g class="an-pas" style="animation-delay:${-i * .14}s">${pattes(i)}</g>`)}`;
      const X = [-138, -190, -172, -136, -88], Y = [-124, 40, 86, 118, 138];
      return cadre("crabe", `<rect width="640" height="400" fill="url(#an-ciel)"/>${soleil(556, 62)}${nuage(120, 60, 1)}<rect y="112" width="640" height="80" fill="#5cc5c5"/><path d="M0 128Q80 118 160 128T320 128T480 128T640 128" fill="none" stroke="#fff" stroke-width="4" opacity=".5"/><path d="M0 176Q100 150 220 172T440 168T640 176V400H0Z" fill="#fff" opacity=".8"/><path d="M0 186Q100 160 220 182T440 178T640 186V400H0Z" fill="url(#an-sable)"/>
      <g fill="#c99a5f" opacity=".45">${rep(13, i => `<ellipse cx="${34 + i * 48}" cy="${372 + (i % 2) * 10}" rx="7" ry="3.500"/>`)}</g>
      <g transform="translate(320 222)"><g class="an-cote"><ellipse cy="140" rx="150" ry="13" fill="#a8743c" opacity=".25"/>${cote}${miroir(cote)}
      <path d="M-32 -50V-84M32 -50V-84" stroke="#d1553f" stroke-width="12" stroke-linecap="round"/><circle cx="-32" cy="-94" r="23" fill="#fff"/><circle cx="32" cy="-94" r="23" fill="#fff"/>${oeil(-29, -92, 13)}${oeil(35, -92, 13)}
      ${forme("M0 -64C66 -64 102 -30 102 4C102 46 52 66 0 66C-52 66 -102 46 -102 4C-102 -30 -66 -64 0 -64Z", "#f0745a")}<g fill="#ffb39a" opacity=".8"><circle cx="-58" cy="-26" r="8"/><circle cx="-36" cy="-40" r="5.500"/><circle cx="60" cy="-30" r="7"/></g>${joue(-56, 14, 15)}${joue(56, 14, 15)}${sourire(0, 10, 20)}
      ${rep(5, i => chiffre(i + 1, X[i], Y[i]))}${rep(5, i => chiffre(i + 6, -X[4 - i], Y[4 - i]))}</g></g>`);
    },

    POISSON: () => {
      const brin = (x, h, p, c, i) => `<g class="an-ondule" style="animation-delay:${-i * .6}s"><path d="M${x} 372C${x + p * .1} ${372 - h * .4} ${x + p} ${372 - h * .5} ${x + p * .8} ${372 - h}" fill="none" stroke="${c}" stroke-width="25" stroke-linecap="round"/><circle cx="${x + p * .8}" cy="${372 - h}" r="15" fill="#ffd9ec"/></g>`;
      return cadre("poisson", `${fondMarin()}${touffe(590, 372, .9)}${touffe(28, 378, .8, "#3b9a82", "#5bb487")}
      ${[[110, 190, -58], [150, 236, -34], [196, 256, -8], [246, 250, 22], [292, 226, 44], [330, 178, 62]].map((b, i) => brin(...b, "#b673b8", i)).join("")}
      ${pose(IMG.POISSON(), 134, 118, .92, "an-berce")}
      ${[[92, 122, -48], [134, 150, -30], [178, 128, -10], [222, 140, 10], [266, 126, 16], [310, 150, 34], [350, 116, 50]].map((b, i) => brin(...b, "#d68fd0", i + 3)).join("")}
      <path d="M66 392C70 354 120 346 220 346S372 354 376 392Z" fill="#9a5a9e"/><path d="M66 392C70 354 120 346 220 346S372 354 376 392Z" fill="url(#omb)"/>
      <g transform="translate(520 176)"><g class="an-curieux"><g transform="scale(-1 1)">${forme("M-52 0C-70 -24 -82 -30 -96 -30C-88 -10 -88 10 -96 32C-80 28 -68 20 -52 0Z", "#3f7fb8")}<path d="M-22 -36C-8 -62 26 -60 38 -38Z" fill="#3f7fb8"/>${forme("M-64 0C-46 -36 -10 -48 20 -44C56 -38 76 -14 76 2C74 24 48 44 16 46C-14 48 -46 34 -64 0Z", "#6ab0e0")}<path d="M-20 -34C-10 -12 -10 14 -20 38M2 -42C12 -14 12 18 2 44" stroke="#ffe28a" stroke-width="7" fill="none" stroke-linecap="round"/>${oeil(42, -10, 10)}${joue(36, 13, 8)}<ellipse cx="66" cy="13" rx="5.500" ry="6.500" fill="#1d3345"/></g></g></g>
      <g transform="translate(404 176)"><g class="an-pique"><g stroke="#ffe28a" stroke-width="8" stroke-linecap="round">${rep(8, i => `<path d="M0 -24V-44" transform="rotate(${i * 45})"/>`)}</g><path d="M4 -22L-12 4H0L-5 23L13 -5H1Z" fill="#ffc857" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g></g>${bulle(470, 80, 8)}${bulle(60, 100, 6, 1)}${bulle(560, 290, 9, 2)}`);
    },

    ÉTOILE: () => {
      const bras = "M-46 -8C-44 -66 -26 -138 0 -142C26 -138 44 -66 46 -8Z";
      const B = (cl = "") => `<g class="${cl}"><path d="${bras}" fill="#ffb84a"/><path d="M-22 -20C-20 -66 -12 -116 0 -120C12 -116 20 -66 22 -20Z" fill="#ffc768"/><g fill="#ffe7b0"><circle cy="-116" r="6.500"/><circle cy="-94" r="7.500"/><circle cy="-69" r="8.500"/></g></g>`;
      return cadre("etoile", `${fondMarin()}${touffe(70, 372, 1)}${touffe(580, 368, 1.15, "#3b9a82", "#5bb487")}${bulle(130, 120, 8)}${bulle(520, 100, 10, 1)}${bulle(470, 230, 6, 2)}
      <g transform="translate(320 218)"><ellipse cy="138" rx="130" ry="15" fill="#12324a" opacity=".16"/><g transform="rotate(72)"><path d="${bras}" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" transform="scale(1.040)"/>${B("an-repousse")}</g>
      ${[0, 144, 216, 288].map(a => `<g transform="rotate(${a})">${B()}</g>`).join("")}<circle r="56" fill="#ffc768"/>${oeil(-22, -10, 12)}${oeil(22, -10, 12)}${joue(-40, 12, 11)}${joue(40, 12, 11)}${sourire(0, 10, 13)}
      <g transform="rotate(72) translate(0 -160)"><g class="an-eclat" fill="#fff"><path d="M0 -20L5 -5L20 0L5 5L0 20L-5 5L-20 0L-5 -5Z"/><path d="M34 14L37 22L45 25L37 28L34 36L31 28L23 25L31 22Z"/></g></g></g>`);
    },

    MÉDUSE: () => {
      const rond = (y, s, i) => `<g transform="translate(500 ${y})"><circle r="54" fill="#fffaf0" opacity=".94"/>${s}<g class="an-croix an-x${i}"><path d="M-34 -34L34 34M34 -34L-34 34" stroke="#e8624c" stroke-width="13" stroke-linecap="round"/></g></g>`;
      const goutte = (x, y, k, i) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="an-goutte an-g${i}" d="M0 -26C14 -6 20 2 20 12C20 24 10 31 0 31C-10 31 -20 24 -20 12C-20 2 -14 -6 0 -26Z" fill="#a9e6fa" stroke="#fff" stroke-width="3"/></g>`;
      return cadre("meduse", `${fondMarin()}${touffe(34, 378, .8)}
      <g transform="translate(26 26) scale(1.72)"><g class="an-berce">${coeurDe(IMG.MÉDUSE()).replace('fill="url(#meduse)"', 'fill="url(#meduse)" opacity=".72"')}<g clip-path="url(#an-cloche)"><g class="an-eau"><path d="M20 40Q40 32 60 40T100 40T140 40T180 40V130H20Z" fill="#55c3ea" opacity=".62"/><path d="M20 40Q40 32 60 40T100 40T140 40T180 40" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/></g></g></g></g>
      ${goutte(110, 60, 1, 0)}${goutte(200, 40, 1.15, 1)}${goutte(290, 62, .95, 2)}
      ${rond(72, `<g fill="#f3a3b4"><circle cx="-16" cy="-10" r="17"/><circle cx="8" cy="-17" r="16"/><circle cx="24" cy="0" r="15"/><circle cx="-24" cy="8" r="13"/><circle cx="2" cy="10" r="18"/><path d="M4 18L20 34L26 28L20 12Z"/></g><g fill="none" stroke="#d87a92" stroke-width="3.500" stroke-linecap="round"><path d="M-26 -10Q-18 -2 -10 -10T4 -14M-18 12Q-8 4 0 12T18 6M12 -24Q10 -12 24 -10"/></g>`, 0)}
      ${rond(200, `<path d="M0 32C-40 6 -42 -28 -18 -30C-8 -30 -2 -22 0 -16C2 -22 8 -30 18 -30C42 -28 40 6 0 32Z" fill="#ef5f6f"/><path d="M-26 -10C-26 -18 -20 -21 -14 -21" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`, 1)}
      ${rond(328, `<g transform="rotate(-38)" fill="#d6cbb8"><rect x="-26" y="-8" width="52" height="16"/><circle cx="-29" cy="-9" r="11"/><circle cx="-29" cy="9" r="11"/><circle cx="29" cy="-9" r="11"/><circle cx="29" cy="9" r="11"/></g>`, 2)}`);
    },

    RAIE: () => {
      const aile = (d, c, x, y, extra = "") => [1, -1].map(s => `<g transform="scale(${s} 1) translate(${x} ${y})"><g class="an-aile">${forme(d, c, 0)}${extra}</g></g>`).join("");
      return cadre("raie", `<rect width="640" height="200" fill="url(#an-ciel)"/>${soleil(76, 60)}${nuage(540, 54, 1)}${nuage(160, 128, .6)}<g transform="translate(0 180)"><rect y="12" width="640" height="220" fill="url(#an-mer)"/></g>${vagues(190, "#5cc5c5", .55)}<path d="M120 200H190L110 400H20ZM440 200H520L450 400H350Z" fill="url(#an-rayon)"/>
      <g transform="translate(320 92)"><g class="an-porte">${aile("M0 -14C40 -44 96 -44 150 -14C126 -14 112 -4 104 4C90 0 80 6 72 14C56 8 44 14 34 22C20 24 6 22 0 18Z", "#fffaf0", 14, -2, `<path d="M150 -14C126 -14 112 -4 104 4C112 -14 126 -24 150 -14Z" fill="#8a9fb0"/>`)}${forme("M0 -36C22 -36 30 -18 30 2C30 26 16 44 0 48C-16 44 -30 26 -30 2C-30 -18 -22 -36 0 -36Z", "#fffaf0")}<path d="M-12 44L-20 64L0 56L20 64L12 44Z" fill="#dfe6ea"/>${oeil(-12, -14, 6)}${oeil(12, -14, 6)}<path d="M-7 -4L0 11L7 -4Q0 -9 -7 -4Z" fill="#f5a13c"/>${joue(-20, -1, 6)}${joue(20, -1, 6)}</g></g>
      <g transform="translate(320 288)"><g class="an-porte"><path d="M0 60C6 84 -8 92 4 112" fill="none" stroke="#4c7ba6" stroke-width="8" stroke-linecap="round"/>${aile("M0 -44C44 -40 84 -4 164 8C122 22 84 34 58 62C40 74 14 74 0 70Z", "#6ea3cf", 10, 0, `<g fill="#d5ecfa" opacity=".85"><circle cx="58" cy="4" r="8"/><circle cx="34" cy="28" r="7"/><circle cx="90" cy="8" r="5.500"/><circle cx="60" cy="34" r="5"/></g>`)}${forme("M0 -62C30 -60 42 -40 42 -10C42 30 28 72 0 76C-28 72 -42 30 -42 -10C-42 -40 -30 -60 0 -62Z", "#7db0da")}${oeil(-19, -30, 9)}${oeil(19, -30, 9)}${joue(-29, -12, 9)}${joue(29, -12, 9)}${sourire(0, -14, 11)}</g></g>${bulle(90, 330, 8)}${bulle(560, 350, 10, 1)}`);
    },

    POULPE: () => {
      const A = ["M-58 14C-112 26 -136 -40 -200 -30", "M-56 38C-112 66 -152 26 -214 58", "M-42 56C-74 118 -130 92 -166 138", "M-18 62C-10 118 -58 122 -64 160"], T = [[-206, -30], [-220, 60], [-170, 144], [-66, 166]];
      const bras = i => `<g class="an-bras8" style="animation-delay:${-i * .5}s"><path d="${A[i]}" fill="none" stroke="${i % 2 ? "#b089dc" : "#9a6fc6"}" stroke-width="30" stroke-linecap="round"/><path d="${A[i]}" fill="none" stroke="#e3cff6" stroke-width="9" stroke-linecap="round" stroke-dasharray=".1 19" transform="translate(0 5)"/></g>`;
      const c = (x, y, i) => `<g transform="translate(${x} ${y})"><g class="an-coeur"><path class="an-bat" style="animation-delay:${i * .18}s" d="M0 20C-26 4 -27 -18 -12 -19C-5 -19 -1 -14 0 -10C1 -14 5 -19 12 -19C27 -18 26 4 0 20Z" fill="#ef4f68" stroke="#fff" stroke-width="3.500"/></g></g>`;
      const cote = rep(4, i => bras(i));
      return cadre("poulpe", `${fondMarin()}${touffe(34, 384, .7)}${touffe(610, 384, .8, "#3b9a82", "#5bb487")}<g transform="translate(320 200)">${cote}${miroir(cote)}
      ${forme("M0 -182C62 -182 94 -134 88 -84C85 -52 72 -36 66 -8C62 40 40 74 0 74C-40 74 -62 40 -66 -8C-72 -36 -85 -52 -88 -84C-94 -134 -62 -182 0 -182Z", "#b089dc")}${oeil(-31, -38, 17)}${oeil(31, -38, 17)}${joue(-54, -10, 14)}${joue(54, -10, 14)}${sourire(0, -12, 16)}
      ${c(-42, -104, 0)}${c(0, -132, 1)}${c(42, -104, 2)}${T.map((t, i) => chiffre(i + 1, ...t)).join("")}${T.map((t, i) => chiffre(8 - i, -t[0], t[1])).join("")}</g>`);
    },

    HIPPOCAMPE: () => {
      const bebe = (x, y, i) => `<g transform="translate(262 236)"><g class="an-ne" style="--x:${x}px;--y:${y}px;animation-delay:${-i * 1.6}s"><g class="an-berce" style="animation-delay:${-i * .7}s"><g transform="scale(${i % 2 ? .36 : .42}) translate(-110 -90)">${coeurDe(IMG.HIPPOCAMPE())}</g></g></g></g>`;
      return cadre("hippo", `${fondMarin()}${touffe(50, 380, 1.3)}${touffe(604, 378, .9, "#3b9a82", "#5bb487")}${bulle(80, 90, 8)}${bulle(420, 60, 7, 1)}
      <g transform="translate(24 14) scale(1.86)"><g class="an-berce">${coeurDe(IMG.HIPPOCAMPE())}<ellipse cx="126" cy="106" rx="7" ry="12" fill="#a8641c" transform="rotate(14 126 106)"/><g class="an-ventre"><path d="M98 96C110 92 121 99 126 116C122 129 111 131 103 124C96 116 94 104 98 96Z" fill="#ffeab8"/><path d="M121 98Q129 107 125 119" fill="none" stroke="#e19a2c" stroke-width="3" stroke-linecap="round"/></g></g></g>
      ${bebe(134, -128, 0)}${bebe(250, -30, 1)}${bebe(146, 58, 2)}${bebe(290, -146, 3)}${bebe(136, -36, 4)}`);
    },

    DAUPHIN: () => {
      const souffle = (x, y, k, cl) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="${cl}" fill="#fff"><circle cx="0" cy="-14" r="9"/><circle cx="-16" cy="-34" r="12"/><circle cx="14" cy="-38" r="14"/><circle cx="-4" cy="-58" r="16"/><circle cx="-34" cy="-56" r="9"/><circle cx="34" cy="-62" r="10"/><g fill="#8fd8ea"><circle cx="-46" cy="-30" r="5"/><circle cx="46" cy="-34" r="5"/><circle cx="20" cy="-86" r="5"/><circle cx="-20" cy="-86" r="4"/></g></g></g>`;
      return cadre("dauphin", `<rect width="640" height="400" fill="url(#an-ciel)"/>${soleil(320, 56)}${nuage(540, 54, 1)}${nuage(70, 90, .7)}<rect y="170" width="640" height="230" fill="url(#an-mer)"/><path d="M0 386Q160 360 330 380T640 372V400H0Z" fill="#d9c08c"/>
      <g class="an-monte">${pose(IMG.DAUPHIN(), 60, 22, 1.4)}${souffle(232, 92, 1, "an-souffle")}</g>
      <g class="an-monte an-apres">${pose(tortue(), 372, 92, .66)}${souffle(570, 118, .62, "an-souffle an-apres")}</g>
      ${vagues(172, "url(#an-voile)")}${bulle(70, 340, 8)}${bulle(330, 320, 7, 1)}${bulle(600, 350, 9, 2)}`);
    },

    REQUIN: () => {
      const dent = "M-19 0C-10 -5 10 -5 19 0C16 22 8 40 0 45C-8 40 -16 22 -19 0Z";
      const D = (cl = "") => `<path class="${cl}" d="${dent}" fill="#fff" stroke="#cfdde4" stroke-width="2.500" stroke-linejoin="round"/>`;
      const place = [[-168, 6], [-126, 21], [-84, 30], [-42, 35], [0, 37], [42, 35], [84, 30], [126, 21], [168, 6]];
      const ici = (i, s) => `<g transform="translate(${place[i][0]} ${place[i][1]}) rotate(${-place[i][0] * .05}) scale(${1 - Math.abs(i - 4) * .06})">${s}</g>`;
      return cadre("requin", `${fondMarin(false)}<path d="M0 372Q160 350 330 368T640 360V400H0Z" fill="#f0d9a4"/>
      <g class="an-tangue">${forme("M320 -10C350 -60 380 -60 400 -40L372 60H268Z", "#7d9bb0", 0)}<path d="M78 236C30 240 6 270 -10 310C40 320 90 306 122 280ZM562 236C610 240 634 270 650 310C600 320 550 306 518 280Z" fill="#7d9bb0"/>${forme("M320 14C446 14 556 92 566 206C572 300 460 360 320 360C180 360 68 300 74 206C84 92 194 14 320 14Z", "#8eacc2")}
      <path d="M92 236C150 176 230 166 320 166S490 176 548 236C534 312 440 352 320 352S106 312 92 236Z" fill="#f3f9fb"/>
      ${oeil(196, 112, 27)}${oeil(444, 112, 27)}${joue(146, 166, 26)}${joue(494, 166, 26)}<g fill="#5f7d92"><ellipse cx="296" cy="142" rx="7" ry="4.500"/><ellipse cx="344" cy="142" rx="7" ry="4.500"/></g>
      <path d="M128 200C190 246 450 246 512 200C508 284 424 330 320 330S132 284 128 200Z" fill="#a8455a"/><path d="M206 300C240 268 400 268 434 300C404 320 364 330 320 330S236 320 206 300Z" fill="#f28a97"/>
      <g transform="translate(320 199)">${rep(9, i => i === 5 ? "" : ici(i, D()))}${ici(5, `<g class="an-pousse">${D()}</g>`)}</g>
      <path d="M128 200C190 246 450 246 512 200" fill="none" stroke="#5f7d92" stroke-width="7" stroke-linecap="round"/></g>
      <g transform="translate(362 234)"><g class="an-tombe">${D()}</g></g><g transform="translate(364 252)"><g class="an-eclat an-tard" fill="#ffd45e"><path d="M0 -30L6 -7L29 0L6 7L0 30L-6 7L-29 0L-6 -7Z" transform="translate(28 22) scale(.8)"/><path d="M0 -30L6 -7L29 0L6 7L0 30L-6 7L-29 0L-6 -7Z" transform="translate(-24 -4) scale(.5)"/></g></g>
      <g transform="translate(120 366) rotate(70) scale(.7)">${D()}</g><g transform="translate(186 382) rotate(-100) scale(.6)">${D()}</g><g transform="translate(500 384) rotate(84) scale(.7)">${D()}</g>`);
    },

    // une bascule géante : le dinosaure est un peu plus long, mais la baleine est bien plus lourde
    BALEINE: () => cadre("baleine", `<rect width="640" height="260" fill="url(#an-ciel)"/>${soleil(86, 62)}${nuage(250, 60, .9)}${nuage(556, 48, .7)}<path d="M0 236Q170 208 340 232T640 224V300H0Z" fill="#5cc5c5"/>${palmier(28, 300, 1)}<path d="M0 286Q170 268 340 284T640 276V400H0Z" fill="url(#an-sable)"/><ellipse cx="320" cy="364" rx="250" ry="12" fill="#d9b06f" opacity=".5"/>
      <path d="M320 268L272 358Q270 364 278 364H362Q370 364 368 358Z" fill="#c98a55"/><path d="M320 290L296 346H344Z" fill="#e0a873"/>
      <g transform="translate(320 274)"><g class="an-bascule"><rect x="-306" y="-7" width="612" height="17" rx="8.500" fill="#f0745a"/><rect x="-300" y="-5" width="600" height="5" rx="2.500" fill="#ffa58f"/><circle r="12" fill="#ffc857"/><g transform="translate(-300 -84) scale(.49)"><g class="an-queue">${forme("M96 74C52 86 14 70 -8 34C34 28 66 38 100 58Z", "#4f86c6", 0)}${forme("M92 74C68 48 66 20 84 -10C114 10 124 44 116 70Z", "#4f86c6", 0)}</g>
      ${forme("M70 58C160 14 330 -8 450 14C536 30 588 64 586 98C580 134 520 156 420 158C290 160 160 128 70 82Z", "#5d97d6")}<path d="M586 98C580 134 520 156 420 158C330 160 246 146 180 124C320 142 490 138 586 98Z" fill="#eaf6fb"/><g stroke="#b9d6e6" stroke-width="3" fill="none" stroke-linecap="round"><path d="M270 144C390 152 500 146 566 122M330 154C420 160 500 154 550 138"/></g><g fill="#86bdeb" opacity=".7"><circle cx="210" cy="50" r="7"/><circle cx="242" cy="40" r="5"/><circle cx="276" cy="48" r="6"/><circle cx="186" cy="66" r="5"/><circle cx="318" cy="32" r="5"/></g>${forme("M372 118C360 150 326 168 290 168C294 146 312 124 340 112Z", "#4f86c6", 0)}${oeil(498, 72, 13)}${joue(474, 98, 14)}<path d="M514 104Q548 106 576 82" fill="none" stroke="#1d3345" stroke-width="4" stroke-linecap="round"/></g><g transform="translate(6 -152) scale(.77)">${dino()}</g></g></g>`),

    t0: () => cadre("t0", `<rect width="640" height="400" fill="url(#an-ciel)"/>${soleil(100, 60)}${nuage(500, 56, 1)}<rect y="146" width="640" height="254" fill="url(#an-mer)"/><path d="M120 150H200L110 400H10ZM430 150H500L440 400H350Z" fill="url(#an-rayon)"/><path d="M0 368Q160 340 330 362T640 354V400H0Z" fill="#f0d9a4"/>${touffe(70, 384, .8)}${touffe(572, 380, .9, "#3b9a82", "#5bb487")}
      <g class="an-respire"><g class="an-pique-nez">${pose(tortue(), 150, 34, 1.02)}</g><g transform="translate(476 78)"><g class="an-souffle an-t" fill="#fff"><circle cx="14" cy="-16" r="8"/><circle cx="30" cy="-32" r="12"/><circle cx="54" cy="-40" r="15"/><circle cx="40" cy="-60" r="11"/><circle cx="78" cy="-58" r="10"/></g></g></g>
      ${vagues(148, "url(#an-voile)")}${bulle(120, 330, 8)}${bulle(500, 330, 10, 1)}${bulle(330, 370, 7, 2)}${bulle(540, 250, 6, 3)}`),

    t1: () => {
      const o = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="15" ry="17" fill="url(#oeuf)"/><ellipse cx="-5" cy="-6" rx="3.500" ry="5.500" fill="#fff"/></g>`;
      return cadre("t1", `<rect width="640" height="230" fill="url(#an-nuit)"/><g fill="#fff3c4">${[[60, 40, 3], [130, 90, 2.5], [220, 34, 3.5], [330, 70, 2.5], [404, 30, 3], [590, 120, 3], [470, 96, 2.5], [40, 130, 2.5]].map((e, i) => `<circle class="an-scint" style="animation-delay:${-i * .6}s" cx="${e[0]}" cy="${e[1]}" r="${e[2]}"/>`).join("")}</g><circle cx="540" cy="66" r="58" fill="#fff3c4" opacity=".16"/><circle cx="540" cy="66" r="38" fill="url(#nuit)"/><g fill="#e5b553" opacity=".4"><circle cx="528" cy="56" r="6"/><circle cx="552" cy="76" r="8"/></g>
      <rect y="168" width="640" height="60" fill="#2f5a92"/><path d="M0 216Q120 196 260 212T520 208T640 214V400H0Z" fill="#dfe9f5" opacity=".7"/><path d="M0 224Q120 204 260 220T520 216T640 222V400H0Z" fill="url(#an-sablenuit)"/>
      <path d="M78 306C84 276 132 268 170 272C216 266 262 276 268 306Z" fill="#b5a698"/><path d="M96 300C94 372 128 392 174 392S252 372 250 300C214 286 132 286 96 300Z" fill="#5d5068"/><path d="M96 300C132 312 214 312 250 300C214 286 132 286 96 300Z" fill="#463c54"/>
      ${o(140, 366, -14)}${o(174, 372)}${o(207, 366, 12)}${o(157, 341, 8)}${o(191, 342, -10)}
      ${rep(3, i => `<g class="an-pond an-p${i}">${o(188, 262, i * 20)}</g>`)}
      <ellipse cx="400" cy="342" rx="170" ry="15" fill="#3d3450" opacity=".3"/>${pose(tortue(), 176, 82, 1.17, "an-effort")}
      <g class="an-coeurs" fill="#f79ab0"><path d="M0 20C-26 4 -27 -18 -12 -19C-5 -19 -1 -14 0 -10C1 -14 5 -19 12 -19C27 -18 26 4 0 20Z" transform="translate(572 146) scale(.8)"/></g>`);
    },

    t2: () => {
      const terre = `<ellipse cx="0" cy="100" rx="124" ry="12" fill="#2c5a3a" opacity=".25"/><g class="an-rentre"><path d="M50 58C76 56 88 44 98 22L134 44C124 76 92 92 54 88Z" fill="#d9b36c"/>${forme("M90 18C90 -8 112 -20 132 -16C156 -12 166 6 162 24C158 42 138 50 118 46C100 42 90 34 90 18Z", "#d9b36c")}${oeil(134, 10, 9)}${joue(122, 28, 8)}<path d="M138 32Q149 34 156 26" fill="none" stroke="#1d3345" stroke-width="3" stroke-linecap="round"/></g>
        <g fill="#b98e4c"><path d="M-72 66L-78 98C-78 106 -42 106 -42 98L-36 72Z"/><path d="M30 72L34 98C34 106 70 106 70 98L64 66Z"/><path d="M-96 74L-124 84L-94 88Z"/></g>
        ${forme("M-108 76C-108 0 -62 -48 -4 -48C54 -48 98 0 98 76C60 94 -70 94 -108 76Z", "#a9713f")}<g fill="#d29a5c" stroke="#d29a5c" stroke-width="8" stroke-linejoin="round"><path d="M-4 -32L22 -14V16L-4 32L-30 16V-14Z"/><path d="M-46 -14V20L-68 38L-90 34C-88 14 -76 -10 -58 -26Z"/><path d="M38 -14V20L60 38L82 34C80 14 68 -10 50 -26Z"/><path d="M-36 34L-12 48L-14 66H-56L-58 48Z"/><path d="M28 34L4 48L6 66H48L50 48Z"/></g><path d="M-108 76C-70 94 60 94 98 76" fill="none" stroke="#e8c98d" stroke-width="10" stroke-linecap="round"/>`;
      const mer = coeurDe(tortue()).replace(/<g >(\s*<path d="M196 132)/, '<g class="an-essaie">$1');
      return cadre("t2", `<rect width="640" height="400" fill="url(#an-ciel)"/>${soleil(60, 54)}${nuage(210, 60, .8)}<path d="M0 236Q120 200 330 232V400H0Z" fill="url(#an-pre)"/><g fill="#5d9e63">${[[40, 330], [270, 356], [130, 372], [24, 270], [250, 262]].map(p => `<path transform="translate(${p[0]} ${p[1]})" d="M-12 0L-16 -16L-5 -4L0 -22L5 -4L16 -16L12 0Z"/>`).join("")}</g><g>${[[70, 372, "#fff"], [210, 380, "#ffc857"], [30, 300, "#f7a3c3"]].map(p => `<g transform="translate(${p[0]} ${p[1]})" fill="${p[2]}">${rep(5, i => `<circle cy="-7" r="5" transform="rotate(${i * 72})"/>`)}<circle r="4" fill="#f0a92f"/></g>`).join("")}</g>
      <path d="M322 0C300 70 344 130 318 200S344 330 320 400H640V0Z" fill="url(#an-mer)"/><path d="M470 0H530L440 330H370Z" fill="url(#an-rayon)"/><path d="M322 0C300 70 344 130 318 200S344 330 320 400" fill="none" stroke="#fff" stroke-width="9"/><path d="M330 384Q480 344 640 370V400H322Z" fill="#f0d9a4"/>${touffe(612, 384, .8)}
      <g transform="translate(138 236) scale(.98)">${terre}</g>
      <g transform="translate(336 116) scale(.9)"><g class="an-berce">${mer}<g class="an-effort2" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M300 28L314 12M322 52L342 42M272 22L274 2"/></g></g></g>${bulle(370, 80, 7)}${bulle(600, 70, 9, 1)}`);
    },

    t3: () => cadre("t3", `<rect width="640" height="400" fill="url(#an-ciel)"/>${soleil(320, 54)}${nuage(520, 100, .7)}<path d="M430 200L500 70C512 62 536 62 548 70L632 200Z" fill="#b58a86"/><path d="M430 200L500 70C512 62 536 62 548 70L632 200Z" fill="url(#omb)"/><path d="M500 70C512 62 536 62 548 70L558 88C546 98 540 82 530 94C520 104 514 84 490 90Z" fill="#f0745a"/><g class="an-fumee" fill="#fff" opacity=".8"><circle cx="524" cy="46" r="13"/><circle cx="540" cy="28" r="16"/><circle cx="522" cy="12" r="12"/></g>
      <path d="M0 176Q150 146 330 182T640 188V260H0Z" fill="#8fcb7d"/>${palmier(20, 200, 1.1)}${palmier(404, 204, .7)}<path d="M0 208Q180 192 360 210T640 206V260H0Z" fill="url(#an-sable)"/>
      <g transform="translate(6 14) scale(1.05)">${dino("an-regarde")}</g>
      <rect y="232" width="640" height="170" fill="url(#an-mer)"/>${vagues(230, "#5cc5c5", .5)}<path d="M0 386Q160 366 330 380T640 372V400H0Z" fill="#d9c08c"/>
      <g class="an-traverse">${pose(tortue(), 300, 212, .74)}</g>`),

    t4: () => {
      const herbe = (x, y, h, c, i, cl = "") => `<g transform="translate(${x} ${y})"><g class="an-ondule" style="animation-delay:${-i * .37}s"><path class="${cl}" d="M-7 0C-10 ${-h * .4} ${i % 2 ? 6 : -14} ${-h * .7} ${i % 2 ? 10 : -8} ${-h}C${i % 2 ? 16 : 2} ${-h * .7} 10 ${-h * .4} 8 0Z" fill="${c}"/></g></g>`;
      const V = ["#4fae77", "#7cc98a", "#3b9a82", "#5bb487"];
      return cadre("t4", `${fondMarin()}<g opacity=".55">${rep(22, i => herbe(14 + i * 30, 350, 70 + (i * 37) % 40, "#3b9a82", i))}</g>
      <g transform="translate(92 62)"><g class="an-broute">${pose(tortue(), 0, 0, 1.12, "", "")}</g></g>
      ${[[452, 86], [476, 104], [500, 94], [430, 74]].map((b, i) => herbe(b[0], 388, b[1] + 66, V[i], i, "an-mange an-m" + i)).join("")}
      ${rep(30, i => { const x = 8 + i * 22; return x > 415 && x < 515 ? "" : herbe(x, 398, 78 + (i * 53) % 62, V[i % 4], i + 2); })}
      <g class="an-miettes" fill="#7cc98a"><ellipse cx="478" cy="214" rx="8" ry="4" transform="rotate(-30 478 214)"/><ellipse cx="502" cy="196" rx="7" ry="4" transform="rotate(20 502 196)"/><ellipse cx="462" cy="190" rx="6" ry="3.500"/></g>${bulle(60, 120, 8)}${bulle(560, 90, 10, 1)}`);
    },
  };
})();
