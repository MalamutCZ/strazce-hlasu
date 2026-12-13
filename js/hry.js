// Minihry. Každá hra: hra(root, cfg, done) → vrací funkci na úklid.
// cfg: { p: profil, id: hláska, lvl, items | words | sentences, tip }  done({ ok, celkem })

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nahodne = (a, n) => a.slice().sort(() => Math.random() - 0.5).slice(0, n);
const cekej = ms => new Promise(r => setTimeout(r, ms));

function jiskry(el, n) {
  const r = el.getBoundingClientRect();
  for (let i = 0; i < (n || 14); i++) {
    const s = document.createElement("i"); s.className = "jiskra";
    s.style.left = (r.left + r.width / 2 + scrollX) + "px"; s.style.top = (r.top + r.height / 2 + scrollY) + "px";
    s.style.setProperty("--x", (Math.random() * 220 - 110) + "px"); s.style.setProperty("--y", (Math.random() * -180 - 20) + "px");
    s.style.background = ["#ffd23f", "#5ef2c0", "#ff9a3c", "#9be7ff"][i % 4];
    document.body.appendChild(s); setTimeout(() => s.remove(), 1000);
  }
}
function pochvala() { return SCENES.praise[Math.floor(Math.random() * SCENES.praise.length)]; }
function rodicTlacitka(skryt) {
  return `<div class="rodic ${skryt ? "skryte" : ""}"><span>Dospělý:</span><button class="btn mini green" data-r="ok">👍 Povedlo se</button><button class="btn mini ghost" data-r="znovu">🔁 Ještě jednou</button></div>`;
}

/* ---------- Dračí dech ---------- */
// obrázek vybrané hlavní postavy v póze (cela, mluvi, fouka, radost, bezi); bez postavy prázdný
function hrdinaPoza(p, poza, cls = "") {
  return p && p.postava ? `<img class="hrdina-poza ${cls}" data-postava="${p.postava}" src="img/postavy/${p.postava}-${poza}.webp" alt="" draggable="false">` : "";
}
function hrdinaNastav(root, poza) {
  root.querySelectorAll(".hrdina-poza").forEach(i => { const s = `img/postavy/${i.dataset.postava}-${poza}.webp`; if (!i.src.endsWith(s)) i.src = s; });
}
// krátká radost hrdiny po správné odpovědi, pak zpět do výchozí pózy
function hrdinaRadost(root, zpet) {
  hrdinaNastav(root, "radost"); root.querySelectorAll(".hrdina-poza").forEach(i => { i.classList.remove("skok"); void i.offsetWidth; i.classList.add("skok"); });
  setTimeout(() => hrdinaNastav(root, zpet), 1200);
}

function hraDech(root, cfg, done) {
  // opak = kolikrát se má foukat, cil = kolik sekund foukání (sčítá se, krátké fouky se počítají)
  const opak = cfg.opak || 3, cil = cfg.cil || 2;
  // citlivost: základ prahu nad hlukem místnosti a jeho meze (RMS signálu mikrofonu)
  const CITL = { vysoka: [0.004, 0.006, 0.03], stredni: [0.01, 0.012, 0.05], nizka: [0.02, 0.025, 0.08] };
  const [zaklad, min, max] = CITL[cfg.p.citlivostDechu] || CITL.vysoka;
  root.innerHTML = `<div class="hra dech">
    <div class="scena dech-scena"><div class="mlha" id="mlha"></div>${hrdinaPoza(cfg.p, "cela", "v-dechu")}<div class="art hrdina ${cfg.vejce ? "vejce" : ""}" id="dHero"></div><img class="vitr-obr" src="img/hry/vitr.webp" alt=""><div class="lucerna" id="luc"><img class="luc-zhasla" src="img/hry/lucerna.webp" alt=""><img class="luc-sviti" src="img/hry/lucerna-sviti.webp" alt="lucerna"></div></div>
    <div class="ukazatel"><i id="dBar"></i></div>
    <p class="velky" id="dTxt">Lehni si, ruce na bříško. Až budeš připravený, klepni na Start.</p>
    <div class="radek"><button class="btn big" id="dStart">▶ Start</button><button class="btn ghost" id="dDrz" hidden>Dospělý: drž, když dítě fouká</button></div>
    <div class="hladina" id="dHlad" hidden title="Síla foukání (čárka = potřebná síla)"><i id="dLvl"></i><b id="dPrah"></b></div>
    <p class="mala" id="dInfo"></p></div>`;
  const hero = root.querySelector("#dHero");
  if (cfg.vejce) drawEgg(hero); else drawDragon(hero, cfg.p.skin);
  let hotovo = 0, nas = 0, prah = min, bezi = false, raf = 0, drzi = false, posl = performance.now(), naposledy = -1, hladina = 0;
  const txt = root.querySelector("#dTxt"), bar = root.querySelector("#dBar"), lvl = root.querySelector("#dLvl");
  const MERITKO = max * 2; // šířka ukazatele síly
  const krok = t => {
    const dt = Math.min(0.1, (t - posl) / 1000); posl = t;
    const h = Mic.hlasitost(); hladina = Math.max(h, hladina * 0.85); // vyhlazení, ať ukazatel neskáče
    if (h > prah) naposledy = t;
    // krátké přerušení (do 0,3 s) foukání nepřeruší
    const fouka = drzi || (naposledy > 0 && t - naposledy < 300);
    lvl.style.width = Math.min(100, hladina / MERITKO * 100) + "%";
    root.querySelector(".dech-scena").classList.toggle("fouka", fouka); hero.classList.toggle("fouka", fouka); hrdinaNastav(root, fouka ? "fouka" : "cela");
    if (fouka) nas += dt; // postup se neztrácí, když se dítě nadechne
    bar.style.width = Math.min(100, nas / cil * 100) + "%";
    root.querySelector("#mlha").style.opacity = String(1 - (hotovo + Math.min(1, nas / cil)) / opak);
    if (nas >= cil) {
      hotovo++; nas = 0; naposledy = -1; SND.win(); jiskry(hero); root.querySelector("#luc").classList.add("sviti");
      if (hotovo >= opak) { bezi = false; hero.classList.remove("fouka"); txt.textContent = cfg.vejce ? "Vejce praská!" : "Mlha je pryč! " + pochvala(); setTimeout(() => done({ ok: opak, celkem: opak }), 1400); return; }
      if (cfg.vejce) drawEgg(hero, true);
      txt.textContent = `Výborně! Nádech do bříška… a ještě jednou foukej. (${hotovo + 1}/${opak})`;
    }
    if (bezi) raf = requestAnimationFrame(krok);
  };
  root.querySelector("#dStart").onclick = async () => {
    root.querySelector("#dStart").hidden = true; txt.textContent = "Chvilku ticho, poslouchám…";
    const ok = await Mic.zapni();
    if (ok) {
      // hluk místnosti: průměr měření, ne nejvyšší špička (jedno ťuknutí nezvedne práh)
      const m = []; for (let i = 0; i < 14; i++) { m.push(Mic.hlasitost()); await cekej(60); }
      m.sort((a, b) => a - b); const hluk = m[Math.floor(m.length * 0.75)];
      prah = Math.min(max, Math.max(min, hluk * 1.5 + zaklad));
      root.querySelector("#dHlad").hidden = false;
      root.querySelector("#dPrah").style.left = Math.min(100, prah / MERITKO * 100) + "%";
    } else {
      root.querySelector("#dInfo").textContent = "Mikrofon není povolený – dospělý drží tlačítko, když dítě fouká.";
    }
    root.querySelector("#dDrz").hidden = false;
    txt.textContent = `Nádech do bříška… a foukej jako drak! (1/${opak})`;
    bezi = true; posl = performance.now(); raf = requestAnimationFrame(krok);
  };
  const drz = root.querySelector("#dDrz");
  drz.onpointerdown = () => { drzi = true; }; drz.onpointerup = drz.onpointerleave = drz.onpointercancel = () => { drzi = false; };
  return () => { bezi = false; cancelAnimationFrame(raf); Mic.vypni(); };
}

/* ---------- Kouzelné zrcadlo ---------- */
function hraZrcadlo(root, cfg, done) {
  const cviky = nahodne(ZRCADLO, cfg.pocet || 4);
  root.innerHTML = `<div class="hra zrcadlo">
    <div class="ram"><video id="zVid" playsinline muted></video><img class="ram-obr" src="img/hry/ram.webp" alt=""><div class="bez-kamery" id="zBez"><i class="ik ik-zrcatko"></i> Vezmi si opravdové zrcátko</div></div>
    <div class="cvik"><div class="ico" id="zIco"></div><p class="velky" id="zTxt"></p><div class="odpocet" id="zOdp"></div>
    <button class="btn big" id="zGo">▶ Začít</button></div></div>`;
  const vid = root.querySelector("#zVid");
  Kamera.zapni(vid).then(ok => { root.querySelector("#zBez").hidden = ok; vid.hidden = !ok; });
  let i = 0, tm = 0;
  const ukaz = () => { const c = cviky[i]; const ic = root.querySelector("#zIco"); ic.classList.toggle("anim", !!c.anim); if (c.anim === "jazyk-nahoru") ic.innerHTML = jazykNahoruSVG(); else ic.textContent = c.ico; root.querySelector("#zTxt").textContent = `${i + 1}/${cviky.length}: ${c.t}`; Hlas.rekni(c.t); root.querySelector("#zOdp").textContent = ""; root.querySelector("#zGo").hidden = false; };
  root.querySelector("#zGo").onclick = () => {
    root.querySelector("#zGo").hidden = true;
    let s = cviky[i].s; const o = root.querySelector("#zOdp");
    o.textContent = s; SND.click();
    tm = setInterval(() => {
      s--; if (s > 0) o.textContent = s; else o.innerHTML = '<i class="ik ik-fajfka"></i>';
      if (s > 0) SND.beep(500, 0.05); else {
        clearInterval(tm); SND.coin(); jiskry(o, 8); i++;
        if (i >= cviky.length) setTimeout(() => done({ ok: cviky.length, celkem: cviky.length }), 900);
        else setTimeout(ukaz, 900);
      }
    }, 1000);
  };
  ukaz();
  return () => { clearInterval(tm); Kamera.vypni(); };
}

/* ---------- Krystal hlásky a Souboj (potvrzuje dospělý) ---------- */
function hraKarty(root, cfg, done) {
  const souboj = cfg.game === "souboj";
  const items = cfg.items.filter(x => slovoPovoleno(cfg.p, x[0]));
  const max = items.reduce((a, x) => a + x[1], 0);
  let hp = max, ok = 0, znovu = 0, i = 0, n = 0;
  // tvor do souboje: malovaný tvor ostrova (přednostně ještě nechycený), jinak původní obluda hlásky
  const mon = (() => {
    const kr = SOUND[cfg.id].region, tv = Object.keys((typeof TVOROVE_KRAJE !== "undefined" && TVOROVE_KRAJE[kr]) || {});
    if (!tv.length) return MONS[SOUND[cfg.id].monster] ? SOUND[cfg.id].monster : "lavoun";
    const nove = tv.filter(t => !(cfg.p.chyceno || {})[t]);
    const z = nove.length ? nove : tv; return z[Math.floor(Math.random() * z.length)];
  })();
  root.innerHTML = `<div class="hra karty">
    ${souboj ? `<div class="arena" id="kAr"><div class="deco">${arenaSVG(cfg.biome || "forest")}</div>${hrdinaPoza(cfg.p, "mluvi", "v-arene")}<div class="art hrdina" id="kHero"></div><div class="foe" id="kFoe"><b>${esc(MONS[mon].n)}</b><div class="srdce" id="kHp"></div><div class="art" id="kMon"></div></div></div>`
      : `<div class="krystal-scena"><div class="krystal" id="kKr"><img class="kr-spi" src="img/hry/krystal-spi.webp" alt=""><img class="kr-zije" id="kFill" src="img/hry/krystal-spi.webp" alt=""><img class="kr-ulomky" src="img/hry/ulomky.webp" alt=""><span class="${SOUND[cfg.id].label.length > 3 ? "dlouhy" : ""}">${esc(SOUND[cfg.id].label)}</span></div>${hrdinaPoza(cfg.p, "mluvi", "u-krystalu")}<div class="art hrdina maly" id="kHero"></div></div>`}
    <p class="tip"><i class="ik ik-sova"></i> ${esc(cfg.tip || SOUND[cfg.id].tip)}</p>
    <div class="karta" id="kKarta"><span class="w" id="kW"></span><span class="tecky" id="kT"></span></div>
    <div class="radek"><button class="btn ghost" id="kPosl"><i class="ik ik-ucho"></i> Poslechni</button><button class="btn ghost" id="kNahr"><i class="ik ik-mikrofon"></i> Nahraj se</button></div>
    ${rodicTlacitka()}</div>`;
  drawDragon(root.querySelector("#kHero"), cfg.p.skin);
  if (souboj) drawMon(root.querySelector("#kMon"), mon);
  const srdce = () => { if (!souboj) return; const c = Math.min(max, 8), f = hp / max * c; root.querySelector("#kHp").innerHTML = Array.from({ length: c }, (_, k) => heartSVG(Math.max(0, Math.min(1, f - k)))).join(""); };
  // Nápověda patří k právě cvičené hlásce: položka může mít vlastní návod (3. prvek), jinak platí návod úrovně.
  // Na začátku nové hlásky sova návod nahlas přečte (u první karty vždy).
  const navod = it => it[2] || cfg.tip || SOUND[cfg.id].tip;
  let rekla = -1;
  const kreslit = () => {
    const it = items[i];
    root.querySelector("#kW").textContent = it[0];
    root.querySelector(".tip").innerHTML = `<i class="ik ik-sova"></i> ${esc(navod(it))}`;
    if (n === 0 && rekla !== i && (it[2] || i === 0)) { rekla = i; setTimeout(() => Hlas.rekni(navod(it), 0.85), 350); }
    root.querySelector("#kT").innerHTML = Array.from({ length: it[1] }, (_, k) => `<i class="${k < n ? "on" : ""}"></i>`).join("");
    if (!souboj) root.querySelector("#kFill").style.clipPath = `inset(${100 - ok / max * 100}% 0 0 0)`;
    srdce();
  };
  const strela = () => {
    const ar = root.querySelector("#kAr"), A = ar.getBoundingClientRect(), h = root.querySelector("#kHero").getBoundingClientRect(), f = root.querySelector("#kMon").getBoundingClientRect();
    const b = document.createElement("div"); b.className = "koule"; const x0 = h.right - A.left - 30, y0 = h.top - A.top + h.height * 0.4;
    b.style.left = x0 + "px"; b.style.top = y0 + "px"; ar.appendChild(b); SND.shoot();
    root.querySelector("#kHero").classList.add("fouka"); setTimeout(() => root.querySelector("#kHero").classList.remove("fouka"), 400); hrdinaRadost(root, "mluvi");
    b.animate([{ transform: "translate(0,0) scale(.6)" }, { transform: `translate(${f.left - A.left + f.width / 2 - x0}px,${f.top - A.top + f.height / 2 - y0}px) scale(1.2)` }], { duration: 380, easing: "ease-in" }).onfinish = () => {
      b.remove(); SND.hit(); const fo = root.querySelector("#kFoe"); fo.classList.remove("zasah"); void fo.offsetWidth; fo.classList.add("zasah"); srdce();
    };
  };
  root.querySelector("#kPosl").onclick = () => items[i] && Hlas.rekni(items[i][0], 0.7);
  root.querySelector("#kNahr").onclick = async e => {
    const b = e.currentTarget; b.disabled = true; b.innerHTML = '<i class="ik ik-nahrava"></i> Nahrávám…';
    const blob = await Nahravac.nahraj(3000); b.innerHTML = '<i class="ik ik-mikrofon"></i> Nahraj se'; b.disabled = false;
    if (blob) Nahravac.pust(blob);
  };
  let konec = false;
  root.querySelector(".rodic").onclick = e => {
    const r = e.target.closest("[data-r]"); if (!r || konec) return;
    if (r.dataset.r === "znovu") { znovu++; Hlas.rekni("Zkus to ještě jednou. " + (items[i] && items[i][2] ? items[i][2] : "")); root.querySelector("#kKarta").classList.add("tres"); setTimeout(() => root.querySelector("#kKarta").classList.remove("tres"), 400); return; }
    ok++; n++; hp--; pripis(cfg.p, 1); SND.coin(); jiskry(root.querySelector("#kKarta"), 8);
    if (souboj) strela();
    if (n >= items[i][1]) { i++; n = 0; }
    if (i >= items.length) {
      konec = true; Hlas.rekni(pochvala());
      root.querySelector("#kT").innerHTML = ""; root.querySelector("#kW").innerHTML = '<i class="ik ik-fajfka"></i>';
      if (!souboj) root.querySelector("#kFill").style.clipPath = "inset(0 0 0 0)"; srdce();
      if (souboj) { root.querySelector("#kFoe").classList.add("pryc"); cfg.p.chyceno[mon] = (cfg.p.chyceno[mon] || 0) + 1; uloz(); }
      else root.querySelector("#kKr").classList.add("plny");
      setTimeout(() => done({ ok, celkem: ok + znovu }), 1500); return;
    }
    kreslit();
  };
  kreslit();
  return () => {};
}

/* ---------- Kouzelná slova a věty (rozpoznávání řeči) ---------- */
// Slova úrovně: vlastní slova (s obrázkem) + slova ze slovníku hlásky podle pozice (cfg.pool).
// Výběr 5 slov na kolo je náhodný, takže větší zásoba = víc různého trénování.
function slovaKroku(cfg) {
  const z = (cfg.words || []).slice(), bylo = new Set(z.map(w => w[0].toLowerCase())), b = (typeof SLOVNIK !== "undefined" && SLOVNIK[cfg.id]) || {};
  (cfg.pool || []).forEach(k => (b[k] || []).forEach(w => { const c = w.toLowerCase(); if (!bylo.has(c)) { bylo.add(c); z.push([w, ""]); } }));
  return z;
}
function hraSlova(root, cfg, done) {
  const vety = cfg.game === "vety";
  let zdroj = vety ? cfg.sentences.map(s => ({ t: s[0], klic: s[1], obr: s[2] })) : slovaKroku(cfg).map(w => ({ t: w[0], obr: w[1] || "💬", sus: (cfg.sus || {})[w[0]] || [] }));
  // „Co je na obrázku?“ jde jen u slov, která mají obrázek
  if (!vety && cfg.rezim === "pojmenuj") zdroj = zdroj.filter(x => SLOVA_OBR[x.t] || x.obr !== "💬");
  const ukoly = nahodne(zdroj.filter(x => slovoPovoleno(cfg.p, x.t)), vety ? 3 : 5);
  let i = 0, pokus = 0, ok = 0, chyb = 0;
  root.innerHTML = `<div class="hra slova">
    <div class="slova-scena">${hrdinaPoza(cfg.p, "mluvi")}<div class="obrazek" id="sObr"></div></div>
    <p class="velky" id="sTxt"></p>
    <div class="radek"><button class="btn ghost" id="sPosl"><i class="ik ik-ucho"></i> Poslechni</button><button class="btn big mikro" id="sMic"><i class="ik ik-mikrofon"></i> Řekni to</button></div>
    <p class="mala" id="sSlysel"></p>
    ${rodicTlacitka(Rec.umi)}</div>`;
  const ukaz = () => {
    const u = ukoly[i]; pokus = 0;
    { const so = root.querySelector("#sObr"), f = !vety && SLOVA_OBR[u.t]; if (f) so.innerHTML = `<img class="obr-slova" src="img/slova/${f}.webp" alt="${esc(u.t)}">`; else so.textContent = u.obr; }
    root.querySelector("#sTxt").textContent = vety ? u.t : (cfg.rezim === "pojmenuj" ? "Co je na obrázku?" : u.t);
    root.querySelector("#sSlysel").textContent = "";
    root.querySelector(".rodic").classList.toggle("skryte", Rec.umi);
    setTimeout(() => Hlas.rekni(vety ? "Řekni: " + u.t : (cfg.rezim === "pojmenuj" ? "Co je na obrázku?" : "Řekni: " + u.t), 0.85), 300);
  };
  const dalsi = uspech => {
    if (uspech) { ok++; pripis(cfg.p, 1); SND.win(); hrdinaRadost(root, "mluvi"); jiskry(root.querySelector("#sObr"), 16); root.querySelector("#sObr").classList.add("ozilo"); Hlas.rekni(pochvala()); }
    else chyb++;
    setTimeout(() => {
      root.querySelector("#sObr").classList.remove("ozilo"); i++;
      if (i >= ukoly.length) done({ ok, celkem: ok + chyb }); else ukaz();
    }, 1300);
  };
  root.querySelector("#sPosl").onclick = () => Hlas.rekni(ukoly[i].t, 0.75);
  root.querySelector("#sMic").onclick = async e => {
    const b = e.currentTarget; if (!Rec.umi) { root.querySelector("#sSlysel").textContent = "Tento prohlížeč neumí rozpoznávat řeč – potvrzuje dospělý."; return; }
    b.disabled = true; b.classList.add("posloucham"); b.innerHTML = '<i class="ik ik-nahrava"></i> Poslouchám…';
    const r = await Rec.poslouchej(vety ? 7000 : 5000);
    b.disabled = false; b.classList.remove("posloucham"); b.innerHTML = '<i class="ik ik-mikrofon"></i> Řekni to';
    const u = ukoly[i], sl = r.slysel || [];
    root.querySelector("#sSlysel").textContent = sl.length ? "Slyšela jsem: " + sl.slice(0, 3).join(" / ") : (r.chyba === "not-allowed" ? "Mikrofon není povolený." : "Nic jsem neslyšela.");
    let v;
    if (vety) { const res = u.klic.map(k => vyhodnot(sl, k, [], cfg.p.prisnost)); v = res.every(x => x === "ok") ? "ok" : res.some(x => x === "ok") ? "skoro" : "ne"; }
    else v = vyhodnot(sl, u.t, u.sus, cfg.p.prisnost);
    if (v === "ok") return dalsi(true);
    pokus++;
    if (v === "skoro") Hlas.rekni("Skoro! Ještě jednou. " + (SOUND[cfg.id].tip || ""));
    else Hlas.rekni(pokus >= 2 ? "Zkusíme to s tatínkem nebo maminkou." : "Ještě jednou, poslouchám.");
    if (pokus >= 2) root.querySelector(".rodic").classList.remove("skryte");
  };
  root.querySelector(".rodic").onclick = e => { const r = e.target.closest("[data-r]"); if (!r) return; if (r.dataset.r === "ok") dalsi(true); else { pokus++; Hlas.rekni("Zkus to ještě jednou."); if (pokus >= 3) dalsi(false); } };
  if (!ukoly.length) { setTimeout(() => done({ ok: 0, celkem: 0 }), 10); return () => {}; }
  ukaz();
  return () => {};
}

/* ---------- Kouzelná mušle (nahraj a poslechni si) ---------- */
function hraMusle(root, cfg, done) {
  const zdroj = (cfg.words ? slovaKroku(cfg) : cfg.items || []).map(x => x[0]).filter(t => slovoPovoleno(cfg.p, t));
  const slova = nahodne(zdroj, 2);
  let i = 0, posledni = null, ok = 0;
  root.innerHTML = `<div class="hra musle">
    <div class="slova-scena">${hrdinaPoza(cfg.p, "mluvi")}<div class="musle-ico"><img id="mMusle" src="img/hry/musle.webp" alt="mušle"></div></div><p class="velky" id="mTxt"></p>
    <div class="radek"><button class="btn ghost" id="mVzor"><i class="ik ik-ucho"></i> Vzor</button><button class="btn big" id="mNahr"><i class="ik ik-mikrofon"></i> Nahraj se</button><button class="btn ghost" id="mPust" disabled><i class="ik ik-musle"></i> Poslechni sebe</button></div>
    ${rodicTlacitka()}</div>`;
  const ukaz = () => { root.querySelector("#mTxt").textContent = `Řekni do mušle: ${slova[i]}`; root.querySelector("#mPust").disabled = true; posledni = null; Hlas.rekni("Řekni do mušle: " + slova[i], 0.85); };
  root.querySelector("#mVzor").onclick = () => Hlas.rekni(slova[i], 0.7);
  root.querySelector("#mNahr").onclick = async e => {
    const b = e.currentTarget; b.disabled = true; b.innerHTML = '<i class="ik ik-nahrava"></i> Nahrávám…'; root.querySelector("#mMusle").src = "img/hry/musle-posloucha.webp";
    posledni = await Nahravac.nahraj(3500); root.querySelector("#mMusle").src = "img/hry/musle.webp"; b.disabled = false; b.innerHTML = '<i class="ik ik-mikrofon"></i> Nahraj se';
    if (posledni) { root.querySelector("#mPust").disabled = false; await cekej(200); Hlas.rekni(slova[i], 0.7); await cekej(1300); Nahravac.pust(posledni); }
    else root.querySelector("#mTxt").textContent = "Mikrofon není povolený.";
  };
  root.querySelector("#mPust").onclick = () => posledni && Nahravac.pust(posledni);
  root.querySelector(".rodic").onclick = async e => {
    const r = e.target.closest("[data-r]"); if (!r) return;
    if (r.dataset.r === "znovu") { ukaz(); return; }
    ok++; pripis(cfg.p, 2); SND.coin();
    // nahrávku uložíme pro rodiče na pozadí – chyba ukládání nesmí zastavit hru
    if (posledni) { try { Nahravky.uloz({ id: "n" + Date.now(), profil: cfg.p.id, slovo: slova[i], hlaska: cfg.id, cas: Date.now(), blob: posledni }).catch(() => {}); } catch (x) {} }
    i++; if (i >= slova.length) done({ ok, celkem: ok }); else ukaz();
  };
  if (!slova.length) { setTimeout(() => done({ ok: 0, celkem: 0 }), 10); return () => {}; }
  ukaz();
  return () => {};
}

const HRY = { dech: hraDech, zrcadlo: hraZrcadlo, krystal: hraKarty, souboj: hraKarty, slova: hraSlova, vety: hraSlova, musle: hraMusle };
const NAZVY_HER = { dech: "Dračí dech", zrcadlo: "Kouzelné zrcadlo", krystal: "Krystal hlásky", souboj: "Souboj s obludou", slova: "Kouzelná slova", vety: "Trubadúrova věta", musle: "Kouzelná mušle" };
