'use strict';
/* Macchina-Autore dell'atto I: Il Torchio-Autore (Linotype Mk.IV), Sala delle Matrici.
   Simulazione in alto, stampa in basso. I numeri stanno in torchio-config.js.

   scena intro > intro > [giro della fase] > ... > cambio > [giro della fase dopo] ...
   giro 1: colonna > giu > rullo > colonna > giu > raffredda
   giro 2: croce > pesante > colonna > giu > raffredda        (più i Correttori)
   giro 3: (rapida > giu > vapore) x 3 > aperta               (più il perimetro che si stringe)
   vita a zero > sconfitta (scena) > vintoBoss: bottino e porte. Le scene stanno in torchio-scene.js.
   "cambio" può interrompere solo uno stato in cui la macchina è a terra: giu, raffredda, aperta. */
const LETTERE = { I: '111010010010111', L: '100100100100111', T: '111010010010010', H: '101101111101101', E: '111100110100111', F: '111100110100100', C: '111100100100111', U: '101101101101111' };
const Torchio = {
  cfg: TORCHIO_CFG,
  aTerra: ['giu', 'raffredda', 'aperta'],

  /* ---------- contratto della configurazione ---------- */
  valida(c) {
    const E = [], no = (v, s) => { if (!v) E.push(s); }, num = v => typeof v === 'number' && isFinite(v), forma = (a, b, p) => { for (const k in a) { if (['correttori', 'aperta', 'perimetro'].includes(k)) continue; if (b === undefined || b === null || b[k] === undefined) E.push(p + k + ': manca'); else if (num(a[k])) no(num(b[k]) && b[k] >= 0, p + k + ': serve un numero da 0 in su'); else if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) forma(a[k], b[k], p + k + '.'); } };
    if (!c || typeof c !== 'object') return ['serve un oggetto']; forma(TORCHIO_CFG, c, ''); if (E.length) return E;
    if (!Array.isArray(c.fasi) || c.fasi.length !== 3) return ['fasi: ne servono tre'];
    c.fasi.forEach((f, i) => { const n = 'fasi.' + i; if (!Array.isArray(f.giro) || !f.giro.length) { E.push(n + '.giro: manca'); return; } no(f.da > f.a, n + ': "da" deve superare "a"'); no(i === 0 ? f.da === 1 : f.da <= c.fasi[i - 1].a, n + '.da: oltre la soglia della fase prima'); for (const s of f.giro) no(this.stati[s] && !['intro', 'cambio', 'giu', 'aperta'].includes(s), n + '.giro: stato ignoto ' + s); if (f.giro.includes('colonna')) no(Array.isArray(f.corsie) && f.corsie.length && f.corsie.every(q => q === 1 || q === 2), n + '.corsie: 1 o 2'); no(f.aperta || f.giro.some(s => ['colonna', 'rapida', 'raffredda'].includes(s)), n + ': la macchina non scende mai'); }); no(c.fasi[2].a === 0, 'fasi.2.a: deve essere 0');
    for (const k in c.telegrafo) no(c.telegrafo[k] >= 1 && c.telegrafo[k] <= 1.3, 'telegrafo.' + k + ': fra 1.0 e 1.3'); for (const k of ['arresto', 'arrestoLastra']) no(c.colpo[k] >= .045 && c.colpo[k] <= .07, 'colpo.' + k + ': fra 0.045 e 0.070');
    no(c.vita > 0, 'vita: sopra 0'); no(Array.isArray(c.arena.coperture), 'arena.coperture: serve un elenco'); return E;
  },
  configura(j) { let c; try { c = typeof j === 'string' ? JSON.parse(j) : JSON.parse(JSON.stringify(j)); } catch (e) { return ['JSON non valido: ' + e.message]; } const E = this.valida(c); if (!E.length) { this.cfg = c; BOSS.torchio.hp = c.vita; } return E; },
  esporta() { return JSON.stringify(this.cfg, null, 2); },

  /* ---------- arena ---------- */
  qui: R => !!(R && R.boss && R.boss.tipo === 'torchio'),
  crea(b, R) {
    const K = this.cfg; Object.assign(b, { w: K.corpo.w, h: K.corpo.h, y: AY0 + 150, z: 150, inv: true, fase: 0, i: 0, giri: 0, nCol: 0, scudo: K.scudo.max, scudoT: 0, vuln: 1, diario: ['intro'] });
    R.tipo = 'matrici'; Object.assign(R, { rullo: null, vapori: [], fissi: [], margini: [null, null, null, null] }); this.ricomponi(R);
  },
  fase(b) { return this.cfg.fasi[b.fase]; },
  /* tre colonne e quattro margini, ricavati dal perimetro del momento */
  colonne() { const w = B.x1 - B.x0, m = this.cfg.arena.margine * w / (AX1 - AX0), c = (w - 4 * m) / 3; return [0, 1, 2].map(i => ({ x0: B.x0 + m + i * (c + m), x1: B.x0 + (i + 1) * (c + m), cx: B.x0 + m + i * (c + m) + c / 2, w: c })); },
  margini() { const C3 = this.colonne(); return [[B.x0, C3[0].x0], [C3[0].x1, C3[1].x0], [C3[1].x1, C3[2].x0], [C3[2].x1, B.x1]]; },
  corsia(x) { const C3 = this.colonne(); return C3.reduce((m, c, i) => Math.abs(c.cx - x) < Math.abs(C3[m].cx - x) ? i : m, 0); },
  ricomponi(R) { const A = this.cfg.arena; R.ost = R.ost.filter(o => !o.cop); A.coperture.forEach(([x, y], i) => { R.ost.push({ x: AX0 + x - 40, y: AY0 + y - 20, w: 80, h: 40, tipo: 'blocco', cop: true, vita: A.vitaCopertura, seme: i * 5 + 2, vx: 0, vy: 0, lancio: false, flash: 0 }); }); this.contieni(R); },
  contieni(R) { for (const o of R.ost) if (o.cop) { o.x = clamp(o.x, B.x0, B.x1 - o.w); o.y = clamp(o.y, B.y0 + 10, B.y1 - o.h); } },
  urta(R, o, n) { o.vita -= n; o.flash = .12; const x = o.x + o.w / 2, y = o.y + o.h / 2; cenere(x, y, o.vita > 0 ? 8 : 24, 'g'); if (o.vita > 0) return; R.ost = R.ost.filter(q => q !== o); FX({ k: 'blocchi', x, y, r: 60, t: .3 }); AudioEngine.fx('lastra', .7, x); },
  /* il terzo colpo spinge un Blocco di Composizione; con il Piombo lo lancia */
  spingi(o, a) { const K = this.cfg, pb = conta('piombo') > 0, v = pb ? K.assi.piombo.lancio : K.spinta, oriz = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)); o.vx = oriz ? Math.sign(Math.cos(a)) * v : 0; o.vy = oriz ? 0 : Math.sign(Math.sin(a)) * v; o.lancio = pb; o.flash = .1; AudioEngine.asse('piombo', .9, o.x); },
  muoviCoperture(R, b, dt) {
    for (const o of R.ost.slice()) {
      if (!o.cop) continue; o.flash -= dt; if (!o.vx && !o.vy) continue; const x = o.x, y = o.y; o.x += o.vx * dt; o.y += o.vy * dt; const f = Math.exp(-(o.lancio ? 1.6 : 5) * dt); o.vx *= f; o.vy *= f; const ferma = () => { o.x = x; o.y = y; o.vx = o.vy = 0; }, tocca = q => o.x < q.x + q.w && o.x + o.w > q.x && o.y < q.y + q.h && o.y + o.h > q.y;
      if (b && !b.inv && tocca({ x: b.x - b.w / 2, y: b.y - b.h / 2, w: b.w, h: b.h })) { if (o.lancio) { this.urta(R, o, 9); this.stordisci(b); ferisci(b, this.cfg.assi.piombo.danno, { ang: 0 }); G.stop = this.cfg.colpo.arresto; scuoti(8); } else ferma(); continue; }
      if (R.ost.some(q => q !== o && q.tipo !== 'piatto' && tocca(q)) || o.x < B.x0 || o.x + o.w > B.x1 || o.y < B.y0 + 10 || o.y + o.h > B.y1) { ferma(); continue; }
      if (o.lancio) for (const e of R.nem.slice()) if (!e.boss && e.st !== 'nasce' && tocca({ x: e.x - e.r, y: e.y - e.r, w: e.r * 2, h: e.r * 2 }) && (e.bloT0 || 0) < G.t) { e.bloT0 = G.t + .5; ferisci(e, 20, { ang: Math.atan2(o.vy, o.vx), kb: 300 }); }
      if (Math.hypot(o.vx, o.vy) < 24) o.vx = o.vy = 0;
    }
  },

  /* ---------- lastra e danni: ferisci() passa da qui prima di togliere vita ---------- */
  subisce(b, dmg, o = {}) {
    if (b.passa) return 0; const K = this.cfg, F = this.fase(b);
    if (o.terzo && conta('piombo') > 0) this.stordisci(b);
    if (b.scudo > 0 && b.st !== 'aperta') { const a = Math.min(b.scudo, dmg); b.scudo -= a; dmg -= a; if (!o.dot) b.scudoT = K.scudo.attesa; if (b.scudo <= 0) this.rompiLastra(b); }
    if (b.fase < 2 && b.hp - dmg < b.max * F.a) { b.passa = true; return Math.max(0, b.hp - b.max * K.fasi[b.fase + 1].da); }
    return dmg;
  },
  rompiLastra(b) { b.scudo = 0; b.scudoT = this.cfg.scudo.attesa; b.flash = .16; G.stop = this.cfg.colpo.arrestoLastra; scuoti(7); FX({ k: 'blocchi', x: b.x, y: b.y - 20, r: 130, t: .35 }); cenere(b.x, b.y, 18, 'w'); AudioEngine.fx('lastra', 1, b.x); if (conta('ink') > 0) this.nota('ink', 'dash'); },
  stordisci(b) { const P = this.cfg.assi.piombo; if (b.st !== 'raffredda' || b.m !== 'fermo' || b.stordito) return false; b.stordito = true; b.t += G.run.livelli.piombo ? P.stordisceRiuscita : P.stordisce; timbra(LOC.t('torchio.stordito'), LOC.t('torchio.storditoD'), 'k', 0, true); AudioEngine.asse('piombo', 1.2, b.x); return true; },
  ricarica(R) { const I = this.cfg.assi.ink, n = R.margini.filter(m => m && m.t > 0).length; return this.cfg.scudo.ricarica * Math.max(I.minimo, 1 - n * (G.run.livelli.ink ? I.rallentaRiuscita : I.rallenta)); },
  /* INCHIOSTRO: lo Strappo che attraversa un margine lo macchia */
  strappo(R, p) { if (conta('ink') < 1) return; this.margini().forEach(([a, b], i) => { if (p.x < a || p.x > b) return; const m = R.margini[i], d = this.cfg.assi.ink.dura; if (!m || m.t < d - .4) { schizzo(p.x, p.y, 0, 6); AudioEngine.asse('ink', .7, p.x); } R.margini[i] = { t: d, d, y: p.y, seme: i * 3 + 1 }; }); },

  /* ---------- macchina a stati ---------- */
  vai(b, st) { const R = G.room; b.st = st; b.m = ''; b.diario.push(st); if (b.diario.length > 60) b.diario.shift(); this.stati[st].entra(b, R, G.p, this.cfg); },
  prossimo(b) {
    const F = this.fase(b), R = G.room; if (b.i >= F.giro.length) { b.i = 0; b.giri++; if (F.perimetro) this.stringi(b, R); if (F.aperta && b.giri >= F.aperta.cicli) { b.giri = 0; return this.vai(b, 'aperta'); } }
    if (b.i === 0 && F.correttori) this.correttori(b, R, F.correttori); this.vai(b, F.giro[b.i++]);
  },
  alza(b, R) { R.ost = R.ost.filter(o => o.di !== b); b.inv = true; b.vuln = 1; G.p.punti = G.p.punti.filter(q => q.e !== b); },
  /* in quota: insegue il bersaglio b.tx, b.ty; negli ultimi 0.12 s prima dell'impatto precipita */
  quota(b, dt, giu) { const f = 1 - Math.exp(-5 * dt); b.x = lerp(b.x, b.tx, f); b.y = lerp(b.y, b.ty, f); if (giu !== undefined && giu < .12) { b.x = b.tx; b.y = b.ty; b.z = Math.max(0, giu / .12 * 150); } else b.z = lerp(b.z, 150, 1 - Math.exp(-6.5 * dt)); },
  punta(b, i, y) { b.tx = this.colonne()[i].cx; b.ty = clamp(y, B.y0 + b.h / 2 + 34, B.y1 - b.h / 2 - 34); },
  segnaColonna(b, i, t) { const c = this.colonne()[i]; return tele({ k: 'rett', c: true, bozza: true, col: true, x: c.cx, y: (B.y0 + B.y1) / 2, w: c.w, h: B.y1 - B.y0, t, dmg: this.cfg.danno.colonna * b.dm, causa: 'torchio', di: b, tutti: 60, poi: () => this.batti(b, c) }); },
  /* la battuta: scarti, cenere e un colpo a ogni copertura della colonna */
  batti(b, c) { const R = G.room, K = this.cfg.colpo; scuoti(K.scossa); G.stop = K.arresto; AudioEngine.fx('battuta', 1, c.cx); InputManager.vibra('piombo'); for (const o of R.ost.slice()) if (o.cop && o.x + o.w / 2 > c.x0 && o.x + o.w / 2 < c.x1) this.urta(R, o, 1); for (let i = 0; i < 4; i++) cenere(c.cx + (i - 1.5) * c.w / 5, B.y0 + 60 + i * (B.y1 - B.y0 - 90) / 3, 5, i % 2 ? 'g' : 'k'); },
  /* il piano di stampa tocca terra ed è colpibile */
  posa(b, R, scarti) {
    b.x = b.tx; b.y = b.ty; b.z = 0; b.inv = false; R.ost = R.ost.filter(o => o.di !== b); const x0 = b.x - b.w / 2, y0 = b.y - b.h / 2; for (const o of R.ost) if (o.cop && o.x < x0 + b.w && o.x + o.w > x0 && o.y < y0 + b.h && o.y + o.h > y0) { o.vx = o.vy = 0; const su = y0 - o.h - 4, giu = y0 + b.h + 4; o.y = o.y + o.h / 2 < b.y && su >= B.y0 + 10 || giu + o.h > B.y1 ? su : giu; }
    R.ost.push({ x: x0 + 8, y: y0 + 8, w: b.w - 16, h: b.h - 16, tipo: 'piatto', di: b }); FX({ k: 'blocchi', x: b.x, y: b.y, r: 150, t: .4 }); cenere(b.x, b.y + b.h / 2, 12); const K = this.cfg.colonna; for (let i = 0; i < scarti; i++) { const a = i / scarti * TAU + b.nCol * .5; spara(b.x + Math.cos(a) * b.w / 2, b.y + Math.sin(a) * b.h / 2, a, K.velScarti, this.cfg.danno.scarto * b.dm, 'torchio'); }
  },
  scendi(b, p) { const K = this.cfg; if (!b.inv) { b.m = 'fermo'; return; } b.m = 'atterra'; b.t = K.telegrafo.atterra; this.punta(b, this.corsia(p.x), p.y); tele({ k: 'rett', c: true, bozza: true, x: b.tx, y: b.ty, w: b.w, h: b.h, t: b.t, dmg: K.danno.colonna * b.dm, causa: 'torchio', di: b, tutti: 60 }); },
  stringi(b, R) { const P = this.fase(b).perimetro, n = b.strette = Math.min(P.passi, (b.strette || 0) + 1); R.mB = { x0: AX0 + P.x * n, x1: AX1 - P.x * n, y0: AY0 + P.y * n, y1: AY1 - P.y * n, v: 60 }; AudioEngine.fx('spazzola', .7); },
  correttori(b, R, C1) { const n = R.nem.filter(e => e.tipo === 'correttore').length + R.spawn.filter(s => s.tipo === 'correttore').length; for (let i = 0; i < Math.min(C1.perGiro + (b.giri === 0 ? 1 : 0), C1.max - n); i++) chiama('correttore', undefined, undefined, 1); this.nota('correttori', 'primaryAttack'); const K = this.cfg.assi.carta; if (conta('carta') > 0) for (let i = 0; i < (G.run.livelli.carta ? K.gruRiuscita : K.gru); i++) gru(G.p.x + i * 20, G.p.y - 20); },
  /* suggerimento con il comando attuale: ognuno compare una volta per risalita */
  nota(k, azione) { const v = G.run.note || (G.run.note = {}); if (v[k]) return; v[k] = true; G.room.nota = { k, azione, t: 3.4 }; },

  stati: {
    intro: { entra() { }, passo(b, dt, p, R, T) { if (b.t <= 0) { T.annuncia(b); T.prossimo(b); } } },
    cambio: {
      entra(b, R, p, K) { Torchio.alza(b, R); b.t = K.cambio; b.passa = false; b.fase++; b.i = 0; b.giri = 0; b.tx = (B.x0 + B.x1) / 2; b.ty = (B.y0 + B.y1) / 2 - 40; b.scudo = K.scudo.max; b.scudoT = 0; b.blo = 0; R.tele = []; R.proj = R.proj.filter(q => q.am); R.rullo = null; R.vapori = []; for (const e of R.nem.slice()) if (e.tipo === 'correttore') uccidi(e); R.spawn = R.spawn.filter(s => s.tipo !== 'correttore'); Torchio.ricomponi(R); scuoti(12); AudioEngine.fx('fase'); FX({ k: 'onda', x: b.x, y: b.y, t: .6, r: 700 }); Torchio.annuncia(b); },
      passo(b, dt, p, R, T) { T.quota(b, dt); if (b.t > 0) return; const P = T.fase(b).perimetro; if (P) { T.stringi(b, R); const n = P.refusi; for (let i = 0; i < n; i++) R.fissi.push({ u: (i + .5) / n, t: 0 }); } T.prossimo(b); }
    },
    colonna: {
      entra(b, R, p, K) { const F = Torchio.fase(b), n = F.corsie[b.nCol++ % F.corsie.length], a = Torchio.corsia(p.x), altre = [0, 1, 2].filter(i => i !== a); b.t = K.telegrafo.colonna; Torchio.punta(b, a, p.y); Torchio.segnaColonna(b, a, b.t); if (n > 1) Torchio.segnaColonna(b, altre[R.rng() < .5 ? 0 : 1], b.t); },
      passo(b, dt, p, R, T) { T.quota(b, dt, b.t); if (b.t <= 0) { T.posa(b, R, T.cfg.colonna.scarti); T.vai(b, 'giu'); } }
    },
    giu: {
      entra(b, R, p, K) { b.t = K.colonna.posa; },
      passo(b, dt, p, R, T) { spingiFuori(p, b); if (b.t > 0) return; if (T.fase(b).giro[b.i] !== 'raffredda') T.alza(b, R); T.prossimo(b); }
    },
    raffredda: {
      entra(b, R, p) { b.stordito = false; Torchio.scendi(b, p); if (b.m === 'fermo') this.apri(b); }, apri(b) { b.m = 'fermo'; b.t = Torchio.fase(b).raffredda; AudioEngine.fx('vapore', .5, b.x); Torchio.nota(conta('piombo') > 0 ? 'piombo' : 'raffredda', 'primaryAttack'); },
      passo(b, dt, p, R, T) { if (b.m === 'atterra') { T.quota(b, dt, b.t); if (b.t <= 0) { T.posa(b, R, 0); G.stop = T.cfg.colpo.arresto; AudioEngine.fx('battuta', .8, b.x); this.apri(b); } return; } spingiFuori(p, b); if (b.t <= 0) { T.alza(b, R); T.prossimo(b); } }
    },
    aperta: {
      entra(b, R, p) { Torchio.scendi(b, p); if (b.m === 'fermo') this.apri(b); }, apri(b) { const A = Torchio.fase(b).aperta; b.m = 'fermo'; b.t = A.durata; b.vuln = A.vulnerabile; b.scudo = 0; b.scudoT = 0; AudioEngine.fx('aperta', 1, b.x); timbra(LOC.t('torchio.aperta'), LOC.t('torchio.apertaD', { n: String(A.vulnerabile) }), 'k', 0, true); Torchio.nota('aperta', 'primaryAttack'); },
      passo(b, dt, p, R, T) { T.stati.raffredda.passo.call(this, b, dt, p, R, T); }
    },
    rullo: {
      entra(b, R, p, K) { b.m = 'segna'; b.t = K.telegrafo.rullo; b.dir = -(b.dir || -1); b.tx = (B.x0 + B.x1) / 2; b.ty = b.dir > 0 ? B.y0 + 90 : B.y1 - 90; tele({ k: 'rett', c: true, bozza: true, muto: true, spazza: b.dir, x: (B.x0 + B.x1) / 2, y: (B.y0 + B.y1) / 2, w: B.x1 - B.x0, h: B.y1 - B.y0, t: b.t, di: b }); Torchio.nota('rullo', 'dash'); },
      passo(b, dt, p, R, T) { T.quota(b, dt); if (b.m === 'segna' && b.t <= 0) { const K = T.cfg.rullo; b.m = 'corre'; R.rullo = { y: b.dir > 0 ? B.y0 : B.y1, dir: b.dir, v: K.vel * (1 + K.cadenza * Math.min(1, R.sat)), h: K.spessore, g: 0 }; AudioEngine.fx('spazzola'); } else if (b.m === 'corre' && !R.rullo) T.prossimo(b); }
    },
    croce: {
      entra(b, R, p, K) {
        const Q = K.croce, i = Torchio.corsia(p.x), c = Torchio.colonne()[i], cy = clamp(p.y, B.y0 + Q.braccio / 2, B.y1 - Q.braccio / 2), q = Q.lettera, lw = q * 3, lh = q * 5, L = [], chi = R.rng, nomi = chi.shuffle(Object.keys(LETTERE)), y0 = cy - lh / 2;
        // la prima lettera sta nel posto libero dai blocchi più vicino al giocatore, mai già sotto i piedi; le altre negli altri bracci
        const entra = (x, y) => x >= B.x0 + 4 && x + lw <= B.x1 - 4 && y >= B.y0 + 4 && y + lh <= B.y1 - 4, tocca = (a, x, y, m) => a.x < x + lw + m && a.x + (a.w || lw) > x - m && a.y < y + lh + m && a.y + (a.h || lh) > y - m, libero = (x, y) => entra(x, y) && !L.some(l => tocca(l, x, y, 24)) && !R.ost.some(o => o.cop && tocca(o, x, y, 16));
        const passi = (m, x, y) => { let d = 1e9; for (let k = 0; k < 15; k++) if (m[k] === '1') { const u = x + k % 3 * q, v = y + (k / 3 | 0) * q; d = Math.min(d, Math.hypot(Math.max(u - p.x, 0, p.x - u - q), Math.max(v - p.y, 0, p.y - v - q))); } return d; };
        const posti = []; for (let x = B.x0 + 5; x + lw < B.x1; x += 20) posti.push([x, y0]); for (let y = B.y0 + 5; y + lh < B.y1; y += 20) posti.push([c.cx - lw / 2, y]);
        while (L.length < Q.lettere) { const n = nomi[L.length], m = LETTERE[n], z = posti.filter(z => libero(...z)).map(z => [...z, passi(m, ...z)]).filter(z => z[2] >= 45).sort((a, b) => a[2] - b[2])[0]; if (!z) break; L.push({ x: z[0], y: z[1], q, m, n }); }
        if (!L.length || passi(L[0].m, L[0].x, L[0].y) > Q.lontana) { const x = clamp(p.x - lw / 2, B.x0 + 5, B.x1 - lw - 5); L.length = 0; for (const o of R.ost.slice()) if (o.cop && tocca(o, x, y0, 16)) Torchio.urta(R, o, 9); L.push({ x, y: y0, q, m: LETTERE[nomi[0]], n: nomi[0] }); }
        const M1 = { L, c, cy, h: Q.braccio, lettera: (x, y) => L.some(l => { const u = Math.floor((x - l.x) / q), v = Math.floor((y - l.y) / q); return u >= 0 && u < 3 && v >= 0 && v < 5 && l.m[v * 3 + u] === '1'; }), croce: (x, y) => x > c.x0 && x < c.x1 || Math.abs(y - cy) < Q.braccio / 2 }, t = K.telegrafo.croce;
        const fai = parte => tele({ k: 'croce', parte, bozza: true, M: M1, x: c.cx, y: cy, t, dmg: K.danno.croce * b.dm, causa: 'torchio', di: b, dentro: (x, y) => parte ? !M1.croce(x, y) : M1.croce(x, y) && !M1.lettera(x, y), poi: () => { scuoti(11); G.stop = K.colpo.arresto; AudioEngine.fx('battuta', 1, c.cx); InputManager.vibra('piombo'); for (const o of R.ost.slice()) if (o.cop && M1.croce(o.x + 40, o.y + 20) === !parte && !M1.lettera(o.x + 40, o.y + 20)) Torchio.urta(R, o, 1); } });
        b.croce = M1; b.fai = fai; b.m = 'uno'; b.t = Q.ritardo; b.tx = Torchio.colonne()[i === 1 ? (R.rng() < .5 ? 0 : 2) : 2 - i].cx; b.ty = cy > (B.y0 + B.y1) / 2 ? B.y0 + 80 : B.y1 - 80; fai(0); Torchio.nota('croce', null);
      },
      passo(b, dt, p, R, T) { T.quota(b, dt); if (b.t > 0) return; if (b.m === 'uno') { b.m = 'due'; b.t = T.cfg.telegrafo.croce + .2; b.fai(1); } else { b.fai = b.croce = null; T.prossimo(b); } }
    },
    pesante: {
      entra(b, R, p) { b.q = 0; b.t = 0; b.m = 'mira'; b.tx = (B.x0 + B.x1) / 2; b.ty = B.y0 + 90; Torchio.nota('pesante', null); },
      passo(b, dt, p, R, T) {
        const K = T.cfg.pesante, D = T.cfg.telegrafo.pesante; T.quota(b, dt); if (b.t > 0) return; if (b.q >= K.colpi) { if (b.m === 'mira') { b.m = 'fine'; b.t = D + .3; } else T.prossimo(b); return; } b.q++; b.t = K.intervallo;
        const x = (B.x0 + B.x1) / 2 + (b.q % 2 ? -1 : 1) * 110, y = B.y0 + 24; tele({ k: 'rett', fino: true, muto: true, x, y, a: angTo({ x, y }, p), w: 900, h: 6, t: D, di: b, segui: q => { if (q.t > .3) q.a = angTo(q, { x: p.x, y: p.y - 10 }); }, poi: q => { spara(x, y, q.a, K.vel, T.cfg.danno.pesante * b.dm, 'torchio', { r: K.r, pesante: true, ch: 'R' }); AudioEngine.fx('refuso', 1, x); } });
      }
    },
    rapida: {
      entra(b, R, p, K) { const a = Torchio.corsia(p.x), r = R.rng.shuffle([0, 1, 2].filter(i => i !== a)); b.serie = Array.from({ length: K.rapida.colpi }, (_, k) => [a, r[0], r[1]][k % 3]); b.q = 0; b.k = 0; b.orol = 0; Torchio.punta(b, a, p.y); },
      passo(b, dt, p, R, T) {
        const K = T.cfg.rapida, D = T.cfg.telegrafo.rapida; while (b.q < K.colpi && b.orol >= b.q * K.intervallo) { T.segnaColonna(b, b.serie[b.q], D); b.q++; } b.orol += dt; const manca = D + b.k * K.intervallo - b.orol; T.quota(b, dt, manca); if (manca > 0) return;
        if (++b.k >= K.colpi) { T.posa(b, R, 0); T.vai(b, 'giu'); } else T.punta(b, b.serie[b.k], p.y);
      }
    },
    vapore: {
      entra(b, R, p, K) {
        const V = K.vapore, h = V.alta * (1 + V.cadenza * Math.min(1, R.sat)), n = Math.max(3, Math.floor((B.y1 - B.y0) / h)), passoY = (B.y1 - B.y0) / n, mia = clamp(Math.floor((p.y - B.y0) / passoY), 0, n - 1), altre = R.rng.shuffle([...Array(n).keys()].filter(i => Math.abs(i - mia) > 1)); b.t = K.telegrafo.vapore + V.dura + .15; b.tx = (B.x0 + B.x1) / 2; b.ty = B.y0 + 90;
        for (const i of [mia, ...altre].slice(0, V.fasce)) { const y = B.y0 + (i + .5) * passoY; tele({ k: 'rett', c: true, bozza: true, x: (B.x0 + B.x1) / 2, y, w: B.x1 - B.x0, h, t: K.telegrafo.vapore, dmg: K.danno.vapore * b.dm, causa: 'pressaVapore', di: b, tutti: 16, poi: () => { AudioEngine.fx('vapore'); scuoti(5); R.vapori.push({ y, h, t: V.dura, d: V.dura, dmg: K.danno.vapore * b.dm }); } }); }
      },
      passo(b, dt, p, R, T) { T.quota(b, dt); if (b.t <= 0) T.prossimo(b); }
    }
  },
  annuncia(b) { const f = 'torchio.fase.' + this.fase(b).id; timbra(LOC.t(f + '.n'), LOC.t(f + '.d'), 'r', 0, true); },

  /* un passo di simulazione, chiamato da aggiornaNemici */
  passo(b, dt, p, R) {
    const K = this.cfg; if (b.passa) this.vai(b, 'cambio'); else this.stati[b.st].passo(b, dt, p, R, this);
    this.muoviCoperture(R, b, dt); this.contieni(R); if (R.nota && (R.nota.t -= dt) <= 0) R.nota = null;
    for (const m of R.margini) if (m) m.t -= dt;
    if (b.st !== 'aperta' && b.st !== 'cambio' && b.st !== 'intro') { b.scudoT -= dt; if (b.scudoT <= 0 && b.scudo < K.scudo.max) b.scudo = Math.min(K.scudo.max, b.scudo + this.ricarica(R) * dt); }
    // rullo: passa sotto lo scatto, si solleva sulle coperture
    const r = R.rullo; if (r) { r.y += r.dir * r.v * dt; r.g += r.v * dt; if (Math.abs(p.y - r.y) < r.h + p.r * .6 && !this.riparo(R, p.x, p.y, r.dir)) feritoGiocatore(K.danno.rullo * b.dm, 'spazzola'); if (r.y < B.y0 - 20 || r.y > B.y1 + 20) R.rullo = null; }
    for (const v of R.vapori) { v.t -= dt; if (Math.abs(p.y - v.y) < v.h / 2) feritoGiocatore(v.dmg, 'pressaVapore'); } R.vapori = R.vapori.filter(v => v.t > 0);
    for (const f of R.fissi) { f.t += dt; const [x, y] = this.postoFisso(f.u); if (f.t > 1.2 && Math.hypot(p.x - x, p.y - y) < p.r + 13) feritoGiocatore(K.danno.refuso * b.dm, 'refuso'); }
  },
  /* al riparo: una copertura fra il giocatore e il lato da cui arriva il rullo */
  riparo(R, x, y, dir) { const m = this.cfg.rullo.riparo; return R.ost.some(o => o.cop && x > o.x - 6 && x < o.x + o.w + 6 && (dir > 0 ? o.y + o.h / 2 < y && y - o.y - o.h < m : o.y + o.h / 2 > y && o.y - y < m)); },
  /* Refusi fissi: lungo sinistra, fondo e destra; il lato nord resta libero */
  postoFisso(u) { const w = B.x1 - B.x0, h = B.y1 - B.y0, d = u * (2 * h + w), i = 12; return d < h ? [B.x0 + i, B.y0 + Math.max(30, d)] : d < h + w ? [B.x0 + clamp(d - h, 30, w - 30), B.y1 - i] : [B.x1 - i, B.y1 - Math.max(30, d - h - w)]; },

  /* ---------- Correttori: cancellano i segni finché la linea di mira è libera ---------- */
  correttore(e, dt, p, R) {
    const d = dist(e, p); e.ang = angTo(e, p); e.segno = null; if (d < 190) { const a = angTo(p, e); verso(e, e.x + Math.cos(a) * 80, e.y + Math.sin(a) * 80, e.v * .8, dt, true); }
    const s = R.tele.filter(t => t.bozza && !t.cancellato && t.t > .3).sort((a, b) => dist(e, a) - dist(e, b))[0]; if (!s) { e.lavoro = 0; return; } e.segno = { x: s.x, y: s.y };
    if ((e.cieco || 0) > G.t) return; if (this.carta(R, e, s)) { e.cieco = G.t + this.cfg.assi.carta.blocca; e.lavoro = 0; FX({ k: 'strappo', x: e.x, y: e.y - 30, t: .3 }); AudioEngine.asse('carta', .7, e.x); return; }
    e.lavoro = (e.lavoro || 0) + dt; if (e.lavoro >= this.cfg.correttore.cancella) { e.lavoro = 0; s.cancellato = true; AudioEngine.fx('taglio', .6, e.x); }
  },
  /* CARTA: gru, paraventi, griglie, quaderno e filigrana tagliano la linea */
  carta(R, a, b) {
    const su = (x, y, r) => distSeg(x, y, a.x, a.y, b.x, b.y) < r; if (R.gru.some(g => su(g.x, g.y, 22))) return true;
    for (const z of R.zone) { if (z.k === 'griglia' && su(z.x, z.y, z.r)) return true; if (z.k === 'foglio' && z.t > 0) { const c = Math.cos(z.a) * z.r, s = Math.sin(z.a) * z.r; if (su(z.x, z.y, 14) || incrocia(a, b, { x: z.x - c, y: z.y - s }, { x: z.x + c, y: z.y + s })) return true; } }
    if (ha('quaderno') && su(G.p.x, G.p.y - 8, 74)) return true; if (ha('filigrana') && G.p.punti.length) { const L = lineaFilo(); for (let i = 1; i < L.length; i++) if (incrocia(a, b, L[i - 1], L[i])) return true; } return false;
  },
  /* vita a zero: tutto si ferma e parte la scena; il bottino arriva quando finisce o quando la si salta */
  sconfitta(b, R) {
    if (b.st === 'sconfitta') return; b.st = 'sconfitta'; b.m = ''; b.diario.push('sconfitta'); b.hp = 0; b.passa = false; b.croce = b.fai = null; b.blo = 0; Object.assign(R, { rullo: null, vapori: [], nota: null, nem: [b], proj: [], tele: [], spawn: [], aghi: [], gru: [] }); R.ost = R.ost.filter(o => o.di !== b);
    if (G.stato === 'morte') vintoBoss(b); else CutscenePlayer.avvia(SCENE_TORCHIO.sconfitta, { R, b, p: G.p });
  },
  vinto(R) { Object.assign(R, { rullo: null, vapori: [], fissi: [], nota: null }); R.mB = { x0: AX0, x1: AX1, y0: AY0, y1: AY1 }; const q = R.relitto; if (q) R.ost.push({ x: q.x - q.w / 2 + 8, y: q.y - q.h / 2 + 8, w: q.w - 16, h: q.h - 16, tipo: 'piatto', di: q }); },

  /* ==================== stampa ==================== */
  /* segni di bozza: guide tratteggiate che scorrono, crocini ai quattro angoli, retino che cala con il tempo */
  crocini(x0, y0, x1, y1, col) { const a = tr([x0, y0]), b = tr([x1, y1]), X0 = Math.round(a[0]), Y0 = Math.round(a[1]), X1 = Math.round(b[0]) - 1, Y1 = Math.round(b[1]) - 1; for (const [x, y, u, v] of [[X0, Y0, 1, 1], [X1, Y0, -1, 1], [X0, Y1, 1, -1], [X1, Y1, -1, -1]]) { box(Math.min(x, x + u * 8), y, 9, 2, col); box(x, Math.min(y, y + v * 8), 2, 9, col); } },
  stampaSegno(t, f, F1) {
    const guida = (x, y) => (x + y + Math.floor(G.t * 14)) % 7 < 4 ? C.r : 0;
    if (t.k === 'croce') {
      const m = t.M, inv = (x, y) => [(x + .5 - camX) / ZOOM, (y + 1 - camY) / ZOOM]; if (t.cancellato) { if (!t.parte) for (const l of m.L) this.crocini(l.x, l.y, l.x + l.q * 3, l.y + l.q * 5, C.k); return; }
      const fitto = t.parte ? tratto(C.r, 6, f > .6 ? 3 : 1, -1) : tratto(C.r, 4, f > .66 ? 3 : f > .33 ? 2 : 1); box(...AR, F1((x, y) => { const [u, v] = inv(x, y); if (u < B.x0 || u > B.x1 || v < B.y0 || v > B.y1) return 0; if (m.croce(u, v)) return t.parte || m.lettera(u, v) ? 0 : fitto(x, y); return t.parte ? fitto(x, y) : 0; }));
      if (!t.parte) for (const l of m.L) for (let i = 0; i < 15; i++) if (l.m[i] === '1') { const u = i % 3, v = i / 3 | 0, on = (a, b) => a >= 0 && a < 3 && b >= 0 && b < 5 && l.m[b * 3 + a] === '1', x = l.x + u * l.q, y = l.y + v * l.q, q = l.q; R4(x, y, q, q, C.w); for (const [a, b, P] of [[u - 1, v, [[x, y], [x, y + q]]], [u + 1, v, [[x + q, y], [x + q, y + q]]], [u, v - 1, [[x, y], [x + q, y]]], [u, v + 1, [[x, y + q], [x + q, y + q]]]]) if (!on(a, b)) linea(P, C.k, 2); }
      return;
    }
    const x0 = t.x - t.w / 2, y0 = t.y - t.h / 2, x1 = x0 + t.w, y1 = y0 + t.h; if (t.cancellato) { this.crocini(x0, y0, x1, y1, C.r); return; }
    if (t.spazza) { const v = Math.floor(G.t * 90) % 60; for (let i = 0; i < 9; i++) for (let j = -1; j < 9; j++) { const x = x0 + (i + .5) * t.w / 9, y = y0 + (t.spazza > 0 ? j * 60 + v : t.h - j * 60 - v); if (y > y0 + 8 && y < y1 - 8) linea([[x - 12, y - 8 * t.spazza], [x, y], [x + 12, y - 8 * t.spazza]], F1(C.r)); } const R = G.room; for (const o of R.ost) if (o.cop) { const m = this.cfg.rullo.riparo, y = t.spazza > 0 ? o.y + o.h : o.y - m; R4(o.x - 6, Math.max(y, B.y0), o.w + 12, Math.min(m, B.y1 - y), retino(C.w, .75), C.k); } const y = t.spazza > 0 ? y0 : y1 - 14; R4(x0, y, t.w, 14, tratto(C.r, 4, 2)); return; }
    R4(x0, y0, t.w, t.h, F1(tratto(C.r, 6, 1))); R4(x0, y0, t.w, t.h * f, F1(tratto(C.r, 4, 2))); for (const P of [[[x0, y0], [x0, y1]], [[x1, y0], [x1, y1]], [[x0, y0], [x1, y0]], [[x0, y1], [x1, y1]]]) linea(P, F1(guida), 2); this.crocini(x0, y0, x1, y1, C.r);
  },
  /* lampo bianco dell'impatto; con gli effetti ridotti resta solo il retino */
  lampo(t, q) { ritaglia(...AR); const f = ridotto() ? retino(C.w, q * .4) : q > .6 ? C.w : retino(C.w, q * 1.3); if (t.k === 'croce') box(...AR, (x, y) => t.dentro((x - camX) / ZOOM, (y - camY) / ZOOM) ? typeof f === 'function' ? f(x, y) : f : 0); else R4(t.x - t.w / 2, t.y - t.h / 2, t.w, t.h, f); tutto(); },
  /* sotto a tutto: corsie, margini, vapore */
  sotto(R) {
    ritaglia(...AR); const U = R.guide; this.colonne().forEach((c, i) => {
      const f = U ? U.p[i] : 1, col = U && U.rosso ? C.r : C.k; if (f <= 0) return; if (U && U.rotte && i === 1) { for (const [n, x] of [[0, c.x0], [1, c.x1]]) for (let y = B.y0, j = n; y < B.y1; y += 34, j++) if (j % 4 !== 1) { const o = (j * 7 % 5 - 2) * 5, s = (j * 3 % 3 - 1) * 9; linea([[x + o, y], [x + o + s, Math.min(B.y1, y + 26)]], C.k); } return; }
      const yf = lerp(B.y0, B.y1, f); for (const x of [c.x0, c.x1]) { linea([[x, B.y0], [x, yf]], (x, y) => y % 6 < 4 ? col : 0); if (f < 1) R4(x - 4, yf - 4, 9, 9, C.r); } if (f >= 1) this.crocini(c.x0 + 6, B.y0 + 8, c.x1 - 6, B.y1 - 6, U && U.rosso ? C.r : C.g);
    }); if (R.relitto) SCENE_TORCHIO.detriti(99, false);
    this.margini().forEach(([a, b], i) => { const m = R.margini[i]; if (!m || m.t <= 0) return; const s = Math.min(1, m.t * 1.5), x = (a + b) / 2; for (let j = 0; j < 4; j++) goccia(x + (j % 2 ? 5 : -5), clamp(m.y + (j - 1.5) * 34, B.y0 + 14, B.y1 - 10), (b - a) * .42 * s, m.seme + j); });
    for (const v of R.vapori) { const f = v.t / v.d; R4(B.x0, v.y - v.h / 2, B.x1 - B.x0, v.h, retino(C.w, .35 + f * .6)); for (let i = 0; i < 26; i++) { const x = B.x0 + (i * 137 + G.t * 260) % (B.x1 - B.x0), y = v.y + Math.sin(i * 2.4 + G.t * 9) * v.h * .4; cerchio(x, y, 9 + i % 4 * 3, i % 3 ? C.w : C.i, i % 3 ? C.g : null); } for (const s of [-1, 1]) linea([[B.x0, v.y + s * v.h / 2], [B.x1, v.y + s * v.h / 2]], C.r, 1); } tutto();
  },
  copertura(o) {
    const a = tr([o.x, o.y]), x = Math.round(a[0]), y = Math.round(a[1]) - 9, w = 30, h = 15, fl = o.flash > 0, rotta = o.vita < 2; box(x, y + h - 1, w, 10, C.k); for (let i = x + 2; i < x + w - 1; i += 3) box(i, y + h + 1, 2, 6, C.g); box(x, y, w, h, fl ? C.w : C.i, C.k); for (let i = 0; i < 3; i++) { box(x + 2 + i * 9, y + 2, 8, h - 4, fl ? C.w : C.k, C.k); if (!(G.room.boss && G.room.boss.st === 'intro')) testo('MATRICE'[(o.seme + i) % 7], x + 6 + i * 9, y + 4, fl ? C.k : C.w, { al: 'c', gr: 1 }); } if (rotta) { const p = [[8, 0], [11, 5], [9, 9], [14, 15], [12, 24]]; for (let i = 1; i < p.length; i++) segm([x + p[i - 1][0], y + p[i - 1][1]], [x + p[i][0], y + p[i][1]], C.k, 2); box(x + 22, y - 1, 9, 5, C.i); box(x + 22, y + 3, 8, 1, C.k); }
  },
  sopra(R) {
    ritaglia(...AR); const reg = R.boss.st === 'sconfitta' ? CutscenePlayer.v('registro') : 1; for (const f of R.fissi) { const [x, y] = this.postoFisso(f.u); if (reg < 1) { if (reg > 0) { const a = tr([x, y]); disco(a[0], a[1], 7, 7, retino(C.r, reg * .8)); for (let i = 0; i < 4; i++) box(Math.round(a[0] - 6 + i * 4), Math.round(a[1] - (1 - reg) * (18 + i * 7 % 11)), 2, 2, reg > .3 ? C.r : C.k); } continue; } if (f.t < 1.2) { cerchio(x, y, 14 + (1.2 - f.t) * 24, null, C.r); continue; } corpo({ tipo: 'refuso', x, y: y + 12, id: Math.floor(f.u * 97), ang: 0, passo: 0, st: '', flash: 0, z: 0, stun: 0 }); }
    for (const e of R.nem) if (e.segno && e.tipo === 'correttore' && e.st !== 'nasce') { const c = (e.cieco || 0) > G.t, s = e.segno, k = c ? 0 : clamp((e.lavoro || 0) / this.cfg.correttore.cancella, 0, 1), o = Math.floor(G.t * 20); if (c) { tw('X', e.x, e.y - 52, C.k, { bo: C.w, gr: 1 }); continue; } linea([[e.x, e.y - 16], [s.x, s.y]], C.k, 3); linea([[e.x, e.y - 16], [s.x, s.y]], (x, y) => (x + y + o) % 6 < 3 ? C.w : 0); linea([[e.x, e.y - 16], [lerp(e.x, s.x, k), lerp(e.y - 16, s.y, k)]], C.w, 2); }
    const r = R.rullo; if (r) { const n = 26, w = (B.x1 - B.x0) / n; for (let i = 0; i < n; i++) { const x = B.x0 + i * w, su = R.ost.some(o => o.cop && x + w > o.x && x < o.x + o.w && r.y > o.y - 10 && r.y < o.y + o.h + 10) ? 26 : 0; if (su) R4(x, r.y - 6, w, 12, scacchi(C.g)); R4(x, r.y - r.h - 10 - su, w + 1, r.h * 2, C.k); for (let j = 0; j < 3; j++) { const q = ((j * 12 + r.g * .4) % 36 + 36) % 36; R4(x, r.y - r.h - 10 - su + (r.dir > 0 ? q : 36 - q), w + 1, 3, i % 2 ? C.g : C.w); } } const y = r.y + r.dir * (r.h + 2); linea([[B.x0, y], [B.x1, y]], C.r); for (let i = 0; i < 12; i++) { const x = B.x0 + (i * 197 + r.g * 3) % (B.x1 - B.x0); R4(x, r.y - r.dir * (22 + i % 4 * 7), 5, 5, i % 2 ? C.k : C.w); } } tutto();
  },
  corpo(b, R) {
    const fl = colpito(b), w = b.w, h = b.h, y = b.y - b.z, luce = b.luce === undefined ? b.fase === 2 : b.luce, x0 = b.x - w / 2, cy = y - h / 2, apre = b.st === 'aperta' && b.m === 'fermo', caldo = b.st === 'raffredda' && b.m === 'fermo'; ritaglia(AR[0] - 4, AR[1] - 25, 398, 225);
    // staccata dalla rotaia: la vite resta appesa, il corpo cade inclinato
    if (b.sgancio && !b.dentro) { if (!R.porte.length) { R4(b.x - 26, 62, 52, 84, C.g, C.k); for (let q = 66; q < 136; q += 14) linea([[b.x - 24, q + 8], [b.x + 24, q]], C.k); poli([[b.x - 28, 150], [b.x - 28, 134], [b.x - 10, 146], [b.x + 4, 130], [b.x + 14, 144], [b.x + 28, 128], [b.x + 28, 150]], C.k); } const R1 = R0; conT(b.x, y, b.inclina || 0, 1, 1, () => { this.corpo({ ...b, x: 0, y: 0, z: 0, dentro: true }, R); if (b.rotto) this.crepe(w, h); }); R0 = R1; tutto(); return; }
    // colonna della vite
    if (!b.dentro) { R4(b.x - 26, 62, 52, Math.max(4, cy - 78), C.g, C.k); for (let q = 66 + (b.z % 14); q < cy - 16; q += 14) linea([[b.x - 24, q + 8], [b.x + 24, q]], C.k); }
    if (b.z > 60 && !b.pieno) { R4(x0, cy - 22, w, h, null, C.k); R4(x0 + 3, cy - 19, w - 6, h - 6, null, C.w); R4(x0, cy + h - 22, w, 24, C.k); for (const s of [0, 16]) linea([[x0 + 20 + s, cy + h - 34], [x0 + 60 + s, cy - 8]], C.w); tutto(); return; }
    R4(x0, cy - 22, w, h, fl ? C.w : C.g, C.k); R4(x0, cy + h - 22, w, 24, C.k); for (let i = 0; i < 24; i++) R4(x0 + 6 + i * 8, cy + h - 16, 2.7, 13, C.g);
    if (apre) { R4(x0 + 14, cy - 12, w - 28, h - 22, C.w, C.r); for (let i = 0; i < 6; i++) R4(x0 + 26, cy + i * 13, (w - 52) * [1, .8, .95, .6, .9, .4][i], 5, i === 3 ? C.r : C.k); }
    else { R4(x0 + 14, cy - 10, w - 28, h - 24, fl ? C.i : C.k); for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) R4(x0 + 26 + i * 21.5, cy + 42 + j * 18, 14, 11, (i * 3 + j + b.fase) % 5 === 0 ? b.luce ? C.r : b.luce === false ? C.k : C.w : C.g); }
    if (!apre) { cerchio(b.x, cy + 10, 19, C.i, C.k); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + (caldo || b.spento ? 0 : G.t * 2); R4(b.x + Math.cos(a) * 11 - 1, cy + 10 + Math.sin(a) * 11 - 1, 3, 3, luce ? C.r : C.k); } }
    // lastra: cornice piena, poi incrinata, poi assente
    if (b.scudo > 0 && !apre) { const f = b.scudo / this.cfg.scudo.max, c = f > .5 ? C.w : tratto(C.w, 6, 4); for (const [x, yy, a, c2] of [[x0 - 8, cy - 30, w + 16, 6], [x0 - 8, cy + h - 2, w + 16, 6], [x0 - 8, cy - 30, 6, h + 30], [x0 + w + 2, cy - 30, 6, h + 30]]) { R4(x - 2, yy - 2, a + 4, c2 + 4, C.k); R4(x, yy, a, c2, c); } }
    if (caldo && !ridotto()) for (let i = 0; i < 7; i++) { const q = (G.t * .9 + i / 7) % 1; cerchio(x0 + 14 + i * (w - 28) / 6, cy - 24 - q * 50, 5 + q * 11, q < .5 ? C.w : null, C.g); }
    if (b.stordito && caldo) for (let i = 0; i < 5; i++) { const a = G.t * 4 + i * 1.26; R4(b.x + Math.cos(a) * 60 - 5, cy - 34 + Math.sin(a) * 10 - 5, 10, 10, C.w, C.k); }
    if (this.aTerra.includes(b.st) && (b.st === 'giu' || b.m === 'fermo') && b.t > .3) { const v = apre ? LOC.t('torchio.moltiplica', { n: String(b.vuln) }) : LOC.t('torchio.tiro'); const yv = b.y + h / 2 + 46 > B.y1 ? cy - 44 : b.y + h / 2 + 30; tw(v, b.x, yv, apre ? C.r : C.k, { bo: C.w, gr: 1 }); if (b.st !== 'giu') { const p = tr([b.x, yv + 4]), n = 40, tot = apre ? this.fase(b).aperta.durata : this.fase(b).raffredda + (b.stordito ? this.cfg.assi.piombo.stordisceRiuscita : 0); box(Math.round(p[0]) - n / 2, Math.round(p[1]), n, 4, C.w, C.k); box(Math.round(p[0]) - n / 2 + 1, Math.round(p[1]) + 1, Math.round((n - 2) * clamp(b.t / tot, 0, 1)), 2, C.k); } } tutto();
  },
  /* il relitto: lamiera spaccata e nucleo aperto, in coordinate del corpo */
  crepe(w, h) { for (const P of [[[-88, -80], [-60, -52], [-70, -30], [-40, -6]], [[92, -40], [60, -26], [66, 0], [34, 14]], [[-20, 36], [-6, 14], [12, 24], [30, 2]]]) { linea(P, C.k, 3); linea(P.map(([x, y]) => [x + 3, y - 3]), C.i); } poli([[62, -84], [102, -84], [102, -52], [84, -62], [76, -76]], C.k); poli([[-30, -84], [30, -84], [22, -70], [-24, -72]], C.k); },
  /* Foglio di Colophon: il premio dell'atto I. x, y = centro, in coordinate logiche */
  colophon(x, y) { const p = tr([x, y]), X = Math.round(p[0]) - 9, Y = Math.round(p[1]) - 12; box(X + 2, Y + 2, 19, 25, scacchi(C.k)); box(X, Y, 19, 25, C.w, C.k); box(X + 14, Y, 5, 5, C.g, C.k); box(X + 4, Y + 4, 7, 2, C.k); for (const [i, w] of [[0, 12], [1, 11], [2, 12], [3, 7]]) box(X + 4, Y + 9 + i * 2, w, 1, i === 3 ? C.g : C.k); box(X + 7, Y + 18, 5, 4, C.k); box(X + 9, Y + 19, 1, 2, C.w); },
  /* barra: soglie di fase incise a 65% e 30%, lastra sotto */
  barra(b) {
    const svela = CutscenePlayer.attivo ? CutscenePlayer.v('barra') : 1; if (svela <= 0) return; if (svela < 1) ritaglia(150, 28, Math.round(252 * svela), 18);
    const x0 = 150, w0 = 252, n = BOSS.torchio.n, L = largo(n, 1, 1), x = x0 + 10 + L, w = w0 - 16 - L; box(x0, 28, w0, 18, C.w, C.k); testo(n, x0 + 4, 33, C.k, { gr: 1 }); righelloPx(x, 31, w, 7, b.hp / b.max, 1, C.k); for (const F of this.cfg.fasi) if (F.a > 0) { const q = x + Math.round(w * F.a); box(q - 1, 29, 3, 10, C.w); box(q, 29, 1, 10, C.r); }
    box(x, 40, w, 4, C.w, C.g); const s = Math.round((w - 2) * b.scudo / this.cfg.scudo.max), lenta = G.room.margini.some(m => m && m.t > 0) && b.scudo < this.cfg.scudo.max; if (s > 0) box(x + 1, 41, s, 2, lenta ? tratto(C.k, 3, 1) : C.g); if (svela < 1) { box(150 + Math.round(252 * svela) - 1, 28, 1, 18, C.k); tutto(); }
  },
  stampaNota(R) { const q = R.nota; if (!q) return; const L = pezzi('torchio.nota.' + q.k, q.azione ? { tasto: glifoFrase(q.azione) } : {}), w = largoPezzi(L) + 12, x = 276 - (w >> 1), y = G.p.y > (AY0 + AY1) / 2 ? 60 : 229; box(x, y, w, 14, C.w, C.k); stampaPezzi(L, x + 6, y + 3); }
};
IA.torchio = (b, dt, p, R) => Torchio.passo(b, dt, p, R);
{ const base = IA.correttore; IA.correttore = (e, dt, p, R) => Torchio.qui(R) ? Torchio.correttore(e, dt, p, R) : base(e, dt, p, R); }
BOSS.torchio.hp = TORCHIO_CFG.vita;
