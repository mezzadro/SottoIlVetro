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
  /* anello di fuoco: fondo pieno e filo netto di 1px, bianco; vermiglio se l'azione non si può annullare */
  fuoco(x, y, w, h, rischio) { box(x, y, w, h, this.k); box(x + 1, y + 1, w - 2, h - 2, null, rischio ? C.r : this.w); }
  /* o.rischio: chiede una seconda pressione. o.su: () => vero | falso, stampa un interruttore */
  bott(s, x, y, dati, o = {}) {
    const w = o.w || Math.max(largo(s, 1, 1), o.rischio ? largo(t('ui.sicuro'), 1, 1) : 0) + 15; if (o.rischio) dati = { ...dati, rischio: '' };
    this.b(x, y, w, 17, { cls: 'bott', dati, lab: s, ...o }, (a, k, c, e) => {
      const arma = o.rischio && UI.armato(e); if (a) this.fuoco(x, y, w, 17, o.rischio); else box(x, y, w, 17, this.w, e.disabled ? C.g : this.k); if (arma) { box(x, y, w, 17, C.r, C.k); box(x + 1, y + 1, w - 2, 15, null, C.w); k = C.w; }
      testo(arma ? t('ui.sicuro') : e.textContent, x + 7, y + 5, e.disabled ? C.g : k, { gr: 1 }); if (o.su) { const su = o.su(), q = x + w - 25; box(q, y + 4, 18, 9, su ? k : null, k); box(su ? q + 10 : q + 2, y + 6, 6, 5, su ? a ? this.k : this.w : k); } }); return x + w + 6; }
}
const UI = {
  aperto: null, indietro: null, pag: null, arma: null, testa: 0,
  /* azioni irreversibili: la prima pressione arma il pulsante, la seconda esegue. Spostarsi, Esc/B o tre secondi e mezzo lo disarmano */
  armato(b) { const a = this.arma; if (a && a.b === b && (document.activeElement !== b || performance.now() - a.t > 3500)) this.arma = null; return !!this.arma && this.arma.b === b; },
  sicuro(b) { const ora = performance.now(); if (this.armato(b)) { if (ora - this.arma.t < 250) return false; this.arma = null; return true; } b.focus({ preventScroll: true }); this.arma = { b, t: ora }; b.setAttribute('aria-label', b.textContent + ': ' + t('ui.sicuro')); AudioEngine.fx('vuotoago'); return false; },
  torna() { if (this.arma && this.armato(this.arma.b)) { this.arma = null; return; } if (this.indietro && performance.now() > blocco0) this.indietro(); },
  mostra(cls, fn, back) {
    InputManager.ascolto = null; InputManager.prova = false; ui.innerHTML = ''; this.arma = null; this.testa = 0; const d = document.createElement('section'); d.className = cls; ui.appendChild(d); this.pag = new Pagina(d); fn(this.pag); this.aperto = d; this.indietro = back || null; blocco0 = performance.now() + (G.room ? 420 : 60); In.attB = In.agoB = In.scattoB = 0; In.att = false;
    const f = d.querySelector('[data-f]') || d.querySelector('button:not(:disabled)'); if (f) f.focus({ preventScroll: true }); palco.classList.remove('lotta'); return d;
  },
  chiudi() { ui.innerHTML = ''; this.aperto = null; this.indietro = null; G.stato = 'gioco'; palco.classList.add('lotta'); ultimo = performance.now(); },
  lega(d, sel, fn) { d.querySelectorAll(sel).forEach((b, i) => { b.addEventListener('click', () => { if (performance.now() < blocco0) return; AudioEngine.avvia(); if (b.dataset.rischio !== undefined && !this.sicuro(b)) return; AudioEngine.fx('ui'); fn(b, i); }); b.addEventListener('pointermove', e => { if (!b.disabled && document.activeElement !== b && (e.movementX || e.movementY)) b.focus({ preventScroll: true }); }); /* solo se il mouse si muove: un foglio nuovo sotto un puntatore fermo non ruba il fuoco */ }); },
  stampa() {
    identita(); tutto(); const c = this.aperto.classList;
    if (c.contains('finale')) box(0, 0, PW, PH, C.k); else if (c.contains('foglio')) { box(0, 0, PW, PH, C.w); box(6, 5, 468, 1, C.k); } else if (c.contains('inserto')) { box(IN.x + 4, IN.y + 4, IN.w, IN.h, scacchi(C.k)); box(IN.x, IN.y, IN.w, IN.h, C.w, C.k); }
    for (const o of this.pag.ops) o();
  },

  titolo() {
    G.stato = 'menu'; G.room = null; G.run = null; AudioEngine.atto = 0; const V = [['via', t('titolo.via'), profilo.record ? t('titolo.record', { n: profilo.record }) : ''], ['giorno', t('titolo.giorno'), t('titolo.oggi')]];
    if (profilo.tiraturaMax) V.push(['tir', t('titolo.tiratura'), t('titolo.di', { a: profilo.tiratura + 1, b: profilo.tiraturaMax + 1 })]); V.push(['righe', t('titolo.righe'), t('titolo.frammenti', { n: profilo.frammenti })], ['mem', t('titolo.madre'), t('titolo.di', { a: profilo.memorie.length, b: MEMORIE.length })], ['opz', t('ui.impostazioni'), LOC.lingua.toUpperCase()]);
    const d = this.mostra('titolo', P => {
      const k = largo(t('gioco.riga2'), 4, 1) > 190 ? 3 : 4; P.t(t('gioco.riga1'), 14, 20 + (4 - k) * 8, { k, gr: 1 }); P.t(t('gioco.riga2'), 14, 58, { k, gr: 1 }); P.par(t('titolo.intro'), 15, 108, 186); P.d(k => box(15, 152, 186, 2, k)); P.t('v1.7', 201, 256, { al: 'r' });
      V.forEach(([a, n, q], i) => { const y = 154 + i * 15; P.b(15, y, 186, 15, { dati: { a }, lab: n, fuoco: !i }, (f, k, c) => { box(15, y + 14, 186, 1, C.k); if (f) P.fuoco(15, y, 186, 15); testo(n, f ? 20 : 15, y + 4, k, { gr: 1 }); testo(q, 197, y + 4, k, { al: 'r' }); }); });
    });
    this.lega(d, 'button', b => ({ via: () => this.parti(), giorno: () => this.parti(true), righe: () => this.righe(), mem: () => this.foglioMadre(), opz: () => this.opzioni(() => this.titolo()), tir: () => { profilo.tiratura = (profilo.tiratura + 1) % (profilo.tiraturaMax + 1); salva(); this.titolo(); $('[data-a=tir]').focus(); } })[b.dataset.a]());
  },
  parti(giorno) {
    AudioEngine.avvia(); let seed = Math.floor(Math.random() * 90000) + 10000; if (giorno) { const n = new Date(); seed = hashStr('giorno' + n.getUTCFullYear() + '-' + n.getUTCMonth() + '-' + n.getUTCDate()) % 90000 + 10000; }
    nuovaRun(seed, !!giorno); G.morteUI = false; timbri = []; const tut = !profilo.tutorial && !giorno; ui.innerHTML = ''; this.aperto = null; palco.classList.add('lotta'); In.attB = In.agoB = In.scattoB = 0; In.att = false;
    G.stato = 'trans'; voltaPagina(() => { creaStanza(tut ? { tut: true, premioDi: 'ink', bozza: 'pulita' } : G.run.grafo.col[0][0]); hpVista = G.p.hp; });
  },
  scelta() { G.stato = 'scelta'; },

  /* schede di scelta. V: [{n, tag, e, d, m, arte(x,y,w,h), delta, patto}]. e = effetto breve.
     Testo normale: affiancate. Testo grande: una per riga, a scala doppia. La scheda a fuoco mostra il comando */
  schede(P, V, y, h, dati, o = {}) {
    const x0 = o.x || IN.x + 7, tot = o.w || IN.w - 14, k2 = grande() > 1, n = V.length, passoR = Math.floor(((o.hr || h) + 3) / n), yr = o.yr || y, w = k2 ? tot : Math.floor((tot - (n - 1) * 6) / n), ha0 = 30;
    const comando = (x, yy, f, i, r) => { if (!f) { testo(i + 1, x, yy, r, { al: 'r' }); return; } const L = pezzi(o.via || 'raccogli.scegli', { tasto: conferma() }), l = largoPezzi(L); if (l > w - 10) L.length = 1; stampaPezzi(L, x, yy, r, { al: 'r' }); };
    V.forEach((v, i) => { const x = k2 ? x0 : x0 + i * (w + 6), yy = k2 ? yr + i * passoR : y, hh = k2 ? passoR - 3 : h;
      P.b(x, yy, w, hh, { cls: 'scheda', dati: dati(i), lab: `${v.n}. ${v.d}`, fuoco: v.fuoco }, (f, k, c) => {
        if (f) { P.fuoco(x, yy, w, hh); P.scelta = v; } else box(x, yy, w, hh, c, P.k); const T = f !== P.nero ? { t: TINTE.negativo } : {}, segni = (q, z, kk) => { for (const a of v.tag || []) { icona(a, q, z, { ...T, k: kk }); q += 9 * kk; } return v.tag ? q + kk : q; };
        if (k2) {
          let q = x + 7; if (v.arte) { ritaglia(x + 2, yy + 2, 38, hh - 4); v.arte(x + 2, yy + 2, 38, hh - 4); tutto(); box(x + 40, yy + 1, 1, hh - 2, k); q = x + 47; } const lw = x + w - q - 6; testo(v.n, segni(q, yy + 2, 2), yy + 2, k, { k: 2, gr: largo(v.n, 2, 1) + (v.tag || []).length * 18 < lw - 60 }); comando(x + w - 6, yy + 5, f, i, k);
          const z = paragrafo(v.e || v.d, q, yy + (n > 3 ? 17 : 19), lw, k, { k: 2, h: 8 }); if (v.m) testo(v.em || v.m, q, z, C.r, { k: 2 }); if (v.delta) stampaPezzi(pezziDelta(v.delta, f !== P.nero), q, yy + hh - (n > 3 ? 8 : 11), k); return; }
        let q = yy + 5; if (v.arte) { ritaglia(x + 2, yy + 2, w - 4, ha0); v.arte(x + 2, yy + 2, w - 4, ha0); tutto(); box(x + 1, yy + ha0 + 2, w - 2, 1, k); q = yy + ha0 + 7; }
        const nx = segni(x + 6, q, 1); q = paragrafo(v.n, nx, q, x + w - 5 - nx, k, { gr: 1 }) + 3; q = paragrafo(v.e || v.d, x + 6, q, w - 11, k); if (v.m) paragrafo(v.m, x + 6, q + 2, w - 11, C.r);
        if (v.delta) { const d = v.delta, L = avvolgi(d.nome, w - 14, 1, 1).slice(0, 3), nh = L.length * 9 + 14, ny = yy + hh - 17 - nh, su = d.su; box(x + 3, ny, w - 6, nh, su ? f ? C.w : C.k : f ? C.k : C.w, su ? C.k : f ? C.w : C.g); const r = su !== f ? C.w : C.k; icona(d.tag, x + 7, ny + 3, r === C.w ? { t: TINTE.negativo } : {}); testo(su ? t('delta.accende') : `${d.n}/${d.tot} →`, x + 17, ny + 3, r); L.forEach((s, j) => testo(s, x + 7, ny + 12 + j * 9, r, { gr: 1 })); } else if (v.patto) testo(v.patto, x + 6, yy + hh - 12, k);
        comando(x + w - 6, yy + hh - 12, f, i, k); }); });
  },
  chiose(asse, fine) {
    this.scelta(); const run = G.run; run.giro = (run.giro || 0) + 1; const giri = () => { const of = offriChiose(asse, run.giro);
      if (!of.length) { run.framm += 10; this.chiudi(); fine(); return; }
      const d = this.mostra('inserto', P => {
        P.t(t('chiose.scegli'), 88, 33, { k: 2, gr: 1 }); P.d(() => { if (InputManager.activeDevice === 'gamepad') stampaPezzi(pezzi('chiose.aiutoPad', { muovi: glifoCodice('PadCroce'), ok: glifoCodice('Pad0') }), 467, 37, C.k, { al: 'r' }); else testo(t('chiose.aiuto'), 467, 37, C.k, { al: 'r' }); });
        this.schede(P, of.map(c => ({ n: c.n + (ha(c.id) ? ' ×2' : ''), tag: [c.a, c.b].filter(Boolean), e: c.e, d: c.d, delta: delta(c), arte: (x, y, w, h) => stampaScheda(x, y, w, h, c) })), 53, 142, i => ({ id: of[i].id }), { yr: 50, hr: 174 });
        if (grande() < 2) P.d(k => { if (P.scelta) paragrafo(P.scelta.d, 88, 201, 379, k); });
        P.bott(t('chiose.ristampa', { n: run.ristampe }), 87, 226, { r: '' }, { dis: !run.ristampe }); P.t(t('chiose.composizioni'), 392, 231, { al: 'r' }); SINERGIE.forEach((s, i) => P.d(() => casellaSin(s, 398 + i * 17, 229)));
      });
      this.lega(d, '.scheda', b => { AudioEngine.fx('scelta'); const id = b.dataset.id; this.chiudi(); prendiChiosa(id); fine(); }); this.lega(d, '[data-r]', () => { if (run.ristampe > 0) { run.ristampe--; run.giro++; giri(); } }); }; giri();
  },
  memoria(i, fine) { this.scelta(); const m = MEMORIE[i], d = this.mostra('inserto', P => { P.t(m[0], 92, 38, { k: 3, gr: 1 }); P.d(k => box(92, 66, 370, 2, k)); P.par(m[1], 92, 80, 370, { k: 2, h: 10 }); P.bott(t('leggi.riponi'), 92, 222, {}); P.t(t('timbro.frammenti', { n: 10 }), 462, 228, { al: 'r' }); }); this.lega(d, 'button', () => { this.chiudi(); fine(); }); },
  corte(fine) {
    this.scelta(); const r = rngPer(G.run.seed, 'corte', G.room.k), of = r.shuffle(RELIQUIE.filter(q => !rel(q.id))).slice(0, 3), esci = v => { this.chiudi(); fine(v); };
    const d = this.mostra('inserto', P => { P.t(t('corte.n'), 88, 33, { k: 2, gr: 1 }); if (grande() < 2) P.par(t('corte.voce'), 88, 52, 379); this.schede(P, of.map(q => ({ n: q.n, d: q.d, m: q.m, em: q.em, ...(grande() > 1 ? { e: q.e } : {}), arte: (x, y, w, h) => stampaReliquia(x, y, w, h, q.id), patto: grande() > 1 ? '' : t('corte.patto') })), 74, 146, i => ({ id: of[i].id }), { yr: 53, hr: 168, via: 'raccogli.tratta' }); P.bott(t('corte.via'), 87, 225, { no: '' }, { fuoco: true }); P.t(t('corte.dura'), 467, 230, { al: 'r' }); }, () => esci(false));
    this.lega(d, '.scheda', b => { G.run.reliquie.push(b.dataset.id); const n = calcola(); esci(true); if (n.length) annuncia(n); else timbra(t('timbro.patto'), RELIQUIE.find(q => q.id === b.dataset.id).n); }); this.lega(d, '[data-no]', () => esci(false));
  },
  resoconto(P, y) {
    const r = G.run, sec = Math.floor(r.tempo), ch = Object.keys(r.chiose), si = SINERGIE.filter(s => r.sin[s.id]);
    [[t('resoconto.piano'), t('titolo.di', { a: r.piano, b: 400 })], [t('resoconto.tempo'), Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0')], [t('resoconto.uccisi'), r.uccisi], [t('resoconto.serrata'), t('resoconto.nemici', { n: r.maxSerrata })], [t('resoconto.edizione'), t(r.giornaliera ? 'resoconto.numeroG' : 'resoconto.numero', { n: r.seed })], [t('resoconto.frammenti'), '+' + r.framm], [t('resoconto.grani'), t('titolo.di', { a: profilo.grani, b: r.grani })]].forEach(([a, b], i) => { const q = y + i * 14; P.t(a, 16, q); P.t(b, 226, q, { al: 'r', gr: 1 }); P.d(k => box(16, q + 10, 210, 1, k)); });
    let q = P.par(ch.length ? t('resoconto.chiose', { n: ch.map(id => chiosa(id).n + (r.chiose[id] > 1 ? ' ×2' : '')).join(', ') }) : t('resoconto.nessuna'), 250, y, 214) + 5; if (si.length) q = P.par(t('resoconto.composizioni', { n: si.map(s => s.n).join(', ') }), 250, q, 214, { gr: 1 }) + 5; P.par(t('resoconto.restano'), 250, q, 214);
  },
  morte() {
    const r = G.run; chiudiConti(); const conv = RIGHE.some(q => riga(q.id) < q.c.length && q.c[riga(q.id)] <= profilo.frammenti);
    const d = this.mostra('foglio morte', P => { P.t(t('morte.n'), 14, 16, { k: 5, gr: 1 }); P.t(t('morte.d', { n: LOC.voce('causa.' + r.causa) || t('causa.ignota') }), 16, 62); P.d(k => box(16, 76, 448, 2, k)); this.resoconto(P, 88); let x = P.bott(t('ui.risali'), 16, 224, { a: 'via' }, { fuoco: true }); x = P.bott(t('morte.righe', { n: profilo.frammenti }), x, 224, { a: 'righe' }); P.bott(t('ui.frontespizio'), x, 224, { a: 't' }); if (conv) P.t(t('morte.conviene'), 16, 248); });
    this.lega(d, 'button', b => ({ via: () => this.parti(), righe: () => this.righe(), t: () => this.titolo() })[b.dataset.a]());
  },
  righe(sel = 0) {
    G.room = null; G.run = null; G.stato = 'menu'; const d = this.mostra('foglio', P => { P.t(t('titolo.righe'), 14, 14, { k: 3, gr: 1 }); P.t(t('righe.d'), 16, 42); P.t(t('titolo.frammenti', { n: profilo.frammenti }), 464, 42, { al: 'r', gr: 1 }); P.d(k => box(16, 55, 448, 2, k));
      RIGHE.forEach((q, i) => { const l = riga(q.id), c = q.c[l], y = 57 + i * 17, no = c === undefined || c > profilo.frammenti; P.b(16, y, 448, 17, { cls: 'riga', dati: { i }, lab: `${q.n}. ${q.d}` }, (f, k, ca) => { box(16, y + 16, 448, 1, C.k); if (f) P.fuoco(16, y, 448, 17); const z = no ? f ? C.i : C.g : k; testo(q.n, f ? 21 : 17, y + 5, z, { gr: 1 }); if (grande() < 2) testo(q.d, 122, y + 5, f ? k : C.k); else if (f) paragrafo(q.d, 16, 213, 448, C.k, { k: 2, h: 8 }); for (let j = 0; j < q.c.length; j++) box(390 + j * 8 - q.c.length * 4, y + 5, 6, 6, j < l ? z : null, z); testo(c === undefined ? t('righe.incisa') : c, 460, y + 5, z, { al: 'r', gr: 1 }); }); });
      const yb = grande() > 1 ? 248 : 230, x = P.bott(t('ui.risali'), 16, yb, { via: '' }); P.bott(t('ui.frontespizio'), x, yb, { t: '' }); }, () => this.titolo());
    this.lega(d, '.riga', (b, i) => { const q = RIGHE[i], c = q.c[riga(q.id)]; if (c === undefined || c > profilo.frammenti) { AudioEngine.fx('vuotoago'); return; } profilo.frammenti -= c; profilo.righe[q.id] = riga(q.id) + 1; salva(); AudioEngine.fx('timbro'); this.righe(i); }); this.lega(d, '[data-via]', () => this.parti()); this.lega(d, '[data-t]', () => this.titolo()); d.querySelectorAll('.riga')[sel].focus();
  },
  foglioMadre() {
    let letta = Math.min(...profilo.memorie, 99); const d = this.mostra('foglio', P => { P.t(t('titolo.madre'), 14, 14, { k: 3, gr: 1 }); P.d(k => box(16, 42, 448, 2, k));
      MEMORIE.forEach((m, i) => { const y = 48 + i * 14, c = profilo.memorie.includes(i); if (!c) { P.d(() => box(18, y + 4, 60 + i * 13 % 40, 5, scacchi(C.i))); return; } P.b(16, y, 130, 14, { cls: 'voce', dati: { i }, lab: m[0] }, (f, k, ca) => { if (f) { P.fuoco(16, y, 130, 13); letta = i; } testo(m[0], 20, y + 3, k, { gr: 1 }); }); });
      P.d(k => { if (letta > 90) { paragrafo(t('leggi.bianco'), 166, 52, 296, k, { k: 2, h: 10 }); return; } const y = paragrafo(MEMORIE[letta][0], 166, 50, 296, k, { k: 2, gr: 1 }); paragrafo(MEMORIE[letta][1], 166, y + 6, 296, k, { k: 2, h: 10 }); }); P.bott(t('ui.frontespizio'), 16, 232, { t: '' }); }, () => this.titolo()); this.lega(d, '[data-t]', () => this.titolo());
  },
  /* ---------- Impostazioni: tre fogli, Generale, Tastiera e Controller ---------- */
  testata(P, scheda) {
    P.t(t('ui.impostazioni'), 16, 21, { k: 2, gr: 1 }); let x = 464; for (const k of ['controller', 'tastiera', 'generale']) { const w = largo(t('opz.' + k), 1, 1) + 14; x -= w; const x0 = x, su = k === scheda; P.b(x0, 24, w, 18, { dati: su ? { scheda: k, su: '' } : { scheda: k }, lab: t('opz.' + k) }, (f, ink) => { box(x0, 24, w, 19, su ? C.w : C.i, C.k); if (su) box(x0 + 1, 41, w - 2, 2, C.w); testo(t('opz.' + k), x0 + 7, 30, C.k, { gr: su }); if (f) { P.fuoco(x0, 24, w, 18); testo(t('opz.' + k), x0 + 7, 30, C.w, { gr: su }); } }); x -= 4; }
    P.ops.unshift(() => box(16, 42, 448, 1, C.k));
  },
  legaTestata(d, torna) { this.lega(d, '[data-scheda]', b => this.scheda(b.dataset.scheda, torna)); },
  scheda(k, torna) { if (k === 'generale') this.opzioni(torna); else this.comandi(torna, { d: k === 'controller' ? 'gamepad' : 'keyboard' }); const b = $(`[data-scheda=${k}]`); if (b) b.focus({ preventScroll: true }); },
  opzioni(torna) {
    const o = profilo.opz, INT = [['m', () => this.vMuto(), () => !o.muto, 'audio'], ['g', () => t('opz.grande'), () => o.grande, 'grande'], ['s', () => t('opz.riduci'), () => o.riduci, 'riduci'], ['z', () => this.vRiempi(), null, 'formato']];
    const d = this.mostra('foglio', P => { this.testata(P, 'generale'); let nota = ''; const spiega = (e, k) => { if (document.activeElement === e) nota = t('opz.spiega.' + k); }; P.d(() => { nota = t('opz.spiega.scheda'); });
      P.t(t('opz.lingua'), 16, 56, { gr: 1 }); ['it', 'en'].forEach((l, i) => { const x = 76 + i * 88, su = () => LOC.lingua === l; P.b(x, 51, 84, 17, { dati: { l }, lab: LOC.nomi[l], fuoco: su() }, (f, k, c, e) => { spiega(e, 'lingua'); if (f) P.fuoco(x, 51, 84, 17); else box(x, 51, 84, 17, C.w, C.k); if (su()) icona('fatto', x + 6, 56, f ? { t: TINTE.negativo } : {}); testo(LOC.nomi[l], x + 17, 56, k, { gr: su() }); }); });
      ['generale', 'musica', 'effetti'].forEach((k0, i) => { const y = 79 + i * 18, n = t(['opz.volume', 'opz.cadenza', 'opz.effetti'][i]); P.t(n, 16, y, { gr: 1 }); const e = P.el('input', 76, y - 3, 148, 13, { dati: { k: k0 }, lab: n }); e.type = 'range'; e.min = 0; e.max = 100; e.value = o[k0] * 100; P.d(k => { spiega(e, 'volume'); righelloPx(76, y - 1, 148, 10, o[k0], 10, C.k); if (document.activeElement === e) { box(74, y - 3, 152, 14, null, k); box(73, y - 4, 154, 16, null, k); } testo(Math.round(o[k0] * 100), 248, y, k, { al: 'r' }); }); });
      INT.forEach(([a, lab, su, sp], i) => { const y = 134 + i * 20; P.bott(lab(), 16, y, { [a]: '' }, { w: 232, su }); P.d(() => { const e = d0().querySelector(`[data-${a}]`); spiega(e, sp); if (a === 'm') { const g = InputGlyph('muteAudio', { stato: document.activeElement === e ? 'inverso' : '' }); if (g.codice) g.disegna(218 - g.w, y + 3); } }); });
      P.bott(t('ui.indietro'), 16, 240, { b: '' }); P.d(k => { spiega(d0().querySelector('[data-b]'), 'indietro'); box(16, 217, 448, 16, C.w, k); testo(nota, 22, 221, k); });
      // a destra: tre trucchi con la loro figura, poi l'anteprima del testo
      const figura = (i, y) => { box(272, y, 26, 24, C.i, C.k); if (i < 2) { if (i) { box(284, y + 1, 7, 22, C.k); for (let j = 3; j < 22; j += 4) box(286, y + j, 3, 1, C.i); } else box(286, y + 1, 11, 22, scacchi(C.k, C.g)); box(276, y + 11, i ? 18 : 11, 1, C.w); box(276, y + 12, i ? 18 : 11, 1, C.k); for (const [a, b] of [[0, 0], [1, 1], [2, 2], [2, 0], [0, 2]]) pt((i ? 293 : 285) + a, y + 10 + b, C.k); } else { icona('carta', 276, y + 3); icona('ink', 286, y + 3); icona('carta', 276, y + 14); box(286, y + 14, 8, 7, C.k); box(288, y + 16, 4, 3, C.w); } };
      ['muro', 'vuoto', 'tag'].forEach((k, i) => { const y = 51 + i * 28; P.d(() => figura(i, y)); const L = avvolgi(t('opz.trucchi.' + k), 158); L.forEach((s, j) => P.t(s, 306, y + (L.length > 1 ? 4 : 9) + j * 9)); });
      P.t(t('opz.esempio'), 272, 140, { gr: 1 }); P.d(() => { const c = chiosa('segnalibro'); box(272, 150, 192, 62, C.i, C.k); tooltip(368, 183 + 18 * grande(), { icone: [c.a], nome: c.n, effetto: c.e, azione: pezzi('raccogli.via', { tasto: conferma() }) }, [272, 150, 192, 62]); }); }, torna); const d0 = () => this.aperto; this.senzaAttesa();
    d.querySelectorAll('input').forEach(i => i.addEventListener('input', () => { o[i.dataset.k] = i.value / 100; if (i.value > 0 && o.muto) o.muto = false; AudioEngine.avvia(); AudioEngine.imposta(o); d.querySelector('[data-m]').textContent = this.vMuto(); salva(); }));
    d.querySelectorAll('input').forEach(i => i.addEventListener('change', () => { if (i.dataset.k !== 'musica') AudioEngine.fx('timbro'); })); const cambia = (k, f) => b => { o[k] = !o[k]; b.setAttribute('aria-pressed', o[k]); salva(); if (f) f(b); };
    this.lega(d, '[data-g]', cambia('grande')); this.lega(d, '[data-s]', cambia('riduci')); this.lega(d, '[data-m]', () => mutoSiNo()); this.lega(d, '[data-z]', cambia('riempi', b => { b.textContent = this.vRiempi(); adatta(); })); this.lega(d, '[data-b]', torna); this.legaTestata(d, torna);
    for (const [a, k] of [['g', 'grande'], ['s', 'riduci']]) d.querySelector(`[data-${a}]`).setAttribute('aria-pressed', !!o[k]);
    this.lega(d, '[data-l]', b => { cambiaLingua(b.dataset.l); this.opzioni(torna); });
  },
  /* i fogli delle impostazioni si aprono apposta: niente attesa contro i tasti premuti per sbaglio */
  senzaAttesa() { blocco0 = 0; },
  vMuto: () => `${t('opz.audio')}: ${t(profilo.opz.muto ? 'opz.muto' : 'opz.acceso')}`,
  vVibra: () => `${t('pad.vibrazione')}: ${t(profilo.opz.vibra ? 'opz.si' : 'opz.no')}`,
  vRiempi: () => `${t('opz.formato')}: ${t(profilo.opz.riempi ? 'opz.riempi' : 'opz.intero')}`,

  /* rimappatura. st: {d} dispositivo; {a, i} casella scelta; fase: '' | 'ascolta' | 'conflitto' | 'prova'; c: comando proposto; nota: () => [pezzi, rosso] */
  comandi(torna, st = {}) {
    const IM = InputManager, pad = st.d === 'gamepad', dv = pad ? 'gamepad' : 'keyboard', m = IM.strato(dv), A = pad ? AZIONI_PAD : AZIONI, X = 113, LW = pad ? 57 : 117, altro = st.fase === 'conflitto' ? IM.conflitto(st.a, st.i, st.c) : null, nome = a => t('tasti.' + a), vai = (o = {}) => this.comandi(torna, { d: st.d, ...o }), qua = { a: st.a, i: st.i };
    const asc = st.fase === 'ascolta', scambio = altro && !!m[st.a][st.i], sopra = altro && !IM.ultimaPausa(m, altro.azione, altro.posto), frase = (k, p, rosso) => () => [pezzi(k, p), rosso];
    const d = this.mostra('foglio comandi', P => { this.testata(P, pad ? 'controller' : 'tastiera'); P.t(t('tasti.azione'), 16, 47); for (let i = 0; i < POSTI; i++) P.t(i + 1, X + i * LW + 4, 47);
      A.forEach((a, r) => { const y = 57 + r * 12, orfana = !m[a].some(Boolean); P.t(nome(a), 16, y + 2, { gr: 1 }); P.d(() => box(16, y + 11, pad ? 264 : 448, 1, C.i));
        for (let i = 0; i < POSTI; i++) { const x = X + i * LW, w = LW - 4, qui = st.a === a && st.i === i, urto = altro && altro.azione === a && altro.posto === i; P.b(x, y, w, 12, { cls: 'tasto', dati: { a, i }, lab: `${nome(a)} ${i + 1}: ${IM.nome(m[a][i]) || t('tasti.nessuno')}`, fuoco: qui && !altro }, f => {
          if (f && !(qui && asc)) P.fuoco(x - 1, y - 1, w + 2, 14); else if (qui && !asc) box(x, y, w, 12, C.w, C.k); else if (orfana) box(x, y, w, 12, null, C.r); InputGlyph(a, { dispositivo: dv, posto: i, stato: qui && asc ? 'ascolto' : urto ? 'conflitto' : f ? 'inverso' : '' }).disegna(x + 4, y); }); } });
      if (pad) this.pannelloPad(P, st);
      const n = asc ? () => [pezzi(pad ? 'tasti.premiPad' : 'tasti.premi', { azione: nome(st.a), s: Math.max(1, Math.ceil((IM.scade - performance.now()) / 1000)) })] : altro ? frase('tasti.conflitto', { tasto: glifoCodice(st.c), azione: nome(altro.azione) }, 1) : st.fase === 'prova' ? frase('pad.provaD', { start: glifoCodice('Pad9') }) : st.nota || (pad ? () => [pezzi('tasti.aiutoPad', { ok: glifoCodice('Pad0'), svuota: glifoCodice('Pad3'), no: glifoCodice('Pad1') })] : frase('tasti.aiuto'));
      P.d(k => { const [L, rosso] = n(); box(16, 217, 448, 16, C.w, rosso ? C.r : C.k); stampaPezzi(L, 22, 221, rosso ? C.r : k); });
      let x = 16; if (altro) { if (scambio) x = P.bott(t('tasti.scambia'), x, 237, { modo: 'scambia' }, { fuoco: true }); if (sopra) x = P.bott(t('tasti.sovrascrivi'), x, 237, { modo: 'sovrascrivi' }, { fuoco: x === 16 }); P.bott(t('tasti.annulla'), x, 237, { no: '' }, { fuoco: x === 16 }); }
      else { x = P.bott(t('ui.indietro'), x, 237, { b: '' }, { fuoco: !st.a }); x = P.bott(t(pad ? 'tasti.ripristinaPad' : 'tasti.ripristina'), x, 237, { rip: dv }, { rischio: 1 }); P.bott(t('tasti.ripristinaTutto'), x, 237, { rip: '' }, { rischio: 1 }); } }, altro || asc || st.fase === 'prova' ? () => vai(qua) : torna); this.senzaAttesa();
    const fatto = (c, modo) => { const senza = IM.assegna(st.a, st.i, c, modo); salvaTasti(); AudioEngine.fx('timbro'); vai({ ...qua, nota: senza ? frase('tasti.senza', { azione: nome(senza) }, 1) : frase('tasti.fatto', { azione: nome(st.a), tasto: glifoCodice(IM.norma(c)) }) }); };
    if (asc) { IM.scade = performance.now() + 8000; // chi ha solo l'altro dispositivo non resta bloccato in attesa
      IM.ascolto = c => { // riceve il prossimo comando, prima di chiunque altro
        if (c === 'Escape') { vai(qua); return; } const k = IM.norma(c); if (IM.diPad(k) !== pad) { if (pad && k.startsWith('Mouse')) vai(qua); return; }
        if (IM.riservato(k)) { vai({ ...qua, nota: frase('tasti.riservato', { tasto: pad ? glifoCodice(k.replace(/^(StickR).$/, '$1')) : IM.nome(k) || c }, 1) }); return; }
        if (IM.conflitto(st.a, st.i, k)) { AudioEngine.fx('vuotoago'); vai({ ...qua, fase: 'conflitto', c: k }); return; } fatto(k); }; }
    IM.prova = st.fase === 'prova';
    this.lega(d, '.tasto', b => vai({ a: b.dataset.a, i: +b.dataset.i, fase: 'ascolta' })); this.lega(d, '[data-modo]', b => fatto(st.c, b.dataset.modo)); this.lega(d, '[data-no]', () => vai(qua)); this.lega(d, '[data-b]', () => st.fase === 'prova' ? vai() : torna()); this.legaTestata(d, torna);
    this.lega(d, '[data-rip]', b => { IM.ripristina(b.dataset.rip || undefined); salvaTasti(); vai({ nota: frase('tasti.ripristinati') }); }); this.lega(d, '[data-prova]', () => vai(st.fase === 'prova' ? {} : { fase: 'prova' }));
    this.lega(d, '[data-v]', b => { profilo.opz.vibra = IM.vibrazione = !profilo.opz.vibra; b.textContent = this.vVibra(); salva(); IM.vibra('piombo'); });
    d.querySelectorAll('input').forEach(e => e.addEventListener('input', () => { IM.zone[e.dataset.z] = e.value / 100; salvaTasti(); }));
    this.svuota = b => { const a = b.dataset.a, i = +b.dataset.i; if (!m[a][i]) return; AudioEngine.fx('vuotoago'); if (!IM.svuota(a, i, dv)) { vai({ a, i, nota: frase('tasti.ultimaPausa', {}, 1) }); return; } salvaTasti(); vai({ a, i, nota: m[a].some(Boolean) ? null : frase('tasti.senza', { azione: nome(a) }, 1) }); };
  },
  /* metà destra della scheda Controller: prova dal vivo, zone morte, vibrazione */
  pannelloPad(P, st) {
    const IM = InputManager, X = 292; P.d(() => testo(t(IM.pad ? 'pad.collegato' : IM.estraneo ? 'pad.estraneo' : 'pad.assente'), X, 47, C.k));
    const leva = (cx, l, i, premi) => P.d(() => { const p = IM.pad, z = IM.zone[l] * 16, g = p ? p.grezzi : [0, 0, 0, 0], vivo = Math.hypot(...(p ? p[l] : [0, 0])) > 0, k = Math.min(1, 1 / (Math.hypot(g[i], g[i + 1]) || 1)); disco(cx, 78, 17, 17, C.w, C.k); disco(cx, 78, z, z, scacchi(C.i, C.w)); box(cx - 1, 77, 2, 2, C.g); const x = Math.round(cx + g[i] * k * 14), y = Math.round(78 + g[i + 1] * k * 14); box(x - 2, y - 2, 5, 5, vivo || p && p.giu.has(premi) ? C.r : C.k); });
    leva(X + 17, 'sx', 0, 'Pad10'); leva(X + 55, 'dx', 2, 'Pad11');
    P.d(() => { const su = n => !!IM.pad && IM.pad.giu.has('Pad' + n), riga = (L, x, y) => { for (const n of L) { const s = Glifi.di('Pad' + n); Glifi.stampa(s, x, y, su(n) ? ROSSO : null); x += s.w + 2; } return x; };
      riga([6, 4, 5, 7], X + 80, 59); const x = riga([2, 0, 1, 3], X + 80, 73) + 3; Glifi.stampa(Glifi.di('PadCroce'), x, 73); [12, 13, 14, 15].forEach((n, i) => { if (su(n)) box(x + [4, 4, 1, 7][i], 73 + [1, 7, 4, 4][i], 3, 3, C.r); }); riga([8, 9], X + 80, 87); });
    ['sx', 'dx'].forEach((l, i) => { const y = 105 + i * 24, n = t(l === 'sx' ? 'pad.zonaSx' : 'pad.zonaDx'); P.t(n, X, y, { gr: 1 }); const e = P.el('input', X, y + 9, 172, 13, { dati: { z: l }, lab: n }); e.type = 'range'; e.min = ZONA.min * 100; e.max = ZONA.max * 100; e.step = 1; e.value = Math.round(IM.zone[l] * 100); P.d(k => { testo(IM.zone[l].toFixed(2), 464, y, k, { al: 'r' }); righelloPx(X, y + 10, 172, 10, (IM.zone[l] - ZONA.min) / (ZONA.max - ZONA.min), 8, C.k); if (document.activeElement === e) { box(X - 2, y + 8, 176, 14, null, k); box(X - 3, y + 7, 178, 16, null, k); } }); });
    P.bott(this.vVibra(), X, 156, { v: '' }, { w: 172 }); P.bott(t('pad.prova'), X, 177, { prova: '' }, { w: 172, fuoco: st.fase === 'prova' });
  },
  pausa() {
    if (G.stato !== 'gioco' || G.trans || !G.run) return; G.stato = 'pausa'; const r = G.run, ch = Object.keys(r.chiose); let nota;
    const d = this.mostra('inserto', P => { P.d(() => { nota = ['', t('pausa.aiuto')]; }); P.t(t('pausa.n'), 88, 33, { k: 2, gr: 1 }); const voce = (x, y, w, n, nt, disegna) => P.b(x, y, w, 11, { cls: 'voce', lab: n }, (f, k, c) => { if (f) { P.fuoco(x - 1, y - 1, w + 2, 13); nota = [n, nt, y]; } disegna(x, y, k, f); });
      P.t(t('pausa.edizione', { n: r.seed }) + (r.tir ? ', ' + t('pausa.tiratura', { n: r.tir + 1 }) : ''), 98 + largo(t('pausa.n'), 2, 1), 40);
      P.t(t('pausa.chiose'), 88, 54); if (!ch.length) P.t(t('pausa.vuoto'), 88, 66); const due = ch.length > 10; ch.forEach((id, i) => { const c = chiosa(id); voce(88 + (i >= 10 ? 96 : 0), 64 + i % 10 * 11, due ? 95 : 180, c.n, c.d, (x, y, k, f) => { const T = f ? { t: TINTE.negativo } : {}; icona(id, x + 1, y + 2, T); testo(c.n + (r.chiose[id] > 1 ? ' ×2' : ''), x + 11, y + 2, k); if (!due) { icona(c.a, x + 160, y + 2, T); if (c.b) icona(c.b, x + 170, y + 2, T); } }); });
      P.t(t('chiose.composizioni'), 290, 34); SINERGIE.forEach((s, i) => voce(290, 48 + i * 15, 177, s.n, Object.entries(s.c).map(([a, n]) => `${n} ${ASSI[a].nome}`).join(', ') + '. ' + s.d, (x, y, k, f) => { casellaSin(s, x, y - 1); testo(s.n, x + 19, y + 2, k, { gr: sin(s.id) }); }));
      P.t(t('pausa.riuscite'), 290, 111); Object.keys(ASSI).forEach((a, i) => { const l = r.livelli[a], A = ASSI[a]; voce(290, 121 + i * 11, 177, A.nome, A.liv.map((q, j) => t(l > j ? 'pausa.attiva' : 'pausa.soglia', { s: SOGLIE[j], n: q[0], d: q[1] })).join(' '), (x, y, k, f) => { icona(a, x + 1, y + 2, f ? { t: TINTE.negativo } : {}); testo(`${A.nome} ${conta(a)}`, x + 11, y + 2, k); testo(l ? A.liv[l - 1][0] : t('pausa.a', { n: SOGLIE[0] }), x + 173, y + 2, k, { al: 'r', gr: l }); }); });
      const ar = ARTICOLI.filter(a => art(a.id)); P.t(t('pausa.articoli'), 290, 158); if (!ar.length) P.t(t('pausa.nessuno'), 290, 169); const c2 = Math.max(89, ...ar.map((a, i) => i % 2 ? 0 : largo(a.n) + 5)); ar.forEach((a, i) => voce(288 + i % 2 * c2, 168 + (i >> 1) * 11, i % 2 ? 183 - c2 : c2 - 1, a.n, a.d + (a.m ? ' ' + a.m : ''), (x, y, k) => testo(a.n, x + 2, y + 2, k)));
      P.d(k => { box(88, 192, 379, 1, k); if (grande() < 2 || !nota[0]) { if (nota[0]) testo(nota[0], 88, 196, k, { gr: 1 }); paragrafo(nota[1], 88, nota[0] ? 205 : 196, 379, k); } });
      let x = P.bott(t('pausa.riprendi'), 88, 226, { a: 'r' }, { fuoco: true }); x = P.bott(t('ui.impostazioni'), x, 226, { a: 'o' }); P.bott(t('pausa.abbandona'), x, 226, { a: 'x' }, { rischio: 1 });
      // testo grande: la voce scelta si legge in un riquadro dal lato opposto
      P.d(k => { if (grande() < 2 || !nota[0]) return; const L = avvolgi(nota[1], 374, 2), h = 24 + L.length * 16, y = nota[2] + 12 < 223 - h ? 223 - h : 28; box(82, y, 390, h, C.w, k); box(83, y + 1, 388, h - 2, null, k); testo(nota[0], 89, y + 5, k, { k: 2, gr: 1 }); L.forEach((s, i) => testo(s, 89, y + 21 + i * 16, k, { k: 2 })); });
      // nella testata, al posto della mappa compatta che il foglio copre a metà
      const lm = t('pausa.mappa'), wm = largo(lm, 1, 1) + 15; this.testa = HUD.td - wm - 5; P.bott(lm, HUD.td + 2 - wm, 3, { a: 'm' }); }, () => this.chiudi());
    this.lega(d, '.voce', () => { }); this.lega(d, '.bott', b => ({ r: () => this.chiudi(), o: () => this.opzioni(() => { G.stato = 'gioco'; this.pausa(); }), m: () => this.mappa(() => { G.stato = 'gioco'; this.pausa(); $('[data-a=m]').focus(); }), x: () => { chiudiConti(); this.titolo(); } })[b.dataset.a]());
  },
  /* mappa estesa: tutto l'atto al centro, la stanza scelta e la legenda a destra. torna: da dove si è arrivati (la pausa), o niente */
  mappa(torna) {
    if (!torna) { if (G.stato !== 'gioco' || G.trans || !G.run || !G.room) return; G.stato = 'pausa'; } const L = Mappa.nodi(), A = ATTI[G.run.atto], q = Mappa.qui(L), k2 = grande(), X = 246, giu = L.some(n => n.p < 0) ? -1 : 0, O = { k: 2, px: 32, py: 26, alto: PASSI, x: 106, y: 54 + (giu ? 0 : 13) }; let scelta = q;
    const d = this.mostra('inserto mappa', P => {
      P.d(() => { scelta = q; }); P.t(t('mappa.n'), 88, 33, { k: 2, gr: 1 }); P.t(t('hud.atto', { n: A.num }) + ', ' + A.n, 98 + largo(t('mappa.n'), 2, 1), 40); P.t(t('mappa.completate', { a: Mappa.completate(), b: PASSI + 1 }), 467, 40, { al: 'r', gr: 1 }); P.d(k => box(236, 51, 1, 190, k));
      const inordine = L.slice().sort((a, b) => b.p - a.p || a.x - b.x), bot = new Map(); for (const n of inordine) { const s = Mappa.descrivi(n); bot.set(n, P.b(O.x + n.x * O.px, O.y + (O.alto - n.p) * O.py, 18, 18, { cls: 'nodo', dati: { n: n.id }, lab: [s.n, s.s, s.b, s.d].filter(Boolean).join('. '), fuoco: n === q }, f => { if (f) scelta = n; })); }
      P.d(() => { Mappa.stampa(L, { ...O, fuoco: n => document.activeElement === bot.get(n) }); const y = O.y + (O.alto - q.p) * O.py + 9, o = pulsa(2); for (let i = 0; i < 4; i++) box(O.x + q.x * O.px - 9 + i - o, y - 3 + i, 1, 7 - i * 2, C.k); });
      P.d(k => { const s = Mappa.descrivi(scelta); let y = 54; testo(s.n, X, y, k, { k: largo(s.n, 2, 1) > 220 ? 1 : 2, gr: 1 }); y += 18; testo(s.s + (scelta.resto ? ', ' + t('mappa.resto') : ''), X, y, k); y += 12; if (s.b) { testo(s.b, X, y, s.rosso ? C.r : k, { gr: 1 }); y += 10; } y = paragrafo(s.d, X, y, 220, k, { k: k2, h: k2 > 1 ? 8 : 9 }) + 3; if (s.pr) { testo(t('mappa.premio'), X, y, k); const q = X + largo(t('mappa.premio')) + 5; icona(s.pr, q, y); testo(PREMI[s.pr].n, q + 10, y, k); } });
      const f = (stato, tipo, o) => (x, y) => Mappa.cella({ stato, tipo, noto: tipo !== 'ignota', ...o }, x, y), nuda = tipo => (x, y) => { stampaSprite(ICONE_MAPPA[tipo], x + 4, y + 8, {}); };
      const V = [[['qui', f('qui', 'scontro')], ['fatta', f('visitata', 'scontro')], ['accanto', f('vicina', 'ignota')], ['lucida', f('lontana', 'scontro', { lucida: true })], ['rischio', (x, y) => { box(x, y + 4, 9, 1, C.r); box(x + 3, y + 3, 3, 3, C.r); }], ['resta', f('visitata', 'bottega', { resto: true })]], [['sicura', nuda('sicura')], ['scontro', nuda('scontro')], ['bottega', nuda('bottega')], ['boss', nuda('boss')]]];
      P.d(k => box(X, 146, 221, 1, k)); V.forEach((R, c) => R.forEach(([n, g], i) => { const x = X + 1 + c * 112, y = 151 + i * 12; P.d(k => { g(x, y); testo(t('mappa.l_' + n), x + 14, y + 1, k); }); }));
      P.bott(t(torna ? 'ui.indietro' : 'mappa.chiudi'), X, 227, { b: '' }); P.d(k => stampaPezzi(pezzi('mappa.esci', { tasto: glifoFrase('floorMap') }), 466, 232, k, { al: 'r' }));
    }, torna || (() => this.chiudi())); blocco0 = performance.now() + 80;
    this.lega(d, '.nodo', () => { }); this.lega(d, '[data-b]', () => this.indietro());
  },
  finale() {
    const d = this.mostra('foglio finale', P => { P.t(t('finale.n'), 14, 16, { k: 4, gr: 1 }); P.par(t('finale.d'), 16, 58, 440); this.schede(P, [{ n: t('finale.fermaN'), d: t('finale.fermaD') }, { n: t('finale.voltaN'), d: t('finale.voltaD') }], 110, 90, i => ({ k: ['ferma', 'volta'][i] }), { x: 16, w: 448, yr: 100, hr: 124, via: 'ui.scegli' }); });
    this.lega(d, '.scheda', b => { const k = b.dataset.k, r = G.run; chiudiConti(); profilo.vinte++; if (!profilo.finali.includes(k)) profilo.finali.push(k); const nuova = r.tir >= profilo.tiraturaMax && profilo.tiraturaMax < 5; if (nuova) profilo.tiraturaMax++; profilo.record = 400; salva();
      const e = this.mostra('foglio finale', P => { P.t(LOC.voce('epilogo.' + k)[0], 14, 14, { k: 4, gr: 1 }); const y = P.par(LOC.voce('epilogo.' + k)[1], 16, 52, 448); P.d(c => box(16, y + 5, 448, 1, c)); this.resoconto(P, y + 14); P.bott(t('ui.frontespizio'), 16, 226, {}); if (nuova) P.t(t('finale.tiratura'), 464, 232, { al: 'r' }); }); this.lega(e, 'button', () => this.titolo()); });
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
  else { testo(LOC.t('finale.nome'), cx, cy - (w < 60 ? 3 : 10), C.w, { k: w < 60 ? 1 : 3, al: 'c', gr: 1 }); for (let i = 0; i < 5; i++) linea([[cx - 38 + i * 3, cy - 8 + i * 4], [cx + 38 - i * 2, cy - 10 + i * 4]], C.k); }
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
function naviga(dx, dy) {
  const L = [...ui.querySelectorAll('button:not(:disabled), input')]; if (!L.length) return; const a = document.activeElement; if (!L.includes(a)) { L[0].focus(); return; } const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let b = null, bs = 1e9;
  for (const e of L) { if (e === a) continue; const q = e.getBoundingClientRect(), u = q.left + q.width / 2 - x, v = q.top + q.height / 2 - y, av = u * dx + v * dy, la = Math.abs(u * dy) + Math.abs(v * dx); if (av < 6) continue; const s = av + la * 1.6; if (s < bs) { bs = s; b = e; } } if (b) { b.focus(); AudioEngine.fx('ui'); }
}
const FRECCE = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
/* una pressione, da tastiera o mouse, diventa un'azione */
function esegui(az, codice) {
  const mouse = codice.startsWith('Mouse'), pad = InputManager.diPad(codice);
  if (az === 'muteAudio') { mutoSiNo(); return; } if (az === 'fullscreen') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => { }); return; }
  if (UI.aperto) return; if (CutscenePlayer.attivo) { if (az === 'pauseMenu' && !G.trans) CutscenePlayer.salta(); return; } /* in una scena si può solo saltare */
  if (az === 'pauseMenu') { UI.pausa(); return; } if (az === 'floorMap') { UI.mappa(); return; }
  if (!pad && (az === 'primaryAttack' || az === 'secondaryAction')) InputManager.usa(mouse ? 'mouse' : 'tasti'); if (az === 'primaryAttack') { if (!pad) In.att = true; In.attB = .16; } if (az === 'secondaryAction') In.agoB = .16; if (az === 'dash') In.scattoB = .16; if (az === 'interact') In.usaB = .16;
  if (az === 'skipTutorial' && G.room && G.room.tut && !G.trans && G.stato === 'gioco') entraPorta({ ...G.run.grafo.col[0][0], i: 0 });
}
function lascia(codice) { const az = InputManager.rilascia(codice); if (az === 'primaryAttack' && !InputManager.attiva(az)) In.att = false; }
addEventListener('keydown', e => {
  const k = e.code; if (InputManager.ascolto) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) InputManager.ascolto(k); return; }
  if (!e.repeat && In.modo === 'pad') InputManager.usa('tasti');
  if (e.ctrlKey || e.metaKey || e.altKey) return; const campo = e.target.tagName === 'INPUT';
  if (k !== 'Escape') AudioEngine.avvia(); /* il primo tasto sblocca l'audio */
  /* niente scorrimento della pagina che ospita il gioco */
  if (!(k === 'Tab' && UI.aperto) && !(campo && (k === 'ArrowLeft' || k === 'ArrowRight')) && (k === 'Space' || k === 'Tab' || k === 'Quote' || k === 'Slash' || k === 'Backspace' || FRECCE[k])) e.preventDefault();
  if (UI.aperto) {
    if (UI.aperto.classList.contains('mappa') && InputManager.azione(k) === 'floorMap') { e.preventDefault(); if (!e.repeat) UI.torna(); return; }
    if (k === 'Enter' || k === 'NumpadEnter') { if (e.repeat || performance.now() < blocco0) e.preventDefault(); return; } if (k === 'Space' || k === 'Tab') return;
    if (e.repeat) return; if ((k === 'Delete' || k === 'Backspace') && document.activeElement.classList.contains('tasto')) { UI.svuota(document.activeElement); return; }
    const az = InputManager.azione(k), m = FRECCE[k] || VERSI[az]; if (m && !(campo && m[0])) { naviga(...m); return; } if (m) return;
    if (/^(Digit|Numpad)[1-4]$/.test(k)) { const b = ui.querySelectorAll('.scheda')[+k.slice(-1) - 1]; if (b) { b.click(); return; } }
    if (k === 'Escape' || az === 'pauseMenu') { UI.torna(); return; } esegui(az, k); return;
  }
  if (k === 'Enter') e.preventDefault(); const az = InputManager.premi(k); if (e.repeat) return; if (k === 'Escape') { esegui('pauseMenu', k); return; } if (az) esegui(az, k);
});
addEventListener('keyup', e => { lascia(e.code); if (e.code === 'Space' && UI.aperto) e.preventDefault(); });
function cambiaLingua(l) { LOC.imposta(l); profilo.opz.lingua = LOC.lingua; timbri = []; if (G.room) G.room.num = []; salva(); }
function salvaTasti() { const o = profilo.opz, IM = InputManager; o.tasti = IM.copia(IM.mappa); o.pad = IM.copia(IM.gamepadBindings); o.zone = { ...IM.zone }; salva(); }
function mutoSiNo() { const o = profilo.opz; o.muto = !o.muto; AudioEngine.imposta(o); AudioEngine.avvia(); AudioEngine.fx('ui'); salva(); const b = ui.querySelector('[data-m]'); if (b) b.textContent = UI.vMuto(); }
const punta = e => { const r = palco.getBoundingClientRect(); In.ax = (e.clientX - r.left) / r.width * W; In.ay = (e.clientY - r.top) / r.height * H; };
/* dal controller si torna indietro con un tasto o un clic: un urto al mouse non basta */
addEventListener('pointermove', e => { punta(e); if (In.modo !== 'pad' && Math.abs(e.movementX) + Math.abs(e.movementY) > 1) In.modo = 'mouse'; });
addEventListener('pointerdown', () => AudioEngine.avvia(), true); addEventListener('pointerup', () => AudioEngine.avvia(), true);
let mangia = false; // il pulsante appena assegnato non deve anche premere ciò che ha sotto
addEventListener('pointerdown', e => { if (!InputManager.ascolto) { if (In.modo === 'pad') InputManager.usa('mouse'); return; } mangia = true; e.preventDefault(); e.stopPropagation(); InputManager.ascolto('Mouse' + e.button); }, true);
for (const n of ['click', 'auxclick']) addEventListener(n, e => { if (mangia) { e.preventDefault(); e.stopPropagation(); } mangia = false; }, true);
addEventListener('pointerup', () => { if (mangia) setTimeout(() => { mangia = false; }); }, true);
palco.addEventListener('pointerdown', e => { if (UI.aperto) return; punta(e); const c = 'Mouse' + e.button, az = InputManager.premi(c); InputManager.usa('mouse'); if (az) esegui(az, c); e.preventDefault(); });
/* un secondo pulsante mentre il primo è giù non genera pointerdown: arriva come pointermove con il pulsante cambiato */
addEventListener('pointermove', e => { if (e.button < 0) return; const c = 'Mouse' + e.button; if (!(e.buttons & [1, 4, 2, 8, 16][e.button])) { lascia(c); return; } if (UI.aperto || !palco.contains(e.target)) return; const az = InputManager.premi(c); if (az) esegui(az, c); });
addEventListener('mouseup', e => { if (e.button > 2) e.preventDefault(); }); // i pulsanti laterali non devono cambiare pagina
addEventListener('pointerup', e => lascia('Mouse' + e.button)); addEventListener('pointercancel', e => lascia('Mouse0')); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => { InputManager.azzera(); In.att = false; UI.pausa(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { UI.pausa(); if (AudioEngine.ctx) AudioEngine.ctx.suspend(); } else if (AudioEngine.ctx) AudioEngine.avvia(); });
/* ---------- controller ----------
   Nei menu i comandi sono fissi, come Invio ed Esc: croce o levetta per spostarsi, A conferma, B o Start torna indietro, LB/RB cambia scheda, Y svuota una casella. */
let padNav = 0, padFermo = false, padUscita = 0;
function trovaPad() {
  const IM = InputManager, L = navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected) : [], S = L.filter(p => p.mapping === 'standard'), usato = p => p.buttons.some(b => b.pressed); IM.estraneo = !S.length && L.length > 0;
  const g = S.find(p => IM.pad && p.index === IM.pad.indice); if (g && usato(g)) return g; return S.find(usato) || g || S[0] || null; // con più controller vale quello che si tocca
}
function leggiComandi() {
  const IM = InputManager, ora = performance.now(); [In.x, In.y] = IM.asse(); if (IM.ascolto && ora > IM.scade) IM.ascolto('Escape');
  const g = trovaPad(); if (!g) { if (IM.pad) { IM.pad = null; IM.prova = false; if (In.modo === 'pad') { IM.usa('tasti'); UI.pausa(); } } return; } // staccato in partita: pausa
  const nuovi = IM.aggiorna(g), P = IM.pad; if (!P.giu.size) padFermo = false;
  if (IM.ascolto) { if (nuovi.length) { padFermo = true; IM.ascolto(nuovi[0]); IM.zittisci(); } return; }
  if (nuovi.some(c => c.startsWith('Pad'))) { AudioEngine.avvia(); IM.usa('pad'); } else if (In.modo !== 'pad' && IM.mosso()) IM.usa('pad');
  if (IM.prova) { if (!P.giu.has('Pad9')) padUscita = 0; else if (!padUscita) padUscita = ora; else if (ora - padUscita > 700) { padUscita = 0; padFermo = true; UI.indietro(); } return; }
  if (In.modo !== 'pad') return;
  if (UI.aperto) { menuPad(nuovi, ora); if (IM.pad) IM.zittisci(); return; }
  for (const c of nuovi) { const az = IM.azione(c); if (az) esegui(az, c); } if (UI.aperto) { IM.zittisci(); return; }
  if (IM.attivaPad('primaryAttack')) In.attB = Math.max(In.attB, .02);
  const [x, y] = IM.assePad(); if (x || y) { In.x = x; In.y = y; } In.stick = P.dx[0] || P.dx[1] ? Math.atan2(P.dx[1], P.dx[0]) : null;
}
function menuPad(nuovi, ora) {
  const P = InputManager.pad, on = c => P.giu.has(c) ? 1 : 0, [lx, ly] = P.sx, oriz = Math.abs(lx) >= Math.abs(ly), dx = on('Pad15') - on('Pad14') || (oriz && Math.abs(lx) > .5 ? Math.sign(lx) : 0), dy = on('Pad13') - on('Pad12') || (!oriz && Math.abs(ly) > .5 ? Math.sign(ly) : 0), a = document.activeElement;
  if (!dx && !dy) { padNav = 0; padFermo = false; }
  else if (!padFermo && ora > padNav) { const cursore = dx && a.tagName === 'INPUT'; padNav = ora + (cursore ? 70 : padNav ? 160 : 300); if (cursore) { a.value = +a.value + dx * (a.max > 50 ? 2 : 1); a.dispatchEvent(new Event('input')); } else naviga(dx, dx ? 0 : dy); }
  for (const c of nuovi) {
    if (UI.aperto.classList.contains('mappa') && InputManager.azione(c) === 'floorMap') { UI.torna(); return; }
    if (c === 'Pad0') { if (a.tagName === 'BUTTON') a.click(); return; } if (c === 'Pad1' || c === 'Pad9') { UI.torna(); return; }
    if (c === 'Pad3' && a.classList.contains('tasto')) { UI.svuota(a); return; }
    if (c === 'Pad4' || c === 'Pad5') { const T = [...ui.querySelectorAll('[data-scheda]')].reverse(), i = T.findIndex(b => b.dataset.su !== undefined), b = T[i + (c === 'Pad5' ? 1 : -1)]; if (T.length) { if (b) b.click(); return; } }
    if (InputManager.azione(c) === 'muteAudio') { mutoSiNo(); return; }
  }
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
impostaCanvas($('#tela')); AudioEngine.imposta(profilo.opz); InputManager.carica(profilo.opz.tasti, profilo.opz.pad, profilo.opz.zone); InputManager.vibrazione = profilo.opz.vibra !== false; LOC.imposta(profilo.opz.lingua || LOC.rileva()); adatta(); UI.titolo(); requestAnimationFrame(quadro);
