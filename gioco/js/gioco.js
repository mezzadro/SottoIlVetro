'use strict';
/* Simulazione. Passo fisso a 60 Hz; nessun disegno qui dentro. */

/* ---------- profilo (resta) ---------- */
const CHIAVE = 'sotto-il-vetro:profilo';
const PROFILO0 = { v: 1, frammenti: 0, righe: {}, memorie: [], vinte: 0, risalite: 0, grani: 0, record: 0, tiratura: 0, tiraturaMax: 0, tutorial: false, finali: [], opz: { generale: 0.8, musica: 0.6, effetti: 0.8, muto: false, grande: false, riduci: false, lingua: null, tasti: null, pad: null, zone: null, vibra: true } };
let profilo = JSON.parse(JSON.stringify(PROFILO0));
try { const s = JSON.parse(localStorage.getItem(CHIAVE)); if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) profilo.opz.riduci = PROFILO0.opz.riduci = true; if (s && s.opz && s.opz.scosse === false && s.opz.riduci === undefined) s.opz.riduci = true; /* fino alla v1.3 */ if (s && s.v === 1) profilo = Object.assign(profilo, s, { opz: Object.assign({}, PROFILO0.opz, s.opz) }); } catch (e) { /* archivio non disponibile: si gioca lo stesso */ }
function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(profilo)); } catch (e) { } }
const riga = id => profilo.righe[id] || 0;

/* ---------- stato ---------- */
const G = { stato: 'menu', t: 0, beat: 0, sixt: 0, stop: 0, shake: 0, shx: 0, shy: 0, run: null, room: null, p: null, trans: null };
const In = { x: 0, y: 0, ax: 700, ay: 300, att: false, attB: 0, agoB: 0, scattoB: 0, usaB: 0, modo: 'mouse' };
let B = { x0: AX0, y0: AY0, x1: AX1, y1: AY1 };

/* ---------- run ---------- */
function nuovaRun(seed, giornaliera = false) {
  const p = { x: 0, y: 0, vx: 0, vy: 0, r: 13, hp: 100, max: 100, ang: -Math.PI / 2, aghi: 3, agoT: 0, scatti: 1, scattoT: 0, dash: 0, dvx: 0, dvy: 0, inv: 0, combo: 0, comboT: 0, sw: null, cd: 0, scudo: false, scudoT: 0, punti: [], filoT: 0, passo: 0, flash: 0, fendenti: 0, sx: 0, sy: 0 };
  G.p = p;
  G.run = { grani: Math.min(profilo.grani || 0, 99), articoli: {}, sin: {}, ultimo: { crit: false, blo: 0, stun: 0 }, grafo: grafoAtto(seed, 0), via: [], seed, giornaliera, atto: 0, passo: 0, chiose: {}, reliquie: [], framm: 0, uccisi: 0, serrate: 0, maxSerrata: 0, tempo: 0, ristampe: riga('ristampa'), punto: riga('punto') > 0, livelli: { ink: 0, carta: 0, piombo: 0 }, causa: '', tir: profilo.tiratura, piano: 0, storia: [], offerta: 0 };
  calcola(); p.hp = p.max;
  if (riga('dedica')) { const r = rngPer(seed, 'dedica'); prendiChiosa(r.pick(CHIOSE).id, true); }
  p.aghi = S.aghi; p.scatti = S.scatti;
  profilo.grani = 0; profilo.risalite++; salva();
}
const ha = id => (G.run ? G.run.chiose[id] || 0 : 0);
const rel = id => G.run && G.run.reliquie.includes(id);
const S = {};
const art = id => !!(G.run && G.run.articoli[id]);
const sin = id => !!(G.run && G.run.sin[id]);
/* contatore di tag: principale e secondario valgono uno ciascuno. extra = chiosa ipotetica, per l'anteprima nelle schede */
function conta(a, extra) { let n = rel('nome') ? 1 : 0; for (const id in G.run.chiose) { const c = chiosa(id); if (c.a === a || c.b === a) n += G.run.chiose[id]; } if (extra && (extra.a === a || extra.b === a)) n++; return n; }
const sinergiaOk = (s, extra) => Object.keys(s.c).every(a => conta(a, extra) >= s.c[a]);
function calcola() {
  const p = G.p, L = G.run.livelli, nuovo = [];
  for (const s of SINERGIE) { const ok = sinergiaOk(s); if (ok && !G.run.sin[s.id]) nuovo.push({ a: LOC.t('timbro.composizione'), b: s.n, sin: s.id }); G.run.sin[s.id] = ok; }
  for (const a in L) { const n = conta(a), lv = n >= SOGLIE[1] ? 2 : n >= SOGLIE[0] ? 1 : 0; if (lv > L[a]) nuovo.push({ a: LOC.t('timbro.riuscita'), b: ASSI[a].liv[lv - 1][0] }); L[a] = lv; }
  S.vel = 232 * (1 + 0.12 * ha('penna')) * (1 - 0.04 * ha('pesomorto')) * (L.ink > 1 ? 1.15 : 1) * (art('lucida') ? 1.1 : 1);
  S.impatto = art('fredda') ? 0.8 : 1;
  S.scatti = 1 + ha('doppio'); S.scattoRic = 0.85 * Math.pow(0.85, ha('penna'));
  S.aghi = 3 + riga('agoinciso') + ha('segnalibro');
  S.stecca = (rel('rovente') ? 1.6 : 1); S.portata = 78 * (1 + 0.25 * ha('margine'));
  S.serra = (1 + 0.4 * ha('fusione')) * (rel('ossa') ? 1.6 : 1);
  S.crit = 0.04 + 0.12 * ha('cliche'); S.spinta = 1 + 0.6 * ha('contraccolpo');
  S.ritmo = rel('cuore') ? 1.25 : 1; S.vista = rel('cieco') ? 270 : 0;
  const max = Math.max(30, 100 + 10 * riga('telaio') + 25 * ha('pesomorto') - (rel('nome') ? 35 : 0));
  p.max = max; p.hp = Math.min(p.hp, max);
  return nuovo;
}
function prendiChiosa(id, zitto) {
  if (!zitto) G.run.avviso = { id, d: delta(chiosa(id)), t: 3.4 };
  G.run.chiose[id] = (G.run.chiose[id] || 0) + 1;
  const n = calcola(); if (id === 'pesomorto') cura(25); if (id === 'risguardo') G.p.scudo = true;
  if (!zitto) annuncia(n);
}
/* flash nell'HUD e timbro per ogni soglia o composizione appena raggiunta */
function annuncia(L) { if (!L.length) return; L.forEach((n, i) => { timbra(n.a, n.b, 'k', i * 1.5, true); if (n.sin) G.run.lampoSin = { id: n.sin, t: 2.4 }; }); AudioEngine.fx('sinergia'); G.shake = 8; }
/* ---------- grafo dell'atto: colonne di stanze più un ramo laterale, la Bottega ---------- */
function grafoAtto(seed, atto) {
  const r = rngPer(seed, 'grafo', atto), corte = r.int(2, 3), bottega = atto === 0 ? r.int(1, 2) : r.int(0, 1), col = [];
  for (let k = 0; k < PASSI; k++) {
    if (atto === 0 && k === 0) { col.push([{ premioDi: r.pick(['ink', 'carta', 'piombo']), bozza: 'pulita' }]); continue; }
    const assi = r.shuffle(['ink', 'carta', 'piombo']), mods = r.shuffle(['cromatico', 'pressione', 'fresco', 'vapore', 'oscura']), alt = [];
    if (k === corte) alt.push('corte'); if (k === PASSI - 1 || r() < 0.3) alt.push('colla'); if (r() < 0.5) alt.push('memoria');
    col.push(r.shuffle([assi[0], assi[1], alt.length ? alt[0] : assi[2]].map((pr, i) => ({ premioDi: pr, bozza: pr === 'corte' ? 'pulita' : i === 0 && k < 4 ? 'pulita' : r() < 0.72 ? mods[i] : 'pulita' }))));
  }
  return { col, bottega };
}
function cura(n) { if (rel('rovente')) return; const p = G.p, v = Math.min(n, p.max - p.hp); if (v > 0) { p.hp += v; numero(p.x, p.y - 50, '+' + Math.round(v), 'w'); AudioEngine.fx('cura'); } }

/* ---------- stanze ---------- */
const PASSI = 5; // stanze per atto, poi la Macchina-Autore
const mul = () => { const a = ATTI[G.run.atto], t = G.run.tir; return { hp: a.hp * (1 + G.run.passo * 0.04) * (1 + 0.15 * t), dmg: a.dmg * (1 + 0.12 * t) }; };
function pianoDi(atto, passo) { const [a, b] = ATTI[atto].piani; return passo >= PASSI ? b : Math.round(a + (b - a) * (passo + 0.12) / (PASSI + 0.4)); }

function creaStanza(def) {
  const run = G.run, k = run.atto * 10 + run.passo + (def.premioDi === 'bottega' ? 100 : 0), r = rngPer(run.seed, 'stanza', k, def.tut ? 1 : 0);
  const R = { ...def, t: 0, ost: [], nem: [], proj: [], aghi: [], tele: [], zone: [], fx: [], num: [], gru: [], spawn: [], onde: [], porte: [], sat: 0, refT: 0, vinta: false, premio: null, vapT: 4, rng: rngPer(run.seed, 'lotta', k), tipo: r.pick(['archivio', 'serra', 'macchine']), k, flow: null, flowT: 0, boss: null, npc: null, rumX: 0, rumY: 0 };
  if (r() < 0.6) R.tipo = ['archivio', 'serra', 'macchine'][run.atto];
  B = { x0: AX0, y0: AY0, x1: AX1, y1: AY1 };
  G.room = R; run.piano = pianoDi(run.atto, run.passo) + (def.premioDi === 'bottega' ? 3 : 0); profilo.record = Math.max(profilo.record, run.piano);
  const p = G.p; Object.assign(p, { x: (AX0 + AX1) / 2, y: AY1 - 34, vx: 0, vy: 0, dash: 0, sw: null, punti: [], inv: 1, ang: -Math.PI / 2, aghi: S.aghi, scatti: S.scatti });
  p.sx = p.x; p.sy = p.y;
  R.grani = []; R.vetro = art('antiriflesso');
  if (def.tut) { p.y = AY1 - 150; R.passoTut = 0; [[-150, 0], [0, -60], [150, 0]].forEach(([x, y]) => { const e = nemico('manichino', p.x + x, AY0 + 230 + y); R.nem.push(e); }); return R; }
  if (def.premioDi === 'corte') { R.vinta = true; R.npc = { x: (AX0 + AX1) / 2, y: AY0 + 270, fatto: false }; pianta(R, r, PIANTE[2]); apriPorte(); return R; }
  if (def.premioDi === 'bottega') {
    R.vinta = true; run.bottegaVista = run.atto; R.tipo = 'macchine'; R.npc = { x: (AX0 + AX1) / 2, y: AY0 + 246, bottega: true };
    r.shuffle(ARTICOLI).slice(0, 3).forEach((a, i) => (R.slot = R.slot || []).push(Object.assign(Object.create(a), { p: Math.round(a.p * RINCARO[run.atto]), x: R.npc.x + (i - 1) * 270, y: AY0 + 350 }))); apriPorte(); return R;
  }
  if (sin('corretta')) gru(p.x, p.y - 20);
  if (def.premioDi === 'boss') { creaBoss(R); return R; }
  for (let i = 0; i < 12; i++) { R.ost = []; pianta(R, r, r.pick(PIANTE)); if (connessa(R)) break; R.ost = []; }
  // ondate a budget
  const A = ATTI[run.atto], pr = def.bozza === 'pressione';
  let budget = 4.2 + run.passo * 1.05 + run.atto * 2.6; const nOnde = pr ? 4 : run.passo + run.atto === 0 ? 2 : 3;
  if (pr) budget *= 0.8;
  const pool = A.pool.filter(x => !(run.atto === 0 && run.passo === 0 && x[0] !== 'sgualcito' && x[0] !== 'punzone') && !(run.atto === 0 && run.passo === 1 && x[0] === 'correttore'));
  for (let o = 0; o < nOnde; o++) {
    let b = budget * (0.8 + 0.2 * o), on = [], corr = 0, comp = 0;
    while (b >= 1 && on.length < 9) {
      const ok = pool.filter(x => x[1] <= b + 0.2 && !(x[0] === 'correttore' && (corr > 0 || !on.length)) && !(x[0] === 'compositore' && comp > 0));
      if (!ok.length) break; let tot = ok.reduce((s, x) => s + x[2], 0), q = r() * tot, sc = ok[0];
      for (const x of ok) { q -= x[2]; if (q <= 0) { sc = x; break; } }
      on.push(sc[0]); b -= sc[1]; if (sc[0] === 'correttore') corr++; if (sc[0] === 'compositore') comp++;
    }
    R.onde.push(on);
  }
  R.primaOnda = 0.7; R.nOnde = nOnde; preparaOnda(R);
  if (run.livelli.carta > 1) { gru(p.x - 30, p.y); gru(p.x + 30, p.y); }
  return R;
}
/* le posizioni si decidono in anticipo: la Carta lucida le mostra */
function preparaOnda(R) { R.prossima = R.onde.length ? R.onde[0].map(tipo => { const [x, y] = puntoLibero(R); return { tipo, x, y }; }) : null; }
function lanciaOnda(R) { R.onde.shift(); for (const s of R.prossima) { if (dist(s, G.p) < 150) [s.x, s.y] = puntoLibero(R); chiama(s.tipo, s.x, s.y); R.spawn[R.spawn.length - 1].bottino = true; } preparaOnda(R); }
function pianta(R, r, P) {
  const mx = r() < 0.5, my = r() < 0.4;
  for (const [c, q, w, h, t] of P) {
    const cc = mx ? COLS - c - w : c; let rr = my ? 13 - q - h : q; rr = clamp(rr, 3, 10 - h);
    R.ost.push({ x: AX0 + cc * CELL, y: AY0 + rr * CELL, w: w * CELL, h: h * CELL, tipo: t === 'v' ? 'vuoto' : 'blocco', seme: r.int(0, 9999) });
  }
}
const cella = (x, y) => [clamp(Math.floor((x - AX0) / CELL), 0, COLS - 1), clamp(Math.floor((y - AY0) / CELL), 0, ROWS - 1)];
function bloccata(R, c, q) { const x = AX0 + (c + .5) * CELL, y = AY0 + (q + .5) * CELL; for (const o of R.ost) if (x > o.x - 6 && x < o.x + o.w + 6 && y > o.y - 6 && y < o.y + o.h + 6) return true; return false; }
function flusso(R, tx, ty) {
  const D = new Int16Array(COLS * ROWS).fill(-1), [c0, r0] = cella(tx, ty), q = [c0 + r0 * COLS]; D[q[0]] = 0;
  const bl = new Uint8Array(COLS * ROWS); for (let i = 0; i < bl.length; i++) bl[i] = bloccata(R, i % COLS, (i / COLS) | 0) ? 1 : 0;
  for (let h = 0; h < q.length; h++) { const i = q[h], c = i % COLS, r = (i / COLS) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = c + dx, b = r + dy, j = a + b * COLS; if (a < 0 || b < 0 || a >= COLS || b >= ROWS || bl[j] || D[j] >= 0) continue; D[j] = D[i] + 1; q.push(j); } }
  return D;
}
function connessa(R) { const D = flusso(R, (AX0 + AX1) / 2, AY1 - 34); for (let i = 0; i < D.length; i++) if (D[i] < 0 && !bloccata(R, i % COLS, (i / COLS) | 0)) return false; return true; }

function opzioniPorte() {
  const run = G.run; if (G.room.premioDi === 'boss') return grafoAtto(run.seed, run.atto + 1).col[0];
  return run.passo + 1 >= PASSI ? [{ premioDi: 'boss', bozza: 'pulita' }] : run.grafo.col[run.passo + 1];
}
function apriPorte() {
  const run = G.run, op = opzioniPorte().slice(), R = G.room; if (R.premioDi !== 'boss' && R.premioDi !== 'bottega' && run.passo === run.grafo.bottega && run.bottegaVista !== run.atto) op.push({ premioDi: 'bottega', bozza: 'pulita' });
  const n = op.length; R.porte = op.map((o, i) => ({ ...o, i, x: (AX0 + AX1) / 2 + (i - (n - 1) / 2) * (n > 3 ? 252 : 310), y: AY0 }));
  AudioEngine.fx('porta');
}
function entraPorta(d) {
  const run = G.run; if (G.trans) return;
  let avviso = null; if (!G.room.tut) Mappa.lascia(G.room);
  if (art('fresco') && !G.room.tut && G.room.premioDi !== 'boss') { if (run.grani >= COSTO_PORTA) run.grani -= COSTO_PORTA; else { delete run.articoli.fresco; avviso = [LOC.t('timbro.secco'), LOC.t('timbro.seccoD')]; } }
  if (G.room.tut) { profilo.tutorial = true; run.atrio = true; salva(); }
  else if (G.room.premioDi === 'boss') { cambiaAtto(); avviso = null; }
  else if (d.premioDi !== 'bottega') { run.passo++; }
  if (d.premioDi !== 'bottega') run.via[run.passo] = d.i;
  voltaPagina(() => { creaStanza(d); if (avviso) timbra(...avviso); });
}
/* fine del piano-atto: gli articoli di Bottega si dissolvono, i grani restano */
function cambiaAtto() { const run = G.run; run.atto++; run.passo = 0; run.via = []; run.resto = {}; run.grafo = grafoAtto(run.seed, run.atto); run.articoli = {}; calcola(); }
function compra(s) {
  const run = G.run; if (s.venduto || art(s.id)) return false;
  if (run.grani < s.p) { AudioEngine.fx('vuotoago'); numero(s.x, s.y - 70, LOC.t('bottega.mancano', { n: s.p - run.grani }), 'w'); return false; }
  run.grani -= s.p; s.venduto = true; run.articoli[s.id] = true; calcola(); AudioEngine.fx('acquisto'); timbra(LOC.t('timbro.venduto'), LOC.t('timbro.vendutoD', { n: s.n }), 'k', 0, true); return true;
}
function voltaPagina(fatto, veloce) { G.trans = { t: 0, d: veloce ? 0.8 : 1.25, fatto, ok: false }; AudioEngine.fx('stanza'); }

/* ---------- entità ---------- */
const TIPI = {
  manichino: { r: 16, hp: 60, v: 0 },
  sgualcito: { r: 15, hp: 30, v: 118 }, punzone: { r: 15, hp: 26, v: 80 }, rullo: { r: 20, hp: 50, v: 74 },
  correttore: { r: 14, hp: 26, v: 128 }, timbro: { r: 20, hp: 56, v: 60 }, cesoia: { r: 15, hp: 36, v: 165 },
  compositore: { r: 21, hp: 150, v: 58, elite: true }, refuso: { r: 13, hp: 20, v: 96 }
};
let UID = 1;
function nemico(tipo, x, y) {
  const T = TIPI[tipo], m = tipo === 'manichino' ? { hp: 1, dmg: 1 } : mul(), R = G.room;
  return { id: UID++, tipo, x, y, r: T.r, hp: T.hp * m.hp, max: T.hp * m.hp, v: T.v * (1 + 0.05 * G.run.tir), dm: m.dmg, elite: !!T.elite, st: 'nasce', t: 0.25, kx: 0, ky: 0, stun: 0, slow: 0, blo: 0, bloT: 0, bloD: 0, flash: 0, ang: 0, passo: Math.random() * 9, cd: 0.6 + R.rng() * 1.2, yank: null, z: 0, fase: 0, muto: 0 };
}
function puntoLibero(R, lontano = 230) {
  const r = R.rng; for (let i = 0; i < 60; i++) { const c = r.int(1, COLS - 2), q = r.int(1, ROWS - 2), x = AX0 + (c + .5) * CELL, y = AY0 + (q + .5) * CELL; if (!bloccata(R, c, q) && Math.hypot(x - G.p.x, y - G.p.y) > lontano) return [x, y]; }
  return [(AX0 + AX1) / 2, AY0 + 60];
}
function chiama(tipo, x, y, rit = 0.75) { if (x === undefined) [x, y] = puntoLibero(G.room); G.room.spawn.push({ tipo, x, y, t: rit, d: rit }); }

const solido = o => o.tipo !== 'vuoto';
/* cerchio contro rettangoli; restituisce true se ha urtato qualcosa */
function risolvi(e, R, vuoti = true) {
  let urto = false;
  for (const o of R.ost) {
    if (!vuoti && o.tipo === 'vuoto') continue; if (o.tipo === 'piatto') continue;
    const nx = clamp(e.x, o.x, o.x + o.w), ny = clamp(e.y, o.y, o.y + o.h); let dx = e.x - nx, dy = e.y - ny, d2 = dx * dx + dy * dy;
    if (d2 >= e.r * e.r) continue; urto = true;
    if (d2 > 0.0001) { const d = Math.sqrt(d2); e.x = nx + dx / d * e.r; e.y = ny + dy / d * e.r; }
    else { const l = e.x - o.x, r = o.x + o.w - e.x, t = e.y - o.y, b = o.y + o.h - e.y, m = Math.min(l, r, t, b); if (m === l) e.x = o.x - e.r; else if (m === r) e.x = o.x + o.w + e.r; else if (m === t) e.y = o.y - e.r; else e.y = o.y + o.h + e.r; }
  }
  const x = clamp(e.x, B.x0 + e.r, B.x1 - e.r), y = clamp(e.y, B.y0 + e.r, B.y1 - e.r); if (x !== e.x || y !== e.y) urto = true; e.x = x; e.y = y;
  return urto;
}
const nelVuoto = (R, x, y) => R.ost.find(o => o.tipo === 'vuoto' && x > o.x + 4 && x < o.x + o.w - 4 && y > o.y + 4 && y < o.y + o.h - 4);
function segRett(x0, y0, x1, y1, o, m = 0) {
  let t0 = 0, t1 = 1; const dx = x1 - x0, dy = y1 - y0;
  for (const [p, q] of [[-dx, x0 - o.x + m], [dx, o.x + o.w + m - x0], [-dy, y0 - o.y + m], [dy, o.y + o.h + m - y0]]) { if (p === 0) { if (q < 0) return false; } else { const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } } }
  return true;
}
const vede = (R, a, b, vuoti) => !R.ost.some(o => (vuoti || solido(o)) && o.tipo !== 'piatto' && segRett(a.x, a.y, b.x, b.y, o, vuoti ? 10 : 0));
function distSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0; return Math.hypot(px - ax - dx * t, py - ay - dy * t); }
function incrocia(a, b, c, d) { const s = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; }

/* ---------- effetti ---------- */
const FX = o => { const R = G.room; if (R.fx.length < 260) { o.d = o.t; R.fx.push(o); } };
function numero(x, y, s, col = 'k', big) { G.room.num.push({ x: x + (Math.random() - .5) * 14, y, s: String(s), col, t: big ? 0.9 : 0.6, d: big ? 0.9 : 0.6, big }); }
function cenere(x, y, n = 12, col) { for (let i = 0; i < n; i++) FX({ k: 'cenere', x: x + (Math.random() - .5) * 26, y: y - Math.random() * 34, vx: (Math.random() - .5) * 46, vy: -18 - Math.random() * 46, s: 3 + Math.random() * 6, rot: Math.random() * 3, t: 0.5 + Math.random() * 0.6, col: col || (Math.random() < .6 ? 'k' : 'g') }); }
function schizzo(x, y, a, n = 5) { for (let i = 0; i < n; i++) { const b = a + (Math.random() - .5) * 1.1, v = 60 + Math.random() * 190; FX({ k: 'goccia', x, y, vx: Math.cos(b) * v, vy: Math.sin(b) * v, s: 2 + Math.random() * 5, t: 0.25 + Math.random() * 0.25 }); } }
function scuoti(n) { G.shake = Math.max(G.shake, n); }
let timbri = [];
function timbra(a, b, col = 'k', rit = 0, zitto = false) { timbri = timbri.filter(t => t.t > 0 && (rit || t.col !== col || t.rit > 0)).slice(-4); timbri.push({ a, b, col, t: 2.1, d: 2.1, rit }); if (!rit && !zitto) AudioEngine.fx('timbro'); }

/* ---------- danni ---------- */
function ferisci(e, dmg, o = {}) {
  if (e.hp <= 0 || e.st === 'nasce' && e.tipo !== 'manichino' || e.inv) return 0;
  const R = G.room; let crit = false;
  if (o.dir) dmg *= S.impatto; if (sin('errata') && inRefuso(e)) dmg *= 1.35;
  if (e.stun > 0 && ha('lega')) dmg *= 1 + 0.3 * ha('lega');
  if (o.crit || (!o.dot && Math.random() < S.crit)) { dmg *= 2; crit = true; }
  if (o.dir) { G.run.ultimo = { crit, blo: o.blo || 0, stun: o.stun || 0 }; if (art('fresco')) { e.morso = 5; e.morsoT = 0.22; } }
  e.hp -= dmg; e.flash = 0.09;
  if (o.kb && !e.boss) { const k = o.kb * S.spinta * (e.elite ? 0.35 : 1) * (R.bozza === 'fresco' ? 2 : 1); e.kx += Math.cos(o.ang) * k; e.ky += Math.sin(o.ang) * k; e.spinto = 0.3; }
  if (o.stun && !e.boss) { if (sin('pesante') && !o.evo) cornice(e.x, e.y); e.stun = Math.max(e.stun, o.stun * (e.elite ? 0.5 : 1)); if (!e.elite || o.stun >= .7) annulla(e); }
  if (crit) { FX({ k: 'sbavatura', x: e.x, y: e.y - 18, t: 0.3, ang: o.ang || 0, seme: Math.random() * 99 }); AudioEngine.fx('critico'); }
  if (!o.dot || dmg >= 4) numero(e.x, e.y - 40, Math.max(1, Math.round(dmg)), crit ? 'crit' : 'k', crit || dmg >= 30);
  if (e.hp <= 0) uccidi(e);
  return dmg;
}
/* in Refuso: i Refusi sempre, tutti gli altri quando la Cadenza ha superato la metà */
const inRefuso = e => e.tipo === 'refuso' || !!G.room && G.room.sat >= 0.5 && !G.room.npc && !G.room.tut;
/* danno di evocazioni e trappole: con Bozza Corretta eredita l'ultimo colpo del Legatore */
function evoca(e, dmg, o = {}) {
  o.evo = true; if (sin('corretta')) { const u = G.run.ultimo; if (u.crit) o.crit = true; if (u.blo) macchia(e, u.blo); if (u.stun && (e.evoT || 0) < G.t) { e.evoT = G.t + 1.5; o.stun = Math.max(0.35, u.stun * 0.5); } }
  return ferisci(e, dmg, o);
}
function cornice(x, y) { const R = G.room, v = R.zone.filter(z => z.k === 'bordo'), z = v.find(z => Math.hypot(z.x - x, z.y - y) < 48); if (z) { z.t = z.d; return; } if (v.length >= 4) v[0].t = 0; R.zone.push({ k: 'bordo', x, y, r: 46, t: 2.8, d: 2.8 }); }
function traccia(x, y) { const R = G.room, v = R.zone.filter(z => z.k === 'autore'); if (v.length >= 16) v[0].t = 0; R.zone.push({ k: 'autore', x, y, r: 20, t: 6, d: 6, seme: Math.random() * 99 }); }
function scoppia(z) {
  const R = G.room; z.t = 0; FX({ k: 'scoppio', x: z.x, y: z.y, t: 0.28, r: 78 }); schizzo(z.x, z.y, Math.random() * 6, 7); scuoti(4); AudioEngine.fx('scoppio', 1, z.x);
  for (const e of R.nem.slice()) if (e.st !== 'nasce' && !e.inv && dentroNemico(e, z.x, z.y, 74)) { macchia(e, 2); evoca(e, 15, { ang: Math.atan2(e.y - z.y, e.x - z.x), kb: 160 }); }
  for (const v of R.zone) if (v.k === 'autore' && v !== z && v.t > 0 && v.miccia === undefined && Math.hypot(v.x - z.x, v.y - z.y) < 95) v.miccia = 0.07;
}
function annulla(e) { G.room.tele = G.room.tele.filter(t => t.di !== e || t.fisso); if (e.st !== 'nasce') { e.st = 'cammina'; e.cd = Math.max(e.cd, 0.5); e.z = 0; } }
function macchia(e, n) { if (e.boss && e.inv) return; const cap = G.run.livelli.ink > 0 ? 12 : 5; e.blo = Math.min(cap, e.blo + n); e.bloD = 1.4; }
function uccidi(e) {
  const R = G.room, run = G.run;
  if (e.tipo === 'manichino') { e.hp = e.max; return; }
  R.tele = R.tele.filter(t => t.di !== e); G.p.punti = G.p.punti.filter(q => q.e !== e);
  if (e.boss) { vintoBoss(e); return; }
  R.nem = R.nem.filter(x => x !== e); run.uccisi++; FX({ k: 'dissolvi', e: { tipo: e.tipo, x: e.x, y: e.y, id: e.id, ang: e.ang || 0, pa: e.pa || 0 }, x: e.x, y: e.y, t: 0.5 });
  if (e.bottino) { const n = e.elite ? 3 : Math.random() < BOZZE[R.bozza].gr ? 1 : 0; for (let i = 0; i < n; i++) lasciaGrano(e.x, e.y); }
  cenere(e.x, e.y, e.elite ? 26 : 13, e.tipo === 'refuso' ? 'r' : undefined); AudioEngine.fx('morte', e.elite ? 1.3 : 1, e.x);
  if (e.blo > 0) {
    if (ha('capillare')) { schizzo(e.x, e.y - 10, Math.random() * 6, 12); for (const n of R.nem) if (dist(n, e) < 130) macchia(n, Math.ceil(e.blo * (0.5 + 0.5 * ha('capillare')))); }
    if (ha('salasso') && Math.random() < ha('salasso') / 6) cura(4);
  }
  if (run.livelli.ink > 1) G.p.scatti = Math.min(S.scatti, G.p.scatti + 1);
  if (rel('cuore')) R.sat = Math.max(0, R.sat - 0.025);
  if (e.elite) { run.framm += 3; numero(e.x, e.y - 60, LOC.t('timbro.frammenti', { n: 3 }), 'w'); }
}
function lasciaGrano(x, y) { const a = Math.random() * TAU; G.room.grani.push({ x, y, r: 6, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, t: 0 }); AudioEngine.fx('granocade', 1, x); }
function feritoGiocatore(dmg, causa) {
  const p = G.p, R = G.room; if (p.inv > 0 || p.dash > 0 || p.hp <= 0 || G.trans || R.tut || G.godi) return false;
  if (p.scudo) { p.scudo = false; p.scudoT = 12 / ha('risguardo'); p.inv = 0.6; FX({ k: 'strappo', x: p.x, y: p.y - 20, t: 0.4 }); AudioEngine.fx('carta'); return true; }
  dmg = Math.round(dmg); p.hp -= dmg; p.inv = 0.75; p.flash = 0.18; G.stop = 0.07; scuoti(9); numero(p.x, p.y - 56, '-' + dmg, 'r', true); AudioEngine.fx('ferita');
  FX({ k: 'ferita', x: p.x, y: p.y, t: 0.25 }); G.run.causa = causa;
  if (p.hp <= 0) {
    if (G.run.punto) { G.run.punto = false; p.hp = 35; p.inv = 2; timbra(LOC.t('timbro.punto'), LOC.t('timbro.puntoD')); return true; }
    p.hp = 0; muori();
  }
  return true;
}
function muori() { G.stato = 'morte'; G.morteT = 0; cenere(G.p.x, G.p.y, 40, 'k'); AudioEngine.fx('rilegatura'); InputManager.vibra('rilegatura'); scuoti(14); G.p.punti = []; }
/* grani: persi alla rilegatura, salvo la Riga incisa */
function chiudiConti() { profilo.frammenti += G.run.framm; profilo.grani = Math.floor(G.run.grani * 0.4 * riga('tasca')); salva(); }

/* ---------- il filo ---------- */
function lanciaAgo() {
  const p = G.p, R = G.room; if (p.aghi < 1) { AudioEngine.fx('vuotoago'); return false; }
  p.aghi--; let a = mira(); R.aghi.push({ x: p.x + Math.cos(a) * 14, y: p.y - 6 + Math.sin(a) * 14, vx: Math.cos(a) * 980, vy: Math.sin(a) * 980, a, l: 0, colpiti: [] });
  p.ang = a; AudioEngine.fx('ago'); rumore(); return true;
}
const rumore = () => { G.room.rumX = G.p.x; G.room.rumY = G.p.y; };
function cuci(e) {
  const p = G.p; ferisci(e, 6, { ang: 0, dir: true, blo: 3 * ha('intinto') }); if (sin('autore')) traccia(e.x, e.y); if (ha('intinto')) { macchia(e, 3 * ha('intinto')); schizzo(e.x, e.y - 14, 0, 4); AudioEngine.asse('ink', 0.6, e.x); }
  if (e.hp <= 0) return; if (e.boss || !p.punti.some(q => q.e === e)) p.punti.push({ e });
  p.filoT = 5; AudioEngine.fx('punto', p.punti.length);
}
function ancora(x, y) { const p = G.p; p.punti = p.punti.filter(q => q.e); p.punti.push({ x, y }); p.filoT = 5; AudioEngine.fx('punto', 1); FX({ k: 'anello', x, y, t: 0.2, r: 16 }); }
const px = q => q.e ? q.e.x : q.x, py = q => q.e ? q.e.y - 14 : q.y;
function serra() {
  const p = G.p, R = G.room, pt = p.punti; if (!pt.length) return; p.punti = [];
  const en = [...new Set(pt.filter(q => q.e && !q.e.boss && q.e.hp > 0).map(q => q.e))], bq = pt.filter(q => q.e && q.e.boss && q.e.hp > 0), anc = pt.find(q => !q.e);
  const n = en.length + (G.run.livelli.piombo > 1 ? 1 : 0); if (!en.length && !bq.length) return;
  const boss = bq.length ? bq[0].e : null; let tx, ty;
  if (boss) { tx = boss.x; ty = boss.y; } else if (anc) { tx = anc.x; ty = anc.y; } else if (en.length === 1) { const a = angTo(en[0], p); const d = Math.max(0, dist(en[0], p) - 46); tx = en[0].x + Math.cos(a) * d; ty = en[0].y + Math.sin(a) * d; } else { tx = en.reduce((s, e) => s + e.x, 0) / en.length; ty = en.reduce((s, e) => s + e.y, 0) / en.length; }
  const dmg = (8 * n ** 1.25 + (anc ? 8 : 0)) * S.serra;
  G.run.serrate++; G.run.maxSerrata = Math.max(G.run.maxSerrata, en.length); if (R.tut && en.length >= 2) R.serrate = (R.serrate || 0) + 1;
  R.fili = { p: pt.map(q => ({ x: px(q), y: py(q) })), t: 0.18 };
  const gruppo = { tx, ty, n: en.length, resto: en.length, dmg, boss };
  en.forEach((e, i) => { const a = i / en.length * TAU, s = en.length > 1 ? 13 : 0, w = e.elite && !anc ? 0.45 : 1; annulla(e); e.yank = { x0: e.x, y0: e.y, tx: lerp(e.x, tx + Math.cos(a) * s, w), ty: lerp(e.y, ty + Math.sin(a) * s, w), t: 0, g: gruppo }; e.stun = 0.5; });
  if (boss) { ferisci(boss, (10 * bq.length + 14 * en.length) * S.serra, { ang: 0, dir: true }); scuoti(5 + en.length * 2); FX({ k: 'anello', x: boss.x, y: boss.y, t: 0.3, r: 70 }); }
  AudioEngine.fx('serra'); G.stop = 0.03;
}
function schianto(g, x, y) {
  const R = G.room, n = g.n; if (!n) return; scuoti(3 + n * 2.6); G.stop = Math.min(0.13, 0.03 + n * 0.022); AudioEngine.fx('schianto', n);
  FX({ k: 'schianto', x, y, t: 0.32, n, r: 34 + n * 14 });
  if (n >= 3) { numero(x, y - 76, '×' + n, 'crit', true); }
  if (n >= 2 && G.run.livelli.carta > 0) R.zone.push({ k: 'griglia', x, y, r: 140, t: 3, d: 3 });
  if (n >= 2) for (let i = 0; i < ha('origami'); i++) gru(x, y);
  if (ha('caduta')) { FX({ k: 'forma', x, y, t: 0.45 }); for (const e of R.nem.slice()) if (Math.hypot(e.x - x, e.y - y) < 95) ferisci(e, 14 * ha('caduta'), { ang: Math.atan2(e.y - y, e.x - x), kb: 260 }); AudioEngine.asse('piombo', 1, x); InputManager.vibra('piombo'); }
  if (n >= 3 && G.run.livelli.piombo > 0) { FX({ k: 'onda', x, y, t: 0.5, r: 700 }); for (const e of R.nem) if (!e.boss) { e.stun = Math.max(e.stun, 1); annulla(e); if (sin('pesante')) cornice(e.x, e.y); } }
}
function gru(x, y) { const R = G.room, max = G.run.livelli.carta > 1 ? 6 : 3; if (R.gru.length >= max) R.gru.shift(); R.gru.push({ x, y, vx: 0, vy: 0, t: 14, cd: 0.3, a: Math.random() * 6 }); }

/* ---------- giocatore ---------- */
function mira() {
  const p = G.p; if (In.modo === 'mouse') return Math.atan2(In.ay - (p.y - 10), In.ax - p.x);
  if (In.modo === 'pad' && In.stick !== undefined && In.stick !== null) return In.stick;
  let best = null, bd = 480; for (const e of G.room.nem) { if (e.st === 'nasce') continue; const d = dist(e, p) - (p.punti.some(q => q.e === e) && !e.boss ? -260 : 0); if (d < bd) { bd = d; best = e; } }
  if (best) return angTo(p, best); return In.x || In.y ? Math.atan2(In.y, In.x) : p.ang;
}
/* il colpo suona come l'asse dominante della build; il terzo pesa sempre come piombo */
function suonaColpo(terzo, x) {
  const n = { ink: conta('ink'), carta: conta('carta'), piombo: conta('piombo') }, a = Object.keys(n).reduce((m, k) => n[k] > n[m] ? k : m);
  AudioEngine.fx('colpo', 1, x); if (terzo) { AudioEngine.asse('piombo', 1, x); InputManager.vibra('piombo'); } if (n[a] && !(terzo && a === 'piombo')) AudioEngine.asse(a, terzo ? 0.7 : 0.8, x);
}
function muoviGiocatore(dt) {
  const p = G.p, R = G.room; let ix = In.x, iy = In.y; const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
  p.inv -= dt; p.flash -= dt; p.cd -= dt; p.comboT -= dt; In.attB -= dt; In.agoB -= dt; In.scattoB -= dt; In.usaB -= dt;
  if (p.aghi < S.aghi) { p.agoT += dt; if (p.agoT > 1.15) { p.agoT = 0; p.aghi++; } } else p.agoT = 0;
  if (p.scatti < S.scatti) { p.scattoT += dt; if (p.scattoT > S.scattoRic) { p.scattoT = 0; p.scatti++; } } else p.scattoT = 0;
  if (ha('risguardo') && !p.scudo) { p.scudoT -= dt; if (p.scudoT <= 0) p.scudo = true; }
  if (p.punti.length) { p.filoT -= dt; if (p.filoT <= 0) p.punti = []; }
  if (!(p.dash > 0)) p.ang = mira();
  // scatto = strappo
  if (In.scattoB > 0 && p.scatti > 0 && p.dash <= 0) {
    In.scattoB = 0; p.scatti--; const a = l > 0.2 ? Math.atan2(iy, ix) : p.ang; p.dash = 0.17; p.dvx = Math.cos(a) * 880; p.dvy = Math.sin(a) * 880; p.inv = Math.max(p.inv, 0.26); p.sw = null; p.sx = p.x; p.sy = p.y; p.scie = 0; p.ext = 0.09;
    AudioEngine.fx('scatto'); rumore(); FX({ k: 'scatto', x: p.x, y: p.y, a, t: 0.22 });
    if (ha('paravento')) AudioEngine.asse('carta', 0.6);
    if (ha('paravento')) R.zone.push({ k: 'foglio', x: p.x, y: p.y - 12, a: a + Math.PI / 2, r: 46 * (0.7 + 0.3 * ha('paravento')), t: 3, d: 3 });
    serra();
  }
  if (p.dash > 0) {
    p.dash -= dt; const passi = 2; for (let i = 0; i < passi; i++) { p.x += p.dvx * dt / passi; p.y += p.dvy * dt / passi; risolvi(p, R, false); }
    for (const z of R.zone) if (z.k === 'autore' && z.t > 0 && z.miccia === undefined && Math.hypot(z.x - p.x, z.y - p.y) < z.r + 18) z.miccia = 0.02;
    if (ha('scia')) { p.scie -= dt; if (p.scie <= 0) { p.scie = 0.03; R.zone.push({ k: 'scia', x: p.x, y: p.y, r: 24 + 6 * ha('scia'), t: 2.6, d: 2.6, seme: Math.random() * 99 }); } }
    if (p.dash <= 0 && p.ext > 0 && nelVuoto(R, p.x, p.y)) { p.dash = dt; p.ext -= dt; }
    if (p.dash <= 0) { if (nelVuoto(R, p.x, p.y)) { p.dash = 0; p.x = p.sx; p.y = p.sy; cenere(p.x, p.y, 14, 'i'); p.inv = 0; feritoGiocatore(10, 'vuoto'); } p.vx = p.dvx * 0.22; p.vy = p.dvy * 0.22; }
  } else {
    const len = p.sw && p.sw.t < p.sw.d * 0.7 ? 0.5 : 1, acc = R.bozza === 'fresco' ? 2.6 : 15, f = 1 - Math.exp(-acc * dt);
    p.vx += (ix * S.vel * len * (R.bozza === 'fresco' ? 1.15 : 1) - p.vx) * f; p.vy += (iy * S.vel * len * (R.bozza === 'fresco' ? 1.15 : 1) - p.vy) * f;
    p.x += p.vx * dt; p.y += p.vy * dt; if (R.nastro) { p.x += R.nastro * dt; } risolvi(p, R);
  }
  const orma = Math.floor(p.passo / 3.6); p.passo += Math.hypot(p.vx, p.vy) * dt / 15; if (p.dash <= 0 && Math.floor(p.passo / 3.6) !== orma) AudioEngine.fx('passo');
  // ago
  if (In.agoB > 0 && p.dash <= 0) { In.agoB = 0; lanciaAgo(); }
  // stecca
  if ((In.att || In.attB > 0) && p.cd <= 0 && p.dash <= 0) {
    In.attB = 0; if (p.comboT <= 0) p.combo = 0; const c = p.combo, terzo = c === 2, d = (terzo ? 0.4 : 0.27) / S.ritmo;
    p.sw = { t: 0, d, c, a: p.ang, hit: new Set(), arco: terzo ? 2.7 : 2.1, r: S.portata * (terzo ? 1.12 : 1) }; p.cd = d + (terzo ? 0.1 : 0.02); p.comboT = d + 0.4; p.combo = (c + 1) % 3;
    p.vx += Math.cos(p.ang) * 120; p.vy += Math.sin(p.ang) * 120; AudioEngine.fx(terzo ? 'fendente3' : 'fendente'); rumore();
    if (rel('rovente') && ++p.fendenti % 8 === 0) { const i = p.inv; p.inv = 0; if (p.hp > 3) { p.hp -= 3; numero(p.x, p.y - 50, '-3', 'r'); } p.inv = i; }
  }
  if (p.sw) {
    const s = p.sw; s.t += dt; const f = s.t / s.d;
    if (f > 0.12 && f < 0.62) {
      for (const e of R.nem.slice()) {
        if (s.hit.has(e) || e.st === 'nasce' && e.tipo !== 'manichino') continue; const d = dist(e, p), a = angTo(p, e);
        const vicino = e.boss ? colpisceBoss(e, p, s) : d < s.r + e.r && (Math.abs(angDiff(a, s.a)) < s.arco / 2 + Math.atan2(e.r, Math.max(d, 1)) || d < e.r + 16);
        if (!vicino || !e.boss && !vede(R, p, e)) continue; s.hit.add(e);
        const dm = (s.c === 2 ? 20 : 12) * S.stecca * (0.93 + Math.random() * 0.14);
        if (ha('macchia')) { macchia(e, ha('macchia')); schizzo(e.x, e.y - 14, a, 5); }
        if (sin('autore') && s.c < 2) { traccia(e.x, e.y); traccia((e.x + p.x) / 2, (e.y + p.y) / 2); }
        ferisci(e, dm, { dir: true, blo: ha('macchia'), ang: a, kb: s.c === 2 ? 430 : 170, stun: s.c === 2 && ha('interlinea') ? 0.8 * ha('interlinea') : 0 });
        G.stop = Math.max(G.stop, s.c === 2 ? 0.06 : 0.032); scuoti(s.c === 2 ? 4 : 1.6); suonaColpo(s.c === 2, e.x);
        FX({ k: 'taglio', x: e.x, y: e.y - 14, a: a + (s.c % 2 ? 0.7 : -0.7), t: 0.13 }); p.agoT += 0.3;
      }
      for (const o of R.ost) if (o.tipo === 'barriera' && !s.hit.has(o)) { const q = { x: clamp(p.x, o.x, o.x + o.w), y: clamp(p.y, o.y, o.y + o.h) }; if (dist(q, p) < s.r && Math.abs(angDiff(angTo(p, q), s.a)) < s.arco / 2 + .3) { s.hit.add(o); o.hp -= s.c === 2 ? 2 : 1; o.flash = .08; AudioEngine.fx('colpo'); if (o.hp <= 0) o.ttl = 0; } }
      if (ha('piega')) for (const b of R.proj) if (!b.am && !b.blocco && dist(b, p) < s.r + 12 && Math.abs(angDiff(angTo(p, b), s.a)) < s.arco / 2) { b.am = true; const v = Math.hypot(b.vx, b.vy) * 1.7; b.vx = Math.cos(s.a) * v; b.vy = Math.sin(s.a) * v; b.dmg = 14 * ha('piega'); b.t = 2; AudioEngine.asse('carta', 0.9, b.x); }
      if (s.c === 2 && ha('corpo72') && !s.onda) { s.onda = true; const x = p.x + Math.cos(s.a) * 40, y = p.y + Math.sin(s.a) * 40; FX({ k: 'blocchi', x, y, r: 115, t: 0.35 }); scuoti(6); AudioEngine.asse('piombo', 1.2, x); for (const e of R.nem.slice()) if (!s.hit.has(e) && Math.hypot(e.x - x, e.y - y) < 115 + e.r) ferisci(e, 10 * ha('corpo72'), { ang: Math.atan2(e.y - y, e.x - x), kb: 320 }); }
    }
    if (s.t >= s.d) p.sw = null;
  }
  if (ha('quaderno')) for (let i = 0; i < 2 * ha('quaderno'); i++) {
    const a = G.t * 2.6 + i / (2 * ha('quaderno')) * TAU, x = p.x + Math.cos(a) * 62, y = p.y - 8 + Math.sin(a) * 62;
    for (const b of R.proj) if (!b.am && !b.blocco && Math.hypot(b.x - x, b.y - y) < 20) { b.t = 0; FX({ k: 'strappo', x, y, t: 0.2 }); }
    for (const e of R.nem) if ((e.orb || 0) < G.t && Math.hypot(e.x - x, e.y - y - 6) < e.r + 14) { e.orb = G.t + 0.55; AudioEngine.asse('carta', 0.5, e.x); evoca(e, 7, { ang: angTo(p, e), kb: 120 }); }
  }
}
function colpisceBoss(e, p, s) { if (e.inv) return false; if (e.w) { const q = { x: clamp(p.x, e.x - e.w / 2, e.x + e.w / 2), y: clamp(p.y, e.y - e.h / 2, e.y + e.h / 2) }; return dist(q, p) < s.r && (dist(q, p) < 18 || Math.abs(angDiff(angTo(p, q), s.a)) < s.arco / 2 + 0.25); } return dist(e, p) < s.r + e.r; }
const dentroNemico = (e, x, y, m) => e.w ? Math.abs(x - e.x) < e.w / 2 + m && Math.abs(y - e.y) < e.h / 2 + m : Math.hypot(e.x - x, e.y - 12 - y) < e.r + m + 5;

/* ---------- segnali d'attacco: tutto ciò che ferisce prima si annuncia ---------- */
/* ogni segnale rosso passa da qui: è anche il punto unico del suono d'avviso */
function tele(o) { o.d = o.t; G.room.tele.push(o); AudioEngine.fx('telegrafo', 1, o.di ? o.di.x : o.x); return o; }
function dentroTele(t, x, y, r) {
  if (t.k === 'cerchio') return Math.hypot(x - t.x, y - t.y) < t.r + r * 0.5;
  if (t.k === 'tuttotranne') return !t.salvi.some(s => Math.hypot(x - s.x, y - s.y) < s.r);
  const c = Math.cos(-t.a || 0), s = Math.sin(-t.a || 0), dx = x - t.x, dy = y - t.y, u = dx * c - dy * s, v = dx * s + dy * c;
  return u > (t.c ? -t.w / 2 : 0) - r * .5 && u < (t.c ? t.w / 2 : t.w) + r * .5 && Math.abs(v) < t.h / 2 + r * 0.5;
}
function aggiornaTele(dt) {
  const R = G.room, p = G.p;
  for (const t of R.tele.slice()) {
    if (t.segui) t.segui(t); t.t -= dt; if (t.t > 0) continue; R.tele.splice(R.tele.indexOf(t), 1);
    if (t.muto) { if (t.poi) t.poi(t); continue; }
    FX({ k: 'botta', s: t, t: 0.16 }); if (dentroTele(t, p.x, p.y, p.r)) feritoGiocatore(t.dmg, t.causa);
    if (t.tutti) for (const e of R.nem.slice()) if (!e.boss && dentroTele(t, e.x, e.y, e.r)) ferisci(e, t.tutti, { ang: 0, stun: 0.5 });
    if (t.poi) t.poi(t);
  }
}
function spara(x, y, a, v, dmg, causa, o = {}) { G.room.proj.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 8, dmg, causa, t: 5, ch: 'aegrstnRSQ&%§'[Math.floor(Math.random() * 13)], am: false, ...o }); }
const pieno = () => G.room.bozza !== 'cromatico' || Math.floor(G.t / 0.95) % 2 === 0;
function aggiornaProj(dt) {
  const R = G.room, p = G.p, on = pieno();
  for (const b of R.proj) {
    b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.blocco) { for (const z of R.zone) if (z.k === 'bordo' && Math.abs(b.x - z.x) < z.r + b.w / 2 && Math.abs(b.y - z.y) < z.r + b.h / 2) { b.t = 0; cenere(b.x, b.y, 5); } if (b.x < AX0 - 60 || b.x > AX1 + 60 || b.y > AY1 + 50 || b.y < AY0 - 60) b.t = 0; if (Math.abs(b.x - p.x) < b.w / 2 + p.r * .7 && Math.abs(b.y - p.y) < b.h / 2 + p.r * .7) feritoGiocatore(b.dmg, b.causa); continue; }
    if (b.x < B.x0 || b.x > B.x1 || b.y < B.y0 - 10 || b.y > B.y1) { b.t = 0; continue; }
    for (const o of R.ost) if (solido(o) && o.tipo !== 'piatto' && b.x > o.x && b.x < o.x + o.w && b.y > o.y - 6 && b.y < o.y + o.h) { b.t = 0; if (b.am && o.tipo === 'barriera') o.ttl = 0; }
    if (b.t <= 0) continue;
    if (b.am) { for (const e of R.nem) if (e.st !== 'nasce' && dentroNemico(e, b.x, b.y, 8)) { ferisci(e, b.dmg, { ang: Math.atan2(b.vy, b.vx), kb: 120 }); b.t = 0; break; } continue; }
    if (Math.hypot(b.x - p.x, b.y - (p.y - 10)) < b.r + 11 && on) { if (R.vetro && p.inv <= 0 && p.dash <= 0) { R.vetro = false; b.t = 0; p.inv = 0.35; FX({ k: 'strappo', x: p.x, y: p.y - 14, t: 0.35 }); numero(p.x, p.y - 56, LOC.t('timbro.annullato'), 'w'); AudioEngine.fx('taglio'); continue; } if (feritoGiocatore(b.dmg, b.causa)) b.t = 0; continue; }
    for (const z of R.zone) if (z.k === 'bordo' && Math.abs(b.x - z.x) < z.r && Math.abs(b.y - z.y) < z.r) { b.t = 0; FX({ k: 'strappo', x: b.x, y: b.y, t: 0.2 }); } else if (z.k === 'griglia' && Math.hypot(b.x - z.x, b.y - z.y) < z.r) b.t = 0; else if (z.k === 'foglio' && distSeg(b.x, b.y, z.x - Math.cos(z.a) * z.r, z.y - Math.sin(z.a) * z.r, z.x + Math.cos(z.a) * z.r, z.y + Math.sin(z.a) * z.r) < 12) { b.t = 0; FX({ k: 'strappo', x: b.x, y: b.y, t: 0.2 }); }
    if (ha('filigrana') && p.punti.length) { const L = lineaFilo(); for (let i = 1; i < L.length; i++) if (distSeg(b.x, b.y, L[i - 1].x, L[i - 1].y, L[i].x, L[i].y) < 11) { b.t = 0; FX({ k: 'strappo', x: b.x, y: b.y, t: 0.2 }); break; } }
  }
  R.proj = R.proj.filter(b => b.t > 0);
  for (const a of R.aghi) {
    for (let i = 0; i < 3 && !a.fine; i++) {
      a.x += a.vx * dt / 3; a.y += a.vy * dt / 3; a.l += 980 * dt / 3;
      for (const e of R.nem) if (!a.colpiti.includes(e) && (e.st !== 'nasce' || e.tipo === 'manichino') && !e.inv && dentroNemico(e, a.x, a.y, 5)) { a.colpiti.push(e); cuci(e); if (!rel('cieco')) { a.fine = true; break; } }
      if (a.fine) break;
      const o = R.ost.find(o => solido(o) && o.tipo !== 'piatto' && a.x > o.x - 2 && a.x < o.x + o.w + 2 && a.y > o.y - 8 && a.y < o.y + o.h + 2);
      const mx = a.x < B.x0 + 6 || a.x > B.x1 - 6 || a.y < B.y0 + 2 || a.y > B.y1 - 6;
      if (o || mx) { a.fine = true; if (o && o.tipo === 'barriera') o.ttl = 0; else ancora(clamp(a.x, B.x0 + 8, B.x1 - 8), clamp(a.y, B.y0 + 6, B.y1 - 8)); } else if (a.l > 660) a.fine = true;
    }
  }
  R.aghi = R.aghi.filter(a => !a.fine);
}
function lineaFilo() { const p = G.p; return [{ x: p.x, y: p.y - 14 }, ...p.punti.map(q => ({ x: px(q), y: py(q) }))]; }

/* ---------- nemici ---------- */
function verso(e, tx, ty, v, dt, dritto) {
  const R = G.room; let a;
  if (dritto || vede(R, e, { x: tx, y: ty }, true)) a = Math.atan2(ty - e.y, tx - e.x);
  else { const [c, q] = cella(e.x, e.y), D = R.flow; let best = 1e9, bx = tx, by = ty; if (D) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const a = c + dx, b = q + dy; if (!dx && !dy || a < 0 || b < 0 || a >= COLS || b >= ROWS) continue; const d = D[a + b * COLS]; if (d < 0) continue; if (dx && dy && (D[a + q * COLS] < 0 || D[c + b * COLS] < 0)) continue; const s = d + (dx && dy ? 0.4 : 0); if (s < best) { best = s; bx = AX0 + (a + .5) * CELL; by = AY0 + (b + .5) * CELL; } } a = Math.atan2(by - e.y, bx - e.x); }
  const s = v * (e.slow > 0 ? 0.5 : 1) * (e.blo > 0 && ha('assorbi') ? 1 - 0.25 * ha('assorbi') : 1); e.x += Math.cos(a) * s * dt; e.y += Math.sin(a) * s * dt; e.passo += s * dt / 14; e.dir = a; return a;
}
function aggiornaNemici(dt) {
  const R = G.room, p = G.p; R.flowT -= dt; if (R.flowT <= 0) { R.flowT = 0.22; R.flow = flusso(R, p.x, p.y); }
  for (const e of R.nem.slice()) {
    if (e.hp <= 0) continue; e.flash -= dt; e.spinto -= dt; e.slow -= dt;
    // inchiostro
    if (e.blo > 0) { e.bloT -= dt; e.bloD -= dt; if (e.bloT <= 0) { e.bloT = G.run.livelli.ink ? 0.25 : 0.5; ferisci(e, 0.9 * e.blo * (e.boss ? 0.8 : 1), { dot: true }); if (Math.random() < .5) FX({ k: 'goccia', x: e.x + (Math.random() - .5) * 20, y: e.y - 10, vx: 0, vy: 40, s: 3 + Math.random() * 3, t: 0.4 }); if (e.hp <= 0) continue; } if (e.bloD <= 0) { e.bloD = 0.8; e.blo--; } }
    if (e.morso) { e.morsoT -= dt; if (e.morsoT <= 0) { const m = e.morso; e.morso = 0; FX({ k: 'goccia', x: e.x, y: e.y - 16, vx: 0, vy: 50, s: 5, t: 0.3 }); ferisci(e, m, { dot: true }); if (e.hp <= 0) continue; } }
    // strappo
    if (e.yank) {
      const y = e.yank; y.t += dt / 0.2; const f = Math.min(1, y.t) ** 2.2, ox = e.x, oy = e.y; e.x = lerp(y.x0, y.tx, f); e.y = lerp(y.y0, y.ty, f); const mx = e.x, my = e.y; risolvi(e, R, false); const urto = Math.hypot(e.x - mx, e.y - my) > 3;
      if (nelVuoto(R, e.x, e.y) && y.t > .3) { cadeVuoto(e, y.g); continue; }
      if (y.t >= 1 || urto && y.t > 0.25) { e.yank = null; const g = y.g; g.resto--; if (!g.fatto) { g.fatto = true; schianto(g, e.x, e.y); } ferisci(e, g.dmg + (urto ? 8 : 0), { dir: true, ang: Math.atan2(e.y - oy, e.x - ox), stun: 0.75 }); }
      continue;
    }
    if (e.kx || e.ky) { e.x += e.kx * dt; e.y += e.ky * dt; const f = Math.exp(-(R.bozza === 'fresco' ? 3 : 8) * dt), v = Math.hypot(e.kx, e.ky); e.kx *= f; e.ky *= f; if (v < 8) e.kx = e.ky = 0; if (v > 120 && nelVuoto(R, e.x, e.y) && e.spinto > 0) { cadeVuoto(e); continue; } const u = risolvi(e, R, !(v > 120)); if (u && v > 190 && ha('contraccolpo') && e.spinto > 0) { e.spinto = 0; e.kx = e.ky = 0; ferisci(e, 12 * ha('contraccolpo'), { ang: 0 }); AudioEngine.asse('piombo', 0.8, e.x); FX({ k: 'blocchi', x: e.x, y: e.y, r: 34, t: 0.2 }); if (e.hp <= 0) continue; } }
    if (R.nastro && !e.boss) e.x += R.nastro * dt;
    if (e.stun > 0) { e.stun -= dt; risolvi(e, R); continue; }
    e.t -= dt; e.cd -= dt; if (e.st === 'nasce') { if (e.t <= 0) e.st = 'cammina'; continue; }
    (IA[e.tipo] || IA.manichino)(e, dt, p, R);
    if (!e.boss) risolvi(e, R);
  }
  // nessuno sta dentro al Legatore: la sua sagoma resta sempre leggibile
  if (p.dash <= 0) for (const e of R.nem) { if (e.boss || e.yank || e.z > 0 || e.st === 'corsa' || e.st === 'balzo') continue; const d = dist(e, p), m = e.r + p.r + 9; if (d < m && d > 0.01) { const f = (m - d) * 0.3; e.x += (e.x - p.x) / d * f; e.y += (e.y - p.y) / d * f; risolvi(e, R); } }
  const N = R.nem; for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const a = N[i], b = N[j]; if (a.yank || b.yank || a.boss || b.boss) continue; const d = dist(a, b), m = a.r + b.r; if (d < m && d > 0.01) { const f = (m - d) / 2 * 0.35, x = (a.x - b.x) / d * f, y = (a.y - b.y) / d * f; a.x += x; a.y += y; b.x -= x; b.y -= y; } }
  if (ha('filigrana') && p.punti.length) { const L = lineaFilo(); for (const e of N) if ((e.filoT || 0) < G.t && !p.punti.some(q => q.e === e)) for (let i = 1; i < L.length; i++) if (distSeg(e.x, e.y - 12, L[i - 1].x, L[i - 1].y, L[i].x, L[i].y) < e.r) { e.filoT = G.t + 0.5; evoca(e, 6 * ha('filigrana'), { ang: 0 }); break; } }
}
function cadeVuoto(e, g) {
  const R = G.room; if (g) { g.resto--; if (!g.fatto) { g.fatto = true; schianto(g, e.x, e.y); } } e.yank = null; e.kx = e.ky = 0;
  if (e.elite) { ferisci(e, 60 * mul().hp, { ang: 0, stun: 1 }); risolvi(e, R); return; }
  FX({ k: 'caduta', x: e.x, y: e.y, t: 0.5, tipo: e.tipo, r: e.r }); numero(e.x, e.y - 30, LOC.t('timbro.vuoto'), 'w', true); AudioEngine.fx('vuoto', 1, e.x); e.hp = 0; uccidi(e);
}
const colpoMischia = (e, a, w, h, t, dmg) => tele({ k: 'rett', x: e.x, y: e.y, a, w, h, t, dmg: dmg * e.dm, causa: e.tipo, di: e, segui: q => { q.x = e.x; q.y = e.y; } });
const IA = {
  manichino() { },
  sgualcito(e, dt, p, R) {
    const d = dist(e, p);
    if (e.st === 'cammina') { verso(e, p.x, p.y, e.v, dt); e.ang = angTo(e, p); if (d < 92 && e.cd <= 0 && vede(R, e, p)) { e.st = 'carica'; e.t = e.tipo === 'refuso' ? 0.4 : 0.48; colpoMischia(e, e.ang, 96, 34, e.t, 10); } }
    else if (e.st === 'carica') { if (e.t <= 0) { e.st = 'balzo'; e.t = 0.14; } }
    else if (e.st === 'balzo') { e.x += Math.cos(e.ang) * 460 * dt; e.y += Math.sin(e.ang) * 460 * dt; if (e.t <= 0) { e.st = 'cammina'; e.cd = 0.9 + Math.random() * 0.5; } }
  },
  refuso(e, dt, p, R) { IA.sgualcito(e, dt, p, R); },
  punzone(e, dt, p, R) {
    const d = dist(e, p), los = vede(R, e, p);
    if (e.st === 'cammina') {
      if (!los || d > 370) verso(e, p.x, p.y, e.v, dt); else if (d < 210) { const a = angTo(p, e); verso(e, e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60, e.v * 1.1, dt, true); } else { const a = angTo(e, p) + Math.PI / 2 * (e.id % 2 ? 1 : -1); verso(e, e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60, e.v * 0.55, dt, true); }
      e.ang = angTo(e, p);
      if (los && d < 520 && e.cd <= 0) { e.st = 'mira'; e.t = 0.62; e.griglia = R.nem.some(n => n.tipo === 'compositore'); tele({ k: 'rett', x: e.x, y: e.y - 14, a: e.ang, w: 520, h: e.griglia ? 96 : 5, t: 0.62, dmg: 0, di: e, muto: true, fino: true }); }
    } else if (e.st === 'mira' && e.t <= 0) {
      const v = 255 + 18 * G.run.atto, D = 8 * e.dm; if (e.griglia) for (let i = -2; i <= 2; i++) spara(e.x - Math.sin(e.ang) * i * 21, e.y - 14 + Math.cos(e.ang) * i * 21, e.ang, v, D, 'punzone');
      else if (G.run.atto === 0) spara(e.x, e.y - 14, e.ang, v, D, 'punzone'); else for (let i = -1; i <= 1; i++) spara(e.x, e.y - 14, e.ang + i * 0.2, v, D, 'punzone');
      AudioEngine.fx('sparo'); if (e.colpi === undefined) e.colpi = 1; if (G.run.atto === 0 && e.colpi-- > 0) e.t = 0.2; else { e.colpi = 1; e.st = 'cammina'; e.cd = 1.7 + R.rng() * 0.9; }
    }
  },
  rullo(e, dt, p, R) {
    if (e.st === 'cammina') { verso(e, p.x, p.y, e.v, dt); e.ang = angTo(e, p); if (e.cd <= 0 && dist(e, p) < 430 && vede(R, e, p, true)) { e.st = 'carica'; e.t = 0.72; e.pa = e.ang; tele({ k: 'rett', x: e.x, y: e.y, a: e.ang, w: 520, h: 42, t: 0.72, dmg: 0, muto: true, di: e }); } }
    else if (e.st === 'carica') { if (e.t <= 0) { e.st = 'corsa'; e.t = 0.85; e.toccato = false; } }
    else if (e.st === 'corsa') { const v = 610; e.x += Math.cos(e.pa) * v * dt; e.y += Math.sin(e.pa) * v * dt; e.passo += dt * 30; if (!e.toccato && dist(e, p) < e.r + p.r + 2) { e.toccato = true; feritoGiocatore(15 * e.dm, 'rullo'); } const u = risolvi(e, R); if (u) { e.stun = 1.2; e.st = 'cammina'; e.cd = 1.4; scuoti(5); AudioEngine.fx('timbro'); FX({ k: 'blocchi', x: e.x, y: e.y, r: 36, t: 0.25 }); } else if (e.t <= 0) { e.st = 'cammina'; e.cd = 1.8; } }
  },
  correttore(e, dt, p, R) {
    const al = R.nem.filter(n => n !== e && n.tipo !== 'correttore' && !n.boss), d = dist(e, p); let c = null, m = 1; for (const n of al) if (n.hp / n.max < m && dist(n, e) < 320) { m = n.hp / n.max; c = n; }
    e.cura = c; if (c) { c.hp = Math.min(c.max, c.hp + 7 * e.dm * dt); }
    if (d < 190) { const a = angTo(p, e); verso(e, e.x + Math.cos(a) * 80, e.y + Math.sin(a) * 80, e.v, dt, true); } else if (al.length) { const t = c || al[0]; if (dist(t, e) > 90) verso(e, t.x, t.y, e.v * 0.8, dt, true); } else if (e.cd <= 0 && vede(R, e, p)) { spara(e.x, e.y - 12, angTo(e, p), 230, 7 * e.dm, 'correttore'); e.cd = 1.4; AudioEngine.fx('sparo'); }
    e.ang = angTo(e, p);
  },
  timbro(e, dt, p, R) {
    if (e.st === 'cammina') { verso(e, p.x, p.y, e.v, dt); e.ang = angTo(e, p); if (e.cd <= 0 && dist(e, p) < 380) { e.st = 'salto'; e.t = 0.95; e.x0 = e.x; e.y0 = e.y; const q = tele({ k: 'cerchio', x: p.x, y: p.y, r: 72, t: 0.95, dmg: 17 * e.dm, causa: 'timbro', di: e, segui: q => { if (q.t > 0.55) { q.x = lerp(q.x, G.p.x, 0.12); q.y = lerp(q.y, G.p.y, 0.12); } }, poi: () => { scuoti(6); AudioEngine.fx('timbro'); } }); e.tq = q; } }
    else if (e.st === 'salto') { const f = 1 - Math.max(0, e.t) / 0.95; e.x = lerp(e.x0, e.tq.x, f); e.y = lerp(e.y0, e.tq.y, f); e.z = Math.sin(f * Math.PI) * 90; if (e.t <= 0) { e.z = 0; e.st = 'cammina'; e.cd = 2 + R.rng(); e.stun = 0.5; } }
  },
  cesoia(e, dt, p, R) {
    if (e.st === 'cammina') { const d = dist(e, p); let a = angTo(p, e) + 0.9 * (e.id % 2 ? 1 : -1); verso(e, p.x + Math.cos(a) * 190, p.y + Math.sin(a) * 190, e.v, dt, d < 260); e.ang = angTo(e, p); if (e.cd <= 0 && d < 330 && vede(R, e, p)) { e.st = 'carica'; e.t = 0.42; let t = p; if (p.punti.length) { const L = lineaFilo(); t = { x: (L[0].x + L[1].x) / 2, y: (L[0].y + L[1].y) / 2 + 14 }; } e.ang = angTo(e, t); tele({ k: 'rett', x: e.x, y: e.y, a: e.ang, w: 270, h: 24, t: 0.42, dmg: 0, muto: true, di: e }); } }
    else if (e.st === 'carica') { if (e.t <= 0) { e.st = 'balzo'; e.t = 0.32; e.toccato = false; } }
    else if (e.st === 'balzo') {
      const a = { x: e.x, y: e.y - 12 }; e.x += Math.cos(e.ang) * 800 * dt; e.y += Math.sin(e.ang) * 800 * dt; const b = { x: e.x, y: e.y - 12 };
      if (p.punti.length && !p.punti.some(q => q.e === e)) { const L = lineaFilo(); for (let i = 1; i < L.length; i++) if (incrocia(a, b, L[i - 1], L[i])) { p.punti = []; AudioEngine.fx('taglio'); numero((L[i].x + L[i - 1].x) / 2, L[i].y - 20, LOC.t('timbro.reciso'), 'r', true); break; } }
      if (!e.toccato && dist(e, p) < e.r + p.r) { e.toccato = true; feritoGiocatore(11 * e.dm, 'cesoia'); } if (risolvi(e, R)) e.t = 0; if (e.t <= 0) { e.st = 'cammina'; e.cd = 1.3 + R.rng(); }
    }
  },
  compositore(e, dt, p, R) {
    // cieco: impagina dove ha sentito l'ultimo rumore
    const t = { x: R.rumX || p.x, y: R.rumY || p.y };
    if (e.st === 'cammina') {
      const d = dist(e, t); if (d > 300) verso(e, p.x, p.y, e.v, dt); else if (d < 170) { const a = angTo(t, e); verso(e, e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60, e.v, dt, true); } e.ang = angTo(e, t);
      if (e.cd <= 0) { e.st = 'compone'; e.t = 0.8; e.fase = (e.fase + 1) % 3; AudioEngine.fx('telegrafo', 1, e.x);
        if (e.fase === 1) { const vert = Math.abs(t.x - e.x) > Math.abs(t.y - e.y); for (let i = -2; i <= 2; i++) { const x = AX0 + Math.round((lerp(e.x, t.x, 0.55) + (vert ? 0 : i * 40) - AX0) / 40) * 40, y = AY0 + Math.round((lerp(e.y, t.y, 0.55) + (vert ? i * 40 : 0) - AY0) / 40) * 40; if (x < AX0 || y < AY0 || x + 40 > AX1 || y + 40 > AY1) continue; tele({ k: 'rett', c: true, x: x + 20, y: y + 20, w: 38, h: 38, t: 0.8, dmg: 6 * e.dm, causa: 'compositore', di: e, poi: () => { if (!R.ost.some(o => x < o.x + o.w && x + 40 > o.x && y < o.y + o.h && y + 40 > o.y)) R.ost.push({ x, y, w: 40, h: 40, tipo: 'barriera', ttl: 8, hp: 2, seme: Math.random() * 999 | 0 }); } }); } }
        else if (e.fase === 2) { for (let i = -1; i <= 1; i++) tele({ k: 'rett', c: true, x: clamp(t.x + i * 150, AX0 + 34, AX1 - 34), y: (AY0 + AY1) / 2, w: 62, h: AY1 - AY0, t: 1.05, dmg: 14 * e.dm, causa: 'compositore', di: e }); e.t = 1.05; }
        else for (let i = -3; i <= 3; i++) spara(e.x, e.y - 20, e.ang + i * 0.24, 215, 8 * e.dm, 'compositore');
      }
    } else if (e.t <= 0) { e.st = 'cammina'; e.cd = 1.5; }
  }
};

/* ---------- Macchine-Autore ---------- */
function creaBoss(R) {
  const id = ATTI[G.run.atto].boss, D = BOSS[id], cx = (AX0 + AX1) / 2, hp = D.hp * (1 + 0.15 * G.run.tir), b = { id: UID++, tipo: id, boss: true, hp, max: hp, x: cx, y: AY0 + 90, r: 60, w: 0, h: 0, st: 'intro', t: 1.6, n: 0, dm: ATTI[G.run.atto].dmg * (1 + .12 * G.run.tir), stun: 0, slow: 0, blo: 0, bloT: 0, bloD: 0, kx: 0, ky: 0, flash: 0, passo: 0, cd: 0, ang: 0, inv: false, z: 0, addT: 9 };
  if (id === 'torchio') { Object.assign(b, { w: 250, h: 140, y: AY0 + 150, z: 150, inv: true }); for (const [c, q] of [[4, 4], [20, 4], [4, 8], [20, 8]]) R.ost.push({ x: AX0 + c * CELL, y: AY0 + q * CELL, w: 80, h: 40, tipo: 'blocco', seme: c * q }); }
  if (id === 'linotype') { Object.assign(b, { w: 260, h: 80, y: AY0 + 46 }); }
  if (id === 'rotativa') { Object.assign(b, { w: 300, h: 74, y: AY0 + 60 }); }
  R.boss = b; R.nem.push(b); R.tipo = ['archivio', 'serra', 'macchine'][G.run.atto];
}
const f2 = b => b.hp < b.max * 0.5;
IA.torchio = (b, dt, p, R) => {
  const veloce = f2(b) ? 0.72 : 1;
  b.addT -= dt; if (b.addT <= 0 && R.nem.length < 5) { b.addT = 11; chiama('sgualcito'); chiama('sgualcito'); if (f2(b)) chiama('punzone'); }
  if (b.st === 'intro') { if (b.t <= 0) { b.st = 'insegue'; b.t = 1.1; } return; }
  if (b.st === 'insegue') { b.inv = true; b.z = lerp(b.z, 150, 0.1); const f = 1 - Math.exp(-3.4 * dt); b.x = clamp(lerp(b.x, p.x, f), B.x0 + b.w / 2, B.x1 - b.w / 2); b.y = clamp(lerp(b.y, p.y, f), B.y0 + b.h / 2, B.y1 - b.h / 2); if (b.t <= 0) { b.st = 'cade'; b.t = 0.62 * veloce; tele({ k: 'rett', c: true, x: b.x, y: b.y, w: b.w, h: b.h, t: b.t, dmg: 24 * b.dm, causa: 'torchio', di: b, tutti: 60 }); } return; }
  if (b.st === 'cade') { b.z = b.t < 0.12 ? Math.max(0, b.t / 0.12 * 150) : 150; if (b.t <= 0) { b.z = 0; b.inv = false; b.st = 'giu'; b.n++; const catena = f2(b) && b.n % 3 !== 0; b.t = catena ? 0.5 : 2.5; scuoti(16); G.stop = 0.08; AudioEngine.fx('pressa');
    for (const o of R.ost.slice()) if (o.tipo === 'blocco' && o.x < b.x + b.w / 2 && o.x + o.w > b.x - b.w / 2 && o.y < b.y + b.h / 2 && o.y + o.h > b.y - b.h / 2) { R.ost.splice(R.ost.indexOf(o), 1); cenere(o.x + o.w / 2, o.y + 20, 24, 'g'); }
    FX({ k: 'blocchi', x: b.x, y: b.y, r: 180, t: 0.4 }); const n = f2(b) ? 14 : 10; for (let i = 0; i < n; i++) { const a = i / n * TAU + b.n * 0.3; spara(b.x + Math.cos(a) * b.w / 2, b.y + Math.sin(a) * b.h / 2, a, 175, 9 * b.dm, 'torchio'); }
    R.ost.push({ x: b.x - b.w / 2 + 8, y: b.y - b.h / 2 + 8, w: b.w - 16, h: b.h - 16, tipo: 'piatto', di: b }); } return; }
  if (b.st === 'giu') { spingiFuori(p, b); if (b.t <= 0) { R.ost = R.ost.filter(o => o.di !== b); b.inv = true; b.st = 'insegue'; b.t = 1.15 * veloce; p.punti = p.punti.filter(q => q.e !== b);
      if (f2(b) && !b.margini) { b.margini = true; timbra(LOC.t('timbro.margini'), LOC.t('timbro.marginiD'), 'r'); for (const s of [0, 1]) tele({ k: 'rett', c: true, x: s ? AX1 - 60 : AX0 + 60, y: (AY0 + AY1) / 2, w: 120, h: AY1 - AY0, t: 1.6, dmg: 14 * b.dm, causa: 'torchio', fisso: true, poi: () => { R.mB = { x0: AX0 + 120, x1: AX1 - 120 }; AudioEngine.fx('pressa'); scuoti(10); } }); } } }
};
function spingiFuori(p, b) { const hw = b.w / 2 + p.r, hh = b.h / 2 + p.r, dx = p.x - b.x, dy = p.y - b.y; if (Math.abs(dx) < hw && Math.abs(dy) < hh) { if (hw - Math.abs(dx) < hh - Math.abs(dy)) p.x = b.x + Math.sign(dx || 1) * hw; else p.y = b.y + Math.sign(dy || 1) * hh; } p.x = clamp(p.x, B.x0 + p.r, B.x1 - p.r); p.y = clamp(p.y, B.y0 + p.r, B.y1 - p.r); }
function rigaPiombo(dir, gap, v, dmg, causa) {
  const largo = 118; if (dir === 0) for (let x = AX0 + 26; x < AX1; x += 52) { if (Math.abs(x - gap) < largo / 2 + 20) continue; G.room.proj.push({ blocco: true, x, y: AY0 + 8, vx: 0, vy: v, w: 50, h: 30, r: 0, dmg, causa, t: 9, ch: 'ETAOINSHRDLU'[(x / 52 | 0) % 12] }); }
  else for (let y = AY0 + 26; y < AY1; y += 52) { if (Math.abs(y - gap) < largo / 2 + 20) continue; G.room.proj.push({ blocco: true, x: dir > 0 ? AX0 + 8 : AX1 - 8, y, vx: v * dir, vy: 0, w: 30, h: 50, r: 0, dmg, causa, t: 9, ch: 'ETAOINSHRDLU'[(y / 52 | 0) % 12] }); }
}
IA.linotype = (b, dt, p, R) => {
  spingiFuori(p, b); b.addT -= dt; if (b.addT <= 0 && R.nem.length < 5) { b.addT = 12; chiama('punzone'); chiama('sgualcito'); if (f2(b)) chiama('sgualcito'); }
  const tx = clamp(p.x, AX0 + 150, AX1 - 150); if (b.st === 'riposa' || b.st === 'getti') b.x += clamp(tx - b.x, -1, 1) * 85 * dt;
  if (b.st === 'intro') { if (b.t <= 0) { b.st = 'riposa'; b.t = 0.8; } return; }
  if (b.st === 'riposa') { if (b.t > 0) return; b.n++; const k = b.n % 3; b.q = 0; b.st = k === 1 ? 'righe' : k === 2 ? 'getti' : 'gabbia'; b.t = 0.2; if (k === 1) b.gap = clamp(p.x, AX0 + 100, AX1 - 100); return; }
  if (b.st === 'righe') { if (b.t > 0) return; const max = f2(b) ? 5 : 3; if (b.q >= max) { b.st = 'riposa'; b.t = 2.2; return; } if (!b.pronta) { const lato = f2(b) && b.q % 2 === 1 ? (b.q % 4 === 1 ? 1 : -1) : 0; b.lato = lato; b.gap = lato ? clamp(p.y + (R.rng() - .5) * 260, AY0 + 160, AY1 - 80) : clamp((b.gap || p.x) + (R.rng() < .5 ? -1 : 1) * (150 + R.rng() * 90), AX0 + 90, AX1 - 90); b.pronta = true; b.t = 0.6;
      if (lato) { const x = lato > 0 ? AX0 + 14 : AX1 - 14; tele({ k: 'rett', c: true, muto: true, x, y: (AY0 + b.gap - 70) / 2, w: 26, h: b.gap - 70 - AY0, t: 0.6 }); tele({ k: 'rett', c: true, muto: true, x, y: (AY1 + b.gap + 70) / 2, w: 26, h: AY1 - b.gap - 70, t: 0.6 }); } else { tele({ k: 'rett', c: true, muto: true, x: (AX0 + b.gap - 70) / 2, y: AY0 + 14, w: b.gap - 70 - AX0, h: 26, t: 0.6 }); tele({ k: 'rett', c: true, muto: true, x: (AX1 + b.gap + 70) / 2, y: AY0 + 14, w: AX1 - b.gap - 70, h: 26, t: 0.6 }); } }
    else { b.pronta = false; rigaPiombo(b.lato, b.gap, b.lato ? 215 : 180, 12 * b.dm, 'linotype'); b.q++; b.t = 0.5; AudioEngine.fx('timbro'); } return; }
  if (b.st === 'getti') { if (b.t > 0) return; const max = f2(b) ? 9 : 6; if (b.q >= max) { b.st = 'riposa'; b.t = 1.6; return; } b.q++; b.t = 0.32; const l = b.q % 3 === 0 ? 0 : 90, a = R.rng() * TAU, x = clamp(p.x + p.vx * 0.35 + Math.cos(a) * l, AX0 + 50, AX1 - 50), y = clamp(p.y + p.vy * 0.35 + Math.sin(a) * l, AY0 + 110, AY1 - 50); tele({ k: 'cerchio', x, y, r: 58, t: 0.85, dmg: 13 * b.dm, causa: 'linotype', tutti: 25, poi: () => { AudioEngine.fx('timbro'); R.zone.push({ k: 'pozza', x, y, r: 50, t: f2(b) ? 5 : 3.5, d: 5, dmg: 8 * b.dm }); } }); return; }
  if (b.st === 'gabbia') { if (b.q === 0) { b.q = 1; b.t = 1; for (const c of [6, 12, 19]) for (const q of [5, 6, 7, 8, 9]) { const x = AX0 + c * CELL, y = AY0 + q * CELL; tele({ k: 'rett', c: true, x: x + 20, y: y + 20, w: 38, h: 38, t: 0.9, dmg: 8 * b.dm, causa: 'linotype', poi: () => { R.ost.push({ x, y, w: 40, h: 40, tipo: 'barriera', ttl: 7.5, hp: 2, seme: x + y | 0 }); } }); } return; }
    if (b.t > 0) return; if (b.q > (f2(b) ? 7 : 5)) { b.st = 'riposa'; b.t = 1.2; return; } b.q++; b.t = 0.62; const n = 9; for (let i = 0; i < n; i++) spara(b.x + (i - 4) * 28, b.y + 40, Math.PI / 2 + (i - 4) * (b.q % 2 ? 0.17 : 0.12), 210, 9 * b.dm, 'linotype'); AudioEngine.fx('sparo'); }
};
IA.rotativa = (b, dt, p, R) => {
  const f = b.hp / b.max; b.passo += dt * 4; if (b.st !== 'rulla') spingiFuori(p, b);
  b.addT -= dt; if (b.addT <= 0 && R.nem.length < 6) { b.addT = 10; chiama('refuso'); chiama('refuso'); chiama(f < .5 ? 'cesoia' : 'sgualcito'); }
  if (b.st === 'intro') { if (b.t <= 0) { b.st = 'riposa'; b.t = 0.6; } return; }
  if (b.st === 'riposa') { b.x += clamp((AX0 + AX1) / 2 - b.x, -1, 1) * 60 * dt; if (b.t > 0) return; b.n++; b.q = 0; const giro = f < 0.35 ? ['turno', 'rulla', 'spirale', 'rulla'] : ['spirale', 'rulla', 'righe', 'rulla']; b.st = giro[b.n % 4]; b.t = 0.2; if (b.n % 2) { R.nastro = (R.nastro > 0 ? -1 : 1) * (f < .5 ? 88 : 62); } if (b.st === 'rulla') b.prep = false; return; }
  if (b.st === 'rulla') {
    if (!b.prep) { b.prep = true; b.corse = f < 0.6 ? 2 : 1; b.mossa = 'mira'; b.t = 0.75; }
    if (b.mossa === 'mira') { b.x = clamp(lerp(b.x, p.x, 1 - Math.exp(-3 * dt)), AX0 + b.w / 2, AX1 - b.w / 2); spingiFuori(p, b); if (b.t <= 0) { b.mossa = 'avviso'; b.t = 0.7; b.giu = b.y < (AY0 + AY1) / 2; tele({ k: 'rett', c: true, x: b.x, y: (AY0 + AY1) / 2, w: b.w, h: AY1 - AY0, t: 0.7, muto: true }); } }
    else if (b.mossa === 'avviso') { if (b.t <= 0) b.mossa = 'corre'; }
    else { const y1 = b.giu ? AY1 - 50 : AY0 + 60, v = 760 * (b.giu ? 1 : -1); b.y += v * dt; b.passo += dt * 20; if (Math.abs(p.x - b.x) < b.w / 2 + 8 && Math.abs(p.y - b.y) < b.h / 2 + 10) { feritoGiocatore(22 * b.dm, 'rotativa'); } for (const e of R.nem.slice()) if (!e.boss && Math.abs(e.x - b.x) < b.w / 2 && Math.abs(e.y - b.y) < b.h / 2 + 10) ferisci(e, 80, { ang: 0 });
      if (b.giu ? b.y >= y1 : b.y <= y1) { b.y = y1; scuoti(13); AudioEngine.fx('pressa'); FX({ k: 'blocchi', x: b.x, y: b.y, r: 170, t: 0.35 }); for (let i = 0; i < 9; i++) spara(b.x, b.y, (b.giu ? -Math.PI : 0) + (i + .5) / 9 * Math.PI, 200, 9 * b.dm, 'rotativa'); b.corse--; if (b.corse > 0) { b.mossa = 'mira'; b.t = 0.6; } else if (b.giu) { b.st = 'esposta'; b.t = 2.4; } else { b.st = 'riposa'; b.t = 1.8; } } }
    return;
  }
  if (b.st === 'esposta') { if (b.t <= 0) { b.y = lerp(b.y, AY0 + 60, 0.06); if (b.y < AY0 + 64) { b.y = AY0 + 60; b.st = 'riposa'; b.t = 0.5; } } return; }
  if (b.st === 'spirale') { if (b.t > 0) return; if (b.q++ > 26) { b.st = 'riposa'; b.t = 1.3; return; } b.t = 0.13; const br = f < 0.6 ? 3 : 2; for (let i = 0; i < br; i++) spara(b.x, b.y + 10, b.q * 0.27 * (b.n % 4 < 2 ? 1 : -1) + i / br * TAU, 185, 9 * b.dm, 'rotativa'); if (b.q % 3 === 0) AudioEngine.fx('sparo'); return; }
  if (b.st === 'righe') { if (b.t > 0) return; if (b.q++ >= 4) { b.st = 'riposa'; b.t = 1.8; return; } b.t = 1.05; rigaPiombo(b.q % 2 ? 1 : -1, clamp(p.y + (R.rng() - .5) * 220, AY0 + 170, AY1 - 80), 240, 13 * b.dm, 'rotativa'); AudioEngine.fx('timbro'); return; }
  if (b.st === 'turno') { if (b.t > 0) return; if (b.q++ >= 2) { b.st = 'riposa'; b.t = 1.6; return; } b.t = 2.3; if (b.q === 1) timbra(LOC.t('timbro.zero'), LOC.t('timbro.zeroD'), 'r'); const s = []; for (let i = 0; i < 2; i++) s.push({ x: AX0 + 130 + R.rng() * 330 + i * 450, y: AY0 + 230 + R.rng() * 210, r: 82 }); tele({ k: 'tuttotranne', salvi: s, t: 2, dmg: 26 * b.dm, causa: 'vapore', tutti: 40, poi: () => { AudioEngine.fx('pressa'); scuoti(12); } }); }
};
function vintoBoss(b) {
  const R = G.room, run = G.run; R.nem = []; R.proj = []; R.tele = []; R.spawn = []; R.ost = R.ost.filter(o => o.tipo === 'blocco'); R.nastro = 0; R.boss = null; G.p.punti = []; run.framm += 15; for (let i = 0; i < 6; i++) lasciaGrano(b.x + (Math.random() - .5) * 120, b.y + 90); run.storia.push(b.tipo);
  for (let i = 0; i < 5; i++) cenere(b.x + (Math.random() - .5) * 200, b.y + (Math.random() - .5) * 80, 16); FX({ k: 'onda', x: b.x, y: b.y, t: 0.8, r: 800 }); scuoti(20); G.stop = 0.25; AudioEngine.fx('crollo'); G.lento = 0.8;
  timbra(LOC.t('timbro.ferma'), BOSS[b.tipo].n); R.mB = { x0: AX0, x1: AX1 };
  if (run.atto >= 2) { R.finale = 2.4; return; }
  cura(Math.round(G.p.max * 0.4)); vinciStanza();
}
function vinciStanza() {
  const R = G.room, run = G.run; if (R.vinta) return; R.vinta = true; R.vintaT = 0; R.proj = R.proj.filter(b => b.am); R.tele = [];
  run.framm += 4 + (BOZZE[R.bozza] || BOZZE.pulita).f; R.premio = { x: (AX0 + AX1) / 2, y: (AY0 + AY1) / 2 + 20, k: R.premioDi, n: R.bozza === 'pressione' || R.premioDi === 'boss' && run.atto === 1 ? 2 : 1, t: 0 };
  if (nelVuoto(R, R.premio.x, R.premio.y) || R.ost.some(o => segRett(R.premio.x - 1, R.premio.y, R.premio.x + 1, R.premio.y, o, 30))) { const [c, q] = [13, 11]; R.premio.x = AX0 + c * CELL; R.premio.y = AY0 + q * CELL - 10; }
  if (R.premioDi !== 'boss') timbra(LOC.t('timbro.visto'), LOC.t('timbro.vistoD', { n: run.piano }));
}
function ritiraPremio() {
  const R = G.room, k = R.premio.k;
  if (k === 'colla') { cura(Math.round(G.p.max * 0.35 * R.premio.n)); fattoPremio(); }
  else if (k === 'memoria') { G.run.framm += 10 * R.premio.n; const m = MEMORIE.findIndex((_, i) => !profilo.memorie.includes(i)); const i = m < 0 ? rngPer(G.run.seed, R.k).int(0, MEMORIE.length - 1) : m; if (m >= 0) { profilo.memorie.push(m); salva(); } UI.memoria(i, fattoPremio); }
  else UI.chiose(k === 'boss' ? null : k, fattoPremio);
}
function fattoPremio() { const R = G.room; if (R.premio && --R.premio.n > 0 && R.premio.k !== 'colla' && R.premio.k !== 'memoria') { R.premio.t = 0; return; } R.premio = null; apriPorte(); }
function offriChiose(asse, giro) {
  const run = G.run, r = rngPer(run.seed, 'chiose', G.room.k, giro), n = 3 + riga('occhio'), ok = CHIOSE.filter(c => ha(c.id) < 2);
  const mie = r.shuffle(ok.filter(c => asse ? c.a === asse : true)), altre = r.shuffle(ok.filter(c => asse && c.a !== asse)); return mie.slice(0, n).concat(altre).slice(0, n);
}

/* ---------- un passo ---------- */
function passo(dt) {
  G.t += dt; const run = G.run, R = G.room; timbri.forEach(t => { if (t.rit > 0) t.rit -= dt; else t.t -= dt; }); if (run && run.lampoSin) { run.lampoSin.t -= dt; if (run.lampoSin.t <= 0) run.lampoSin = null; } G.shake = Math.max(0, G.shake - dt * 38); if (run && run.avviso && G.stato === 'gioco' && (run.avviso.t -= dt) <= 0) run.avviso = null;
  const sat = R ? R.sat : 0, lotta = R && G.stato === 'gioco' && (!R.vinta) && !R.tut, bpm = 62 + 36 * Math.min(1.2, sat) + (R && R.boss ? 26 : 0) + (run ? run.atto * 5 : 0), pr = G.beat; G.beat += dt * bpm / 60;
  if (Math.floor(pr * 4) !== Math.floor(G.beat * 4)) AudioEngine.cadenza(Math.floor(G.beat * 4), Math.min(1, sat), !!lotta);
  if (G.trans) { const t = G.trans; t.t += dt; if (!t.ok && t.t > t.d * 0.5) { t.ok = true; t.fatto(); G.stato = 'gioco'; } if (t.t >= t.d) { G.trans = null; } if (!t.ok || t.t < t.d * 0.72) return; }
  if (G.stato === 'morte') { G.morteT += dt; fxPasso(dt); if (G.morteT > 1.7 && !G.morteUI) { G.morteUI = true; UI.morte(); } return; }
  if (G.stato !== 'gioco' || !R) return;
  if (G.stop > 0) { G.stop -= dt; return; } if (G.lento > 0) { G.lento -= dt; dt *= 0.35; }
  R.t += dt; run.tempo += dt; const p = G.p;
  if (R.mB) { B.x0 += clamp(R.mB.x0 - B.x0, -260 * dt, 260 * dt); B.x1 += clamp(R.mB.x1 - B.x1, -260 * dt, 260 * dt); }
  muoviGiocatore(dt); aggiornaNemici(dt); if (G.stato !== 'gioco') return; aggiornaTele(dt); aggiornaProj(dt); if (G.stato !== 'gioco') return;
  for (const s of R.spawn.slice()) { s.t -= dt; if (s.t <= 0) { R.spawn.splice(R.spawn.indexOf(s), 1); const e = nemico(s.tipo, s.x, s.y); e.bottino = s.bottino; R.nem.push(e); risolvi(e, R); FX({ k: 'anello', x: s.x, y: s.y, t: 0.2, r: 26 }); if (s.tipo === 'refuso') AudioEngine.fx('refuso', 1, s.x); } }
  // zone
  for (const z of R.zone.slice()) { z.t -= dt; if (z.miccia !== undefined) { z.miccia -= dt; if (z.miccia <= 0 && z.t > 0) scoppia(z); continue; } if (z.k === 'griglia') { for (const e of R.nem.slice()) if (dist(e, z) < z.r) { e.slow = 0.1; if (sin('corretta') && (e.griT || 0) < G.t) { e.griT = G.t + 0.6; evoca(e, 5, { ang: 0 }); } } } else if (z.k === 'scia') { for (const e of R.nem) if (!e.boss && dist(e, z) < z.r + e.r && (e.sciaT || 0) < G.t) { e.sciaT = G.t + 0.35; macchia(e, ha('scia')); } } else if (z.k === 'pozza' && Math.hypot(p.x - z.x, p.y - z.y) < z.r - 4) feritoGiocatore(z.dmg, 'linotype'); }
  R.zone = R.zone.filter(z => z.t > 0);
  for (const o of R.ost) if (o.ttl !== undefined) { o.ttl -= dt; o.flash = (o.flash || 0) - dt; if (o.ttl <= 0) cenere(o.x + 20, o.y + 20, 9, 'g'); } R.ost = R.ost.filter(o => o.ttl === undefined || o.ttl > 0);
  for (const g of R.gru) { g.t -= dt; g.cd -= dt; g.a += dt * 9; const e = R.nem.filter(e => e.st !== 'nasce' && !e.inv).sort((a, b) => dist(a, g) - dist(b, g))[0], t = e || { x: p.x + Math.cos(g.a * .2) * 50, y: p.y - 40 }, a = angTo(g, t); g.vx += Math.cos(a) * 900 * dt; g.vy += Math.sin(a) * 900 * dt; const v = Math.hypot(g.vx, g.vy), m = Math.min(1, 300 / (v || 1)); g.vx *= m; g.vy *= m; g.x += g.vx * dt; g.y += g.vy * dt; if (e && g.cd <= 0 && dentroNemico(e, g.x, g.y, 6)) { g.cd = 0.75; AudioEngine.asse('carta', 0.5, e.x); evoca(e, 9, { ang: a, kb: 60 }); g.vx *= -0.7; g.vy *= -0.7; } } R.gru = R.gru.filter(g => g.t > 0);
  fxPasso(dt); if (R.fili) { R.fili.t -= dt; if (R.fili.t <= 0) R.fili = null; }
  if (R.finale) { R.finale -= dt; if (R.finale <= 0) { R.finale = 0; G.stato = 'scelta'; UI.finale(); } return; }
  // ondate
  if (R.tut) { tutorial(R, p); }
  else if (R.primaOnda !== undefined) { R.primaOnda -= dt; const vivi = R.nem.filter(e => e.tipo !== 'refuso').length + R.spawn.filter(s => s.tipo !== 'refuso').length; if (R.primaOnda <= 0 && R.onde.length && (vivi === 0 || R.bozza === 'pressione' && vivi <= 2)) { lanciaOnda(R); R.primaOnda = 0.8; } else if (!R.onde.length && vivi === 0 && !R.vinta && R.primaOnda <= 0) vinciStanza(); }
  // Cadenza
  if (!R.tut && !R.npc) {
    const T = (R.boss ? 150 : 52) * (riga('battito') ? 1.25 : 1) / (rel('cuore') ? 1.5 : 1) / (1 + .08 * run.tir) / (sin('errata') ? 1.15 : 1) / (art('fredda') ? 0.65 : 1), pr = R.sat; R.sat += dt / T * (R.vinta ? 0.6 : 1); if (pr < 1 && R.sat >= 1) timbra(LOC.t('timbro.satura'), LOC.t('timbro.saturaD'), 'r');
    if (R.sat >= 1) { R.refT -= dt; if (R.refT <= 0) { R.refT = Math.max(2.6, 6.5 - (R.sat - 1) * 5); if (R.nem.filter(e => e.tipo === 'refuso').length < 7) chiama('refuso'); } }
  }
  if (R.bozza === 'vapore' && !R.vinta) { R.vapT -= dt; if (R.vapT <= 0) { R.vapT = 3.4; const oriz = R.rng() < .5, n = 2; for (let i = 0; i < n; i++) { const v = i === 0 ? (oriz ? p.y : p.x) : (oriz ? AY0 + 50 + R.rng() * 420 : AX0 + 50 + R.rng() * 940); tele({ k: 'rett', c: true, x: oriz ? (AX0 + AX1) / 2 : clamp(v, AX0 + 30, AX1 - 30), y: oriz ? clamp(v, AY0 + 30, AY1 - 30) : (AY0 + AY1) / 2, w: oriz ? AX1 - AX0 : 56, h: oriz ? 56 : AY1 - AY0, t: 1.15, dmg: 11 * mul().dmg, causa: 'vapore', tutti: 16 }); } } }
  // premio, porte, Corte
  if (R.premio) { R.premio.t += dt; const d = Math.hypot(p.x - R.premio.x, p.y - R.premio.y); if (R.premio.t > 0.6 && p.dash <= 0 && (d < 40 || d < 150 && In.usaB > 0)) { In.usaB = 0; ritiraPremio(); } }
  for (const q of R.grani) { q.t += dt; const d = Math.hypot(q.x - p.x, q.y - p.y), raggio = R.vinta ? 230 : 92; if (q.t > 0.25 && d < raggio) { q.va = Math.min(620, (q.va || 120) + 1100 * dt); q.x += (p.x - q.x) / d * q.va * dt; q.y += (p.y - q.y) / d * q.va * dt; if (d < 18) { q.preso = true; run.grani++; AudioEngine.fx('grano'); numero(p.x, p.y - 48, '+1', 'w'); } } else { q.va = 0; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.9; q.vy *= 0.9; risolvi(q, R); } } R.grani = R.grani.filter(q => !q.preso);
  if (R.slot) { R.vicino = R.slot.filter(s => !s.venduto && Math.hypot(s.x - p.x, s.y - p.y) < 74).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || null; if (R.vicino && In.usaB > 0) { In.usaB = 0; compra(R.vicino); } }
  if (R.npc && !R.npc.bottega && !R.npc.fatto && dist(p, R.npc) < 74 && (In.usaB > 0 || !R.npc.visto)) { R.npc.visto = true; In.usaB = 0; UI.corte(r => { if (r) { R.npc.fatto = true; } }); }
  if (R.porte.length && !G.trans) for (const d of R.porte) if (Math.abs(p.x - d.x) < 38 && p.y < AY0 + 24) { entraPorta(d); break; }
}
function fxPasso(dt) { const R = G.room; for (const f of R.fx) { f.t -= dt; if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.k === 'goccia') { f.vx *= 0.9; f.vy *= 0.9; } } } R.fx = R.fx.filter(f => f.t > 0); for (const n of R.num) n.t -= dt; R.num = R.num.filter(n => n.t > 0); }
function tutorial(R, p) {
  const s = R.passoTut; if (s === 0 && R.t > 0.5 && (Math.hypot(p.x - AX0 / 2 - AX1 / 2, p.y - AY1 + 150) > 60)) R.passoTut = 1;
  if (s === 1 && R.nem.some(e => e.hp < e.max)) R.passoTut = 2; if (s === 2 && p.punti.filter(q => q.e).length >= 2) R.passoTut = 3; if (s === 3 && !p.punti.length && !R.serrate) R.passoTut = 2;
  if (R.serrate && s < 4 && !R.nem.some(e => e.yank)) { R.passoTut = 4; R.porte = [{ ...G.run.grafo.col[0][0], i: 0, x: (AX0 + AX1) / 2, y: AY0, prima: true }]; R.vinta = true; AudioEngine.fx('porta'); timbra(LOC.t('timbro.cucitura'), LOC.t('timbro.cucituraD')); }
  for (const e of R.nem) if (!e.yank && e.stun <= 0) { e.hp = Math.min(e.max, e.hp + .4); }
}
