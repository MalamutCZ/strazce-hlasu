// Hlavní logika: profily, prolog, vesnice, mapa souostroví, výpravy, sbírka a část pro rodiče.
{
const $ = s => document.querySelector(s);
const V = () => $("#view");
let uklid = null;
const ukliď = () => { if (uklid) { try { uklid(); } catch (e) {} uklid = null; } vypniVse(); };
const dosad = (t, p) => t.replace(/\{hrdina\}/g, p.jmeno).replace(/\{drak\}/g, p.drak || "Dráček");
const nahoda = a => a[Math.floor(Math.random() * a.length)];
const BIOM = { valley: "forest", swamp: "swamp", forge: "forest", lava: "lava", wind: "ice", cave: "ice", forest: "forest", desert: "lava", harbor: "swamp", thunder: "ice", fire: "lava" };
const kraj = id => REGIONS.find(r => r.id === SOUND[id].region);

/* ---------- HUD ---------- */
function hud() {
  const p = profil(), h = $("#hud");
  if (!p) { h.hidden = true; return; }
  h.hidden = false;
  $("#hudJmeno").textContent = p.jmeno;
  $("#hudDrak").textContent = p.drak ? "a " + p.drak : "";
  $("#hudSm").textContent = p.smaragdy;
  $("#hudSerie").textContent = serie(p);
  const a = $("#hudArt");
  if (p.postava) a.innerHTML = `<img src="img/postavy/${p.postava}-portret.webp" alt="">`;
  else if (stadiumDraka(p) === 0) drawEgg(a); else drawDragon(a, p.skin);
  $("#bSova").classList.toggle("off", !DB.hlasSovy);
  $("#bZvuk").innerHTML = `<i class="ik ik-${DB.zvuk ? "roh" : "roh-vyp"}"></i>`;
}
$("#bSova").onclick = () => { DB.hlasSovy = !DB.hlasSovy; uloz(); hud(); };
$("#bZvuk").onclick = () => { DB.zvuk = !DB.zvuk; SND.mute = !DB.zvuk; uloz(); hud(); };
$("#bRodic").onclick = () => obrazovka("rodice");
$("#bProfil").onclick = () => obrazovka("profily");
// klik na portrét: z vesnice jde na výběr postavy, odjinud domů do vesnice
$("#hudArtBtn").onclick = () => obrazovka(document.body.dataset.obr === "vesnice" ? "postava" : "vesnice", { zmena: true });

/* ---------- Mlčounova věž: detail na mapě ---------- */
function detailVeze(finale) {
  return `<div class="vez-detail"><img class="mlcoun" src="img/mlcoun/${finale ? "smutny" : "krystal"}.webp" alt="Mlčoun">
    <div><h2>${esc(MAPA_MISTA.vez.name)}</h2><p>${finale ? "Duhový most je postavený! Mlčoun sedí ve věži sám a smutný. Tvůj hlas ho může vysvobodit." : "Tady Mlčoun schovává krystaly s hláskami. Až probudíš všechny ostrovy, vyroste k věži duhový most."}</p></div></div>`;
}

/* ---------- sova: dialogové okno ---------- */
function sova(text, tlacitka, poza = "mluvi") {
  return new Promise(ok => {
    const o = $("#sova");
    drawOwl($("#sovaArt"), poza);
    o.hidden = false;
    $("#sovaText").textContent = text;
    const b = $("#sovaBtns"); b.innerHTML = "";
    (tlacitka || [{ t: "Dál ▶", v: true }]).forEach((x, i) => {
      const e = document.createElement("button"); e.className = "btn " + (i ? "ghost" : "gold"); e.textContent = x.t;
      e.onclick = () => { SND.click(); o.hidden = true; Hlas.zticha(); ok(x.v); }; b.appendChild(e);
    });
    Hlas.rekni(text);
    setTimeout(() => b.firstChild && b.firstChild.focus(), 50);
  });
}
drawOwl($("#sovaArt"));

/* ---------- obrazovky ---------- */
const OBR = {};
function obrazovka(id, arg) {
  ukliď(); window.scrollTo(0, 0); V().onclick = null;
  document.body.dataset.obr = id;
  if (id !== "vyprava") document.body.classList.remove("ma-kraj");
  OBR[id](arg); hud();
}

/* profily */
OBR.profily = () => {
  V().innerHTML = `<section class="panel uzky stred"><div class="art sova-velka" id="pSova"></div><h1>Kdo dnes hraje?</h1>
    <div class="seznam" id="pSez">${DB.profily.map(p => `<button class="btn big ghost profil-btn" data-id="${p.id}">${p.postava ? `<img src="img/postavy/${p.postava}-portret.webp" alt="">` : ""}${esc(p.jmeno)}${p.drak ? " a " + esc(p.drak) : ""}</button>`).join("")}</div>
    <button class="btn green" id="pNovy">＋ Nový hrdina</button></section>`;
  drawOwl($("#pSova"));
  $("#pSez").onclick = e => { const b = e.target.closest("[data-id]"); if (!b) return; DB.aktivni = b.dataset.id; uloz(); start(); };
  $("#pNovy").onclick = () => obrazovka("novy");
};

/* nový profil – nastavuje dospělý */
OBR.novy = () => {
  const vlastni = SOUNDS.filter(s => maObsah(s.id));
  V().innerHTML = `<section class="panel uzky"><h1>Nový hrdina</h1>
    <label>Jak se hrdina jmenuje? (stačí přezdívka)<input id="nJm" maxlength="16" autocomplete="off"></label>
    <h2>Pro dospělého</h2><p class="mala">Zapnuté hlásky se cvičí a jejich ostrovy jsou odemčené. Hlásky, které dítě zatím cvičit nemá, odškrtněte – budou spát. Dá se kdykoli změnit v nastavení (ozubené kolo nahoře).</p>
    <div class="volby">${vlastni.map(s => `<label class="chip"><input type="checkbox" data-uci="${s.id}" checked> ${esc(s.name)}</label>`).join("")}</div>
    <p class="mala">Zakázané hlásky (logoped je zatím zakázal – nepoužijí se ani ve slovech):</p>
    <div class="volby">${SOUNDS.filter(s => s.id !== "VOK").map(s => `<label class="chip"><input type="checkbox" data-zak="${s.id}"> ${esc(s.label)}</label>`).join("")}</div>
    <p class="mala">Rozpoznávání slov posílá hlas dítěte do služby Google (Chrome). Pokud nesouhlasíte, slova bude potvrzovat dospělý.</p>
    <label class="chip"><input type="checkbox" id="nGoogle" checked> Souhlasím s rozpoznáváním řeči přes Google</label>
    <div class="radek"><button class="btn big" id="nOk">Pokračovat ▶</button>${DB.profily.length ? `<button class="btn ghost" id="nZpet">Zpět</button>` : ""}</div></section>`;
  $("#nOk").onclick = () => {
    const p = novyProfil($("#nJm").value.trim().slice(0, 16) || "Hrdina");
    document.querySelectorAll("[data-uci]").forEach(c => { p.hlasky[c.dataset.uci] = c.checked ? "uci" : "spi"; });
    document.querySelectorAll("[data-zak]").forEach(c => { if (c.checked) p.hlasky[c.dataset.zak] = "zapec"; });
    p.google = $("#nGoogle").checked;
    DB.profily.push(p); DB.aktivni = p.id; uloz(); start();
  };
  if ($("#nZpet")) $("#nZpet").onclick = () => obrazovka("profily");
};

/* výběr hlavní postavy – listování jako na mapě */
OBR.postava = (arg = {}) => {
  const p = profil();
  let cur = Math.max(0, POSTAVY.findIndex(x => x.id === p.postava));
  V().innerHTML = `<section><div class="lista">${arg.zmena ? '<button class="btn ghost" id="poZpet"><i class="ik ik-domov"></i> Vesnice</button>' : ""}<h1>${arg.zmena ? "Změna postavy" : "Kdo jsi, hrdino?"}</h1></div>
    <div class="plavba vyber-postavy" id="poVyber" tabindex="0" aria-label="Postavy – listuj šipkami nebo tahem">
      ${POSTAVY.map((x, i) => `<button class="pl-ostrov po-postava" data-i="${i}"><img class="pl-img" src="img/postavy/${x.id}-cela.webp" alt="${esc(x.n)}" draggable="false"></button>`).join("")}
      <button class="pl-sip vlevo" id="poVlevo" aria-label="Předchozí postava"><i class="ik ik-vlevo"></i></button><button class="pl-sip vpravo" id="poVpravo" aria-label="Další postava"><i class="ik ik-vpravo"></i></button>
    </div>
    <div class="pl-popis"><span class="jmeno" id="poJmeno"></span></div>
    <div class="pl-tecky">${POSTAVY.map((x, i) => `<i data-i="${i}" class="misto"></i>`).join("")}</div>
    <div class="radek stred"><button class="btn big gold" id="poOk">Tohle jsem já!</button></div></section>`;
  const el = [...document.querySelectorAll(".po-postava")], tecky = [...document.querySelectorAll(".pl-tecky i")];
  const ukaz = (n, zvuk) => {
    cur = (n + POSTAVY.length) % POSTAVY.length;
    el.forEach((e, i) => {
      // kruhové pořadí, ať se dá listovat dokola
      let o = i - cur; if (o > 4) o -= 9; if (o < -4) o += 9;
      const a = Math.abs(o), x = o === 0 ? 0 : Math.sign(o) * (a === 1 ? 30 : 47), s = a === 0 ? 1 : a === 1 ? 0.62 : 0.42;
      e.style.transform = `translate(calc(-50% + ${x}cqw), -50%) scale(${s})`;
      e.style.opacity = a > 2 ? 0 : a === 2 ? 0.55 : 1; e.style.zIndex = 10 - a; e.classList.toggle("stred", a === 0);
      e.style.filter = a ? "saturate(.75)" : "";
    });
    tecky.forEach((t, i) => t.classList.toggle("ted", i === cur));
    $("#poJmeno").textContent = POSTAVY[cur].n;
    if (zvuk) SND.click();
  };
  ukaz(cur);
  $("#poVlevo").onclick = () => ukaz(cur - 1, 1);
  $("#poVpravo").onclick = () => ukaz(cur + 1, 1);
  let x0 = null, tazeno = false;
  const v = $("#poVyber");
  v.addEventListener("pointerdown", e => { x0 = e.clientX; tazeno = false; });
  v.addEventListener("pointerup", e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { tazeno = true; ukaz(cur + (dx < 0 ? 1 : -1), 1); } });
  v.addEventListener("click", e => { if (tazeno) { tazeno = false; return; } const b = e.target.closest(".po-postava"); if (b && +b.dataset.i !== cur) ukaz(+b.dataset.i, 1); });
  v.addEventListener("keydown", e => { if (e.key === "ArrowLeft") ukaz(cur - 1, 1); if (e.key === "ArrowRight") ukaz(cur + 1, 1); });
  $(".pl-tecky").onclick = e => { const t = e.target.closest("[data-i]"); if (t) ukaz(+t.dataset.i, 1); };
  v.focus({ preventScroll: true });
  if ($("#poZpet")) $("#poZpet").onclick = () => obrazovka("vesnice");
  $("#poOk").onclick = () => {
    p.postava = POSTAVY[cur].id; uloz(); SND.level && SND.level();
    const e = el[cur]; e.classList.add("vybrana");
    setTimeout(() => (arg.zmena ? obrazovka("vesnice") : start()), 700);
  };
};

/* prolog */
OBR.prolog = async () => {
  const p = profil();
  V().innerHTML = `<section class="prolog"><div class="hnizdo"><div class="art" id="prVejce"></div></div><div id="prHra"></div></section>`;
  drawEgg($("#prVejce"));
  for (const r of SCENES.prolog) {
    if (r === "@dech") {
      $("#prVejce").parentElement.hidden = true;
      await new Promise(ok => { uklid = hraDech($("#prHra"), { p, vejce: true, opak: 2, cil: 2 }, ok); });
      ukliď(); $("#prHra").innerHTML = ""; $("#prVejce").parentElement.hidden = false; drawDragon($("#prVejce"), p.skin); $("#prVejce").classList.add("vylihl"); SND.level(); continue;
    }
    if (r === "@drak") continue;
    if (r === "@zrcadlo") {
      $("#prVejce").parentElement.hidden = true;
      await new Promise(ok => { uklid = hraZrcadlo($("#prHra"), { p, pocet: 2 }, ok); });
      ukliď(); $("#prHra").innerHTML = ""; $("#prVejce").parentElement.hidden = false; continue;
    }
    if (SCENES.prolog[SCENES.prolog.indexOf(r) + 1] === "@drak") {
      // otázka na jméno draka
      $("#prHra").innerHTML = `<div class="panel uzky stred"><p class="velky">${esc(dosad(r, p))}</p><input id="prDrak" maxlength="14" placeholder="Jméno draka" autocomplete="off"><button class="btn big" id="prDrakOk">Hotovo</button></div>`;
      Hlas.rekni(dosad(r, p));
      await new Promise(ok => { $("#prDrakOk").onclick = ok; $("#prDrak").onkeydown = e => { if (e.key === "Enter") ok(); }; /* vrácené false by blokovalo psaní */ });
      p.drak = $("#prDrak").value.trim().slice(0, 14) || "Jiskra"; uloz(); hud(); $("#prHra").innerHTML = "";
      continue;
    }
    await sova(dosad(r, p));
  }
  p.prolog = true; pripis(p, 20); uloz();
  obrazovka("vesnice");
};

/* vesnice */
OBR.vesnice = () => {
  const p = profil(), d = den(p), spi = drakSpi(p);
  const st = stadiumDraka(p);
  V().innerHTML = `<section class="vesnice">
    <div class="vesnice-scena ilustrace"><div class="art sova-strom" id="vSova"></div>${p.postava ? `<img class="hrdina-vesnice" src="img/postavy/${p.postava}-cela.webp" alt="">` : ""}<div class="art drak-vesnice st${st} ${spi ? "spi" : ""}" id="vDrak"></div>
    <div class="bublina" id="vBub"></div></div>
    <div class="vesnice-menu">
      <button class="btn big gold" id="vVyprava" ${spi ? "disabled" : ""}>${spi ? "💤 Drak spí – zase zítra" : d.vypravy >= 2 ? "▶ Další výprava" : d.vypravy ? "▶ Odpolední výprava" : "▶ Vyrazit na výpravu"}</button>
      <button class="btn big" id="vMapa"><i class="ik ik-mapa"></i> Mapa říše</button>
      <button class="btn big ghost" id="vSbirka"><i class="ik ik-kniha"></i> Kniha tvorů</button>
      <button class="btn big ghost" id="vObchod"><i class="ik ik-smaragd"></i> Dračí obchod</button>
    </div>
    <div class="dnes">Dnes: ${[0, 1].map(i => `<img class="razitko-obr ${d.vypravy > i ? "" : "prazdne"}" src="img/odmeny/razitko-${i ? "mesic" : "slunce"}.webp" alt="${i ? "odpolední" : "ranní"} výprava" title="${i ? "Odpolední" : "Ranní"} výprava">`).join("")}<img class="truhla-mala ${d.vypravy >= 2 ? "otevrena" : ""}" src="img/odmeny/${d.vypravy >= 2 ? "truhla-otevrena" : "truhla"}.webp" alt="truhla"> ${d.vypravy >= 2 ? "Truhla otevřena – čas na domluvenou odměnu!" : ""}</div>
  </section>`;
  drawOwl($("#vSova"), spi ? "spi" : "mluvi"); drawDragon($("#vDrak"), p.skin);
  const txt = spi ? dosad(nahoda(SCENES.sleep), p) : dosad(nahoda(SCENES.hello), p);
  $("#vBub").textContent = txt; setTimeout(() => Hlas.rekni(txt), 400);
  $("#vVyprava").onclick = () => obrazovka("vyprava");
  $("#vMapa").onclick = () => obrazovka("mapa");
  $("#vSbirka").onclick = () => obrazovka("sbirka");
  $("#vObchod").onclick = () => obrazovka("obchod");
};
function vesniceSVG() {
  return `<svg class="vesnice-bg" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="vs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#e8f8ff"/></linearGradient></defs>
  <rect width="1000" height="420" fill="url(#vs)"/>
  <ellipse class="mrak" cx="200" cy="60" rx="70" ry="18" fill="#fff" opacity=".85"/><ellipse class="mrak m2" cx="700" cy="40" rx="90" ry="20" fill="#fff" opacity=".75"/>
  <path d="M0 250 L140 150 L260 230 L400 140 L540 240 L700 160 L860 240 L1000 170 L1000 300 L0 300 Z" fill="#a9c4e4"/>
  <path d="M0 290 C200 250 400 310 600 280 C800 250 900 290 1000 270 L1000 420 L0 420 Z" fill="#7fc95a"/>
  <path d="M0 340 C250 320 750 360 1000 330 L1000 420 L0 420 Z" fill="#5fae4e"/>
  <g transform="translate(560 220)"><rect x="0" y="30" width="90" height="60" fill="#f3dcb0" stroke="#5a3a1a" stroke-width="4"/><path d="M-12 34 L45 -6 L102 34 Z" fill="#c0563a" stroke="#5a3a1a" stroke-width="4"/><rect x="34" y="56" width="22" height="34" fill="#7a4a24"/><rect x="10" y="44" width="16" height="14" fill="#8fd3ff" stroke="#5a3a1a" stroke-width="3"/></g>
  <g transform="translate(700 236)"><rect x="0" y="24" width="70" height="50" fill="#fff1d6" stroke="#5a3a1a" stroke-width="4"/><path d="M-10 28 L35 -4 L80 28 Z" fill="#4c8de8" stroke="#5a3a1a" stroke-width="4"/><rect x="26" y="46" width="18" height="28" fill="#7a4a24"/></g>
  <g transform="translate(120 140)"><rect x="40" y="80" width="26" height="170" fill="#6b4423"/><circle cx="54" cy="70" r="80" fill="#3f8f4a"/><circle cx="20" cy="100" r="50" fill="#4ea85a"/><circle cx="100" cy="96" r="50" fill="#2f7a46"/></g>
  <path d="M300 420 C340 380 380 360 460 350" stroke="#f6e7bf" stroke-width="30" fill="none"/>
  </svg>`;
}

/* postup k další úrovni: tečky za dobré dny */
function radekPostupu(p, id) {
  if (stav(p, id) !== "uci" || !maObsah(id)) return "";
  const lv = hratelnaUroven(p, id); if (!lv) return "";
  const { n, dnes: hotovo } = postupDni(p, id), u = dnesniUspesnost(p, id), posl = lv >= SOUND[id].levels.length;
  const tecky = [0, 1, 2].map(i => `<i class="${i < n ? "plna" : ""}"></i>`).join("");
  const dnesTxt = hotovo ? "dnes splněno ✔" : u == null ? "dnes ještě necvičeno" : `dnes ${u} % – potřeba aspoň 80 %`;
  return `<div class="postup-dny"><span class="tecky-dny">${tecky}</span><span>${posl ? "Do Mistra" : "Do úrovně " + (lv + 1)}: ${n} ze 3 dnů · ${dnesTxt}</span></div>`;
}

/* mapa – společné */
// stav kraje: zapečeno (všechny hlásky zakázané), živý (aspoň jedna se učí / mistr), spí
function stavKraje(p, r) {
  const ss = SOUNDS.filter(s => s.region === r.id), st = ss.map(s => stav(p, s.id));
  return { ss, zive: st.some(t => t === "uci" || t === "mistr"), zapec: st.length && st.every(t => t === "zapec"), castZapec: st.some(t => t === "zapec"), mistr: st.length && st.every(t => t === "mistr" || t === "zapec") && st.includes("mistr") };
}
function detailKraje(p, r) {
  const ss = SOUNDS.filter(s => s.region === r.id), spi = drakSpi(p);
  return `<h2>${esc(r.name)}</h2><div class="hlasky">${ss.map(s => {
    const st = stav(p, s.id), lv = maObsah(s.id) ? hratelnaUroven(p, s.id) : 1, zam = st === "uci" && lv === 0;
    const co = zam || (st === "uci" && lv < uroven(p, s.id)) ? coOdemkne(p, s.id) : null;
    const popis = { uci: !maObsah(s.id) ? "" : zam ? `Zamčeno – nejdřív zvládni úroveň 1 na ostrově ${esc(co.kraj.name)}` : "Učí se – úroveň " + lv + " z " + s.levels.length + (co ? ` (další úroveň po zvládnutí úrovně ${co.uroven} na ostrově ${esc(co.kraj.name)})` : ""), mistr: "Mistr ✨", spi: maObsah(s.id) ? "Spí – odemkne dospělý" : "Spí – ostrov se připravuje", zapec: 'Zapečetěno logopedem <i class="ik ik-zamek"></i>' }[st];
    return `<div class="hlaska ${st}"><b>${esc(s.label)}</b><span>${esc(s.name)}</span><small>${popis}</small>
      ${st === "uci" && !zam && maObsah(s.id) ? `<div class="hvezdy">${Array.from({ length: s.levels.length }, (_, i) => i + 1).map(k => `<i class="${k < lv ? "plna" : k === lv ? "ted" : ""}"></i>`).join("")}</div>
      ${radekPostupu(p, s.id)}
      <button class="btn mini" data-trenink="${s.id}" ${spi ? "disabled" : ""}>${spi ? "Drak spí" : "Trénovat"}</button>` : ""}
      ${p.volnyVyber && maObsah(s.id) && (st === "uci" || st === "mistr") && !spi ? `<div class="vyber-urovne"><small>Vyber si úroveň:</small>${s.levels.map((L, i) => `<button class="btn mini ghost" data-trenink="${s.id}" data-lvl="${i + 1}" title="${esc(L.name)}">${i + 1}. ${esc(L.name)}</button>`).join("")}</div>` : ""}</div>`;
  }).join("")}</div>`;
}
// nově odkrytá místa (poprvé živá) – vrátí jejich id a zapíše je jako odkrytá
function noveOdkryte(p, vse) {
  p.odkryto = p.odkryto || ["vesnice"];
  const nove = REGIONS.filter((r, i) => vse[i].zive && !p.odkryto.includes(r.id)).map(r => r.id);
  return nove;
}

/* mapa – listování z ostrova na ostrov (hlavní pohled) */
OBR.mapa = () => {
  const p = profil();
  const vse = REGIONS.map(r => stavKraje(p, r)), finale = vse.every(k => k.mistr || k.zapec);
  const nove = noveOdkryte(p, vse);
  // zastávky: vesnice, 11 krajů, věž
  const zast = [{ typ: "vesnice", id: "vesnice", name: MAPA_MISTA.vesnice.name, img: "vesnice" },
    ...REGIONS.map((r, i) => ({ typ: "kraj", id: r.id, name: r.name, img: r.id, r, k: vse[i] })),
    { typ: "vez", id: "vez", name: MAPA_MISTA.vez.name, img: "vez" }];
  const tady = zast.findIndex(z => z.k && z.k.zive && !z.k.mistr);
  let cur = nove.length ? zast.findIndex(z => z.id === nove[0]) : (p.mapaIdx != null ? p.mapaIdx : (tady > 0 ? tady : 0));
  cur = Math.max(0, Math.min(zast.length - 1, cur));
  V().innerHTML = `<section><div class="lista"><button class="btn ghost" id="mZpet"><i class="ik ik-domov"></i> Vesnice</button><h1>Říše Ozvěna</h1><button class="btn ghost" id="mCela" aria-label="Celá mapa"><i class="ik ik-mapa"></i><span class="kratke"> Celá mapa</span></button></div>
    <div class="plavba" id="plavba" tabindex="0" aria-label="Ostrovy – listuj šipkami nebo tahem">
      <div class="pl-cesta"></div>
      ${zast.map((z, i) => {
        const k = z.k, skryty = z.typ === "kraj" && !k.zive, sed = z.typ === "kraj" ? (k.zive ? 0.6 * (1 - postupKraje(p, z.id)) : 1) : (z.typ === "vez" && !finale ? 0.5 : 0);
        return `<button class="pl-ostrov${skryty ? " skryty" : ""}${k && k.zive ? " zivy" : ""}" data-i="${i}" style="--sed:${sed.toFixed(2)}">
          <img class="pl-img" src="img/mapa/${z.img}.webp" alt="" draggable="false">
          ${k && (k.zapec || k.castZapec) ? `<img class="pecet${k.zapec ? "" : " mala"}" src="img/mapa/pecet.webp" alt="zapečetěno">` : ""}
          ${k && k.mistr ? '<img class="ost-krystal" src="img/mapa/krystal.webp" alt="mistr">' : ""}
          ${z.typ === "vez" && !finale ? '<img class="bourka" src="img/mapa/bourka.webp" alt="">' : ""}
          ${z.typ === "vez" && finale ? '<img class="pl-most" src="img/mapa/most.webp" alt="">' : ""}
          ${skryty || nove.includes(z.id) ? `<span class="pl-mraky${nove.includes(z.id) ? " odchazi" : ""}"><img src="img/mapa/mlha.webp" alt=""><img src="img/mapa/mlha.webp" alt=""></span>` : ""}
        </button>`;
      }).join("")}
      ${p.postava ? `<img class="pl-hrdina" src="img/postavy/${p.postava}-cela.webp" alt="">` : ""}<div class="pl-drak${p.postava ? " s-hrdinou" : ""}"></div>
      <button class="pl-sip vlevo" id="plVlevo" aria-label="Předchozí ostrov"><i class="ik ik-vlevo"></i></button><button class="pl-sip vpravo" id="plVpravo" aria-label="Další ostrov"><i class="ik ik-vpravo"></i></button>
    </div>
    <div class="pl-popis"><span class="jmeno" id="plJmeno"></span><span class="hl" id="plHl"></span></div>
    <div class="pl-tecky">${zast.map((z, i) => `<i data-i="${i}" class="${z.k ? (z.k.mistr ? "mistr" : z.k.zive ? "uci" : z.k.zapec ? "zapec" : "spi") : "misto"}"></i>`).join("")}</div>
    <div class="panel" id="mDetail"></div></section>`;
  drawDragon($(".pl-drak"), p.skin);
  if (nove.length) { p.odkryto.push(...nove); uloz(); setTimeout(() => SND.level && SND.level(), 500); }
  const ost = [...document.querySelectorAll(".pl-ostrov")], tecky = [...document.querySelectorAll(".pl-tecky i")];
  const ukaz = (n, zvuk) => {
    n = Math.max(0, Math.min(zast.length - 1, n));
    const smer = Math.sign(n - cur); cur = n; p.mapaIdx = n; uloz();
    ost.forEach((el, i) => {
      const o = i - n, a = Math.abs(o);
      const x = o === 0 ? 0 : Math.sign(o) * (a === 1 ? 34 : 52), s = a === 0 ? 1 : a === 1 ? 0.55 : 0.36, y = a === 0 ? 0 : -10 - a * 3;
      el.style.transform = `translate(calc(-50% + ${x}cqw), calc(-50% + ${y}%)) scale(${s})`;
      el.style.opacity = a > 2 ? 0 : a === 2 ? 0.6 : 1;
      el.style.zIndex = 10 - a; el.classList.toggle("stred", a === 0); el.tabIndex = a > 2 ? -1 : 0;
    });
    tecky.forEach((t, i) => t.classList.toggle("ted", i === n));
    $(".pl-cesta").style.backgroundPositionX = `${-n * 160}px`;
    if (smer) {
      document.querySelectorAll(".pl-drak,.pl-hrdina").forEach(d => { d.classList.remove("skok"); void d.offsetWidth; d.classList.add("skok"); });
      // hrdina se na chvíli rozběhne a na novém ostrově zamává
      const h = $(".pl-hrdina"); if (h) { h.src = `img/postavy/${p.postava}-bezi.webp`; h.style.transform = smer < 0 ? "scaleX(-1)" : ""; clearTimeout(h._t); h._t = setTimeout(() => { h.src = `img/postavy/${p.postava}-cela.webp`; h.style.transform = ""; }, 650); }
    }
    const z = zast[n];
    $("#plJmeno").textContent = z.name;
    $("#plHl").textContent = z.k ? (z.k.zive ? z.k.ss.map(s => s.label).join(" · ") : "Ostrov je zatím v mlze") : z.typ === "vesnice" ? "Domov sovy Ozvěnky" : (finale ? "Duhový most je postavený!" : "Cíl cesty");
    $("#mDetail").innerHTML = z.typ === "kraj" ? (z.k.zive ? detailKraje(p, z.r) : `<h2>${esc(z.name)}</h2><p>Ostrov je zatím schovaný v mlze. Probudí se, až ho dospělý odemkne v části pro rodiče.</p>`)
      : z.typ === "vesnice" ? `<h2>${esc(z.name)}</h2><p>Tady všechno začíná. Sova Ozvěnka tu čeká na hrdinu.</p><button class="btn" id="plDomu">Jít do vesnice</button>`
      : detailVeze(finale);
    if (zvuk) SND.click();
  };
  ukaz(cur);
  $("#plVlevo").onclick = () => ukaz(cur - 1, 1);
  $("#plVpravo").onclick = () => ukaz(cur + 1, 1);
  let tazeno = false;
  $("#plavba").addEventListener("click", e => { if (tazeno) { tazeno = false; return; } const b = e.target.closest(".pl-ostrov"); if (b && +b.dataset.i !== cur) ukaz(+b.dataset.i, 1); });
  $(".pl-tecky").onclick = e => { const t = e.target.closest("[data-i]"); if (t) ukaz(+t.dataset.i, 1); };
  // tah prstem / myší
  let x0 = null;
  $("#plavba").addEventListener("pointerdown", e => { x0 = e.clientX; tazeno = false; });
  $("#plavba").addEventListener("pointerup", e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { tazeno = true; ukaz(cur + (dx < 0 ? 1 : -1), 1); } });
  $("#plavba").addEventListener("keydown", e => { if (e.key === "ArrowLeft") ukaz(cur - 1, 1); if (e.key === "ArrowRight") ukaz(cur + 1, 1); });
  $("#plavba").focus({ preventScroll: true });
  $("#mZpet").onclick = () => obrazovka("vesnice");
  $("#mCela").onclick = () => { SND.click(); obrazovka("mapaCela"); };
  $("#mDetail").onclick = e => { const b = e.target.closest("[data-trenink]"); if (b) obrazovka("vyprava", { trenink: b.dataset.trenink, lvl: +b.dataset.lvl || 0 }); if (e.target.id === "plDomu") obrazovka("vesnice"); };
};

/* mapa – celé souostroví najednou */
OBR.mapaCela = () => {
  const p = profil();
  V().innerHTML = `<section><div class="lista"><button class="btn ghost" id="mZpet"><i class="ik ik-domov"></i> Vesnice</button><h1>Říše Ozvěna</h1><button class="btn ghost" id="mList">Listovat <i class="ik ik-vpravo"></i></button></div>
    <div class="more" id="more"></div><div class="panel" id="mDetail" hidden></div></section>`;
  const vse = REGIONS.map(r => stavKraje(p, r)), finale = vse.every(k => k.mistr || k.zapec);
  // cesta: vesnice → 1…11 hadem, otočky po okrajích mapy (souřadnice v % → viewBox 160×110)
  const P = (x, y) => `${(x * 1.6).toFixed(1)} ${(y * 1.1).toFixed(1)}`, R = id => REGIONS.find(r => r.id === id);
  const VS = MAPA_MISTA.vesnice, Z = MAPA_MISTA.vez;
  const d = `M${P(VS.x, VS.y)} L${P(R("ozveny").x, 80)} L${P(R("kovarna").x, 80)} L${P(95, 80)} L${P(95, 50)} L${P(R("mekky").x, 50)} L${P(4, 50)} L${P(4, 22)} L${P(R("hrom").x, 22)} L${P(R("ohen").x, R("ohen").y)}`;
  const cesta = `<svg class="cesta" viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
    <path d="${d}" class="melcina"/><path d="${d}" class="kaminky"/>
    ${finale ? "" : `<path d="M${P(R("ohen").x, R("ohen").y)} Q${P(82, 4)} ${P(Z.x, Z.y)}" class="duha skryta"/>`}</svg>`;
  // figurka draka u prvního kraje, který se právě učí
  const tady = REGIONS.find((r, i) => vse[i].zive && !vse[i].mistr) || null;
  const misto = (cls, x, y, img, jmeno, extra = "", data = "") => `<button class="ostrov ${cls}" ${data} style="left:${x}%;top:${y}%;${extra}"><img src="img/mapa/${img}.webp" alt="" draggable="false">${jmeno}</button>`;
  // moře: drobné vlnky na pevných místech (bez náhody, ať se mapa nehýbe mezi návštěvami)
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const vlnky = `<svg class="vlnky" viewBox="0 0 160 110" aria-hidden="true">${Array.from({ length: 70 }, (_, i) => {
    const x = 4 + rnd(i) * 152, y = 4 + rnd(i + 99) * 102, s = 1.4 + rnd(i + 7) * 1.6;
    return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} q${s / 2} ${-s / 2} ${s} 0 q${s / 2} ${s / 2} ${s} 0"/>`;
  }).join("")}</svg>`;
  const melciny = [VS, ...REGIONS].map(m => `<i class="melcina-o" style="left:${m.x}%;top:${m.y}%"></i>`).join("");
  // mraky: síť bodů přes celou mapu, každý mrak patří nejbližšímu místu; odkryté místo mraky rozfouká
  const odkryto = id => id === "vesnice" || vse[REGIONS.findIndex(r => r.id === id)].zive;
  const mista = [{ id: "vesnice", x: VS.x, y: VS.y }, ...REGIONS.map(r => ({ id: r.id, x: r.x, y: r.y }))];
  const nove = noveOdkryte(p, vse);
  let mraky = "", i = 0;
  for (let y = 5; y <= 100; y += 15) for (let x = 4 + (y % 2) * 6; x <= 100; x += 13) {
    i++;
    const mx = x + (rnd(i) - 0.5) * 7, my = y + (rnd(i + 50) - 0.5) * 6;
    const m = mista.reduce((a, b) => Math.hypot(b.x - mx, (b.y - my) * 0.69) < Math.hypot(a.x - mx, (a.y - my) * 0.69) ? b : a);
    if (odkryto(m.id) && !nove.includes(m.id)) continue;
    // u odkrytého místa nechat volno, ať mrak souseda nezakrývá ostrov
    if (mista.some(o => odkryto(o.id) && !nove.includes(o.id) && Math.hypot(o.x - mx, (o.y - my) * 0.69) < 15)) continue;
    const odchod = nove.includes(m.id) ? ` odchazi" style="--dx:${(mx - m.x) * 3}%;--dy:${(my - m.y) * 3}%;` : '" style="';
    mraky += `<img class="mrak${odchod}left:${mx.toFixed(1)}%;top:${my.toFixed(1)}%;width:${(21 + rnd(i + 3) * 6).toFixed(1)}%;--t:${(rnd(i + 9) * 6).toFixed(1)}s" src="img/mapa/mlha.webp" alt="">`;
  }
  if (nove.length) { p.odkryto.push(...nove); uloz(); setTimeout(() => SND.level && SND.level(), 300); }
  $("#more").innerHTML = vlnky + melciny + cesta + `<div class="mraky">${mraky}</div><img class="kompas" src="img/mapa/kompas.webp" alt="">` +
    misto("misto vesnice zivy", VS.x, VS.y, "vesnice", `<span class="jmeno">${esc(VS.name)}</span>`, "", 'data-misto="vesnice"') +
    misto("misto vez" + (finale ? " zivy" : " spici"), Z.x, Z.y, "vez", finale ? "" : '<img class="bourka" src="img/mapa/bourka.webp" alt="">', `--sed:${finale ? 0 : 0.5}`, 'data-misto="vez" title="' + esc(Z.name) + '"') +
    REGIONS.map((r, i) => {
      const k = vse[i], pr = postupKraje(p, r.id);
      const sed = k.zive ? 0.6 * (1 - pr) : 1;
      return misto(`${k.zive ? "zivy" : "spici skryty"}${k.zapec ? " zapec" : ""}${k.mistr ? " ost-mistr" : ""}`, r.x, r.y, r.id,
        `${k.zapec || k.castZapec ? `<img class="pecet${k.zapec ? "" : " mala"}" src="img/mapa/pecet.webp" alt="zapečetěno">` : ""}${k.mistr ? '<img class="ost-krystal" src="img/mapa/krystal.webp" alt="mistr">' : ""}<span class="jmeno">${esc(r.name)}</span><span class="hl">${k.ss.map(s => esc(s.label)).join(" · ")}</span>`,
        `--sed:${sed.toFixed(2)}`, `data-r="${r.id}"`);
    }).join("") +
    (finale ? `<img class="most" src="img/mapa/most.webp" alt="duhový most" style="left:${(R("ohen").x + Z.x) / 2}%;top:${(R("ohen").y + Z.y) / 2}%">` : "") +
    (tady ? `<div class="figurka" style="left:${tady.x}%;top:${tady.y}%"></div>${p.postava ? `<img class="figurka-hrdina" src="img/postavy/${p.postava}-cela.webp" alt="" style="left:${tady.x}%;top:${tady.y}%">` : ""}` : "");
  if (tady) drawDragon($("#more .figurka"), p.skin);
  $("#mZpet").onclick = () => obrazovka("vesnice");
  $("#mList").onclick = () => { SND.click(); obrazovka("mapa"); };
  $("#more").onclick = e => {
    const m = e.target.closest("[data-misto]");
    if (m) { SND.click(); if (m.dataset.misto === "vesnice") return obrazovka("vesnice"); $("#mDetail").hidden = false; $("#mDetail").innerHTML = detailVeze(finale); return; }
    const b = e.target.closest("[data-r]"); if (!b) return; SND.click();
    $("#mDetail").hidden = false; $("#mDetail").innerHTML = detailKraje(p, REGIONS.find(x => x.id === b.dataset.r));
    $("#mDetail").scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
  $("#mDetail").onclick = e => { const b = e.target.closest("[data-trenink]"); if (b) obrazovka("vyprava", { trenink: b.dataset.trenink, lvl: +b.dataset.lvl || 0 }); };
};

/* sestavení výpravy */
function krokPro(p, id, lvl, hra) {
  const s = SOUND[id], L = s.levels[lvl - 1];
  return Object.assign({ id, lvl, game: hra || L.game, biome: BIOM[kraj(id).kind], tip: L.tip || s.tip }, L, hra ? { game: hra } : {});
}
function sestavVypravu(p) {
  // když dospělý vybral, co se má trénovat, výprava bere jen tyto hlásky
  const f = fokus(p), vybrane = s => !f.length || f.includes(s.id);
  let uci = SOUNDS.filter(s => maObsah(s.id) && stav(p, s.id) === "uci" && hratelnaUroven(p, s.id) >= 1);
  let mistri = SOUNDS.filter(s => maObsah(s.id) && stav(p, s.id) === "mistr");
  if (uci.some(vybrane) || mistri.some(vybrane)) { uci = uci.filter(vybrane); mistri = mistri.filter(vybrane); }
  const kroky = [{ game: Math.random() < 0.5 ? "dech" : "zrcadlo", rozcvicka: true }];
  let hl = uci.filter(s => s.id !== "VOK"); if (!hl.length) hl = uci;
  hl = hl.sort(() => Math.random() - 0.5).slice(0, 2);
  hl.forEach(s => kroky.push(krokPro(p, s.id, hratelnaUroven(p, s.id))));
  if (!hl.length && mistri.length) { hl = [nahoda(mistri)]; kroky.push(krokPro(p, hl[0].id, SOUND[hl[0].id].levels.length)); }
  if (mistri.length) { const m = nahoda(mistri); kroky.push(krokPro(p, m.id, Math.min(SOUND[m.id].levels.length, 3 + Math.floor(Math.random() * 3)))); }
  else { const o = uci.find(s => !hl.includes(s)); if (o) kroky.push(krokPro(p, o.id, hratelnaUroven(p, o.id))); else if (hl[0] && hratelnaUroven(p, hl[0].id) > 1) kroky.push(krokPro(p, hl[0].id, hratelnaUroven(p, hl[0].id) - 1));
    else if (hl[0]) { const lv = Math.max(hratelnaUroven(p, hl[0].id), 1), g = SOUND[hl[0].id].levels[lv - 1].game; kroky.push(krokPro(p, hl[0].id, lv, g === "krystal" ? "souboj" : g === "souboj" ? "krystal" : null)); } }
  if (hl[0]) { const lv = stav(p, hl[0].id) === "mistr" ? SOUND[hl[0].id].levels.length : Math.max(hratelnaUroven(p, hl[0].id), 1); kroky.push(Object.assign(krokPro(p, hl[0].id, lv), { game: "musle" })); }
  // delší výprava: další cvičení hlásek (střídá aktuální a předchozí úroveň, ať se opakuje i zvládnuté)
  const navic = { kratka: 0, delsi: 2, dlouha: 4 }[p.delkaVypravy] || 0;
  for (let k = 0; k < navic && uci.length; k++) {
    const s = uci[k % uci.length], lv = hratelnaUroven(p, s.id);
    let krok;
    if (k % 2 === 0) { // stejná úroveň, ale v jiné minihře (krystal ↔ souboj), ať se to neopakuje
      const g = SOUND[s.id].levels[lv - 1].game; krok = krokPro(p, s.id, lv, g === "krystal" ? "souboj" : g === "souboj" ? "krystal" : null);
    } else if (lv > 1) krok = krokPro(p, s.id, lv - 1); // opakování zvládnuté úrovně
    else krok = { game: k % 4 === 1 ? "zrcadlo" : "dech", rozcvicka: true };
    kroky.splice(kroky.length - (hl[0] ? 1 : 0), 0, krok);
  }
  if (navic >= 2) kroky.push({ game: kroky[0].game === "dech" ? "zrcadlo" : "dech", rozcvicka: true });
  if (kroky.length < 3) kroky.push({ game: kroky[0].game === "dech" ? "zrcadlo" : "dech", rozcvicka: true });
  return kroky;
}

/* výprava */
/* Návod před cvičením hlásky: jak se písmenko říká. Sova návod přečte, dítě si ho může pustit znovu,
   poslechnout si, jak hláska zní, a pak pokračuje do cvičení. U skupin (samohlásky, Ť Ď Ň) má každé písmenko svůj návod. */
function navodyHlasky(id) {
  const s = SOUND[id], prvni = (s.levels && s.levels[0] && s.levels[0].items) || [];
  const vlastni = prvni.filter(x => x[2]).map(x => ({ h: x[0], t: x[2] }));
  return vlastni.length ? vlastni : [{ h: s.label, t: s.tip }];
}
function navodHlasky(root, p, id) {
  return new Promise(hotovo => {
    const s = SOUND[id], n = navodyHlasky(id), vic = n.length > 1;
    let ted = 0;
    root.innerHTML = `<div class="panel stred navod">
      <h2>Jak se to říká: ${esc(s.name)}</h2>
      <div class="navod-pismena">${n.map((x, i) => `<button class="karta navod-p" data-p="${i}"><span class="w">${esc(x.h)}</span></button>`).join("")}</div>
      <p class="tip" id="navTip"></p>
      <div class="radek"><button class="btn ghost" id="navCti"><i class="ik ik-sova"></i> Přečti návod</button><button class="btn ghost" id="navZni"><i class="ik ik-ucho"></i> Jak to zní</button>${vic ? `<button class="btn" id="navDal">Další písmenko ▶</button>` : ""}</div>
      <p class="mala">Ukaž pusou, jak se hláska tvoří, a zkus ji spolu s dítětem. Pak se jde cvičit.</p>
      <button class="btn big green" id="navOk">Rozumím, jdeme cvičit ▶</button></div>`;
    // vybere písmenko, ukáže jeho návod a sova ho přečte
    const vyber = i => {
      ted = i;
      root.querySelectorAll(".navod-p").forEach((b, k) => b.classList.toggle("vybrane", k === i));
      root.querySelector("#navTip").innerHTML = `<i class="ik ik-sova"></i> ${esc(n[i].t)}`;
      const d = root.querySelector("#navDal"); if (d) d.hidden = i >= n.length - 1;
      Hlas.rekni(n[i].t, 0.85);
    };
    root.onclick = e => {
      const pis = e.target.closest("[data-p]");
      if (pis) vyber(+pis.dataset.p);
      else if (e.target.closest("#navCti")) Hlas.rekni(n[ted].t, 0.85);
      else if (e.target.closest("#navZni")) Hlas.rekni(n[ted].h, 0.6);
      else if (e.target.closest("#navDal")) vyber(Math.min(ted + 1, n.length - 1));
      else if (e.target.closest("#navOk")) { root.onclick = null; Hlas.zticha(); hotovo(); }
    };
    setTimeout(() => vyber(0), 300);
  });
}

OBR.vyprava = async arg => {
  const p = profil();
  const kroky = arg && arg.trenink ? [krokPro(p, arg.trenink, arg.lvl || Math.max(1, hratelnaUroven(p, arg.trenink)))] : sestavVypravu(p);
  const zpravy = [], vysvetleno = new Set(); let zisk = 0;
  V().innerHTML = `<section><div class="lista"><button class="btn ghost" id="xZpet">← Domů</button><h1 id="xNadpis"></h1><div class="kroky" id="xKroky"></div></div><div id="xHra"></div></section>`;
  $("#xZpet").onclick = () => obrazovka("vesnice");
  const kreslKroky = i => $("#xKroky").innerHTML = kroky.map((k, j) => `<i class="${j < i ? "ok" : j === i ? "ted" : ""}"></i>`).join("");
  const sm0 = p.smaragdy;
  for (let i = 0; i < kroky.length; i++) {
    const k = kroky[i]; kreslKroky(i);
    if (document.body.dataset.obr !== "vyprava") return;
    const nazev = NAZVY_HER[k.game] + (k.id ? " – " + SOUND[k.id].name : "");
    $("#xNadpis").textContent = nazev;
    const uvod = k.rozcvicka ? (k.game === "dech" ? "Nejdřív rozcvička: dračí dech rozfouká mlhu." : "Rozcvičíme pusu v Kouzelném zrcadle.")
      : k.game === "musle" ? "Kouzelná mušle si pamatuje hlas. Nahraj se a poslechni si, jak ti to jde."
      : `Letíme do kraje ${kraj(k.id).name}. ${k.game === "souboj" ? "Hlídá ho obluda – poraž ji správnými slabikami!" : k.game === "krystal" ? "Nabij krystal hlásky " + SOUND[k.id].label + "." : "Vrátíme obyvatelům slova."}`;
    await sova(uvod, null, "ukazuje");
    if (document.body.dataset.obr !== "vyprava") return;
    // pozadí kraje, do kterého se letí (jen když už má ilustraci)
    const kr = k.id ? kraj(k.id).id : null, b = document.body;
    if (kr && KRAJ_POZADI.includes(kr)) { b.style.setProperty("--kraj", `url(../img/kraje/${kr}.webp)`); b.classList.add("ma-kraj"); } // cesta v url() se počítá od css/style.css
    else { b.style.removeProperty("--kraj"); b.classList.remove("ma-kraj"); }
    // Než se hláska začne cvičit, nejdřív si vysvětlíme, jak se říká (jednou za výpravu u každé hlásky)
    if (k.id && !vysvetleno.has(k.id)) { vysvetleno.add(k.id); await navodHlasky($("#xHra"), p, k.id); if (document.body.dataset.obr !== "vyprava") return; }
    const v = await new Promise(ok => { uklid = HRY[k.game]($("#xHra"), Object.assign({ p }, k), ok); });
    ukliď();
    if (k.id && k.game !== "musle") zpravy.push(...zapisVysledek(p, k.id, k.lvl, v.ok, v.celkem));
    pripis(p, 5); hud();
  }
  kreslKroky(kroky.length);
  const d = den(p);
  if (!(arg && arg.trenink)) { d.vypravy++; pripis(p, 10); }
  uloz(); hud(); zisk = p.smaragdy - sm0;
  $("#xHra").innerHTML = `<div class="panel stred konec"><div class="konec-scena">${p.postava ? `<img class="hrdina-poza skok" src="img/postavy/${p.postava}-radost.webp" alt="">` : ""}<div class="art" id="xDrak"></div></div><h2>${arg && arg.trenink ? "Trénink hotový!" : "Výprava splněna!"}</h2><p class="velky">+${zisk} smaragdů ✨</p>
    ${d.vypravy === 2 && !(arg && arg.trenink) ? `<img class="truhla-velka" src="img/odmeny/truhla-otevrena.webp" alt=""><p class="velky">Dvě výpravy za den! Truhla je otevřená – běž za mámou nebo tátou pro odměnu.</p>` : ""}
    ${[...new Set(kroky.filter(k => k.id).map(k => k.id))].map(id => radekPostupu(p, id) ? `<div class="postup-konec"><b>${esc(SOUND[id].name)} – úroveň ${hratelnaUroven(p, id)}</b>${radekPostupu(p, id)}</div>` : "").join("")}
    <button class="btn big gold" id="xDomu">Domů do vesnice</button></div>`;
  drawDragon($("#xDrak"), p.skin); $("#xDrak").classList.add("radost"); SND.level(); jiskry($("#xDrak"), 24);
  $("#xDomu").onclick = () => obrazovka("vesnice");
  for (const z of zpravy) {
    if (z.typ === "uroven") await sova(`Úžasné! ${SOUND[z.id].name} jde tak dobře, že otevíráme další úroveň: ${SOUND[z.id].levels[z.lvl - 1].name}.`, null, "chvali");
    if (z.typ === "ceka") { const co = coOdemkne(p, z.id); await sova(`${SOUND[z.id].name} ti jde skvěle! Další úroveň se otevře, až zvládneš úroveň ${z.lvl} na ostrově ${co ? co.kraj.name : "před ním"}.`, null, "ukazuje"); }
    if (z.typ === "mistr") await sova(`Krystal ${SOUND[z.id].label} je skoro celý! Ať se podívá dospělý – potvrdí, že jsi Mistr.`, null, "chvali");
  }
};

/* Dračí obchod: za smaragdy barvy draka a doplňky */
OBR.obchod = () => {
  const p = profil(); p.koupeno = p.koupeno || ["zeleny"]; p.nosi = p.nosi || [];
  if (!p.koupeno.includes("zeleny")) p.koupeno.push("zeleny");
  const polozka = (id, z, druh) => {
    const ma = p.koupeno.includes(id), aktivni = druh === "barva" ? p.skin === id : p.nosi.includes(id);
    const nahled = druh === "barva" ? `img/draci/${id}-1.webp` : `img/odmeny/${id}.webp`;
    const tl = !ma ? `<button class="btn mini gold" data-koupit="${id}" ${p.smaragdy < z.price ? "disabled" : ""}>Koupit</button>`
      : druh === "barva" ? (aktivni ? `<button class="btn mini" disabled>Vybráno ✔</button>` : `<button class="btn mini" data-barva="${id}">Vybrat</button>`)
      : `<button class="btn mini ${aktivni ? "" : "ghost"}" data-nosit="${id}">${aktivni ? "Sundat" : "Nasadit"}</button>`;
    return `<div class="zbozi ${ma ? "ma" : ""}"><div class="nahled"><img src="${nahled}" alt=""></div><b>${esc(z.n)}</b>
      <span class="cena">${ma ? "máš" : `<i class="ik ik-smaragd"></i> ${z.price}`}</span>${tl}</div>`;
  };
  V().innerHTML = `<section class="obchod"><div class="lista"><button class="btn ghost" id="obZpet"><i class="ik ik-domov"></i> Vesnice</button><h1>Dračí obchod</h1><span class="chip"><i class="ik ik-smaragd"></i> ${p.smaragdy} smaragdů</span></div>
    <div class="art obchod-drak" id="obDrak"></div>
    <div class="panel"><h2>Barva draka</h2><div class="regal">${Object.entries(SKINS).map(([id, z]) => polozka(id, z, "barva")).join("")}</div></div>
    <div class="panel"><h2>Doplňky</h2><p class="mala">Drak může nosit víc doplňků najednou.</p><div class="regal">${Object.entries(ACCS).map(([id, z]) => polozka(id, z, "dopl")).join("")}</div></div>
  </section>`;
  drawDragon($("#obDrak"), p.skin);
  $("#obZpet").onclick = () => obrazovka("vesnice");
  V().onclick = e => {
    const k = e.target.closest("[data-koupit]"), b = e.target.closest("[data-barva]"), n = e.target.closest("[data-nosit]");
    if (k) { const id = k.dataset.koupit, z = SKINS[id] || ACCS[id]; if (p.smaragdy < z.price) return;
      p.smaragdy -= z.price; p.koupeno.push(id); if (SKINS[id]) p.skin = id; else p.nosi.push(id); SND.level(); uloz(); hud(); OBR.obchod(); jiskry($("#obDrak"), 20); }
    if (b) { p.skin = b.dataset.barva; SND.click(); uloz(); hud(); OBR.obchod(); }
    if (n) { const id = n.dataset.nosit; p.nosi = p.nosi.includes(id) ? p.nosi.filter(x => x !== id) : p.nosi.concat(id); SND.click(); uloz(); hud(); OBR.obchod(); }
  };
};

/* sbírka tvorů */
OBR.sbirka = () => {
  const p = profil();
  // tvorové na dvoustranách knihy: 6 na stránku, 12 na dvoustranu
  const vsichni = Object.keys(MONS).some(k => MONS[k].img) ? Object.keys(MONS).filter(k => MONS[k].img) : Object.keys(MONS), NA = 6, dvoustran = Math.max(1, Math.ceil(vsichni.length / (NA * 2)));
  let ds = 0;
  const tvor = k => `<div class="tvor ${p.chyceno[k] ? "" : "ne"}"><div class="art" data-m="${k}"></div><b>${p.chyceno[k] ? esc(MONS[k].n) : "???"}</b><small>${p.chyceno[k] ? "chycen " + p.chyceno[k] + "×" : "ještě nepotkán"}</small></div>`;
  V().innerHTML = `<section><div class="lista"><button class="btn ghost" id="sbZpet"><i class="ik ik-domov"></i> Vesnice</button><h1>Kniha tvorů</h1><span class="sb-pocet">Chyceno ${vsichni.filter(k => p.chyceno[k]).length} z ${vsichni.length}</span></div>
    <div class="kniha"><div class="strana l" id="sbL"></div><div class="strana p" id="sbP"></div>
    ${dvoustran > 1 ? '<button class="pl-sip vlevo" id="sbVlevo" aria-label="Předchozí stránky"><i class="ik ik-vlevo"></i></button><button class="pl-sip vpravo" id="sbVpravo" aria-label="Další stránky"><i class="ik ik-vpravo"></i></button>' : ""}</div></section>`;
  const kresli = () => {
    const z = ds * NA * 2;
    $("#sbL").innerHTML = vsichni.slice(z, z + NA).map(tvor).join("");
    $("#sbP").innerHTML = vsichni.slice(z + NA, z + NA * 2).map(tvor).join("");
    document.querySelectorAll(".kniha .tvor .art").forEach(a => drawMon(a, a.dataset.m, 0, !p.chyceno[a.dataset.m]));
    if ($("#sbVlevo")) { $("#sbVlevo").disabled = ds === 0; $("#sbVpravo").disabled = ds === dvoustran - 1; }
  };
  kresli();
  if ($("#sbVlevo")) { $("#sbVlevo").onclick = () => { ds--; SND.click(); kresli(); }; $("#sbVpravo").onclick = () => { ds++; SND.click(); kresli(); }; }
  $("#sbZpet").onclick = () => obrazovka("vesnice");
};

/* část pro rodiče */
let brana = false;
OBR.rodice = () => {
  const p = profil();
  if (!brana) {
    const a = 6 + Math.floor(Math.random() * 4), b = 3 + Math.floor(Math.random() * 6);
    V().innerHTML = `<section class="panel uzky stred"><h1>Jen pro dospělé</h1><p class="velky">Kolik je ${a} + ${b}?</p><input id="gIn" inputmode="numeric" autocomplete="off"><div class="radek"><button class="btn" id="gOk">Vstoupit</button><button class="btn ghost" id="gZpet">Zpět</button></div></section>`;
    const ok = () => { if (+$("#gIn").value === a + b) { brana = true; OBR.rodice(); } else { $("#gIn").value = ""; $("#gIn").placeholder = "Zkuste znovu"; } };
    $("#gOk").onclick = ok; $("#gIn").onkeydown = e => { if (e.key === "Enter") ok(); }; /* vrácené false by blokovalo psaní */ $("#gZpet").onclick = () => obrazovka(p ? "vesnice" : "profily");
    return;
  }
  if (!p) return obrazovka("profily");
  const stavy = { spi: "spí", uci: "učí se", mistr: "mistr", zapec: "zapečetěná" };
  const dnyH = {}; p.historie.forEach(h => { const k = h.d + "|" + h.id; dnyH[k] = dnyH[k] || { d: h.d, id: h.id, ok: 0, c: 0, lvl: h.lvl }; dnyH[k].ok += h.ok; dnyH[k].c += h.celkem; dnyH[k].lvl = h.lvl; });
  const radky = Object.values(dnyH).sort((x, y) => y.d.localeCompare(x.d)).slice(0, 40);
  V().innerHTML = `<section><div class="lista"><button class="btn ghost" id="rZpet">← Zpět do hry</button><h1>Pro rodiče – ${esc(p.jmeno)}</h1></div>
  <div class="rodice">
    <div class="panel"><h2>Hlásky</h2><p class="mala">Nastavte podle logopeda. Zapečetěné hlásky se nepoužijí ani ve slovech. Ostrovy bez obsahu se připravují.</p>
      <table class="tab"><thead><tr><th>Hláska</th><th>Stav</th><th>Úroveň</th><th></th></tr></thead><tbody>${SOUNDS.map(s => `<tr><td><b>${esc(s.label)}</b> <small>${esc(s.name)}</small></td>
      <td><select data-stav="${s.id}">${Object.keys(stavy).filter(k => maObsah(s.id) || k === "spi" || k === "zapec").map(k => `<option value="${k}" ${stav(p, s.id) === k ? "selected" : ""}>${stavy[k]}</option>`).join("")}</select></td>
      <td>${maObsah(s.id) ? `<select data-lvl="${s.id}">${Array.from({ length: s.levels.length }, (_, i) => i + 1).map(l => `<option ${uroven(p, s.id) === l ? "selected" : ""}>${l}</option>`).join("")}</select>` : "–"}</td>
      <td>${p.mistrKandidat[s.id] ? `<button class="btn mini gold" data-mistr="${s.id}">Potvrdit Mistra</button>` : ""}</td></tr>`).join("")}</tbody></table></div>
    <div class="panel"><h2>Co trénovat</h2>
      <p class="mala">Když dítě už základy umí, odemkněte vše a vyberte jen hlásky, které se mají cvičit – např. jen K. Vybraná hláska, která spí, se tím začne učit.</p>
      <div class="radek"><button class="btn gold" id="rOdemkni">🔓 Odemknout vše</button>${stav(p, "VOK") === "uci" ? '<button class="btn ghost" id="rZaklady">Samohlásky už umí (Mistr)</button>' : ""}</div>
      <p class="mala">Na výpravách trénovat:</p>
      <div class="volby" id="rFokus"><label class="chip"><input type="checkbox" data-fokus="" ${fokus(p).length ? "" : "checked"}> Vše, co se učí (automaticky)</label>${SOUNDS.filter(s => maObsah(s.id) && stav(p, s.id) !== "zapec").map(s => `<label class="chip"><input type="checkbox" data-fokus="${s.id}" ${fokus(p).includes(s.id) ? "checked" : ""}> ${esc(s.name)}</label>`).join("")}</div>
      <label class="chip"><input type="checkbox" id="rVolny" ${p.volnyVyber ? "checked" : ""}> Volný výběr úrovně na mapě (dítě si u ostrova vybere kteroukoli úroveň)</label>
      <p class="mala" id="rFokusMsg"></p></div>
    <div class="panel"><h2>Hrdina a pravidla</h2>
      <label>Jméno hrdiny<input id="rJm" value="${esc(p.jmeno)}" maxlength="16"></label>
      <label>Jméno draka<input id="rDr" value="${esc(p.drak)}" maxlength="14"></label>
      <label>Přísnost rozpoznávání slov<select id="rPr"><option value="mirna">mírná (doporučeno na začátek)</option><option value="stredni">střední</option><option value="prisna">přísná</option></select></label>
      <label>Citlivost foukání (Dračí dech)<select id="rDech"><option value="vysoka">vysoká – stačí jemný fouk (doporučeno)</option><option value="stredni">střední</option><option value="nizka">nízká – hlučná místnost</option></select></label>
      <label>Výprav za den<select id="rLimN"><option value="2">2 (doporučeno)</option><option value="3">3</option><option value="4">4</option><option value="0">bez omezení</option></select></label>
      <label>Délka jedné výpravy<select id="rDelka"><option value="kratka">krátká – asi 5 minut</option><option value="delsi">delší – asi 8 minut</option><option value="dlouha">dlouhá – asi 12 minut</option></select></label>
      <label class="chip"><input type="checkbox" id="rPost" ${p.postupne !== false ? "checked" : ""}> Postupné odemykání ostrovů (úroveň na dalším ostrově až po zvládnutí stejné úrovně na předchozím)</label>
      <div class="radek"><button class="btn" id="rUloz">Uložit</button><button class="btn ghost" id="rReset">Povolit ještě jednu výpravu dnes</button></div></div>
    <div class="panel"><h2>Dračí deník</h2><p class="mala">Úspěšnost = povedené pokusy / všechny pokusy. Úroveň se zvýší po 3 dnech s úspěšností aspoň 80 %.</p>
      <table class="tab"><thead><tr><th>Den</th><th>Hláska</th><th>Úroveň</th><th>Úspěšnost</th></tr></thead><tbody>${radky.map(r => `<tr><td>${r.d}</td><td>${esc(SOUND[r.id].label)}</td><td>${r.lvl}</td><td>${r.c ? Math.round(r.ok / r.c * 100) + " %" : "–"}</td></tr>`).join("") || `<tr><td colspan="4">Zatím žádné záznamy.</td></tr>`}</tbody></table>
      <h3>Nahrávky z Kouzelné mušle</h3><div id="rNahr" class="nahravky">Načítám…</div></div>
    <div class="panel"><h2>Záloha a další zařízení</h2><p class="mala">Zkopírujte kód a vložte ho na jiném zařízení (např. tabletu).</p>
      <textarea id="rExp" readonly></textarea><button class="btn ghost" id="rKop">Kopírovat kód</button>
      <textarea id="rImp" placeholder="Sem vložte kód z jiného zařízení"></textarea><button class="btn" id="rImpOk">Načíst kód</button><p class="mala" id="rImpMsg"></p></div>
    <div class="panel"><h2>Profily</h2><div class="radek"><button class="btn" id="rProf">Přepnout hrdinu</button><button class="btn ghost" id="rNovy">＋ Nový hrdina</button><button class="btn ghost" id="rSmaz">Smazat tento profil</button></div>
      <p class="mala">Hra doplňuje logopedickou péči, nenahrazuje ji. Obsah cvičení je návrh, který schvaluje logoped.</p></div>
  </div></section>`;
  $("#rPr").value = p.prisnost; $("#rLimN").value = String(limitVyprav(p)); $("#rDelka").value = p.delkaVypravy || "kratka"; $("#rDech").value = p.citlivostDechu || "vysoka";
  $("#rExp").value = exportKod(p);
  $("#rZpet").onclick = () => { brana = false; obrazovka("vesnice"); };
  $("#rOdemkni").onclick = () => { odemkniVse(p); OBR.rodice(); };
  if ($("#rZaklady")) $("#rZaklady").onclick = () => { p.hlasky.VOK = "mistr"; delete p.mistrKandidat.VOK; uloz(); OBR.rodice(); };
  $("#rFokus").onchange = e => {
    const c = e.target; if (!c.matches("[data-fokus]")) return;
    const id = c.dataset.fokus;
    if (!id) { p.fokus = []; }
    else {
      p.fokus = (p.fokus || []).filter(x => x !== id); if (c.checked) p.fokus.push(id);
      // vybraná spící hláska se začne učit
      if (c.checked && stav(p, id) === "spi") p.hlasky[id] = "uci";
    }
    uloz(); OBR.rodice();
    const f = fokus(p), zam = f.filter(x => stav(p, x) === "uci" && hratelnaUroven(p, x) === 0);
    $("#rFokusMsg").textContent = zam.length ? `Pozor: ${zam.map(x => SOUND[x].name).join(", ")} je kvůli postupnému odemykání zatím zamčená – vypněte ho dole nebo klikněte na Odemknout vše.` : f.length ? "Výpravy budou jen na: " + f.map(x => SOUND[x].name).join(", ") + " ✔" : "";
  };
  $("#rVolny").onchange = e => { p.volnyVyber = e.target.checked; uloz(); };
  document.querySelectorAll("[data-stav]").forEach(s => s.onchange = () => { p.hlasky[s.dataset.stav] = s.value; uloz(); });
  document.querySelectorAll("[data-lvl]").forEach(s => s.onchange = () => { p.uroven[s.dataset.lvl] = +s.value; p.dobreDny[s.dataset.lvl] = []; uloz(); });
  document.querySelectorAll("[data-mistr]").forEach(b => b.onclick = () => { p.hlasky[b.dataset.mistr] = "mistr"; delete p.mistrKandidat[b.dataset.mistr]; uloz(); OBR.rodice(); });
  $("#rUloz").onclick = e => { p.jmeno = $("#rJm").value.trim().slice(0, 16) || p.jmeno; p.drak = $("#rDr").value.trim().slice(0, 14); p.prisnost = $("#rPr").value; p.citlivostDechu = $("#rDech").value; p.limitVyprav = +$("#rLimN").value; p.limit = p.limitVyprav > 0; p.delkaVypravy = $("#rDelka").value; p.postupne = $("#rPost").checked; uloz(); hud(); e.target.textContent = "Uloženo ✔"; };
  $("#rReset").onclick = e => { const d = den(p); d.vypravy = Math.min(d.vypravy, 1); uloz(); e.target.textContent = "Hotovo ✔"; };
  $("#rKop").onclick = async e => { try { await navigator.clipboard.writeText($("#rExp").value); e.target.textContent = "Zkopírováno ✔"; } catch (x) { $("#rExp").select(); e.target.textContent = "Označeno – Ctrl+C"; } };
  $("#rImpOk").onclick = () => { try { const n = importKod($("#rImp").value); DB.aktivni = n.id; uloz(); $("#rImpMsg").textContent = "Načteno ✔"; hud(); } catch (x) { $("#rImpMsg").textContent = "Kód se nepodařilo přečíst."; } };
  $("#rProf").onclick = () => { brana = false; obrazovka("profily"); };
  $("#rNovy").onclick = () => { brana = false; obrazovka("novy"); };
  let smazat = false;
  $("#rSmaz").onclick = e => { if (!smazat) { smazat = true; e.target.textContent = "Opravdu smazat? Klikněte znovu"; return; } DB.profily = DB.profily.filter(x => x.id !== p.id); DB.aktivni = DB.profily[0] ? DB.profily[0].id : null; uloz(); brana = false; start(); };
  Nahravky.seznam(p.id).then(z => {
    $("#rNahr").innerHTML = z.length ? z.slice(0, 30).map((x, i) => `<button class="btn mini ghost" data-n="${i}">▶ ${esc(x.slovo)} <small>${new Date(x.cas).toLocaleDateString("cs-CZ")}</small></button>`).join("") : "Zatím žádné nahrávky.";
    $("#rNahr").onclick = e => { const b = e.target.closest("[data-n]"); if (b) Nahravac.pust(z[+b.dataset.n].blob); };
  }).catch(() => { $("#rNahr").textContent = "Nahrávky nejsou v tomto prohlížeči dostupné."; });
};

/* ---------- start ---------- */
function start() {
  const p = profil();
  if (!p) return obrazovka(DB.profily.length ? "profily" : "novy");
  if (!p.postava) return obrazovka("postava");
  if (!p.prolog) return obrazovka("prolog");
  obrazovka("vesnice");
}
nacti(); SND.mute = !DB.zvuk;
$("#uvodStart").onclick = () => { SND.ctx(); $("#uvod").hidden = true; Hlas.pripravit(); start(); };
}
