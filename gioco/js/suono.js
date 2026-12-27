'use strict';
/* Tutto il suono è sintetizzato: nessun file, nessuna licenza da tracciare. */
const Suono = {
  ctx: null, vol: { musica: 0.6, effetti: 0.8 }, atto: 0,
  avvia() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(c.destination);
    this.mus = c.createGain(); this.mus.connect(comp);
    this.sfx = c.createGain(); this.sfx.connect(comp);
    this.applica();
    const n = c.sampleRate, b = this.rumoreBuf = c.createBuffer(1, n, n), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // bordone: la sala macchine dietro il muro
    this.dr = [55, 55.4, 82.6].map((f, i) => { const o = c.createOscillator(); o.type = i === 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f; return o; });
    this.drF = c.createBiquadFilter(); this.drF.type = 'lowpass'; this.drF.frequency.value = 160; this.drF.Q.value = 2;
    this.drG = c.createGain(); this.drG.gain.value = 0.09;
    this.dr.forEach(o => { o.connect(this.drF); o.start(); }); this.drF.connect(this.drG); this.drG.connect(this.mus);
  },
  applica() { if (!this.ctx) return; this.mus.gain.value = this.vol.musica ** 2; this.sfx.gain.value = this.vol.effetti ** 2; },
  nota(f, dur, tipo = 'sine', g = 0.2, f2 = f, out = this.sfx, del = 0) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + del, o = c.createOscillator(), a = c.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(a); a.connect(out); o.start(t); o.stop(t + dur + 0.02);
  },
  rumore(dur, f, q = 1, g = 0.2, tipo = 'bandpass', f2 = f, out = this.sfx, del = 0) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + del, s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain();
    s.buffer = this.rumoreBuf; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2 !== f) b.frequency.exponentialRampToValueAtTime(f2, t + dur);
    a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(b); b.connect(a); a.connect(out); s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.02);
  },
  fx(n, v = 1) {
    if (!this.ctx) return; const r = 0.94 + Math.random() * 0.12;
    switch (n) {
      case 'fendente': this.rumore(0.13, 1500 * r, 1.2, 0.22, 'bandpass', 500); break;
      case 'fendente3': this.rumore(0.2, 1000 * r, 1, 0.34, 'bandpass', 240); break;
      case 'colpo': this.nota(170 * r, 0.1, 'square', 0.12, 70); this.rumore(0.06, 2400 * r, 1, 0.22); break;
      case 'critico': this.nota(240, 0.2, 'square', 0.18, 50); this.rumore(0.16, 900, 0.7, 0.4); break;
      case 'ago': this.nota(1700 * r, 0.12, 'triangle', 0.14, 2600); this.rumore(0.05, 5200, 2, 0.12); break;
      case 'punto': this.nota(520 * r * (1 + 0.18 * v), 0.24, 'triangle', 0.24); this.nota(1040 * r * (1 + 0.18 * v), 0.1, 'sine', 0.1); break;
      case 'vuotoago': this.nota(300, 0.05, 'square', 0.05); break;
      case 'serra': this.rumore(0.2, 500, 3, 0.35, 'bandpass', 4200); this.nota(180, 0.2, 'sawtooth', 0.09, 900); break;
      case 'schianto': this.nota(110, 0.36, 'sine', Math.min(0.75, 0.35 + v * 0.1), 34); this.rumore(0.2, 700, 0.6, Math.min(0.6, 0.25 + v * 0.08)); this.nota(90, 0.12, 'square', 0.14, 40); break;
      case 'scatto': this.rumore(0.16, 900 * r, 0.8, 0.2, 'bandpass', 2600); break;
      case 'ferita': this.nota(210, 0.26, 'sawtooth', 0.22, 60); this.rumore(0.14, 3000, 0.7, 0.25); break;
      case 'morte': this.rumore(0.3, 3200 * r, 0.8, 0.13, 'highpass', 1400); break;
      case 'sparo': this.nota(420 * r, 0.07, 'square', 0.06, 200); break;
      case 'allarme': this.nota(760, 0.08, 'square', 0.045); break;
      case 'timbro': this.nota(95, 0.2, 'sine', 0.5, 45); this.rumore(0.07, 1200, 1, 0.3); break;
      case 'pressa': this.nota(70, 0.6, 'sine', 0.8, 26); this.rumore(0.4, 320, 0.7, 0.6); this.nota(1300, 0.4, 'triangle', 0.05, 1240); break;
      case 'carta': this.rumore(0.3, 2600, 0.6, 0.2, 'bandpass', 5200); break;
      case 'scelta': this.nota(392, 0.14, 'triangle', 0.16); this.nota(587, 0.26, 'triangle', 0.16, 587, this.sfx, 0.08); break;
      case 'riuscita': [294, 392, 494, 587].forEach((f, i) => this.nota(f, 0.4, 'triangle', 0.15, f, this.sfx, i * 0.08)); this.nota(80, 0.4, 'sine', 0.5, 40); break;
      case 'porta': this.nota(130, 0.4, 'sawtooth', 0.08, 180); this.rumore(0.35, 400, 1, 0.22, 'bandpass', 900); break;
      case 'taglio': this.rumore(0.09, 6000, 4, 0.4); this.nota(1400, 0.12, 'triangle', 0.12, 300); break;
      case 'cura': [330, 440, 660].forEach((f, i) => this.nota(f, 0.3, 'sine', 0.13, f, this.sfx, i * 0.07)); break;
      case 'refuso': this.nota(98, 0.5, 'sawtooth', 0.13, 92); this.nota(104, 0.5, 'sawtooth', 0.13, 99); break;
      case 'fine': this.nota(150, 1.4, 'sawtooth', 0.16, 30); this.rumore(1.1, 1600, 0.6, 0.25, 'lowpass', 120); break;
      case 'grano': this.nota(1250 * r, 0.09, 'triangle', 0.13, 1700); this.nota(2500 * r, 0.05, 'square', 0.03); break;
      case 'acquisto': this.rumore(0.05, 2600, 2, 0.3); this.nota(520, 0.12, 'square', 0.07); this.nota(780, 0.22, 'square', 0.07, 780, this.sfx, 0.09); break;
      case 'scoppio': this.nota(150 * r, 0.22, 'sine', 0.4, 40); this.rumore(0.16, 700 * r, 0.8, 0.3, 'lowpass', 160); break;
      case 'ui': this.rumore(0.03, 3400, 2, 0.12); break;
    }
  },
  /* un sedicesimo della Cadenza; sat 0..1+ = quanto l'aria è satura */
  passo(n, sat, lotta) {
    if (!this.ctx) return; const s = n % 16, m = this.mus, base = [55, 49, 41.2][this.atto] || 55;
    if (s === 0 || s === 8) this.nota(74, 0.2, 'sine', 0.55, 36, m);
    if (s === 2 || s === 10) this.nota(62, 0.16, 'sine', 0.3, 34, m);
    if (lotta) {
      const tasti = [0x5552, 0x9249, 0xB6DB][this.atto] || 0x5552;
      if (tasti >> s & 1) this.rumore(0.025, 4200 + (s % 3) * 900, 3, 0.12, 'bandpass', undefined, m);
      if (s === 4 || s === 12) this.rumore(0.1, 1300, 0.8, 0.16, 'bandpass', 700, m);
      const riga = [1, 0, 0, 1.5, 0, 0, 1.19, 0, 1, 0, 1.335, 0, 0, 1.19, 0, 0.89][s];
      if (riga) this.nota(base * 2 * riga, 0.15, 'square', 0.05 + sat * 0.03, undefined, m);
      if (sat > 0.6 && s % 4 === 3) this.nota(base * 8 * (s === 7 ? 1.06 : 1), 0.07, 'square', 0.03, undefined, m);
    } else if (s === 6 && n % 32 < 16) this.nota(base * 4 * [1, 1.19, 1.5, 1.335][(n >> 5) % 4], 1.4, 'triangle', 0.07, undefined, m);
    this.drF.frequency.setTargetAtTime(140 + sat * 460 + (lotta ? 60 : 0), this.ctx.currentTime, 0.6);
    this.dr[0].frequency.setTargetAtTime(base, this.ctx.currentTime, 0.5); this.dr[1].frequency.setTargetAtTime(base * 1.007 + sat * 1.5, this.ctx.currentTime, 0.5);
    this.dr[2].frequency.setTargetAtTime(base * 1.5, this.ctx.currentTime, 0.5);
  }
};
