'use strict';
/* Atlante delle icone dei comandi: tasti, mouse e controller, stampati a 1px come il resto.
   Ogni icona si compone una volta sola in uno sprite {w, h, d} e resta in memoria finché non cambiano lingua o controller.
   Alte 12 pixel; stampate a y - 2 si allineano a una riga di testo che parte da y.

   Glifi.di(codice)              lo sprite di un codice ('KeyE', 'Mouse0', 'Pad0', 'StickLU', 'PadCroce', 'StickL')
   InputGlyph(azione, opzioni)   l'icona del comando attuale di un'azione, per il dispositivo in uso
     opzioni: { dispositivo, posto, stato: 'attivo' | 'inverso' | 'ascolto' | 'conflitto' }
     restituisce { codice, w, h, disegna(x, y) }
   pezzi(chiave, parametri)      testo tradotto con icone in mezzo; si stampa con stampaPezzi */
const MINI = {
  A: sprite('.###. #...# ##### #...# #...#'), B: sprite('####. #...# ####. #...# ####.'), X: sprite('#...# .#.#. ..#.. .#.#. #...#'), Y: sprite('#...# .#.#. ..#.. ..#.. ..#..'), L: sprite('.#... .#... .#... .#... .####'), R: sprite('####. #...# ####. #..#. #...#'),
  croce: sprite('#...# .#.#. ..#.. .#.#. #...#'), cerchio: sprite('.###. #...# #...# #...# .###.'), quadro: sprite('##### #...# #...# #...# #####'), triangolo: sprite('..#.. ..#.. .#.#. .#.#. #####'),
  U: sprite('..... ..#.. .###. ##### .....'), D: sprite('..... ##### .###. ..#.. .....'), SX: sprite('...#. ..##. .###. ..##. ...#.'), DX: sprite('.#... .##.. .###. .##.. .#...'), 4: sprite('#.# #.# ### ..# ..#'), 5: sprite('### #.. ### ..# ###')
};
const TONDO = sprite('...#####... ..#wwwww#.. .#wwwwwww#. #wwwwwwwww# #wwwwwwwww# #wwwwwwwww# #wwwwwwwww# #wwwwwwwww# .#wwwwwww#. ..#wwwww#.. ...#####...');
const TOPO = sprite('..#######.. .#www#www#. #wwww#wwww# #wwww#wwww# #wwww#wwww# ########### #wwwwwwwww# #wwwwwwwww# #wwwwwwwww# #wwwwwwwww# .#wwwwwww#. ..#######..');
const ROSSO = [0, 5, 5, 3, 4, 5, 3, 5];
const FRECCIA = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'SX', ArrowRight: 'DX' }, VERSO = { U: 'U', D: 'D', L: 'SX', R: 'DX' };

const Glifi = {
  cassa: new Map(), compone: false, H: 12,
  vuota() { this.cassa.clear(); },
  di(c) { const k = `${LOC.lingua}|${InputManager.famiglia}|${c}`; let s = this.cassa.get(k); if (!s) this.cassa.set(k, s = this.fai(c)); return s; },
  stampa(s, x, y, t) { stampaSprite(s, x + (s.w >> 1), y + s.h, t ? { t } : {}); },

  /* compone su un foglio a parte e ritaglia */
  su(w, fn) {
    const f0 = foglio, r0 = R0, m0 = M; foglio = new Uint8Array(PW * PH); tutto(); identita(); this.compone = true; fn(); this.compone = false; const d = new Uint8Array(w * this.H);
    for (let y = 0; y < this.H; y++) d.set(foglio.subarray(y * PW, y * PW + w), y * w); foglio = f0; R0 = r0; M = m0; return { w, h: this.H, d };
  },
  metti(s, x, y) { stampaSprite(s, x + (s.w >> 1), y + s.h); },
  /* tasto: angoli smussati, bordo basso doppio */
  tasto(w, dentro) { return this.su(w, () => { box(1, 0, w - 2, 12, C.k); box(0, 1, w, 10, C.k); box(1, 1, w - 2, 9, C.w); dentro(); }); },
  /* pastiglia: Start, Select, L3, R3 */
  pastiglia(s) { const w = Math.max(13, largo(s) + 8); return this.su(w, () => { for (let j = 0; j < 11; j++) { const t = Math.max(0, 3 - j, j - 7); riga1(t, w - t, j, C.k); if (j && j < 10) riga1(t + 1, w - t - 1, j, C.w); } testo(s, 4 + (w - 8 - largo(s) >> 1), 2, C.k); }); },
  /* dorsale: spigolo esterno tagliato; il grilletto ha il taglio più lungo e la base doppia */
  dorsale(s, destra, grilletto) {
    const c = grilletto ? 5 : 2, w = largo(s) + 6 + (grilletto ? 2 : 0);
    return this.su(w, () => { for (let j = 0; j < 11; j++) { const t = Math.max(0, c - j), a = destra ? 0 : t, b = w - (destra ? t : 0); riga1(a, b, j, C.k); if (j && j < 10) riga1(a + 1, b - 1, j, C.w); } if (grilletto) riga1(1, w - 1, 11, C.k); testo(s, destra ? 3 : w - 3 - largo(s), 2, C.k); });
  },
  croce(v) { return this.su(11, () => { box(3, 0, 5, 11, C.k); box(0, 3, 11, 5, C.k); box(4, 1, 3, 9, C.w); box(1, 4, 9, 3, C.w); if (v === undefined) box(5, 5, 1, 1, C.k); else box(...[[4, 1], [4, 7], [1, 4], [7, 4]][v], 3, 3, C.k); }); },
  leva(l, v) { return this.su(v ? 17 : 11, () => { this.metti(TONDO, 0, 0); this.metti(MINI[l], 3, 3); if (v) this.metti(MINI[VERSO[v]], 12, 3); }); },
  topo(n) { return this.su(11, () => { this.metti(TOPO, 0, 0); if (n === 0) { box(2, 1, 3, 4, C.k); box(1, 2, 1, 3, C.k); } else if (n === 2) { box(6, 1, 3, 4, C.k); box(9, 2, 1, 3, C.k); } else if (n === 1) { box(2, 1, 7, 4, C.w); box(4, 1, 3, 4, C.k); } else this.metti(MINI[n + 1], 4, 6); }); },

  fai(c) {
    if (c === 'PadCroce') return this.croce(); if (c.startsWith('Stick')) return this.leva(c[5], c[6]);
    const p = /^Pad(\d+)$/.exec(c); if (p) { const n = +p[1], s = FAMIGLIE[InputManager.famiglia][n]; if (n > 11 && n < 16) return this.croce(n - 12); if (!s) return this.pastiglia(n === 16 ? 'HOME' : String(n)); if (n < 4) return this.su(11, () => { this.metti(TONDO, 0, 0); this.metti(MINI[s], 3, 3); }); return n < 8 ? this.dorsale(s, n % 2 === 1, n > 5) : this.pastiglia(s); }
    const m = /^Mouse(\d)$/.exec(c); if (m) return this.topo(+m[1]); if (FRECCIA[c]) return this.tasto(11, () => this.metti(MINI[FRECCIA[c]], 3, 3));
    const s = InputManager.nome(c).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), l = largo(s), w = Math.max(11, l + 6); return this.tasto(w, () => testo(s, w - l >> 1, 2, C.k));
  }
};

function InputGlyph(azione, o = {}) {
  const d = o.dispositivo || InputManager.activeDevice, codice = o.posto === undefined ? InputManager.scelti(azione, d)[0] || null : InputManager.strato(d)[azione][o.posto], s = codice ? Glifi.di(codice) : null, ST = o.stato, urto = ST === 'conflitto' ? 8 : 0;
  const w = ST === 'ascolto' ? 25 : (s ? s.w : largo('-')) + urto;
  return { codice, w, h: Glifi.H, disegna(x, y) {
    if (ST === 'ascolto') { const f = Math.floor(performance.now() / 300) % 2, r = (a, b) => (a + b + f * 2) % 4 < 2 ? C.r : 0; box(x, y, w, 12, C.w, r); testo('...', x + 9, y + 2, C.r); return; }
    if (!s) { testo('-', x, y + 2, ST === 'inverso' ? C.w : C.g); return; }
    Glifi.stampa(s, x, y, ST === 'attivo' || urto ? ROSSO : ST === 'inverso' ? TINTE.negativo : null); if (urto) { box(x + s.w + 1, y, 7, 11, C.r); testo('!', x + s.w + 4, y + 2, C.w); }
  } };
}
/* un codice qualunque come pezzo di frase */
const glifoCodice = c => { const s = Glifi.di(c); return { codice: c, w: s.w, h: s.h, disegna: (x, y, t) => Glifi.stampa(s, x, y, t) }; };
/* tutti i comandi di un'azione, separati da "o", finché entrano in w */
function glifiAzione(a, w = 999) { const L = InputManager.scelti(a).map(glifoCodice); if (!L.length) return [LOC.t('tasti.nessuno')]; const unisci = q => q.flatMap((g, i) => i ? [LOC.t('tasti.o'), g] : [g]); while (L.length > 1 && largoPezzi(unisci(L)) > w) L.pop(); return unisci(L); }
function glifiMovimento() { return InputManager.movimento().flatMap((g, i) => [...(i ? [LOC.t('tasti.o')] : []), ...g.map(glifoCodice)]); }
/* l'icona di un'azione dentro una frase; senza comandi, il testo che lo dice */
const glifoFrase = a => { const g = InputGlyph(a); return g.codice ? g : LOC.t('tasti.nessuno'); };
function pezzi(k, p = {}) { return LOC.t(k).split(/(\{\w+\})/).filter(Boolean).map(s => { const m = /^\{(\w+)\}$/.exec(s); return m && p[m[1]] !== undefined ? typeof p[m[1]] === 'object' ? p[m[1]] : String(p[m[1]]) : s; }); }
/* fra testo e icona uno spazio di 2 pixel; il testo conta gli spazi in coda, che largo() accorcia */
const passoPezzo = q => typeof q === 'string' ? largo(q) + 1 : q.w + 1;
const largoPezzi = L => L.reduce((n, q) => n + passoPezzo(q), -1);
function stampaPezzi(L, x, y, col = C.k, o = {}) { if (o.al === 'r') x -= largoPezzi(L); else if (o.al === 'c') x -= largoPezzi(L) >> 1; for (const q of L) { if (typeof q === 'string') { if (q.trim()) testo(q, x, y, col); } else q.disegna(x, y - 2); x += passoPezzo(q); } }
