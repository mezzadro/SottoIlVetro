'use strict';
/* Torchio a pixel: un foglio 480x270 di soli indici (0 = niente, 1..5 = inchiostri).
   Nessuna API vettoriale del canvas: antialiasing e colori fuori palette non possono esistere.
   I mezzi toni sono "retini": funzioni (x, y) -> inchiostro. */
const PW = 480, PH = 270, ZOOM = 0.375;            // 1280x720 logici -> 480x270 stampati
const INCHIOSTRI = ['#000000', '#80767B', '#FFFFFF', '#C4C9CD', '#D93829'];
const C = { k: 1, g: 2, w: 3, i: 4, r: 5 };
let foglio = new Uint8Array(PW * PH);
const LUT32 = new Uint32Array(8).fill(0xFF000000); INCHIOSTRI.forEach((h, i) => { LUT32[i + 1] = 0xFF000000 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16); });
let cv, ctx, img, img32;
function impostaCanvas(c) { cv = c; cv.width = PW; cv.height = PH; ctx = cv.getContext('2d', { alpha: false }); img = ctx.createImageData(PW, PH); img32 = new Uint32Array(img.data.buffer); }
function pubblica() { for (let i = 0; i < foglio.length; i++) img32[i] = LUT32[foglio[i]]; ctx.putImageData(img, 0, 0); }

/* ---------- ritaglio e trasformazioni ---------- */
let R0 = [0, 0, PW, PH], M = [1, 0, 0, 1, 0, 0];
const pila = [];
function ritaglia(x, y, w, h) { R0 = [Math.max(0, x), Math.max(0, y), Math.min(PW, x + w), Math.min(PH, y + h)]; }
const tutto = () => { R0 = [0, 0, PW, PH]; };
const identita = () => { M = [1, 0, 0, 1, 0, 0]; };
let camX = 0, camY = 0; const mondo = () => { M = [ZOOM, 0, 0, ZOOM, camX, camY - 0.5]; };
const tr = p => [M[0] * p[0] + M[2] * p[1] + M[4], M[1] * p[0] + M[3] * p[1] + M[5]];
function conT(x, y, a, sx, sy, fn) { pila.push(M); const [e, f] = tr([x, y]), c = Math.cos(a), s = Math.sin(a), m = M; M = [(m[0] * c + m[2] * s) * sx, (m[1] * c + m[3] * s) * sx, (m[2] * c - m[0] * s) * sy, (m[3] * c - m[1] * s) * sy, e, f]; fn(); M = pila.pop(); }

/* ---------- retini (dithering tipografico a 1 bit) ---------- */
const scacchi = (c, d = 0) => (x, y) => (x + y) & 1 ? c : d;
const mezzatinta = (c, p = 2, d = 1) => (x, y) => y % p < d ? c : 0;
const tratto = (c, p = 4, d = 1, v = 1) => (x, y) => (((x + v * y) % p) + p) % p < d ? c : 0;
const punti = (c, p = 4) => (x, y) => x % p === 0 && (y + (x / p % 2 ? p >> 1 : 0)) % p === 0 ? c : 0;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const soglia = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16;
const retino = (c, l, d = 0) => (x, y) => soglia(x, y) < l ? c : d;

/* ---------- primitive ---------- */
function pt(x, y, f) { if (x < R0[0] || y < R0[1] || x >= R0[2] || y >= R0[3]) return; const c = typeof f === 'function' ? f(x, y) : f; if (c) foglio[y * PW + x] = c; }
function riga1(x0, x1, y, f) { if (y < R0[1] || y >= R0[3]) return; x0 = Math.max(x0, R0[0]); x1 = Math.min(x1, R0[2]); if (x1 <= x0) return; if (typeof f === 'function') { for (let x = x0; x < x1; x++) { const c = f(x, y); if (c) foglio[y * PW + x] = c; } } else foglio.fill(f, y * PW + x0, y * PW + x1); }
/* rettangolo in pixel */
function box(x, y, w, h, f, s) { if (f) for (let j = y; j < y + h; j++) riga1(x, x + w, j, f); if (s) { riga1(x, x + w, y, s); riga1(x, x + w, y + h - 1, s); for (let j = y; j < y + h; j++) { pt(x, j, s); pt(x + w - 1, j, s); } } }
function R4(x, y, w, h, f, s) { if (M[1] || M[2]) { poli([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f, s); return; } const a = tr([x, y]), b = tr([x + w, y + h]), x0 = Math.round(Math.min(a[0], b[0])), y0 = Math.round(Math.min(a[1], b[1])); box(x0, y0, Math.max(1, Math.round(Math.max(a[0], b[0])) - x0), Math.max(1, Math.round(Math.max(a[1], b[1])) - y0), f, s); }
function segm(a, b, f, l = 1) {
  let x0 = Math.floor(a[0]), y0 = Math.floor(a[1]); const x1 = Math.floor(b[0]), y1 = Math.floor(b[1]), dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy, n = 0; const o = (l - 1) >> 1;
  while (n++ < 1400) { if (l === 1) pt(x0, y0, f); else for (let j = 0; j < l; j++) for (let i = 0; i < l; i++) pt(x0 - o + i, y0 - o + j, f); if (x0 === x1 && y0 === y1) break; const d = 2 * e; if (d >= dy) { e += dy; x0 += sx; } if (d <= dx) { e += dx; y0 += sy; } }
}
function linea(P, f, l = 1) { const Q = P.map(tr); if (Q.length === 1) segm(Q[0], Q[0], f, l); for (let i = 1; i < Q.length; i++) segm(Q[i - 1], Q[i], f, l); }
function poli(P, f, s, l = 1) {
  const Q = P.map(tr); if (f) { let a = 1e9, b = -1e9; for (const q of Q) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); } a = Math.max(R0[1], Math.floor(a)); b = Math.min(R0[3], Math.ceil(b));
    for (let y = a; y < b; y++) { const X = [], v = y + .5; for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length]; if (p[1] <= v !== q[1] <= v) X.push(p[0] + (v - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); } X.sort((m, n) => m - n); for (let i = 0; i + 1 < X.length; i += 2) riga1(Math.round(X[i]), Math.round(X[i + 1]), y, f); } }
  if (s) for (let i = 0; i < Q.length; i++) segm(Q[i], Q[(i + 1) % Q.length], s, l);
}
const scalaM = () => Math.hypot(M[0], M[1]);
/* disco in pixel; s = contorno spesso l */
function disco(x, y, rx, ry, f, s, l = 1) {
  if (rx < .8 && ry < .8) { pt(Math.floor(x), Math.floor(y), s || f); return; } const y0 = Math.max(R0[1], Math.floor(y - ry)), y1 = Math.min(R0[3] - 1, Math.ceil(y + ry)), ix = rx - l, iy = ry - l;
  for (let j = y0; j <= y1; j++) { const v = (j + .5 - y) / ry; if (Math.abs(v) >= 1) continue; const h = rx * Math.sqrt(1 - v * v), a = Math.round(x - h), b = Math.round(x + h); if (!s) { riga1(a, b, j, f); continue; } const u = iy > 0 ? (j + .5 - y) / iy : 2, k = Math.abs(u) < 1 && ix > 0 ? ix * Math.sqrt(1 - u * u) : 0; if (k <= 0) { riga1(a, b, j, s); continue; } const c = Math.round(x - k), d = Math.round(x + k); riga1(a, Math.max(c, a + 1), j, s); riga1(Math.min(d, b - 1), b, j, s); if (f) riga1(Math.max(c, a + 1), Math.min(d, b - 1), j, f); }
}
function cerchio(x, y, r, f, s, l = 1) { const p = tr([x, y]), q = r * scalaM(); if (q > 0) disco(p[0], p[1], q, q, f, s, l); }
function ellisse(x, y, rx, ry, f, s, l) { const p = tr([x, y]), k = scalaM(); disco(p[0], p[1], rx * k, ry * k, f, s, l); }
/* macchia d'inchiostro fluida */
function goccia(x, y, r, seme, f = C.k) { const n = 14, P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = r * (.88 + .2 * Math.sin(seme * 3 + a * 3) + .08 * Math.sin(seme + a * 5)); P.push([x + Math.cos(a) * q, y + Math.sin(a) * q * .8]); } poli(P, f); if (r * scalaM() < 2) { const p = tr([x, y]); pt(Math.floor(p[0]), Math.floor(p[1]), f); } }

/* ---------- font bitmap: colonne da 8 bit, bit 0 in alto, bit 7 = discendente ---------- */
const F = {}; {
  const src = `!5F "070007 #147F147F14 $242A7F2A12 %2313086462 &3649562050 '07 (1C2241 )41221C *2A1C7F1C2A +08083E0808 ,8060 -080808 .40 /2010080402
03E5149453E 1427F40 27249494946 32141494D33 41814127F10 52745454539 63C4A494931 74121110907 83649494936 9464949291E :24 ;8064 <081422 =141414 >221408 ?0201590906 @3E415D594E
A7C1211127C B7F49494936 C3E41414122 D7F4141413E E7F49494941 F7F09090901 G3E41415173 H7F0808087F I417F41 J2040413F01 K7F08142241 L7F40404040 M7F021C027F N7F0408107F O3E4141413E P7F09090906 Q3E4151215E R7F09192946 S2649494932 T01017F0101 U3F4040403F V1F2040201F W3F4038403F X6314081463 Y0304780403 Z6159494D43
a2054545478 b7F48444438 c3844444428 d384444487F e3854545418 f087E0902 g18A4A4A47C h7F08040478 i447D40 j80847D k7F102844 l417F40 m7C04780478 n7C08040478 o3844444438 pFC24242418 q18242424FC r7C080404 s4854545424 t043F4424 u3C4040207C v1C2040201C w3C4030403C x4428102844 y1CA0A0A07C z4464544C44
[7F41 ]417F _8080808080 ’0403 “04030403 ”04030403 «0814220814 »1408221408 ×2214081422 ·08 →080808 °070507 ¶060F7F017F`;
  for (const t of src.split(/\s+/)) { const c = t[0], h = t.slice(1), b = []; for (let i = 0; i < h.length; i += 2) b.push(parseInt(h.substr(i, 2), 16)); F[c] = { b, w: b.length, acc: [] }; }
  F['”'] = { b: [3, 4, 3, 4], w: 4, acc: [] }; F['→'] = { b: [8, 8, 42, 28, 8], w: 5, acc: [] };
  for (const [v, l] of [['à', 'a'], ['è', 'e'], ['ì', 'i'], ['ò', 'o'], ['ù', 'u'], ['é', 'e'], ['È', 'E'], ['À', 'A']]) { const m = F[l], y = v < 'a' ? -3 : -1, a = v === 'é'; const b = v === 'ì' ? [0x44, 0x7C, 0x40] : m.b, x = b.length === 3 ? 0 : 1; F[v] = { b, w: b.length, acc: a ? [[x + 2, y], [x + 1, y + 1]] : [[x, y], [x + 1, y + 1]] }; }
}
const glifo = c => F[c] || F['?'];
/* m e w grasse sono disegnate a parte: ispessite in automatico si chiuderebbero */
const GRASSE = { m: [0x7C, 0x7C, 4, 0x7C, 4, 0x7C, 0x7C], w: [0x3C, 0x7C, 0x40, 0x38, 0x40, 0x7C, 0x3C], M: [0x7F, 0x7F, 6, 0x1C, 6, 0x7F, 0x7F], W: [0x3F, 0x7F, 0x30, 0x1C, 0x30, 0x7F, 0x3F] }; for (const c in GRASSE) GRASSE[c] = { b: GRASSE[c], w: 7, acc: [] };
const passoG = (c, gr) => gr ? GRASSE[c] ? 8 : glifo(c).w + 2 : glifo(c).w + 1;
const largo = (s, k = 1, gr = false) => { let w = 0; for (const c of String(s)) w += c === ' ' ? 3 : passoG(c, gr); return Math.max(0, w - 1) * k; };
/* testo: x, y = angolo in alto (pixel). o: {k: scala, al: 'l'|'c'|'r', gr: grassetto, bo: contorno} */
function testo(s, x, y, col = C.k, o = {}) {
  s = String(s); const k = o.k || 1, gr = o.gr ? 1 : 0; x = Math.round(x); y = Math.round(y); if (o.al === 'c') x -= largo(s, k, gr) >> 1; else if (o.al === 'r') x -= largo(s, k, gr);
  const giro = (ox, oy, f) => { let u = x; for (const c of s) { if (c === ' ') { u += 3 * k; continue; } const sp = gr && GRASSE[c], G1 = sp || glifo(c); for (let i = 0; i < G1.w; i++) for (let j = 0; j < 8; j++) if (G1.b[i] >> j & 1) box(u + i * k + ox, y + j * k + oy, k + (sp ? 0 : gr * k), k, f); for (const [i, j] of G1.acc) box(u + i * k + ox, y + j * k + oy, k + gr * k, k, f); u += passoG(c, gr) * k; } };
  if (o.bo) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) giro(i, j, o.bo); giro(0, 0, col);
}
function avvolgi(s, w, k = 1, gr = false) { const R = []; let r = ''; for (const p of String(s).split(' ')) { const t = r ? r + ' ' + p : p; if (largo(t, k, gr) > w && r) { R.push(r); r = p; } else r = t; } if (r) R.push(r); return R; }
function paragrafo(s, x, y, w, col = C.k, o = {}) { const L = avvolgi(s, w, o.k || 1, o.gr), h = (o.h || 9) * (o.k || 1); L.forEach((l, i) => testo(l, o.al === 'c' ? x + w / 2 : x, y + i * h, col, o)); return y + L.length * h; }

/* ---------- sprite: # nero, g ardesia, w bianco, i ghiaccio, r vermiglio, e/E = bianco/nero che diventa rosso in telegrafia ---------- */
const COD = { '.': 0, '#': 1, g: 2, w: 3, i: 4, r: 5, e: 6, E: 7 };
function sprite(s) { const L = s.trim().split(/\s+/), w = Math.max(...L.map(l => l.length)), d = new Uint8Array(w * L.length); L.forEach((l, y) => { for (let x = 0; x < l.length; x++) d[y * w + x] = COD[l[x]] || 0; }); return { w, h: L.length, d }; }
const TINTE = { norm: [0, 1, 2, 3, 4, 5, 3, 1], tele: [0, 1, 2, 3, 4, 5, 5, 5], lampo: [0, 1, 3, 3, 3, 3, 3, 3], ferito: [0, 5, 5, 3, 5, 5, 3, 5], ombra: [0, 1, 1, 1, 1, 1, 1, 1], spento: [0, 1, 4, 4, 4, 4, 4, 1], negativo: [0, 3, 2, 1, 1, 5, 1, 3], grigio: [0, 2, 2, 3, 4, 2, 3, 2] };
/* x, y = centro in basso, in pixel. o: {f: specchio, t: tinta, k: scala, d: 0..1 dissolvenza a blocchi e scanline} */
function stampaSprite(S, x, y, o = {}) {
  const T = o.t || TINTE.norm, k = o.k || 1, x0 = Math.round(x) - (S.w * k >> 1), y0 = Math.round(y) - S.h * k;
  for (let j = 0; j < S.h; j++) { const scan = o.d ? (j % 2 ? 1 : 0) * .35 : 0; for (let i = 0; i < S.w; i++) { const c = T[S.d[j * S.w + (o.f ? S.w - 1 - i : i)]]; if (!c) continue; if (o.d && soglia(i >> 1, j >> 1) * .65 + scan < o.d) continue; if (k === 1) pt(x0 + i, y0 + j - (o.d ? Math.round(o.d * 5 * (i % 3)) : 0), c); else box(x0 + i * k, y0 + j * k, k, k, c); } }
}
const SPR = {
  legF: sprite(`...#######... ..#wwwwwww#.. ..#w#####w#.. ..#wwwwwww#.. ...#######... ..#########.. .##wwwwwww##. .##w#####w##. .##wwwwwww##. .##w###www##. .##wwwwwww##. .###########. .####ggg####. #############`),
  legB: sprite(`...#######... ..#wwwwwww#.. ..#www#www#.. ..#www#www#.. ...#######... ..#########.. .#wwwwwwwww#. .###########. .#wwwwwwwww#. .###########. .#wwwwwwwww#. .###########. .####ggg####. #############`),
  legL: sprite(`...#######... ..#wwwwwww#.. ..#www#####.. ..#wwwwwww#.. ...#######... ..#########.. ..##w#wwww#.. ..####w##w#.. ..##w#wwww#.. ..####w#ww#.. ..##w#wwww#.. ..#########.. ..###ggg###.. .###########.`),
  g0: sprite(`...###.###... ...###.###... ...###.###...`), g1: sprite(`...###.###... ...###....... ...###.......`), g2: sprite(`...###.###... .......###... .......###...`),
  sgua: sprite(`....##..###.. ...#gg##ggg#. .#gg#ggg##g#. .#g#ggg#gg#g# #gg#gg#gggg#g #g#######ggg# #g#eeeee#gg#g #gg######g#g# .#g#ggg#g#gg# .#gg#ggg##g#. ..##g##ggg#.. ....##.###...`),
  punz: sprite(`...######### ..#iiiiiii## .#iiiiiii#g# #########gg# #########gg# #########gg# #########gg# #########gg# #########gg# #########gg# #########gg# #########g#. #wwwwwww##.. #########...`),
  corr: sprite(`..#.....#####.....#.. .#.#...#wwwww#...#.#. #...#.#wwEEEww#.#...# #....#wwEwwwwww#....# #.....#wwEEEww#.....# ..###.#wwwwEww#.###.. .#...##wwEEEww##...#. #.....#wwwwwww#.....# #......#eeeee#......# ........#####........`),
  timb: sprite(`.....######..... ....#wwgggg#.... ....#wggggg#.... ....#gggggg#.... .....######..... ......#gg#...... ......#gg#...... ......#gg#...... ..############.. .#gggggggggggg#. .##############. .#EEEEEEEEEEEE#. .##############.`),
  comp: sprite(`...###########... ...###########... ....#ggggggg#.... ....#g#####g#.... ....#ggggggg#.... ....#g#####g#.... ....#ggggggg#.... ....#g#####g#.... ....#ggggggg#.... .....#######..... ...###########... ...##g##g##g##... ...##g##g##g##... ...##g##g##g##... ..###g##g##g###.. ..##g###g###g##.. ..##g###g###g##.. ..##g###g###g##.. .###g###g###g###. .##g####g####g##. .##g####g####g##. .##g####g####g##. ################# #################`),
  asta: sprite(`#.##.##.##. #eE#Ee#eE## ########### #wwwwwwwww# ###########`),
  manich: sprite(`############# #i#######i#i# #ii#wwwww#ii# #i#w###w##ii# #i#w#w#w#iii# #i#w###w#iii# #ii#wwwww#ii# #i#######i#i# ############# .....###..... .....#g#..... .....#g#..... .....###.....`),
  mercante: sprite(`..################### ..#g#g#g#g#g#g#g#g#g# ..#g#g#g#####g#g#g#g# ..#g#g##iiiii##g#g#g# ..#g#g##i###i##g#g#g# ..#g#g##iiiii##g#g#g# ..#g#g#g#####g#g#g#g# ..#g#g##wwwww##g#g#g# ..#g#g#w#####w#g#g#g# ..#g#g#wwwwwww#g#g#g# ..#g#g#w#####w#g#g#g# ..#g##wwwwwwwww##g#g# ..#g##w#######w##g#g# ..#g##wwwwwwwww##g#g# ..###################`),
  grano: sprite(`.###. #wgg# #ggg# #gg## .###.`), grano2: sprite(`..#.. .#w#. .#g#. .#g#. ..#..`),
  ast: sprite(`..#.. #.#.# .###. #.#.# ..#..`)
};
/* icone 7x7 */
const ICO = {
  ink: sprite(`...#... ...#... ..###.. .#####. .#####. .#####. ..###..`), carta: sprite(`######. #wwww## #w##ww# #wwwww# #w###w# #wwwww# #######`), piombo: sprite(`####### #ggggg# ####### ####### ####### ####### #######`),
  colla: sprite(`..###.. ..#w#.. ###w### #wwwww# ###w### ..#w#.. ..###..`), memoria: sprite(`..###.. .#www#. #ww#ww# #w###w# #ww#ww# .#www#. ..###..`), corte: sprite(`###.### ###.#w# ###.#w# ###.#w# ###.#w# ###.#w# ###.###`),
  bottega: sprite(`####### #g#g#g# ####### .#www#. .#w#w#. .#w#w#. #######`), boss: sprite(`####### ####### ...#... ...#... .#####. ####### #######`), ignoto: sprite(`.#####. #ww##w# #w##w## #wwww#. #ww#w#. #wwwww# .#####.`), grano: sprite(`.#####. #wwggg# #wgggg# #ggggg# #gggg## #ggg##. .####..`),
  lucida: sprite(`####### #wwwww# #w#w#w# #wwwww# #w#w#w# #wwwww# #######`), fredda: sprite(`#..#..# .#.#.#. ..###.. ####### ..###.. .#.#.#. #..#..#`), fresco: sprite(`..#.#.. .##.##. .##.##. ####### ####### .#####. ..###..`), antiriflesso: sprite(`####### #ww#ww# #w#ww## ##ww#w# #ww#ww# .##ww#. ..###..`)
};
/* una per chiosa, più i segni di stato: piano, frammento, fatto, vietato */
Object.assign(ICO, {
  penna: sprite('.....## ....##. ...##.. ..##... .##.... ##..... #......'),
  macchia: sprite('.#...#. ..###.. .#####. ####### .#####. ..###.# #......'),
  scia: sprite('....... #...... ##.#... ####.## ##.#### #....## .......'),
  intinto: sprite('......# .....#. ....#.. ...#... .##.... ###.... ##.....'),
  capillare: sprite('#..#..# .#.#.#. ..###.. ####### ..###.. .#.#.#. #..#..#'),
  doppio: sprite('#..#... ##.##.. .##.##. ..##.## .##.##. ##.##.. #..#...'),
  assorbi: sprite('####### #.....# #.#.#.# #..#..# #.#.#.# #.....# #######'),
  salasso: sprite('...#... ..###.. .##.##. ##...## .##.##. .#####. ..###..'),
  risguardo: sprite('####### #.....# #..#..# #.###.# #..#..# .#...#. ..###..'),
  filigrana: sprite('#.....# .#...#. ..#.#.. ####### ..#.#.. .#...#. #.....#'),
  origami: sprite('......# #....## ##..### ####### .#####. ..###.. ...#...'),
  quaderno: sprite('###.... #.#.... ###.... ...#... ....### ....#.# ....###'),
  piega: sprite('##...## #.#.#.# #..#..# #..#..# #..#..# #.#.#.# ##...##'),
  segnalibro: sprite('.#####. .#####. .#####. .#####. .#####. .##.##. .#...#.'),
  paravento: sprite('##..... #.##... #.#.##. #.#.#.# #.#.#.# ###.#.# ..#####'),
  margine: sprite('#.....# #..#..# #.#...# ####### #.#...# #..#..# #.....#'),
  corpo72: sprite('####### ....### ...###. ..###.. ..##... ....... #######'),
  contraccolpo: sprite('#...#.. #..##.. #.##### #.##### #.##### #..##.. #...#..'),
  fusione: sprite('..#..#. .#..#.. ..#..#. ....... ####### .#####. ..###..'),
  interlinea: sprite('####### ....... ...#... ..###.. ...#... ....... #######'),
  pesomorto: sprite('..###.. ..#.#.. .#####. .#####. ####### ####### #######'),
  lega: sprite('.#####. #.....# #.###.# #.###.# #.###.# #.....# .#####.'),
  caduta: sprite('..###.. ..###.. ....... #.###.# .#####. ..###.. ...#...'),
  cliche: sprite('...#... ...#... ..###.. ####### ..###.. ...#... ...#...'),
  piano: sprite('....### ....#.. ..###.. ..#.... ###.... #...... #######'),
  framm: sprite('....... .##.... .###.#. ..##.## .....## .##.... .##....'),
  fatto: sprite('....... ......# .....## #...##. ##.##.. .###... ..#....'),
  vietato: sprite('..###.. .#...#. #...#.# #..#..# #.#...# .#...#. ..###..')
});
function icona(n, x, y, o = {}) { stampaSprite(ICO[n] || ICO.ignoto, x + (7 * (o.k || 1) >> 1), y + 7 * (o.k || 1), o); }
