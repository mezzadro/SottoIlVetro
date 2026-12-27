/* Verifica delle regole v1.1. Da caricare nella pagina del gioco: poi Verifica() restituisce l'elenco delle prove.
   Misura effetti (danni, proiettili fermati, tempi), non soltanto le variabili. Il profilo salvato viene ripristinato. */
window.Verifica = () => {
  const esiti = [], ok = (n, v, x = '') => esiti.push((v ? 'OK  ' : 'NO  ') + n + (x !== '' ? '  [' + x + ']' : '')), salvato = JSON.stringify(profilo), rnd = Math.random;
  const via = (ch = [], stanza = { premioDi: 'ink', bozza: 'pulita' }, art = [], seed = 1) => { UI.aperto = null; ui.innerHTML = ''; profilo.tutorial = true; profilo.righe = {}; profilo.grani = 0; G.trans = null; G.stop = 0; timbri = []; nuovaRun(seed); ch.forEach(c => prendiChiosa(c, true)); art.forEach(a => G.run.articoli[a] = true); calcola(); creaStanza(stanza); G.stato = 'gioco'; const R = G.room; R.onde = []; R.prossima = null; R.primaOnda = 99; R.ost = []; R.gru = []; return R; };
  const bersaglio = (dx = 60, hp = 500, tipo = 'manichino') => { const e = nemico(tipo, G.p.x + dx, G.p.y); e.hp = e.max = hp; e.st = 'cammina'; e.cd = 99; G.room.nem.push(e); return e; };
  const gira = s => { for (let i = 0; i < s * 60; i++) { G.stop = 0; G.p.hp = G.p.max; passo(1 / 60); } }, colpo = e => { In.modo = 'mouse'; In.ax = e.x; In.ay = e.y - 10; In.attB = .1; };
  Math.random = () => .5; // niente critici a caso
  try {
    // --- composizioni
    const T = { autore: ['assorbi', 'intinto'], pesante: ['contraccolpo', 'fusione'], corretta: ['margine', 'filigrana'], errata: ['penna', 'piega'] };
    for (const id in T) { via(T[id]); const tutte = sin(id); via([T[id][0]]); ok(`${id}: si accende con ${T[id].join(' + ')}, non con la prima sola`, tutte && !sin(id)); }
    let R = via(['penna', 'intinto', 'segnalibro']), e = bersaglio(); G.p.y = AY0 + 300; e.y = G.p.y; colpo(e); gira(.2); const tr1 = R.zone.filter(z => z.k === 'autore').length, h0 = e.hp; G.p.vx = 0; In.x = 1; In.scattoB = .1; passo(1 / 60); In.x = 0; gira(.5);
    ok('Sanguinamento: il colpo lascia tracce, lo scatto le fa esplodere', tr1 > 0 && !R.zone.some(z => z.k === 'autore') && h0 - e.hp >= 15, `${tr1} tracce, ${Math.round(h0 - e.hp)} danni`);
    const barriera = ch => { R = via(ch); e = bersaglio(200, 500, 'punzone'); e.y = G.p.y = AY0 + 300; ferisci(e, 1, { dir: true, stun: 1, ang: 0 }); spara(e.x + 120, e.y, Math.PI, 300, 5, 'punzone'); gira(.6); return R.proj.length; };
    ok('Impaginazione: la cornice ferma il proiettile', barriera(['contraccolpo', 'fusione']) === 0 && barriera(['contraccolpo']) === 1);
    const eredita = ch => { R = via(ch); e = bersaglio(200); ferisci(e, 1, { dir: true, crit: true, blo: 2 }); const h = e.hp; evoca(e, 10, { ang: 0 }); return [h - e.hp, e.blo]; }; const a = eredita(['margine', 'filigrana']), b = eredita(['margine']);
    ok('Bozza Corretta: l’evocazione eredita critico e macchie', a[0] === 20 && a[1] > 0 && b[0] === 10 && !b[1], `${a} contro ${b}`);
    const errata = (ch, sat) => { R = via(ch); R.sat = sat; e = bersaglio(200, 500, 'punzone'); return ferisci(e, 100, { ang: 0 }); }, cad = (ch, ar = []) => { R = via(ch, undefined, ar); const s = R.sat; gira(1); return R.sat - s; };
    ok('Stampa Errata: +35% in Refuso, niente sotto metà Cadenza', Math.abs(errata(['penna', 'piega'], .6) - 135) < .01 && errata(['penna', 'piega'], .2) === 100 && errata(['penna'], .6) === 100); const c0 = cad([]);
    ok('Stampa Errata: Cadenza +15%', Math.abs(cad(['penna', 'piega']) / c0 - 1.15) < .005, (cad(['penna', 'piega']) / c0).toFixed(3));
    via(['penna', 'piega']); annuncia([{ a: 'COMPOSIZIONE', b: 'prova', sin: 'errata' }]); ok('Segnale: timbro e lampo nella colonna', timbri.length === 1 && G.run.lampoSin.id === 'errata');
    // --- articoli
    ok('Pressa a freddo: Cadenza -35%', Math.abs(cad([], ['fredda']) / c0 - .65) < .005); via([], undefined, ['fredda']); e = bersaglio(); ok('Pressa a freddo: impatto -20%', Math.abs(ferisci(e, 100, { dir: true, ang: 0 }) - 80) < .01);
    via(); const v0 = S.vel; via([], undefined, ['lucida']); ok('Carta lucida: velocità +10%', Math.abs(S.vel / v0 - 1.1) < .001);
    creaStanza({ premioDi: 'ink', bozza: 'pulita' }); R = G.room; const pre = R.prossima.map(s => [s.tipo, s.x, s.y].join()).join(' '); G.p.x = AX0 + 5; lanciaOnda(R); const sp = R.spawn.map(s => [s.tipo, s.x, s.y].join()); ok('Carta lucida: le ondate nascono dove mostrato', sp.filter(s => pre.includes(s)).length >= sp.length - 1, `${sp.length} nemici`);
    R = via([], undefined, ['fresco']); e = bersaglio(200); ferisci(e, 10, { dir: true, ang: 0 }); const h1 = e.hp; gira(.5); ok('Inchiostro fresco: secondo morso da 5', Math.abs(h1 - e.hp - 5) < .01);
    G.run.grani = 3; entraPorta(G.run.grafo.col[1][0]); const g1 = G.run.grani; gira(1.5); entraPorta(G.run.grafo.col[2][0]); ok('Inchiostro fresco: porta 2 grani, senza grani si secca', g1 === 1 && !art('fresco') && G.run.grani === 1); G.trans = null;
    const vetro = () => { const h = G.p.hp = 100; G.p.inv = 0; G.p.dash = 0; spara(G.p.x + 40, G.p.y - 10, Math.PI, 300, 7, 'punzone'); for (let i = 0; i < 20; i++) { G.stop = 0; passo(1 / 60); } return h - G.p.hp; };
    R = via([], { premioDi: 'ink', bozza: 'cromatico' }, ['antiriflesso']); G.t = Math.ceil(G.t / 1.9) * 1.9 + .01; const v1 = vetro(); G.t = Math.ceil(G.t / 1.9) * 1.9 + .01; const v2 = vetro(); creaStanza({ premioDi: 'ink', bozza: 'cromatico' }); ok('Vetro antiriflesso: annulla il primo colpo, non il secondo, torna nella stanza dopo', v1 === 0 && v2 > 0 && G.room.vetro, `${v1}, ${v2.toFixed(1)}`);
    // --- bottega
    R = via([], { premioDi: 'bottega', bozza: 'pulita' }); const s = R.slot[0], ids = new Set(R.slot.map(s => s.id)); G.run.grani = s.p - 1; const no = compra(s); G.run.grani = s.p + 3; const si = compra(s), di = compra(s); ok('Bottega: 3 articoli diversi, rifiuta senza grani, scala il prezzo, non vende due volte', ids.size === 3 && !no && si && !di && G.run.grani === 3 && art(s.id));
    let uno = 0, sorpassi = 0; const visti = new Set(); for (let seed = 1; seed <= 300; seed++) for (let at = 0; at < 3; at++) { nuovaRun(seed); G.run.atto = at; G.run.grafo = grafoAtto(seed, at); let n = 0; for (let k = 0; k < PASSI; k++) { G.run.passo = k; G.room = { premioDi: 'ink' }; apriPorte(); if (G.room.porte.some(d => d.premioDi === 'bottega')) { n++; G.run.bottegaVista = at; } if (G.room.porte.length > 4) sorpassi++; } if (n === 1) uno++; }
    ok('Bottega: esattamente una per atto', uno === 900 && !sorpassi, `${uno} atti su 900`);
    for (let seed = 1; seed <= 60; seed++) { via([], { premioDi: 'bottega', bozza: 'pulita' }, [], seed); G.room.slot.forEach(s => visti.add(s.id)); } ok('Bottega: tutti e 4 gli articoli compaiono', visti.size === 4);
    ok('Grafo: stesso seme, stesso atto', JSON.stringify(grafoAtto(77, 1)) === JSON.stringify(grafoAtto(77, 1)) && JSON.stringify(grafoAtto(77, 1)) !== JSON.stringify(grafoAtto(78, 1)));
    // --- fine piano e rilegatura
    via(['pesomorto'], { premioDi: 'boss', bozza: 'pulita' }, ['lucida', 'fredda', 'fresco', 'antiriflesso']); G.run.passo = PASSI; G.run.grani = 9; G.room.boss = null; G.room.nem = []; entraPorta(grafoAtto(1, 1).col[0][0]); gira(1.5);
    ok('Fine atto: 4 articoli dissolti, effetti azzerati, grani e chiose restano', !Object.keys(G.run.articoli).length && S.impatto === 1 && !G.room.vetro && G.run.atto === 1 && G.run.passo === 0 && G.run.grani === 9 && ha('pesomorto') === 1);
    G.run.grani = 20; chiudiConti(); const p0 = profilo.grani; profilo.righe = { tasca: 1 }; chiudiConti(); const p1 = profilo.grani; nuovaRun(5); ok('Rilegatura: grani persi; con Tasca cucita ne torna il 40%', p0 === 0 && p1 === 8 && G.run.grani === 8 && profilo.grani === 0);
    // --- drop
    Math.random = rnd; for (const bz of ['pulita', 'pressione']) { let n = 0; for (let i = 0; i < 1500; i++) { if (!(i % 100)) R = via([], { premioDi: 'ink', bozza: bz }); e = bersaglio(300, 1, 'punzone'); e.bottino = true; const q = R.grani.length; ferisci(e, 9, { ang: 0 }); n += R.grani.length - q; } ok(`Drop con ${BOZZE[bz].n}: atteso ${BOZZE[bz].gr * 100}%`, Math.abs(n / 1500 - BOZZE[bz].gr) < .045, (n / 15).toFixed(1) + '%'); }
    // --- stampa
    via(); G.room.sat = .7; disegna(); pubblica(); const D = ctx.getImageData(0, 0, PW, PH).data, col = new Set(); for (let i = 0; i < D.length; i += 4) col.add('#' + [D[i], D[i + 1], D[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase()); ok('Stampa: solo i cinque inchiostri', [...col].every(c => INCHIOSTRI.includes(c)), [...col].join(' '));
  } catch (x) { esiti.push('ERRORE ' + x.stack); }
  Math.random = rnd; profilo = JSON.parse(salvato); salva(); UI.titolo(); return esiti;
};
