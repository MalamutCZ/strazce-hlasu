// Obsah hry: kraje, hlásky a jejich úrovně.
// Slova a cvičení vycházejí z návrhu karet hlásek – do ostrého provozu je musí schválit logoped.
// Obrázky slov: slovo → soubor v img/slova/. Slovo, které tu není, se zobrazí s emoji.
const SLOVA_OBR = {
  "jablko": "jablko",
  "auto": "auto",
  "kočka": "kocka",
  "míč": "mic",
  "pes": "pes",
  "strom": "strom",
  "kniha": "kniha",
  "ryba": "ryba",
  "hvězda": "hvezda",
  "oko": "oko",
  "okno": "okno",
  "opice": "opice",
  "ovce": "ovce",
  "ucho": "ucho",
  "ananas": "ananas",
  "iglú": "iglu",
  "dům": "dum",
  "kůň": "kun",
  "houba": "houba",
  "moucha": "moucha",
  "autobus": "autobus",
  "dým": "dym",
  "lev": "lev",
  "lampa": "lampa",
  "list": "list",
  "lano": "lano",
  "loď": "lod",
  "lupa": "lupa",
  "lama": "lama",
  "kolo": "kolo",
  "pila": "pila",
  "balón": "balon",
  "tulipán": "tulipan",
  "motýl": "motyl",
  "anděl": "andel",
  "sůl": "sul",
  "banán": "banan",
  "bota": "bota",
  "buben": "buben",
  "bublina": "bublina",
  "babička": "babicka",
  "kabát": "kabat",
  "obálka": "obalka",
  "robot": "robot",
  "kobylka": "kobylka",
  "žabka": "zabka",
  "voda": "voda",
  "vlak": "vlak",
  "vana": "vana",
  "váza": "vaza",
  "vlk": "vlk",
  "vajíčko": "vajicko",
  "sova": "sova",
  "ovoce": "ovoce",
  "kravata": "kravata",
  "lavička": "lavicka",
  "lopata": "lopata",
  "mýdlo": "mydlo",
  "lampion": "lampion",
  "bonbon": "bonbon",
  "bábovka": "babovka",
  "vlajka": "vlajka",
  "víla": "vila"
};

const REGIONS = [
  { id: "ozveny", name: "Údolí ozvěn", kind: "valley", top: "#9fdc7c", side: "#6a9e4f", x: 34, y: 80 },
  { id: "bazina", name: "Bublinková bažina", kind: "swamp", top: "#6fae7a", side: "#4b3a1f", x: 58, y: 80 },
  { id: "kovarna", name: "Kovářská osada", kind: "forge", top: "#c9b48a", side: "#6b5236", x: 84, y: 80 },
  { id: "lava", name: "Lávové hory", kind: "lava", top: "#ff8a3d", side: "#5b1a10", x: 86, y: 50 },
  { id: "vitr", name: "Větrné údolí", kind: "wind", top: "#b6e3a1", side: "#5f8f4a", x: 62, y: 50 },
  { id: "jeskyne", name: "Ozvěnové jeskyně", kind: "cave", top: "#9aa3b5", side: "#4a5068", x: 38, y: 50 },
  { id: "mekky", name: "Měkký les", kind: "forest", top: "#4f9e5a", side: "#3d2a14", x: 14, y: 50 },
  { id: "pisky", name: "Syčící písky", kind: "desert", top: "#f1d28a", side: "#b08a4a", x: 14, y: 22 },
  { id: "pristav", name: "Šumící přístav", kind: "harbor", top: "#8fd0e8", side: "#3f6f8a", x: 38, y: 22 },
  { id: "hrom", name: "Hromová hora", kind: "thunder", top: "#a7a0c8", side: "#4a4370", x: 62, y: 22 },
  { id: "ohen", name: "Ohnivý vrchol", kind: "fire", top: "#ff6a3d", side: "#4a0f0a", x: 86, y: 18 }
];
// Kraje, které už mají ilustrované pozadí výpravy (img/kraje/<id>.webp); ostatní používají kreslenou arénu
const KRAJ_POZADI = ["ozveny", "bazina", "kovarna", "lava", "vitr", "jeskyne", "mekky", "pisky", "pristav", "hrom", "ohen"];

// Hlavní postavy, ze kterých si hráč vybírá (obrázky img/postavy/<id>-portret.webp a <id>-cela.webp)
const POSTAVY = [
  { id: "d1", n: "Průzkumnice" }, { id: "k1", n: "Malý rytíř" }, { id: "z1", n: "Liška stopařka" },
  { id: "d2", n: "Strážkyně" }, { id: "k2", n: "Mořeplavec" }, { id: "z2", n: "Medvídek strážce" },
  { id: "d3", n: "Lesní kouzelnice" }, { id: "k3", n: "Vynálezce" }, { id: "z3", n: "Vydra námořnice" }
];
// Místa na mapě mimo kraje (poloha v % mapy 16:11, viz dokument „Mapa říše Ozvěna – zadání pro design“)
const MAPA_MISTA = { vesnice: { x: 11, y: 80, name: "Ozvěnov" }, vez: { x: 72, y: 8, name: "Mlčounova věž" } };

// Rozpoznání hlásky ve slově (kvůli zapečetěným hláskám). H nesmí chytit CH.
const SOUND_RX = {
  H: /(^|[^c])h/i, CH: /ch/i, F: /f/i, R: /r/i, "Ř": /ř/i, L: /l/i, J: /j/i, V: /v/i, B: /b/i, P: /p/i, M: /m/i,
  K: /k/i, G: /g/i, T: /t/i, D: /d/i, N: /n/i, S: /s/i, Z: /z/i, C: /c(?!h)/i, "Š": /š/i, "Ž": /ž/i, "Č": /č/i
};

// Návodné věty pro hlásky, jejichž úrovně se sestavují ze slovníku (návrh – čeká na logopeda)
const TIPY_NAVRH = {
  P: "Rty pevně k sobě a pak je pusť – pá! Bez hlasu, jako když praskne bublinka.",
  M: "Rty k sobě a bzuč nosem – mmm, jako když je něco dobré.",
  T: "Špička jazyka ťukne za horní zuby – t, t, jako hodiny.",
  D: "Špička jazyka ťukne za horní zuby a hrdlo bzučí – d, d.",
  N: "Špička jazyka za horní zuby a bzuč nosem – nnn.",
  J: "Úsměv, jazyk se opře o patro a hlas zní – jjj, jako začátek slova jé.",
  F: "Horní zuby lehce na spodní ret a foukej bez hlasu jako vítr – fff.",
  G: "Jako K, ale s hlasem: špička jazyka dole, zadní část nahoru a hrdlo bzučí – g.",
  H: "Dýchni teplý vzduch, jako když zamlžíš zrcátko – hhh.",
  CH: "Zadní část jazyka nahoru a foukej drsný vzduch jako zimní vítr – chchch.",
  MEK: "Špička jazyka dole za zuby, hřbet jazyka přitiskni nahoru na patro – ťi, ďi, ňi.",
  S: "Zuby skoro u sebe, úsměv, špička jazyka dole za zuby a syč jako had – sss.",
  Z: "Jako S, ale s hlasem – bzučí to jako včelka: zzz.",
  C: "Špička jazyka ťukne a hned syčí – c, c, jako když cvrnkáš.",
  "Š": "Pusinka dopředu jako trubka, jazyk nahoru a šumí to jako vlny – ššš.",
  "Ž": "Jako Š, ale s hlasem – bzučí to jako brouček: žžž.",
  "Č": "Pusinka dopředu, jazyk ťukne nahoru a hned šumí – č, č, jako vláček.",
  R: "Špička jazyka nahoru za zuby a nech ji drnčet jako motorku – drrr.",
  "Ř": "Jazyk drnčí jako u R, ale pusinka je jako u Ž – tři, dřevo."
};
const MEK_SAMOTNE = [
  ["Ť", 3, "Ť – špička jazyka dole za zuby, hřbet jazyka ťukne nahoru na patro: ť, ť."],
  ["Ď", 3, "Ď – stejně jako Ť, ale s hlasem: ď, ď."],
  ["Ň", 3, "Ň – hřbet jazyka přitiskni na patro a bzuč nosem: ňňň."]
];
// Sestaví úrovně hlásky ze slovníku: slabiky → krátká slova → slova podle pozice → shluky.
function navrh(s) {
  const b = (typeof SLOVNIK !== "undefined" && SLOVNIK[s.id]) || null;
  if (!b) return s;
  const L = [], kus = (a, n) => (a || []).slice(0, n);
  // úroveň 1: nejdřív hláska samotná (návod + 3× zkusit), pak otevřené slabiky
  const samotne = s.id === "MEK" ? MEK_SAMOTNE : [[s.label, 3, s.label + " – " + (TIPY_NAVRH[s.id] || "").replace(/^./, c => c.toLowerCase())]];
  if (b.otevrene) L.push({ name: s.id === "MEK" ? "Měkké hlásky" : "Hláska " + s.label, game: "krystal", items: samotne.concat(b.otevrene.map(x => [x, b.otevrene.length > 5 ? 1 : 2])) });
  const sl = kus(b.slabiky3, 5).concat(kus(b.zavrene, 5)).concat(kus(b.slabiky3, 15).slice(5));
  if (sl.length) L.push({ name: "Slabiky", game: "souboj", items: sl.slice(0, 12).map(x => [x, 1]) });
  [["kratka", "Krátká slova"], ["zacatek", "Slova na začátku"], ["uprostred", "Slova uprostřed"], ["konec", "Slova na konci"],
   ["slabikotvorne", "R místo samohlásky"], ["shluky", "Shluky"]].forEach(([k, n]) => {
    if ((b[k] || []).length >= 3) L.push({ name: n, game: "slova", pool: [k], words: [] });
  });
  return Object.assign({ tip: TIPY_NAVRH[s.id] || "", levels: L, navrh: true }, s);
}

const SOUNDS = [
  {
    id: "VOK", label: "A E I O U", name: "Samohlásky", region: "ozveny", monster: "zelik",
    tip: "A – pusa dokořán jako zívající lev. I – velký úsměv. O – kolečko. U – pusinka.",
    levels: [
      // Každá samohláska zvlášť: sova řekne návod k tomuto písmenku, dítě ho zkusí 3× samotné, pak další písmenko.
      { name: "Samohlásky", game: "krystal", items: [
        ["A", 3, "A – otevři pusu dokořán jako zívající lev: ááá."],
        ["E", 3, "E – pusa trochu otevřená a malý úsměv: ééé."],
        ["I", 3, "I – velký úsměv, zuby skoro u sebe: ííí."],
        ["O", 3, "O – rty udělají kolečko: óóó."],
        ["U", 3, "U – rty našpul do pusinky jako na pusu: úúú."]
      ], tip: "Ukaž pusou tvar: A dokořán, E malý úsměv, I velký úsměv, O kolečko, U pusinka." },
      // 15 dvojic samohlásek (každá samohláska 6×, žádná dvojice se neopakuje)
      { name: "Dvojice", game: "souboj", items: [["A-E", 1], ["O-U", 1], ["I-A", 1], ["E-O", 1], ["U-I", 1], ["A-O", 1], ["E-I", 1], ["O-A", 1], ["U-E", 1], ["I-O", 1], ["A-U", 1], ["E-U", 1], ["O-I", 1], ["U-A", 1], ["I-E", 1]], tip: "Dvě hlásky za sebou a mezi nimi pusa změní tvar: A dokořán – E úsměv." },
      { name: "Řady", game: "souboj", items: [["A-E-I-O-U", 2], ["AU", 2], ["OU", 2], ["Á-A", 2], ["Ú-U", 2]], tip: "Dlouhou hlásku tahej jako vláček: ÚÚÚ. Krátká je jen ťuk." },
      { name: "Slova", game: "slova", pool: ["zacatek"], words: [["oko", "👁️"], ["okno", "🪟"], ["opice", "🐒"], ["ovce", "🐑"], ["ucho", "👂"], ["ananas", "🍍"], ["iglú", "🛖"]] },
      // jen slova s opravdu dlouhou samohláskou (á, é, í/ý, ó, ú/ů)
      { name: "Dlouhé hlásky", game: "slova", words: [["dům", "🏠"], ["kůň", "🐴"], ["dým", "💨"], ["banán", "🍌"], ["kabát", "🧥"], ["motýl", "🦋"], ["sůl", "🧂"], ["váza", "🏺"]], tip: "Dlouhou hlásku tahej jako vláček: důůům." },
      // dvojhlásky AU a OU zvlášť
      { name: "Dvojhlásky", game: "slova", pool: ["dvojhlasky"], words: [["houba", "🍄"], ["moucha", "🪰"], ["autobus", "🚌"], ["auto", "🚗"]], tip: "AU a OU: pusa jede z jednoho tvaru do druhého, plynule bez zastavení." },
      { name: "Věty", game: "vety", sentences: [["Opice má ananas.", ["opice", "ananas"], "🐒🍍"], ["Ovce má ucho.", ["ovce", "ucho"], "🐑👂"], ["Au, to bolí!", ["au", "bolí"], "🤕"]] }
    ]
  },
  {
    id: "L", label: "L", name: "Hláska L", region: "lava", monster: "lavoun",
    tip: "Brada stojí! Otevři pusu, zvedni jazyk na hrbolek a teprve pak LÁ.",
    levels: [
      { name: "Hláska L", game: "krystal", items: [["L", 3, "L – brada stojí, jazyk zvedni na hrbolek za horními zuby a zpívej: lll."], ["LÁ", 3], ["LÉ", 3]], tip: "Brada stojí. Otevři pusu, nic neříkej, zvedni jazyk na hrbolek – a teď LÁ!" },
      { name: "Slabiky", game: "souboj", items: [["LÁ", 2], ["LÍ", 2], ["LO", 2], ["LU", 2], ["LA-LA", 2], ["AL", 2]], tip: "Jazyk nahoru na hrbolek. Když ho nezvedneš, zkus to znovu." },
      { name: "Slova na začátku", game: "slova", pool: ["zacatek"], words: [["lev", "🦁"], ["lampa", "🪔"], ["list", "🍃"], ["lano", "🪢"], ["loď", "⛵"], ["lupa", "🔍"], ["lama", "🦙"]], sus: { lampa: ["jampa", "ampa"], lev: ["jev"], lama: ["jama", "ama"], lano: ["jano"], list: ["jist"] } },
      { name: "Slova uprostřed a na konci", game: "slova", pool: ["uprostred", "konec"], words: [["kolo", "🚲"], ["pila", "🪚"], ["jablko", "🍎"], ["balón", "🎈"], ["tulipán", "🌷"], ["motýl", "🦋"], ["anděl", "👼"], ["sůl", "🧂"]], sus: { kolo: ["kojo", "koo"], pila: ["pija", "pia"] } },
      { name: "Věty", game: "vety", sentences: [["Lev má lampu.", ["lev", "lampu"], "🦁🪔"], ["Lama má balón.", ["lama", "balón"], "🦙🎈"], ["Motýl letí.", ["motýl", "letí"], "🦋"]] },
      // Navíc ze slovníku (návrh – čeká na logopeda): přidáno na konec, aby se neposunul dosažený postup
      { name: "Krátká slova", game: "slova", pool: ["kratka"], words: [] },
      { name: "Shluky", game: "slova", pool: ["shluky"], words: [] }
    ]
  },
  {
    id: "B", label: "B", name: "Hláska B", region: "bazina", monster: "bublak",
    tip: "Rty pevně zavři a s hlasem otevři. Ruku na krk – bzučí to?",
    levels: [
      { name: "Hláska B", game: "krystal", items: [["B", 3, "B – rty pevně zavři a s hlasem je otevři. Ruka na krku – musí to bzučet."], ["BUM", 3], ["BO", 3], ["BA", 3]], tip: "Rty pevně zavři a s hlasem otevři. Ruka na krku – musí to bzučet." },
      { name: "Slabiky", game: "souboj", items: [["BIM", 2], ["BE", 2], ["BU", 2], ["ABA", 2], ["OBO", 2], ["OU", 2]], tip: "U BIM na konci zavři pusu na M." },
      { name: "Slova na začátku", game: "slova", pool: ["zacatek"], words: [["banán", "🍌"], ["bota", "👢"], ["buben", "🥁"], ["balón", "🎈"], ["bublina", "🫧"], ["babička", "👵"]], sus: { banán: ["panán", "manán"], bota: ["pota", "mota"], buben: ["puben"] } },
      { name: "Slova uprostřed", game: "slova", pool: ["uprostred"], words: [["kabát", "🧥"], ["obálka", "✉️"], ["robot", "🤖"], ["kobylka", "🦗"], ["žabka", "🐸"]], sus: { kabát: ["kapát"], robot: ["ropot"] } },
      { name: "Věty", game: "vety", sentences: [["Bobík má balón.", ["balón"], "🐶🎈"], ["Babička má banán.", ["babička", "banán"], "👵🍌"], ["Bum, bác, buben!", ["buben"], "🥁"]] },
      // Navíc ze slovníku (návrh – čeká na logopeda): přidáno na konec, aby se neposunul dosažený postup
      { name: "Krátká slova", game: "slova", pool: ["kratka"], words: [] },
      { name: "Shluky", game: "slova", pool: ["shluky"], words: [] }
    ]
  },
  {
    id: "V", label: "V", name: "Hláska V", region: "vitr", monster: "vichrik",
    tip: "Horní zuby lehce na spodní ret a bzuč jako vítr. Nejdřív šeptem!",
    levels: [
      { name: "Hláska V šeptem", game: "krystal", items: [["ve", 3], ["vy", 3], ["va", 3]], tip: "Šeptem! Horní zuby lehce na spodní ret: ve, vy, va." },
      { name: "Slabiky nahlas", game: "souboj", items: [["VA", 2], ["VO", 2], ["VU", 2], ["AVA", 2], ["OVO", 2], ["VA-VA", 2]], tip: "Teď nahlas. Zuby na ret a bzučí to: vvv." },
      { name: "Slova na začátku", game: "slova", pool: ["zacatek"], words: [["voda", "💧"], ["vlak", "🚂"], ["vana", "🛁"], ["váza", "🏺"], ["vlk", "🐺"], ["vajíčko", "🥚"]], sus: { voda: ["boda", "oda"], vana: ["bana", "ana"], vlk: ["blk"], váza: ["báza", "áza"] } },
      { name: "Slova uprostřed", game: "slova", pool: ["uprostred"], words: [["sova", "🦉"], ["ovoce", "🍇"], ["kravata", "👔"], ["lavička", "🪑"]], sus: { sova: ["soba", "soa"] } },
      { name: "Věty", game: "vety", sentences: [["Vlk vidí vodu.", ["vlk", "vodu"], "🐺💧"], ["Sova volá.", ["sova", "volá"], "🦉"], ["Vláček veze vodu.", ["vláček", "vodu"], "🚂💧"]] },
      // Navíc ze slovníku (návrh – čeká na logopeda): přidáno na konec, aby se neposunul dosažený postup
      { name: "Krátká slova", game: "slova", pool: ["kratka"], words: [] },
      { name: "Shluky", game: "slova", pool: ["shluky"], words: [] }
    ]
  },
  // Další hlásky: úrovně sestavené ze slovníku (js/slovnik.js) – návrh, čeká na schválení logopedem.
  navrh({ id: "P", label: "P", name: "Hláska P", region: "bazina" }), navrh({ id: "M", label: "M", name: "Hláska M", region: "bazina" }),
  navrh({ id: "T", label: "T", name: "Hláska T", region: "kovarna" }), navrh({ id: "D", label: "D", name: "Hláska D", region: "kovarna" }), navrh({ id: "N", label: "N", name: "Hláska N", region: "kovarna" }),
  navrh({ id: "J", label: "J", name: "Hláska J", region: "lava" }), navrh({ id: "F", label: "F", name: "Hláska F", region: "vitr" }),
  {
    // Návrh podle karty hlásky K – čeká na schválení logopedem (schůzka 8. 1. 2027).
    id: "K", label: "K", name: "Hláska K", region: "jeskyne", monster: "kapka",
    tip: "Špičku jazyka schovej dolů za zuby, zadní část jazyka zvedni – kape to jako voda v jeskyni: kap, kap.",
    levels: [
      { name: "Hláska K", game: "krystal", items: [["K", 3, "K – špičku jazyka schovej dolů za zuby, zadní část jazyka zvedni: k, k, jako kapka."], ["KAP", 3], ["KVA", 3], ["KE", 3], ["KA", 3]], tip: "Špička jazyka dole za zuby! Kapka v jeskyni: kap, kap. Žabka: kva-kva. Kašel: ke-ke." },
      { name: "Slabiky", game: "souboj", items: [["KA", 2], ["KO", 2], ["KU", 2], ["KE", 2], ["KY", 2], ["AK", 2], ["OK", 2], ["UK", 2], ["KA-KA", 2], ["KO-KO", 2]], tip: "Špička jazyka zůstává dole, zvedá se zadní část jazyka." },
      { name: "Slova na začátku", game: "slova", pool: ["zacatek"], words: [["kolo", "🚲"], ["koza", "🐐"], ["kočka", "🐱"], ["klobouk", "🎩"], ["kostka", "🎲"], ["koláč", "🥧"], ["kapka", "💧"]], sus: { kolo: ["tolo", "olo"], koza: ["toza", "oza"], kočka: ["točka", "tota", "očka"], kostka: ["tostka", "tosta"], kapka: ["tapka", "tapta"], koláč: ["toláč"] } },
      { name: "Slova uprostřed a na konci", game: "slova", pool: ["uprostred", "konec"], words: [["oko", "👁️"], ["jablko", "🍎"], ["kakao", "☕"], ["lokomotiva", "🚂"], ["mák", "🌺"], ["vlk", "🐺"], ["pták", "🐦"], ["buk", "🌳"]], sus: { oko: ["oto", "oo"], jablko: ["jablto"], kakao: ["tatao"], pták: ["ptát"], vlk: ["vlt"] } },
      { name: "Věty", game: "vety", sentences: [["Kočka kouká na kolo.", ["kočka", "kouká", "kolo"], "🐱🚲"], ["Kapka kape.", ["kapka", "kape"], "💧"], ["Koza má koláč.", ["koza", "koláč"], "🐐🥧"]] },
      // Navíc ze slovníku (návrh – čeká na logopeda): přidáno na konec, aby se neposunul dosažený postup
      { name: "Krátká slova", game: "slova", pool: ["kratka"], words: [] },
      { name: "Shluky", game: "slova", pool: ["shluky"], words: [] }
    ]
  },
  navrh({ id: "G", label: "G", name: "Hláska G", region: "jeskyne" }), navrh({ id: "H", label: "H", name: "Hláska H", region: "jeskyne" }), navrh({ id: "CH", label: "CH", name: "Hláska CH", region: "jeskyne" }),
  navrh({ id: "MEK", label: "Ď Ť Ň", name: "Měkké hlásky", region: "mekky" }), { id: "MEKC", label: "BĚ PĚ VĚ MĚ", name: "Měkčení", region: "mekky" },
  navrh({ id: "S", label: "S", name: "Hláska S", region: "pisky" }), navrh({ id: "Z", label: "Z", name: "Hláska Z", region: "pisky" }), navrh({ id: "C", label: "C", name: "Hláska C", region: "pisky" }),
  navrh({ id: "Š", label: "Š", name: "Hláska Š", region: "pristav" }), navrh({ id: "Ž", label: "Ž", name: "Hláska Ž", region: "pristav" }), navrh({ id: "Č", label: "Č", name: "Hláska Č", region: "pristav" }),
  navrh({ id: "R", label: "R", name: "Hláska R", region: "hrom" }), navrh({ id: "Ř", label: "Ř", name: "Hláska Ř", region: "ohen" })
];
const SOUND = Object.fromEntries(SOUNDS.map(s => [s.id, s]));

// Cvičení v Kouzelném zrcadle (motorika jazyka a rtů)
const ZRCADLO = [
  { ico: "😛", t: "Vyplázni jazyk co nejdál", s: 5 },
  { ico: "👅", anim: "jazyk-nahoru", t: "Jazyk nahoru na hrbolek za horními zuby a drž", s: 7 },
  { ico: "😋", t: "Olízni si horní ret dokola", s: 6 },
  { ico: "😗", t: "Pusinka – našpul rty", s: 5 },
  { ico: "😁", t: "Velký úsměv se zavřenými zuby", s: 5 },
  { ico: "🐡", t: "Nafoukni tváře jako rybka", s: 5 },
  { ico: "😮", t: "Otevři a zavři pusu – brada pomalu", s: 6 },
  { ico: "🐴", t: "Mlaskej jazykem jako koník", s: 6 }
];

// Rozhovory sovy Ozvěnky. {hrdina} a {drak} se doplní ze hry.
const SCENES = {
  prolog: [
    "Haló? Slyšíš mě? Konečně někdo, komu Mlčoun nevzal hlas!",
    "Jsem sova Ozvěnka. Smutný stín Mlčoun ukradl naší říši hlásky a zavřel je do krystalů. Svět zešedl a nikdo neumí pořádně mluvit.",
    "Ale ty, {hrdina}, máš hlas, který Mlčoun neumlčel. Proto tě potřebujeme!",
    "Podívej – v hnízdě je dračí vejce. Vylíhne se jen z teplého dechu.",
    "Lehni si, ruce na bříško a foukej jako drak!",
    "@dech",
    "Vejce praská! Malý drak kýchl jiskru. Potřebuje jméno. Jak se bude jmenovat?",
    "@drak", // značka: předchozí řádek se ptá na jméno draka
    "{drak} je tvůj parťák. Draci chrlí oheň z dobře řečených slov – naučíte se to spolu.",
    "Nejdřív rozcvičíme pusu v Kouzelném zrcadle.",
    "@zrcadlo",
    "Výborně! Teď jsi opravdový Strážce hlasů. Každý den spolu vyrazíme na výpravu a vrátíme hlásky domů."
  ],
  hello: [
    "Vítej zpátky, {hrdina}! {drak} už se nemůže dočkat.",
    "Dobrý den, Strážce hlasů! Kam dnes poletíme?",
    "{drak} se protahuje a chrlí jiskřičky. Vyrazíme?",
    "Huhú! Mlčoun nespí – pojďme mu vzít další hlásku."
  ],
  sleep: [
    "Dnes jste odvedli kus práce. {drak} zívá a jde spát. Zítra se zase vydáme na cestu!",
    "To byly dvě výpravy! Teď je čas na hraní venku. Ukaž tátovi nebo mámě, jak umíš foukat jako drak."
  ],
  praise: ["Hezky jsi zvedl jazyk!", "To byla práce!", "Slyšela jsem to krásně.", "Paráda, Strážce!", "Krystal září!", "Tak se to dělá!"]
};
