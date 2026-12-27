/* Bot di prova: usa solo i comandi del giocatore (In.*) e i pulsanti dei menu. Da incollare in console. */
window.Bot = {
  err: [], ultimaDecisione: 0,
  pensa(o) {
    const p = G.p, R = G.room; let mx = 0, my = 0; In.modo = 'mouse'; In.att = false;
    if (R.slot && !o.niente) { const s = R.slot.find(s => !s.venduto && !art(s.id) && s.p <= G.run.grani); if (s) { if (R.vicino === s) In.usaB = .1; return this.vai(s.x, s.y + 40); } }
    if (R.vinta) { const q = R.porte.find(d => d.premioDi === 'bottega' && G.run.grani >= Math.round(5 * RINCARO[G.run.atto])) || R.porte[(R.porte.length - 1) >> 1], t = R.premio ? R.premio : q ? { x: q.x, y: AY0 } : null; if (t) return this.vai(t.x, t.y); return; }
    const E = R.nem.filter(e => e.st !== 'nasce' && !e.inv), vic = E.slice().sort((a, b) => dist(a, p) - dist(b, p))[0];
    // pericolo
    const T = R.tele.filter(t => !t.spazza && (!t.muto || t.h > 30)).find(t => t.t < o.reaz && dentroTele(t, p.x, p.y, p.r + 12));
    const cuc = p.punti.filter(q => q.e).length;
    if (vic) { In.ax = vic.x; In.ay = vic.y - 12; }
    if (T) {
      let best = null, bs = -1; for (let i = 0; i < 36; i++) { const a = i % 12 / 12 * TAU, l = [90, 150, 220][i / 12 | 0], x = p.x + Math.cos(a) * l, y = p.y + Math.sin(a) * l; if (x < B.x0 + 15 || x > B.x1 - 15 || y < B.y0 + 15 || y > B.y1 - 15 || nelVuoto(R, x, y)) continue; const s = R.tele.some(t => dentroTele(t, x, y, p.r)) ? 0 : 1 + Math.random() + (l < 200 ? .3 : 0); if (s > bs) { bs = s; best = a; } }
      if (best !== null) { mx = Math.cos(best); my = Math.sin(best); if (T.t < .22 && p.scatti > 0) In.scattoB = .1; }
    } else if (R.rullo && Math.abs(p.y - R.rullo.y) < 75 && (p.y - R.rullo.y) * R.rullo.dir > 0 && !Torchio.riparo(R, p.x, p.y, R.rullo.dir)) { my = -R.rullo.dir; if (Math.abs(p.y - R.rullo.y) < 55 && p.scatti > 0) In.scattoB = .1; } else {
      for (const b of R.proj) if (!b.am && dist(b, p) < 95 && (p.x - b.x) * b.vx + (p.y - b.y) * b.vy > 0) { const v = Math.hypot(b.vx, b.vy) || 1, s = (p.x - b.x) * -b.vy + (p.y - b.y) * b.vx > 0 ? 1 : -1; mx += -b.vy / v * s; my += b.vx / v * s; if (b.blocco && dist(b, p) < 60) { In.scattoB = .1; } }
      if (!mx && !my && vic) {
        const nc = E.filter(e => !p.punti.some(q => q.e === e) || e.boss).sort((a, b) => dist(a, p) - dist(b, p))[0];
        if (o.aghi && nc && p.aghi > 0 && dist(nc, p) < 520 && Math.random() < .12) { In.ax = nc.x; In.ay = nc.y - 12; In.agoB = .1; }
        if (o.aghi && (cuc >= 3 || cuc >= Math.min(2, E.length) && p.aghi < 1) && p.scatti > 0) { In.scattoB = .1; const a = angTo(vic, p) + 1; mx = Math.cos(a); my = Math.sin(a); }
        else { const d = dist(vic, p), rag = vic.w ? 105 : 68; if (d < rag + 22) In.att = true; if (d > rag) return this.vai(vic.x, vic.y); if (d < rag - 26) { const a = angTo(vic, p); mx = Math.cos(a); my = Math.sin(a); } }
      }
    }
    In.x = mx; In.y = my;
  },
  vai(x, y) { const p = G.p, R = G.room; let a = Math.atan2(y - p.y, x - p.x); if (!vede(R, p, { x, y }, true)) { const D = flusso(R, x, y), [c, q] = cella(p.x, p.y); let b = 1e9; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const u = c + dx, v = q + dy; if (u < 0 || v < 0 || u >= COLS || v >= ROWS) continue; const d = D[u + v * COLS]; if (d < 0 || dx && dy && (D[u + q * COLS] < 0 || D[c + v * COLS] < 0)) continue; if (d + Math.hypot(dx, dy) * .1 < b) { b = d + Math.hypot(dx, dy) * .1; a = Math.atan2(AY0 + (v + .5) * CELL - p.y, AX0 + (u + .5) * CELL - p.x); } } } In.x = Math.cos(a); In.y = Math.sin(a); },
  /* gioca una run; o: {reaz, aghi, dio, atto, passo} */
  gioca(seed, o = {}) {
    o = Object.assign({ reaz: .3, aghi: true, max: 60 * 60 * 25 }, o); profilo.tutorial = true; profilo.righe = o.righe || {}; profilo.tiratura = 0; ui.innerHTML = ''; UI.aperto = null; G.trans = null; G.morteUI = false; timbri = []; nuovaRun(seed); if (o.atto) { G.run.atto = o.atto; G.run.grafo = grafoAtto(seed, o.atto); } if (o.grani) G.run.grani = o.grani; for (const a of o.articoli || []) G.run.articoli[a] = true; calcola(); if (o.passo) G.run.passo = o.passo; for (const c of o.chiose || []) prendiChiosa(c, true);
    G.p.hp = G.p.max; creaStanza(o.stanza || G.run.grafo.col[G.run.passo][0]); G.stato = 'gioco'; const log = []; let cur = G.room, hp0 = G.p.hp, t0 = 0, n = 0, perso = 0, prec = G.p.hp;
    const chiudi = () => { log.push(`${G.run.atto}.${G.run.passo}`); };
    while (n++ < o.max) {
      if (G.stato === 'scelta') { blocco0 = 0; if (UI.aperto && UI.aperto.classList.contains('finale')) return { fine: 'VINTO', t: G.run.tempo | 0, log }; const L = ui.querySelectorAll('.scheda'); const b = ui.querySelector('[data-no]') || L[Math.floor(Math.random() * L.length)] || ui.querySelector('button'); b.click(); continue; }
      if (G.stato === 'morte') { log.push(cur.k + ':' + (cur.bozza || '') + ' MORTO ' + G.run.causa); return { fine: 'morto', k: cur.k, causa: G.run.causa, t: G.run.tempo | 0, log }; }
      if (G.stato === 'pausa') { UI.chiudi(); }
      if (G.stato === 'gioco' && !G.trans) this.pensa(o); if (o.dio) G.p.hp = Math.max(G.p.hp, G.p.max);
      const h = G.p.hp; passo(1 / 60); if (o.disegna && n % 20 === 0) disegna(); if (G.p.hp < h) perso += h - G.p.hp;
      if (G.room !== cur) { log.push(`${cur.k}:${cur.bozza}/${cur.premioDi} g${G.run.grani} [${Object.keys(G.run.articoli)}] ${(cur.t).toFixed(0)}s -${perso | 0} sat${cur.sat.toFixed(1)}`); perso = 0; cur = G.room; }
      if (cur.t > (o.stallo || 260)) return { fine: 'STALLO', k: cur.k, bozza: cur.bozza, premio: cur.premioDi, nem: cur.nem.map(e => [e.tipo, e.x | 0, e.y | 0, e.st, e.hp | 0]), onde: cur.onde.length, sp: cur.spawn.length, p: [G.p.x | 0, G.p.y | 0], vinta: cur.vinta, log };
    }
    return { fine: 'tempo', log };
  }
};
/* porta la scena a un istante e la congela, per guardarla */
window.Scena = (seed, stanza, atto, sec, o = {}) => { G.stop = 0; const v = Bot.gioca(seed, Object.assign({ dio: true, stanza, atto, passo: 1, max: Math.round(sec * 60) }, o)); ui.innerHTML = ''; UI.aperto = null; G.stato = 'gioco'; G.trans = null; G.stop = 1e9; return v.fine + ' ' + G.room.nem.map(e => e.tipo + ':' + e.st).join(','); };
