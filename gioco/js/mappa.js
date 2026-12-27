'use strict';
/* Indice di piano: la mappa dell'atto, letta dal basso verso l'alto come la risalita.
   Ogni riga è un livello; le stanze stanno da sinistra a destra nello stesso ordine delle porte, la Bottega di lato.

   Mappa.nodi()              le stanze visibili, con la nebbia già applicata
   Mappa.legami(nodi)        le connessioni fra stanze visibili: { a, b, col }
   Mappa.compatta()          riquadro dell'HUD: 4 x 5 celle, con la stanza corrente sempre sulla riga di mezzo
   Mappa.stampa(nodi, o)     disegna connessioni e celle: o = { x, y, k, px, py, alto } ; k = scala
   La vista estesa è un foglio: UI.mappa() in interfaccia.js.

   Stati:  qui | visitata | vicina | lontana | saltata
   Nebbia: si vedono la strada fatta e le stanze del livello dopo. Il resto resta nascosto, salvo la Carta lucida (tutto)
           e la Riga "Indice inciso" (Bottega e boss). Il tipo di una stanza vicina si legge quando le porte si aprono. */

/* ---------- atlante: 7x7, a 1 bit più l'accento vermiglio. La sagoma sta nei 5x5 centrali: attorno c'è il bordo della cella ---------- */
const ICONE_MAPPA = {
  sicura: sprite(`.......  ...#...  ...#...  .#####.  ...#...  ...#...  .......`),  // croce sottile: Atrio, Corte
  scontro: sprite(`.......  .##.##.  ..###..  ...#...  ..###..  .##.##.  .......`), // due aghi incrociati
  bottega: sprite(`.......  ..###..  ..###..  ...#...  .#####.  .#####.  .......`), // timbro
  boss: sprite(`.......  .#.#.#.  .#.#.#.  .#####.  .#rrr#.  .#####.  .......`),    // corona della Macchina-Autore
  ignota: sprite(`.......  ..##...  ....#..  ...#...  .......  ...#...  .......`)
};
/* le porte usano le stesse sagome della mappa */
Object.assign(ICO, { corte: ICONE_MAPPA.sicura, bottega: ICONE_MAPPA.bottega, boss: ICONE_MAPPA.boss });

const Mappa = {
  /* cella 9, vuoto 3: passo 12 */
  hud: { x: 430, y: 1, w: 49, h: 61, px: 12, py: 12 },
  tipoDi: d => d.premioDi === 'boss' ? 'boss' : d.premioDi === 'corte' ? 'sicura' : d.premioDi === 'bottega' ? 'bottega' : 'scontro',
  pericolosa: d => !!(BOZZE[d.bozza] || {}).rischio,
  /* cosa resta in una stanza: premio, grani a terra, patto non stretto, articoli invenduti */
  residuo: R => !!R && !R.tut && R.vinta && !!(R.premio || R.grani.length || R.npc && !R.npc.bottega && !R.npc.fatto || R.slot && R.slot.some(s => !s.venduto && !art(s.id))),
  /* da chiamare prima di lasciare la stanza */
  lascia(R) { const run = G.run; run.resto = run.resto || {}; if (this.residuo(R)) run.resto[R.premioDi === 'bottega' ? 'b' : run.passo] = true; },
  allarme: R => !R.tut && !R.npc && faseCadenza(R) > 1,

  nodi() {
    const run = G.run, R = G.room, g = run.grafo, L = [], luc = art('lucida'), incisa = riga('indice') > 0, muta = rel('ossa'), inB = R.premioDi === 'bottega', passo = R.tut ? -1 : run.passo, aperte = R.porte.length > 0, vistaB = run.bottegaVista === run.atto, resto = run.resto || {};
    const metti = n => {
      const fatta = n.stato === 'qui' || n.stato === 'visitata', vic = n.stato === 'vicina';
      n.noto = fatta || luc || n.tipo === 'boss' && (incisa || vic) || n.tipo === 'bottega' && (incisa || vic && aperte) || vic && aperte && !muta;
      n.dett = fatta || n.noto && !muta; n.lucida = luc && !fatta; n.resto = n.stato === 'qui' ? this.residuo(R) : fatta && !!resto[n.id === 'b' ? 'b' : n.p]; if (n.noto || vic) L.push(n);
    };
    if (R.tut || run.atrio && run.atto === 0) metti({ id: 'a', p: -1, x: 1, tipo: 'sicura', stato: R.tut ? 'qui' : 'visitata', def: { premioDi: 'atrio', bozza: 'pulita' } });
    for (let p = 0; p <= PASSI; p++) {
      const col = p < PASSI ? g.col[p] : [{ premioDi: 'boss', bozza: 'pulita' }];
      col.forEach((def, i) => { const mia = p <= passo && (run.via[p] || 0) === i; metti({ id: p + '.' + i, p, x: col.length === 1 ? 1 : i, tipo: this.tipoDi(def), def, stato: mia ? p === passo && !inB ? 'qui' : 'visitata' : p === passo + 1 ? 'vicina' : p > passo ? 'lontana' : 'saltata' }); });
      if (p === g.bottega) metti({ id: 'b', p, x: 3, tipo: 'bottega', def: { premioDi: 'bottega', bozza: 'pulita' }, stato: inB ? 'qui' : vistaB ? 'visitata' : p === passo ? 'vicina' : p > passo ? 'lontana' : 'saltata' });
    }
    return L;
  },
  qui: L => L.find(n => n.stato === 'qui'),
  /* stanze del percorso già finite, boss compreso; la Bottega è facoltativa e non conta */
  completate() { const R = G.room; return R.tut ? 0 : G.run.passo + (R.vinta ? 1 : 0); },

  /* il vermiglio va solo alla porta verso una Bozza pericolosa e a quella da cui si è entrati, se la Cadenza è in allarme */
  legami(L) {
    const R = G.room, q = this.qui(L), E = [], fatte = L.filter(n => n.stato === 'visitata' || n === q).sort((a, b) => a.p - b.p || a.x - b.x), aperte = R.porte.length > 0; for (const n of L) n.porta = 0;
    /* la Bottega viene dopo la stanza del suo livello */
    fatte.sort((a, b) => a.p - b.p || (a.id === 'b') - (b.id === 'b'));
    for (let i = 1; i < fatte.length; i++) E.push({ a: fatte[i - 1], b: fatte[i], col: fatte[i] === q && this.allarme(R) ? C.r : C.k });
    if (this.allarme(R)) q.porta = C.r;
    for (const n of L) if (n.stato === 'vicina') { const r = n.dett && this.pericolosa(n.def); E.push({ a: q, b: n, col: r ? C.r : aperte ? C.k : C.g }); if (r) n.porta = C.r; }
    if (art('lucida')) for (const a of L) for (const b of L) if (a.stato !== 'saltata' && a.p > q.p && a.id !== 'b' && (b.p === a.p + 1 && b.id !== 'b' || b.p === a.p && b.id === 'b' && a.x === 2)) E.push({ a, b, col: C.g });
    const ordine = [C.g, C.k, C.r]; return E.sort((a, b) => ordine.indexOf(a.col) - ordine.indexOf(b.col));
  },

  /* una cella. Bordo: pieno = nota, tratteggiato = vicina, ardesia = svelata dalla Carta lucida, con l'angolo piegato */
  cella(n, x, y, k = 1, fuoco = false) {
    const c = 9 * k, S = n.stato, fatta = S === 'qui' || S === 'visitata';
    if (fuoco) { box(x - 3, y - 3, c + 6, c + 6, C.k); box(x - 1, y - 1, c + 2, c + 2, C.w); } else if (S === 'qui') box(x - 1, y - 1, c + 2, c + 2, C.k);
    box(x, y, c, c, S === 'visitata' ? C.i : C.w, fatta ? C.k : S === 'vicina' ? (a, b) => (a + b) % 4 < 3 ? C.g : C.w : C.g);
    if (n.tipo === 'boss' && n.noto) box(x + 1, y + 1, c - 2, c - 2, null, k > 1 ? C.k : 0);
    stampaSprite(ICONE_MAPPA[n.noto ? n.tipo : 'ignota'], x + k + (7 * k >> 1), y + 8 * k, { k, t: S === 'saltata' ? TINTE.grigio : TINTE.norm });
    if (n.lucida) for (let i = 0; i < 3 * k; i++) box(x + c - 3 * k + i, y + i, 3 * k - i, 1, i === 0 ? C.k : (a, b) => a - (x + c - 3 * k) === b - y ? C.k : C.w);
    if (n.porta) box(x + 3 * k, y + c - 1, 3 * k, 1 + (k > 1), n.porta);
    if (n.resto) { box(x + c - 1, y + 3 * k, 3, 3 * k, C.w); box(x + c, y + 3 * k, 2, 3 * k, C.k); }
    if (S === 'qui' && k === 1 && !fuoco && pulsa(2)) { for (const [a, b] of [[-1, -1], [c, -1], [-1, c], [c, c]]) pt(x + a, y + b, C.w); }
  },
  stampa(L, o) {
    const k = o.k || 1, c = 9 * k, pos = n => [o.x + n.x * o.px, o.y + (o.alto - n.p) * o.py];
    for (const { a, b, col } of this.legami(L)) {
      const [ax, ay] = pos(a), [bx, by] = pos(b), m = c >> 1; if (a.p === b.p) { box(ax + c, ay + m, bx - ax - c, 1, col); continue; }
      const yb = by + c + (o.py - c >> 1), xa = ax + m, xb = bx + m; box(xa, yb, 1, ay - yb, col); box(Math.min(xa, xb), yb, Math.abs(xb - xa) + 1, 1, col); box(xb, by + c, 1, yb - by - c, col);
    }
    for (const n of L) this.cella(n, ...pos(n), k, o.fuoco && o.fuoco(n));
  },

  /* riquadro dell'HUD. Se qualcosa si muove lì sotto resta solo il segno, senza fondo */
  compatta() {
    const h = this.hud, R = G.room, L = this.nodi(), q = this.qui(L), sotto = o => { const x = o.x * ZOOM, y = o.y * ZOOM; return x > h.x - 6 && y < h.y + h.h + 14 && y > 23; }, libera = !(sotto(G.p) || R.nem.some(sotto) || R.proj.some(sotto) || R.grani.some(sotto) || R.spawn.some(sotto));
    if (libera) box(h.x, h.y, h.w, h.h, C.w, C.k); ritaglia(h.x + 1, h.y + 1, h.w - 2, h.h - 2); this.stampa(L, { x: h.x + 2, y: h.y + 2, k: 1, px: h.px, py: h.py, alto: q.p + 2 }); tutto();
  },

  /* ---------- testi della stanza scelta ---------- */
  descrivi(n) {
    const t = LOC.t.bind(LOC), d = n.def, tipo = t('mappa.' + n.tipo); if (!n.noto) return { n: t('mappa.ignota'), s: t('mappa.s_' + n.stato), b: '', d: t(rel('ossa') ? 'mappa.muta' : 'mappa.nebbia'), pr: '' };
    const B = BOZZE[d.bozza], boss = n.tipo === 'boss' ? BOSS[ATTI[G.run.atto].boss] : null, sc = n.tipo === 'scontro';
    return { n: d.premioDi === 'atrio' ? t('hud.atrio') : boss ? boss.n : d.premioDi === 'corte' ? t('hud.corte') : tipo, s: t('mappa.s_' + n.stato), b: sc ? n.dett ? t('mappa.bozza', { n: B.n }) : t('mappa.bozza', { n: '?' }) : '', d: sc ? n.dett ? B.d : t('mappa.muta') : boss ? boss.s : d.premioDi === 'atrio' ? t('hud.prova') : d.premioDi === 'corte' ? t('hud.corteD') : t('bottega.d'), pr: sc && n.dett ? d.premioDi : '', rosso: sc && n.dett && this.pericolosa(d) };
  }
};
