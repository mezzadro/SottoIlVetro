'use strict';
/* AudioEngine: tipografia meccanica lo-fi. Tutto è sintetizzato, nessun file.

   voci (max 16) -> bus effetti -----------------\
   battito, bordone -> bus cadenza -> attenua ----+-> vetro (passa-basso + eco corta) -> limiter -> tetto -> generale/muto -> uscita

   Uso:   AudioEngine.fx(nome, forza = 1, x)      x = posizione logica 0..1280, facoltativa
          AudioEngine.cadenza(sedicesimo, sat, lotta)
          AudioEngine.imposta({ generale, musica, effetti, muto })   valori 0..1 dei cursori */
const MAX_VOCI = 16;
const AudioEngine = {
  ctx: null, scarto: 0, atto: 0, voci: [], ultimi: {}, serieGrani: 0, tGrano: -9,
  liv: { generale: 0.8, musica: 0.6, effetti: 0.8, muto: false },

  /* ---------- avvio e uscita ---------- */
  avvia() {
    if (this.ctx) { if (this.ctx.state !== 'running' && !document.hidden) this.ctx.resume().catch(() => { }); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { this.costruisci(new AC({ latencyHint: 'interactive' })); this.ctx.resume().catch(() => { }); } catch (e) { this.ctx = null; /* niente scheda audio: si gioca in silenzio */ }
  },
  costruisci(c) {
    this.ctx = c; this.voci = []; this.ultimi = {}; const G1 = v => { const g = c.createGain(); g.gain.value = v; return g; };
    this.master = G1(0); this.master.connect(c.destination);
    // tetto: lineare fino a 0.6, poi piega dolcemente e non supera mai 0.89 (-1 dBFS)
    const tetto = c.createWaveShaper(); tetto.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 1024 - 1, a = Math.abs(x); return Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.29 * Math.tanh((a - 0.6) / 0.29)); }); tetto.connect(this.master);
    // il compressore dei browser aggiunge guadagno di compenso: "pre" lo riassorbe
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -12; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.14; lim.connect(tetto);
    const pre = G1(0.62); pre.connect(lim);
    const vetro = c.createBiquadFilter(); vetro.type = 'lowpass'; vetro.frequency.value = 7200; vetro.Q.value = 0.5; vetro.connect(pre);
    // eco di 9 ms: la lastra che vibra sopra la scena
    const eco = c.createDelay(0.05), rit = G1(0.28), umido = G1(0.16); eco.delayTime.value = 0.009; vetro.connect(eco); eco.connect(rit); rit.connect(eco); eco.connect(umido); umido.connect(pre);
    this.sfx = G1(0); this.sfx.connect(vetro); this.attenua = G1(1); this.attenua.connect(vetro); this.mus = G1(0); this.mus.connect(this.attenua);
    // rumore pieno e rumore "grana": campioni tenuti e quantizzati, da macchina a basso costo
    const n = c.sampleRate, buf = f => { const b = c.createBuffer(1, n, n), d = b.getChannelData(0); f(d); return b; };
    this.bianco = buf(d => { for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; });
    this.grana = buf(d => { let v = 0; const p = Math.max(1, Math.round(n / 9000)); for (let i = 0; i < n; i++) { if (i % p === 0) v = Math.round((Math.random() * 2 - 1) * 5) / 5; d[i] = v; } });
    this.scalini = Float32Array.from({ length: 1025 }, (_, i) => Math.round((i / 512 - 1) * 6) / 6);
    // bordone: la sala macchine dietro il muro
    this.drF = c.createBiquadFilter(); this.drF.type = 'lowpass'; this.drF.frequency.value = 130; this.drG = G1(0.05); this.drF.connect(this.drG); this.drG.connect(this.mus);
    this.dr = [55, 55.4].map(f => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(this.drF); o.start(); return o; });
    this.applica(true);
  },
  ora() { return this.ctx.currentTime + this.scarto; },
  imposta(o) { for (const k in this.liv) if (o[k] !== undefined) this.liv[k] = o[k]; this.applica(); },
  applica(subito) {
    if (!this.ctx) return; const l = this.liv, t = this.ora(), v = (g, x) => { if (subito) g.gain.value = x; else { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(x, t, 0.012); } };
    v(this.master, l.muto ? 0 : l.generale ** 2 * 1.25); v(this.mus, l.musica ** 2 * 1.6); v(this.sfx, l.effetti ** 2 * 1.25);
  },
  /* abbassa la Cadenza per un attimo, senza toccare il cursore del giocatore */
  abbassa(a, dur) { const g = this.attenua.gain, t = this.ora(); g.cancelScheduledValues(t); g.setTargetAtTime(a, t, 0.02); g.setTargetAtTime(1, t + dur, 0.35); },

  /* ---------- voci ---------- */
  /* una voce = un evento intero. Oltre il limite cede la meno importante; se la nuova vale meno di tutte, tace */
  voce(pri, forza, x) {
    const c = this.ctx, t = this.ora(); this.voci = this.voci.filter(v => v.fine > t);
    if (this.voci.length >= MAX_VOCI) { const v = this.voci.reduce((a, b) => b.pri < a.pri || b.pri === a.pri && b.t < a.t ? b : a); if (v.pri > pri) return null; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, 0.004); this.voci.splice(this.voci.indexOf(v), 1); }
    const g = c.createGain(); g.gain.value = forza * (0.9 + Math.random() * 0.2);
    if (x !== undefined && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.55, Math.min(0.55, (x - 736) / 520 * 0.55)); g.connect(p); p.connect(this.sfx); } else g.connect(this.sfx);
    const v = { g, t, fine: t, pri, out: g }; this.voci.push(v); return v;
  },
  /* inviluppo secco: 1 ms di attacco, poi caduta esponenziale. sgr = bit-crush (6 scalini) prima del volume */
  esce(v, nodo, t, dur, g, att, sgr) {
    const c = this.ctx, a = c.createGain(), pk = sgr ? 1 : g; a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(pk, t + att); a.gain.exponentialRampToValueAtTime(pk * 0.002, t + Math.max(dur, att + 0.005)); nodo.connect(a);
    if (sgr) { const w = c.createWaveShaper(), l = c.createGain(); w.curve = this.scalini; l.gain.value = g; a.connect(w); w.connect(l); l.connect(v.out); } else a.connect(v.out);
    v.fine = Math.max(v.fine, t + dur); return a;
  },
  osc(v, tipo, f, f2, dur, g, del = 0, o = {}) {
    const c = this.ctx, t = this.ora() + del, s = c.createOscillator(); s.type = tipo; s.frequency.setValueAtTime(f, t); if (f2 !== f) s.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + (o.scivola || dur));
    this.esce(v, s, t, dur, g, o.att || 0.001, o.sgr); s.start(t); s.stop(t + dur + 0.02);
  },
  rum(v, tipo, f, f2, q, dur, g, del = 0, o = {}) {
    const c = this.ctx, t = this.ora() + del, s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = o.grana ? this.grana : this.bianco; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2 !== f) b.frequency.exponentialRampToValueAtTime(f2, t + dur);
    s.connect(b); this.esce(v, b, t, dur, g, o.att || 0.001, o.sgr); s.start(t, Math.random() * 0.9); s.stop(t + dur + 0.02);
  },
  /* tasto di macchina da scrivere: scatto di rumore più un corpo quadro brevissimo */
  tic(v, f, g, del = 0) { this.rum(v, 'bandpass', f, f, 3, 0.018, g * 2.2, del); this.osc(v, 'square', f * 0.5, f * 0.42, 0.012, g * 0.35, del); },
  /* ottone o vetro: parziali non armoniche */
  metallo(v, f, dur, g, del = 0) { [[1, 1], [2.76, 0.45], [5.4, 0.2]].forEach(([m, a]) => { if (f * m < 9000) this.osc(v, 'triangle', f * m, f * m * 0.995, dur / Math.sqrt(m), g * a, del); }); },
  /* timbro a secco */
  battuta(v, g, del = 0) { this.osc(v, 'triangle', 150, 48, 0.13, g, del); this.rum(v, 'lowpass', 1500, 500, 0.7, 0.05, g * 0.9, del, { grana: true }); this.tic(v, 1900, g * 0.35, del); },

  /* ---------- libreria: [priorità, intervallo minimo in s, voci contemporanee, sintesi(E, v, r, forza)] ---------- */
  SFX: {
    // Legatore
    passo: [0, 0.09, 2, (E, v, r) => { E.rum(v, 'bandpass', 1500 * r * r, 1100, 2.2, 0.022, 0.16, 0, { grana: true }); E.osc(v, 'triangle', 190 * r, 120, 0.025, 0.06); }],
    scatto: [3, 0.05, 2, (E, v, r) => { E.rum(v, 'bandpass', 700 * r, 3200, 0.9, 0.17, 0.5, 0, { att: 0.03 }); E.metallo(v, 2100 * r, 0.09, 0.13, 0.15); E.tic(v, 3600, 0.12, 0.15); }],
    fendente: [1, 0.05, 2, (E, v, r) => E.rum(v, 'bandpass', 1500 * r, 600, 1.1, 0.1, 0.24, 0, { att: 0.012 })],
    fendente3: [2, 0.05, 2, (E, v, r) => E.rum(v, 'bandpass', 950 * r, 260, 1, 0.17, 0.42, 0, { att: 0.02 })],
    colpo: [2, 0.03, 3, (E, v, r) => { E.tic(v, 2100 * r, 0.16); E.osc(v, 'square', 240 * r, 120, 0.04, 0.09); }],
    ferita: [5, 0.1, 1, (E, v) => { E.abbassa(0.45, 0.25); E.osc(v, 'sawtooth', 230, 62, 0.24, 0.34, 0, { sgr: true }); E.rum(v, 'highpass', 2600, 1800, 0.7, 0.12, 0.3); E.metallo(v, 1320, 0.2, 0.12, 0.01); }],
    cura: [3, 0.15, 1, (E, v) => { E.osc(v, 'triangle', 330, 330, 0.2, 0.15); E.osc(v, 'triangle', 495, 495, 0.26, 0.15, 0.08); }],
    // assi
    inchiostro: [3, 0.045, 3, (E, v, r) => { E.rum(v, 'bandpass', 420 * r, 2300 * r, 2.2, 0.12, 2.6, 0, { att: 0.004 }); E.osc(v, 'sine', 380 * r, 1150 * r, 0.07, 0.17, 0.012); E.osc(v, 'sine', 560 * r, 1500 * r, 0.045, 0.11, 0.075); }],
    carta: [3, 0.045, 3, (E, v, r) => { E.rum(v, 'highpass', 4300 * r, 5200, 0.8, 0.028, 0.6); E.rum(v, 'highpass', 3700 * r, 5600, 0.8, 0.045, 0.75, 0.024, { att: 0.006 }); }],
    piombo: [3, 0.045, 3, (E, v, r) => { E.osc(v, 'sine', 160 * r, 45, 0.17, 0.72, 0, { scivola: 0.08 }); E.osc(v, 'triangle', 160 * r, 45, 0.1, 0.24, 0, { scivola: 0.06 }); E.rum(v, 'lowpass', 900, 260, 0.8, 0.06, 0.34, 0, { sgr: true, grana: true }); }],
    critico: [4, 0.08, 2, (E, v, r) => { E.metallo(v, 1480 * r, 0.16, 0.2); E.rum(v, 'bandpass', 2600, 700, 0.8, 0.09, 0.4, 0, { grana: true }); }],
    // filo
    ago: [2, 0.04, 2, (E, v, r) => { E.metallo(v, 2350 * r, 0.07, 0.2); E.rum(v, 'highpass', 3800, 5200, 0.7, 0.05, 0.14); }],
    punto: [3, 0.04, 3, (E, v, r, n) => { const k = Math.min(6, n); E.tic(v, 1700 + k * 220, 0.16); E.osc(v, 'triangle', 300 * 2 ** (k / 6), 290 * 2 ** (k / 6), 0.09, 0.26, 0.008); }],
    vuotoago: [2, 0.12, 1, (E, v) => { E.tic(v, 900, 0.13); E.tic(v, 700, 0.09, 0.05); }],
    serra: [4, 0.05, 1, (E, v) => { for (let i = 0; i < 5; i++) E.tic(v, 1100 + i * 430, 0.22 + i * 0.03, i * 0.022); E.rum(v, 'bandpass', 500, 3600, 2, 0.14, 1.7); E.osc(v, 'triangle', 210, 640, 0.13, 0.2); }],
    schianto: [5, 0.05, 2, (E, v, r, n) => { const k = Math.min(1, 0.45 + n * 0.11); E.osc(v, 'sine', 160 * r, 38, 0.3, 0.95 * k, 0, { scivola: 0.12 }); E.rum(v, 'lowpass', 1300, 240, 0.8, 0.14, 0.7 * k, 0, { sgr: true, grana: true }); for (let i = 0; i < Math.min(5, n); i++) E.tic(v, 2400 - i * 260, 0.1, 0.03 + i * 0.026); }],
    taglio: [4, 0.06, 2, (E, v) => { E.rum(v, 'highpass', 4200, 2600, 0.8, 0.06, 0.5); E.metallo(v, 1750, 0.13, 0.13); }],
    scoppio: [4, 0.04, 3, (E, v, r) => { E.rum(v, 'bandpass', 300 * r, 1700 * r, 2, 0.17, 0.95); E.osc(v, 'sine', 170 * r, 48, 0.18, 0.6); E.osc(v, 'sine', 300 * r, 900, 0.06, 0.16, 0.06); }],
    // nemici
    telegrafo: [6, 0.07, 2, (E, v) => { for (const d of [0, 0.068]) { E.osc(v, 'square', 1960, 1940, 0.042, 0.36, d); E.rum(v, 'bandpass', 3900, 3900, 4, 0.014, 0.9, d); } }],
    sparo: [1, 0.05, 2, (E, v, r) => { E.tic(v, 1300 * r, 0.24); E.rum(v, 'bandpass', 900 * r, 420, 1.2, 0.05, 0.32, 0, { grana: true }); }],
    morte: [3, 0.04, 3, (E, v, r) => { [2700, 1800, 1150].forEach((f, i) => E.tic(v, f * r, 0.26, i * 0.038)); E.rum(v, 'bandpass', 2600 * r, 700, 0.6, 0.3, 0.24, 0.1, { att: 0.05 }); }],
    vuoto: [4, 0.08, 2, (E, v, r) => { E.osc(v, 'triangle', 420 * r, 48, 0.42, 0.34); E.rum(v, 'lowpass', 900, 160, 0.7, 0.4, 0.22); }],
    refuso: [4, 0.12, 2, (E, v, r) => { [310, 1240, 175, 880, 233].forEach((f, i) => E.osc(v, 'square', f * r, f * (i % 2 ? 0.7 : 1.3), 0.026, 0.17, i * 0.027, { sgr: true })); E.rum(v, 'bandpass', 1500, 500, 1, 0.13, 0.3, 0.02, { grana: true, sgr: true }); }],
    pressa: [5, 0.1, 2, (E, v) => { E.osc(v, 'sine', 95, 30, 0.5, 1, 0, { scivola: 0.22 }); E.osc(v, 'triangle', 160, 45, 0.16, 0.4); E.rum(v, 'lowpass', 1100, 180, 0.8, 0.22, 0.75, 0, { sgr: true, grana: true }); E.rum(v, 'highpass', 2400, 3800, 0.6, 0.45, 0.13, 0.12, { att: 0.06 }); }],
    crollo: [6, 0.5, 1, (E, v) => { E.abbassa(0.1, 1.6); E.osc(v, 'sawtooth', 190, 28, 1.3, 0.4, 0, { sgr: true }); E.osc(v, 'sine', 90, 28, 0.9, 0.9); for (let i = 0; i < 9; i++) E.tic(v, 2300 - i * 190, 0.14, 0.05 + i * i * 0.014); E.rum(v, 'bandpass', 3200, 600, 0.6, 1.5, 0.36, 0.35, { att: 0.2 }); }],
    // Torchio-Autore: battuta a colonna, sfiato, lastra che si spezza, rullo, cambio fase, Bozza Aperta
    battuta: [6, 0.1, 2, (E, v, r) => { E.abbassa(0.5, 0.18); E.osc(v, 'sine', 120 * r, 28, 0.42, 1, 0, { scivola: 0.16 }); E.osc(v, 'square', 74, 40, 0.09, 0.22, 0, { sgr: true }); E.rum(v, 'lowpass', 1700, 200, 0.8, 0.18, 0.8, 0, { sgr: true, grana: true }); for (let i = 0; i < 4; i++) E.tic(v, 2500 - i * 330, 0.13, 0.07 + i * 0.03); }],
    vapore: [4, 0.12, 2, (E, v, r) => { E.rum(v, 'highpass', 5200 * r, 2300, 0.7, 0.62, 0.42, 0, { att: 0.02 }); E.rum(v, 'bandpass', 1500, 520, 1.4, 0.5, 0.34, 0.03, { att: 0.05 }); }],
    lastra: [6, 0.08, 2, (E, v, r) => { E.rum(v, 'highpass', 3000, 5600, 0.8, 0.09, 0.7); [2950, 2210, 1730, 1180].forEach((f, i) => E.metallo(v, f * r, 0.24, 0.17, i * 0.034)); E.osc(v, 'triangle', 260, 60, 0.18, 0.42); }],
    spazzola: [5, 0.2, 1, (E, v) => { E.rum(v, 'bandpass', 320, 900, 1.6, 1.15, 0.75, 0, { att: 0.08, grana: true }); for (let i = 0; i < 9; i++) E.tic(v, 720 + i % 2 * 180, 0.1, i * 0.12); }],
    fase: [7, 0.5, 1, (E, v) => { E.abbassa(0.2, 0.9); E.osc(v, 'sawtooth', 70, 210, 0.75, 0.3, 0, { sgr: true, att: 0.05 }); for (let i = 0; i < 6; i++) E.tic(v, 900 + i * 260, 0.18, i * 0.09); E.battuta(v, 1, 0.72); }],
    aperta: [6, 0.4, 1, (E, v) => { [247, 370, 494].forEach((f, i) => E.osc(v, 'triangle', f, f, 0.34, 0.24, i * 0.07)); E.rum(v, 'highpass', 4300, 2500, 0.7, 0.4, 0.3, 0.05, { att: 0.04 }); }],
    // scene del Torchio-Autore: portone, relè, carrello, motore in stallo, crollo della lamiera, accordo del Colophon, ultimo sfiato
    portone: [6, 0.4, 1, (E, v) => { E.rum(v, 'bandpass', 700, 2300, 1.4, 0.12, 0.7, 0, { att: 0.03, grana: true }); E.battuta(v, 1, 0.11); E.osc(v, 'sine', 88, 36, 0.3, 0.7, 0.11); E.rum(v, 'highpass', 5200, 2200, 0.7, 0.55, 0.4, 0.17, { att: 0.03 }); }],
    rele: [6, 0.08, 3, (E, v, r) => { E.tic(v, 1500 * r, 0.42); E.osc(v, 'square', 190, 120, 0.05, 0.26, 0.004, { sgr: true }); E.tic(v, 2700 * r, 0.2, 0.035); E.osc(v, 'triangle', 100, 100, 0.22, 0.1, 0.03); }],
    carrello: [5, 0.5, 1, (E, v) => { E.osc(v, 'sawtooth', 62, 84, 0.95, 0.24, 0, { sgr: true, att: 0.06 }); E.rum(v, 'bandpass', 480, 760, 2, 0.95, 0.5, 0, { att: 0.08, grana: true }); for (let i = 0; i < 9; i++) E.tic(v, 1050 + i % 2 * 240, 0.15, i * 0.1); }],
    stallo: [8, 0.5, 1, (E, v) => { E.abbassa(0.1, 1.5); E.battuta(v, 1); E.metallo(v, 610, 0.5, 0.3); E.osc(v, 'sawtooth', 150, 34, 1.25, 0.34, 0.14, { sgr: true, att: 0.03 }); for (let i = 0; i < 8; i++) E.tic(v, 1900 - i * 150, 0.2, 0.2 + i * i * 0.017); }],
    lamiera: [9, 0.5, 1, (E, v) => { E.abbassa(0.05, 1.6); E.osc(v, 'sine', 104, 26, 0.7, 1, 0, { scivola: 0.24 }); E.rum(v, 'lowpass', 1900, 170, 0.8, 0.4, 0.8, 0, { sgr: true, grana: true }); [410, 587, 790, 1130, 340].forEach((f, i) => E.metallo(v, f, 0.55, 0.17, 0.03 + i * 0.075)); for (let i = 0; i < 7; i++) E.tic(v, 2300 - i * 210, 0.15, 0.14 + i * i * 0.021); E.rum(v, 'bandpass', 3000, 700, 0.6, 1.3, 0.26, 0.3, { att: 0.2 }); }],
    /* freddo: quinte vuote e una seconda, senza terza */
    colophon: [8, 1, 1, (E, v) => { [220, 330, 440, 494, 660].forEach((f, i) => { E.osc(v, 'triangle', f, f, 1.5, 0.19 - i * 0.02, i * 0.06, { att: 0.05 }); E.osc(v, 'sine', f * 2.003, f * 2, 1.1, 0.05, i * 0.06, { att: 0.08 }); }); E.rum(v, 'highpass', 4200, 5400, 0.8, 0.5, 0.13, 0.1, { att: 0.2 }); }],
    sfiato: [6, 0.5, 1, (E, v) => { E.rum(v, 'highpass', 5600, 1500, 0.7, 0.95, 0.45, 0, { att: 0.03 }); E.rum(v, 'bandpass', 1300, 260, 1.2, 0.85, 0.32, 0.04, { att: 0.06 }); E.osc(v, 'sine', 74, 32, 0.7, 0.3); }],
    // economia
    granocade: [1, 0.05, 2, (E, v, r) => E.metallo(v, 1500 * r, 0.05, 0.07)],
    grano: [3, 0.025, 4, (E, v) => { const t = E.ora(); E.serieGrani = t - E.tGrano < 0.7 ? Math.min(12, E.serieGrani + 1) : 0; E.tGrano = t; const f = 1650 * 2 ** (E.serieGrani / 12); E.metallo(v, f, 0.1, 0.15); E.tic(v, 4200, 0.05); }],
    acquisto: [5, 0.2, 1, (E, v) => { for (let i = 0; i < 4; i++) E.tic(v, 1500 + i * 160, 0.12, i * 0.045); E.battuta(v, 0.85, 0.2); E.metallo(v, 1180, 0.3, 0.13, 0.27); }],
    timbro: [4, 0.06, 2, (E, v, r) => E.battuta(v, 0.62 * r)],
    /* Composizione, Bozza Riuscita: ottava e quinta vuote, poi il timbro a secco */
    sinergia: [6, 0.3, 1, (E, v) => { E.abbassa(0.35, 0.5); [220, 330, 440].forEach((f, i) => { E.osc(v, 'triangle', f, f, 0.42, 0.24 - i * 0.03, 0, { att: 0.003 }); E.osc(v, 'triangle', f * 1.004, f * 1.004, 0.36, 0.1); }); E.battuta(v, 0.9, 0.19); }],
    // stanze
    stanza: [5, 0.3, 1, (E, v) => { E.rum(v, 'bandpass', 1300, 3000, 5, 0.42, 0.75, 0, { att: 0.09 }); E.osc(v, 'sine', 1750, 2050, 0.4, 0.035, 0, { att: 0.12 }); E.osc(v, 'sine', 105, 48, 0.2, 0.6, 0.46); E.rum(v, 'lowpass', 1500, 400, 0.6, 0.15, 0.4, 0.44, { att: 0.015 }); }],
    porta: [3, 0.2, 1, (E, v) => { E.rum(v, 'bandpass', 420, 1000, 2, 0.28, 0.42, 0, { att: 0.05, grana: true }); E.battuta(v, 0.4, 0.27); }],
    rilegatura: [9, 1, 1, (E, v) => { E.abbassa(0, 2.6); E.osc(v, 'triangle', 520, 32, 0.62, 0.6); E.osc(v, 'sawtooth', 260, 24, 0.55, 0.28, 0, { sgr: true }); E.tic(v, 1700, 0.2); E.rum(v, 'bandpass', 2600, 500, 0.5, 1.5, 0.5, 0.42, { att: 0.28 }); }],
    // menu
    ui: [1, 0.03, 1, (E, v, r) => E.tic(v, 2500 * r, 0.1)],
    scelta: [3, 0.1, 1, (E, v) => { E.tic(v, 2100, 0.15); E.battuta(v, 0.4, 0.05); }]
  },
  fx(nome, forza = 1, x) {
    const c = this.ctx, d = this.SFX[nome]; if (!c || !d || this.liv.muto || c.state === 'suspended' && !this.prova) return false;
    const t = this.ora(), u = this.ultimi[nome] || (this.ultimi[nome] = []); while (u.length && u[0] < t - 0.12) u.shift(); if (u.length && (t - u[u.length - 1] < d[1] || u.length >= d[2] + 1)) return false;
    const conta = nome === 'punto' || nome === 'schianto', v = this.voce(d[0], conta ? 1 : forza, x); if (!v) return false; u.push(t); d[3](this, v, 0.94 + Math.random() * 0.12, forza); return true;
  },
  /* asse: 'ink' | 'carta' | 'piombo' */
  asse(a, forza = 1, x) { return this.fx(a === 'ink' ? 'inchiostro' : a, forza, x); },

  /* ---------- Cadenza: un sedicesimo per volta. Velocità dal gioco, peso e densità dalla saturazione ---------- */
  cadenza(n, sat, lotta) {
    const c = this.ctx; if (!c || this.liv.muto || c.state === 'suspended' && !this.prova) return; const s = n % 16, v = { out: this.mus, fine: 0 }, base = [55, 49, 41.2][this.atto] || 55, p = lotta ? 0.34 + 0.5 * sat : 0.16;
    const cuore = g => { this.osc(v, 'sine', 82, 38, 0.17, g); this.osc(v, 'triangle', 150, 62, 0.07, g * 0.35); };
    if (s % 8 === 0) cuore(p); if (s % 8 === 2 && lotta) cuore(p * 0.55);
    if (lotta) {
      if (sat > 0.6 && s % 8 === 4) cuore(p * 0.5); if (sat >= 1 && s % 8 === 6) cuore(p * 0.6);
      const tasti = [0x4040, 0x4844, 0x5254][this.atto] || 0x4040; if (tasti >> s & 1) this.tic(v, 1500 + s % 3 * 260, 0.05 + 0.07 * sat);
      if (sat > 0.45 && s === 12) this.rum(v, 'bandpass', 2400, 1200, 0.7, 0.16, 0.14 * sat, 0, { att: 0.03 });
    }
    const t = this.ora(); this.drF.frequency.setTargetAtTime(120 + sat * 260, t, 0.6); this.dr[0].frequency.setTargetAtTime(base, t, 0.5); this.dr[1].frequency.setTargetAtTime(base * 1.007 + sat * 1.5, t, 0.5);
  }
};
