// 8bitové zvuky a hudba přes Web Audio (bez souborů).
const SND = {
  ac: null, mute: false, musicOn: false, mt: null, step: 0,
  ctx() {
    try {
      this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)();
      if (this.ac.state === "suspended") this.ac.resume();
      return this.ac;
    } catch (e) { return null; }
  },
  beep(f, d = 0.09, type = "square", vol = 0.06, slide = 0) {
    if (this.mute) return;
    const ac = this.ctx(); if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, n);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), n + d);
    g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(0.0001, n + d);
    o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + d + 0.02);
  },
  tune(notes, gap = 110) { notes.forEach((f, i) => setTimeout(() => this.beep(f, 0.13), i * gap)); },
  click() { this.beep(660, 0.05); },
  shoot() { this.beep(300, 0.18, "sawtooth", 0.05, 500); },
  hit() { this.beep(880, 0.06); setTimeout(() => this.beep(1320, 0.08), 50); },
  coin() { this.tune([988, 1319], 70); },
  win() { this.tune([523, 659, 784, 1046, 784, 1046], 110); },
  level() { this.tune([392, 523, 659, 784, 1046, 1318], 90); },
  roar() { this.beep(160, 0.5, "sawtooth", 0.07, -90); },
  combo() { this.tune([784, 988, 1175, 1568], 60); },
  // jednoduchá smyčka – melodie v hertzích, 0 = pauza
  melody: [523, 0, 659, 784, 659, 0, 523, 0, 587, 0, 698, 880, 698, 0, 587, 0, 523, 659, 784, 1046, 784, 659, 523, 0, 494, 0, 587, 0, 523, 0, 0, 0],
  bass: [131, 131, 165, 165, 147, 147, 175, 175],
  music(on) {
    this.musicOn = on; clearInterval(this.mt); this.mt = null;
    if (!on) return;
    this.mt = setInterval(() => {
      if (this.mute) return;
      const f = this.melody[this.step % this.melody.length];
      if (f) this.beep(f, 0.16, "triangle", 0.035);
      if (this.step % 4 === 0) this.beep(this.bass[(this.step / 4) % this.bass.length], 0.3, "triangle", 0.04);
      this.step++;
    }, 200);
  }
};

function say(text) {
  try {
    const u = new SpeechSynthesisUtterance(text.replace(/-/g, ""));
    u.lang = "cs-CZ"; u.rate = 0.7;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) { /* hlas není k dispozici */ }
}
