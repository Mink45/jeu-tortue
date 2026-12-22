// Tous les dessins du jeu, en SVG. Lumière en haut à gauche, pas de contour noir.
// Les dégradés partagés sont dans DEFS (insérés une fois dans la page).
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="omb" x1=".3" y1="0" x2=".6" y2="1"><stop offset=".35" stop-color="#12324a" stop-opacity="0"/><stop offset="1" stop-color="#12324a" stop-opacity=".3"/></linearGradient>
<radialGradient id="lum" cx=".32" cy=".2" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="oeuf" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset=".6" stop-color="#fbeed7"/><stop offset="1" stop-color="#e8cda6"/></linearGradient>
<radialGradient id="bulle" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#fff" stop-opacity=".12"/><stop offset=".86" stop-color="#e2fbff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity=".85"/></radialGradient>
<linearGradient id="meduse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9ec"/><stop offset="1" stop-color="#e58fc3"/></linearGradient>
<linearGradient id="nuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d2"/><stop offset="1" stop-color="#f7cf72"/></linearGradient>
<linearGradient id="nacre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd8cc"/><stop offset="1" stop-color="#f59f8e"/></linearGradient>
<linearGradient id="faisceau" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe9a3" stop-opacity=".95"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></linearGradient>
</defs></svg>`;

const svg = (inner, vb = "0 0 200 200", cl = "") => `<svg viewBox="${vb}" class="${cl}" aria-hidden="true">${inner}</svg>`;
// forme peinte : couleur + ombre douce + lumière
const forme = (d, c, lum = 1) => `<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#omb)"/>${lum ? `<path d="${d}" fill="url(#lum)"/>` : ""}`;
const oeil = (x, y, r = 9) => `<g class="oeil"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.12}" fill="#1d3345"/><circle cx="${x + r * .3}" cy="${y - r * .4}" r="${r * .36}" fill="#fff"/><circle cx="${x - r * .3}" cy="${y + r * .42}" r="${r * .17}" fill="#fff" opacity=".7"/></g>`;
const joue = (x, y, r = 8) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .65}" fill="#ff8f86" opacity=".55"/>`;
const sourire = (x, y, l = 8) => `<path d="M${x - l} ${y} Q${x} ${y + l * .95} ${x + l} ${y}" fill="none" stroke="#1d3345" stroke-width="3" stroke-linecap="round"/>`;

const COQUES = [["#e8765a", "#f7a57e"], ["#f0a92f", "#ffd06b"], ["#4a8fd0", "#86bdeb"], ["#8c6bc4", "#b99be2"], ["#e06c9b", "#f7a3c3"], ["#3f9d77", "#7cc9a0"]];

function tortue({ bebe = false, coque = null, cl = "" } = {}) {
  const st = coque ? ` style="--c:${coque[0]};--c2:${coque[1]}"` : "";
  const P = "#8fcfa6", PF = "#63a888";
  const plaque = p => `<polygon points="${p}" fill="var(--c2)" stroke="var(--c2)" stroke-width="7" stroke-linejoin="round"/>`;
  const dome = "M50 138C48 84 94 46 146 46C200 46 236 86 236 134C206 156 84 160 50 138Z";
  const tete = `<g ${bebe ? 'transform="translate(232 128) scale(1.28) translate(-232 -128)"' : ""}>
    <path d="M196 132C206 104 220 88 238 80L274 118C258 142 226 156 200 154Z" fill="${P}"/>
    ${forme("M222 88C222 60 246 44 270 46C296 48 312 68 312 90C312 104 306 116 290 122C266 130 222 124 222 88Z", P)}
    <g fill="${PF}" opacity=".5"><ellipse cx="244" cy="62" rx="8" ry="5" transform="rotate(-32 244 62)"/><ellipse cx="262" cy="54" rx="7" ry="4.5" transform="rotate(-8 262 54)"/><ellipse cx="232" cy="78" rx="6" ry="4.5" transform="rotate(-60 232 78)"/></g>
    <g class="ouvert">${oeil(276, 82, 12)}</g><path class="ferme" d="M264 84Q276 93 288 84" fill="none" stroke="#1d3345" stroke-width="3.5" stroke-linecap="round"/>
    ${joue(262, 104, 10)}<path d="M284 108Q297 112 306 102" fill="none" stroke="#1d3345" stroke-width="3.2" stroke-linecap="round"/></g>`;
  return `<svg viewBox="0 0 ${bebe ? 356 : 330} 240" class="tortue ${cl}"${st} aria-hidden="true">
  <path class="nage n2" d="M196 142C216 160 244 184 252 214C222 212 186 192 172 158Z" fill="${PF}"/>
  <path class="pat p2" d="M92 148C78 160 66 178 66 198C88 192 106 176 114 156Z" fill="${PF}"/>
  <path d="M60 134C46 136 32 142 22 152C38 158 58 156 74 150Z" fill="${P}"/>
  ${tete}
  <path d="M58 138C84 176 196 180 230 136Z" fill="#fbe7bd"/><path d="M58 138C84 176 196 180 230 136Z" fill="url(#omb)"/>
  <path d="${dome}" fill="var(--c)"/>
  ${plaque("146,60 172,76 172,104 146,118 120,104 120,76")}
  ${plaque("108,76 108,104 88,118 64,116 70,92 88,68")}${plaque("184,76 184,104 204,118 226,114 220,90 204,68")}
  ${plaque("116,114 140,128 138,140 102,140 94,126")}${plaque("176,114 152,128 154,140 190,138 200,126")}
  <path d="${dome}" fill="url(#omb)"/><path d="${dome}" fill="url(#lum)"/>
  <path d="M46 136C84 160 204 158 240 132" fill="none" stroke="#fbe7bd" stroke-width="9" stroke-linecap="round"/><path d="M50 141C88 163 202 161 238 137" fill="none" stroke="#c99a5f" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>
  <path class="pat p1" d="M88 150C64 156 38 176 30 198C60 200 92 186 108 160Z" fill="${P}"/>
  <g class="nage n1"><path d="M210 142C214 176 192 212 146 230C140 204 152 168 178 146Z" fill="${P}"/><path d="M210 142C214 176 192 212 146 230C140 204 152 168 178 146Z" fill="url(#omb)"/>
  <g fill="${PF}" opacity=".5"><ellipse cx="190" cy="164" rx="9" ry="6" transform="rotate(-50 190 164)"/><ellipse cx="176" cy="184" rx="8" ry="6" transform="rotate(-50 176 184)"/><ellipse cx="161" cy="204" rx="7" ry="5" transform="rotate(-50 161 204)"/></g></g>
  </svg>`;
}

const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

const IMG = {
  TORTUE: () => svg(`<g transform="translate(2 28) scale(.6)">${tortue({ coque: COQUES[5] }).replace(/^<svg[^>]*>|<\/svg>$/g, "").replaceAll("var(--c2)", "#7cc9a0").replaceAll("var(--c)", "#3f9d77")}</g>`),
  LUNE: () => svg(`<circle cx="100" cy="100" r="88" fill="#2c4a7c"/><g fill="#fff3c4"><circle cx="52" cy="62" r="3"/><circle cx="150" cy="54" r="4"/><circle cx="160" cy="120" r="3"/><circle cx="136" cy="152" r="2.5"/><circle cx="146" cy="88" r="2"/></g>
    <path d="M112 34C74 38 48 68 50 104C52 142 86 168 122 162C98 150 84 128 84 100C84 72 94 48 112 34Z" fill="url(#nuit)"/><g fill="#e5b553" opacity=".45"><circle cx="66" cy="92" r="6"/><circle cx="74" cy="124" r="8"/><circle cx="80" cy="66" r="4.5"/></g>`),
  CRABE: () => svg(`<g fill="none" stroke="#d1553f" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M48 118L20 116L8 132M50 128L26 136L16 156M58 140L40 154L34 174M70 148L60 166L58 182"/><path d="M152 118L180 116L192 132M150 128L174 136L184 156M142 140L160 154L166 174M130 148L140 166L142 182"/><path d="M54 106C38 98 30 86 32 70M146 106C162 98 170 86 168 70"/></g>
    ${forme("M34 78C10 74 6 42 28 24C26 38 32 44 38 46C40 36 46 30 54 28C64 48 58 78 34 78Z", "#f0745a")}${forme("M166 78C190 74 194 42 172 24C174 38 168 44 162 46C160 36 154 30 146 28C136 48 142 78 166 78Z", "#f0745a")}
    <path d="M80 92V68M120 92V68" stroke="#d1553f" stroke-width="8" stroke-linecap="round"/><circle cx="80" cy="64" r="15" fill="#fff"/><circle cx="120" cy="64" r="15" fill="#fff"/>${oeil(82, 65, 8.5)}${oeil(118, 65, 8.5)}
    ${forme("M100 84C144 84 164 104 164 122C164 148 134 160 100 160C66 160 36 148 36 122C36 104 56 84 100 84Z", "#f0745a")}
    <g fill="#ffb39a" opacity=".8"><circle cx="66" cy="106" r="5"/><circle cx="80" cy="98" r="3.5"/><circle cx="136" cy="104" r="4.5"/></g>${joue(66, 128, 10)}${joue(134, 128, 10)}${sourire(100, 126, 12)}`),
  RAIE: () => svg(`<path d="M100 142C104 162 94 176 108 194" fill="none" stroke="#4c7ba6" stroke-width="6" stroke-linecap="round"/>
    ${forme("M100 30C122 34 134 58 192 96C164 104 138 122 120 144C110 154 90 154 80 144C62 122 36 104 8 96C66 58 78 34 100 30Z", "#6ea3cf")}
    <g fill="#d5ecfa" opacity=".8"><circle cx="58" cy="92" r="6"/><circle cx="78" cy="108" r="5"/><circle cx="142" cy="92" r="6"/><circle cx="122" cy="108" r="5"/><circle cx="100" cy="122" r="5.5"/><circle cx="40" cy="92" r="3.5"/><circle cx="160" cy="92" r="3.5"/></g>
    ${oeil(84, 62, 7.5)}${oeil(116, 62, 7.5)}${joue(76, 76, 7)}${joue(124, 76, 7)}${sourire(100, 74, 8)}`),
  MÉDUSE: () => svg(`<g class="tenta" fill="none" stroke-linecap="round"><path d="M58 104C48 126 70 142 56 172M142 104C152 126 130 142 144 172" stroke="#e79ac9" stroke-width="7"/><path d="M80 108C70 134 92 152 80 188M120 108C130 134 108 152 120 188" stroke="#f6bedd" stroke-width="9"/><path d="M100 108C92 132 108 148 100 180" stroke="#e79ac9" stroke-width="7"/></g>
    <path d="M30 100C28 50 58 18 100 18C142 18 172 50 170 100C162 112 152 112 146 102C138 114 124 114 117 103C110 115 90 115 83 103C76 114 62 114 54 102C48 112 38 112 30 100Z" fill="url(#meduse)"/><path d="M48 66C54 44 70 32 88 30" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>
    ${oeil(82, 72, 8)}${oeil(118, 72, 8)}${joue(70, 86, 8)}${joue(130, 86, 8)}${sourire(100, 82, 8)}`),
  POISSON: () => svg(`${forme("M52 100C34 78 20 70 10 68C16 90 16 112 10 134C22 130 36 122 52 100Z", "#f58a3c")}
    <path d="M84 56C94 32 126 30 142 48L132 66ZM90 146C98 164 118 166 128 154L120 138Z" fill="#e57428"/>
    ${forme("M42 100C58 62 96 48 128 52C164 56 188 82 190 100C188 120 164 146 128 149C96 152 58 138 42 100Z", "#ff9d4d")}
    <path d="M82 63C92 88 92 114 82 138C92 144 102 147 112 148C122 116 122 84 112 53C102 54 92 58 82 63Z" fill="#fffaf0"/><path d="M50 87C54 96 54 106 50 114L58 124C66 108 66 92 58 76Z" fill="#fffaf0"/>
    <path d="M120 104C104 100 96 110 98 122C110 126 122 120 126 110Z" fill="#e57428"/>${oeil(152, 88, 10)}${joue(150, 112, 9)}<path d="M166 112Q174 114 181 107" fill="none" stroke="#1d3345" stroke-width="3" stroke-linecap="round"/>`),
  BATEAU: () => svg(`<path d="M102 20V136" stroke="#9a6a43" stroke-width="7" stroke-linecap="round"/>${forme("M110 26C146 52 160 88 162 122H110Z", "#fff4de", 0)}${forme("M94 40C70 62 52 92 46 122H94Z", "#f0745a", 0)}<path d="M102 18L128 10L102 34Z" fill="#ffc857"/>
    ${forme("M22 134H180C176 160 160 176 142 178H62C42 176 28 160 22 134Z", "#3f7fb8")}<path d="M22 134H180L178 146H25Z" fill="#fff4de"/><g fill="#d9eef8"><circle cx="72" cy="160" r="6"/><circle cx="100" cy="160" r="6"/><circle cx="128" cy="160" r="6"/></g>
    <path d="M4 180Q20 168 36 180T68 180T100 180T132 180T164 180T196 180V194H4Z" fill="#5cc1c4"/>`),
  BALEINE: () => svg(`<g fill="none" stroke="#8fd8ea" stroke-width="7" stroke-linecap="round"><path d="M124 48C124 32 112 24 100 28M124 48C124 32 136 24 148 28M124 50V26"/></g>
    ${forme("M30 90C10 84 4 64 8 50C22 50 32 58 36 68C40 56 52 50 64 52C64 72 54 86 42 92Z", "#4f86c6")}
    ${forme("M30 82C44 112 60 104 82 78C102 54 146 52 172 72C192 88 196 116 184 138C172 160 140 170 106 166C62 162 32 128 30 82Z", "#5d97d6")}
    <path d="M190 116C190 130 184 142 174 150C150 168 104 172 74 152C104 150 150 144 190 116Z" fill="#eaf6fb"/><g stroke="#b9d6e6" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M104 158C130 156 158 146 176 134M124 162C142 160 158 154 170 146"/></g>
    ${forme("M112 138C104 158 90 170 74 174C74 156 82 142 96 132Z", "#4f86c6", 0)}${oeil(152, 104, 9)}${joue(140, 120, 9)}<path d="M160 124Q174 124 184 112" fill="none" stroke="#1d3345" stroke-width="3" stroke-linecap="round"/>`),
  REQUIN: () => svg(`${forme("M36 102C26 84 14 66 4 58C6 82 10 96 18 106C12 118 10 130 10 144C22 138 32 124 40 112Z", "#7d9bb0")}${forme("M88 74C92 48 104 32 122 24C122 44 126 60 136 74Z", "#7d9bb0")}
    ${forme("M30 106C62 72 112 62 150 72C176 80 192 96 196 110C188 128 164 142 128 144C88 146 54 128 30 106Z", "#8eacc2")}
    <path d="M194 112C186 128 162 142 128 144C96 145 68 134 46 118C90 128 150 128 194 112Z" fill="#f3f9fb"/><path d="M150 124C162 128 176 124 186 116L180 126L174 121L168 129L161 123L156 130Z" fill="#fff" stroke="#1d3345" stroke-width="2.4" stroke-linejoin="round"/>
    ${forme("M118 128C114 148 100 162 84 166C84 148 92 134 102 126Z", "#7d9bb0", 0)}<g stroke="#6b899d" stroke-width="3" stroke-linecap="round"><path d="M120 92Q115 101 120 110M130 91Q125 100 130 110"/></g>${oeil(162, 96, 8.5)}${joue(150, 112, 8)}`),
  DAUPHIN: () => svg(`${forme("M30 146C14 146 4 156 2 168C16 172 28 168 36 162C36 172 42 182 52 186C58 174 56 158 48 148Z", "#4d9fc4")}${forme("M88 62C88 42 78 28 64 22C62 40 60 54 66 70Z", "#4d9fc4")}
    ${forme("M36 156C36 104 62 58 112 52C140 50 156 62 162 76C176 78 190 84 194 92C190 102 172 104 158 102C140 116 120 116 98 120C74 124 58 136 48 158Z", "#63b4d8")}
    <path d="M192 94C186 102 172 104 158 102C140 116 120 116 98 120C80 123 66 130 56 143C64 118 88 106 118 104C136 102 150 96 162 94Z" fill="#eef9fc"/>${forme("M112 106C112 128 100 144 84 150C80 134 84 118 94 108Z", "#4d9fc4", 0)}${oeil(144, 78, 8)}${joue(136, 92, 7)}<path d="M160 90Q176 94 190 92" fill="none" stroke="#1d3345" stroke-width="2.8" stroke-linecap="round"/>`),
  POULPE: () => svg(`<g class="tenta" fill="none" stroke="#9a6fc6" stroke-width="15" stroke-linecap="round"><path d="M60 112C46 126 30 122 18 108M140 112C154 126 170 122 182 108"/><path d="M76 126C70 156 54 172 34 176M124 126C130 156 146 172 166 176"/></g><g class="tenta" fill="none" stroke="#b089dc" stroke-width="15" stroke-linecap="round"><path d="M66 120C54 146 36 152 16 146M134 120C146 146 164 152 184 146"/><path d="M90 128C92 160 84 178 68 188M110 128C108 160 116 178 132 188"/></g>
    ${forme("M100 16C142 16 162 48 158 82C156 102 148 112 144 128C130 142 70 142 56 128C52 112 44 102 42 82C38 48 58 16 100 16Z", "#b089dc")}<g fill="#d3b8f0" opacity=".8"><circle cx="70" cy="44" r="7"/><circle cx="88" cy="32" r="4.5"/><circle cx="62" cy="62" r="4"/></g>
    ${oeil(80, 86, 11)}${oeil(120, 86, 11)}${joue(64, 104, 9)}${joue(136, 104, 9)}${sourire(100, 102, 10)}`),
  ÉTOILE: () => svg(`<path d="M100 22L122 72L176 78L136 114L148 168L100 140L52 168L64 114L24 78L78 72Z" fill="#ffb84a" stroke="#ffb84a" stroke-width="26" stroke-linejoin="round"/><path d="M100 26L119 76L170 82L132 114L143 162L100 136L57 162L68 114L30 82L81 76Z" fill="#ffc768" stroke="#ffc768" stroke-width="13" stroke-linejoin="round"/>
    <g fill="#ffe2a0"><circle cx="100" cy="32" r="5"/><circle cx="100" cy="50" r="4"/><circle cx="164" cy="84" r="5"/><circle cx="146" cy="88" r="4"/><circle cx="36" cy="84" r="5"/><circle cx="54" cy="88" r="4"/><circle cx="140" cy="154" r="5"/><circle cx="130" cy="140" r="4"/><circle cx="60" cy="154" r="5"/><circle cx="70" cy="140" r="4"/></g>${oeil(84, 98, 8.5)}${oeil(116, 98, 8.5)}${joue(72, 114, 8)}${joue(128, 114, 8)}${sourire(100, 112, 9)}`),
  SOLEIL: () => svg(`<g class="rayons" fill="#ffc247">${rep(12, i => `<path d="M92 34Q100 -6 108 34Z" transform="rotate(${i * 30} 100 100)"/>`)}</g><circle cx="100" cy="100" r="58" fill="#ffd45e"/><circle cx="100" cy="100" r="58" fill="url(#lum)"/>${oeil(80, 94, 8)}${oeil(120, 94, 8)}${joue(66, 112, 10)}${joue(134, 112, 10)}${sourire(100, 110, 14)}`),
  PHARE: () => svg(`<path d="M114 48L198 20V84L114 60Z" fill="url(#faisceau)"/><path d="M16 178C40 152 70 158 98 156C132 154 160 156 186 178Z" fill="#9c8672"/><path d="M16 178C40 152 70 158 98 156C132 154 160 156 186 178Z" fill="url(#omb)"/>
    <path d="M78 74H122L134 162H66Z" fill="#fff8ec"/><path d="M75.300 94H124.700L127.700 116H72.300ZM69.300 138H130.700L134 162H66Z" fill="#e8624c"/><path d="M78 74H122L134 162H66Z" fill="url(#omb)"/><rect x="72" y="66" width="56" height="9" rx="4" fill="#3c5a70"/><rect x="84" y="40" width="32" height="27" fill="#ffe28a"/><path d="M100 40V67" stroke="#3c5a70" stroke-width="3"/><path d="M76 41C82 22 94 16 100 14C106 16 118 22 124 41Z" fill="#e8624c"/><path d="M92 162V146C92 136 108 136 108 146V162Z" fill="#3c5a70"/><rect x="95" y="120" width="10" height="13" rx="5" fill="#3c5a70"/>
    <path d="M0 184Q17 172 33 184T66 184T100 184T133 184T166 184T200 184V198H0Z" fill="#5cc1c4"/>`),
  ALGUE: () => svg(`<ellipse cx="100" cy="184" rx="78" ry="12" fill="#ecd09a"/><g class="algue">${forme("M96 184C70 150 112 124 88 92C70 66 88 40 96 14C112 42 110 62 108 84C108 118 128 146 108 184Z", "#4fae77")}${forme("M66 184C40 160 62 136 46 112C34 92 44 74 48 58C66 78 68 96 68 112C70 136 88 156 78 184Z", "#7cc98a")}${forme("M132 184C120 160 146 138 136 112C130 94 142 74 154 60C164 84 160 100 158 116C158 142 160 160 146 184Z", "#3b9a82")}</g>
    <g fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".35"><path d="M99 174C90 140 110 118 98 86C92 66 96 50 98 36M70 172C60 150 66 130 56 108M140 172C136 150 150 132 146 108"/></g>`),
  BALLON: () => svg(`<ellipse cx="100" cy="184" rx="58" ry="9" fill="#12324a" opacity=".14"/><clipPath id="cb"><circle cx="100" cy="100" r="80"/></clipPath><g clip-path="url(#cb)"><rect x="20" y="20" width="160" height="160" fill="#fff8ec"/><path d="M76 40C20 50 0 90 10 130L40 180C40 120 50 70 76 40Z" fill="#f0745a"/><path d="M84 38C74 80 78 140 96 190L150 186C124 140 104 80 94 38Z" fill="#ffc857"/><path d="M98 36C130 60 160 100 166 160L196 110C190 60 150 30 98 36Z" fill="#46a9c9"/></g><circle cx="100" cy="100" r="80" fill="url(#omb)"/><circle cx="100" cy="100" r="80" fill="url(#lum)"/><ellipse cx="86" cy="37" rx="15" ry="9" fill="#fff" transform="rotate(-8 86 37)"/>`),
  SEAU: () => svg(`<path d="M46 74C46 8 154 8 154 74" fill="none" stroke="#fff4de" stroke-width="8" stroke-linecap="round"/><path d="M52 66C70 34 126 30 148 66Z" fill="#f0d49c"/><path d="M36 70H164L146 178C142 188 58 188 54 178Z" fill="#46a9c9"/><path d="M36 70H164L146 178C142 188 58 188 54 178Z" fill="url(#omb)"/><rect x="30" y="62" width="140" height="17" rx="8.500" fill="#6cc4dd"/><path d="M100 96L108 114L128 116L113 129L117 149L100 139L83 149L87 129L72 116L92 114Z" fill="#ffc857" stroke="#ffc857" stroke-width="6" stroke-linejoin="round"/>`),
  HIPPOCAMPE: () => svg(`${forme("M86 92C62 84 52 98 54 116C66 114 78 112 88 108Z", "#f0b23c", 0)}
    <path d="M108 132C112 158 98 180 78 174C62 168 66 146 82 150" fill="none" stroke="#f7c04f" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
    ${forme("M90 58C72 78 72 104 88 124C94 132 98 138 102 144L115 140C134 124 140 98 122 74Z", "#f7c04f", 0)}${forme("M96 80C114 74 134 90 128 112C124 126 112 130 104 124Z", "#ffe09a", 0)}<g stroke="#e19a2c" stroke-width="3.500" stroke-linecap="round" fill="none" opacity=".7"><path d="M92 88Q108 84 124 94M92 100Q110 96 128 108M96 113Q110 110 124 120"/></g>
    ${forme("M84 42C84 22 102 14 118 20C130 24 137 33 140 43C150 50 158 51 168 48C176 47 179 66 171 67C156 68 144 68 132 70C112 80 84 68 84 42Z", "#f7c04f")}<path d="M88 28L78 12L96 18L102 4L112 18L124 8L122 24Z" fill="#e8743f" stroke="#e8743f" stroke-width="4" stroke-linejoin="round"/>${oeil(118, 44, 9)}${joue(122, 61, 7)}`),
  JULINE: () => svg(`<path d="M100 176C36 134 14 100 22 66C30 32 76 26 100 60C124 26 170 32 178 66C186 100 164 134 100 176Z" fill="#f0708a"/><path d="M100 176C36 134 14 100 22 66C30 32 76 26 100 60C124 26 170 32 178 66C186 100 164 134 100 176Z" fill="url(#omb)"/><path d="M42 74C44 58 56 50 68 52" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>${oeil(80, 92, 8)}${oeil(120, 92, 8)}${joue(66, 108, 9)}${joue(134, 108, 9)}${sourire(100, 106, 10)}`),
  SAC: () => svg(`<path d="M60 60C52 34 58 14 70 12C82 14 82 36 84 56M116 56C118 36 120 14 132 12C144 14 148 36 140 60" fill="none" stroke="#e9f3f4" stroke-width="9" stroke-linecap="round" opacity=".9"/><path d="M56 54C76 64 124 64 144 54C156 92 166 134 158 176C146 168 138 184 124 176C112 186 98 174 86 182C72 172 58 184 42 174C36 134 44 92 56 54Z" fill="#eef6f6" opacity=".82"/><path d="M56 54C76 64 124 64 144 54C156 92 166 134 158 176C146 168 138 184 124 176C112 186 98 174 86 182C72 172 58 184 42 174C36 134 44 92 56 54Z" fill="url(#omb)"/><g fill="none" stroke="#a9c3c8" stroke-width="3" stroke-linecap="round"><path d="M70 74C64 104 62 130 66 158M96 76C92 100 98 120 92 150M130 74C138 100 138 128 134 158"/></g><path d="M84 104L116 128M116 104L84 128" stroke="#e8624c" stroke-width="8" stroke-linecap="round"/>`),
};

const oeufSVG = `<svg viewBox="0 0 120 150" class="coquille" aria-hidden="true"><ellipse cx="62" cy="140" rx="48" ry="9" fill="#a8743c" opacity=".28"/>
  <path class="entier" d="M60 8C86 8 112 50 110 90C107 122 88 142 60 142C32 142 13 122 10 88C8 50 34 8 60 8Z" fill="url(#oeuf)"/><ellipse class="entier" cx="40" cy="42" rx="10" ry="18" fill="#fff" opacity=".85" transform="rotate(24 40 42)"/>
  <g class="bas"><path d="M10 84L26 74L40 88L56 74L72 88L88 74L110 86C108 120 88 142 60 142C32 142 12 118 10 84Z" fill="url(#oeuf)"/></g>
  <g class="haut"><path d="M10 88C8 50 34 8 60 8C86 8 112 50 110 90L88 76L72 90L56 76L40 90L26 76Z" fill="url(#oeuf)"/><ellipse cx="42" cy="40" rx="10" ry="17" fill="#fff" opacity=".8" transform="rotate(24 42 40)"/></g></svg>`;

const conque = `<svg viewBox="0 0 640 300" preserveAspectRatio="none" class="conque" aria-hidden="true"><path d="M320 290C300 290 276 276 262 262C120 262 20 200 20 120C20 96 44 82 64 88C70 50 110 34 142 50C158 18 212 8 244 32C268 4 372 4 396 32C428 8 482 18 498 50C530 34 570 50 576 88C596 82 620 96 620 120C620 200 520 262 378 262C364 276 340 290 320 290Z" fill="url(#nacre)"/><g fill="none" stroke="#fff" stroke-width="5" opacity=".38" stroke-linecap="round"><path d="M320 270C300 190 280 110 246 44M320 270C340 190 360 110 394 44M300 266C240 200 180 130 146 62M340 266C400 200 460 130 494 62M280 262C190 220 110 160 68 100M360 262C450 220 530 160 572 100"/></g></svg>`;

// Décors
const corailG = svg(`<path d="M0 420V250C40 236 86 262 96 300C130 306 150 350 146 420Z" fill="#2f7f8c"/><path d="M0 420V250C40 236 86 262 96 300C130 306 150 350 146 420Z" fill="url(#omb)"/>
  <g class="algue" ><path d="M150 420C120 350 176 310 146 240C130 200 150 160 160 130C178 170 180 210 176 244C176 310 206 350 178 420Z" fill="#46a37f"/><path d="M196 420C180 370 214 340 198 296C190 270 200 244 212 224C224 256 222 280 220 304C222 346 232 380 216 420Z" fill="#74c293"/></g>
  <g fill="none" stroke="#f0806a" stroke-width="22" stroke-linecap="round"><path d="M60 420V300M60 360C24 350 18 326 20 290M60 340C98 334 104 306 100 274M60 300C52 280 44 270 46 244M60 300C70 284 78 272 74 250"/></g><g fill="none" stroke="#ffb09c" stroke-width="6" stroke-linecap="round" opacity=".7"><path d="M55 410V305M16 312V292M95 300V276M42 262V246M70 266V252"/></g>
  <path d="M96 420C90 384 118 366 142 372C172 368 190 392 184 420Z" fill="#f3b553"/><path d="M96 420C90 384 118 366 142 372C172 368 190 392 184 420Z" fill="url(#omb)"/><g fill="#ffdc95"><circle cx="122" cy="392" r="5"/><circle cx="142" cy="386" r="4"/><circle cx="160" cy="398" r="5"/><circle cx="138" cy="406" r="4"/></g>`, "0 0 260 420", "corail g");
const corailD = svg(`<path d="M260 420V200C214 190 176 226 172 280C134 290 104 340 112 420Z" fill="#2b7483"/><path d="M260 420V200C214 190 176 226 172 280C134 290 104 340 112 420Z" fill="url(#omb)"/>
  <g class="algue"><path d="M98 420C76 360 120 330 98 270C88 236 100 206 110 184C126 220 126 246 122 276C124 330 146 368 124 420Z" fill="#5bb487"/></g>
  <path d="M196 420C194 380 196 360 200 340C150 338 130 290 146 244C160 252 166 262 170 276C166 240 176 212 200 196C222 214 230 240 226 276C232 260 240 252 252 248V330C244 338 232 342 222 342C224 362 226 390 224 420Z" fill="#c47fc2"/><path d="M196 420C194 380 196 360 200 340C150 338 130 290 146 244C160 252 166 262 170 276C166 240 176 212 200 196C222 214 230 240 226 276C232 260 240 252 252 248V330C244 338 232 342 222 342C224 362 226 390 224 420Z" fill="url(#omb)"/><g stroke="#eab9e6" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"><path d="M204 334C200 300 198 260 200 220M196 330C172 310 160 290 156 268M216 332C232 310 244 292 246 270"/></g>
  <g fill="#ef7f63"><path d="M64 420C56 392 66 372 74 372C82 372 80 392 82 404C84 384 90 362 100 364C110 366 104 390 102 406C108 392 118 384 124 390C130 398 118 410 116 420Z"/></g>`, "0 0 260 420", "corail d");
const ile = svg(`<path d="M10 90C50 60 90 66 130 56C190 44 250 66 300 90Z" fill="#f3dcae"/><path d="M60 78C90 52 130 56 160 52C200 48 230 66 250 78C190 72 120 72 60 78Z" fill="#6db987"/><path d="M148 60C150 44 158 30 170 20" stroke="#a97a4c" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#4fa877"><path d="M170 20C152 8 136 14 130 28C146 22 158 22 170 20Z"/><path d="M170 20C160 2 176 -2 188 2C184 12 178 16 170 20Z"/><path d="M170 20C192 12 204 24 206 38C194 28 182 24 170 20Z"/><path d="M170 20C156 24 150 36 152 46C160 38 166 30 170 20Z"/></g>`, "0 -6 310 100", "ile");

const ICO = {
  maison: svg(`<path d="M22 100L100 32L178 100" fill="none" stroke="#0f5e73" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 96V166H154V96L100 50Z" fill="#0f5e73"/><path d="M84 166V126C84 108 116 108 116 126V166Z" fill="#fff"/>`),
  voix: svg(`<path d="M30 78H64L108 42V158L64 122H30Z" fill="#0f5e73" stroke="#0f5e73" stroke-width="10" stroke-linejoin="round"/><path d="M130 74Q148 100 130 126M152 54Q184 100 152 146" fill="none" stroke="#0f5e73" stroke-width="14" stroke-linecap="round"/>`),
  suite: svg(`<path d="M40 100H156M108 48L160 100L108 152" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`),
  jouer: svg(`<path d="M68 44L156 100L68 156Z" fill="#fff" stroke="#fff" stroke-width="22" stroke-linejoin="round"/>`),
  roue: svg(`<g fill="none" stroke="#0f5e73" stroke-linecap="round"><path d="M30 60H170M30 100H170M30 140H170" stroke-width="12"/></g><g fill="#fff" stroke="#0f5e73" stroke-width="10"><circle cx="70" cy="60" r="15"/><circle cx="130" cy="100" r="15"/><circle cx="86" cy="140" r="15"/></g>`),
};

const petitOeuf = (x, y, n, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 -40C20 -40 34 -10 34 10C34 32 18 42 0 42C-18 42 -34 32 -34 10C-34 -10 -20 -40 0 -40Z" fill="url(#oeuf)"/><text y="22" class="txt" font-size="42">${n}</text></g>`;
const petiteBulle = (x, y, r, l) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#fff" opacity=".9"/><circle r="${r}" fill="url(#bulle)"/><text y="${r * .42}" class="txt" font-size="${r * 1.2}">${l}</text></g>`;
const TUILES = {
  oeufs: svg(`<rect width="200" height="200" fill="#8fdcd8"/><path d="M0 74Q50 58 100 72T200 66V200H0Z" fill="#fbe5b6"/><ellipse cx="100" cy="158" rx="84" ry="30" fill="#dcae6c"/>${petitOeuf(50, 116, 1, -10)}${petitOeuf(150, 116, 3, 10)}${petitOeuf(100, 112, 2)}<path d="M18 168C50 150 150 150 182 168C170 196 30 196 18 168Z" fill="#f3d192"/>`),
  lettres: svg(`<rect width="200" height="200" fill="#2f9fae"/><path d="M0 160Q60 140 110 160T200 154V200H0Z" fill="#247f90"/>${petiteBulle(64, 66, 36, "A")}${petiteBulle(138, 84, 32, "B")}${petiteBulle(82, 140, 30, "C")}<circle cx="122" cy="34" r="8" fill="#fff" opacity=".5"/><circle cx="152" cy="146" r="11" fill="#fff" opacity=".4"/>`),
  lire: svg(`<rect width="200" height="200" fill="#256d8c"/><path d="M100 176C40 176 14 128 22 78C28 58 46 58 52 66C56 42 78 38 88 52C94 40 106 40 112 52C122 38 144 42 148 66C154 58 172 58 178 78C186 128 160 176 100 176Z" fill="url(#nacre)"/><rect x="40" y="86" width="120" height="50" rx="14" fill="#fffaf0"/><text x="100" y="123" class="txt" font-size="36">mot</text><circle cx="100" cy="158" r="10" fill="#fff"/>`),
  ecrire: svg(`<rect width="200" height="200" fill="#f8dfab"/><path d="M0 0H200V34Q170 52 140 36T80 38T0 32Z" fill="#7fd5d3"/><path d="M0 32Q40 52 80 38T140 36T200 34" fill="none" stroke="#fff" stroke-width="8"/><path d="M122 66V126C122 166 72 166 72 132" fill="none" stroke="#c9914f" stroke-width="24" stroke-linecap="round"/><path d="M124 68V128C124 162 76 164 74 136" fill="none" stroke="#e2b273" stroke-width="13" stroke-linecap="round"/><g transform="translate(36 92) rotate(-14) scale(.2)">${tortue({ bebe: true }).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g>`),
};
