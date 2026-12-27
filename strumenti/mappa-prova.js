/* Prove della mappa, da incollare in console: ProvaMappa(). Centraggio, nebbia, Carta lucida, connessioni, comandi, lingue. */
window.ProvaMappa = () => {
  const E = [], ok = (n, v, x = '') => E.push((v ? 'OK  ' : 'NO  ') + n + (x !== '' ? '  [' + x + ']' : '')), p0 = JSON.stringify(profilo), s0 = window.salva, l0 = LOC.lingua, modo0 = In.modo; window.salva = () => { };
  const run = (seed, atto = 0) => { profilo.tutorial = true; profilo.righe = {}; ui.innerHTML = ''; UI.aperto = null; G.trans = null; timbri = []; nuovaRun(seed); G.run.atto = atto; G.run.grafo = grafoAtto(seed, atto); creaStanza(G.run.grafo.col[0][0]); G.stato = 'gioco'; };
  const vinci = () => { const R = G.room; R.nem = []; R.spawn = []; R.onde = []; R.premio = null; if (!R.vinta || !R.porte.length) { R.vinta = true; apriPorte(); } }, entra = d => { entraPorta(d); G.trans.ok = true; G.trans.fatto(); G.trans = null; G.stato = 'gioco'; };
  const tasto = c => document.body.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true, cancelable: true })), rosso = L => Mappa.legami(L).filter(e => e.col === C.r);
  try {
    LOC.imposta('it'); InputManager.ripristina(); In.modo = 'tasti';
    // 40 semi x 3 atti, tutto l'atto a piedi, con e senza Bottega
    let centro = 0, nebbia = 0, chiuse = 0, aperte = 0, ordine = 0, rossi = 0, conta0 = 0, isolate = 0, passi = 0, fuori = 0, bott = 0;
    for (let s = 1; s <= 40; s++) for (let a = 0; a < 3; a++) {
      run(s * 97, a); const r = makeRng(s); for (let giro = 0; giro < 9; giro++) {
        passi++; const R = G.room; for (const fase of [0, 1]) {
          if (fase) { if (R.premioDi === 'boss') break; vinci(); } const L = Mappa.nodi(), q = Mappa.qui(L), vic = L.filter(n => n.stato === 'vicina'), h = Mappa.hud;
          foglio.fill(0); Mappa.compatta(); const cx = h.x + 2 + q.x * h.px, cy = h.y + 2 + 2 * h.py; if (L.filter(n => n.stato === 'qui').length !== 1 || cy + 4 !== h.y + (h.h >> 1) || foglio[(cy + 1) * PW + cx + 1] !== C.w || foglio[(cy + 1) * PW + cx - 1] !== C.k && cx > h.x + 2) centro++;
          for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (foglio[y * PW + x] && (x < h.x || x >= h.x + h.w || y < h.y || y >= h.y + h.h)) fuori++;
          if (L.some(n => n.stato === 'lontana' || n.stato === 'saltata')) nebbia++;
          if (!R.npc && !fase && vic.some(n => n.noto && n.tipo !== 'boss')) chiuse++; if (fase && vic.some(n => !n.noto)) aperte++;
          const l = Mappa.legami(L); if (L.some(n => n !== q && !l.some(e => e.a === n || e.b === n))) isolate++;
          if (fase) { const porte = R.porte.map(d => d.premioDi).join(), sulla = vic.slice().sort((a, b) => a.x - b.x).map(n => n.def.premioDi).join(); if (porte !== sulla) ordine++; if (rosso(L).map(e => e.b.def.bozza).sort().join() !== R.porte.filter(d => BOZZE[d.bozza].rischio).map(d => d.bozza).sort().join()) rossi++; if (Mappa.completate() !== G.run.passo + 1) conta0++; }
        }
        if (R.premioDi === 'boss') break; const b = R.porte.find(d => d.premioDi === 'bottega'); if (b && s % 2) { bott++; entra(b); } else entra(R.porte[r.int(0, R.porte.length - 1 - (b ? 1 : 0))]);
      }
    }
    ok('Centraggio: la stanza corrente è sempre nella riga di mezzo', !centro, passi + ' stanze, ' + bott + ' Botteghe'); ok('Niente esce dal riquadro', !fuori); ok('Nebbia: nessuna stanza lontana o saltata', !nebbia); ok('A porte chiuse le vicine sono ignote', !chiuse); ok('A porte aperte il tipo si legge', !aperte); ok('Stesso ordine delle porte', !ordine); ok('Vermiglio solo verso Bozze pericolose', !rossi); ok('Ogni stanza visibile è collegata', !isolate); ok('Conteggio delle completate', !conta0);
    // Carta lucida, Indice inciso, Colla della Gilda
    run(41625); const n0 = Mappa.nodi().length; G.run.articoli.lucida = true; const L1 = Mappa.nodi(); ok('Carta lucida: tutte le stanze, tutti i tipi', n0 < L1.length && L1.length === G.run.grafo.col.flat().length + 2 && L1.every(n => n.noto) && ['bottega', 'boss'].every(k => L1.some(n => n.tipo === k)) && L1.filter(n => n.stato !== 'qui').every(n => n.lucida), n0 + ' > ' + L1.length);
    const senza = new Uint8Array(PW * PH); foglio.fill(0); const nn = L1.find(n => n.p === 2); Mappa.cella({ ...nn, lucida: false }, 20, 20, 1); senza.set(foglio); foglio.fill(0); Mappa.cella(nn, 20, 20, 1); ok('Carta lucida: l’angolo piegato si vede', senza.some((v, i) => v !== foglio[i]));
    cambiaAtto(); ok('A fine atto la nebbia torna', !art('lucida') && !Mappa.nodi().some(n => n.stato === 'lontana'));
    run(41625); profilo.righe = { indice: 1 }; const L2 = Mappa.nodi().filter(n => n.stato === 'lontana').map(n => n.tipo).sort().join(); ok('Indice inciso: solo Bottega e boss', L2 === 'boss,bottega', L2); profilo.righe = {};
    run(41625); G.run.reliquie = ['ossa']; vinci(); ok('Colla della Gilda: le vicine restano ignote', Mappa.nodi().filter(n => n.stato === 'vicina' && n.tipo !== 'bottega').every(n => !n.noto)); G.run.articoli.lucida = true; ok('...la Carta lucida svela il tipo, non la Bozza', Mappa.nodi().filter(n => n.stato === 'vicina').every(n => n.noto && !n.dett) && !rosso(Mappa.nodi()).length);
    // Cadenza, residui, Atrio
    run(41625); vinci(); entra(G.room.porte[0]); G.room.sat = .5; const c1 = rosso(Mappa.nodi()).length; G.room.sat = .9; const c2 = rosso(Mappa.nodi()); ok('Cadenza in allarme: rossa solo la porta della stanza corrente', c1 === 0 && c2.length === 1 && c2[0].b.stato === 'qui');
    run(41625); while (!G.room.porte.some(d => d.premioDi === 'bottega')) { vinci(); const b = G.room.porte.find(d => d.premioDi === 'bottega'); if (b) break; entra(G.room.porte[0]); } entra(G.room.porte.find(d => d.premioDi === 'bottega')); const r1 = Mappa.qui(Mappa.nodi()).resto; entra(G.room.porte[0]); const r2 = Mappa.nodi().find(n => n.id === 'b'); ok('Bottega non esaurita: il segno resta', r1 && r2.stato === 'visitata' && r2.resto);
    run(41625); creaStanza({ tut: true, premioDi: 'ink', bozza: 'pulita' }); const a1 = Mappa.nodi(); G.room.porte = [{ ...G.run.grafo.col[0][0], i: 0 }]; entra(G.room.porte[0]); const a2 = Mappa.nodi(); ok('Atrio: corrente nella prova, poi visitato', Mappa.qui(a1).id === 'a' && a2.find(n => n.id === 'a').stato === 'visitata' && Mappa.qui(a2).p === 0);
    // comandi
    run(41625); G.t = 0; tasto('Tab'); const m1 = !!ui.querySelector('.mappa') && G.stato === 'pausa', f = document.activeElement.dataset.n; const t0 = G.room.t; for (let i = 0; i < 30; i++) passo(1 / 60); ok('Tab apre la mappa e ferma il gioco, fuoco sulla stanza corrente', m1 && f === '0.0' && G.room.t === t0); blocco0 = 0; tasto('Tab'); ok('Tab la chiude', G.stato === 'gioco' && !UI.aperto); tasto('Tab'); blocco0 = 0; tasto('Escape'); ok('Esc la chiude', G.stato === 'gioco' && !UI.aperto);
    InputManager.assegna('floorMap', 0, 'KeyN'); tasto('Tab'); const no = !UI.aperto; tasto('KeyN'); ok('Riassegnata: vale il tasto nuovo', no && !!ui.querySelector('.mappa') && InputGlyph('floorMap').codice === 'KeyN'); blocco0 = 0; tasto('KeyN'); InputManager.ripristina();
    UI.pausa(); blocco0 = 0; ui.querySelector('[data-a=m]').click(); const m2 = !!ui.querySelector('.mappa'); blocco0 = 0; tasto('Escape'); ok('Dalla pausa si apre, Esc torna alla pausa', m2 && !!ui.querySelector('[data-a=m]') && G.stato === 'pausa'); blocco0 = 0; tasto('Escape');
    // lingue e icone
    const chiavi = o => Object.keys(o).sort().join(); ok('Stesse chiavi in italiano e inglese', chiavi(LOCALE.it.mappa) === chiavi(LOCALE.en.mappa)); LOC.imposta('it'); const d1 = Mappa.descrivi(Mappa.nodi()[0]).s; LOC.imposta('en'); ok('Cambio lingua immediato', d1 === 'Sei qui' && Mappa.descrivi(Mappa.nodi()[0]).s === 'You are here');
    const D = Object.values(ICONE_MAPPA).map(s => [...s.d]), diff = Math.min(...D.flatMap((a, i) => D.slice(i + 1).map(b => a.reduce((n, v, j) => n + (!!v !== !!b[j]), 0)))); ok('Icone: sagome distinte, dentro il 5x5 centrale', diff >= 6 && D.every(d => d.every((v, i) => !v || i % 7 > 0 && i % 7 < 6 && i > 6 && i < 42)), 'almeno ' + diff + ' pixel di differenza');
  } catch (x) { ok('Eccezione', false, x.stack); }
  window.salva = s0; profilo = JSON.parse(p0); InputManager.carica(profilo.opz.tasti, profilo.opz.pad, profilo.opz.zone); In.modo = modo0; LOC.imposta(l0); G.run = null; G.room = null; UI.titolo(); return E;
};
