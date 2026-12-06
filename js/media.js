// Mikrofon, rozpoznávání řeči, nahrávání, kamera a hlas sovy.

/* ---------- hlas sovy (předčítání) ---------- */
const Hlas = {
  hlas: null,
  pripravit() {
    try {
      // nejpřirozenější dostupný český hlas: neuronové (Edge „Online (Natural)“), pak vylepšené/prémiové (Mac, iPad), pak ostatní
      const cs = speechSynthesis.getVoices().filter(x => /^cs/i.test(x.lang));
      const skore = x => (/natural|online|neural/i.test(x.name) ? 40 : 0) + (/premium|prémiov/i.test(x.name) ? 30 : 0) + (/enhanced|vylepš/i.test(x.name) ? 20 : 0) + (/zuzana|vlasta/i.test(x.name) ? 5 : 0) + (x.localService ? 0 : 2);
      this.hlas = cs.sort((a, b) => skore(b) - skore(a))[0] || null;
    } catch (e) {}
  },
  rekni(text, rychlost) {
    if (!DB.hlasSovy) return;
    try {
      if (!this.hlas) this.pripravit();
      const u = new SpeechSynthesisUtterance(proHlas(text));
      u.lang = "cs-CZ"; u.rate = rychlost || 0.95; u.pitch = 1.0; // zvýšená výška hlasu zní strojově
      if (this.hlas) u.voice = this.hlas;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) {}
  },
  zticha() { try { speechSynthesis.cancel(); } catch (e) {} }
};
try { speechSynthesis.onvoiceschanged = () => Hlas.pripravit(); } catch (e) {}

// Úprava textu pro předčítání: slova psaná VELKÝMI písmeny (hlásky a slabiky na kartách: A, LÁ, BUM)
// převedeme na malá, jinak je syntéza čte jako „velké A“. Pomlčky mezi hláskami = krátká pauza.
function proHlas(text) {
  return String(text)
    .replace(/(\p{Lu})-(?=\p{Lu})/gu, "$1, ")
    .replace(/-/g, " ")
    .replace(/(?<!\p{L})\p{Lu}{1,5}(?!\p{L})/gu, s => s.toLowerCase());
}

/* ---------- porovnání slov ---------- */
function bezDiakritiky(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, ""); }
function norm(s) { return String(s).toLowerCase().replace(/[.,!?;:„“"'()-]/g, " ").replace(/\s+/g, " ").trim(); }
function lev(a, b) {
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
// Vrátí "ok", "skoro" (podezřelá záměna) nebo "ne". prisnost: mirna | stredni | prisna
function vyhodnot(slysel, cil, podezrele, prisnost) {
  const slova = slysel.map(norm).join(" ").split(" ");
  const c = norm(cil);
  const sus = (podezrele || []).map(norm);
  if (slysel.some(s => sus.some(x => norm(s).split(" ").includes(x)))) {
    if (!slysel.some(s => norm(s).split(" ").includes(c))) return "skoro";
  }
  if (slova.includes(c)) return "ok";
  if (prisnost === "prisna") return "ne";
  const cb = bezDiakritiky(c);
  const tol = prisnost === "mirna" ? (cb.length >= 4 ? 1 : 0) : (cb.length >= 6 ? 1 : 0);
  if (slova.some(w => bezDiakritiky(w) === cb || (tol && lev(bezDiakritiky(w), cb) <= tol))) return "ok";
  return "ne";
}

/* ---------- rozpoznávání řeči (Google v Chromu) ---------- */
const Rec = {
  umi: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
  poslouchej(ms) {
    return new Promise(ok => {
      const R = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!R) return ok({ chyba: "nepodporuje" });
      Hlas.zticha();
      const r = new R();
      r.lang = "cs-CZ"; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
      let hotovo = false, vysl = [];
      const konec = x => { if (hotovo) return; hotovo = true; clearTimeout(t); try { r.abort(); } catch (e) {} ok(x); };
      r.onresult = e => { for (const res of e.results) for (const a of res) vysl.push(a.transcript); konec({ slysel: vysl }); };
      r.onerror = e => konec({ chyba: e.error, slysel: vysl });
      r.onend = () => konec({ slysel: vysl });
      const t = setTimeout(() => konec({ slysel: vysl }), ms || 6000);
      try { r.start(); } catch (e) { konec({ chyba: "start" }); }
    });
  }
};

/* ---------- mikrofon: hlasitost (dech, hlas) ---------- */
const Mic = {
  stream: null, ctx: null, an: null, buf: null,
  async zapni() {
    if (this.an) return true;
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = this.ctx.createMediaStreamSource(this.stream);
      this.an = this.ctx.createAnalyser(); this.an.fftSize = 1024;
      this.buf = new Float32Array(this.an.fftSize);
      src.connect(this.an);
      return true;
    } catch (e) { return false; }
  },
  hlasitost() {
    if (!this.an) return 0;
    this.an.getFloatTimeDomainData(this.buf);
    let s = 0; for (const v of this.buf) s += v * v;
    return Math.sqrt(s / this.buf.length);
  },
  vypni() {
    try { this.stream && this.stream.getTracks().forEach(t => t.stop()); } catch (e) {}
    try { this.ctx && this.ctx.close(); } catch (e) {}
    this.stream = this.ctx = this.an = null;
  }
};

/* ---------- nahrávání ---------- */
const Nahravac = {
  async nahraj(ms) {
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(st); const kusy = [];
      mr.ondataavailable = e => kusy.push(e.data);
      const hotovo = new Promise(ok => { mr.onstop = () => { st.getTracks().forEach(t => t.stop()); ok(new Blob(kusy, { type: mr.mimeType || "audio/webm" })); }; });
      mr.start(); setTimeout(() => { try { mr.stop(); } catch (e) {} }, ms || 3500);
      return await hotovo;
    } catch (e) { return null; }
  },
  pust(blob) { try { const a = new Audio(URL.createObjectURL(blob)); a.play(); return a; } catch (e) { return null; } }
};

/* ---------- kamera (Kouzelné zrcadlo) ---------- */
const Kamera = {
  stream: null,
  async zapni(video) {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      video.srcObject = this.stream; await video.play(); return true;
    } catch (e) { return false; }
  },
  vypni() { try { this.stream && this.stream.getTracks().forEach(t => t.stop()); } catch (e) {} this.stream = null; }
};
function vypniVse() { Mic.vypni(); Kamera.vypni(); Hlas.zticha(); }
