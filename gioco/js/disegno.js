'use strict';
/* Stampa della scena. Cinque inchiostri pieni, nessuna trasparenza: i mezzi toni sono righe e punti. */
let cv, g, K = 1, fondo = null, fondoChiave = '';
function impostaCanvas(c) { cv = c; g = c.getContext('2d'); }
function ridimensiona(scala) { K = Math.min(3, scala * (window.devicePixelRatio || 1)); cv.width = Math.round(W * K); cv.height = Math.round(H * K); fondoChiave = ''; }

/* ---------- mattoncini ---------- */
const R4 = (x, y, w, h, f, s, l = 2, c = g) => { if (f) { c.fillStyle = f; c.fillRect(x, y, w, h); } if (s) { c.strokeStyle = s; c.lineWidth = l; c.strokeRect(x, y, w, h); } };
const cerchio = (x, y, r, f, s, l = 2, c = g) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = l; c.stroke(); } };
const linea = (p, s, l = 2, c = g) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.strokeStyle = s; c.lineWidth = l; c.stroke(); };
const poli = (p, f, s, l = 2, c = g) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = l; c.lineJoin = 'round'; c.stroke(); } };
function testo(s, x, y, px, col = C.k, al = 'left', peso = 700, c = g, bordo, sp) { c.font = `${peso} ${px}px ${FONT}`; c.textAlign = al; c.textBaseline = 'alphabetic'; if ('letterSpacing' in c) c.letterSpacing = (sp || 0) + 'px'; if (bordo) { c.strokeStyle = bordo; c.lineWidth = px * 0.24; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); if ('letterSpacing' in c) c.letterSpacing = '0px'; }
function tratteggio(x, y, w, h, passo, col, l, c = g, dir = 1) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.beginPath(); for (let i = -h; i < w + h; i += passo) { c.moveTo(x + i, dir > 0 ? y + h : y); c.lineTo(x + i + h, dir > 0 ? y : y + h); } c.strokeStyle = col; c.lineWidth = l; c.stroke(); c.restore(); }
function conT(x, y, a, sx, sy, fn) { g.save(); g.translate(x, y); if (a) g.rotate(a); if (sx !== 1 || sy !== 1) g.scale(sx, sy); fn(); g.restore(); }
/* macchia fluida: contorno curvo e continuo, mai spigoli */
function goccia(x, y, r, seme, col = C.k, c = g) { const n = 9, P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + seme, q = r * (0.86 + 0.24 * Math.sin(seme * 3 + i * 2.4)); P.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8]); } c.beginPath(); for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!i) { const u = P[n - 1]; c.moveTo((u[0] + p[0]) / 2, (u[1] + p[1]) / 2); } c.quadraticCurveTo(p[0], p[1], m[0], m[1]); } c.closePath(); c.fillStyle = col; c.fill(); }

/* icone degli assi: macchia fluida, foglio rigato, blocco pieno */
function iconaAsse(a, x, y, s, c = g, col = C.k, neg = C.w) {
  if (a === 'ink') { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - s); c.bezierCurveTo(x + s * .3, y - s * .4, x + s * .95, y - s * .1, x + s * .7, y + s * .5); c.bezierCurveTo(x + s * .4, y + s * 1.1, x - s * .5, y + s, x - s * .7, y + s * .45); c.bezierCurveTo(x - s * .95, y - s * .1, x - s * .25, y - s * .4, x, y - s); c.fill(); }
  else if (a === 'carta') { R4(x - s * .7, y - s * .9, s * 1.4, s * 1.8, neg, col, s * .16, c); for (let i = 0; i < 4; i++) R4(x - s * .42, y - s * .5 + i * s * .33, s * (i === 3 ? .5 : .84), s * .12, col, null, 0, c); }
  else if (a === 'piombo') { R4(x - s * .85, y - s * .85, s * 1.7, s * 1.7, col, null, 0, c); R4(x - s * .85, y - s * .3, s * 1.7, s * .1, neg, null, 0, c); }
  else if (a === 'colla') { R4(x - s * .2, y - s * .85, s * .4, s * 1.7, col, null, 0, c); R4(x - s * .85, y - s * .2, s * 1.7, s * .4, col, null, 0, c); }
  else if (a === 'memoria') { cerchio(x, y, s * .85, neg, col, s * .18, c); cerchio(x, y, s * .3, col, null, 0, c); }
  else if (a === 'corte') { poli([[x - s * .9, y - s * .8], [x - s * .15, y - s * .8], [x - s * .15, y + s * .8], [x - s * .9, y + s * .8]], col, null, 0, c); poli([[x + s * .15, y - s * .8], [x + s * .9, y - s * .8], [x + s * .9, y + s * .8], [x + s * .15, y + s * .8]], neg, col, s * .14, c); }
  else if (a === 'boss') { R4(x - s * .9, y - s * .9, s * 1.8, s * .5, col, null, 0, c); R4(x - s * .15, y - s * .4, s * .3, s * .6, col, null, 0, c); R4(x - s * .7, y + s * .2, s * 1.4, s * .6, col, null, 0, c); }
}

/* ---------- pavimento e muri (una volta per stanza) ---------- */
function preparaFondo(R) {
  const ch = R.k + ':' + G.run.seed + ':' + K + ':' + R.tipo + (R.tut ? 't' : ''); if (ch === fondoChiave) return; fondoChiave = ch;
  fondo = fondo || document.createElement('canvas'); fondo.width = cv.width; fondo.height = cv.height; const c = fondo.getContext('2d'); c.setTransform(K, 0, 0, K, 0, 0); const r = rngPer(G.run.seed, 'fondo', R.k);
  R4(0, 0, W, H, C.w, null, 0, c); R4(AX0, AY0, AX1 - AX0, AY1 - AY0, C.i, null, 0, c);
  c.save(); c.beginPath(); c.rect(AX0, AY0, AX1 - AX0, AY1 - AY0); c.clip();
  // lastre
  if (R.tipo === 'archivio') { for (let x = AX0; x <= AX1; x += 80) linea([[x, AY0], [x, AY1]], C.g, 0.6, c); for (let y = AY0 + 40; y <= AY1; y += 80) linea([[AX0, y], [AX1, y]], C.g, 0.6, c); }
  else if (R.tipo === 'serra') { for (let y = AY0 + 60; y < AY1; y += 130) { linea([[AX0, y], [AX1, y]], C.g, 1, c); linea([[AX0, y + 9], [AX1, y + 9]], C.g, 1, c); for (let x = AX0 + 40 + r.int(0, 60); x < AX1; x += 160) { cerchio(x, y + 4.5, 9, C.i, C.g, 1, c); linea([[x - 5, y + 4.5], [x + 5, y + 4.5]], C.g, 1, c); } } }
  else { for (let x = AX0; x <= AX1; x += 160) for (let y = AY0; y <= AY1; y += 130) { R4(x, y, 160, 130, null, C.g, 0.8, c); for (const [a, b] of [[9, 9], [151, 9], [9, 121], [151, 121]]) cerchio(x + a, y + b, 1.8, C.g, null, 0, c); } }
  // folio gigante a retino
  const t = document.createElement('canvas'); t.width = 130; t.height = 64; const q = t.getContext('2d'); q.fillStyle = '#000'; q.font = `900 72px ${FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(R.tut ? '000' : String(G.run.piano).padStart(3, '0'), 65, 35);
  const d = q.getImageData(0, 0, 130, 64).data; c.fillStyle = C.g; for (let y = 0; y < 64; y++) for (let x = 0; x < 130; x++) if (d[(y * 130 + x) * 4 + 3] > 120 && (x + y) % 2 === 0) { c.beginPath(); c.arc(AX0 + 4 + x * 8, AY0 + 4 + y * 8.1, 1.35, 0, TAU); c.fill(); }
  // crepe nel vetro
  for (let i = 0; i < 3; i++) { let x = AX0 + r() * 1040, y = AY0 + r() * 520, a = r() * TAU; const p = [[x, y]]; for (let j = 0; j < 5; j++) { a += (r() - .5) * 1.3; x += Math.cos(a) * 26; y += Math.sin(a) * 26; p.push([x, y]); } linea(p, C.w, 1.4, c); }
  R4(AX0, AY0, AX1 - AX0, 16, C.g, null, 0, c); c.restore();
  // muro nord: arcate incise
  R4(AX0 - 12, 66, AX1 - AX0 + 24, 66, C.g, null, 0, c); c.save(); c.beginPath(); c.rect(AX0 - 12, 66, AX1 - AX0 + 24, 66); c.clip();
  for (let y = 70; y < 132; y += 4) linea([[AX0 - 12, y], [AX1 + 12, y]], C.k, y > 112 ? 1.3 : 0.5, c);
  for (let x = AX0 + 4; x < AX1; x += 74) { const h = 40 + r.int(0, 10); c.beginPath(); c.moveTo(x + 8, 132); c.lineTo(x + 8, 132 - h + 22); c.arc(x + 33, 132 - h + 22, 25, Math.PI, 0); c.lineTo(x + 58, 132); c.closePath(); c.fillStyle = C.k; c.fill(); for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x + 8 + k * 6, 132); c.lineTo(x + 8 + k * 6, 132 - h + 24 + k * 2); c.arc(x + 33 + k * 1.5, 132 - h + 24 + k * 2, 25 - k * 5, Math.PI, 0); c.strokeStyle = C.g; c.lineWidth = 0.9; c.stroke(); } if (r() < .45) for (let k = 0; k < 6; k++) R4(x + 12 + k * 7, 128 - k * 6, 9, 2, C.g, null, 0, c); }
  c.restore();
  for (const x of [AX0 - 12, AX1]) { R4(x, 66, 12, AY1 - 66 + 12, C.g, null, 0, c); for (let y = 70; y < AY1 + 10; y += 5) linea([[x, y], [x + 12, y + 5]], C.k, 0.8, c); }
  R4(AX0 - 12, AY1, AX1 - AX0 + 24, 12, C.g, null, 0, c); for (let x = AX0 - 10; x < AX1 + 12; x += 5) linea([[x, AY1], [x + 5, AY1 + 12]], C.k, 0.8, c);
  R4(AX0 - 12, 66, AX1 - AX0 + 24, AY1 - 66 + 12, null, C.k, 3, c); R4(AX0, AY0, AX1 - AX0, AY1 - AY0, null, C.k, 2, c);
}
function vuoto(o) {
  R4(o.x, o.y, o.w, o.h, C.k); g.save(); g.beginPath(); g.rect(o.x, o.y, o.w, o.h); g.clip();
  for (let x = o.x + 3; x < o.x + o.w; x += 5) linea([[x, o.y], [x, o.y + 14 + (x * 7 % 9)]], C.g, 1.2);
  for (let i = 0; i < 4; i++) { const y = o.y + o.h - 8 - i * 13; g.beginPath(); for (let x = 0; x <= o.w; x += 8) { const v = y + Math.sin(x * 0.045 + G.t * (0.5 + i * .12) + i * 2) * 4; x ? g.lineTo(o.x + x, v) : g.moveTo(o.x + x, v); } g.strokeStyle = C.i; g.lineWidth = 3.4 - i * .85; g.stroke(); }
  g.restore(); R4(o.x, o.y, o.w, o.h, null, C.w, 3); R4(o.x - 2, o.y - 2, o.w + 4, o.h + 4, null, C.k, 1.5);
}
const ombraBlocco = o => poli([[o.x + o.w, o.y - 8], [o.x + o.w + 15, o.y + 8], [o.x + o.w + 15, o.y + o.h + 10], [o.x + 14, o.y + o.h + 10], [o.x, o.y + o.h]], C.g);
function blocco(o, R) {
  const h = 24, y = o.y - h; let s = o.seme || 1; const rr = () => (s = (s * 16807 + 7) % 2147483647) / 2147483647;
  if (o.tipo === 'barriera') { const z = 18; R4(o.x + 1, o.y - z + 1, 38, 38, o.flash > 0 ? C.w : C.g, C.k, 2); R4(o.x + 1, o.y + 39 - z, 38, z, C.k); testo('ABCDEFGHKMNPRS'[(o.seme || 0) % 14], o.x + 20, o.y - z + 31, 28, o.ttl < 1.5 && Math.floor(G.t * 8) % 2 ? C.w : C.k, 'center', 900); return; }
  R4(o.x, y + o.h, o.w, h, C.k); for (let x = o.x + 4; x < o.x + o.w - 2; x += 5) linea([[x, y + o.h + 3], [x, y + o.h + h - 2 - rr() * 7]], C.g, 1);
  R4(o.x, y, o.w, o.h, C.g);
  if (R.tipo === 'archivio') { const vert = o.h > o.w; const n = (vert ? o.h : o.w) - 10; let p = 0; while (p < n - 5) { const w = 5 + rr() * 8, c = rr() < .28 ? C.w : rr() < .4 ? C.i : C.k; if (vert) R4(o.x + 6, y + 5 + p, o.w - 12, Math.min(w, n - p), c, C.k, 1); else R4(o.x + 5 + p, y + 6, Math.min(w, n - p), o.h - 12, c, C.k, 1); p += w + 1.5; } }
  else if (R.tipo === 'serra') { R4(o.x + 6, y + 6, o.w - 12, o.h - 12, C.k); for (let i = 0; i < o.w * o.h / 260; i++) { const x = o.x + 12 + rr() * (o.w - 24), v = y + 12 + rr() * (o.h - 24), a = rr() * TAU, l = 7 + rr() * 8; g.beginPath(); g.moveTo(x, v); g.quadraticCurveTo(x + Math.cos(a + .7) * l, v + Math.sin(a + .7) * l, x + Math.cos(a) * l * 1.5, v + Math.sin(a) * l * 1.5); g.quadraticCurveTo(x + Math.cos(a - .7) * l, v + Math.sin(a - .7) * l, x, v); g.fillStyle = rr() < .5 ? C.i : C.g; g.fill(); } }
  else { const n = Math.max(1, Math.round(Math.max(o.w, o.h) / 44)), vert = o.h > o.w; for (let i = 0; i < n; i++) { const x = vert ? o.x + o.w / 2 : o.x + (i + .5) * o.w / n, v = vert ? y + (i + .5) * o.h / n : y + o.h / 2, q = Math.min(o.w, o.h, 44) * .38; conT(x, v, G.t * (i % 2 ? .5 : -.5), 1, 1, () => { for (let k = 0; k < 8; k++) { g.rotate(TAU / 8); R4(-3, -q - 2, 6, 6, C.k); } cerchio(0, 0, q, C.k); cerchio(0, 0, q * .45, C.i); }); } }
  R4(o.x, y, o.w, o.h + h, null, C.k, 2.5); linea([[o.x, y + o.h], [o.x + o.w, y + o.h]], C.k, 2); linea([[o.x + 2, y + 2], [o.x + o.w - 2, y + 2]], C.w, 1.5);
}

/* ---------- segnali ---------- */
function formaTele(t) { g.beginPath(); if (t.k === 'cerchio') { g.arc(t.x, t.y, t.r, 0, TAU); return; } const c = Math.cos(t.a || 0), s = Math.sin(t.a || 0), a = t.c ? -t.w / 2 : 0, b = a + t.w, h = t.h / 2; [[a, -h], [b, -h], [b, h], [a, h]].forEach(([u, v], i) => { const x = t.x + u * c - v * s, y = t.y + u * s + v * c; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); }
function disegnaTele(R) {
  if (!R.tele.length) return; g.save(); g.beginPath(); g.rect(AX0, AY0, AX1 - AX0, AY1 - AY0); g.clip();
  for (const e of R.nem) if (e.tipo === 'correttore' && e.st !== 'nasce') { g.beginPath(); g.rect(AX0, AY0, AX1 - AX0, AY1 - AY0); g.arc(e.x, e.y, 105, 0, TAU, true); g.clip('evenodd'); }
  for (const t of R.tele) {
    const f = 1 - Math.max(0, t.t) / t.d;
    if (t.k === 'tuttotranne') { g.save(); g.beginPath(); g.rect(AX0, AY0, AX1 - AX0, AY1 - AY0); for (const s of t.salvi) { g.moveTo(s.x + s.r, s.y); g.arc(s.x, s.y, s.r, 0, TAU, true); } g.clip('evenodd'); tratteggio(AX0, AY0, AX1 - AX0, AY1 - AY0, 18 - f * 8, C.r, 2 + f * 5); g.restore(); for (const s of t.salvi) { cerchio(s.x, s.y, s.r, null, C.k, 5); cerchio(s.x, s.y, s.r - 5, null, C.w, 3); testo('FERMACARTE', s.x, s.y + s.r + 18, 13, C.k, 'center', 900, g, C.w); } continue; }
    g.save(); formaTele(t);
    if (t.fino) { g.fillStyle = C.r; if (t.h < 10) g.fill(); else { g.strokeStyle = C.r; g.lineWidth = 2; g.stroke(); g.clip(); tratteggio(t.x - 540, t.y - 540, 1080, 1080, 14, C.r, 1.6); } g.restore(); continue; }
    g.save(); g.clip(); const m = t.k === 'cerchio' ? t.r : Math.hypot(t.w, t.h); tratteggio(t.x - m, t.y - m, m * 2, m * 2, 9, C.r, 1.6 + f * 3.4);
    if (!t.muto) { g.fillStyle = C.r; if (t.k === 'cerchio') cerchio(t.x, t.y, t.r * f, C.r); else { const q = { ...t }; if (t.c) { q.w *= f; q.h *= f; } else q.w *= f; formaTele(q); g.fillStyle = C.r; g.fill(); } } g.restore();
    formaTele(t); g.strokeStyle = C.k; g.lineWidth = 4; g.stroke(); g.strokeStyle = C.r; g.lineWidth = 2.4; g.stroke(); g.restore();
  }
  g.restore();
}

/* ---------- personaggi ---------- */
const ombra = (x, y, r) => { g.beginPath(); g.ellipse(x + 3, y + 2, r * 1.15, r * .5, 0, 0, TAU); g.fillStyle = C.g; g.fill(); };
function legatore(p) {
  const { x, y } = p, a = p.ang, dx = Math.cos(a), su = Math.sin(a) < -0.45, corre = Math.hypot(p.vx, p.vy) > 30, sw = p.sw ? p.sw.t / p.sw.d : 1, b = corre ? Math.abs(Math.sin(p.passo)) * 3 : Math.sin(G.t * 2.4) * .8, inc = clamp(p.vx / 260, -1, 1) * 0.14;
  if (p.inv > 0 && p.dash <= 0 && p.inv < 0.75 && Math.floor(G.t * 16) % 2 && !G.trans) return;
  ombra(x, y, 14); g.beginPath(); g.ellipse(x, y + 1, 21, 10, 0, 0, TAU); g.strokeStyle = C.k; g.lineWidth = 5; g.stroke(); g.strokeStyle = C.w; g.lineWidth = 2.6; g.stroke();
  conT(x, y, p.dash > 0 ? clamp(p.dvx / 900, -1, 1) * .5 : inc, p.dash > 0 ? 1.12 : 1, p.dash > 0 ? .86 : 1, () => {
    const pasG = corre ? Math.sin(p.passo) * 5 : 0; R4(-8 + pasG * .5, -10, 6, 11 - Math.max(0, pasG * .5), C.k); R4(2 - pasG * .5, -10, 6, 11 - Math.max(0, -pasG * .5), C.k);
    g.translate(0, -b); const col = p.flash > 0 ? C.r : C.k;
    // cappotto a dorso di libro
    poli([[-11, -34], [11, -34], [15 - inc * 20, -6], [-15 - inc * 20, -6]], col, C.w, 1.6); poli([[-11, -34], [11, -34], [15 - inc * 20, -6], [-15 - inc * 20, -6]], col, null);
    if (su) { for (let i = 0; i < 4; i++) linea([[-9 - i, -29 + i * 6], [9 + i, -29 + i * 6]], C.w, 1.8); }
    else { const o = dx * 3; R4(-6 + o, -31, 12, 15, C.w, C.g, 1.5); for (let i = 0; i < 3; i++) R4(-3.5 + o, -28 + i * 4, i === 2 ? 4 : 7, 1.4, C.k); linea([[-13, -10], [13, -10]], C.g, 1.6); }
    cerchio(0, -41, 8.5, C.w, C.k, 2.4); if (!su) R4(-7 + dx * 3, -44, 14 - Math.abs(dx) * 2, 5, C.k); else R4(-2, -49, 4, 15, C.k); R4(-9, -51, 18, 4, C.k);
  });
  // stecca d'osso
  if (!p.sw) conT(x + dx * 11, y - 20 + Math.sin(a) * 5, a + 1.9 * (dx < 0 ? -1 : 1), 1, 1, () => poli([[-3, -3.5], [30, -3.5], [38, 0], [30, 3.5], [-3, 3.5]], C.w, C.k, 2.2));
  else { const s = p.sw, dir = s.c % 2 ? -1 : 1, q = s.c === 2 ? clamp(sw * 1.7, 0, 1) : clamp(sw * 1.9, 0, 1), aa = s.a + dir * (-s.arco / 2 + s.arco * q); arco(s, x, y - 12, dir, q, sw); conT(x + Math.cos(aa) * 12, y - 16 + Math.sin(aa) * 12, aa, 1, 1, () => poli([[-6, -4], [s.r - 28, -5], [s.r - 14, 0], [s.r - 28, 5], [-6, 4]], C.w, C.k, 2.4)); }
  if (p.scudo) { conT(x, y - 22, G.t * .8, 1, 1, () => { for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); R4(-9, -34, 18, 5, C.w, C.k, 1.6); } }); }
}
function arco(s, x, y, dir, q, sw) {
  if (sw > .8) return; const r1 = s.r, r0 = s.r * (s.c === 2 ? .45 : .62) + sw * 22, a0 = s.a - dir * s.arco / 2, a1 = s.a + dir * (-s.arco / 2 + s.arco * q), n = 12, P = [];
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); P.push([x + Math.cos(a) * r1, y + Math.sin(a) * r1]); } for (let i = n; i >= 0; i--) { const f = i / n, a = lerp(a0, a1, f), r = lerp(r1 - 3, r0, f); P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  poli(P, C.w, C.k, s.c === 2 ? 4 : 2.4);
}
const bianco = e => e.flash > 0;
const DIS = {
  manichino(e) { R4(-3, -14, 6, 14, C.k); R4(-15, -42, 30, 30, bianco(e) ? C.w : C.i, C.k, 2.5); linea([[-15, -42], [15, -12]], C.k, 1.5); linea([[15, -42], [-15, -12]], C.k, 1.5); cerchio(0, -27, 7, C.w, C.k, 2); },
  sgualcito(e) { const w = Math.sin(e.passo) * 2, P = [[-14, -9], [-17, -22], [-8, -34 + w], [3, -30], [11, -37 - w], [17, -22], [13, -8], [2, -4]]; linea([[-6, -6], [-8 + w * 2, 1]], C.k, 3); linea([[6, -6], [8 - w * 2, 1]], C.k, 3); poli(P, bianco(e) ? C.w : C.k, C.k, 2); if (!bianco(e)) { linea([P[1], [-3, -20], P[4]], C.g, 1.4); linea([[-3, -20], P[6]], C.g, 1.4); linea([[-3, -20], P[2]], C.g, 1.4); } const c = Math.cos(e.ang) * 5; R4(-6 + c, -23, 12, 5, e.st === 'carica' ? C.r : C.w); },
  punzone(e) { const w = Math.sin(e.passo) * 2; R4(-8 + w, -5, 5, 6, C.k); R4(3 - w, -5, 5, 6, C.k); R4(-11, -42, 22, 38, bianco(e) ? C.w : C.k, C.k, 2); poli([[-11, -42], [-6, -48], [16, -48], [11, -42]], C.g, C.k, 1.6); poli([[11, -42], [16, -48], [16, -10], [11, -4]], C.g, C.k, 1.6); g.save(); g.scale(-1, 1); testo('RKEGS'[e.id % 5], 0, -17, 21, e.st === 'mira' ? C.r : bianco(e) ? C.k : C.w, 'center', 900); g.restore(); },
  rullo(e) { const a = e.st === 'corsa' || e.st === 'carica' ? e.pa : e.ang; conT(0, -14, a, 1, 1, () => { R4(-6, -29, 12, 58, C.g, C.k, 2); R4(-14, -24, 28, 48, bianco(e) ? C.w : C.k, C.k, 2); for (let i = 0; i < 3; i++) { const q = ((e.passo * 3 + i * 9) % 27) - 13; linea([[q, -22], [q, 22]], e.st === 'carica' || e.st === 'corsa' ? C.r : C.g, 2.4); } }); },
  correttore(e) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, l = 20 + Math.sin(e.passo * 2 + i * 2) * 3; linea([[Math.cos(a) * 7, -14 + Math.sin(a) * 5], [Math.cos(a) * 16, -24 + Math.sin(a) * 7], [Math.cos(a) * l, Math.sin(a) * 9]], C.k, 2.4); } cerchio(0, -16, 11, bianco(e) ? C.k : C.w, C.k, 2.8); g.beginPath(); g.moveTo(-5, -12); g.bezierCurveTo(-6, -24, 7, -24, 4, -15); g.bezierCurveTo(2, -8, -4, -16, 6, -20); g.strokeStyle = C.k; g.lineWidth = 1.8; g.stroke(); },
  timbro(e) { g.translate(0, -e.z); R4(-22, -14, 44, 14, bianco(e) ? C.w : C.k, C.k, 2); R4(-22, -3, 44, 4, e.st === 'salto' ? C.r : C.g); R4(-6, -34, 12, 21, C.g, C.k, 2); cerchio(0, -41, 11, bianco(e) ? C.w : C.k, C.k, 2); R4(-6, -44, 12, 4, C.w); },
  cesoia(e) { const ap = e.st === 'carica' ? .55 : e.st === 'balzo' ? .08 : .3 + Math.sin(G.t * 9) * .12; conT(0, -14, e.ang, 1, 1, () => { for (const s of [-1, 1]) { g.save(); g.rotate(s * ap); poli([[-4, -3 * s], [30, 0], [-4, 4 * s]], bianco(e) || s > 0 ? C.w : C.g, C.k, 2); g.restore(); cerchio(-12, 7 * s, 6, null, C.k, 3.4); } cerchio(0, 0, 3.4, e.st === 'cammina' ? C.k : C.r); }); },
  compositore(e) { const s = Math.sin(e.passo) * 1.5, w = bianco(e); poli([[-13, -48], [13, -48], [21 + s, 0], [-21 + s, 0]], w ? C.w : C.k, C.k, 2); if (!w) for (let i = -2; i <= 2; i++) linea([[i * 5, -40], [i * 8 + s, -2]], C.g, 1.3); R4(-12, -72, 24, 27, C.g, C.k, 2.6); for (let i = 1; i < 4; i++) linea([[-10, -72 + i * 6.6], [10, -72 + i * 6.6]], C.k, 1.8); R4(-15, -76, 30, 6, C.k); const u = e.st === 'compone' ? -20 : 0; R4(14, -36 + u, 26, 8, C.w, C.k, 2); for (let i = 0; i < 4; i++) R4(17 + i * 6, -40 + u, 4, 6, e.st === 'compone' ? C.r : C.k); },
  refuso(e) { const j = () => (Math.random() - .5) * 1.6, w = Math.sin(e.passo) * 5, L = [['O', 0, -30, 20], [['R', 'S', 'E'][e.id % 3], 0, -11, 25], ['/', -7 - w * .4, 2, 17], ['\\', 7 + w * .4, 2, 17], ['f', -14, -13, 17], ['l', 14, -13, 17]]; for (const [c, x, y, s] of L) testo(c, x + j(), y + j(), s, bianco(e) ? C.w : C.r, 'center', 900, g, C.k); }
};
function disegnaNemico(e, R) {
  if (e.boss) return disegnaBoss(e, R); if (!e.z) ombra(e.x, e.y, e.r); else { cerchio(e.x, e.y, e.r * .7, C.g); }
  const n = e.st === 'nasce' ? clamp(1 - e.t / .25, .1, 1) : 1; conT(e.x + (e.stun > 0 && !e.yank ? Math.sin(G.t * 50) * 1.5 : 0), e.y, 0, e.yank ? .85 : 1, n * (e.st === 'carica' ? .88 : e.yank ? 1.15 : 1), () => (DIS[e.tipo] || DIS.manichino)(e));
  const alt = e.tipo === 'compositore' ? 84 : e.tipo === 'timbro' ? 58 + e.z : 54;
  if (e.stun > 0.05 && !e.yank) for (let i = 0; i < 3; i++) { const a = G.t * 5 + i * 2.1; R4(e.x + Math.cos(a) * 15 - 3, e.y - alt + 8 + Math.sin(a) * 4 - 3, 6, 6, C.k, C.w, 1); }
  if (e.hp < e.max && e.tipo !== 'manichino') { const w = e.elite ? 50 : 30; R4(e.x - w / 2 - 1, e.y - alt - 1, w + 2, 6, C.w, C.k, 1.4); R4(e.x - w / 2, e.y - alt, w * clamp(e.hp / e.max, 0, 1), 4, C.k); }
  if (e.blo > 0) for (let i = 0; i < Math.min(e.blo, 8); i++) goccia(e.x - 14 + i * 4.2, e.y - 2 + Math.sin(i * 2 + G.t * 3) * 2, 3.4 + (i % 3), i * 7);
}
function disegnaBoss(b, R) {
  const w = b.w, h = b.h, fl = b.flash > 0;
  if (b.tipo === 'torchio') {
    const y = b.y - b.z; 
    g.save(); g.beginPath(); g.rect(AX0 - 12, 66, AX1 - AX0 + 24, 640); g.clip(); R4(b.x - 26, 60, 52, Math.max(0, y - h / 2 - 60), C.g, C.k, 3); for (let q = 64 + (b.z % 14); q < y - h / 2; q += 14) linea([[b.x - 26, q + 8], [b.x + 26, q]], C.k, 3);
    if (b.z > 60) { /* sollevato: lastra di vetro, si vede chi c'è sotto */ R4(b.x - w / 2, y - h / 2 - 22, w, h, null, C.k, 6); R4(b.x - w / 2, y - h / 2 - 22, w, h, null, C.w, 2); R4(b.x - w / 2, y + h / 2 - 22, w, 24, C.k, C.k, 3); linea([[b.x - w / 2 + 20, y + h / 2 - 34], [b.x - w / 2 + 70, y - h / 2 - 8]], C.w, 3); linea([[b.x - w / 2 + 36, y + h / 2 - 34], [b.x - w / 2 + 86, y - h / 2 - 8]], C.w, 3); g.restore(); return; }
    R4(b.x - w / 2, y - h / 2 - 22, w, h, fl ? C.w : C.g, C.k, 3); R4(b.x - w / 2, y + h / 2 - 22, w, 24, C.k, C.k, 3); for (let i = 0; i < 24; i++) linea([[b.x - w / 2 + 6 + i * 10.4, y + h / 2 - 18], [b.x - w / 2 + 6 + i * 10.4, y + h / 2 - 5]], C.g, 1.4);
    R4(b.x - w / 2 + 16, y - h / 2 - 8, w - 32, h - 28, C.k); testo('IMPRIMATUR', b.x, y + 1, 27, fl ? C.k : C.w, 'center', 900, g); cerchio(b.x, y - h / 2 + 8, 20, C.i, C.k, 4); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + b.z * .05; cerchio(b.x + Math.cos(a) * 12, y - h / 2 + 8 + Math.sin(a) * 12, 2.6, C.k); }
    if (b.st === 'giu' && b.t > .9) testo('A TIRO', b.x, y + h / 2 + 24, 15, C.k, 'center', 900, g, C.w); g.restore(); return;
  }
  if (b.tipo === 'linotype') {
    const x = b.x, y = b.y, j = b.st === 'riposa' ? 0 : Math.sin(G.t * 40) * 1.4; ombraBlocco({ x: x - w / 2, y: y - h / 2, w, h }); R4(x - w / 2, y - h / 2 - 16 + j, w, h, fl ? C.w : C.g, C.k, 3); R4(x - w / 2, y + h / 2 - 16 + j, w, 18, C.k);
    for (let i = 0; i < 12; i++) for (let k = 0; k < 2; k++) cerchio(x - 82 + i * 15 + k * 5, y + 2 + k * 14 + j, 5, 'ETAOIN'[(i + b.q) % 6] === 'E' ? C.w : C.k, C.k, 1);
    R4(x - 96, y - h / 2 - 8 + j, 192, 26, C.k); testo('ETAOIN SHRDLU', x, y - h / 2 + 12 + j, 19, b.st === 'righe' ? C.r : C.w, 'center', 900); for (const s of [-1, 1]) { R4(x + s * (w / 2 - 10) - 10, y - h / 2 - 40 + j, 20, 40, C.k); cerchio(x + s * (w / 2 - 10), y - h / 2 - 42 + j, 14, C.i, C.k, 4); } return;
  }
  const x = b.x, y = b.y; ombraBlocco({ x: x - w / 2, y: y - h / 2, w, h: h - 4 }); for (const s of [-1, 1]) R4(x + s * (w / 2 + 6) - 9, y - 26, 18, 52, C.g, C.k, 3);
  R4(x - w / 2, y - h / 2 - 10, w, h + 8, fl ? C.w : C.k, C.k, 3); g.save(); g.beginPath(); g.rect(x - w / 2, y - h / 2 - 10, w, h + 8); g.clip();
  for (let i = 0; i < 6; i++) { const f = ((i / 6 + b.passo * .05) % 1 + 1) % 1, q = y - 6 - Math.cos(f * Math.PI) * h / 2; linea([[x - w / 2, q], [x + w / 2, q]], C.g, 1 + Math.sin(f * Math.PI) * 2.4); if (i % 2) testo('ULTIMA EDIZIONE', x, q + 15, 11 + Math.sin(f * Math.PI) * 13, fl ? C.k : b.st === 'spirale' || b.mossa === 'corre' && b.st === 'rulla' ? C.r : C.w, 'center', 900); } g.restore();
  if (b.st === 'esposta' && b.t > 0) testo('A TIRO', x, y - h / 2 - 20, 15, C.k, 'center', 900, g, C.w);
}

/* ---------- effetti di stampa ---------- */
function disegnaFx(R, sotto) {
  for (const f of R.fx) {
    const q = f.t / f.d, u = 1 - q; if ((f.k === 'botta' || f.k === 'scatto') !== sotto) continue;
    switch (f.k) {
      case 'botta': if (f.s.k === 'tuttotranne') { g.save(); g.beginPath(); g.rect(AX0, AY0, AX1 - AX0, AY1 - AY0); for (const s of f.s.salvi) { g.moveTo(s.x + s.r, s.y); g.arc(s.x, s.y, s.r, 0, TAU, true); } g.fillStyle = C.w; g.fill('evenodd'); g.restore(); break; } formaTele(f.s); g.fillStyle = q > .5 ? C.r : C.w; g.fill(); g.strokeStyle = C.k; g.lineWidth = 3; g.stroke(); break;
      case 'scatto': for (let i = 0; i < 4; i++) { const l = 130 * q, o = (i - 1.5) * 9; linea([[f.x - Math.sin(f.a) * o + Math.cos(f.a) * 130 * u, f.y - 16 + Math.cos(f.a) * o + Math.sin(f.a) * 130 * u], [f.x - Math.sin(f.a) * o + Math.cos(f.a) * (130 * u + l), f.y - 16 + Math.cos(f.a) * o + Math.sin(f.a) * (130 * u + l)]], i % 2 ? C.w : C.k, 3 * q + .5); } break;
      case 'cenere': conT(f.x, f.y, f.rot + u * 3, 1, 1, () => R4(-f.s * q / 2, -f.s * q / 2, f.s * q, f.s * q * .7, C[f.col])); break;
      case 'goccia': goccia(f.x, f.y, f.s * Math.min(1, q * 1.6), f.s * 9); break;
      case 'anello': cerchio(f.x, f.y, f.r * (.4 + .6 * u), null, C.k, 5 * q); break;
      case 'onda': cerchio(f.x, f.y, f.r * u, null, C.k, 16 * q + 1); cerchio(f.x, f.y, f.r * u * .94, null, C.w, 7 * q + 1); break;
      case 'schianto': { const n = 7 + f.n * 2; for (let i = 0; i < n; i++) { const a = i / n * TAU + f.n, r0 = f.r * (.3 + u * .8), r1 = r0 + f.r * q * .9; linea([[f.x + Math.cos(a) * r0, f.y - 14 + Math.sin(a) * r0], [f.x + Math.cos(a) * r1, f.y - 14 + Math.sin(a) * r1]], i % 2 ? C.w : C.k, 7 * q); } if (q > .6) R4(f.x - f.r * .5, f.y - 14 - f.r * .5, f.r, f.r, C.w, C.k, 4); break; }
      case 'taglio': conT(f.x, f.y, f.a, 1, 1, () => poli([[-32 * (.6 + u), 0], [0, -5 * q], [32 * (.6 + u), 0], [0, 5 * q]], C.w, C.k, 2)); break;
      case 'sbavatura': conT(f.x, f.y, 0, 1, 1, () => { for (let i = 0; i < 6; i++) { const w = 34 + (f.seme * (i + 3) * 7 % 46), o = ((f.seme * (i + 1) * 13) % 40 - 20) + u * 26 * (i % 2 ? 1 : -1); R4(o - w / 2, -21 + i * 7, w * q, 5, i % 3 === 1 ? C.w : C.k); } }); break;
      case 'blocchi': for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = f.r * (.35 + .65 * u), s = 17 * q + 2; R4(f.x + Math.cos(a) * r - s / 2, f.y + Math.sin(a) * r * .8 - s / 2, s, s, C.k, C.w, 1.5); } break;
      case 'forma': { const z = Math.max(0, q - .6) * 700; R4(f.x - 40, f.y - 52 - z, 80, 54, C.g, C.k, 3); R4(f.x - 40, f.y + 2 - z, 80, 16, C.k); testo('Aa', f.x, f.y - 10 - z, 38, C.k, 'center', 900); break; }
      case 'strappo': for (let i = 0; i < 4; i++) conT(f.x + (i - 1.5) * 16 * (.5 + u), f.y + (i % 2 ? 1 : -1) * 13 * u, i + u, 1, 1, () => R4(-6 * q, -4 * q, 12 * q, 8 * q, C.w, C.k, 1.5)); break;
      case 'ferita': for (let i = 0; i < 5; i++) R4(f.x - 34 + (i % 2 ? 9 : -9) * u, f.y - 50 + i * 11, 68 * q, 3.5, C.r); break;
      case 'caduta': conT(f.x, f.y + u * 26, u * 2, q, q, () => (DIS[f.tipo] || DIS.manichino)({ ...f, ang: 0, passo: 0, st: '', id: 1, flash: 0, z: 0 })); break;
    }
  }
}
function disegnaFilo(p) {
  if (!p.punti.length) return; const L = lineaFilo(), scade = p.filoT < 1.2 && Math.floor(G.t * 10) % 2; const P = L.map(q => [q.x, q.y]); g.lineJoin = 'round'; linea(P, C.k, 5.5); linea(P, scade ? C.g : C.w, 2.2);
  for (const q of p.punti) { const x = px(q), y = py(q); for (const [c, l] of [[C.k, 6.5], [C.w, 2.6]]) { linea([[x - 8, y - 8], [x + 8, y + 8]], c, l); linea([[x + 8, y - 8], [x - 8, y + 8]], c, l); } }
  // anteprima: dove finiranno
  const en = p.punti.filter(q => q.e && !q.e.boss), an = p.punti.find(q => !q.e), bo = p.punti.find(q => q.e && q.e.boss); if (en.length && (en.length > 1 || an || bo)) { const t = bo ? bo.e : an || { x: en.reduce((s, q) => s + q.e.x, 0) / en.length, y: en.reduce((s, q) => s + q.e.y, 0) / en.length }; const r = 15 + Math.sin(G.t * 9) * 2; for (const [c, l] of [[C.w, 5], [C.k, 2.4]]) { cerchio(t.x, t.y, r, null, c, l); linea([[t.x - r - 7, t.y], [t.x + r + 7, t.y]], c, l); linea([[t.x, t.y - r - 7], [t.x, t.y + r + 7]], c, l); } }
}
function disegnaProj(R) {
  const on = pieno();
  for (const b of R.proj) {
    if (b.blocco) { R4(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, C.r, C.k, 3); testo(b.ch, b.x, b.y + 9, 25, C.k, 'center', 900); continue; }
    if (b.am) { R4(b.x - 7, b.y - 7, 14, 14, C.w, C.k, 3); continue; }
    if (on) { cerchio(b.x, b.y, 10.5, C.r, C.k, 2.8); testo(b.ch, b.x, b.y + 4.5, 13, C.w, 'center', 900); } else cerchio(b.x, b.y, 8, null, C.g, 2);
  }
  for (const a of R.aghi) { linea([[G.p.x, G.p.y - 14], [a.x, a.y]], C.k, 3); conT(a.x, a.y, a.a, 1, 1, () => poli([[-22, -2.5], [8, -1.5], [16, 0], [8, 1.5], [-22, 2.5]], C.w, C.k, 2)); }
  for (const q of R.gru) conT(q.x, q.y - 12, Math.atan2(q.vy, q.vx), 1, 1, () => { const f = Math.sin(q.a * 1.6) * 11; poli([[14, 0], [-3, -3], [-9, -9 - f], [-6, 0], [-9, 9 + f], [-3, 3]], C.w, C.k, 1.8); linea([[-6, 0], [14, 0]], C.k, 1.2); });
}

/* ---------- impaginazione (HUD) ---------- */
function righello(x, y, w, h, v, max, tacche, col = C.k) { R4(x, y, w, h, C.w, C.k, 2); R4(x, y, w * clamp(v / max, 0, 1), h, col); for (let i = 1; i < tacche; i++) { const q = x + w * i / tacche, l = i % 5 === 0 ? h : h * .45; linea([[q, y + h], [q, y + h - l]], q < x + w * clamp(v / max, 0, 1) ? C.w : C.k, 1.2); } }
let hpVista = 100;
function pagina(R) {
  const run = G.run, p = G.p, A = ATTI[run.atto]; 
  R4(0, 0, W, 64, C.w); R4(0, 0, AX0 - 13.5, H, C.w); R4(AX1 + 13.5, 0, 40, H, C.w); R4(0, AY1 + 13.5, W, 60, C.w);
  linea([[24, 22], [W - 24, 22]], C.k, 3); testo('Sotto il Vetro', 24, 46, 17, C.k, 'left', 900); testo(R.tut ? 'Prova di cucitura' : `La Cartiera, atto ${A.num}: ${A.n}`, AX0 - 12, 46, 15, C.k, 'left', 700);
  const bz = R.npc ? { n: 'Corte dei Margini', d: 'Tra i muri si tratta.' } : R.boss ? BOSS[R.boss.tipo] : BOZZE[R.bozza]; if (bz && !R.tut) { g.font = `700 15px ${FONT}`; testo(bz.n, AX1 + 12, 46, 15, C.k, 'right', 900); if (bz.d) testo(bz.d, AX1 + 12 - g.measureText(bz.n).width - 14, 46, 13, C.k, 'right', 400); }
  // colonna
  testo(R.tut ? '000' : String(run.piano).padStart(3, '0'), 20, 140, 94, C.k, 'left', 900, g, null, -7); testo('piano, di 400', 24, 162, 13, C.k, 'left', 400);
  hpVista = lerp(hpVista, p.hp, .09); if (hpVista < p.hp) hpVista = p.hp; testo('Telaio', 24, 200, 13, C.k, 'left', 700); testo(`${Math.max(0, Math.ceil(p.hp))}/${p.max}`, 190, 200, 13, C.k, 'right', 700);
  R4(24, 207, 166, 24, C.w, C.k, 2); R4(24, 207, 166 * clamp(hpVista / p.max, 0, 1), 24, C.r); R4(24, 207, 166 * clamp(p.hp / p.max, 0, 1), 24, C.k); for (let i = 1; i < p.max / 5; i++) { const q = 24 + 166 * i * 5 / p.max; linea([[q, 231], [q, 231 - (i % 5 === 0 ? 15 : 7)]], i * 5 < p.hp ? C.w : C.k, 1.2); }
  testo('Aghi', 24, 264, 13); for (let i = 0; i < S.aghi; i++) { const x = 30 + i * 21, pi = i < p.aghi; poli([[x - 3, 274], [x + 3, 274], [x + 2, 294], [x, 304], [x - 2, 294]], pi ? C.k : C.w, C.k, 1.6); if (!pi && i === p.aghi) R4(x - 3, 274, 6, 20 * p.agoT / 1.15, C.g); }
  testo('Scatti', 132, 264, 13); for (let i = 0; i < S.scatti; i++) { const x = 132 + i * 21; R4(x, 276, 16, 26, i < p.scatti ? C.k : C.w, C.k, 1.8); if (i === p.scatti) R4(x, 302 - 26 * p.scattoT / S.scattoRic, 16, 26 * p.scattoT / S.scattoRic, C.g); }
  let y = 340; testo('Chiose', 24, y, 13); y += 24;
  for (const a of ['ink', 'carta', 'piombo']) { const n = conta(a), l = run.livelli[a]; iconaAsse(a, 34, y, 9); for (let i = 0; i < 6; i++) { const x = 54 + i * 20 + (i > 2 ? 6 : 0); R4(x, y - 8, 15, 15, i < n ? C.k : C.w, C.k, 1.5); } testo(n > 6 ? '+' + (n - 6) : '', 186, y + 5, 12); if (l) testo(ASSI[a].liv.slice(0, l).map(v => v[0]).join(', '), 54, y + 23, 12, C.k, 'left', 700); y += 46; }
  if (run.reliquie.length) { testo('Patti', 24, y + 2, 13); y += 19; for (const id of run.reliquie) { testo(RELIQUIE.find(q => q.id === id).n, 24, y, 12, C.k, 'left', 400); y += 16; } }
  testo('Frammenti', 24, 624, 13); testo(String(run.framm), 190, 624, 13, C.k, 'right', 900); linea([[24, 632], [190, 632]], C.k, 1.2); testo(run.giornaliera ? 'Edizione del giorno' : 'Edizione n. ' + run.seed, 24, 648, 12, C.k, 'left', 400); if (run.tir) testo('Tiratura ' + (run.tir + 1), 24, 664, 12, C.k, 'left', 400);
  // Cadenza
  const bt = G.beat % 1, pu = Math.max(0, 1 - bt * 4), x = AX0 - 12, w = AX1 - AX0 + 24; testo('Cadenza', 24, 697, 13); 
  const s = Math.min(1, R.sat); R4(x, 684, w, 16, C.w, C.k, 2); R4(x, 684, w * s, 16, R.sat >= 1 ? C.r : C.k); for (let i = 1; i < 52; i++) linea([[x + w * i / 52, 700], [x + w * i / 52, 700 - (i % 10 === 0 ? 14 : i % 5 === 0 ? 9 : 5)]], i / 52 < s ? C.w : C.k, 1.2);
  R4(x + w * s - 2 - pu * 3, 680 - pu * 5, 4 + pu * 6, 24 + pu * 10, R.sat >= 1 ? C.r : C.k, C.w, 1.5);
  if (R.boss) { const b = R.boss; R4(AX0 + 200, 76, 640, 30, C.w, C.k, 3); testo(BOSS[b.tipo].n, AX0 + 212, 97, 16, C.k, 'left', 900); righello(AX0 + 330, 83, 500, 16, b.hp, b.max, 40, C.k); }
}
function disegnaPorte(R) {
  for (const d of R.porte) {
    const x = d.x; R4(x - 36, 72, 72, 61, C.w, C.k, 4); R4(x - 26, 82, 52, 51, C.k); for (let i = 0; i < 5; i++) R4(x - 22 + i * 2.4, 126 - i * 7, 44 - i * 4.8, 3, C.w);
    const m = Math.sin(G.t * 5) * 3; poli([[x, 148 + m], [x - 9, 160 + m], [x + 9, 160 + m]], C.k, C.w, 2);
    const cieco = rel('ossa') && !d.prima && d.premioDi !== 'boss', bz = BOZZE[d.bozza], w = 214; R4(x - w / 2, 172, w, 52, C.w, C.k, 2.5); iconaAsse(cieco ? 'memoria' : d.premioDi, x - w / 2 + 24, 198, 13); testo(cieco ? 'Non dichiarato' : PREMI[d.premioDi].n, x - w / 2 + 48, 194, 16, C.k, 'left', 900); testo(cieco ? '' : d.premioDi === 'boss' ? 'fine dell’atto' : d.premioDi === 'corte' ? 'nessuno scontro' : bz.n, x - w / 2 + 48, 213, 13, C.k, 'left', 400);
  }
}
function pannelloTut(R) {
  const T = [['Muoviti', 'W A S D, frecce o levetta'], ['Colpisci con la stecca', 'tasto sinistro del mouse (J)'], ['Cuci due sagome', 'tasto destro del mouse (K): ogni ago aggiunge un punto al filo'], ['Scatta per serrare il filo', 'SPAZIO: schivi, e i cuciti si schiantano fra loro'], ['Sali', 'attraversa la porta in alto']][R.passoTut];
  R4(AX0 + 230, 578, 580, 64, C.w, C.k, 3); R4(AX0 + 230, 578, 64, 64, C.k); testo(String(R.passoTut + 1), AX0 + 262, 624, 40, C.w, 'center', 900); testo(T[0], AX0 + 312, 606, 21, C.k, 'left', 900); testo(T[1], AX0 + 312, 629, 14, C.k, 'left', 400); testo('T per saltare', AX0 + 800, 606, 12, C.k, 'right', 400);
}
function disegna() {
  g.setTransform(K, 0, 0, K, 0, 0); const R = G.room; if (!R || !G.run) { R4(0, 0, W, H, C.w); return; }
  const p = G.p; preparaFondo(R); const sc = profilo.opz.scosse ? G.shake : 0; G.shx = Math.round((Math.random() - .5) * sc); G.shy = Math.round((Math.random() - .5) * sc);
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(fondo, 0, 0); g.setTransform(K, 0, 0, K, 0, 0); g.save(); g.translate(G.shx, G.shy); if (sc) { g.save(); g.setTransform(1, 0, 0, 1, G.shx * K, G.shy * K); g.drawImage(fondo, 0, 0); g.restore(); }
  if (R.nastro) { g.save(); g.beginPath(); g.rect(AX0, AY0 + 16, AX1 - AX0, AY1 - AY0 - 16); g.clip(); const s = Math.sign(R.nastro), o = (G.t * R.nastro) % 80; for (let y = AY0 + 60; y < AY1; y += 90) for (let x = -80; x < 1160; x += 80) linea([[AX0 + x + o, y - 8], [AX0 + x + o + 10 * s, y], [AX0 + x + o, y + 8]], C.g, 3); g.restore(); }
  for (const o of R.ost) if (o.tipo === 'vuoto') vuoto(o);
  if (R.mB && R.boss) for (const [x0, x1] of [[AX0, B.x0], [B.x1, AX1]]) if (x1 - x0 > 1) { R4(x0, AY0, x1 - x0, AY1 - AY0, C.k, C.w, 2); tratteggio(x0, AY0, x1 - x0, AY1 - AY0, 8, C.g, 1.6); }
  for (const z of R.zone) { const f = z.t / z.d; if (z.k === 'scia') goccia(z.x, z.y, z.r * Math.min(1, f * 2.4), z.seme); else if (z.k === 'griglia') { g.save(); g.beginPath(); g.arc(z.x, z.y, z.r * Math.min(1, f * 5), 0, TAU); g.clip(); R4(z.x - z.r, z.y - z.r, z.r * 2, z.r * 2, C.w); for (let i = -z.r; i <= z.r; i += 20) { linea([[z.x + i, z.y - z.r], [z.x + i, z.y + z.r]], C.g, 1.2); linea([[z.x - z.r, z.y + i], [z.x + z.r, z.y + i]], C.g, 1.2); } g.restore(); cerchio(z.x, z.y, z.r * Math.min(1, f * 5), null, C.k, 2); } else if (z.k === 'pozza') { goccia(z.x, z.y, z.r * 1.1 * Math.min(1, z.t * 3), 4, C.k); goccia(z.x, z.y, z.r * .98 * Math.min(1, z.t * 3), 4, C.r); g.save(); g.beginPath(); g.arc(z.x, z.y, z.r * .72, 0, TAU); g.clip(); tratteggio(z.x - z.r, z.y - z.r, z.r * 2, z.r * 2, 11, C.k, 2); g.restore(); } }
  for (const o of R.ost) if (o.tipo === 'blocco' || o.tipo === 'barriera') ombraBlocco(o);
  for (const e of R.nem) if (e.tipo === 'correttore' && e.st !== 'nasce') { g.setLineDash([10, 7]); cerchio(e.x, e.y, 105, null, C.w, 4); g.setLineDash([]); }
  if (R.boss && R.boss.tipo === 'torchio' && R.boss.z > 1) { const b = R.boss; tratteggio(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 12, C.g, 4); R4(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, null, C.k, 2); }
  if (R.porte.length) disegnaPorte(R);
  disegnaTele(R); disegnaFx(R, true);
  for (const s of R.spawn) { const f = s.t / s.d, r = 14 + f * 22; for (const [c, l] of [[C.k, 5], [C.r, 2.4]]) { cerchio(s.x, s.y, r, null, c, l); linea([[s.x - r - 8, s.y], [s.x + r + 8, s.y]], c, l); linea([[s.x, s.y - r - 8], [s.x, s.y + r + 8]], c, l); } }
  for (const e of R.nem) if (e.tipo === 'correttore' && e.cura && e.st !== 'nasce') { const c = e.cura; g.setLineDash([6, 6]); g.lineDashOffset = -G.t * 60; linea([[e.x, e.y - 16], [c.x, c.y - 16]], C.k, 5); linea([[e.x, e.y - 16], [c.x, c.y - 16]], C.w, 2.6); g.setLineDash([]); }
  if (R.premio) { const q = R.premio, z = Math.sin(G.t * 3) * 4; ombra(q.x, q.y, 20); R4(q.x - 26, q.y - 62 + z, 52, 56, C.w, C.k, 3); iconaAsse(q.k, q.x, q.y - 34 + z, 16); if (q.t > .6) testo(q.n > 1 ? 'Doppio bottino' : 'Avvicinati', q.x, q.y + 22, 13, C.k, 'center', 700, g, C.w); }
  const vivo = G.stato !== 'morte', L = [...R.ost.filter(o => o.tipo === 'blocco' || o.tipo === 'barriera').map(o => [o.y + o.h, () => blocco(o, R)]), ...R.nem.map(e => [e.boss ? e.y + e.h / 2 : e.y, () => disegnaNemico(e, R)])]; if (vivo) L.push([p.y, () => legatore(p)]); if (R.npc) L.push([R.npc.y, () => mercante(R.npc)]);
  for (const z of R.zone) if (z.k === 'foglio') L.push([z.y + 12, () => { const c = Math.cos(z.a) * z.r, s = Math.sin(z.a) * z.r, h = 30 * Math.min(1, z.t * 4); poli([[z.x - c, z.y - s + 12], [z.x + c, z.y + s + 12], [z.x + c, z.y + s + 12 - h], [z.x - c, z.y - s + 12 - h]], C.w, C.k, 2.2); }]);
  L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  if (vivo && ha('quaderno')) for (let i = 0; i < 2 * ha('quaderno'); i++) { const a = G.t * 2.6 + i / (2 * ha('quaderno')) * TAU; conT(p.x + Math.cos(a) * 62, p.y - 14 + Math.sin(a) * 62, a, 1, 1, () => { R4(-8, -11, 16, 22, C.w, C.k, 2); for (let k = 0; k < 3; k++) R4(-4, -6 + k * 5, 8, 1.4, C.k); }); }
  const vis = R.bozza === 'oscura' && !R.vinta ? 205 : S.vista; if (vis && vivo && !R.npc) { g.beginPath(); g.rect(AX0, AY0, AX1 - AX0, AY1 - AY0); g.arc(p.x, p.y - 12, vis, 0, TAU, true); g.fillStyle = C.k; g.fill('evenodd'); g.save(); g.beginPath(); g.rect(AX0, AY0, AX1 - AX0, AY1 - AY0); g.clip(); for (let r = 0; r < 4; r++) { g.setLineDash([2 + r * 3, 11 - r * 2]); cerchio(p.x, p.y - 12, vis - 26 + r * 7, null, C.k, 5); } g.setLineDash([]); g.beginPath(); g.rect(AX0, AY0, AX1 - AX0, AY1 - AY0); g.arc(p.x, p.y - 12, vis, 0, TAU, true); g.clip('evenodd'); disegnaTele(R); for (const e of R.nem) { R4(e.x - 11, e.y - 21, 8, 5, C.w); R4(e.x + 3, e.y - 21, 8, 5, C.w); } if (R.premio) iconaAsse(R.premio.k, R.premio.x, R.premio.y - 34, 16, g, C.w, C.k); g.restore(); }
  if (R.fili) { linea(R.fili.p.map(q => [q.x, q.y]), C.k, 9 * R.fili.t / .18); linea(R.fili.p.map(q => [q.x, q.y]), C.w, 4 * R.fili.t / .18); }
  if (vivo) disegnaFilo(p); disegnaProj(R); disegnaFx(R, false);
  if (vivo && In.modo === 'mouse' && G.stato === 'gioco') { const x = In.ax, y = In.ay; for (const [c, l] of [[C.w, 5], [C.k, 2]]) { linea([[x - 11, y], [x - 4, y]], c, l); linea([[x + 4, y], [x + 11, y]], c, l); linea([[x, y - 11], [x, y - 4]], c, l); linea([[x, y + 4], [x, y + 11]], c, l); } }
  for (const n of R.num) { const u = 1 - n.t / n.d, y = n.y - 26 * (1 - (1 - u) ** 3), s = n.big ? 27 : 17; if (n.col === 'crit') { testo(n.s, n.x + 3, y + 3, s + 7, C.k, 'center', 900, g, C.k); testo(n.s, n.x, y, s + 7, C.w, 'center', 900, g, C.k); } else testo(n.s, n.x, y, s, C[n.col], 'center', 900, g, n.col === 'k' ? C.w : C.k); }
  if (R.tut) pannelloTut(R);
  g.restore(); pagina(R);
  if (R.boss && R.boss.st === 'intro') { const b = BOSS[R.boss.tipo]; R4(AX0 + 160, 420, 720, 116, C.k, C.w, 4); testo(b.n, AX0 + 190, 478, 50, C.w, 'left', 900); testo(b.q, AX0 + 192, 512, 18, C.w, 'left', 400); }
  for (const t of timbri) if (t.t > 0) { const u = t.d - t.t, s = u < .12 ? lerp(2.1, 1, u / .12) : 1, col = C[t.col]; if (t.t < .25) g.save(), g.beginPath(), g.rect(0, 0, W, 255 + 70 * t.t / .25), g.clip(); conT(AX0 + 520, t.col === 'r' ? 103 : 292, t.col === 'r' ? -.02 : -.045, s * (t.col === 'r' ? .74 : 1), s * (t.col === 'r' ? .74 : 1), () => { g.font = `900 34px ${FONT}`; const w = Math.max(g.measureText(t.a).width, 230) + 56; R4(-w / 2, -36, w, 74, C.w, col, 5); R4(-w / 2 + 7, -29, w - 14, 60, null, col, 1.6); testo(t.a, 0, 6, 34, col, 'center', 900); testo(t.b || '', 0, 25, 14, col, 'center', 700); }); if (t.t < .25) g.restore(); }
  if (G.trans) voltata(G.trans);
}
function mercante(n) { const { x, y } = n; ombra(x, y, 24); R4(x - 34, y - 86, 68, 88, C.k, C.w, 2); for (let i = 0; i < 9; i++) linea([[x - 30 + i * 7.5, y - 82], [x - 30 + i * 7.5, y - 4]], C.g, 1); poli([[x - 14, y - 58], [x + 14, y - 58], [x + 20, y], [x - 20, y]], C.w, C.k, 2.4); cerchio(x, y - 68, 12, C.i, C.k, 2.6); linea([[x - 9, y - 68], [x + 9, y - 68]], C.k, 3); for (let i = 0; i < 4; i++) R4(x - 8, y - 48 + i * 9, 16, 2, C.k); if (!n.fatto) testo(n.visto ? 'E per trattare ancora' : 'La Corte ti aspetta', x, y + 26, 13, C.k, 'center', 700, g, C.w); }
function voltata(t) {
  const f = clamp(t.t / t.d, 0, 1), e = f < .5 ? 1 - (1 - f * 2) ** 3 : ((f - .5) * 2) ** 3, W2 = W + 160; let x0, x1; if (f < .5) { x1 = W + 80; x0 = x1 - W2 * e; } else { x0 = -80; x1 = W + 80 - W2 * e; }
  poli([[x0, 0], [x1, 0], [x1 - 60, H], [x0 - 60, H]], C.w, C.k, 4); g.save(); g.beginPath(); g.moveTo(x0, 0); g.lineTo(x1, 0); g.lineTo(x1 - 60, H); g.lineTo(x0 - 60, H); g.clip();
  const orlo = f < .5 ? x0 : x1; for (let i = 0; i < 9; i++) linea([[orlo + (f < .5 ? i * 7 : -i * 7), 0], [orlo - 60 + (f < .5 ? i * 7 : -i * 7), H]], C.g, 4 - i * .4);
  const R = G.room, n = t.ok && R ? (R.tut ? '000' : String(G.run.piano).padStart(3, '0')) : ''; if (n) { testo(n, 70, 470, 420, C.k, 'left', 900, g, null, -26); const bz = R.npc ? { n: 'Corte dei Margini', d: 'Tra i muri si tratta.' } : R.boss ? BOSS[R.boss.tipo] : R.tut ? { n: 'Prova di cucitura', d: '' } : BOZZE[R.bozza]; R4(80, 530, 1100, 5, C.k); testo(bz.n, 80, 584, 40, C.k, 'left', 900); testo(bz.d || bz.s || '', 80, 616, 20, C.k, 'left', 400); }
  g.restore();
}
