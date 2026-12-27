'use strict';
/* CutscenePlayer: scene animate dentro il gioco, guidate da una timeline. Non sa nulla del boss: la scena è un oggetto dati.

   IDLE --avvia()--> PLAYING --fine della timeline--> DONE
                        \--salta()--> SKIPPING (0,3 s, le bande si ritirano) --> DONE

   scena = {
     id, durata,
     tracce: { nome: [[t, valore, curva], ...] },        valori nel tempo; curva: 'lin' (se manca), 'io', 'su', 'giu'
     eventi: [{ t, stato(c), effetto(c) }, ...],         stato = cambia il gioco, vale anche saltando; effetto = suoni, scosse, polvere: saltando si perde
     prepara(c), passo(c, t, dt), fine(c, saltata),      inizio, ogni passo, stato finale (sempre)
     sotto(c, t), sopra(c, t), fuori(c, t, x, y), quadro(c, t)     stampa: pavimento, sopra gli attori, fuori dalla sala, testi
   }
   Tracce del quadro lette dal motore: bande e hud (0..1), camX e camY (pixel), barra (0..1).
   Mentre è attivo il gioco è fermo: passo() dà il tempo solo a lui, feritoGiocatore() non toglie vita, esegui() accetta solo il salto. */
const CutscenePlayer = {
  stato: 'IDLE', t: 0, scena: null, c: null, i: 0, fermo: 0, tenuto: 0, pronto: false, chiudeT: 0, da: null,
  TIENI: .45, CHIUDE: .3, ALTA: 24,
  CURVE: { lin: u => u, io: u => u * u * (3 - 2 * u), su: u => 1 - (1 - u) ** 3, giu: u => u * u * u },
  get attivo() { return (this.stato === 'PLAYING' || this.stato === 'SKIPPING') && !!G.room && G.room === this.c.R && G.stato !== 'morte'; },

  avvia(scena, c) { Object.assign(this, { stato: 'PLAYING', t: 0, scena, c, i: 0, fermo: 0, tenuto: 0, pronto: false, chiudeT: 0, da: null }); timbri = []; this.sciogli(); if (scena.prepara) scena.prepara(c); },
  /* niente comandi rimasti in coda: né all'inizio né alla fine */
  sciogli() { In.attB = In.agoB = In.scattoB = In.usaB = 0; In.att = false; },
  valore(n, t) { const K = this.scena.tracce[n]; if (!K) return 0; if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, x] = K[i - 1], [b, y, e] = K[i]; return x + (y - x) * this.CURVE[e || 'lin']((t - a) / (b - a)); } return K[K.length - 1][1]; },
  /* saltando, il quadro scivola da dove si trova alla posizione finale */
  v(n) { if (this.stato !== 'SKIPPING') return this.valore(n, this.t); return lerp(this.da[n] || 0, this.valore(n, this.scena.durata), this.CURVE.io(clamp(this.chiudeT / this.CHIUDE, 0, 1))); },
  arresta(s) { this.fermo = Math.max(this.fermo, s); },

  passo(dt) {
    if (this.stato === 'SKIPPING') { this.chiudeT += dt; fxPasso(dt); if (this.chiudeT >= this.CHIUDE) this.stato = 'DONE'; return; }
    // interact va tenuto; se era già premuto all'inizio, prima va rilasciato
    const giu = InputManager.attiva('interact') || InputManager.attivaPad('interact'); if (!giu) { this.pronto = true; this.tenuto = 0; } else if (this.pronto && (this.tenuto += dt) >= this.TIENI) { this.salta(); return; }
    this.t += dt; const c = this.c, E = this.scena.eventi; while (this.i < E.length && E[this.i].t <= this.t) { const e = E[this.i++]; if (e.stato) e.stato(c); if (e.effetto) e.effetto(c); }
    if (this.scena.passo) this.scena.passo(c, this.t, dt); if (this.fermo > 0) this.fermo -= dt; else fxPasso(dt);
    if (this.t >= this.scena.durata) { this.chiudi(false); this.stato = 'DONE'; }
  },
  chiudi(saltata) { const E = this.scena.eventi; while (this.i < E.length) { const e = E[this.i++]; if (e.stato) e.stato(this.c); } this.scena.fine(this.c, saltata); G.stop = 0; this.sciogli(); },
  salta() { if (this.stato !== 'PLAYING') return false; this.da = Object.fromEntries(Object.keys(this.scena.tracce).map(n => [n, this.valore(n, this.t)])); this.chiudi(true); this.stato = 'SKIPPING'; this.chiudeT = 0; AudioEngine.fx('timbro', .7); return true; },
  /* subito allo stato finale, senza quadro: per le prove e i bot */
  concludi() { if (this.stato === 'PLAYING') this.chiudi(true); if (this.stato !== 'IDLE') this.stato = 'DONE'; },
  annulla() { this.stato = 'IDLE'; this.scena = this.c = null; },

  /* ---------- stampa ---------- */
  cam() { return this.attivo ? [Math.round(this.v('camX')), Math.round(this.v('camY'))] : [0, 0]; },
  strato(n) { if (this.attivo && this.stato === 'PLAYING' && this.scena[n]) { mondo(); this.scena[n](this.c, this.t); tutto(); } },
  /* al posto della pagina dell'HUD: nero attorno alla sala, HUD che si dissolve, testi, bande, salto */
  cornice(R) {
    const [x, y] = this.cam(), hud = this.v('hud'), b = Math.round(this.ALTA * this.v('bande')), gioca = this.stato === 'PLAYING'; identita(); tutto(); box(0, 0, PW, 23 + y, C.k); box(0, 250 + y, PW, PH - 250 - y, C.k); box(0, 0, 76 + x, PH, C.k); box(476 + x, 0, 4 - x, PH, C.k);
    if (gioca && this.scena.fuori) this.scena.fuori(this.c, this.t, x, y);
    if (hud > 0) { const prima = foglio.slice(); pagina(R); identita(); tutto(); if (hud < 1) for (let j = 0, i = 0; j < PH; j++) for (let u = 0; u < PW; u++, i++) if (soglia(u, j) >= hud) foglio[i] = prima[i]; }
    if (gioca && this.scena.quadro) { identita(); this.scena.quadro(this.c, this.t); identita(); tutto(); }
    if (b < 1) return; box(0, 0, PW, b, C.k); box(0, b - 1, PW, 1, C.g); box(0, PH - b, PW, b, C.k); box(0, PH - b, PW, 1, C.g); if (gioca && G.stato === 'gioco') this.invito(PH - b);
  },
  invito(y) {
    const g = InputGlyph('pauseMenu'), i = InputGlyph('interact'), L = pezzi(i.codice ? 'scena.salta' : 'scena.saltaP', { tasto: i, pausa: g.codice ? g : glifoCodice('Escape') }), w = largoPezzi(L), x = PW - 8 - w; stampaPezzi(L, x, y + 8, C.w);
    if (this.tenuto > 0) { box(x, y + 4, w, 2, C.g); box(x, y + 4, Math.round(w * clamp(this.tenuto / this.TIENI, 0, 1)), 2, C.w); }
  },
  /* timbro a secco: carta bianca, lastra nera, poi il testo. Con "riduci flash" arriva già stampato */
  timbro(s, u, resta, cy) {
    if (u < 0 || u > resta) return; const k = largo(s, 2, 1) + 24 <= PW - 16 ? 2 : 1, w = largo(s, k, 1) + 24, h = 7 * k + 16, x = PW - w >> 1, y = cy - (h >> 1), f = ridotto() ? 9 : u; if (resta - u < .14) { const q = (resta - u) / .14; ritaglia(0, cy - Math.round(h / 2 * q), PW, Math.round(h * q)); }
    if (f < .06) { box(x - 3, y - 3, w + 6, h + 6, C.w); tutto(); return; } const neg = f < .13; box(x, y, w, h, neg ? C.k : C.w, C.k); if (!neg) box(x + 2, y + 2, w - 4, h - 4, null, C.k); testo(s, PW >> 1, y + 8, neg ? C.w : C.k, { k, al: 'c', gr: 1 }); tutto();
  }
};
