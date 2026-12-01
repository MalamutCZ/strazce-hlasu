// Základní vektorová grafika (SVG) převzatá z Dračí výpravy: barvy draka, obludy, srdíčka, truhla, arény.
// Drak, sova a ostrovy s animovanými částmi jsou v kresby.js.
// Každá funkce vloží SVG do zadaného prvku (div.art).

let UID = 0;
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
function radial(id, c) {
  return `<radialGradient id="${id}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${shade(c, 0.45)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.25)}"/></radialGradient>`;
}
function put(el, svg, sil) {
  if (!el) return;
  el.innerHTML = svg;
  el.classList.toggle("sil", !!sil);
}

const SKINS = {
  zeleny: { n: "Zelený", price: 0, g: "#4fb86a", l: "#f3e6a8", w: "#2f8f83", r: "#f2c14e" },
  modry: { n: "Modrý", price: 150, g: "#4c8de8", l: "#dff1ff", w: "#2c5aa8", r: "#f2c14e" },
  zlaty: { n: "Zlatý", price: 400, g: "#e8b33a", l: "#fff3c9", w: "#c0712a", r: "#e2553b" },
  ohnivy: { n: "Ohnivý", price: 600, g: "#e0533a", l: "#ffd98a", w: "#8e2b47", r: "#ffd23f" },
  nocni: { n: "Noční", price: 900, g: "#4b4fa6", l: "#9be7ff", w: "#22265e", r: "#5ef2c0" }
};
const ACCS = {
  bryle: { n: "Sluneční brýle", price: 200 },
  sala: { n: "Šála", price: 250 },
  koruna: { n: "Koruna", price: 500 },
  helma: { n: "Rytířská helma", price: 750 }
};
const MPAL = {
  ice: { a: "#5cc6f2", b: "#e4f7ff", c: "#2a77b0", m: "#173a5c" },
  snow: { a: "#f2f7ff", b: "#ffffff", c: "#9db6d6", m: "#2f3e5c" },
  lava: { a: "#ff7a2e", b: "#ffd65a", c: "#c0381f", m: "#4a0f05" },
  magma: { a: "#a8352a", b: "#ff9a3c", c: "#5b140c", m: "#2a0503" },
  toxic: { a: "#5ccf5a", b: "#c9ff8a", c: "#2a8a3e", m: "#0f3a17" },
  slime: { a: "#9a6be0", b: "#dcc6ff", c: "#5a33a0", m: "#24104a" },
  forest: { a: "#7f9c3a", b: "#cfe58a", c: "#465a1c", m: "#1f2a0b" },
  shroom: { a: "#f2dcb8", b: "#fff6e6", c: "#b08a5a", m: "#4a2a12" },
  shadow: { a: "#5b5f86", b: "#a7acd6", c: "#2e3150", m: "#0f1020" }
};
const MEXTRA = {
  ledovec: "ice", mrazik: "ice", snehulak: "nose", lavoun: "drip", zhavak: "flame", magmik: "flame",
  bublak: "bubbles", slizoun: "drip", zabobr: "bubbles", korenac: "leaves", houbar: "cap", stinek: "hood"
};

/* ---------- drak ---------- */
function accSVG(w) {
  if (w === "bryle") return `<g><path d="M140 78 L108 72" stroke="#1d1f2b" stroke-width="5" stroke-linecap="round"/><rect x="138" y="70" width="28" height="19" rx="8" fill="#1d1f2b" stroke="#000" stroke-width="2"/><path d="M145 74 l8 0" stroke="#7fd3ff" stroke-width="3" stroke-linecap="round"/></g>`;
  if (w === "sala") return `<g stroke="#6e1212" stroke-width="3" stroke-linejoin="round"><path d="M108 108 C124 122 144 122 160 110 L162 122 C144 134 122 134 106 120 Z" fill="#e5483b"/><path d="M118 124 L110 154 L124 150 L128 126 Z" fill="#d13a2e"/><path d="M114 116 l40 -2" stroke="#ffd23f" stroke-width="3" fill="none"/></g>`;
  if (w === "koruna") return `<g stroke="#8a5a00" stroke-width="3" stroke-linejoin="round"><path d="M116 54 L120 28 L132 42 L140 20 L148 42 L160 28 L162 54 Z" fill="#ffd23f"/><circle cx="140" cy="44" r="4" fill="#e5483b"/><circle cx="125" cy="47" r="3" fill="#4c8de8"/><circle cx="155" cy="47" r="3" fill="#4c8de8"/><path d="M118 52 L160 52" stroke="#fff3b0" stroke-width="2"/></g>`;
  if (w === "helma") return `<g stroke="#3f4a5c" stroke-width="3" stroke-linejoin="round"><path d="M140 44 C134 22 152 10 166 18 C154 20 150 30 150 44 Z" fill="#e5483b"/><path d="M106 68 C106 30 174 28 176 66 Z" fill="#c9d3e6"/><rect x="102" y="62" width="78" height="10" rx="4" fill="#9aa8c2"/><path d="M118 44 C126 38 136 36 146 37" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/></g>`;
  return "";
}
function eggSVG(cracked) {
  const id = "e" + (++UID);
  return `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="${id}" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#fffdf2"/><stop offset=".6" stop-color="#f6e6b8"/><stop offset="1" stop-color="#d9b97a"/></radialGradient></defs>
  <ellipse cx="60" cy="132" rx="38" ry="6" fill="#000" opacity=".18"/>
  <path d="M60 10 C88 10 104 52 104 82 C104 112 86 128 60 128 C34 128 16 112 16 82 C16 52 32 10 60 10 Z" fill="url(#${id})" stroke="#8a6a3a" stroke-width="4"/>
  <ellipse cx="44" cy="54" rx="9" ry="7" fill="#4fb86a" opacity=".85"/><ellipse cx="76" cy="40" rx="6" ry="5" fill="#2f8f83" opacity=".8"/>
  <ellipse cx="80" cy="84" rx="10" ry="8" fill="#4fb86a" opacity=".85"/><ellipse cx="42" cy="100" rx="7" ry="6" fill="#2f8f83" opacity=".8"/>
  <ellipse cx="62" cy="112" rx="5" ry="4" fill="#4fb86a" opacity=".8"/>
  <ellipse cx="40" cy="34" rx="8" ry="14" fill="#fff" opacity=".6" transform="rotate(25 40 34)"/>
  ${cracked ? `<path d="M24 76 l12 -8 l9 11 l11 -13 l10 13 l11 -9 l12 8" stroke="#6a4a22" stroke-width="3.5" fill="none" stroke-linejoin="round"/>` : ""}</svg>`;
}
function drawEgg(el, cracked) { put(el, eggSVG(cracked)); }

/* ---------- obludy ---------- */
function eyesSVG(x1, x2, y, r, O) {
  const e = x => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="#fff" stroke="${O}" stroke-width="3"/><circle cx="${x + 2}" cy="${y + 2}" r="${r * 0.55}" fill="#151515"/><circle cx="${x + 4}" cy="${y - 2}" r="${r * 0.22}" fill="#fff"/>`;
  return e(x1) + e(x2) + `<path d="M${x1 - r} ${y - r * 1.4} L${x1 + r} ${y - r * 0.8} M${x2 + r} ${y - r * 1.4} L${x2 - r} ${y - r * 0.8}" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`;
}
function extraSVG(kind, P, O) {
  const sw = `stroke="${O}" stroke-width="3" stroke-linejoin="round"`;
  switch (kind) {
    case "ice": return `<path d="M46 40 L52 14 L60 38 M70 34 L80 4 L90 34 M100 38 L108 14 L114 40" fill="#e4f7ff" ${sw}/>`;
    case "nose": return `<path d="M80 92 L112 98 L80 102 Z" fill="#ff8a2a" ${sw}/><path d="M50 30 h60 v-10 h-60 z M58 20 v-16 h44 v16" fill="#2b2b3a" ${sw}/>`;
    case "flame": return `<path d="M80 6 C96 22 100 34 92 44 C102 40 104 30 102 26 C112 40 108 56 92 60 L68 60 C52 56 48 40 58 26 C56 34 60 40 68 44 C60 32 66 18 80 6 Z" fill="#ffb02e" ${sw}/><path d="M80 26 C88 36 88 46 80 54 C72 46 72 36 80 26 Z" fill="#fff1a0"/>`;
    case "drip": return `<path d="M42 132 c0 10 8 12 8 2 M110 134 c0 12 9 12 9 2 M76 138 c0 8 7 8 7 0" stroke="${P.c}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case "bubbles": return `<circle cx="138" cy="40" r="9" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/><circle cx="148" cy="20" r="5" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><circle cx="20" cy="50" r="6" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>`;
    case "leaves": return `<path d="M70 34 C50 10 30 22 34 30 C46 26 56 30 70 34 Z" fill="#5fb84a" ${sw}/><path d="M90 32 C108 4 132 16 126 26 C114 22 102 28 90 32 Z" fill="#7fd05a" ${sw}/><path d="M80 34 L80 14" stroke="${O}" stroke-width="4"/>`;
    case "cap": return `<path d="M14 72 C14 18 146 18 146 72 C120 80 40 80 14 72 Z" fill="#e5483b" ${sw}/><circle cx="50" cy="44" r="9" fill="#fff"/><circle cx="92" cy="34" r="7" fill="#fff"/><circle cx="118" cy="56" r="8" fill="#fff"/><circle cx="74" cy="60" r="5" fill="#fff"/>`;
    case "hood": return `<path d="M24 80 C24 20 136 20 136 80 C120 56 40 56 24 80 Z" fill="${P.c}" ${sw}/>`;
  }
  return "";
}
function monSVG(id) {
  const M = MONS[id], P = MPAL[M.p], O = shade(P.c, -0.55), g = "m" + (++UID);
  const sw = `stroke="${O}" stroke-width="4" stroke-linejoin="round"`;
  const fang = `<path d="M66 112 l5 9 l5 -9 M86 112 l5 9 l5 -9" fill="#fff" stroke="${O}" stroke-width="2"/>`;
  let body;
  if (M.t === "A") {
    body = `<path d="M18 122 C18 60 48 30 80 30 C112 30 142 60 142 122 C142 136 126 142 80 142 C34 142 18 136 18 122 Z" fill="url(#${g})" ${sw}/>
      <ellipse cx="54" cy="58" rx="16" ry="9" fill="#fff" opacity=".45" transform="rotate(-30 54 58)"/>
      ${eyesSVG(60, 100, 84, 12, O)}<path d="M58 108 Q80 122 102 108 Q80 116 58 108 Z" fill="${P.m}" ${sw}/>${fang}`;
  } else if (M.t === "B") {
    body = `<path d="M80 22 C116 22 136 50 134 84 C132 108 130 126 142 142 C126 138 120 146 108 140 C98 148 90 140 80 146 C70 140 62 148 52 140 C40 146 34 138 18 142 C30 126 28 108 26 84 C24 50 44 22 80 22 Z" fill="url(#${g})" ${sw}/>
      <path d="M26 96 C10 92 8 108 18 112 M134 96 C150 92 152 108 142 112" fill="none" ${sw}/>
      <ellipse cx="56" cy="46" rx="14" ry="8" fill="#fff" opacity=".45" transform="rotate(-30 56 46)"/>
      ${eyesSVG(62, 98, 76, 11, O)}<ellipse cx="80" cy="108" rx="13" ry="15" fill="${P.m}" ${sw}/>`;
  } else {
    body = `<path d="M34 64 L22 26 L58 46 Z M126 64 L138 26 L102 46 Z" fill="${P.c}" ${sw}/>
      <ellipse cx="54" cy="140" rx="18" ry="10" fill="${P.c}" ${sw}/><ellipse cx="106" cy="140" rx="18" ry="10" fill="${P.c}" ${sw}/>
      <circle cx="80" cy="90" r="50" fill="url(#${g})" ${sw}/>
      <ellipse cx="80" cy="112" rx="28" ry="22" fill="${P.b}" opacity=".7"/>
      <ellipse cx="58" cy="60" rx="14" ry="8" fill="#fff" opacity=".4" transform="rotate(-30 58 60)"/>
      ${eyesSVG(62, 98, 80, 11, O)}<path d="M52 104 Q80 134 108 104 Z" fill="${P.m}" ${sw}/><path d="M60 106 l6 8 l6 -6 l8 8 l8 -8 l6 6 l6 -8" fill="#fff" stroke="${O}" stroke-width="2"/>`;
  }
  const ex = MEXTRA[id] || "";
  const front = ex === "nose" || ex === "cap" || ex === "hood" || ex === "leaves" || ex === "flame" || ex === "ice";
  return `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg"><defs>${radial(g, P.a)}</defs>
    <ellipse cx="80" cy="152" rx="56" ry="6" fill="#000" opacity=".2"/>
    ${front ? "" : extraSVG(ex, P, O)}${body}${front ? extraSVG(ex, P, O) : ""}</svg>`;
}
function drawMon(el, id, _px, silhouette) { put(el, monSVG(id), silhouette); }

/* ---------- truhla a razítko ---------- */
function drawChest(el) {
  put(el, `<svg viewBox="0 0 160 140" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow"><stop offset="0" stop-color="#fff6a8"/><stop offset="1" stop-color="#fff6a8" stop-opacity="0"/></radialGradient></defs>
  <circle cx="80" cy="60" r="60" fill="url(#glow)"/>
  <g stroke="#4a2a10" stroke-width="4" stroke-linejoin="round">
  <path d="M22 62 C22 28 138 28 138 62 Z" fill="#a8622e"/><rect x="22" y="62" width="116" height="62" rx="6" fill="#8c4f22"/>
  <rect x="22" y="62" width="116" height="12" fill="#e9b949"/><rect x="70" y="56" width="20" height="28" rx="4" fill="#ffd23f"/>
  <rect x="36" y="34" width="10" height="90" fill="#e9b949"/><rect x="114" y="34" width="10" height="90" fill="#e9b949"/></g>
  <circle cx="80" cy="72" r="3.5" fill="#4a2a10"/></svg>`);
}
function drawShield(el) {
  put(el, `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg"><g stroke="#5a3a12" stroke-width="5" stroke-linejoin="round">
  <path d="M14 18 L60 6 L106 18 C106 76 92 112 60 132 C28 112 14 76 14 18 Z" fill="#2f8f83"/>
  <path d="M28 28 L60 19 L92 28 C92 72 82 98 60 114 C38 98 28 72 28 28 Z" fill="#e9c46a" stroke-width="3"/></g>
  <path d="M60 40 C74 52 78 66 70 76 C80 74 84 66 84 62 C90 76 82 92 66 96 L54 96 C38 92 30 76 36 62 C36 66 40 74 50 76 C42 66 46 52 60 40 Z" fill="#e5483b" stroke="#5a3a12" stroke-width="3"/></svg>`);
}
function heartSVG(fill) {
  const id = "h" + (++UID);
  return `<svg viewBox="0 0 32 30" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${id}"><rect width="${32 * fill}" height="30"/></clipPath></defs>
  <path d="M16 28 C4 19 2 12 2 8.5 C2 4.5 5.2 2 8.6 2 C12 2 14.4 4 16 6.6 C17.6 4 20 2 23.4 2 C26.8 2 30 4.5 30 8.5 C30 12 28 19 16 28 Z" fill="#3a2230" stroke="#2a1018" stroke-width="2.5"/>
  <path clip-path="url(#${id})" d="M16 28 C4 19 2 12 2 8.5 C2 4.5 5.2 2 8.6 2 C12 2 14.4 4 16 6.6 C17.6 4 20 2 23.4 2 C26.8 2 30 4.5 30 8.5 C30 12 28 19 16 28 Z" fill="#ff4b5c" stroke="#2a1018" stroke-width="2.5"/>
  <ellipse cx="9" cy="8" rx="3" ry="2" fill="#fff" opacity=".6"/></svg>`;
}

/* ---------- mapa světa ---------- */
function tree(x, y, s, c) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-6" width="10" height="26" rx="3" fill="#6b4423"/><circle cx="0" cy="-22" r="26" fill="${c}"/><circle cx="-12" cy="-30" r="12" fill="#fff" opacity=".12"/></g>`;
}
function pine(x, y, s, snow) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="0" width="8" height="14" fill="#6b4423"/><path d="M0 -50 L24 2 L-24 2 Z" fill="#2f6b4f"/>${snow ? '<path d="M0 -50 L10 -28 L-10 -28 Z" fill="#fff"/>' : ""}</g>`;
}
/* ---------- arény ---------- */
function arenaSVG(b) {
  const sky = { ice: ["#bfe9ff", "#f2fbff"], lava: ["#3a0f14", "#a8361e"], swamp: ["#3f7a6a", "#b9dcb0"], forest: ["#173a28", "#5f9a5a"] }[b];
  let mid = "", ground = "";
  if (b === "ice") {
    mid = `<path d="M0 260 L140 90 L260 250 L380 110 L520 260 L660 120 L800 250 L920 100 L1000 200 L1000 320 L0 320 Z" fill="#cfe2f5" stroke="#8fb0d4" stroke-width="4"/>
      <path d="M140 90 L175 135 L105 135 Z M380 110 L410 150 L350 150 Z M660 120 L690 160 L630 160 Z M920 100 L950 140 L890 140 Z" fill="#fff"/>
      ${pine(80, 300, 1.2, true)}${pine(900, 300, 1.4, true)}${pine(960, 310, 1, true)}`;
    ground = `<path d="M0 320 C250 300 750 340 1000 315 L1000 400 L0 400 Z" fill="#f4fbff" stroke="#9fc3e0" stroke-width="5"/>`;
  } else if (b === "lava") {
    mid = `<path d="M0 280 L120 160 L200 280 Z M760 290 L880 120 L1000 290 Z" fill="#4a1a14"/><path d="M860 130 L900 130 L895 150 L866 150 Z" fill="#ff6a2a"/>
      <path d="M0 300 C200 270 400 320 600 290 C800 260 900 300 1000 290 L1000 330 L0 330 Z" fill="#2a0c0a"/>`;
    ground = `<path d="M0 320 L1000 320 L1000 400 L0 400 Z" fill="#3b1a14"/><path d="M0 318 C200 330 400 312 600 326 C800 338 900 318 1000 324" stroke="#ff7a2e" stroke-width="8" fill="none"/>
      <path d="M120 360 h80 M420 372 h120 M760 356 h90" stroke="#ff9a3c" stroke-width="6" stroke-linecap="round" opacity=".8"/>`;
  } else if (b === "swamp") {
    mid = `${tree(90, 290, 1.6, "#3f7a4a")}${tree(940, 290, 1.8, "#2f6b46")}<path d="M0 280 C200 250 400 300 600 270 C800 240 900 280 1000 270 L1000 330 L0 330 Z" fill="#5f9a6a" opacity=".7"/>
      <ellipse cx="500" cy="120" rx="400" ry="60" fill="#fff" opacity=".12"/>`;
    ground = `<path d="M0 320 L1000 320 L1000 400 L0 400 Z" fill="#4f8a6a"/><path d="M0 318 h1000" stroke="#2f5a46" stroke-width="5"/>
      <ellipse cx="200" cy="360" rx="40" ry="10" fill="#6fcf6a"/><ellipse cx="780" cy="370" rx="46" ry="11" fill="#6fcf6a"/><ellipse cx="520" cy="384" rx="30" ry="8" fill="#6fcf6a"/>`;
  } else {
    mid = `<path d="M120 0 L200 0 L420 330 L300 330 Z M640 0 L700 0 L860 330 L760 330 Z" fill="#fff" opacity=".07"/>
      <rect x="40" y="40" width="60" height="300" fill="#4a3020"/><rect x="900" y="20" width="70" height="320" fill="#4a3020"/>
      <circle cx="70" cy="60" r="90" fill="#2f6b3d"/><circle cx="935" cy="40" r="100" fill="#245a33"/>
      <path d="M0 290 C200 270 400 300 600 280 C800 260 900 290 1000 280 L1000 330 L0 330 Z" fill="#2f6b3d"/>`;
    ground = `<path d="M0 320 C250 312 750 330 1000 318 L1000 400 L0 400 Z" fill="#4f8a3a"/><path d="M0 320 C250 312 750 330 1000 318" stroke="#2f5a26" stroke-width="5" fill="none"/>
      <g transform="translate(180 330)"><rect x="-3" y="-14" width="6" height="14" fill="#f2dcb8"/><path d="M-14 -12 C-14 -28 14 -28 14 -12 Z" fill="#e5483b"/></g>
      <g transform="translate(820 342) scale(.8)"><rect x="-3" y="-14" width="6" height="14" fill="#f2dcb8"/><path d="M-14 -12 C-14 -28 14 -28 14 -12 Z" fill="#e5483b"/></g>`;
  }
  const id = "a" + (++UID);
  return `<svg viewBox="0 0 1000 400" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
    <rect width="1000" height="400" fill="url(#${id})"/>${mid}${ground}</svg>`;
}
