'use strict';
/* Stampa della scena a 480x270. Coordinate logiche (1280x720) dentro mondo(), pixel nell'HUD. */
const AR = [81, 49, 390, 196];                                   // arena in pixel: x, y, w, h
const tw = (s, x, y, col, o = {}) => { const p = tr([x, y]); testo(s, p[0], p[1] - 7 * (o.k || 1), col, { al: 'c', ...o }); };
const sprW = (S, x, y, o) => { const p = tr([x, y]); stampaSprite(S, p[0], p[1], o); };
const icW = (n, x, y, o = {}) => { const p = tr([x, y]), k = o.k || 1; icona(n, Math.round(p[0]) - 3 * k, Math.round(p[1]) - 3 * k, o); };

/* ---------- fondo (una volta per stanza) ---------- */
let fondoBuf = null, fondoChiave = '';
function preparaFondo(R) {
  const ch = [R.k, G.run.seed, R.tipo, R.tut, R.premioDi].join(); if (ch === fondoChiave) return; fondoChiave = ch; const vero = foglio, sx = camX, sy = camY; foglio = new Uint8Array(PW * PH); fondoBuf = foglio; camX = camY = 0; const r = rngPer(G.run.seed, 'fondo', R.k);
  tutto(); identita(); box(0, 0, PW, PH, C.w); mondo(); R4(AX0, AY0, AX1 - AX0, AY1 - AY0, C.i); ritaglia(...AR);
  // folio gigante, a punti
  identita(); const num = R.tut ? '000' : String(G.run.piano).padStart(3, '0'), k = 21; [...num].forEach((c, n) => { const q = glifo(c), x0 = AR[0] + 10 + n * 130; for (let i = 0; i < q.w; i++) for (let j = 0; j < 7; j++) if (q.b[i] >> j & 1) box(x0 + i * k, AR[1] + 32 + j * k, k, k, punti(C.g, 5)); });
  mondo(); const puntini = (x, y) => (x + y) % 3 === 0 ? C.g : 0;
  if (R.tipo === 'archivio') { for (let x = AX0; x <= AX1; x += 80) linea([[x, AY0], [x, AY1]], puntini); for (let y = AY0 + 40; y <= AY1; y += 80) linea([[AX0, y], [AX1, y]], puntini); }
  else if (R.tipo === 'serra') { for (let y = AY0 + 60; y < AY1; y += 130) { linea([[AX0, y], [AX1, y]], C.g); linea([[AX0, y + 9], [AX1, y + 9]], puntini); for (let x = AX0 + 40 + r.int(0, 60); x < AX1; x += 160) { cerchio(x, y + 4, 10, C.i, C.g); linea([[x - 4, y + 4], [x + 4, y + 4]], C.g); } } }
  else for (let x = AX0; x <= AX1; x += 160) for (let y = AY0; y <= AY1; y += 130) { linea([[x, y], [x + 160, y]], puntini); linea([[x, y], [x, y + 130]], puntini); for (const [a, b] of [[10, 10], [150, 10], [10, 120], [150, 120]]) R4(x + a - 2, y + b - 2, 5, 5, C.g); }
  for (let i = 0; i < 3; i++) { let x = AX0 + r() * 1040, y = AY0 + r() * 520, a = r() * TAU; const p = [[x, y]]; for (let j = 0; j < 5; j++) { a += (r() - .5) * 1.4; x += Math.cos(a) * 26; y += Math.sin(a) * 26; p.push([x, y]); } linea(p, C.w); }
  identita(); box(AR[0], AR[1], AR[2], 5, scacchi(C.g)); box(AR[0], AR[1], AR[2], 2, C.g); tutto();
  // muro nord: arcate incise
  box(76, 24, 400, 26, C.g); for (let y = 26; y < 49; y += y > 40 ? 2 : 3) box(77, y, 398, 1, y > 40 ? C.k : tratto(C.k, 9, 6, 3));
  for (let n = 0, x = 84; x < 466; x += 28, n++) { const h = 17 + r.int(0, 3), t = 49 - h, arco = (d, f) => { for (let j = t + d; j < 49; j++) { const u = j - t, w = u < 9 ? Math.sqrt(Math.max(0, 81 - (9 - u) ** 2)) : 9, q = Math.max(0, Math.round(w) - d); if (q) box(x + 10 - q, j, q * 2, 1, f); } }; arco(0, C.k); arco(3, scacchi(C.g, C.k)); arco(5, C.k); if (r() < .45) for (let q = 0; q < 5; q++) box(x + 4 + q * 3, 46 - q * 3, 4, 1, C.g); }
  for (const x of [77, 471]) box(x, 24, 4, 225, tratto(C.k, 3, 1)); for (const x of [77, 471]) box(x, 24, 4, 225, (a, b) => foglio[b * PW + a] === C.k ? 0 : C.g); box(77, 245, 398, 4, C.g); box(77, 245, 398, 4, tratto(C.k, 3, 1)); box(76, 23, 400, 227, null, C.k); box(80, 48, 392, 198, null, C.k);
  foglio = vero; camX = sx; camY = sy;
}
const ombraBlocco = (o, h = 24) => poli([[o.x + o.w, o.y - h * .4], [o.x + o.w + 14, o.y + 6], [o.x + o.w + 14, o.y + o.h + 8], [o.x + 14, o.y + o.h + 8], [o.x, o.y + o.h]], scacchi(C.g));
function vuoto(o) {
  R4(o.x, o.y, o.w, o.h, C.k); const a = tr([o.x, o.y]), b = tr([o.x + o.w, o.y + o.h]), x0 = Math.round(a[0]), y0 = Math.round(a[1]), x1 = Math.round(b[0]), y1 = Math.round(b[1]); for (let x = x0 + 2; x < x1 - 1; x += 2) box(x, y0 + 1, 1, 5 + x * 7 % 4, C.g);
  for (let i = 0; i < 4; i++) for (let x = x0 + 1; x < x1 - 1; x++) { const y = Math.round(y1 - 4 - i * 5 + Math.sin(x * .12 + G.t * (.5 + i * .12) + i * 2) * 1.6); if (y > y0 + 6) { pt(x, y, i < 2 || x & 1 ? C.i : 0); if (!i) pt(x, y + 1, C.i); } } box(x0, y0, x1 - x0, y1 - y0, null, C.w); box(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2, null, C.k);
}
function blocco(o, R) {
  let s = (o.seme || 1) + 3; const rr = () => (s = (s * 16807 + 7) % 2147483647) / 2147483647, a = tr([o.x, o.y]), b = tr([o.x + o.w, o.y + o.h]), x = Math.round(a[0]), y = Math.round(a[1]) - 9, w = Math.round(b[0]) - x, h = Math.round(b[1]) - 9 - y;
  if (o.tipo === 'barriera') { box(x, y + 2, w, h, o.flash > 0 ? C.w : C.g, C.k); box(x, y + h + 1, w, 8, C.k); testo('ABCDEFGHKMNPRS'[(o.seme || 0) % 14], x + w / 2, y + 6, o.ttl < 1.5 && Math.floor(G.t * 8) % 2 ? C.w : C.k, { al: 'c', gr: 1 }); return; }
  box(x, y + h - 1, w, 10, C.k); for (let i = x + 2; i < x + w - 1; i += 2) box(i, y + h + 1, 1, 4 + Math.floor(rr() * 4), C.g); box(x, y, w, h, C.g, C.k); box(x + 1, y + 1, w - 2, 1, C.w);
  if (R.tipo === 'archivio') { const v = h > w, n = (v ? h : w) - 4; let p = 0; while (p < n - 1) { const q = Math.min(n - p, 2 + Math.floor(rr() * 3)), t = rr(), c = t < .28 ? C.w : t < .5 ? C.i : t < .6 ? C.g : C.k; if (v) box(x + 2, y + 2 + p, w - 4, q, c); else box(x + 2 + p, y + 3, q, h - 5, c); p += q; if (p < n) { if (v) box(x + 2, y + 2 + p, w - 4, 1, C.k); else box(x + 2 + p, y + 3, 1, h - 5, C.k); } p++; } }
  else if (R.tipo === 'serra') { box(x + 2, y + 3, w - 4, h - 5, C.k); const R1 = R0; ritaglia(x + 2, y + 3, w - 4, h - 5); for (let i = 0; i < w * h / 26; i++) { const u = x + 3 + rr() * (w - 6), v = y + 4 + rr() * (h - 6), c = rr() < .5 ? C.i : C.g, d = rr() < .5 ? 1 : -1; for (let q = 0; q < 4; q++) { pt(Math.floor(u) + q * d, Math.floor(v) - q, c); if (q && q < 3) pt(Math.floor(u) + q * d + 1, Math.floor(v) - q, c); } } R0 = R1; }
  else { const v = h > w, n = Math.max(1, Math.round(Math.max(w, h) / 16)), q = Math.min(5, Math.min(w, h) * .36); for (let i = 0; i < n; i++) { const cx = v ? x + w / 2 : x + (i + .5) * w / n, cy = v ? y + (i + .5) * h / n : y + h / 2 + .5, t = G.t * (i % 2 ? .7 : -.7); for (let j = 0; j < 6; j++) { const a = t + j / 6 * TAU; box(Math.round(cx + Math.cos(a) * q - 1), Math.round(cy + Math.sin(a) * q - 1), 2, 2, C.k); } disco(cx, cy, q, q, C.k); disco(cx, cy, q * .45, q * .45, C.i); } }
}

/* ---------- segnali d'attacco ---------- */
let bianchetti = [];
const cop = f => bianchetti.length ? (x, y) => { for (const b of bianchetti) if ((x - b[0]) ** 2 + (y - b[1]) ** 2 < 1521) return 0; return typeof f === 'function' ? f(x, y) : f; } : f;
function puntiTele(t, k = 1) { const c = Math.cos(t.a || 0), s = Math.sin(t.a || 0), a = t.c ? -t.w / 2 * k : 0, b = t.c ? t.w / 2 * k : t.w * k, h = t.h / 2 * (t.c ? k : 1); return [[a, -h], [b, -h], [b, h], [a, h]].map(([u, v]) => [t.x + u * c - v * s, t.y + u * s + v * c]); }
function disegnaTele(R, oltre) {
  if (!R.tele.length) return; ritaglia(...AR); mondo(); bianchetti = R.nem.filter(e => e.tipo === 'correttore' && e.st !== 'nasce').map(e => tr([e.x, e.y])); const v = f => oltre ? (x, y) => oltre(x, y) ? (typeof f === 'function' ? f(x, y) : f) : 0 : f, F1 = f => v(cop(f));
  for (const t of R.tele) {
    const f = 1 - Math.max(0, t.t) / t.d, tr1 = tratto(C.r, 4, f > .66 ? 3 : f > .33 ? 2 : 1);
    if (t.k === 'tuttotranne') { const S1 = t.salvi.map(s => [...tr([s.x, s.y]), (s.r * ZOOM) ** 2]); box(...AR, F1((x, y) => S1.some(s => (x - s[0]) ** 2 + (y - s[1]) ** 2 < s[2]) ? 0 : tr1(x, y))); for (const s of t.salvi) { cerchio(s.x, s.y, s.r, null, C.k, 2); cerchio(s.x, s.y, s.r - 5, null, C.w); tw('FERMACARTE', s.x, s.y + s.r + 24, C.k, { bo: C.w }); } continue; }
    if (t.k === 'cerchio') { cerchio(t.x, t.y, t.r, F1(tr1)); if (!t.muto) cerchio(t.x, t.y, t.r * f, F1(C.r)); cerchio(t.x, t.y, t.r + 3, null, F1(C.k)); cerchio(t.x, t.y, t.r, null, F1(C.r)); continue; }
    if (t.fino && t.h < 10) { linea([[t.x, t.y], [t.x + Math.cos(t.a) * t.w, t.y + Math.sin(t.a) * t.w]], F1((x, y) => (x + y + Math.floor(G.t * 30)) % 4 < 3 ? C.r : 0)); continue; }
    poli(puntiTele(t), F1(tr1)); if (!t.muto) poli(puntiTele(t, f), F1(C.r)); poli(puntiTele(t), null, F1(C.r)); if (!t.muto) { const b = { ...t, h: t.h + 5, w: t.w + (t.c ? 5 : 2) }; poli(puntiTele(b), null, F1(C.k)); }
  }
  tutto();
}

/* ---------- personaggi ---------- */
const ombra = (x, y, r) => ellisse(x + 2, y + 1, r * 1.2, r * .5, scacchi(C.g));
function legatore(p, k = 1) {
  const { x, y } = p, a = p.ang, dx = Math.cos(a), corre = Math.hypot(p.vx, p.vy) > 30, sw = p.sw ? p.sw.t / p.sw.d : 1; if (p.inv > 0 && p.dash <= 0 && p.inv < 0.75 && Math.floor(G.t * 16) % 2 && !G.trans) return;
  ellisse(x, y + 1, 23, 11, scacchi(C.g), C.k); ellisse(x, y + 1, 20, 8, null, C.w); const q = tr([x, y]), fr = corre ? Math.floor(p.passo * 1.1) % 4 : 0, L = [SPR.g0, SPR.g1, SPR.g0, SPR.g2][fr], S1 = Math.sin(a) < -.6 ? SPR.legB : Math.abs(dx) > .55 ? SPR.legL : SPR.legF, o = { f: dx < 0, k, t: p.flash > 0 ? TINTE.ferito : TINTE.norm }, b = corre ? fr % 2 : Math.floor(G.t * 1.6) % 2 ? 1 : 0;
  stampaSprite(L, q[0], q[1] + 1, o); const lx = p.dash > 0 ? Math.sign(p.dvx) * 2 : 0; stampaSprite(S1, q[0] + lx, q[1] - 1 * k + (p.dash > 0 ? 2 : corre ? -b : b ? 0 : -1) * k, o);
  const kk = k / 1; if (!p.sw) conT(x + dx * 14 * kk, y - 20 * kk, a + 1.9 * (dx < 0 ? -1 : 1), kk, kk, () => poli([[-4, -3], [28, -3], [36, 0], [28, 4], [-4, 4]], C.w, C.k));
  else { const s = p.sw, dir = s.c % 2 ? -1 : 1, u = clamp(sw * 1.8, 0, 1), aa = s.a + dir * (-s.arco / 2 + s.arco * u); fendente(s, x, y - 12, dir, u, sw); conT(x + Math.cos(aa) * 12, y - 16 + Math.sin(aa) * 12, aa, 1, 1, () => poli([[-4, -4], [s.r - 28, -4], [s.r - 12, 0], [s.r - 28, 5], [-4, 5]], C.w, C.k)); }
  if (p.scudo) for (let i = 0; i < 4; i++) conT(x, y - 24, G.t * .9 + i * TAU / 4, 1, 1, () => R4(-9, -40, 18, 7, C.w, C.k));
}
function fendente(s, x, y, dir, q, sw) {
  if (sw > .8) return; const r1 = s.r, r0 = s.r * (s.c === 2 ? .45 : .62) + sw * 22, a0 = s.a - dir * s.arco / 2, a1 = s.a + dir * (-s.arco / 2 + s.arco * q), n = 10, P = [], I = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); P.push([x + Math.cos(a) * r1, y + Math.sin(a) * r1]); I.unshift([x + Math.cos(a) * lerp(r1 - 3, r0, i / n), y + Math.sin(a) * lerp(r1 - 3, r0, i / n)]); }
  poli(P.concat(I), sw > .5 ? scacchi(C.w) : C.w, C.k, s.c === 2 ? 2 : 1);
}
/* corpo di un nemico a (x, y) logici; d = dissolvenza */
function corpo(e, d = 0) {
  const x = e.x + (e.stun > 0 && !e.yank && !d ? Math.sin(G.t * 50) * 3 : 0), y = e.y - (e.z || 0), al = e.st === 'carica' || e.st === 'mira' || e.st === 'salto' || e.st === 'compone' || e.st === 'balzo' || e.st === 'corsa', t = e.flash > 0 ? TINTE.lampo : al ? TINTE.tele : TINTE.norm, f = Math.cos(e.ang || 0) < 0, b = Math.floor((e.passo || 0) * .9) % 2, o = { t, f, d }, n = e.st === 'nasce' ? { ...o, d: clamp(e.t / .25, 0, .95) } : o, trema = al && e.st !== 'balzo' && Math.floor(G.t * 22) % 2 ? 3 : 0;
  switch (e.tipo) {
    case 'manichino': sprW(SPR.manich, x, y, n); return;
    case 'sgualcito': sprW(SPR.sgua, x + trema, y - b * 2.7, n); return;
    case 'punzone': { sprW(SPR.punz, x, y - b * 2.7, n); if (d < .4 && e.st !== 'nasce') { const p = tr([x, y - b * 2.7]), q = glifo('RKEGS'[e.id % 5]), c = al ? C.r : e.flash > 0 ? C.k : C.w; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) if ((q.b[4 - i] || 0) >> j & 1) pt(Math.round(p[0]) - 4 + i, Math.round(p[1]) - 10 + j, c); } return; }
    case 'correttore': sprW(SPR.corr, x, y - 2, { ...n, f: b, t: e.flash > 0 ? TINTE.lampo : e.cura ? TINTE.tele : TINTE.norm }); return;
    case 'timbro': sprW(SPR.timb, x, y, n); return;
    case 'compositore': { sprW(SPR.comp, x, y - b * 1.4, n); if (d < .3) sprW(SPR.asta, x + (f ? -28 : 28), y - (e.st === 'compone' ? 50 : 26), { t, f }); return; }
    case 'refuso': { const p = tr([x, y]), w = b ? 1 : 0, j = Math.floor(G.t * 14 + e.id) % 5 === 0 ? 1 : 0, c = e.flash > 0 ? C.w : C.r, k = { bo: C.k, al: 'c' }; if (d > .5) return; testo('/', p[0] - 2 - w, p[1] - 6, c, { bo: C.k }); testo('\\' in F ? '\\' : 'l', p[0] + 2 + w, p[1] - 6, c, { bo: C.k }); testo(['R', 'S', 'E'][e.id % 3], p[0] + j, p[1] - 12, c, { ...k, gr: 1 }); testo('o', p[0] - j, p[1] - 20, c, k); return; }
    case 'rullo': { const a = e.st === 'corsa' || e.st === 'carica' ? e.pa : e.ang || 0, fl = e.flash > 0; if (d) { R4(x - 20, y - 30, 40, 30, retino(C.k, 1 - d)); return; } conT(x + trema, y - 14, a, 1, 1, () => { R4(-6, -31, 12, 62, C.g, C.k); R4(-15, -25, 30, 50, fl ? C.w : C.k, C.k); for (let i = 0; i < 3; i++) { const q = (((e.passo || 0) * 3 + i * 9) % 27) - 13; linea([[q, -22], [q, 22]], al ? C.r : fl ? C.k : C.g); } }); return; }
    case 'cesoia': { const ap = e.st === 'carica' ? .6 : e.st === 'balzo' ? .1 : .32 + (Math.floor(G.t * 8) % 2) * .14; if (d) { R4(x - 16, y - 28, 34, 26, retino(C.k, 1 - d)); return; } conT(x, y - 14, e.ang || 0, 1, 1, () => { for (const s of [-1, 1]) { conT(0, 0, s * ap, 1, 1, () => poli([[-5, -4 * s], [34, 0], [-5, 5 * s]], al ? C.r : e.flash > 0 || s > 0 ? C.w : C.g, C.k)); cerchio(-14, 9 * s, 8, null, C.k, 2); } R4(-3, -3, 7, 7, C.k); }); return; }
  }
}
function disegnaNemico(e, R) {
  if (e.boss) return disegnaBoss(e, R); ombra(e.x, e.y, e.z ? e.r * .7 : e.r); corpo(e);
  if (sin('errata') && inRefuso(e) && e.tipo !== 'refuso') { const p = tr([e.x, e.y]), q = Math.floor(G.t * 9 + e.id); for (let i = 0; i < 3; i++) box(Math.round(p[0]) - 8 + (q * 5 + i * 7) % 14, Math.round(p[1]) - 3 - (q * 3 + i * 5) % 14, 4, 1, C.r); }
  const alt = e.tipo === 'compositore' ? 78 : e.tipo === 'timbro' ? 44 + e.z : 46; if (e.stun > .05 && !e.yank) for (let i = 0; i < 3; i++) { const a = G.t * 5 + i * 2.1; R4(e.x + Math.cos(a) * 17 - 3, e.y - alt + Math.sin(a) * 5 - 3, 6, 6, C.w, C.k); }
  const p = tr([e.x, e.y - alt - 4]); if (e.hp < e.max && e.tipo !== 'manichino') { const w = e.elite ? 24 : 14, x = Math.round(p[0]) - (w >> 1), y = Math.round(p[1]) - 2; box(x - 1, y - 1, w + 2, 4, C.w, C.k); box(x, y, Math.max(1, Math.round(w * clamp(e.hp / e.max, 0, 1))), 2, C.k); }
  if (e.blo > 0) for (let i = 0; i < Math.min(e.blo, 8); i++) { const q = tr([e.x - 14 + i * 4.4, e.y - 2]); box(Math.round(q[0]), Math.round(q[1]) - (i + Math.floor(G.t * 4)) % 3, 1 + i % 2, 2, C.k); }
}
function disegnaBoss(b, R) {
  const w = b.w, h = b.h, fl = b.flash > 0;
  if (b.tipo === 'torchio') {
    const y = b.y - b.z, x0 = b.x - w / 2; ritaglia(77, 24, 398, 225); R4(b.x - 26, 62, 52, Math.max(4, y - h / 2 - 78), C.g, C.k); for (let q = 66 + (b.z % 14); q < y - h / 2 - 16; q += 14) linea([[b.x - 24, q + 8], [b.x + 24, q]], C.k);
    if (b.z > 60) { R4(x0, y - h / 2 - 22, w, h, null, C.k); R4(x0 + 3, y - h / 2 - 19, w - 6, h - 6, null, C.w); R4(x0, y + h / 2 - 22, w, 24, C.k); for (const s of [0, 16]) linea([[x0 + 20 + s, y + h / 2 - 34], [x0 + 70 + s, y - h / 2 - 8]], C.w); tutto(); return; }
    R4(x0, y - h / 2 - 22, w, h, fl ? C.w : C.g, C.k); R4(x0, y + h / 2 - 22, w, 24, C.k); for (let i = 0; i < 30; i++) R4(x0 + 6 + i * 8, y + h / 2 - 16, 2.7, 13, C.g); R4(x0 + 14, y - h / 2 - 10, w - 28, h - 24, fl ? C.i : C.k); cerchio(b.x, y - h / 2 + 10, 19, C.i, C.k); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + b.z * .05; R4(b.x + Math.cos(a) * 11 - 1, y - h / 2 + 10 + Math.sin(a) * 11 - 1, 3, 3, C.k); } tw('IMPRIMATUR', b.x, y + 24, fl ? C.k : C.w, { gr: 1 });
    if (b.st === 'giu' && b.t > .9) tw('A TIRO', b.x, y + h / 2 + 30, C.k, { bo: C.w, gr: 1 }); tutto(); return;
  }
  ombraBlocco({ x: b.x - w / 2, y: b.y - h / 2, w, h }); const x = b.x, y = b.y;
  if (b.tipo === 'linotype') {
    const j = b.st === 'riposa' ? 0 : Math.floor(G.t * 20) % 2 * 2.7; for (const s of [-1, 1]) { R4(x + s * (w / 2 - 12) - 10, y - h / 2 - 30 + j, 20, 34, C.k); cerchio(x + s * (w / 2 - 12), y - h / 2 - 28 + j, 14, C.i, C.k, 2); } R4(x - w / 2, y - h / 2 - 12 + j, w, h, fl ? C.w : C.g, C.k); R4(x - w / 2, y + h / 2 - 14 + j, w, 18, C.k); for (let i = 0; i < 14; i++) for (let k = 0; k < 2; k++) R4(x - 92 + i * 13.4 + k * 5, y + 4 + k * 11 + j, 8, 8, (i * 5 + b.q) % 7 === 0 ? C.w : C.k);
    R4(x - 104, y - h / 2 - 6 + j, 208, 30, C.k); tw('ETAOIN SHRDLU', x, y - h / 2 + 19 + j, b.st === 'righe' ? C.r : C.w); return;
  }
  for (const s of [-1, 1]) R4(x + s * (w / 2 + 6) - 9, y - 26, 18, 52, C.g, C.k); R4(x - w / 2, y - h / 2 - 10, w, h + 8, fl ? C.w : C.k, C.k); const q = tr([x - w / 2, y - h / 2 - 10]), pw = Math.round(w * ZOOM), ph = Math.round((h + 8) * ZOOM), qx = Math.round(q[0]), qy = Math.round(q[1]); ritaglia(qx + 1, Math.max(24, qy + 1), pw - 2, ph - 2); const al = b.st === 'spirale' || b.st === 'rulla' && b.mossa === 'corre';
  for (let i = 0; i < 6; i++) { const f = ((i / 6 + b.passo * .05) % 1 + 1) % 1, yy = Math.round(qy + ph / 2 - Math.cos(f * Math.PI) * ph / 2); box(qx, yy, pw, 1, scacchi(C.g)); if (i % 2) testo(LOC.t('hud.rotativa'), qx + pw / 2, yy + 3, fl ? C.k : al ? C.r : C.w, { al: 'c', gr: 1 }); } tutto();
  if (b.st === 'esposta' && b.t > 0) tw('A TIRO', x, y - h / 2 - 16, C.k, { bo: C.w, gr: 1 });
}

/* ---------- effetti ---------- */
function disegnaFx(R, sotto) {
  for (const f of R.fx) {
    const q = f.t / f.d, u = 1 - q; if ((f.k === 'botta' || f.k === 'scatto' || f.k === 'dissolvi') !== sotto) continue;
    switch (f.k) {
      case 'dissolvi': corpo({ ...f.e, st: '', flash: 0, z: 0, stun: 0, passo: 0 }, clamp(u, .06, .98)); break;
      case 'botta': { const s = f.s, c = q > .5 ? C.r : C.w; ritaglia(...AR); if (s.k === 'tuttotranne') { const S1 = s.salvi.map(v => [...tr([v.x, v.y]), (v.r * ZOOM) ** 2]); box(...AR, (x, y) => S1.some(v => (x - v[0]) ** 2 + (y - v[1]) ** 2 < v[2]) || soglia(x, y) > q ? 0 : C.w); } else if (s.k === 'cerchio') cerchio(s.x, s.y, s.r, c, C.k); else poli(puntiTele(s), q > .5 ? c : retino(c, q * 2), C.k); tutto(); break; }
      case 'scatto': for (let i = 0; i < 4; i++) { const l = 130 * q, o = (i - 1.5) * 10, c = Math.cos(f.a), s = Math.sin(f.a); linea([[f.x - s * o + c * 130 * u, f.y - 16 + c * o + s * 130 * u], [f.x - s * o + c * (130 * u + l), f.y - 16 + c * o + s * (130 * u + l)]], i % 2 ? C.w : C.k); } break;
      case 'cenere': { const p = tr([f.x, f.y]), s = Math.max(1, Math.round(f.s * .42 * q)); box(Math.round(p[0]), Math.round(p[1]), s, s, C[f.col]); break; }
      case 'goccia': { const p = tr([f.x, f.y]), s = Math.max(1, Math.round(f.s * .4 * Math.min(1, q * 1.6))); box(Math.round(p[0]), Math.round(p[1]), s, s, C.k); break; }
      case 'anello': cerchio(f.x, f.y, f.r * (.4 + .6 * u), null, C.k, q > .5 ? 2 : 1); break;
      case 'onda': ritaglia(...AR); cerchio(f.x, f.y, f.r * u, null, q > .4 ? C.k : scacchi(C.k), 1 + Math.round(5 * q)); cerchio(f.x, f.y, f.r * u * .94, null, C.w, 1 + Math.round(2 * q)); tutto(); break;
      case 'schianto': { const n = 7 + f.n * 2; for (let i = 0; i < n; i++) { const a = i / n * TAU + f.n, r0 = f.r * (.3 + u * .8), r1 = r0 + f.r * q * .9; linea([[f.x + Math.cos(a) * r0, f.y - 14 + Math.sin(a) * r0], [f.x + Math.cos(a) * r1, f.y - 14 + Math.sin(a) * r1]], i % 2 ? C.w : C.k, q > .5 ? 2 : 1); } if (q > .6) R4(f.x - f.r * .5, f.y - 14 - f.r * .5, f.r, f.r, C.w, C.k); break; }
      case 'scoppio': { const r = f.r * (.35 + .65 * u); cerchio(f.x, f.y, r, retino(C.k, q * 1.1)); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + f.x, s = 14 * q + 3; R4(f.x + Math.cos(a) * r - s / 2, f.y + Math.sin(a) * r * .85 - s / 2, s, s, C.k); } break; }
      case 'taglio': conT(f.x, f.y, f.a, 1, 1, () => poli([[-34 * (.6 + u), 0], [0, -6 * q], [34 * (.6 + u), 0], [0, 6 * q]], C.w, C.k)); break;
      case 'sbavatura': for (let i = 0; i < 6; i++) { const w = 34 + (f.seme * (i + 3) * 7 % 46), o = ((f.seme * (i + 1) * 13) % 40 - 20) + u * 26 * (i % 2 ? 1 : -1); R4(f.x + o - w / 2, f.y - 21 + i * 8, w * q, 5, i % 3 === 1 ? C.w : C.k); } break;
      case 'blocchi': for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = f.r * (.35 + .65 * u), s = 17 * q + 3; R4(f.x + Math.cos(a) * r - s / 2, f.y + Math.sin(a) * r * .8 - s / 2, s, s, C.k, q > .3 ? C.w : C.k); } break;
      case 'forma': { const z = Math.max(0, q - .6) * 700; R4(f.x - 40, f.y - 52 - z, 80, 54, C.g, C.k); R4(f.x - 40, f.y + 2 - z, 80, 16, C.k); tw('Aa', f.x, f.y - 12 - z, C.k, { k: 2 }); break; }
      case 'strappo': for (let i = 0; i < 5; i++) { const p = tr([f.x + (i - 2) * 16 * (.5 + u), f.y + (i % 2 ? 1 : -1) * 18 * u]); box(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 3, q > .4 ? 3 : 1, C.w, q > .4 ? C.k : null); } break;
      case 'ferita': for (let i = 0; i < 5; i++) R4(f.x - 34 + (i % 2 ? 9 : -9) * u, f.y - 50 + i * 11, 68 * q, 3, C.r); break;
      case 'caduta': corpo({ ...f, y: f.y + u * 30, ang: 0, passo: 0, st: '', id: 1, flash: 0, z: 0 }, u * .95); break;
    }
  }
}
function disegnaFilo(p) {
  if (!p.punti.length) return; const L = lineaFilo().map(q => [q.x, q.y]), sc = p.filoT < 1.2 && Math.floor(G.t * 10) % 2; linea(L, C.k, 3); linea(L, sc ? C.g : C.w);
  for (const q of p.punti) { const x = px(q), y = py(q); for (const [c, l] of [[C.k, 3], [C.w, 1]]) { linea([[x - 8, y - 8], [x + 8, y + 8]], c, l); linea([[x + 8, y - 8], [x - 8, y + 8]], c, l); } }
  const en = p.punti.filter(q => q.e && !q.e.boss), an = p.punti.find(q => !q.e), bo = p.punti.find(q => q.e && q.e.boss); if (en.length && (en.length > 1 || an || bo)) { const t = bo ? bo.e : an || { x: en.reduce((s, q) => s + q.e.x, 0) / en.length, y: en.reduce((s, q) => s + q.e.y, 0) / en.length }, r = Math.floor(G.t * 5) % 2 ? 17 : 14; for (const [c, l] of [[C.w, 3], [C.k, 1]]) { cerchio(t.x, t.y, r + l, null, c, l); linea([[t.x - r - 8, t.y], [t.x + r + 8, t.y]], c, l); linea([[t.x, t.y - r - 8], [t.x, t.y + r + 8]], c, l); } }
}
const TIPINI = [[7, 2, 2], [5, 7, 5], [7, 1, 7], [2, 7, 2]];
function disegnaProj(R) {
  const on = pieno(), luc = art('lucida');
  for (const b of R.proj) {
    if (luc && !b.am) { const v = Math.hypot(b.vx, b.vy) || 1, l = 130; linea([[b.x, b.y], [b.x + b.vx / v * l, b.y + b.vy / v * l]], (x, y) => (x + y) % 4 === 0 ? C.r : 0); }
    const p = tr([b.x, b.y]), x = Math.round(p[0]), y = Math.round(p[1]);
    if (b.blocco) { const w = Math.round(b.w * ZOOM), h = Math.round(b.h * ZOOM); box(x - (w >> 1), y - (h >> 1), w, h, C.r, C.k); testo(b.ch, x, y - 3, C.k, { al: 'c', gr: 1 }); continue; }
    if (b.am) { box(x - 3, y - 3, 6, 6, C.w, C.k); continue; }
    if (on) { disco(x + .5, y + .5, 4.5, 4.5, C.r, C.k); const t = TIPINI[b.ch.charCodeAt(0) % 4]; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (t[j] >> (2 - i) & 1) pt(x - 1 + i, y - 1 + j, C.w); } else disco(x + .5, y + .5, 3.5, 3.5, null, C.g);
  }
  for (const a of R.aghi) { linea([[G.p.x, G.p.y - 14], [a.x, a.y]], C.k); conT(a.x, a.y, a.a, 1, 1, () => { linea([[-22, 0], [16, 0]], C.k, 3); linea([[-20, 0], [13, 0]], C.w); }); }
  for (const q of R.gru) conT(q.x, q.y - 12, Math.atan2(q.vy, q.vx), 1, 1, () => { const f = Math.floor(q.a) % 2 ? 11 : -4; poli([[18, 0], [-3, -4], [-11, -11 - f], [-7, 0], [-11, 11 + f], [-3, 4]], C.w, C.k); });
}
function disegnaZone(R) {
  for (const z of R.zone) {
    const f = z.t / z.d;
    if (z.k === 'scia') goccia(z.x, z.y, z.r * Math.min(1, f * 2.4), z.seme);
    else if (z.k === 'autore') { const p = tr([z.x, z.y]), n = 9, l = f < .25 && Math.floor(G.t * 8) % 2; for (let i = 0; i < n; i++) { const a = z.seme + i * 2.4, r = 1 + (i * 7 % 6); box(Math.round(p[0] + Math.cos(a) * r), Math.round(p[1] + Math.sin(a) * r * .7), i % 3 ? 2 : 3, 2, l ? C.g : C.k); } pt(Math.round(p[0]), Math.round(p[1]), C.w); pt(Math.round(p[0]) + 1, Math.round(p[1]) - 1, C.w); }
    else if (z.k === 'griglia') { const r = z.r * Math.min(1, f * 5); cerchio(z.x, z.y, r, (x, y) => x % 6 === 0 || y % 6 === 0 ? C.g : C.w, C.k); }
    else if (z.k === 'pozza') { const r = z.r * Math.min(1, z.t * 3); goccia(z.x, z.y, r * 1.12, 4, C.k); goccia(z.x, z.y, r, 4, (x, y) => (x + y) % 5 === 0 ? C.k : C.r); }
  }
}
/* cornice di piombo: ferma i proiettili */
function cornicePiombo(z, dietro) { const l = z.t < .7 && Math.floor(G.t * 10) % 2, p = tr([z.x, z.y]), r = Math.round(z.r * ZOOM), x = Math.round(p[0]) - r, y = Math.round(p[1]) - r, w = r * 2; if (l) return; if (dietro) { box(x, y - 3, w, 5, C.g, C.k); box(x, y - 3, 3, w, C.g, C.k); box(x + w - 3, y - 3, 3, w, C.g, C.k); } else { box(x, y + w - 6, w, 7, C.g, C.k); for (let i = x + 2; i < x + w - 2; i += 3) box(i, y + w - 4, 1, 3, C.k); } }

/* ---------- colonna, testata, piede ---------- */
let hpVista = 100;
const righelloPx = (x, y, w, h, v, tac, col) => { box(x, y, w, h, C.w, C.k); const f = Math.round((w - 2) * clamp(v, 0, 1)); if (f) box(x + 1, y + 1, f, h - 2, col); for (let i = 1; i < tac; i++) { const q = x + Math.round(w * i / tac), l = i % 5 === 0 ? h - 4 : Math.max(1, (h >> 1) - 2); box(q, y + h - 1 - l, 1, l, q <= x + f ? C.w : C.k); } };
/* casella di composizione: tre tag richiesti; piena quando la sinergia è attiva */
function casellaSin(s, x, y, w = 15) { const on = sin(s.id), L = G.run.lampoSin, lam = L && L.id === s.id && Math.floor(L.t * 9) % 2, sf = on !== !!lam; box(x, y, w, 13, sf ? C.k : C.w, C.k); const v = []; for (const a in s.c) for (let i = 0; i < s.c[a]; i++) v.push([a, conta(a) > i]); v.forEach(([a, ok], i) => { const q = x + 2 + i * 4, c = sf ? C.w : ok ? C.k : 0, b = sf ? C.w : C.g; if (a === 'ink') { box(q + 1, y + 3, 1, 1, c || b); box(q, y + 4, 3, 3, c || scacchi(b)); } else if (a === 'carta') { box(q, y + 2, 3, 5, c ? c : null, c ? null : b); if (c) box(q + 1, y + 4, 1, 1, sf ? C.k : C.w); } else box(q, y + 4, 3, 3, c || null, c ? null : b); }); box(x + 2, y + 9, w - 4, 2, sf ? s.rischio ? C.r : C.w : scacchi(C.g)); }
function mappa(x, y) {
  const run = G.run, g1 = run.grafo, cieco = rel('ossa'); for (let k = 0; k <= PASSI; k++) { const cx = x + k * 11.6, col = k < PASSI ? g1.col[k] : [{ premioDi: 'boss' }], qui = k === run.passo; if (k) box(Math.round(cx) - 5, y + 12, 4, 1, C.k);
    col.forEach((n, i) => { const yy = y + (col.length === 1 ? 9 : i * 9), via = k <= run.passo && (run.via[k] || 0) === i, xx = Math.round(cx); if (via && qui && G.room.premioDi !== 'bottega') { box(xx - 1, yy - 1, 9, 9, null, Math.floor(G.t * 3) % 2 ? C.k : C.g); } if (k < run.passo && !via || k === run.passo && !via) { box(xx + 2, yy + 2, 3, 3, scacchi(C.g)); return; } if (via && k < run.passo) { box(xx + 1, yy + 1, 5, 5, C.k); return; } icona(cieco && k > run.passo && k < PASSI ? 'ignoto' : n.premioDi, xx, yy); });
    if (k === g1.bottega) { const xx = Math.round(cx) + 5, v = run.bottegaVista === run.atto, passata = k < run.passo && !v; for (let j = 0; j < 4; j++) pt(xx - 1, y + 25 + j, C.k); if (G.room.premioDi === 'bottega') box(xx - 1, y + 28, 9, 9, null, Math.floor(G.t * 3) % 2 ? C.k : C.g); if (passata) box(xx + 2, y + 31, 3, 3, scacchi(C.g)); else icona('bottega', xx, y + 29); } }
}
function pagina(R) {
  identita(); tutto(); const run = G.run, p = G.p, A = ATTI[run.atto]; box(0, 0, PW, 23, C.w); box(0, 0, 76, PH, C.w); box(476, 0, 4, PH, C.w); box(0, 250, PW, 20, C.w);
  box(6, 5, 470, 1, C.k); testo(R.tut ? t('hud.atrio') : t('hud.atto', { n: A.num }), 6, 10); testo(R.tut ? t('hud.prova') : A.n, 77, 10, C.k, { gr: 1 });
  const bz = R.npc ? R.npc.bottega ? { n: t('bottega.n'), d: t('bottega.d') } : { n: t('hud.corte'), d: t('hud.corteD') } : R.boss ? { n: BOSS[R.boss.tipo].n } : R.premioDi === 'boss' ? { n: t('hud.macchinaFerma') } : BOZZE[R.bozza]; if (bz && !R.tut) { testo(bz.n, 476, 10, C.k, { al: 'r', gr: 1 }); if (bz.d) testo(bz.d, 470 - largo(bz.n, 1, 1), 10, C.k, { al: 'r' }); }
  testo(R.tut ? '000' : String(run.piano).padStart(3, '0'), 6, 25, C.k, { k: 3, gr: 1 });
  hpVista = lerp(hpVista, p.hp, .09); if (hpVista < p.hp) hpVista = p.hp; testo(t('hud.telaio'), 6, 52); testo(Math.max(0, Math.ceil(p.hp)), 72, 52, C.k, { al: 'r', gr: 1 }); righelloPx(6, 61, 66, 10, p.hp / p.max, Math.round(p.max / 5), C.k); { const a = Math.round(64 * p.hp / p.max), b = Math.round(64 * clamp(hpVista / p.max, 0, 1)); if (b > a) box(7 + a, 62, b - a, 8, C.r); }
  testo(t('hud.aghi'), 6, 76); testo(t('hud.scatti'), 42, 76); for (let i = 0; i < S.aghi; i++) { const x = 6 + i * 6, pi = i < p.aghi; box(x, 85, 3, 9, pi ? C.k : C.w, C.k); box(x + 1, 94, 1, 3, C.k); if (!pi && i === p.aghi) box(x + 1, 86, 1, Math.round(7 * p.agoT / 1.15), C.g); } for (let i = 0; i < S.scatti; i++) { const x = 42 + i * 8; box(x, 85, 7, 12, i < p.scatti ? C.k : C.w, C.k); if (i === p.scatti) { const h = Math.round(10 * p.scattoT / S.scattoRic); box(x + 1, 96 - h, 5, h, C.g); } }
  let y = 102; for (const a of ['ink', 'carta', 'piombo']) { const n = conta(a), l = run.livelli[a]; icona(a, 6, y); for (let i = 0; i < 7; i++) { const x = 16 + i * 8 + (i > 3 ? 1 : 0); box(x, y, 7, 7, i < n ? C.k : C.w, C.k); if (i < n && (i === 3 || i === 6) && l) box(x + 2, y + 2, 3, 3, C.w); } y += 10; }
  testo(t('hud.composizione'), 6, 134); SINERGIE.forEach((s, i) => casellaSin(s, 6 + i * 17, 143));
  testo(t('hud.grani'), 6, 161); icona('grano', Math.max(34, 8 + largo(t('hud.grani'))), 161); testo(run.grani, 72, 161, C.k, { al: 'r', gr: 1 }); testo(t('hud.frammenti'), 6, 171); testo(run.framm, 72, 171, C.k, { al: 'r' });
  const ar = ARTICOLI.filter(a => art(a.id)); if (ar.length) ar.forEach((a, i) => { box(6 + i * 13, 181, 11, 11, C.w, C.k); icona(a.id, 8 + i * 13, 183); if (a.id === 'antiriflesso' && !R.vetro) box(6 + i * 13, 181, 11, 11, scacchi(C.w)); }); else box(6, 186, 66, 1, tratto(C.g, 3));
  if (!R.tut) mappa(6, 200); testo(run.giornaliera ? t('hud.giorno') : t('hud.edizione', { n: run.seed }), 6, 241, C.g);
  if (run.tir) testo(t('hud.tir', { n: run.tir + 1 }), 72, 241, C.k, { al: 'r' });
  const mt = t('hud.mutoTasto', { tasto: InputManager.etichetta('muteAudio') }); testo(profilo.opz.muto ? InputManager.mappa.muteAudio.some(Boolean) && largo(mt) <= 68 ? mt : t('hud.muto') : t('hud.cadenza'), 6, 256, profilo.opz.muto ? C.g : C.k); const s = Math.min(1, R.sat), al = R.sat >= 1, pu = Math.max(0, 1 - (G.beat % 1) * 4), x = 77, w = 398; righelloPx(x, 255, w, 9, s, 52, al ? C.r : C.k); const cx = x + Math.round((w - 2) * s), ph = Math.round(pu * 3); box(cx - 1, 253 - ph, 4, 13 + ph * 2, al ? C.r : C.k, C.w); if (sin('errata') && !al) { const m = x + (w >> 1); box(m, 252, 1, 15, C.r); }
  if (R.boss) { const b = R.boss, L = largo(BOSS[b.tipo].n, 1, 1); box(150, 28, 252, 13, C.w, C.k); testo(BOSS[b.tipo].n, 154, 31, C.k, { gr: 1 }); righelloPx(160 + L, 31, 236 - L, 7, b.hp / b.max, 30, C.k); }
}
function disegnaPorte(R) {
  for (const d of R.porte) {
    const bt = d.premioDi === 'bottega', p = tr([d.x, AY0]), x = Math.round(p[0]), y = Math.round(p[1]), m = Math.floor(G.t * 4) % 2, w = R.porte.length > 3 ? 92 : 112; box(x - 13, y - 23, 26, 24, C.w, C.k); box(x - 10, y - 20, 20, 21, bt ? C.g : C.k); if (bt) { box(x - 10, y - 20, 20, 5, (a, b) => (a >> 2) & 1 ? C.w : C.k); box(x - 6, y - 12, 12, 13, C.k); } else for (let i = 0; i < 5; i++) box(x - 8 + i, y - 2 - i * 3, 16 - i * 2, 1, C.w);
    poli([[d.x, 146 + m * 3], [d.x - 10, 158 + m * 3], [d.x + 10, 158 + m * 3]], C.k); const cieco = rel('ossa') && !['boss', 'bottega'].includes(d.premioDi) && !R.tut; box(x - (w >> 1), y + 13, w, 22, C.w, C.k); icona(cieco ? 'ignoto' : d.premioDi, x - (w >> 1) + 4, y + 20); testo(cieco ? t('porta.ignota') : bt ? t('porta.bottega') : d.premioDi === 'corte' ? t('porta.corte') : PREMI[d.premioDi].n, x - (w >> 1) + 15, y + 15, C.k, { gr: 1 }); testo(cieco ? '' : d.premioDi === 'boss' ? t('porta.fine') : bt ? t('porta.laterale') : d.premioDi === 'corte' ? t('porta.pace') : largo(BOZZE[d.bozza].n) > w - 17 ? BOZZE[d.bozza].b || BOZZE[d.bozza].n : BOZZE[d.bozza].n, x - (w >> 1) + 15, y + 25);
  }
}
function banco(s, R) { const p = tr([s.x, s.y]), x = Math.round(p[0]), y = Math.round(p[1]), v = R.vicino === s; box(x - 14, y - 2, 28, 12, C.g, C.k); box(x - 14, y + 5, 28, 5, C.k); if (s.venduto) { testo(t('bottega.venduto'), x, y - 12, C.g, { al: 'c' }); return; } const o = Math.floor(G.t * 2.5) % 2; box(x - 10, y - 23 - o, 20, 20, C.w, C.k); icona(s.id, x - 7, y - 20 - o, { k: 2 }); icona('grano', x - 8, y + 13); testo(s.p, x + 2, y + 13, G.run.grani >= s.p ? C.k : C.g, { gr: 1 }); if (v) box(x - 13, y - 26 - o, 26, 26, null, C.k); }
function disegnaBottega(R) {
  identita(); const s = R.vicino; box(112, 206, 328, 36, C.w, C.k); if (!s) { testo(R.npc.visto ? t('bottega.visto') : t('bottega.primo'), 276, 213, C.k, { al: 'c', gr: 1 }); testo(t('bottega.avvicinati'), 276, 226, C.k, { al: 'c' }); }
  else { R.npc.visto = true; testo(s.n, 118, 210, C.k, { gr: 1 }); testo(G.run.grani >= s.p ? t('bottega.compra', { tasto: InputManager.etichetta('interact'), n: s.p }) : t('bottega.servono', { n: s.p, ho: G.run.grani }), 434, 210, G.run.grani >= s.p ? C.k : C.g, { al: 'r' }); const y = paragrafo(s.d, 118, 220, 316); if (s.m) testo(s.m, 118, Math.min(y, 231), C.r); } mondo();
}
function pannelloTut(R) {
  const T = [[t('tutorial.muovi'), In.modo === 'pad' ? t('tasto.levetta') : t('tutorial.muoviD', { tasti: InputManager.movimento() })], [t('tutorial.colpisci'), InputManager.elenco('primaryAttack', 200)], [t('tutorial.cuci'), InputManager.elenco('secondaryAction', 200)], [t('tutorial.serra'), t('tutorial.serraD', { tasto: InputManager.etichetta('dash') })], [t('tutorial.sali'), t('tutorial.saliD')]][R.passoTut];
  identita(); box(158, 214, 236, 26, C.w, C.k); box(158, 214, 22, 26, C.k); testo(R.passoTut + 1, 169, 220, C.w, { k: 2, al: 'c', gr: 1 }); testo(T[0], 186, 218, C.k, { gr: 1 }); testo(T[1], 186, 229); if (InputManager.mappa.skipTutorial.some(Boolean)) testo(t('tutorial.salta', { tasto: InputManager.nome(InputManager.scelti('skipTutorial')[0]) }), 390, 218, C.g, { al: 'r' }); mondo();
}
function disegna() {
  const R = G.room; tutto(); identita(); if (!R || !G.run) { box(0, 0, PW, PH, C.w); return; }
  const p = G.p, sc = profilo.opz.scosse ? G.shake * .4 : 0; camX = Math.round((Math.random() - .5) * sc); camY = Math.round((Math.random() - .5) * sc); preparaFondo(R);
  if (!camX && !camY) foglio.set(fondoBuf); else { foglio.fill(C.k); for (let y = 0; y < PH; y++) { const v = y - camY; if (v < 0 || v >= PH) continue; const a = Math.max(0, -camX), b = Math.min(PW, PW - camX); foglio.set(fondoBuf.subarray(v * PW + a, v * PW + b), y * PW + a + camX); } }
  mondo();
  if (R.nastro) { ritaglia(...AR); const s = Math.sign(R.nastro), o = (G.t * R.nastro) % 80; for (let y = AY0 + 60; y < AY1; y += 90) for (let x = -80; x < 1160; x += 80) linea([[AX0 + x + o, y - 8], [AX0 + x + o + 8 * s, y], [AX0 + x + o, y + 8]], C.g); tutto(); }
  for (const o of R.ost) if (o.tipo === 'vuoto') vuoto(o);
  if (R.mB && R.boss) for (const [x0, x1] of [[AX0, B.x0], [B.x1, AX1]]) if (x1 - x0 > 1) R4(x0, AY0, x1 - x0, AY1 - AY0, tratto(C.g, 4, 1), C.k), R4(x0, AY0, x1 - x0, AY1 - AY0, (x, y) => foglio[y * PW + x] === C.g ? 0 : C.k, C.w);
  disegnaZone(R); for (const o of R.ost) if (o.tipo === 'blocco' || o.tipo === 'barriera') ombraBlocco(o);
  for (const e of R.nem) if (e.tipo === 'correttore' && e.st !== 'nasce') cerchio(e.x, e.y, 105, null, (x, y) => (x + y >> 1) % 3 ? C.w : 0, 2);
  if (R.boss && R.boss.tipo === 'torchio' && R.boss.z > 1) { const b = R.boss; R4(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, scacchi(C.g), C.k); }
  if (R.porte.length) disegnaPorte(R); disegnaTele(R); disegnaFx(R, true);
  if (art('lucida')) {
    if (R.prossima && !R.vinta) for (const s of R.prossima) { const q = tr([s.x, s.y]); disco(q[0], q[1] - 4, 9, 9, null, (x, y) => x + y & 1 ? C.k : 0); const S1 = { sgualcito: 'sgua', punzone: 'punz', correttore: 'corr', timbro: 'timb', compositore: 'comp' }[s.tipo]; if (S1) stampaSprite(SPR[S1], q[0], q[1] + 2, { t: TINTE.ombra, d: .52 }); else testo(s.tipo === 'rullo' ? 'O' : 'X', q[0], q[1] - 8, C.k, { al: 'c', gr: 1 }); }
    for (const e of R.nem) if (e.tipo === 'refuso' && e.st !== 'nasce') linea([[e.x, e.y], [p.x, p.y]], (x, y) => (x + y + Math.floor(G.t * 20)) % 5 === 0 ? C.r : 0);
  }
  for (const s of R.spawn) { const f = s.t / s.d, r = 14 + f * 22; for (const [c, l] of [[C.k, 3], [C.r, 1]]) { cerchio(s.x, s.y, r + l, null, c, l); linea([[s.x - r - 8, s.y], [s.x + r + 8, s.y]], c, l); linea([[s.x, s.y - r - 8], [s.x, s.y + r + 8]], c, l); } }
  for (const e of R.nem) if (e.tipo === 'correttore' && e.cura && e.st !== 'nasce') { const c = e.cura, o = Math.floor(G.t * 24); linea([[e.x, e.y - 16], [c.x, c.y - 16]], C.k, 3); linea([[e.x, e.y - 16], [c.x, c.y - 16]], (x, y) => (x + y + o) % 5 < 3 ? C.w : 0); }
  for (const q of R.grani) { ellisse(q.x, q.y + 3, 7, 4, scacchi(C.g)); sprW(Math.floor(G.t * 6 + q.x) % 4 ? SPR.grano : SPR.grano2, q.x, q.y - Math.abs(Math.sin(q.t * 5)) * 8 / (1 + q.t * 2)); }
  if (R.premio) { const q = R.premio, z = Math.floor(G.t * 3) % 2 * 3, c = tr([q.x, q.y - 34 - z]); ombra(q.x, q.y, 20); box(Math.round(c[0]) - 11, Math.round(c[1]) - 11, 22, 22, C.w, C.k); icona(q.k, Math.round(c[0]) - 7, Math.round(c[1]) - 7, { k: 2 }); if (q.t > .6) tw(q.n > 1 ? LOC.t('hud.doppio') : LOC.t('hud.avvicinati'), q.x, q.y + 28, C.k, { bo: C.w }); }
  for (const z of R.zone) if (z.k === 'bordo') cornicePiombo(z, true);
  const vivo = G.stato !== 'morte', L = [...R.ost.filter(o => o.tipo === 'blocco' || o.tipo === 'barriera').map(o => [o.y + o.h, () => blocco(o, R)]), ...R.nem.map(e => [e.boss ? e.y + e.h / 2 : e.y, () => disegnaNemico(e, R)]), ...R.zone.filter(z => z.k === 'bordo').map(z => [z.y + z.r, () => cornicePiombo(z)])]; if (vivo) L.push([p.y, () => legatore(p)]);
  if (R.npc) L.push([R.npc.y, () => { const n = R.npc; ombra(n.x, n.y, 26); if (n.bottega) { const q = tr([n.x, n.y]); box(Math.round(q[0]) - 24, Math.round(q[1]) - 6, 48, 9, C.g, C.k); box(Math.round(q[0]) - 24, Math.round(q[1]) - 1, 48, 4, C.k); sprW(SPR.comp, n.x, n.y - 14, { t: TINTE.spento }); sprW(SPR.asta, n.x + 34, n.y - 14, {}); } else { sprW(SPR.mercante, n.x, n.y); if (!n.fatto) tw(n.visto ? 'E per trattare ancora' : 'La Corte ti aspetta', n.x, n.y + 28, C.k, { bo: C.w }); } }]);
  for (const z of R.zone) if (z.k === 'foglio') L.push([z.y + 12, () => { const c = Math.cos(z.a) * z.r, s = Math.sin(z.a) * z.r, h = 30 * Math.min(1, z.t * 4); poli([[z.x - c, z.y - s + 12], [z.x + c, z.y + s + 12], [z.x + c, z.y + s + 12 - h], [z.x - c, z.y - s + 12 - h]], C.w, C.k); linea([[z.x - c, z.y - s + 12 - h / 2], [z.x + c, z.y + s + 12 - h / 2]], scacchi(C.g)); }]);
  if (R.slot) for (const q of R.slot) L.push([q.y + 10, () => banco(q, R)]);
  L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  if (vivo && ha('quaderno')) for (let i = 0; i < 2 * ha('quaderno'); i++) { const a = G.t * 2.6 + i / (2 * ha('quaderno')) * TAU; sprW(ICO.carta, p.x + Math.cos(a) * 62, p.y - 4 + Math.sin(a) * 62); }
  const vis = R.bozza === 'oscura' && !R.vinta ? 205 : S.vista; if (vis && vivo && !R.npc) { const q = tr([p.x, p.y - 12]), v = vis * ZOOM, fuori = (x, y) => (x - q[0]) ** 2 + (y - q[1]) ** 2 > v * v; box(...AR, (x, y) => { const d = Math.sqrt((x - q[0]) ** 2 + (y - q[1]) ** 2); return d > v || d > v - 14 && soglia(x, y) < (d - v + 14) / 14 ? C.k : 0; }); disegnaTele(R, fuori); for (const e of R.nem) if (!e.boss) { const c = tr([e.x, e.y - 20]); box(Math.round(c[0]) - 4, Math.round(c[1]), 3, 2, C.w); box(Math.round(c[0]) + 1, Math.round(c[1]), 3, 2, C.w); } for (const s of R.spawn) cerchio(s.x, s.y, 16 + s.t / s.d * 20, null, C.r); }
  if (R.fili) { const l = R.fili.p.map(q => [q.x, q.y]); linea(l, C.k, 4); linea(l, C.w, R.fili.t > .09 ? 2 : 1); }
  if (vivo) disegnaFilo(p); disegnaProj(R); disegnaFx(R, false);
  for (const n of R.num) { const u = 1 - n.t / n.d, y = n.y - 26 * (1 - (1 - u) ** 3), crit = n.col === 'crit'; tw(n.s, n.x, y, crit ? C.r : C[n.col], { k: n.big && /^[-+×\d]+$/.test(n.s) ? 2 : 1, gr: 1, bo: !crit && n.col !== 'k' ? C.k : C.w }); }
  if (vivo && In.modo === 'mouse' && G.stato === 'gioco') { const q = tr([In.ax, In.ay]), x = Math.round(q[0]) - camX, y = Math.round(q[1]) - camY; for (const [a, b, w, h] of [[-5, 0, 3, 1], [3, 0, 3, 1], [0, -5, 1, 3], [0, 3, 1, 3]]) { box(x + a - 1, y + b - 1, w + 2, h + 2, C.w); } for (const [a, b, w, h] of [[-5, 0, 3, 1], [3, 0, 3, 1], [0, -5, 1, 3], [0, 3, 1, 3]]) box(x + a, y + b, w, h, C.k); }
  if (R.slot) disegnaBottega(R); if (R.tut) pannelloTut(R); pagina(R); identita();
  if (R.boss && R.boss.st === 'intro') { const b = BOSS[R.boss.tipo]; box(141, 158, 270, 44, C.k, C.w); testo(b.n, 150, 165, C.w, { k: 2, gr: 1 }); testo(b.q, 150, 187, C.w); }
  for (const t of timbri) if (t.t > 0 && !(t.rit > 0)) { const u = t.d - t.t, col = C[t.col], k = u < .05 ? 3 : 2, w = Math.max(largo(t.a, k, 1), largo(t.b || '', 1)) + 20, h = (t.b ? 32 : 22) + (k - 2) * 7, cx = 276, cy = t.col === 'r' ? 40 : 108; if (t.t < .25) { const q = t.t / .25; ritaglia(0, cy - 18, PW, Math.round(36 * q)); } const x = cx - (w >> 1), y = cy - (h >> 1); box(x, y, w, h, C.w, col); box(x + 2, y + 2, w - 4, h - 4, null, col); testo(t.a, cx, y + 5, col, { k, al: 'c', gr: 1 }); if (t.b) testo(t.b, cx, y + h - 12, col, { al: 'c' }); tutto(); }
}
/* voltata di pagina: lastra inclinata con bordo tratteggiato */
function voltata(t) {
  const f = clamp(t.t / t.d, 0, 1), e = f < .5 ? 1 - (1 - f * 2) ** 3 : ((f - .5) * 2) ** 3, W2 = PW + 60; let x0, x1; if (f < .5) { x1 = PW + 30; x0 = x1 - W2 * e; } else { x0 = -30; x1 = PW + 30 - W2 * e; } tutto(); identita();
  const vero = foglio; foglio = new Uint8Array(PW * PH).fill(C.w); const R = G.room; if (t.ok && R) { testo(R.tut ? '000' : String(G.run.piano).padStart(3, '0'), 24, 40, C.k, { k: 16, gr: 1 }); box(26, 186, 428, 2, C.k); const bz = R.npc ? R.npc.bottega ? { n: LOC.t('bottega.n'), d: LOC.t('bottega.muto') } : { n: LOC.t('hud.corte'), d: LOC.t('hud.corteD') } : R.boss ? BOSS[R.boss.tipo] : R.tut ? { n: LOC.t('hud.prova'), d: '' } : BOZZE[R.bozza]; testo(bz.n, 26, 196, C.k, { k: 3, gr: 1 }); testo(bz.d || bz.s || '', 26, 226, C.k, { k: 2 }); } const pag = foglio; foglio = vero;
  for (let y = 0; y < PH; y++) { const s = y * .085, a = Math.round(x0 - s), b = Math.round(x1 - s); for (let x = Math.max(0, a); x < Math.min(PW, b); x++) { const o = f < .5 ? x - a : b - 1 - x; foglio[y * PW + x] = o === 0 ? C.k : o < 24 && soglia(x, y) < (24 - o) / 30 ? C.g : pag[y * PW + x]; } }
}
