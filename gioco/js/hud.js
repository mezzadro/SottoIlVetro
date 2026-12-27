'use strict';
/* HUD ai quattro angoli, tooltip a tre righe, banchi della Bottega, anteprima delle sinergie.
   Griglia: margine esterno 8, colonna sinistra 8-70, testata e piede 80-472. L'arena resta dov'era.
   Contrasto su bianco: nero 21:1, vermiglio 4,6:1, ardesia 4,4:1. L'ardesia serve solo a ciò che è spento. */
const HUD = { x: 8, w: 62, d: 70, tx: 80, td: 472, mappa: [431, 4], hover: [296, 0, 184, 23] };

/* ---------- accessibilità ---------- */
const ridotto = () => !!profilo.opz.riduci;
const grande = () => profilo.opz.grande ? 2 : 1;                                    // scala di chiose e descrizioni
const pulsa = hz => Math.floor(G.t * (ridotto() ? Math.min(hz, 2) : hz)) % 2;       // lampeggio: con "riduci" al massimo un ciclo al secondo
const colpito = o => o.flash > 0 && !ridotto();
const conferma = () => glifoCodice(In.modo === 'pad' ? 'Pad0' : In.modo === 'mouse' ? 'Mouse0' : 'Enter');

/* ---------- sinergie: quanto manca, cosa cambia ---------- */
const pezziTot = s => Object.values(s.c).reduce((a, b) => a + b, 0);
const pezziSin = (s, extra) => Object.keys(s.c).reduce((n, a) => n + Math.min(conta(a, extra), s.c[a]), 0);
/* cosa porta una chiosa: la composizione che accende o avvicina di più; se nessuna, la prossima Bozza Riuscita del suo tag */
function delta(c) {
  const run = G.run, L = []; for (const s of SINERGIE) { if (run.sin[s.id]) continue; const n = pezziSin(s, c), tot = pezziTot(s); if (n > pezziSin(s)) L.push({ s, n, tot, su: n >= tot, tag: [c.a, c.b].find(a => a && conta(a) < (s.c[a] || 0)) }); }
  const su = L.filter(q => q.su), nome = s => s.n + (s.rischio ? LOC.t('chiose.rischio') : ''); if (su.length) return { ...su[0], nome: su.map(q => nome(q.s)).join(', ') };
  const B = [c.a, c.b].filter(Boolean).map(a => { const n = conta(a, c), i = SOGLIE.findIndex(v => v >= n); return i >= 0 && run.livelli[a] <= i ? { n, tot: SOGLIE[i], su: n === SOGLIE[i], tag: a, nome: ASSI[a].liv[i][0] } : null; }).filter(Boolean), salto = B.find(q => q.su); if (salto) return salto;
  L.sort((p, q) => q.n / q.tot - p.n / p.tot); return L.length ? { ...L[0], nome: nome(L[0].s) } : B[0] || null;
}
const testaDelta = d => `${ASSI[d.tag].nome.toUpperCase()} ${d.n}/${d.tot}`;
const icP = (n, inv) => ({ w: 8, disegna: (x, y) => icona(n, x, y + 2, inv ? { t: TINTE.negativo } : {}) });
const pezziDelta = (d, inv) => [icP(d.tag, inv), ' ', d.su ? LOC.t('delta.attiva', { n: d.nome }) : `${testaDelta(d)} → ${d.nome}`];

/* ---------- tooltip a tre righe: nome e icone, effetto, comando ----------
   o: { icone: [nomi], nome, dopo, effetto, malus, azione: pezzi, rosso } ; cx = centro, base = bordo inferiore */
function tooltip(cx, base, o, dentro = AR) {
  const k = grande(), ic = o.icone && o.icone.length ? o.icone.length * 9 * k + k : 0, l1 = ic + largo(o.nome, k, 1) + (o.dopo ? largo(o.dopo) + 9 : 0), le = largo(o.effetto, k), lm = o.malus ? largo(o.malus, k) + 6 * k : 0, max = dentro[2] - 20, acapo = lm && le + lm > max, L = avvolgi(o.effetto, max, k), righe = L.length + (acapo ? 1 : 0);
  const w = Math.max(l1, acapo ? Math.max(Math.min(le, max), lm) : Math.min(le, max) + lm, o.azione ? largoPezzi(o.azione) : 0) + 12, h = 5 + 9 * k + righe * 9 * k + (o.azione ? 16 : 1), x = clamp(Math.round(cx - w / 2), dentro[0] + 3, dentro[0] + dentro[2] - w - 3), y = clamp(base - h, dentro[1] + 3, dentro[1] + dentro[3] - h - 3);
  box(x + 2, y + 2, w, h, scacchi(C.k)); box(x, y, w, h, C.w, C.k); let q = x + 6; for (const n of o.icone || []) { icona(n, q, y + 5, { k }); q += 9 * k; } testo(o.nome, x + 6 + ic, y + 5, C.k, { k, gr: 1 }); if (o.dopo) testo(o.dopo, x + w - 6, y + 5 + 7 * (k - 1), C.k, { al: 'r' });
  let z = y + 5 + 9 * k; L.forEach((s, i) => testo(s, x + 6, z + i * 9 * k, C.k, { k })); z += L.length * 9 * k; if (o.malus) testo(o.malus, acapo ? x + 6 : x + 6 + le + 6 * k, acapo ? z : z - 9 * k, C.r, { k }); if (acapo) z += 9 * k;
  if (o.azione) { box(x + 1, z, w - 2, 1, C.k); stampaPezzi(o.azione, x + 6, z + 5, o.rosso ? C.r : C.k); } return { x, y, w, h };
}

/* ---------- Bottega ---------- */
const statoBanco = s => s.venduto || art(s.id) ? 'attivo' : G.run.grani >= s.p ? 'compra' : 'manca';
function banco(s, R) {
  const p = tr([s.x, s.y]), x = Math.round(p[0]), y = Math.round(p[1]), st = statoBanco(s), o = st === 'compra' ? pulsa(2.5) : 0, t = y - 24 - o; box(x - 14, y - 2, 28, 12, C.g, C.k); box(x - 14, y + 5, 28, 5, C.k);
  if (R.vicino === s) { box(x - 14, t - 3, 28, 28, C.k); box(x - 13, t - 2, 26, 26, null, st === 'manca' ? C.r : C.w); }
  if (st === 'compra') { box(x - 11, t, 22, 22, C.k); box(x - 10, t + 1, 20, 20, null, C.w); icona(s.id, x - 7, t + 4, { k: 2, t: TINTE.negativo }); } else { box(x - 11, t, 22, 22, C.w, st === 'manca' ? C.g : C.k); icona(s.id, x - 7, t + 4, { k: 2, t: st === 'manca' ? TINTE.grigio : TINTE.norm }); if (st === 'manca') box(x - 10, t + 1, 20, 20, scacchi(C.w)); }
  const L = st === 'attivo' ? [icP('fatto', 1), LOC.t('bottega.attivo')] : [icP(st === 'manca' ? 'vietato' : 'grano'), String(s.p)], w = largoPezzi(L) + 8; box(x - (w >> 1), y + 12, w, 13, st === 'attivo' ? C.k : C.w, st === 'manca' ? C.r : C.k); stampaPezzi(L, x - (w >> 1) + 4, y + 15, st === 'attivo' ? C.w : st === 'manca' ? C.r : C.k);
}
function tipBanco(s, p) {
  const st = statoBanco(s); tooltip(p[0], Math.round(p[1]) - 30, { icone: [s.id, 'piano'], nome: s.n, dopo: LOC.t('bottega.dura'), effetto: s.e, malus: s.em, rosso: st === 'manca',
    azione: st === 'attivo' ? [icP('fatto'), ' ', LOC.t('bottega.gia')] : st === 'manca' ? [icP('vietato'), ' ', LOC.t('bottega.mancano', { n: s.p - G.run.grani })] : pezzi('bottega.compra', { tasto: glifoFrase('interact'), n: s.p }) });
}
/* tooltip di ciò che si ha davanti: banco, premio a terra, venditore della Corte */
function tooltipStanza(R) {
  const p = G.p, vic = (q, d) => Math.hypot(q.x - p.x, q.y - p.y) < d; if (G.stato === 'morte' || G.trans && !G.trans.ok) return;
  let fn = null; if (R.slot) { const s = R.slot.filter(q => vic(q, 74)).sort((a, b) => dist(a, p) - dist(b, p))[0]; if (s) { const c = tr([s.x, s.y]); fn = () => tipBanco(s, c); } else if (R.t < 6) fn = () => { const l = LOC.t('bottega.avvicinati'), w = largo(l, 1, 1) + 12; box(276 - (w >> 1), 226, w, 13, C.w, C.k); testo(l, 276, 229, C.k, { al: 'c', gr: 1 }); }; }
  else if (R.premio && vic(R.premio, 150)) { const q = R.premio, tag = ASSI[q.k], c = tr([q.x, q.y]); fn = () => tooltip(c[0], Math.round(c[1]) - 28, { icone: [q.k], nome: PREMI[q.k].n + (q.n > 1 ? ' ×2' : ''), effetto: LOC.t('raccogli.' + (tag ? 'tag' : q.k), { n: 3 + riga('occhio') }), azione: pezzi('raccogli.via', { tasto: glifoFrase('interact') }) }); }
  else if (R.npc && !R.npc.bottega && !R.npc.fatto && vic(R.npc, 130)) { const c = tr([R.npc.x, R.npc.y]); fn = () => tooltip(c[0], Math.round(c[1]) - 20, { icone: ['corte'], nome: LOC.t('hud.corte'), effetto: LOC.t('raccogli.corte'), azione: pezzi('raccogli.tratta', { tasto: glifoFrase('interact') }) }); }
  if (fn) { const m = M; identita(); fn(); M = m; }
}
/* dopo la raccolta: la chiosa presa e cosa avvicina */
function avvisoDelta() {
  const a = G.run.avviso; if (!a || G.stato === 'morte') return; const k = grande(), c = chiosa(a.id), L = a.d ? pezziDelta(a.d, 1) : [LOC.t('chiose.seconda')], w = Math.max(largo(c.n, k, 1) + 10 * k, largoPezzi(L)) + 14, h = 7 * k + 20, x = 276 - (w >> 1), y = 240 - h; box(x, y, w, h, C.k, C.w); box(x + 1, y + 1, w - 2, h - 2, null, C.k);
  icona(c.id, x + 7, y + 5, { k, t: TINTE.negativo }); testo(c.n, x + 7 + 10 * k, y + 5, C.w, { k, gr: 1 }); stampaPezzi(L, x + 7, y + 7 * k + 9, C.w);
}

/* ---------- pezzi dell'HUD ---------- */
let hpVista = 100;
const righelloPx = (x, y, w, h, v, tac, col) => { box(x, y, w, h, C.w, C.k); const f = Math.round((w - 2) * clamp(v, 0, 1)); if (f) box(x + 1, y + 1, f, h - 2, col); for (let i = 1; i < tac; i++) { const q = x + Math.round(w * i / tac), l = i % 5 === 0 ? h - 4 : Math.max(1, (h >> 1) - 2); box(q, y + h - 1 - l, 1, l, q <= x + f ? C.w : C.k); } };
/* badge di composizione: tre tag richiesti; pieno, con la linguetta, quando la sinergia è attiva */
function casellaSin(s, x, y, w = 14) { const on = sin(s.id), L = G.run.lampoSin, lam = L && L.id === s.id && pulsa(9), sf = on !== !!lam; box(x, y, w, 13, sf ? C.k : C.w, sf ? C.k : C.g); if (on) box(x + 4, y - 2, w - 8, 2, s.rischio ? C.r : C.k); const v = []; for (const a in s.c) for (let i = 0; i < s.c[a]; i++) v.push([a, conta(a) > i]); v.forEach(([a, ok], i) => { const q = x + 2 + i * 4, c = sf ? C.w : ok ? C.k : 0, b = sf ? C.w : C.g; if (a === 'ink') { box(q + 1, y + 3, 1, 1, c || b); box(q, y + 4, 3, 3, c || scacchi(b)); } else if (a === 'carta') { box(q, y + 2, 3, 5, c ? c : null, c ? null : b); if (c) box(q + 1, y + 4, 1, 1, sf ? C.k : C.w); } else box(q, y + 4, 3, 3, c || null, c ? null : b); }); const n = pezziSin(s); for (let i = 0; i < 3; i++) box(x + 2 + i * 4, y + 9, 3, 2, sf ? s.rischio ? C.r : C.w : i < n ? C.k : scacchi(C.g)); }
/* mappa per esteso, con le icone dei premi */
function mappa(x, y) {
  const run = G.run, g1 = run.grafo, cieco = rel('ossa'); for (let k = 0; k <= PASSI; k++) { const cx = x + k * 11.6, col = k < PASSI ? g1.col[k] : [{ premioDi: 'boss' }], qui = k === run.passo; if (k) box(Math.round(cx) - 5, y + 12, 4, 1, C.k);
    col.forEach((n, i) => { const yy = y + (col.length === 1 ? 9 : i * 9), via = k <= run.passo && (run.via[k] || 0) === i, xx = Math.round(cx); if (via && qui && G.room.premioDi !== 'bottega') box(xx - 1, yy - 1, 9, 9, null, pulsa(3) ? C.k : C.g); if (k < run.passo && !via || k === run.passo && !via) { box(xx + 2, yy + 2, 3, 3, scacchi(C.g)); return; } if (via && k < run.passo) { box(xx + 1, yy + 1, 5, 5, C.k); return; } icona(cieco && k > run.passo && k < PASSI ? 'ignoto' : n.premioDi, xx, yy); });
    if (k === g1.bottega) { const xx = Math.round(cx) + 5, v = run.bottegaVista === run.atto, passata = k < run.passo && !v; for (let j = 0; j < 4; j++) pt(xx - 1, y + 25 + j, C.k); if (G.room.premioDi === 'bottega') box(xx - 1, y + 28, 9, 9, null, pulsa(3) ? C.k : C.g); if (passata) box(xx + 2, y + 31, 3, 3, scacchi(C.g)); else icona('bottega', xx, y + 29); } }
}
/* mappa compatta: quadratini da 4. Pieno = fatto, cornice doppia = qui, vuoto = davanti, trattino sotto = Bottega */
function mappina(x, y) {
  const run = G.run, g1 = run.grafo; for (let k = 0; k <= PASSI; k++) { const cx = x + k * 7, col = k < PASSI ? g1.col[k] : [{}]; if (k === PASSI) { box(cx, y + 3, 6, 9, run.passo === k ? C.k : C.w, C.k); box(cx + 2, y + 6, 2, 3, run.passo === k ? C.w : C.k); continue; }
    col.forEach((n, i) => { const yy = y + (col.length === 1 ? 5 : i * 5), via = (run.via[k] || 0) === i; if (k === run.passo && via) { box(cx - 1, yy - 1, 6, 6, C.w, C.k); box(cx + 1, yy + 1, 2, 2, pulsa(3) ? C.k : C.w); } else if (k <= run.passo) { if (via) box(cx, yy, 4, 4, C.k); else pt(cx + 2, yy + 2, C.g); } else box(cx, yy, 4, 4, C.w, C.k); });
    if (k === g1.bottega) box(cx, y + 16, 4, 2, run.bottegaVista === run.atto || k >= run.passo ? C.k : C.g); }
}
function bozzaQui(R) { const t = LOC.t.bind(LOC); return R.tut ? { n: t('hud.prova'), d: '' } : R.npc ? R.npc.bottega ? { n: t('bottega.n'), d: t('bottega.d') } : { n: t('hud.corte'), d: t('hud.corteD') } : R.boss ? { n: BOSS[R.boss.tipo].n, d: BOSS[R.boss.tipo].s } : R.premioDi === 'boss' ? { n: t('hud.macchinaFerma'), d: '' } : BOZZE[R.bozza]; }
/* riquadro sotto la testata: bozza per esteso e mappa con le icone. Si apre col puntatore sopra, o dalla pausa */
function pannelloMappa(R) {
  const k = grande(), b = bozzaQui(R), w = 180, x = HUD.td - w, L = b.d ? avvolgi(b.d, w - 14, k) : [], h = 54 + 9 * k + L.length * 9 * k; box(x + 2, 27, w, h, scacchi(C.k)); box(x, 25, w, h, C.w, C.k); testo(b.n, x + 7, 31, C.k, { gr: 1, k: largo(b.n, k, 1) > w - 14 ? 1 : k }); const y = paragrafo(b.d || '', x + 7, 32 + 9 * k, w - 14, C.k, { k }) + (L.length ? 0 : -9 * k);
  box(x + 7, h - 17, w - 14, 1, C.k); if (!R.tut) { mappa(x + 8, h - 12); [['qui', 0], ['fatto', 1], ['avanti', 2]].forEach(([n, i]) => { const yy = h - 11 + i * 10; if (i === 0) { box(x + 88, yy, 7, 7, C.w, C.k); box(x + 90, yy + 2, 3, 3, C.k); } else if (i === 1) box(x + 89, yy + 1, 5, 5, C.k); else icona('ink', x + 88, yy); testo(LOC.t('hud.' + n), x + 100, yy, C.k); }); }
  return { x, y: 25, w, h };
}
const sopra = (x, y, w, h) => { const a = In.ax * PW / W, b = In.ay * PH / H; return In.modo === 'mouse' && !UI.aperto && G.stato === 'gioco' && a >= x && b >= y && a < x + w && b < y + h; };

/* ---------- Cadenza ---------- */
/* 0 calma, 1 sale, 2 Refusi imminenti, 3 Refusi in arrivo. Con la Stampa Errata il limite è a metà barra */
function faseCadenza(R) { const lim = sin('errata') ? .5 : 1; return R.sat >= lim ? 3 : R.sat >= lim * .85 ? 2 : R.sat >= lim * .5 ? 1 : 0; }
const TRAMA = [tratto(C.k, 5, 1), tratto(C.k, 3, 2), (x, y) => (x + y) % 6 < 2 ? C.k : C.r, C.r];
function cadenza(R) {
  const x = 262, y = 256, w = 210, h = 9, s = Math.min(1, R.sat), ferma = R.tut || R.npc, f = ferma ? 0 : faseCadenza(R), rosso = f > 1, m = f3 => Math.round((w - 2) * f3); box(x, y, w, h, C.w, C.k); if (s > 0) { box(x + 1, y + 1, m(s), h - 2, C.w); box(x + 1, y + 1, m(s), h - 2, TRAMA[f]); }
  for (let i = 1; i < 10; i++) box(x + Math.round(w * i / 10), y + h, 1, i === 5 ? 3 : 2, C.k); if (sin('errata')) { const q = x + (w >> 1); box(q - 1, y - 3, 3, h + 6, C.w); box(q, y - 3, 1, h + 6, C.k); }
  if (!ferma) { const pu = ridotto() ? 0 : Math.round(Math.max(0, 1 - (G.beat % 1) * 4) * 2), cx = x + m(s); box(cx - 1, y - 2 - pu, 4, h + 4 + pu * 2, rosso ? C.r : C.k, C.w); }
  const st = LOC.t('cadenza.' + (ferma ? 'ferma' : ['calma', 'sale', 'vicina', 'satura'][f])), n = LOC.t('hud.cadenza') + ' '; testo(st, x - 8, y + 1, rosso ? C.r : C.k, { al: 'r', gr: 1 }); const q = x - 12 - largo(st, 1, 1); testo(n.trim(), q, y + 1, C.k, { al: 'r' }); if (rosso) { const e = q - largo(n) - 12; box(e, y - 1, 9, 11, f === 3 || pulsa(3) ? C.r : C.w, C.r); testo('!', e + 4, y + 1, f === 3 || pulsa(3) ? C.w : C.r); }
}

/* ---------- la pagina attorno all'arena ---------- */
function pagina(R) {
  identita(); tutto(); const run = G.run, p = G.p, A = ATTI[run.atto], t = LOC.t.bind(LOC), { x: X, d: D, w: LW } = HUD; box(0, 0, PW, 23, C.w); box(0, 0, 76, PH, C.w); box(476, 0, 4, PH, C.w); box(0, 250, PW, 20, C.w);
  // alto a sinistra: vita, aghi e scatti, grani, articoli
  hpVista = lerp(hpVista, p.hp, .09); if (hpVista < p.hp) hpVista = p.hp; const poca = p.hp / p.max <= .25; if (poca) { box(X - 2, 6, LW + 4, 11, C.r); } testo(t('hud.telaio'), X, 8, poca ? C.w : C.k, { gr: poca }); testo(Math.max(0, Math.ceil(p.hp)), X, 19, C.k, { k: 2 }); testo('/' + p.max, D, 26, C.k, { al: 'r' });
  righelloPx(X, 36, LW, 10, p.hp / p.max, Math.round(p.max / 10), C.k); { const a = Math.round((LW - 2) * p.hp / p.max), b = Math.round((LW - 2) * clamp(hpVista / p.max, 0, 1)); if (b > a) box(X + 1 + a, 37, b - a, 8, C.r); }
  testo(t('hud.aghi'), X, 52); const xs = D - Math.max(largo(t('hud.scatti')), S.scatti * 9 - 1); testo(t('hud.scatti'), xs, 52); const pa = S.aghi > 5 ? 5 : 6; for (let i = 0; i < S.aghi; i++) { const x = X + i * pa, pi = i < p.aghi; box(x, 61, 3, 9, pi ? C.k : C.w, C.k); box(x + 1, 70, 1, 3, C.k); if (!pi && i === p.aghi) box(x + 1, 62, 1, Math.round(7 * p.agoT / 1.15), C.g); } for (let i = 0; i < S.scatti; i++) { const x = xs + i * 9; box(x, 61, 8, 12, i < p.scatti ? C.k : C.w, C.k); if (i === p.scatti) { const h = Math.round(10 * p.scattoT / S.scattoRic); box(x + 1, 72 - h, 6, h, C.g); } }
  icona('grano', X, 80); testo(t('hud.grani'), X + 11, 80); testo(run.grani, D, 80, C.k, { al: 'r', gr: 1 }); icona('framm', X, 91); testo(t('hud.framm'), X + 11, 91); testo(run.framm, D, 91, C.k, { al: 'r', gr: 1 });
  const ar = ARTICOLI.filter(a => art(a.id)), resta = PASSI - run.passo + 1; if (ar.length) { ar.forEach((a, i) => { const x = X + i * 15, usato = a.id === 'antiriflesso' && !R.vetro; box(x, 103, 13, 13, C.w, usato ? C.g : C.k); icona(a.id, x + 3, 106, usato ? { t: TINTE.grigio } : {}); box(x, 116, 13, 3, C.w, C.k); box(x, 116, Math.round(13 * resta / (PASSI + 1)), 3, C.k); }); testo(t('hud.restano', { n: resta }), X, 121); }
  // basso a sinistra: chiose, tag, composizioni
  const ch = Object.keys(run.chiose), nr = clamp(Math.ceil(ch.length / 6), 2, 4); testo(t('pausa.chiose'), X, 134); testo(ch.reduce((n, id) => n + run.chiose[id], 0), D, 134, C.k, { al: 'r', gr: 1 }); for (let i = 0; i < nr * 6; i++) { const x = X + i % 6 * 10 + (i % 6 > 2 ? 1 : 0), y = 144 + Math.floor(i / 6) * 10, id = ch[i]; if (!id) { box(x + 3, y + 3, 3, 3, scacchi(C.g)); continue; } icona(id, x + 1, y + 1); if (run.chiose[id] > 1) { box(x + 5, y - 1, 5, 5, C.w); box(x + 6, y, 3, 3, C.k); } }
  let y = 188; for (const a of ['ink', 'carta', 'piombo']) { const n = conta(a), l = run.livelli[a]; icona(a, X, y); testo(n, X + 18, y, C.k, { al: 'r', gr: 1 }); for (let i = 0; i < 7; i++) { const x = X + 22 + i * 6 - (i > 3 ? 0 : 1), sg = i === 3 || i === 6; box(x, y + (sg ? 0 : 2), 5, sg ? 7 : 4, i < n ? C.k : C.w, i < n || sg ? C.k : C.g); if (sg && i < n && l) box(x + 2, y + 2, 1, 3, C.w); } y += 11; }
  testo(t('hud.composizione'), X, 224); SINERGIE.forEach((s, i) => casellaSin(s, X + i * 16, 236));
  // testata: dove sei a sinistra, bozza e mappa a destra
  if (R.tut) { testo(t('hud.atrio'), HUD.tx, 8, C.k, { gr: 1 }); testo(t('hud.prova'), HUD.td, 8, C.k, { al: 'r', gr: 1 }); }
  else { const l = t('hud.piano', { n: run.piano }); testo(l, HUD.tx, 8, C.k, { gr: 1 }); testo(t('hud.atto', { n: A.num }) + ', ' + A.n, HUD.tx + largo(l, 1, 1) + 12, 8); testo(bozzaQui(R).n, HUD.mappa[0] - 9, 8, C.k, { al: 'r', gr: 1 }); mappina(...HUD.mappa); }
  // piede: muto a sinistra, Cadenza a destra
  if (profilo.opz.muto) { const g = InputGlyph('muteAudio'); stampaPezzi(g.codice ? [t('hud.muto') + ' ', g] : [t('hud.muto')], HUD.tx, 257); } cadenza(R);
  if (R.boss) { const b = R.boss, L = largo(BOSS[b.tipo].n, 1, 1); box(150, 28, 252, 13, C.w, C.k); testo(BOSS[b.tipo].n, 154, 31, C.k, { gr: 1 }); righelloPx(160 + L, 31, 236 - L, 7, b.hp / b.max, 30, C.k); }
  // puntatore sulla cornice: dettagli
  if (sopra(...HUD.hover)) pannelloMappa(R); const lato = [HUD.tx, 25, 390, 223], cur = In.ay * PH / H;
  ch.forEach((id, i) => { const c = chiosa(id); if (i < 24 && sopra(X + i % 6 * 10, 143 + Math.floor(i / 6) * 10, 10, 10)) tooltip(0, cur + 20, { icone: [c.a, c.b].filter(Boolean), nome: c.n, effetto: c.e }, lato); });
  SINERGIE.forEach((s, i) => { if (sopra(X + i * 16, 234, 16, 17)) tooltip(0, 246, { icone: Object.entries(s.c).flatMap(([a, n]) => Array(n).fill(a)), nome: s.n, effetto: s.e, azione: [sin(s.id) ? icP('fatto') : `${pezziSin(s)}/${pezziTot(s)}`, ' ', sin(s.id) ? LOC.t('delta.su') : LOC.t('delta.mancano', { n: pezziTot(s) - pezziSin(s) })] }, lato); });
}
