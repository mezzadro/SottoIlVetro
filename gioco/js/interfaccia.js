'use strict';
/* Fogli (menu), comandi, ciclo principale.
   I menu si stampano nello stesso foglio 480x270 del gioco. I <button> HTML restano sopra, trasparenti:
   servono a fuoco, tastiera, gamepad e lettori di schermo. */
const $ = s => document.querySelector(s), palco = $('#palco'), ui = $('#ui');
let blocco0 = 0; // i menu ignorano i tasti per un attimo: chi sta combattendo non deve scegliere per sbaglio
const IN = { x: 80, y: 26, w: 394, h: 222 }; // inserto sopra l'arena
class Pagina {
  constructor(sez) { this.sez = sez; this.ops = []; this.nero = sez.classList.contains('finale'); this.k = this.nero ? C.w : C.k; this.w = this.nero ? C.k : C.w; }
  d(fn) { this.ops.push(() => fn(this.k, this.w)); }
  t(s, x, y, o = {}) { this.d(k => testo(s, x, y, o.col || k, o)); return largo(s, o.k || 1, o.gr); }
  par(s, x, y, w, o = {}) { this.d(k => paragrafo(s, x, y, w, o.col || k, o)); return y + avvolgi(s, w, o.k || 1, o.gr).length * (o.h || 9) * (o.k || 1); }
  el(tag, x, y, w, h, o) { const e = document.createElement(tag); e.style.cssText = `left:${x / PW * 100}%;top:${y / PH * 100}%;width:${w / PW * 100}%;height:${h / PH * 100}%`; if (o.cls) e.className = o.cls; for (const k in o.dati || {}) e.dataset[k] = o.dati[k]; if (o.fuoco) e.dataset.f = ''; if (o.lab) { if (tag === 'button') e.textContent = o.lab; e.setAttribute('aria-label', o.lab); } if (o.dis) e.disabled = true; this.sez.appendChild(e); return e; }
  /* area cliccabile: disegna(attiva, inchiostro, carta) */
  b(x, y, w, h, o, disegna) { const e = this.el('button', x, y, w, h, o); this.ops.push(() => { const a = document.activeElement === e; disegna(a, a ? this.w : this.k, a ? this.k : this.w, e); }); return e; }
  bott(s, x, y, dati, o = {}) { const w = o.w || largo(s, 1, 1) + 15; this.b(x, y, w, 17, { cls: 'bott', dati, lab: s, ...o }, (a, k, c, e) => { const v = e.disabled ? C.g : this.k; box(x, y, w, 17, a ? this.k : this.w, v); testo(e.textContent, x + 7, y + 5, e.disabled ? C.g : k, { gr: 1 }); }); return x + w + 6; }
}
const UI = {
  aperto: null, indietro: null, pag: null,
  mostra(cls, fn, back) {
    ui.innerHTML = ''; const d = document.createElement('section'); d.className = cls; ui.appendChild(d); this.pag = new Pagina(d); fn(this.pag); this.aperto = d; this.indietro = back || null; blocco0 = performance.now() + (G.room ? 420 : 60); In.attB = In.agoB = In.scattoB = 0; In.att = false;
    const f = d.querySelector('[data-f]') || d.querySelector('button:not(:disabled)'); if (f) f.focus({ preventScroll: true }); palco.classList.remove('lotta'); return d;
  },
  chiudi() { ui.innerHTML = ''; this.aperto = null; this.indietro = null; G.stato = 'gioco'; palco.classList.add('lotta'); ultimo = performance.now(); },
  lega(d, sel, fn) { d.querySelectorAll(sel).forEach((b, i) => { b.addEventListener('click', () => { if (performance.now() < blocco0) return; AudioEngine.avvia(); AudioEngine.fx('ui'); fn(b, i); }); b.addEventListener('pointerenter', () => { if (!b.disabled) b.focus({ preventScroll: true }); }); }); },
  stampa() {
    identita(); tutto(); const c = this.aperto.classList;
    if (c.contains('finale')) box(0, 0, PW, PH, C.k); else if (c.contains('foglio')) { box(0, 0, PW, PH, C.w); box(6, 5, 468, 1, C.k); } else if (c.contains('inserto')) { box(IN.x + 4, IN.y + 4, IN.w, IN.h, scacchi(C.k)); box(IN.x, IN.y, IN.w, IN.h, C.w, C.k); }
    for (const o of this.pag.ops) o();
  },

  titolo() {
    G.stato = 'menu'; G.room = null; G.run = null; AudioEngine.atto = 0; const V = [['via', 'Comincia la risalita', profilo.record ? 'record ' + profilo.record : ''], ['giorno', 'Edizione del giorno', 'oggi']];
    if (profilo.tiraturaMax) V.push(['tir', 'Tiratura', `${profilo.tiratura + 1} di ${profilo.tiraturaMax + 1}`]); V.push(['righe', 'Righe incise', profilo.frammenti + (profilo.frammenti === 1 ? ' frammento' : ' frammenti')], ['mem', 'Foglio-Madre', `${profilo.memorie.length} di ${MEMORIE.length}`], ['opz', 'Comandi e opzioni', '']);
    const d = this.mostra('titolo', P => {
      P.t('Sotto', 14, 20, { k: 4, gr: 1 }); P.t('il Vetro', 14, 58, { k: 4, gr: 1 }); P.par('La Cartiera ha quattrocento piani e ogni notte li riscrive. Sei l’ultimo Legatore. Cuci ciò che incontri, serra il filo, sali.', 15, 108, 186); P.d(k => box(15, 152, 186, 2, k)); P.t('v1.2', 201, 256, { al: 'r', col: C.g });
      V.forEach(([a, n, q], i) => { const y = 154 + i * 15; P.b(15, y, 186, 15, { dati: { a }, lab: n, fuoco: !i }, (f, k, c) => { if (f) box(15, y, 186, 15, c); box(15, y + 14, 186, 1, C.k); testo(n, f ? 20 : 15, y + 4, k, { gr: 1 }); testo(q, 197, y + 4, k, { al: 'r' }); }); });
    });
    this.lega(d, 'button', b => ({ via: () => this.parti(), giorno: () => this.parti(true), righe: () => this.righe(), mem: () => this.foglioMadre(), opz: () => this.opzioni(() => this.titolo()), tir: () => { profilo.tiratura = (profilo.tiratura + 1) % (profilo.tiraturaMax + 1); salva(); this.titolo(); $('[data-a=tir]').focus(); } })[b.dataset.a]());
  },
  parti(giorno) {
    AudioEngine.avvia(); let seed = Math.floor(Math.random() * 90000) + 10000; if (giorno) { const n = new Date(); seed = hashStr('giorno' + n.getUTCFullYear() + '-' + n.getUTCMonth() + '-' + n.getUTCDate()) % 90000 + 10000; }
    nuovaRun(seed, !!giorno); G.morteUI = false; timbri = []; const tut = !profilo.tutorial && !giorno; ui.innerHTML = ''; this.aperto = null; palco.classList.add('lotta'); In.attB = In.agoB = In.scattoB = 0; In.att = false;
    G.stato = 'trans'; voltaPagina(() => { creaStanza(tut ? { tut: true, premioDi: 'ink', bozza: 'pulita' } : G.run.grafo.col[0][0]); hpVista = G.p.hp; });
  },
  scelta() { G.stato = 'scelta'; },

  /* schede affiancate. V: [{n, d, m, arte(x,y,w,h), piede(x,y,w,k,c), nota}] */
  schede(P, V, y, h, dati, x0 = IN.x + 7, tot = IN.w - 14, ha0 = 34) {
    const w = Math.floor((tot - (V.length - 1) * 6) / V.length);
    V.forEach((v, i) => { const x = x0 + i * (w + 6); P.b(x, y, w, h, { cls: 'scheda', dati: dati(i), lab: v.n, fuoco: v.fuoco }, (f, k, c) => {
      box(x, y, w, h, c, P.k); let q = y + 5; if (v.arte) { ritaglia(x + 1, y + 1, w - 2, ha0); v.arte(x + 1, y + 1, w - 2, ha0); tutto(); box(x, y + ha0 + 1, w, 1, P.k); q = y + ha0 + 6; }
      q = paragrafo(v.n, x + 5, q, w - 9, k, { gr: 1 }) + 2; q = paragrafo(v.d, x + 5, q, w - 9, k); if (v.m) paragrafo(v.m, x + 5, q + 2, w - 9, f ? k : C.r); if (v.nota) { const L = avvolgi(v.nota, w - 12, 1, 1), n = L.length * 9 + 4, ny = y + h - 14 - n, l = Math.floor(performance.now() / 350) % 2; box(x + 3, ny, w - 6, n, f ? C.w : l ? C.k : C.g, C.k); L.forEach((s, j) => testo(s, x + 6, ny + 3 + j * 9, f ? C.k : C.w, { gr: 1 })); }
      if (v.piede) v.piede(x + 5, y + h - 11, w - 10, k, c); testo(i + 1, x + w - 5, y + h - 11, k, { al: 'r' });
    }); });
  },
  chiose(asse, fine) {
    this.scelta(); const run = G.run; run.giro = (run.giro || 0) + 1; const giri = () => { const of = offriChiose(asse, run.giro);
      if (!of.length) { run.framm += 10; this.chiudi(); fine(); return; }
      const d = this.mostra('inserto', P => {
        P.t('Scegli una chiosa', 88, 33, { k: 2, gr: 1 }); P.t('1, 2, 3 o frecce e Invio', 467, 37, { al: 'r', col: C.g });
        this.schede(P, of.map(c => { const nuove = SINERGIE.filter(s => !run.sin[s.id] && sinergiaOk(s, c)); return { n: c.n, d: c.d, nota: nuove.length ? 'Compone: ' + nuove.map(s => s.n + (s.rischio ? ' (rischio)' : '')).join(', ') : ha(c.id) ? 'Seconda copia' : '', arte: (x, y, w, h) => stampaScheda(x, y, w, h, c), piede: (x, y, w, k, ca) => { const t = k === C.w ? { t: TINTE.negativo } : {}; for (const a of [c.a, c.b]) if (a) { icona(a, x, y, t); testo('+1', x + 9, y, k); x += 24; } } }; }), 54, 164, i => ({ id: of[i].id }));
        P.bott(`Ristampa (${run.ristampe})`, 87, 225, { r: '' }, { dis: !run.ristampe }); P.t('Composizioni', 392, 230, { al: 'r' }); SINERGIE.forEach((s, i) => P.d(() => casellaSin(s, 398 + i * 17, 227)));
      });
      this.lega(d, '.scheda', b => { AudioEngine.fx('scelta'); const id = b.dataset.id; this.chiudi(); prendiChiosa(id); fine(); }); this.lega(d, '[data-r]', () => { if (run.ristampe > 0) { run.ristampe--; run.giro++; giri(); } }); }; giri();
  },
  memoria(i, fine) { this.scelta(); const m = MEMORIE[i], d = this.mostra('inserto', P => { P.t(m[0], 92, 38, { k: 3, gr: 1 }); P.d(k => box(92, 66, 370, 2, k)); P.par(m[1], 92, 80, 370, { k: 2, h: 10 }); P.bott('Riponi nel Foglio-Madre', 92, 222, {}); P.t('+10 frammenti', 462, 228, { al: 'r' }); }); this.lega(d, 'button', () => { this.chiudi(); fine(); }); },
  corte(fine) {
    this.scelta(); const r = rngPer(G.run.seed, 'corte', G.room.k), of = r.shuffle(RELIQUIE.filter(q => !rel(q.id))).slice(0, 3), esci = v => { this.chiudi(); fine(v); };
    const d = this.mostra('inserto', P => { P.t('La Corte dei Margini', 88, 33, { k: 2, gr: 1 }); P.par('«Qui dentro non si paga in moneta. Lascia un pezzo di te, tanto domani ti rilegano.»', 88, 52, 379); this.schede(P, of.map(q => ({ n: q.n, d: q.d, m: q.m, arte: (x, y, w, h) => stampaReliquia(x, y, w, h, q.id), piede: (x, y, w, k) => testo('Patto', x, y, k) })), 74, 146, i => ({ id: of[i].id })); P.bott('Tieni tutto e vai', 87, 225, { no: '' }, { fuoco: true }); P.t('Un patto vale fino alla rilegatura', 467, 230, { al: 'r' }); }, () => esci(false));
    this.lega(d, '.scheda', b => { G.run.reliquie.push(b.dataset.id); const n = calcola(); esci(true); if (n.length) annuncia(n); else timbra('PATTO SIGLATO', RELIQUIE.find(q => q.id === b.dataset.id).n); }); this.lega(d, '[data-no]', () => esci(false));
  },
  resoconto(P, y) {
    const r = G.run, t = Math.floor(r.tempo), ch = Object.keys(r.chiose), si = SINERGIE.filter(s => r.sin[s.id]);
    [['Piano raggiunto', r.piano + ' di 400'], ['Tempo', Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')], ['Nemici ridotti in cenere', r.uccisi], ['Serrata più grande', r.maxSerrata + ' nemici'], ['Edizione', (r.giornaliera ? 'del giorno, ' : '') + 'n. ' + r.seed], ['Frammenti raccolti', '+' + r.framm], ['Grani salvati', `${profilo.grani} di ${r.grani}`]].forEach(([a, b], i) => { const q = y + i * 14; P.t(a, 16, q); P.t(b, 226, q, { al: 'r', gr: 1 }); P.d(k => box(16, q + 10, 210, 1, k)); });
    let q = P.par(ch.length ? 'Chiose sfaldate in cenere: ' + ch.map(id => chiosa(id).n + (r.chiose[id] > 1 ? ' ×2' : '')).join(', ') + '.' : 'Nessuna chiosa da sfaldare.', 250, y, 214) + 5; if (si.length) q = P.par('Composizioni: ' + si.map(s => s.n).join(', ') + '.', 250, q, 214, { gr: 1 }) + 5; P.par('Restano il Foglio-Madre e le Righe incise.', 250, q, 214);
  },
  morte() {
    const r = G.run; chiudiConti(); const conv = RIGHE.some(q => riga(q.id) < q.c.length && q.c[riga(q.id)] <= profilo.frammenti);
    const d = this.mostra('foglio morte', P => { P.t('Rilegatura', 14, 16, { k: 5, gr: 1 }); P.t(`Ti ha fermato ${NOMI[r.causa] || 'la Cartiera'}. I tubi ti comprimono e ti riportano nell’atrio.`, 16, 62); P.d(k => box(16, 76, 448, 2, k)); this.resoconto(P, 88); let x = P.bott('Risali', 16, 224, { a: 'via' }, { fuoco: true }); x = P.bott(`Righe incise (${profilo.frammenti})`, x, 224, { a: 'righe' }); P.bott('Frontespizio', x, 224, { a: 't' }); if (conv) P.t('Hai abbastanza frammenti per incidere una riga', 16, 248); });
    this.lega(d, 'button', b => ({ via: () => this.parti(), righe: () => this.righe(), t: () => this.titolo() })[b.dataset.a]());
  },
  righe(sel = 0) {
    G.room = null; G.run = null; G.stato = 'menu'; const d = this.mostra('foglio', P => { P.t('Righe incise', 14, 14, { k: 3, gr: 1 }); P.t('Restano sul telaio dopo ogni rilegatura.', 16, 42); P.t(profilo.frammenti + ' frammenti', 464, 42, { al: 'r', gr: 1 }); P.d(k => box(16, 55, 448, 2, k));
      RIGHE.forEach((q, i) => { const l = riga(q.id), c = q.c[l], y = 57 + i * 19, no = c === undefined || c > profilo.frammenti; P.b(16, y, 448, 19, { cls: 'riga', dati: { i }, lab: q.n }, (f, k, ca) => { if (f) box(16, y, 448, 19, ca); box(16, y + 18, 448, 1, C.k); const z = no ? f ? C.i : C.g : k; testo(q.n, f ? 21 : 17, y + 6, z, { gr: 1 }); testo(q.d, 122, y + 6, z); for (let j = 0; j < q.c.length; j++) box(390 + j * 8 - q.c.length * 4, y + 6, 6, 6, j < l ? z : null, z); testo(c === undefined ? 'incisa' : c, 460, y + 6, z, { al: 'r', gr: 1 }); }); });
      const x = P.bott('Risali', 16, 230, { via: '' }); P.bott('Frontespizio', x, 230, { t: '' }); }, () => this.titolo());
    this.lega(d, '.riga', (b, i) => { const q = RIGHE[i], c = q.c[riga(q.id)]; if (c === undefined || c > profilo.frammenti) { AudioEngine.fx('vuotoago'); return; } profilo.frammenti -= c; profilo.righe[q.id] = riga(q.id) + 1; salva(); AudioEngine.fx('timbro'); this.righe(i); }); this.lega(d, '[data-via]', () => this.parti()); this.lega(d, '[data-t]', () => this.titolo()); d.querySelectorAll('.riga')[sel].focus();
  },
  foglioMadre() {
    let letta = Math.min(...profilo.memorie, 99); const d = this.mostra('foglio', P => { P.t('Foglio-Madre', 14, 14, { k: 3, gr: 1 }); P.d(k => box(16, 42, 448, 2, k));
      MEMORIE.forEach((m, i) => { const y = 48 + i * 14, c = profilo.memorie.includes(i); if (!c) { P.d(() => box(18, y + 4, 60 + i * 13 % 40, 5, scacchi(C.i))); return; } P.b(16, y, 130, 14, { cls: 'voce', dati: { i }, lab: m[0] }, (f, k, ca) => { if (f) { box(16, y, 130, 14, ca); letta = i; } testo(m[0], 20, y + 3, k, { gr: 1 }); }); });
      P.d(k => { if (letta > 90) { paragrafo('Ancora bianco. Cerca le porte con il segno della memoria.', 166, 52, 296, k, { k: 2, h: 10 }); return; } const y = paragrafo(MEMORIE[letta][0], 166, 50, 296, k, { k: 2, gr: 1 }); paragrafo(MEMORIE[letta][1], 166, y + 6, 296, k, { k: 2, h: 10 }); }); P.bott('Frontespizio', 16, 232, { t: '' }); }, () => this.titolo()); this.lega(d, '[data-t]', () => this.titolo());
  },
  opzioni(torna) {
    const o = profilo.opz, d = this.mostra('foglio', P => { P.t('Comandi e opzioni', 14, 14, { k: 3, gr: 1 }); P.d(k => box(16, 42, 448, 2, k));
      [['Muovi', 'WASD, frecce, levetta sinistra'], ['Stecca', 'tasto sinistro, J, X, grilletto'], ['Ago', 'tasto destro, K, B, dorsale'], ['Scatto e serrata', 'Spazio, Maiusc, L, A'], ['Compra, tratta', 'E, Y'], ['Pausa', 'P, Esc, Start'], ['Schermo intero, muto', 'F, M']].forEach(([a, b], i) => { const y = 51 + i * 14; P.t(a, 16, y, { gr: 1 }); P.t(b, 252, y, { al: 'r' }); P.d(k => box(16, y + 10, 236, 1, k)); });
      P.par('Ago su un muro o un pilastro: il filo si ancora lì, e i cuciti ci finiscono contro. Ago oltre un vuoto: ci cadono dentro.', 16, 158, 236); P.par('Due o tre tag giusti fra le tue chiose accendono una composizione: le caselle nella colonna dicono cosa manca.', 16, 192, 236);
      ['generale', 'musica', 'effetti'].forEach((k0, i) => { const y = 51 + i * 18; P.t(['Volume', 'Cadenza', 'Effetti'][i], 276, y, { gr: 1 }); const e = P.el('input', 330, y - 3, 108, 13, { dati: { k: k0 }, lab: k0 }); e.type = 'range'; e.min = 0; e.max = 100; e.value = o[k0] * 100; P.d(k => { righelloPx(330, y - 1, 108, 10, o[k0], 10, C.k); if (document.activeElement === e) box(328, y - 3, 112, 14, null, k); testo(Math.round(o[k0] * 100), 464, y, k, { al: 'r' }); }); });
      P.bott(this.vMuto(), 276, 106, { m: '' }, { w: 188 }); P.bott(this.vScosse(), 276, 127, { s: '' }, { w: 188 }); P.bott(this.vRiempi(), 276, 148, { z: '' }, { w: 188 }); P.par('A misura intera ogni pixel è un quadrato esatto. Riempiendo la finestra alcuni pixel risultano più larghi di altri.', 276, 170, 188, { col: C.g }); P.bott('Indietro', 16, 232, { b: '' }, { fuoco: true }); }, torna);
    d.querySelectorAll('input').forEach(i => i.addEventListener('input', () => { o[i.dataset.k] = i.value / 100; if (i.value > 0 && o.muto) o.muto = false; AudioEngine.avvia(); AudioEngine.imposta(o); d.querySelector('[data-m]').textContent = this.vMuto(); salva(); }));
    d.querySelectorAll('input').forEach(i => i.addEventListener('change', () => { if (i.dataset.k !== 'musica') AudioEngine.fx('timbro'); })); this.lega(d, '[data-s]', b => { o.scosse = !o.scosse; b.textContent = this.vScosse(); salva(); }); this.lega(d, '[data-m]', () => mutoSiNo()); this.lega(d, '[data-z]', b => { o.riempi = !o.riempi; b.textContent = this.vRiempi(); salva(); adatta(); }); this.lega(d, '[data-b]', torna);
  },
  vMuto: () => 'Audio: ' + (profilo.opz.muto ? 'muto' : 'acceso') + ' (tasto M)',
  vScosse: () => 'Scosse dello schermo: ' + (profilo.opz.scosse ? 'sì' : 'no'), vRiempi: () => 'Formato: ' + (profilo.opz.riempi ? 'riempi la finestra' : 'pixel a misura intera'),
  pausa() {
    if (G.stato !== 'gioco' || G.trans || !G.run) return; G.stato = 'pausa'; const r = G.run, ch = Object.keys(r.chiose); let nota = ['', 'Scegli una voce per leggerla.'];
    const d = this.mostra('inserto', P => { P.t('Pausa', 88, 33, { k: 2, gr: 1 }); const voce = (x, y, w, n, t, disegna) => P.b(x, y, w, 11, { cls: 'voce', lab: n }, (f, k, c) => { if (f) { box(x, y, w, 11, c); nota = [n, t]; } disegna(x, y, k, f); });
      P.t('Chiose', 88, 54); if (!ch.length) P.t('Nessuna, per ora.', 88, 66, { col: C.g }); const due = ch.length > 10; ch.forEach((id, i) => { const c = chiosa(id); voce(88 + (i >= 10 ? 96 : 0), 64 + i % 10 * 11, due ? 95 : 180, c.n, c.d, (x, y, k, f) => { icona(c.a, x + 1, y + 2, f ? { t: TINTE.negativo } : {}); testo(c.n + (r.chiose[id] > 1 ? ' ×2' : ''), x + 11, y + 2, k); if (!due && c.b) icona(c.b, x + 170, y + 2, f ? { t: TINTE.negativo } : {}); }); });
      P.t('Composizioni', 290, 38); SINERGIE.forEach((s, i) => voce(290, 48 + i * 15, 177, s.n, Object.entries(s.c).map(([a, n]) => `${n} ${ASSI[a].nome}`).join(', ') + '. ' + s.d, (x, y, k, f) => { casellaSin(s, x, y - 1); testo(s.n, x + 19, y + 2, k, { gr: sin(s.id) }); }));
      P.t('Bozze Riuscite', 290, 111); Object.keys(ASSI).forEach((a, i) => { const l = r.livelli[a], A = ASSI[a]; voce(290, 121 + i * 11, 177, A.nome, A.liv.map((q, j) => `${l > j ? 'Attiva' : 'A ' + SOGLIE[j]}: ${q[0]}. ${q[1]}`).join(' '), (x, y, k, f) => { icona(a, x + 1, y + 2, f ? { t: TINTE.negativo } : {}); testo(`${A.nome} ${conta(a)}`, x + 11, y + 2, k); testo(l ? A.liv[l - 1][0] : 'a ' + SOGLIE[0], x + 173, y + 2, k, { al: 'r', gr: l }); }); });
      const ar = ARTICOLI.filter(a => art(a.id)); P.t('Articoli, fino a fine atto', 290, 158); if (!ar.length) P.t('Nessuno.', 290, 169, { col: C.g }); ar.forEach((a, i) => voce(290 + i % 2 * 89, 168 + (i >> 1) * 11, 88, a.n, a.d + (a.m ? ' ' + a.m : ''), (x, y, k) => testo(a.n, x + 2, y + 2, k)));
      P.d(k => { box(88, 192, 379, 1, k); const w = nota[0] ? testo(nota[0], 88, 196, k, { gr: 1 }) : 0; paragrafo(nota[1], 88, nota[0] ? 205 : 196, 379, k); });
      let x = P.bott('Riprendi', 88, 226, { a: 'r' }, { fuoco: true }); x = P.bott('Comandi e opzioni', x, 226, { a: 'o' }); P.bott('Abbandona la risalita', x, 226, { a: 'x' }); }, () => this.chiudi());
    this.lega(d, '.voce', () => { }); this.lega(d, '.bott', b => ({ r: () => this.chiudi(), o: () => this.opzioni(() => { G.stato = 'gioco'; this.pausa(); }), x: () => { chiudiConti(); this.titolo(); } })[b.dataset.a]());
  },
  finale() {
    const d = this.mostra('foglio finale', P => { P.t('L’ultima lastra', 14, 16, { k: 4, gr: 1 }); P.par('La Rotativa è ferma. Sotto il vetro, Ossa-Nove è composta per intero, tranne una riga: «Fermata da». Il Turno Zero non era un guasto. Era la bozza, e il peso che manca alla pagina è il tuo.', 16, 58, 440); this.schede(P, [{ n: 'Fai da fermacarte', d: 'Stenditi sulla lastra. La città resta com’è, ferma e intera.' }, { n: 'Lascia voltare la pagina', d: 'Alza la mano. L’edizione esce, e quello che viene dopo non è scritto.' }], 110, 90, i => ({ k: ['ferma', 'volta'][i] }), 16, 448); });
    this.lega(d, '.scheda', b => { const k = b.dataset.k, r = G.run; chiudiConti(); profilo.vinte++; if (!profilo.finali.includes(k)) profilo.finali.push(k); const nuova = r.tir >= profilo.tiraturaMax && profilo.tiraturaMax < 5; if (nuova) profilo.tiraturaMax++; profilo.record = 400; salva();
      const e = this.mostra('foglio finale', P => { P.t(FINALI[k][0], 14, 14, { k: 4, gr: 1 }); const y = P.par(FINALI[k][1], 16, 52, 448); P.d(c => box(16, y + 5, 448, 1, c)); this.resoconto(P, y + 14); P.bott('Frontespizio', 16, 226, {}); if (nuova) P.t('Nuova tiratura dal frontespizio: macchine più dure', 464, 232, { al: 'r' }); }); this.lega(e, 'button', () => this.titolo()); });
  }
};

/* illustrazioni delle schede: tre assi, tre forme */
function stampaScheda(x, y, w, h, ch) {
  const r = makeRng(hashStr(ch.id)); box(x, y, w, h, C.i);
  if (ch.a === 'ink') for (let i = 0; i < 6; i++) { const cx = x + 8 + r() * (w - 16), q = i < 2 ? 8 + r() * 4 : 3 + r() * 4, cy = y + 3 + r() * (h * .5), l = Math.round(4 + r() * 14); identita(); if (q > 4) { box(Math.round(cx) - 1, Math.round(cy), 2, Math.round(q + l), C.k); disco(cx, cy + q + l, 2, 2, C.k); } goccia(cx, cy, q, i * 2 + r() * 5); box(Math.round(cx - q * .4), Math.round(cy - q * .4), q > 6 ? 3 : 1, 1, C.w); }
  else if (ch.a === 'carta') { const n = r.int(3, 5); for (let i = 0; i < n; i++) conT(x + 14 + i * (w - 28) / (n - 1), y + h / 2 + (r() - .5) * 5, (r() - .5) * .6, 1, 1, () => { poli([[-9, -13], [9, -13], [9, 13], [-9, 13]], C.w, C.k); for (let k = 0; k < 7; k++) linea([[-6, -9 + k * 3], [k === 6 ? 0 : 6, -9 + k * 3]], C.k); }); }
  else { let q = 3; while (q < w - 5) { const l = Math.min(w - q - 3, 7 + r.int(0, 3) * 5), a = 11 + r.int(0, 3) * 6; box(x + q, y + h - 3 - a, l, a, r() < .35 ? scacchi(C.k, C.g) : C.k, C.k); box(x + q + 1, y + h - 3 - (a >> 1), l - 2, 1, C.i); q += l + 1; } box(x, y + h - 3, w, 3, C.k); }
}
function stampaReliquia(x, y, w, h, id) {
  box(x, y, w, h, C.k); const cx = x + (w >> 1), cy = y + (h >> 1);
  if (id === 'cieco') { disco(cx, cy, 14, 14, C.w); box(x + 8, cy - 1, w - 22, 3, C.k); box(x + 8, cy, w - 16, 1, C.g); }
  else if (id === 'ossa') for (let i = 0; i < 4; i++) { const q = cx - 28 + i * 16; box(q, cy - 10, 4, 20, C.w); for (const s of [-1, 1]) { disco(q, cy + s * 11, 2.6, 2.6, C.w); disco(q + 4, cy + s * 11, 2.6, 2.6, C.w); } }
  else if (id === 'rovente') { poli([[cx - 40, cy - 5], [cx + 28, cy - 6], [cx + 42, cy], [cx + 28, cy + 6], [cx - 40, cy + 5]], C.w); for (let i = 0; i < 7; i++) box(cx - 32 + i * 8, cy - 2, 3, 4, C.k); }
  else if (id === 'cuore') { for (let i = 0; i < 4; i++) disco(cx, cy, 16 - i * 4, 16 - i * 4, i % 2 ? C.k : C.w); linea([[x, cy], [cx - 18, cy], [cx - 12, cy - 11], [cx - 4, cy + 12], [cx + 4, cy - 7], [cx + 10, cy], [x + w, cy]], C.g, 2); }
  else { testo('NOME', cx, cy - 10, C.w, { k: 3, al: 'c', gr: 1 }); for (let i = 0; i < 5; i++) linea([[cx - 38 + i * 3, cy - 8 + i * 4], [cx + 38 - i * 2, cy - 10 + i * 4]], C.k); }
}

/* copertina: la torre, i ponti, la nebbia */
let copF = null;
function copertina() {
  camX = camY = 0; tutto(); identita();
  if (!copF) {
    const vero = foglio; copF = foglio = new Uint8Array(PW * PH).fill(C.w); const r = makeRng(9); box(210, 0, 270, PH, C.i); ritaglia(211, 0, 269, PH); for (let y = 0; y < 90; y++) box(210, y, 270, 1, retino(C.w, .5 - y / 180));
    const torre = (x, y0, w, h, pr, chiaro) => { let y = 284; while (y > y0) { const hh = Math.round(h * (.7 + r() * .7)), ww = Math.round(w * (.86 + r() * .28)), xx = Math.round(x + (r() - .5) * w * .22 - ww / 2), p2 = pr >> 1;
      poli([[xx + ww, y - hh], [xx + ww + pr, y - hh - p2], [xx + ww + pr, y - p2], [xx + ww, y]], chiaro ? scacchi(C.g, C.i) : mezzatinta(C.k, 3, 2), C.k); box(xx, y - hh, ww, hh, chiaro ? C.i : C.g, C.k); for (let k = 3; k < hh - 1; k += 3) box(xx + 1, y - k, Math.round(ww * (.25 + r() * .7)), 1, chiaro ? C.g : C.k);
      if (!chiaro) { const n = Math.floor(ww / 11); for (let i = 0; i < n; i++) if (r() < .72) { const ax = xx + 3 + i * Math.floor((ww - 4) / n), ah = Math.min(hh - 5, 11), c = r() < .12 ? C.w : C.k; box(ax + 1, y - ah - 1, 5, 1, c); box(ax, y - ah, 7, ah - 1, c); } } poli([[xx, y - hh], [xx + pr, y - hh - p2], [xx + ww + pr, y - hh - p2], [xx + ww, y - hh]], C.w, C.k); y -= hh; } };
    torre(240, 124, 34, 22, 8, true); torre(454, 90, 41, 24, 10, true); for (const [a, b, c, e] of [[240, 157, 322, 142], [454, 124, 386, 112], [454, 195, 375, 202]]) { linea([[a, b], [c, e]], C.k, 2); for (let i = 0; i < 10; i++) linea([[lerp(a, c, i / 10), lerp(b, e, i / 10)], [lerp(a, c, (i + .5) / 10), lerp(b, e, (i + .5) / 10) + 6], [lerp(a, c, (i + 1) / 10), lerp(b, e, (i + 1) / 10)]], C.k); }
    torre(349, -15, 86, 28, 20, false); tutto(); box(210, 0, 2, PH, C.k); foglio = vero;
  }
  foglio.set(copF); ritaglia(212, 0, 268, PH);
  for (let i = 0; i < 6; i++) { const y = 212 + i * 11, f = i % 2 ? C.i : C.w; for (let x = 212; x < PW; x++) { const q = Math.round(y + Math.sin(x * .032 + G.t * (.35 + i * .05) + i * 1.7) * 4 + Math.sin(x * .083 - G.t * .4 + i) * 1.5); for (let v = q; v < q + 4; v++) if (soglia(x, v) < (v - q + 1) / 5) pt(x, v, f); for (let v = Math.max(0, q + 4); v < Math.min(PH, q + 24); v++) foglio[v * PW + x] = f; } }
  const o = Math.sin(G.t * .8) * 2, Q = [[259, 240], [339, 195], [381, 131], [330, 81], [375, 34]].map(([x, y], i) => [x + o * (i % 2 ? 1 : -1), y]); linea(Q, C.k, 3); linea(Q, C.w); for (const [x, y] of Q.slice(1, 4)) for (const [c, l] of [[C.k, 4], [C.w, 2]]) { linea([[x - 4, y - 4], [x + 4, y + 4]], c, l); linea([[x + 4, y - 4], [x - 4, y + 4]], c, l); }
  conT(Q[4][0], Q[4][1], -.82, 1, 1, () => poli([[-4, -2], [21, -2], [29, 0], [21, 2], [-4, 2]], C.w, C.k)); tutto(); mondo(); legatore({ x: 690, y: 652, vx: 0, vy: 0, ang: -.8, dash: 0, inv: 0, flash: 0, passo: 0, sw: null }, 2); identita();
}

/* ---------- comandi ---------- */
const tasti = new Set(); const MOV = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
function naviga(dx, dy) {
  const L = [...ui.querySelectorAll('button:not(:disabled), input')]; if (!L.length) return; const a = document.activeElement; if (!L.includes(a)) { L[0].focus(); return; } const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let b = null, bs = 1e9;
  for (const e of L) { if (e === a) continue; const q = e.getBoundingClientRect(), u = q.left + q.width / 2 - x, v = q.top + q.height / 2 - y, av = u * dx + v * dy, la = Math.abs(u * dy) + Math.abs(v * dx); if (av < 6) continue; const s = av + la * 1.6; if (s < bs) { bs = s; b = e; } } if (b) { b.focus(); AudioEngine.fx('ui'); }
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.code; if (k !== 'Escape') AudioEngine.avvia(); // primo tasto: sblocca l'audio if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(k) && !(k === 'Tab' && UI.aperto) && !(e.target.tagName === 'INPUT' && k.startsWith('ArrowL') || e.target.tagName === 'INPUT' && k === 'ArrowRight')) e.preventDefault();
  if (UI.aperto && (k === 'Enter' || k === 'NumpadEnter') && (e.repeat || performance.now() < blocco0)) { e.preventDefault(); return; }
  tasti.add(k); if (e.repeat) return;
  if (k === 'KeyF') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => { }); return; }
  if (k === 'KeyM') { mutoSiNo(); return; }
  if (UI.aperto) { const m = MOV[k]; if (m && !(e.target.tagName === 'INPUT' && m[0])) { naviga(...m); return; } if (/^(Digit|Numpad)[1-4]$/.test(k)) { const b = ui.querySelectorAll('.scheda')[+k.slice(-1) - 1]; if (b) b.click(); return; } if ((k === 'Escape' || k === 'KeyP') && UI.indietro && performance.now() > blocco0) UI.indietro(); return; }
  if (k === 'Escape' || k === 'KeyP') { UI.pausa(); return; }
  if (k === 'KeyJ') { In.modo = 'tasti'; In.attB = .16; } if (k === 'KeyK') { In.modo = 'tasti'; In.agoB = .16; } if (k === 'Space' || k === 'ShiftLeft' || k === 'ShiftRight' || k === 'KeyL') In.scattoB = .16; if (k === 'KeyE') In.usaB = .16;
  if (k === 'KeyT' && G.room && G.room.tut && !G.trans && G.stato === 'gioco') entraPorta({ ...G.run.grafo.col[0][0], i: 0 });
});
addEventListener('keyup', e => { tasti.delete(e.code); if (e.code === 'Space' && UI.aperto) e.preventDefault(); });
function mutoSiNo() { const o = profilo.opz; o.muto = !o.muto; AudioEngine.imposta(o); AudioEngine.avvia(); AudioEngine.fx('ui'); salva(); const b = ui.querySelector('[data-m]'); if (b) b.textContent = UI.vMuto(); }
const punta = e => { const r = palco.getBoundingClientRect(); In.ax = (e.clientX - r.left) / r.width * W; In.ay = (e.clientY - r.top) / r.height * H; };
addEventListener('pointermove', e => { punta(e); if (Math.abs(e.movementX) + Math.abs(e.movementY) > 1) In.modo = 'mouse'; });
addEventListener('pointerdown', () => AudioEngine.avvia(), true); addEventListener('pointerup', () => AudioEngine.avvia(), true);
palco.addEventListener('pointerdown', e => { if (UI.aperto) return; punta(e); In.modo = 'mouse'; if (e.button === 0) { In.att = true; In.attB = .16; } if (e.button === 2) In.agoB = .16; e.preventDefault(); });
addEventListener('pointerup', e => { if (e.button === 0) In.att = false; }); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => { tasti.clear(); In.att = false; UI.pausa(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { UI.pausa(); if (AudioEngine.ctx) AudioEngine.ctx.suspend(); } else if (AudioEngine.ctx) AudioEngine.avvia(); });
const padPrima = {}; let padNav = 0;
function leggiComandi() {
  let x = 0, y = 0; for (const k of tasti) if (MOV[k]) { x += MOV[k][0]; y += MOV[k][1]; } x = clamp(x, -1, 1); y = clamp(y, -1, 1); if (tasti.has('KeyJ')) In.attB = Math.max(In.attB, .02);
  const pad = navigator.getGamepads ? [...navigator.getGamepads()].find(p => p && p.connected && p.mapping === 'standard') : null;
  if (pad) {
    const B2 = i => pad.buttons[i] && pad.buttons[i].value > .4, giu = i => { const v = B2(i), r = v && !padPrima[i]; padPrima[i] = v; return r; }, lx = pad.axes[0], ly = pad.axes[1], rx = pad.axes[2], ry = pad.axes[3]; const a = giu(0), b = giu(1), xx = giu(2), yy = giu(3), rb = giu(5), rt = giu(7), lb = giu(4), lt = giu(6), st = giu(9); if (a || b || xx || rb || rt || st) AudioEngine.avvia();
    if (UI.aperto) { const dx = (B2(15) ? 1 : 0) - (B2(14) ? 1 : 0) || (Math.abs(lx) > .6 ? Math.sign(lx) : 0), dy = (B2(13) ? 1 : 0) - (B2(12) ? 1 : 0) || (Math.abs(ly) > .6 ? Math.sign(ly) : 0); if (dx || dy) { if (performance.now() > padNav) { padNav = performance.now() + 220; naviga(dx, dx ? 0 : dy); } } else padNav = 0; if (a && document.activeElement.tagName === 'BUTTON') document.activeElement.click(); else if ((b || st) && UI.indietro && performance.now() > blocco0) UI.indietro(); }
    else { if (Math.hypot(lx, ly) > .22) { x = lx; y = ly; In.modo = 'pad'; } if (Math.hypot(rx, ry) > .35) { In.stick = Math.atan2(ry, rx); In.modo = 'pad'; } else if (In.modo === 'pad') In.stick = null; if (xx || rt) In.attB = .16; if (B2(2) || B2(7)) In.attB = Math.max(In.attB, .02); if (b || rb) In.agoB = .16; if (a || lb || lt) In.scattoB = .16; if (yy) In.usaB = .16; if (st) UI.pausa(); }
  }
  In.x = x; In.y = y;
}

/* ---------- ciclo ---------- */
let ultimo = performance.now(), resto = 0;
/* scala intera in pixel fisici: ogni pixel stampato è un quadrato esatto, a qualunque densità di schermo */
function adatta() {
  const d = window.devicePixelRatio || 1, m = Math.min(innerWidth * d / PW, innerHeight * d / PH), k = profilo.opz.riempi || m < 1 ? m : Math.floor(m), w = PW * k / d, h = PH * k / d;
  Object.assign(palco.style, { width: w + 'px', height: h + 'px', left: Math.floor((innerWidth - w) / 2 * d) / d + 'px', top: Math.floor((innerHeight - h) / 2 * d) / d + 'px' });
}
addEventListener('resize', adatta);
function quadro(ora) {
  requestAnimationFrame(quadro); let dt = Math.min(.1, (ora - ultimo) / 1000); ultimo = ora; if (dt < 0) dt = 0; leggiComandi(); if (G.run) AudioEngine.atto = G.run.atto; resto += dt; let n = 0; while (resto >= 1 / 60 && n++ < 5) { passo(1 / 60); resto -= 1 / 60; } if (n >= 5) resto = 0; stampa();
}
function stampa() { if (G.room) disegna(); else if (!UI.aperto || UI.aperto.classList.contains('titolo')) copertina(); if (UI.aperto) UI.stampa(); if (G.trans) voltata(G.trans); pubblica(); }
impostaCanvas($('#tela')); AudioEngine.imposta(profilo.opz); adatta(); UI.titolo(); requestAnimationFrame(quadro);
