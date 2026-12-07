// audio.js — every sound is synthesized with WebAudio. No audio files.
export class Sounds {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }

  tone(freq, dur, type = "sine", vol = 0.12, when = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }

  noise(dur, vol, freq = 1200) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass"; f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(ctx.destination);
    src.start();
  }

  pass() { this.tone(520, 0.07, "triangle", 0.08); }
  shoot() { this.noise(0.18, 0.22, 900); this.tone(180, 0.12, "sine", 0.16); }
  kick() { this.tone(120, 0.09, "sine", 0.18); }
  click() { this.tone(660, 0.05, "square", 0.05); }
  whistle(times = 1) {
    for (let i = 0; i < times; i++) {
      this.tone(2350, 0.28, "square", 0.06, i * 0.36);
      this.tone(2480, 0.28, "square", 0.04, i * 0.36);
    }
  }
  cheer() {
    this.noise(1.6, 0.3, 1000);
    this.noise(1.2, 0.2, 2400);
    this.tone(523, 0.4, "triangle", 0.06, 0.1);
    this.tone(659, 0.4, "triangle", 0.06, 0.2);
  }
}
