/* Prove di lingue e comandi, da incollare in console: ProvaLingue(). Rimette a posto lingua e tasti alla fine. */
window.ProvaLingue = () => {
  const E = [], ok = (n, v, x = '') => E.push((v ? 'OK  ' : 'NO  ') + n + (x !== '' ? '  [' + x + ']' : '')), IM = InputManager, lingua0 = LOC.lingua, mappa0 = IM.copia(IM.mappa), modo0 = In.modo;
  const foglie = (o, p = '', R = {}) => { if (typeof o === 'string') R[p.slice(1)] = o; else for (const k in o) foglie(o[k], p + '.' + k, R); return R; }, it = foglie(LOCALE.it), en = foglie(LOCALE.en), manca = (a, b) => Object.keys(a).filter(k => !(k in b));
  ok('Stesse chiavi in italiano e inglese', !manca(it, en).length && !manca(en, it).length, manca(it, en).concat(manca(en, it)).join(', ') || Object.keys(it).length + ' testi');
  const par = s => (s.match(/\{\w+\}/g) || []).sort().join(); const px = Object.keys(it).filter(k => k in en && par(it[k]) !== par(en[k])); ok('Stessi segnaposto', !px.length, px.join(', '));
  const segni = new Set(); for (const s of [...Object.values(it), ...Object.values(en)]) for (const c of s.replace(/\{\w+\}/g, '')) if (c !== ' ' && !F[c]) segni.add(c); ok('Ogni carattere esiste nel font', !segni.size, [...segni].join(' '));
  LOC.imposta('en'); const tolto = LOCALE.en.hud.telaio; delete LOCALE.en.hud.telaio; ok('Chiave assente: ripiega sull’italiano', LOC.t('hud.telaio') === 'Telaio'); LOCALE.en.hud.telaio = tolto; ok('Chiave ignota: mostra la chiave', LOC.t('x.y') === 'x.y'); ok('Singolare e plurale', LOC.t('titolo.frammenti', { n: 1 }) === '1 fragment' && LOC.t('titolo.frammenti', { n: 3 }) === '3 fragments');
  const g = { Binder: 'titolo.intro', 'Paper Mill': 'titolo.intro', Glosses: 'pausa.chiose', 'Etched Lines': 'titolo.righe', Cadence: 'hud.cadenza', 'Pied Type': 'timbro.saturaD', 'Type-Shop': 'bottega.n', 'Under the Glass': 'gioco.titolo', 'Nine-Bones': 'finale.d', Rebinding: 'morte.n' }; const gx = Object.keys(g).filter(k => !LOC.t(g[k]).includes(k)); ok('Glossario canonico', !gx.length, gx.join(', '));
  ok('I dati seguono la lingua', chiosa('penna').n === 'Quick Quill' && BOZZE.cromatico.b === 'Chromatic' && ASSI.piombo.nome === 'Lead' && (LOC.imposta('it'), chiosa('penna').n === 'Penna rapida'));
  // comandi
  IM.ripristina(); const tutti = AZIONI.flatMap(a => IM.mappa[a].filter(Boolean)); ok('Predefiniti senza doppioni', new Set(tutti).size === tutti.length);
  ok('Conflitto rilevato', (c => c && c.azione === 'primaryAttack' && c.posto === 1)(IM.conflitto('dash', 0, 'KeyJ')) && !IM.conflitto('dash', 0, 'KeyQ') && !IM.conflitto('dash', 0, 'Space'));
  IM.assegna('dash', 0, 'KeyJ', 'scambia'); ok('Scambio', IM.mappa.dash[0] === 'KeyJ' && IM.mappa.primaryAttack[1] === 'Space');
  IM.ripristina(); const senza = IM.assegna('dash', 0, 'KeyE', 'sovrascrivi'); ok('Sovrascrittura: avvisa se un’azione resta senza tasti', senza === 'interact' && IM.azione('KeyE') === 'dash' && !IM.mappa.interact.some(Boolean));
  IM.ripristina(); IM.assegna('dash', 0, 'Escape', 'sovrascrivi'); ok('Tasti riservati rifiutati', IM.mappa.dash[0] === 'Space' && ['Escape', 'Tab', 'F5', 'ControlLeft'].every(c => IM.riservato(c)) && !IM.riservato('KeyF'));
  IM.premi('ShiftRight'); ok('Maiusc destro vale come il sinistro', IM.attiva('dash')); IM.rilascia('ShiftRight'); IM.premi('KeyW'); IM.premi('ArrowRight'); ok('Assi di movimento', IM.asse().join() === '1,-1'); IM.azzera();
  IM.carica({ dash: ['KeyQ', 'KeyQ', 7], primaryAttack: ['KeyW'], moveUp: 'x', altro: ['KeyZ'] }); ok('Salvataggio guasto: ripulito', IM.mappa.dash.join() === 'KeyQ,,' && IM.mappa.primaryAttack[0] === 'KeyW' && IM.mappa.moveUp.join() === ',ArrowUp,' && !IM.mappa.altro);
  IM.ripristina(); In.modo = 'mouse'; IM.assegna('interact', 0, 'KeyQ'); ok('Etichette dalla mappa attiva', IM.etichetta('interact') === 'Q'); In.modo = 'pad'; ok('Etichette del gamepad', IM.etichetta('interact') === 'Y');
  In.modo = modo0; IM.mappa = mappa0; IM.azzera(); LOC.imposta(lingua0); return E;
};
/* Impaginazione: apre ogni schermata in entrambe le lingue e segnala i testi che escono dal foglio o si coprono. Serve bot.js. */
window.ProvaImpaginazione = () => {
  const T0 = window.testo, M0 = JSON.stringify(profilo), S0 = window.salva, l0 = LOC.lingua, esiti = new Set(); let reg = [], viste = 0; window.salva = () => { };
  window.testo = function (s, x, y, col, o = {}) { s = String(s); const w = largo(s, o.k || 1, o.gr), h = 7 * (o.k || 1), x0 = o.al === 'c' ? x - w / 2 : o.al === 'r' ? x - w : x; if (s.trim() && !o.bo) reg.push([s, Math.round(x0), Math.round(y), w, h]); return T0.call(this, s, x, y, col, o); };
  const U0 = UI.stampa, V0 = window.voltata; UI.stampa = function () { const c = this.aperto.classList; reg = c.contains('foglio') ? [] : reg.filter(([, x, y, w]) => c.contains('inserto') ? !(x + w > IN.x && y >= IN.y && y < 248) : true); U0.call(this); }; window.voltata = t => { reg = []; V0(t); };
  const guarda = nome => { viste++; reg = []; stampa(); const L = reg; for (let i = 0; i < L.length; i++) { const [s, x, y, w, h] = L[i]; if (x < 0 || x + w > PW + 1 || y + h > PH + 1) esiti.add(`${LOC.lingua} ${nome}: esce "${s}"`); for (let j = i + 1; j < L.length; j++) { const [z, a, b, c, d] = L[j]; if (s === z && x === a && y === b) continue; if (x < a + c && a < x + w && y < b + d && b < y + h) esiti.add(`${LOC.lingua} ${nome}: "${s}" / "${z}"`); } } };
  const run = (def, o = {}) => { profilo.tutorial = true; ui.innerHTML = ''; UI.aperto = null; G.trans = null; timbri = []; nuovaRun(41625); if (o.atto) { G.run.atto = o.atto; G.run.grafo = grafoAtto(41625, o.atto); } G.run.grani = 40; for (const c of o.chiose || []) prendiChiosa(c, true); creaStanza(def); G.stato = 'gioco'; for (let i = 0; i < 40; i++) passo(1 / 60); };
  const st = { premioDi: 'ink', bozza: 'pulita' }, fuochi = n => { for (const b of ui.querySelectorAll('button:not(:disabled)')) { b.focus(); guarda(n + ' > ' + (b.getAttribute('aria-label') || '')); } };
  for (const l of ['it', 'en']) {
    LOC.imposta(l); InputManager.ripristina(); profilo.tiraturaMax = 5; profilo.record = 400; profilo.frammenti = 128; UI.titolo(); guarda('titolo'); UI.opzioni(() => { }); fuochi('generale'); UI.comandi(() => { }); guarda('comandi');
    for (const a of AZIONI) { UI.comandi(() => { }, { a, i: 0, fase: 'ascolta' }); guarda('ascolta ' + a); UI.comandi(() => { }, { a, i: 1, fase: 'conflitto', c: a === 'dash' ? 'ArrowRight' : 'Space' }); guarda('conflitto ' + a); }
    UI.righe(); fuochi('righe'); profilo.memorie = MEMORIE.map((_, i) => i); UI.foglioMadre(); fuochi('madre');
    run({ tut: true, premioDi: 'ink', bozza: 'pulita' }); for (let i = 0; i < 5; i++) { G.room.passoTut = i; for (const m of ['mouse', 'tasti', 'pad']) { In.modo = m; guarda('prova ' + i + ' ' + m); } } In.modo = 'mouse';
    for (const b in BOZZE) { run({ ...st, bozza: b }); guarda('bozza ' + b); G.trans = { t: .8, d: 1.25, ok: true }; guarda('volta ' + b); G.trans = null; }
    for (const pr in PREMI) { run(st); G.room.nem = []; G.room.spawn = []; G.room.vinta = true; for (const n of pr === 'boss' ? [1] : [3, 4]) for (const b in BOZZE) { G.room.porte = Array.from({ length: n }, (_, i) => ({ premioDi: i === n - 1 && n > 3 ? 'bottega' : pr, bozza: b, i, x: AX0 + (i + 1) * (AX1 - AX0) / (n + 1), y: AY0 })); guarda(`porte ${pr} ${b} ${n}`); } }
    for (const a of ARTICOLI) { run({ premioDi: 'bottega', bozza: 'pulita' }); if (G.room.slot) { const s = Object.assign(Object.create(a), { p: 22, x: 736, y: 482 }); G.room.slot = [s]; for (const g of [40, 3]) { G.run.grani = g; G.room.vicino = s; guarda('bottega ' + a.id + ' ' + g); } } }
    for (let i = 0; i < 3; i++) { run({ premioDi: 'boss', bozza: 'pulita', boss: true }, { atto: i }); guarda('boss ' + i); }
    for (const c of CHIOSE) { run(st, { chiose: ['penna', 'macchia', 'filigrana', 'fusione', 'corpo72'] }); const vero = window.offriChiose; window.offriChiose = () => [c, chiosa('corpo72'), chiosa('origami'), chiosa('salasso')]; UI.chiose('ink', () => { }); window.offriChiose = vero; guarda('chiosa ' + c.id); }
    for (const q of RELIQUIE) { run({ premioDi: 'corte', bozza: 'pulita' }); G.run.reliquie = RELIQUIE.filter(x => x !== q).slice(0, 2).map(x => x.id); UI.corte(() => { }); fuochi('corte ' + q.id); }
    MEMORIE.forEach((_, i) => { run(st); UI.memoria(i, () => { }); guarda('memoria ' + i); });
    run(st, { chiose: CHIOSE.slice(0, 16).map(c => c.id) }); for (const a of ARTICOLI) G.run.articoli[a.id] = true; calcola(); UI.pausa(); fuochi('pausa');
    for (const c of [...Object.keys(LOCALE.it.causa)]) { run(st, { chiose: CHIOSE.slice(6, 20).map(c => c.id) }); G.run.causa = c; G.run.giornaliera = true; UI.morte(); guarda('morte ' + c); }
    for (const k of [0, 1]) { run(st, { chiose: CHIOSE.slice(6, 20).map(c => c.id) }); UI.finale(); guarda('finale'); blocco0 = 0; ui.querySelectorAll('.scheda')[k].click(); guarda('epilogo ' + k); }
  }
  window.testo = T0; window.salva = S0; UI.stampa = U0; window.voltata = V0; profilo = JSON.parse(M0); InputManager.carica(profilo.opz.tasti); LOC.imposta(l0); G.room = null; UI.titolo(); return [viste + ' schermate', ...esiti];
};
