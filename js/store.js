// Ukládání: profily dětí a jejich postup (v prohlížeči), nahrávky (IndexedDB).
const KEY = "strazce-v1";
const dnes = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

function noveHlasky() {
  // Výchozí stav: všechny hlásky, které mají obsah, se cvičí (odemčeno vše). Bez obsahu spí.
  // Dospělý může hlásku v nastavení uspat nebo zapečetit.
  const st = {};
  SOUNDS.forEach(s => { st[s.id] = maObsah(s.id) ? "uci" : "spi"; });
  return st;
}
function novyProfil(jmeno) {
  return {
    id: "p" + Date.now().toString(36), jmeno: jmeno || "Hrdina", postava: "", drak: "", skin: "zeleny", koupeno: ["zeleny"], nosi: [],
    prolog: false, hlasky: noveHlasky(), uroven: {}, dobreDny: {}, mistrKandidat: {},
    smaragdy: 0, xp: 0, dny: {}, historie: [], chyceno: {}, prisnost: "mirna", citlivostDechu: "vysoka", limit: true, limitVyprav: 2, delkaVypravy: "kratka", postupne: false, fokus: [], volnyVyber: true, odemceno: 3, vytvoren: Date.now()
  };
}
let DB = { profily: [], aktivni: null, zvuk: true, hlasSovy: true };
function nacti() {
  try { DB = Object.assign(DB, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  // Jednorázově (13. 12. 2026, kvůli zkoušení): u starších profilů odemknout všechny hlásky a ostrovy
  // a zrušit zapečetění. Dosažené úrovně se nemění. Zapečetit se dá znovu v nastavení pro rodiče.
  DB.profily = (DB.profily || []).map(p => {
    const n = Object.assign(novyProfil(), p, { hlasky: Object.assign(noveHlasky(), p.hlasky || {}) });
    if ((p.odemceno || 0) < 3) {
      SOUNDS.forEach(z => { if (n.hlasky[z.id] === "zapec") n.hlasky[z.id] = maObsah(z.id) ? "uci" : "spi"; });
      odemkniVse(n); n.odemceno = 3;
    }
    return n;
  });
  uloz();
}
function uloz() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} }
function profil() { return DB.profily.find(p => p.id === DB.aktivni) || null; }
function den(p) { const k = dnes(); return (p.dny[k] = p.dny[k] || { vypravy: 0, minuty: 0 }); }
function uroven(p, id) { return p.uroven[id] || 1; }
function stav(p, id) { return p.hlasky[id] || "spi"; }
function maObsah(id) { return !!(SOUND[id] && SOUND[id].levels); }

// Kolik výprav za den (0 = bez omezení). Starší profily měly jen zaškrtávátko „limit“.
function limitVyprav(p) { if (p.limit === false) return 0; return p.limitVyprav == null ? 2 : +p.limitVyprav; }
function drakSpi(p) { const l = limitVyprav(p); return l > 0 && den(p).vypravy >= l; }

// Postupné odemykání ostrovů: hláska na dalším ostrově smí jen do úrovně, kterou už dítě zvládlo
// na předchozím (cvičeném) ostrově. První cvičený ostrov omezení nemá. Ostrovy, které spí nebo jsou
// zapečetěné, se v řetězu přeskakují.
function zvladnuto(p, id) { return stav(p, id) === "mistr" ? SOUND[id].levels.length : uroven(p, id) - 1; }
function strop(p, id) {
  if (p.postupne === false) return Infinity;
  const aktivni = SOUNDS.filter(s => maObsah(s.id) && (stav(p, s.id) === "uci" || stav(p, s.id) === "mistr"));
  const poradi = REGIONS.map(r => r.id).filter(r => aktivni.some(s => s.region === r));
  const i = poradi.indexOf(SOUND[id].region);
  if (i <= 0) return Infinity;
  const pred = aktivni.filter(s => s.region === poradi[i - 1]);
  return Math.min(...pred.map(s => zvladnuto(p, s.id)));
}
// Odemknout vše: každá hláska s obsahem (kromě zapečetěných) se začne učit, ostrovy se neodemykají
// postupně a dítě si na mapě může vybrat libovolnou úroveň. Dosažené úrovně se nemění.
function odemkniVse(p) {
  SOUNDS.forEach(s => { if (maObsah(s.id) && stav(p, s.id) === "spi") p.hlasky[s.id] = "uci"; });
  p.postupne = false; p.volnyVyber = true; uloz();
}
// Hlásky, které dospělý vybral pro výpravy (prázdné = výprava se sestaví ze všech cvičených hlásek)
function fokus(p) { return (p.fokus || []).filter(id => maObsah(id) && (stav(p, id) === "uci" || stav(p, id) === "mistr")); }

// úroveň, kterou dítě opravdu hraje (0 = ostrov je zatím zamčený)
function hratelnaUroven(p, id) { return Math.max(0, Math.min(uroven(p, id), strop(p, id), SOUND[id].levels.length)); }
// který ostrov a úroveň je potřeba zvládnout, aby se odemkla další úroveň hlásky id
function coOdemkne(p, id) {
  const aktivni = SOUNDS.filter(s => maObsah(s.id) && (stav(p, s.id) === "uci" || stav(p, s.id) === "mistr"));
  const poradi = REGIONS.map(r => r.id).filter(r => aktivni.some(s => s.region === r));
  const i = poradi.indexOf(SOUND[id].region); if (i <= 0) return null;
  return { kraj: REGIONS.find(r => r.id === poradi[i - 1]), uroven: hratelnaUroven(p, id) + 1 };
}

// Slovo se nesmí nabídnout, pokud obsahuje zapečetěnou hlásku.
function slovoPovoleno(p, text) {
  return !Object.keys(p.hlasky).some(id => p.hlasky[id] === "zapec" && SOUND_RX[id] && SOUND_RX[id].test(text));
}

// Zápis výsledku cvičení a postup úrovní: 3 dobré dny na úrovni = další úroveň.
function zapisVysledek(p, id, lvl, ok, celkem) {
  p.historie.push({ d: dnes(), id, lvl, ok, celkem });
  if (p.historie.length > 600) p.historie = p.historie.slice(-600);
  const zprava = [];
  if (celkem && ok / celkem >= 0.8 && lvl === uroven(p, id) && stav(p, id) === "uci") {
    const dd = (p.dobreDny[id] = p.dobreDny[id] || []);
    if (!dd.includes(dnes())) dd.push(dnes());
    if (dd.length >= 3) {
      p.dobreDny[id] = [];
      if (lvl + 1 > strop(p, id) && lvl < SOUND[id].levels.length) { p.dobreDny[id] = dd; dd.length = 2; zprava.push({ typ: "ceka", id, lvl: lvl + 1 }); }
      else if (lvl < SOUND[id].levels.length) { p.uroven[id] = lvl + 1; zprava.push({ typ: "uroven", id, lvl: lvl + 1 }); }
      else { p.mistrKandidat[id] = true; zprava.push({ typ: "mistr", id }); }
    }
  }
  uloz();
  return zprava;
}
// Kolik dobrých dnů (úspěšnost aspoň 80 % na aktuální úrovni) už má hláska nasbíraných k další úrovni.
function postupDni(p, id) { const dd = p.dobreDny[id] || []; return { n: Math.min(dd.length, 3), dnes: dd.includes(dnes()) }; }
// Úspěšnost hlásky dnes na její aktuální úrovni (v procentech, null = dnes necvičeno).
function dnesniUspesnost(p, id) {
  const z = p.historie.filter(h => h.d === dnes() && h.id === id && h.lvl === uroven(p, id));
  const ok = z.reduce((a, h) => a + h.ok, 0), c = z.reduce((a, h) => a + h.celkem, 0);
  return c ? Math.round(ok / c * 100) : null;
}
function pripis(p, n) { p.smaragdy += n; p.xp += n; uloz(); }

// Postup ostrova 0–1 (pro obarvení světa)
function postupHlasky(p, id) {
  const s = stav(p, id);
  if (s === "mistr") return 1;
  if (s !== "uci") return 0;
  return Math.min(0.95, ((uroven(p, id) - 1) + (p.dobreDny[id] || []).length / 3) / 5);
}
function postupKraje(p, regionId) {
  const ss = SOUNDS.filter(s => s.region === regionId);
  return ss.reduce((a, s) => a + postupHlasky(p, s.id), 0) / ss.length;
}
function serie(p) {
  const d = new Date(); let n = 0;
  const k = x => x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
  if (!(p.dny[k(d)] && p.dny[k(d)].vypravy)) d.setDate(d.getDate() - 1);
  while (p.dny[k(d)] && p.dny[k(d)].vypravy && n < 999) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
// 0 = vejce, 1–6 = stádia draka podle nasbíraných zkušeností (obrázky img/draci/<barva>-<stádium>.webp)
function stadiumDraka(p) { if (!p.prolog) return 0; const x = p.xp || 0; return x < 150 ? 1 : x < 400 ? 2 : x < 800 ? 3 : x < 1400 ? 4 : x < 2200 ? 5 : 6; }

// Záloha kódem (přenos mezi zařízeními)
function exportKod(p) { return btoa(unescape(encodeURIComponent(JSON.stringify(p)))); }
function importKod(s) {
  const p = JSON.parse(decodeURIComponent(escape(atob(String(s).trim()))));
  if (!p || !p.id) throw new Error("spatny kod");
  const i = DB.profily.findIndex(x => x.id === p.id);
  const n = Object.assign(novyProfil(), p);
  if (i >= 0) DB.profily[i] = n; else DB.profily.push(n);
  uloz(); return n;
}

// Nahrávky z Kouzelné mušle – IndexedDB, zůstávají jen v tomto zařízení.
const Nahravky = {
  db: null,
  otevri() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((ok, chyba) => {
      try {
        const r = indexedDB.open("strazce-nahravky", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("n", { keyPath: "id" });
        r.onsuccess = () => { this.db = r.result; ok(this.db); };
        r.onerror = () => chyba(r.error);
      } catch (e) { chyba(e); }
    });
  },
  async uloz(z) {
    const db = await this.otevri();
    return new Promise(ok => { const t = db.transaction("n", "readwrite"); t.objectStore("n").put(z); t.oncomplete = ok; t.onerror = ok; });
  },
  async seznam(profilId) {
    const db = await this.otevri();
    return new Promise(ok => {
      const r = db.transaction("n").objectStore("n").getAll();
      r.onsuccess = () => ok(r.result.filter(z => z.profil === profilId).sort((a, b) => b.cas - a.cas));
      r.onerror = () => ok([]);
    });
  }
};
