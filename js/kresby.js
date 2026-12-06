// Kresby s pohyblivými částmi: drak, sova Ozvěnka, ostrovy a obludy krajů.
// Animace řeší CSS (třídy .wing-b, .wing-f, .tail, .eye, .head, .fire, .owl-*).

const MONS = {
  lavoun: { n: "Lávoun", t: "A", p: "lava" },
  zhavak: { n: "Žhavák", t: "C", p: "lava" },
  bublak: { n: "Bublák", t: "A", p: "slime" },
  zabobr: { n: "Žabobr", t: "C", p: "toxic" },
  vichrik: { n: "Vichřík", t: "B", p: "ice" },
  mrazik: { n: "Mrazík", t: "C", p: "ice" },
  houbar: { n: "Houbař", t: "A", p: "shroom" },
  stinek: { n: "Stínek", t: "B", p: "shadow" }
};
/* Malovaní tvorové ostrovů: obrázky v img/tvorove/<kraj>/<id>.webp. V souboji na ostrově se střídají. */
const TVOROVE_KRAJE = {
  ozveny: { aja: "Ája", ozik: "Ozík", ulik: "Ulík", ejka: "Ejka", iki: "Iki", zelik: "Zelík", kvitko: "Kvítko", pylik: "Pylík", rosicka: "Rosička", skalik: "Skalík" },
  bazina: { bublak: "Bublák", zabobr: "Žabobr", pepik: "Pepík", mumla: "Mumla", bambulka: "Bambulka", pupak: "Pupák", blatik: "Blatík", bzucik: "Bzučík", mokrik: "Mokřík", punta: "Puňťa" },
  kovarna: { tiktak: "Tiktak", dupak: "Dupák", nytek: "Nýtek", kladivak: "Kladivák", tavik: "Tavík", dratek: "Drátek", kovadlinka: "Kovadlinka", uhlik: "Uhlík", kotlik: "Kotlík", jiskricka: "Jiskřička" },
  lava: { lavoun: "Lávoun", lucernik: "Lucerník", lepik: "Lepík", jojo: "Jojo", lulu: "Lulu", jelinek: "Jelínek", listek: "Lístek", popelinek: "Popelínek", lavicka: "Lávička", jantar: "Jantar" },
  vitr: { vichrik: "Vichřík", vetrnik: "Větrník", vanek: "Vánek", vlnenka: "Vlněnka", pirko: "Pírko", vrtulka: "Vrtulka", zvonecek: "Zvoneček", mracek: "Mráček", pampeliska: "Pampeliška", vazka: "Vážka" },
  jeskyne: { mrazik: "Mrazík", kapka: "Kapka", krapnik: "Krápník", krystalek: "Krystalek", kuk: "Kuk", gogo: "Gogo", kaminek: "Kamínek", kukla: "Kukla", gumik: "Gumík", korinek: "Kořínek" },
  mekky: { houbar: "Houbař", tapka: "Ťapka", nunik: "Ňuňík", dobik: "Ďobík", mesicek: "Měsíček", penicka: "Pěnička", venek: "Věnek", betka: "Bětka", zaludik: "Žaludík", mechulka: "Mechulka" },
  pisky: { sycak: "Syčák", sysloun: "Sysloun", cvrcek: "Cvrček", zrnko: "Zrnko", kaktusik: "Kaktusík", palmik: "Palmík", slunicko: "Sluníčko", pisecnik: "Písečník", cecilka: "Cecilka", zuzu: "Zuzu" },
  pristav: { snecek: "Šneček", cajka: "Čajka", supinka: "Šupinka", zralucek: "Žralůček", klepetak: "Klepeťák", muslicka: "Mušlička", "zuzu-medusa": "Žužu", cerinek: "Čeřínek", splouch: "Šplouch", kotvicka: "Kotvička" },
  hrom: { rachotik: "Rachotík", tygrik: "Tygřík", rarasek: "Rarášek", bubinek: "Bubínek", mracik: "Mračík", kamzik: "Kamzík", orlik: "Orlík", brumla: "Brumla", praporek: "Praporek", rorys: "Rorýs" },
  ohen: { zhavak: "Žhavák", rerisek: "Řeřišek", kresilek: "Křesílek", jerabinka: "Jeřabinka", pericko: "Peříčko", kerik: "Keřík", drimal: "Dřímal", oresak: "Ořešák", kourik: "Kouřík", serik: "Šeřík" }
};
for (const [kr, tv] of Object.entries(TVOROVE_KRAJE)) for (const [id, n] of Object.entries(tv)) MONS[id] = { n, img: `img/tvorove/${kr}/${id}.webp`, kraj: kr };
Object.assign(MEXTRA, { zelik: "leaves", lavoun: "drip", zhavak: "flame", bublak: "bubbles", zabobr: "bubbles", vichrik: "ice", mrazik: "ice", houbar: "cap", stinek: "hood" });

/* ---------- drak ---------- */
function dragonSVG(skin, wear, opt) {
  const S = SKINS[skin] || SKINS.zeleny, G = S.g, L = S.l, W = S.w, R = S.r, O = shade(G, -0.62);
  const id = "d" + (++UID);
  const sw = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  return `<svg class="dragon" viewBox="0 0 220 200" xmlns="http://www.w3.org/2000/svg"><defs>${radial(id + "b", G)}${radial(id + "w", W)}
  <linearGradient id="${id}f" x1="0" x2="1"><stop offset="0" stop-color="#fff6b0"/><stop offset=".4" stop-color="#ffb02e"/><stop offset="1" stop-color="#ff4b1f" stop-opacity="0"/></linearGradient></defs>
  <ellipse class="shadow" cx="112" cy="190" rx="72" ry="8" fill="#000" opacity=".18"/>
  <g class="tail"><path d="M70 150 C40 160 18 150 16 128 C14 112 26 102 36 106 C30 118 34 132 48 136 C58 139 66 136 74 132 Z" fill="url(#${id}b)" ${sw}/>
  <path d="M36 106 L22 88 L46 98 Z" fill="${R}" ${sw}/></g>
  <g class="wing-b"><path d="M96 100 C84 58 50 38 26 52 C40 58 42 66 38 74 C50 70 58 78 54 88 C66 84 74 92 72 102 C82 98 92 104 96 110 Z" fill="${shade(W, -0.2)}" ${sw}/></g>
  <ellipse cx="130" cy="172" rx="15" ry="12" fill="${shade(G, -0.2)}" ${sw}/>
  <g class="body">
  <path d="M72 110 l-8 -16 l16 8 z M60 124 l-12 -10 l16 2 z M86 104 l-2 -16 l12 12 z" fill="${R}" ${sw}/>
  <ellipse cx="100" cy="140" rx="46" ry="40" fill="url(#${id}b)" ${sw}/>
  <ellipse cx="116" cy="148" rx="24" ry="28" fill="${L}"/>
  <path d="M98 134 q18 6 36 0 M95 148 q20 6 42 0 M99 162 q16 5 32 0" stroke="${shade(L, -0.3)}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
  <g class="wing-f"><path d="M92 112 C80 80 54 74 42 88 C54 92 56 100 52 108 C62 104 70 112 66 122 C76 118 84 124 86 134 Z" fill="url(#${id}w)" ${sw}/>
  <path d="M90 116 L56 92 M88 126 L60 110" stroke="${shade(W, -0.35)}" stroke-width="2.5" fill="none"/></g>
  <path d="M84 164 C82 182 88 187 100 187 C110 187 110 178 101 176 C101 170 99 166 97 163 Z" fill="${G}" ${sw}/>
  <path d="M118 166 C116 182 122 187 134 187 C144 187 144 178 135 176 C135 170 133 166 131 164 Z" fill="${G}" ${sw}/>
  <path d="M134 126 c12 4 16 13 11 19 c-7 2 -11 -4 -15 -9 z" fill="${G}" ${sw}/>
  <g class="head">
  <path d="M118 58 C110 38 116 22 128 16 C126 32 132 44 140 52 Z" fill="${R}" ${sw}/>
  <path d="M146 52 C146 30 158 20 170 20 C162 32 164 44 162 56 Z" fill="${R}" ${sw}/>
  <path d="M110 82 L90 70 L104 96 Z" fill="${W}" ${sw}/>
  <circle cx="140" cy="84" r="36" fill="url(#${id}b)" ${sw}/>
  <ellipse cx="172" cy="98" rx="25" ry="17" fill="${G}" ${sw}/>
  <ellipse cx="156" cy="94" rx="11" ry="12" fill="${G}"/>
  <ellipse cx="126" cy="66" rx="14" ry="7" fill="#fff" opacity=".35" transform="rotate(-20 126 66)"/>
  <circle cx="184" cy="93" r="2.6" fill="${O}"/><circle cx="191" cy="96" r="2.6" fill="${O}"/>
  <g class="eye"><ellipse cx="150" cy="80" rx="10.5" ry="13" fill="#fff" stroke="${O}" stroke-width="3"/>
  <ellipse cx="153" cy="82" rx="7" ry="9.5" fill="${shade(G, -0.5)}"/><ellipse cx="154" cy="83" rx="4" ry="6" fill="#111"/>
  <circle cx="156.5" cy="77.5" r="3" fill="#fff"/><circle cx="151" cy="88" r="1.6" fill="#fff"/></g>
  <path d="M139 64 q11 -7 22 0" stroke="${O}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path class="mouth" d="M166 109 q11 8 24 0" stroke="${O}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M172 112 l3 6 l3 -5" fill="#fff" stroke="${O}" stroke-width="1.5"/>
  <ellipse cx="162" cy="103" rx="7" ry="4" fill="#ff7a8a" opacity=".55"/>
  ${accSVG(wear)}</g>
  <g class="fire"><path d="M192 104 C222 80 258 92 290 102 C258 114 222 126 192 110 Z" fill="url(#${id}f)"/>
  <path d="M194 105 C214 96 236 100 252 104 C236 110 214 114 194 108 Z" fill="#fff6b0" opacity=".9"/></g>
  </svg>`;
}
// malovaný drak: barva podle skinu, velikost podle stádia aktivního profilu, doplňky podle toho, co nosí
const DRAK_BARVA = { zeleny: "zeleny", modry: "modry", cerveny: "cerveny", ohnivy: "cerveny", zlaty: "cerveny", nocni: "modry" };
// kde má drak na obrázku hlavu: [x, y, šířka] v procentech obrázku pro korunu (temeno), brýle (oči) a šálu (krk)
const DRAK_HLAVA = {
  "zeleny-1": { koruna: [78, 9, 30], bryle: [83, 24, 35], sala: [74, 45, 30] }, "zeleny-2": { koruna: [80, 8, 14], bryle: [84, 18, 12], sala: [75, 40, 14] },
  "zeleny-3": { koruna: [88, 7, 13], bryle: [90, 17, 11], sala: [82, 40, 13] }, "zeleny-4": { koruna: [84, 38, 10], bryle: [85, 48, 9], sala: [76, 52, 10] },
  "zeleny-5": { koruna: [88, 44, 10], bryle: [89, 55, 9], sala: [80, 55, 10] }, "zeleny-6": { koruna: [89, 42, 9], bryle: [90, 53, 8], sala: [80, 55, 10] },
  "modry-1": { koruna: [78, 9, 30], bryle: [83, 24, 35], sala: [74, 45, 30] }, "modry-2": { koruna: [72, 10, 30], bryle: [75, 27, 33], sala: [68, 47, 30] },
  "modry-3": { koruna: [75, 10, 16], bryle: [80, 20, 14], sala: [68, 40, 15] }, "modry-4": { koruna: [78, 45, 10], bryle: [80, 55, 9], sala: [70, 52, 10] },
  "modry-5": { koruna: [82, 50, 9], bryle: [83, 60, 8], sala: [74, 58, 9] }, "modry-6": { koruna: [83, 50, 9], bryle: [84, 60, 8], sala: [75, 58, 9] },
  "cerveny-1": { koruna: [78, 12, 32], bryle: [86, 30, 35], sala: [75, 55, 28] }, "cerveny-2": { koruna: [85, 8, 14], bryle: [88, 17, 12], sala: [78, 38, 14] },
  "cerveny-3": { koruna: [86, 25, 10], bryle: [87, 38, 9], sala: [78, 45, 10] }, "cerveny-4": { koruna: [81, 37, 11], bryle: [83, 47, 9], sala: [73, 52, 10] },
  "cerveny-5": { koruna: [86, 44, 10], bryle: [87, 55, 9], sala: [78, 55, 10] }, "cerveny-6": { koruna: [71, 30, 10], bryle: [72, 40, 9], sala: [65, 47, 10] }
};
function drawDragon(el, skin, wear, st) {
  if (!el) return;
  const p = typeof profil === "function" ? profil() : null;
  if (st == null) st = p ? Math.max(1, stadiumDraka(p)) : 1;
  if (wear == null) wear = p ? p.nosi || [] : [];
  if (typeof wear === "string") wear = [wear];
  const b = DRAK_BARVA[skin] || "zeleny", H = DRAK_HLAVA[`${b}-${st}`] || {};
  // pořadí vrstev: šála, brýle, koruna
  const dopl = ["sala", "bryle", "koruna"].filter(w => wear.includes(w) && H[w]).map(w => {
    const [x, y, s] = H[w];
    return `<img class="drak-dopl d-${w}" src="img/odmeny/${w}.webp" alt="" style="left:${x}%;top:${y}%;width:${s}%">`;
  }).join("");
  el.innerHTML = `<div class="drak-obr st${st}"><img src="img/draci/${b}-${st}.webp" alt="drak">${dopl}<i class="drak-ohen"></i></div>`;
}

/* ---------- sova Ozvěnka ---------- */
function owlSVG() {
  const O = "#4a2e1a";
  const sw = `stroke="${O}" stroke-width="4" stroke-linejoin="round"`;
  return `<svg class="owl" viewBox="0 0 170 190" xmlns="http://www.w3.org/2000/svg">
  <path d="M6 172 C50 160 120 160 164 170 L164 182 C120 174 50 174 6 184 Z" fill="#7a4a24" ${sw}/>
  <path d="M120 166 c10 -10 22 -10 30 -4" stroke="#3f7a3a" stroke-width="5" fill="none"/><ellipse cx="150" cy="160" rx="10" ry="6" fill="#5fae4e"/>
  <g class="owl-body">
  <g class="owl-wing"><path d="M34 92 C14 112 16 148 40 162 C44 140 46 118 52 100 Z" fill="#7a4a2c" ${sw}/></g>
  <g class="owl-wing r"><path d="M136 92 C156 112 154 148 130 162 C126 140 124 118 118 100 Z" fill="#7a4a2c" ${sw}/></g>
  <ellipse cx="85" cy="118" rx="52" ry="52" fill="#9c6640" ${sw}/>
  <ellipse cx="85" cy="128" rx="34" ry="38" fill="#f3dcb0"/>
  <path d="M70 112 l5 6 l5 -6 M90 112 l5 6 l5 -6 M62 130 l5 6 l5 -6 M80 130 l5 6 l5 -6 M98 130 l5 6 l5 -6 M70 148 l5 6 l5 -6 M90 148 l5 6 l5 -6" stroke="#c9a26a" stroke-width="3" fill="none"/>
  <path d="M66 166 l-4 10 M74 167 l0 10 M96 167 l0 10 M104 166 l4 10" stroke="#e9a23b" stroke-width="5" stroke-linecap="round"/>
  <path d="M40 40 L30 10 L60 30 Z M130 40 L140 10 L110 30 Z" fill="#7a4a2c" ${sw}/>
  <ellipse cx="85" cy="56" rx="54" ry="44" fill="#9c6640" ${sw}/>
  <ellipse cx="62" cy="56" rx="24" ry="24" fill="#f3dcb0"/><ellipse cx="108" cy="56" rx="24" ry="24" fill="#f3dcb0"/>
  <g class="owl-eyes"><circle cx="62" cy="56" r="15" fill="#ffd23f" stroke="${O}" stroke-width="3"/><circle cx="108" cy="56" r="15" fill="#ffd23f" stroke="${O}" stroke-width="3"/>
  <circle cx="64" cy="58" r="8" fill="#1d1208"/><circle cx="110" cy="58" r="8" fill="#1d1208"/>
  <circle cx="67" cy="54" r="3" fill="#fff"/><circle cx="113" cy="54" r="3" fill="#fff"/></g>
  <circle cx="62" cy="56" r="19" fill="none" stroke="#c9a03a" stroke-width="3"/><circle cx="108" cy="56" r="19" fill="none" stroke="#c9a03a" stroke-width="3"/><path d="M81 56 h8" stroke="#c9a03a" stroke-width="3"/>
  <path class="owl-beak" d="M78 72 L85 88 L92 72 Z" fill="#e9a23b" ${sw}/>
  <ellipse cx="50" cy="34" rx="12" ry="5" fill="#fff" opacity=".25" transform="rotate(-20 50 34)"/>
  </g></svg>`;
}
// sova Ozvěnka jako malovaný obrázek; póza: mluvi | chvali | ukazuje | premysli | spi
const SOVA_POZY = ["mluvi", "chvali", "ukazuje", "premysli", "spi"];
function drawOwl(el, poza = "mluvi") {
  if (!el) return;
  if (!SOVA_POZY.includes(poza)) poza = "mluvi";
  el.innerHTML = `<img class="sova-obr sova-${poza}" src="img/sova/${poza}.webp" alt="Sova Ozvěnka">`;
}

/* ---------- ostrovy ---------- */
function islandFeature(kind) {
  const o = `stroke="#3a2a1a" stroke-width="3" stroke-linejoin="round"`;
  switch (kind) {
    case "valley": return `<path d="M30 52 C50 30 70 30 90 52 Z" fill="#7fc95a" ${o}/><g>${[[50, 54, "#ff6b8a"], [70, 58, "#ffd23f"], [100, 54, "#8fb8ff"], [118, 58, "#ff6b8a"], [86, 62, "#fff"]].map(f => `<circle cx="${f[0]}" cy="${f[1]}" r="5" fill="${f[2]}" stroke="#3a2a1a" stroke-width="2"/>`).join("")}</g>`;
    case "swamp": return `<ellipse cx="80" cy="56" rx="38" ry="12" fill="#4f9e8a" ${o}/><ellipse cx="70" cy="54" rx="7" ry="3" fill="#7fd05a"/><ellipse cx="94" cy="58" rx="6" ry="3" fill="#7fd05a"/><path d="M40 54 q3 -24 6 0 M48 56 q4 -28 8 0 M118 54 q3 -22 6 0" stroke="#3f7a3a" stroke-width="4" fill="none"/><circle class="bub" cx="84" cy="44" r="4" fill="none" stroke="#e4fff0" stroke-width="2"/>`;
    case "forge": return `<rect x="58" y="30" width="44" height="28" fill="#d9a066" ${o}/><path d="M52 32 L80 12 L108 32 Z" fill="#a8452e" ${o}/><rect x="92" y="10" width="8" height="16" fill="#6b5236" ${o}/><rect x="72" y="40" width="12" height="18" fill="#5a3a1a"/><circle class="smoke" cx="96" cy="2" r="6" fill="#cfcfcf" opacity=".8"/>`;
    case "lava": return `<path d="M44 58 L74 12 L86 12 L116 58 Z" fill="#7a4a3a" ${o}/><path d="M74 12 L86 12 L90 24 L70 24 Z" fill="#ff6a2a"/><path d="M78 24 C74 38 84 44 78 58" stroke="#ff8a3d" stroke-width="5" fill="none"/><circle class="smoke" cx="80" cy="0" r="7" fill="#b8b0a8" opacity=".7"/>`;
    case "wind": return `<path d="M72 58 L76 22 L84 22 L88 58 Z" fill="#f3dcb0" ${o}/><g class="spin" style="transform-origin:80px 22px"><path d="M80 22 L80 -4 L88 -2 Z M80 22 L106 22 L104 30 Z M80 22 L80 48 L72 46 Z M80 22 L54 22 L56 14 Z" fill="#fffaf0" ${o}/></g><circle cx="80" cy="22" r="4" fill="#7a4a24"/>`;
    case "cave": return `<path d="M40 58 C40 20 120 20 120 58 Z" fill="#7d8496" ${o}/><path d="M64 58 C64 38 96 38 96 58 Z" fill="#1d1f2b"/><path d="M56 30 l4 -8 l4 8 M100 32 l4 -8 l4 8" stroke="#cfd6e2" stroke-width="3" fill="none"/>`;
    case "forest": return `${[[54, 52, 1], [80, 44, 1.3], [106, 52, 1]].map(t => `<g transform="translate(${t[0]} ${t[1]}) scale(${t[2]})"><rect x="-3" y="-2" width="6" height="12" fill="#6b4423"/><circle cx="0" cy="-12" r="14" fill="#2f7a46" stroke="#1d4a2a" stroke-width="2"/></g>`).join("")}`;
    case "desert": return `<path d="M30 58 C50 40 70 40 90 58 Z M70 58 C90 44 110 44 130 58 Z" fill="#f6dc96" ${o}/><path d="M104 54 v-28 M104 40 h-8 v-8 M104 34 h8 v-8" stroke="#4f9e4a" stroke-width="7" stroke-linecap="round" fill="none"/>`;
    case "harbor": return `<path d="M50 48 L110 48 L100 58 L60 58 Z" fill="#a0522d" ${o}/><path d="M80 48 L80 12 L104 44 Z" fill="#fffaf0" ${o}/><path class="wave" d="M30 60 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0" stroke="#fff" stroke-width="3" fill="none"/>`;
    case "thunder": return `<path d="M40 58 L80 14 L120 58 Z" fill="#7d74a8" ${o}/><ellipse cx="96" cy="14" rx="26" ry="11" fill="#5b5480" ${o}/><path class="bolt" d="M94 22 L86 38 L96 36 L88 52" stroke="#ffd23f" stroke-width="4" fill="none"/>`;
    case "fire": return `<path d="M50 58 L76 4 L84 4 L110 58 Z" fill="#5b1a10" ${o}/><path class="flame" d="M80 -14 C92 0 90 10 80 14 C70 10 68 0 80 -14 Z" fill="#ffb02e" ${o}/>`;
  }
  return "";
}
function islandSVG(r) {
  return `<svg class="island" viewBox="-6 -20 172 150" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="80" cy="126" rx="60" ry="6" fill="#0b3a5a" opacity=".25"/>
  <path d="M8 60 C8 100 56 122 80 126 C104 122 152 100 152 60 Z" fill="${r.side}" stroke="#3a2a1a" stroke-width="4" stroke-linejoin="round"/>
  <path d="M30 78 l8 20 M60 90 l4 18 M104 88 l-4 18 M130 76 l-8 18" stroke="#00000030" stroke-width="5"/>
  <ellipse cx="80" cy="60" rx="74" ry="30" fill="${r.top}" stroke="#3a2a1a" stroke-width="4"/>
  ${islandFeature(r.kind)}</svg>`;
}

/* Animovaná ukázka cviku „jazyk nahoru na hrbolek za horními zuby“ (poloha pro L, T, D, N).
   Dva pohledy: zepředu (jako v zrcadle) a boční řez pusou. Smyčka 6 s: dole → nahoru → drží → dolů. */
function jazykNahoruSVG() {
  // tvary jazyka v bočním řezu mají stejnou stavbu příkazů, aby šly plynule prolnout
  const dole = "M178,152 C178,124 152,114 122,117 C97,120 74,125 63,129 C57,131 57,139 63,141 C92,147 142,153 178,152 Z";
  const nahore = "M178,152 C178,112 152,97 122,99 C99,101 78,93 68,90 C62,91 61,99 67,103 C93,124 142,151 178,152 Z";
  const klic = "0;0.17;0.4;0.83;1", hodnoty = `${dole};${dole};${nahore};${nahore};${dole}`;
  return `<div class="jazyk-ukazka" role="img" aria-label="Jazyk se zvedne a špičkou se dotkne hrbolku za horními zuby">
  <svg class="pohled-zepredu" viewBox="0 0 200 170">
    <defs><clipPath id="jz-pusa"><ellipse cx="100" cy="90" rx="62" ry="44"/></clipPath></defs>
    <ellipse cx="100" cy="85" rx="86" ry="64" fill="#f2c4a8"/>
    <ellipse cx="100" cy="88" rx="74" ry="54" fill="#d9707a" stroke="#7a3a2a" stroke-width="3"/>
    <ellipse cx="100" cy="90" rx="62" ry="44" fill="#5a1c26"/>
    <path d="M44,74 Q100,30 156,74 L156,82 Q100,50 44,82 Z" fill="#e88a96" clip-path="url(#jz-pusa)"/>
    <g clip-path="url(#jz-pusa)">
      <g class="jz-dole"><ellipse cx="100" cy="108" rx="46" ry="16" fill="#f0848e"/><path d="M100,97 L100,114" stroke="#c9586a" stroke-width="2" stroke-linecap="round"/></g>
      <g class="jz-nahore">
        <path d="M58,134 C56,100 70,74 100,71 C130,74 144,100 142,134 Z" fill="#c9505e"/>
        <path d="M100,76 L100,124" stroke="#a83848" stroke-width="3" stroke-linecap="round"/>
        <path d="M86,84 C82,100 82,112 84,124 M114,84 C118,100 118,112 116,124" stroke="#8f4aa0" stroke-opacity=".55" stroke-width="2" fill="none"/>
      </g>
    </g>
    <g fill="#fffdf6" stroke="#c9bfae" stroke-width="1.5">
      <rect x="58" y="52" width="14" height="18" rx="5"/><rect x="72" y="48" width="14" height="22" rx="5"/><rect x="86" y="46" width="14" height="24" rx="5"/>
      <rect x="100" y="46" width="14" height="24" rx="5"/><rect x="114" y="48" width="14" height="22" rx="5"/><rect x="128" y="52" width="14" height="18" rx="5"/>
      <rect x="64" y="112" width="13" height="15" rx="5"/><rect x="77" y="114" width="13" height="16" rx="5"/><rect x="90" y="115" width="10" height="16" rx="4"/>
      <rect x="100" y="115" width="10" height="16" rx="4"/><rect x="110" y="114" width="13" height="16" rx="5"/><rect x="123" y="112" width="13" height="15" rx="5"/>
    </g>
    <circle class="jz-bod" cx="100" cy="72" r="7" fill="#ffd34d" stroke="#fff" stroke-width="2"/>
  </svg>
  <svg class="pohled-zboku" viewBox="0 0 220 200">
    <path d="M70,8 C46,10 34,28 33,48 L22,66 L34,71 C31,77 32,83 37,87 C31,93 30,101 37,106 C32,112 33,120 40,124 C36,134 38,146 46,154 C60,170 96,176 132,170 L200,170 L200,8 Z" fill="#f2c4a8" stroke="#7a3a2a" stroke-width="2.5"/>
    <path d="M44,86 C58,76 66,84 70,84 Q112,58 178,80 L198,96 L198,156 C150,158 100,152 64,146 C56,144 46,138 44,128 Z" fill="#7a2a34"/>
    <path d="M70,84 Q112,58 178,80" fill="none" stroke="#e88a96" stroke-width="7" stroke-linecap="round"/>
    <path d="M56,86 C55,94 53,104 51,112 C56,113 60,112 62,110 C63,102 64,94 66,86 Z" fill="#fffdf6" stroke="#c9bfae" stroke-width="1.5"/>
    <path d="M52,140 C52,132 51,124 50,118 C55,117 59,118 61,120 C61,128 61,134 62,141 Z" fill="#fffdf6" stroke="#c9bfae" stroke-width="1.5"/>
    <path d="M66,86 Q70,82 76,85" fill="none" stroke="#f7a8b4" stroke-width="5" stroke-linecap="round"/>
    <path d="${dole}" fill="#f0848e" stroke="#b94450" stroke-width="2">
      <animate attributeName="d" dur="6s" repeatCount="indefinite" keyTimes="${klic}" values="${hodnoty}" calcMode="spline" keySplines=".4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1"/>
    </path>
    <circle class="jz-hrbolek" cx="70" cy="86" r="6" fill="#ffd34d" stroke="#fff" stroke-width="2"/>
    <path d="M86,40 L73,78" stroke="#3a2410" stroke-width="2" marker-end="url(#sipka-hrb)"/>
    <defs><marker id="sipka-hrb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#3a2410"/></marker></defs>
    <text x="88" y="36" font-family="Nunito,sans-serif" font-weight="900" font-size="15" fill="#3a2410">hrbolek</text>
  </svg></div>`;
}
