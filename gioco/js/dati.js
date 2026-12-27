'use strict';
/* SOTTO IL VETRO: dati di gioco. Nomi e descrizioni stanno in locale.js: qui solo id e numeri.
   Regola di stampa: si usano solo questi cinque colori, pieni. I mezzi toni si fanno a retino. */
/* gli inchiostri stanno in pixel.js */

/* ---------- caso, con semi separati per scopo ---------- */
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function makeRng(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
  f.pick = a => a[Math.floor(f() * a.length)];
  f.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return f;
}
const rngPer = (seed, ...k) => makeRng(hashStr(seed + ':' + k.join(':')));

const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

/* ---------- arena ---------- */
const W = 1280, H = 720, CELL = 40, COLS = 26, ROWS = 13;
const AX0 = 216, AY0 = 132, AX1 = AX0 + COLS * CELL, AY1 = AY0 + ROWS * CELL;

/* ---------- assi ---------- */
const ASSI = { ink: {}, carta: {}, piombo: {} };
const SOGLIE = [4, 7];

/* ---------- composizioni: sinergie fra tag. Ogni chiosa conta per il tag principale (a) e per l'eventuale secondario (b) ---------- */
const SINERGIE = [
  { id: 'autore', c: { ink: 2, carta: 1 } },
  { id: 'pesante', c: { piombo: 2, carta: 1 } },
  { id: 'corretta', c: { carta: 2, ink: 1 } },
  { id: 'errata', c: { ink: 1, piombo: 1, carta: 1 }, rischio: true }
];

/* ---------- Tipografia-Bottega: articoli che durano fino a fine atto ---------- */
const ARTICOLI = [
  { id: 'lucida', p: 6 },
  { id: 'fredda', p: 6 },
  { id: 'fresco', p: 5 },
  { id: 'antiriflesso', p: 5 }
];
const COSTO_PORTA = 2, RINCARO = [1, 2, 3.6]; // i prezzi salgono con l'atto: un banco intero non deve essere alla portata

/* ---------- chiose: potenziamenti della run (max 2 copie) ---------- */
const CHIOSE = [
  { id: 'penna', a: 'ink' },
  { id: 'macchia', a: 'ink' },
  { id: 'scia', a: 'ink' },
  { id: 'intinto', a: 'ink' },
  { id: 'capillare', a: 'ink' },
  { id: 'doppio', a: 'ink' },
  { id: 'assorbi', a: 'ink', b: 'carta' },
  { id: 'salasso', a: 'ink', b: 'piombo' },

  { id: 'risguardo', a: 'carta' },
  { id: 'filigrana', a: 'carta', b: 'ink' },
  { id: 'origami', a: 'carta', b: 'ink' },
  { id: 'quaderno', a: 'carta' },
  { id: 'piega', a: 'carta', b: 'piombo' },
  { id: 'segnalibro', a: 'carta' },
  { id: 'paravento', a: 'carta' },
  { id: 'margine', a: 'carta' },

  { id: 'corpo72', a: 'piombo', b: 'ink' },
  { id: 'contraccolpo', a: 'piombo', b: 'carta' },
  { id: 'fusione', a: 'piombo' },
  { id: 'interlinea', a: 'piombo' },
  { id: 'pesomorto', a: 'piombo' },
  { id: 'lega', a: 'piombo' },
  { id: 'caduta', a: 'piombo', b: 'carta' },
  { id: 'cliche', a: 'piombo' }
];
const chiosa = id => CHIOSE.find(c => c.id === id);

/* ---------- bozze: modificatori di stanza. rischio: la mappa ne segna la porta in vermiglio ---------- */
const BOZZE = {
  pulita: { f: 0, gr: .25 },
  cromatico: { f: 3, gr: 0.32 },
  pressione: { f: 3, gr: 0.40, rischio: true },
  fresco: { f: 3, gr: .32 },
  vapore: { f: 4, gr: 0.38, rischio: true },
  oscura: { f: 4, gr: 0.40, rischio: true }
};
const PREMI = Object.fromEntries(['ink', 'carta', 'piombo', 'colla', 'memoria', 'corte', 'bottega', 'boss'].map(k => [k, {}]));

/* ---------- reliquie della Corte ---------- */
const RELIQUIE = [
  { id: 'cieco' },
  { id: 'ossa' },
  { id: 'rovente' },
  { id: 'cuore' },
  { id: 'nome' }
];

/* ---------- righe incise: progressione permanente ---------- */
const RIGHE = [
  { id: 'occhio', c: [16] },
  { id: 'dedica', c: [22] },
  { id: 'ristampa', c: [14, 28] },
  { id: 'agoinciso', c: [30] },
  { id: 'punto', c: [40] },
  { id: 'telaio', c: [12, 24, 36] },
  { id: 'tasca', c: [16, 30] },
  { id: 'battito', c: [26] },
  { id: 'indice', c: [18] }
];

/* ---------- atti ---------- */
const ATTI = [
  { num: 'I', boss: 'torchio', piani: [1, 130], hp: 1, dmg: 1,
    pool: [['sgualcito', 1, 5], ['punzone', 1.4, 4], ['rullo', 2, 2], ['correttore', 1.6, 1.6]] },
  { num: 'II', boss: 'linotype', piani: [131, 265], hp: 1.6, dmg: 1.2,
    pool: [['sgualcito', 1, 4], ['punzone', 1.4, 4], ['rullo', 2, 3], ['correttore', 1.6, 2], ['timbro', 2.2, 3], ['compositore', 4.5, 1.4]] },
  { num: 'III', boss: 'rotativa', piani: [266, 400], hp: 2.2, dmg: 1.4,
    pool: [['sgualcito', 1, 3], ['punzone', 1.4, 4], ['rullo', 2, 3], ['correttore', 1.6, 2], ['timbro', 2.2, 3], ['cesoia', 1.8, 3.5], ['compositore', 4.5, 2]] }
];
const BOSS = {
  torchio: { hp: 560 }, // il duello si regola in torchio-config.js
  linotype: { hp: 1150 },
  rotativa: { hp: 1750 }
};

/* ---------- frammenti di memoria ---------- */
const MEMORIE = Array.from({ length: 12 }, () => ({}));

/* ---------- piante delle stanze: [colonna, riga, larghezza, altezza, tipo] ---------- */
const PIANTE = [
  [[5, 3, 2, 2, 'b'], [19, 3, 2, 2, 'b'], [5, 8, 2, 2, 'b'], [19, 8, 2, 2, 'b']],
  [[8, 5, 1, 3, 'b'], [17, 5, 1, 3, 'b'], [11, 4, 4, 2, 'v']],
  [[4, 3, 5, 1, 'b'], [17, 3, 5, 1, 'b'], [4, 9, 5, 1, 'b'], [17, 9, 5, 1, 'b']],
  [[6, 4, 3, 3, 'v'], [17, 4, 3, 3, 'v'], [12, 6, 2, 1, 'b']],
  [[10, 3, 1, 2, 'b'], [15, 3, 1, 2, 'b'], [4, 6, 3, 1, 'b'], [19, 6, 3, 1, 'b'], [11, 7, 4, 1, 'b']],
  [[3, 5, 4, 2, 'v'], [19, 5, 4, 2, 'v'], [9, 3, 2, 1, 'b'], [15, 3, 2, 1, 'b'], [9, 8, 2, 1, 'b'], [15, 8, 2, 1, 'b']],
  [[7, 3, 1, 4, 'b'], [12, 5, 2, 2, 'v'], [18, 6, 1, 4, 'b']],
  [[5, 6, 2, 2, 'b'], [10, 3, 2, 2, 'b'], [15, 6, 2, 2, 'b'], [20, 3, 2, 2, 'b']],
  [[2, 3, 3, 2, 'v'], [21, 8, 3, 2, 'v'], [9, 6, 3, 1, 'b'], [15, 4, 3, 1, 'b']]
];

/* ---------- testi: letti dal dizionario a ogni accesso, così il cambio di lingua è immediato.
   Non enumerabili: copiare un oggetto con {...o} non deve congelare una lingua ---------- */
function leggiDa(o, base, campi) { for (const c in campi) Object.defineProperty(o, c, { get: () => LOC.voce(base + '.' + campi[c]), configurable: true }); }
const ND = { n: 'n', d: 'd' }, NDM = { ...ND, m: 'm', e: 'e', em: 'em' }, NDE = { ...ND, e: 'e' }; // e, em: effetto e prezzo in poche parole, per tooltip e schede
for (const [L, g, c] of [[SINERGIE, 'sinergia', NDE], [ARTICOLI, 'articolo', NDM], [CHIOSE, 'chiosa', NDE], [RELIQUIE, 'reliquia', NDM], [RIGHE, 'riga', ND]]) for (const o of L) leggiDa(o, g + '.' + o.id, c);
for (const [D, g, c] of [[ASSI, 'asse', { nome: 'n', liv: 'liv' }], [BOZZE, 'bozza', { ...ND, b: 'b' }], [BOSS, 'boss', { n: 'n', s: 's', q: 'q' }], [PREMI, 'premio', { n: 'n' }]]) for (const k in D) leggiDa(D[k], g + '.' + k, c);
ATTI.forEach((o, i) => leggiDa(o, 'atto.' + i, { n: 'n' })); MEMORIE.forEach((o, i) => leggiDa(o, 'memoria.' + i, { 0: 0, 1: 1 }));
