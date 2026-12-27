'use strict';
/* Fogli (menu), comandi, ciclo principale. */
const $ = s => document.querySelector(s), palco = $('#palco'), ui = $('#ui');
let blocco0 = 0; // i menu ignorano i tasti per un attimo: chi sta combattendo non deve scegliere per sbaglio
const UI = {
  aperto: null, indietro: null,
  mostra(html, cls, back) {
    ui.innerHTML = ''; const d = document.createElement('section'); d.className = cls; d.innerHTML = html; ui.appendChild(d); this.aperto = d; this.indietro = back || null; blocco0 = performance.now() + (G.room ? 420 : 60); In.attB = In.agoB = In.scattoB = 0; In.att = false;
    const f = d.querySelector('[data-f]') || d.querySelector('button:not(:disabled)'); if (f) f.focus({ preventScroll: true }); palco.classList.remove('lotta'); return d;
  },
  chiudi() { ui.innerHTML = ''; this.aperto = null; this.indietro = null; G.stato = 'gioco'; palco.classList.add('lotta'); ultimo = performance.now(); },
  lega(d, sel, fn) { d.querySelectorAll(sel).forEach((b, i) => { b.addEventListener('click', () => { if (performance.now() < blocco0) return; Suono.avvia(); Suono.fx('ui'); fn(b, i); }); b.addEventListener('pointerenter', () => { if (!b.disabled) b.focus({ preventScroll: true }); }); }); },

  titolo() {
    G.stato = 'menu'; G.room = null; G.run = null; Suono.atto = 0;
    const T = profilo.tiraturaMax ? `<li><button data-a="tir">Tiratura <span>${profilo.tiratura + 1} di ${profilo.tiraturaMax + 1}${profilo.tiratura ? ', macchine più dure' : ''}</span></button></li>` : '';
    const d = this.mostra(`<h1>Sotto<br>il Vetro</h1><p class="occhiello">La Cartiera ha quattrocento piani e ogni notte li riscrive. Sei l’ultimo Legatore. Cuci ciò che incontri, serra il filo, sali.</p>
      <ul class="menu"><li><button data-a="via" data-f>Comincia la risalita <span>${profilo.record ? 'record: piano ' + profilo.record : ''}</span></button></li><li><button data-a="giorno">Edizione del giorno <span>uguale per tutti, oggi</span></button></li>${T}
      <li><button data-a="righe">Righe incise <span>${profilo.frammenti} frammenti</span></button></li><li><button data-a="mem">Foglio-Madre <span>${profilo.memorie.length} memorie su ${MEMORIE.length}</span></button></li><li><button data-a="opz">Comandi e opzioni</button></li></ul>`, 'titolo');
    this.lega(d, 'button', b => ({ via: () => this.parti(), giorno: () => this.parti(true), righe: () => this.righe(), mem: () => this.foglioMadre(), opz: () => this.opzioni(() => this.titolo()), tir: () => { profilo.tiratura = (profilo.tiratura + 1) % (profilo.tiraturaMax + 1); salva(); this.titolo(); $('[data-a=tir]').focus(); } })[b.dataset.a]());
  },
  parti(giorno) {
    Suono.avvia(); let seed = Math.floor(Math.random() * 90000) + 10000; if (giorno) { const n = new Date(); seed = hashStr('giorno' + n.getUTCFullYear() + '-' + n.getUTCMonth() + '-' + n.getUTCDate()) % 90000 + 10000; }
    nuovaRun(seed, !!giorno); G.morteUI = false; timbri = []; const tut = !profilo.tutorial && !giorno; ui.innerHTML = ''; this.aperto = null; palco.classList.add('lotta'); In.attB = In.agoB = In.scattoB = 0; In.att = false;
    G.stato = 'trans'; voltaPagina(() => { creaStanza(tut ? { tut: true, premioDi: 'ink', bozza: 'pulita' } : { premioDi: rngPer(seed, 'primo').pick(['ink', 'carta', 'piombo']), bozza: 'pulita' }); hpVista = G.p.hp; });
  },
  scelta() { G.stato = 'scelta'; },

  chiose(asse, fine) {
    this.scelta(); const run = G.run; run.giro = (run.giro || 0) + 1; const giri = () => { const of = offriChiose(asse, run.giro);
      if (!of.length) { run.framm += 10; this.chiudi(); fine(); return; }
      const d = this.mostra(`<h2>Scegli una chiosa</h2><p class="sotto">Tre chiose dello stesso asse danno una Bozza Riuscita. Sei la completano.</p><div class="chiose">${of.map((c, i) => { const n = conta(c.a), pr = SOGLIE.find(s => s > n); return `<button class="scheda" data-id="${c.id}"><canvas width="440" height="240" data-a="${c.a}"></canvas><b>${c.n}</b><p>${c.d}</p><span class="piede"><span>${ASSI[c.a].nome} ${n}${pr ? ' di ' + pr : ''}${ha(c.id) ? ', seconda copia' : ''}</span><span>${i + 1}</span></span></button>`; }).join('')}</div>
        <div class="azioni"><button class="bott" data-r ${run.ristampe ? '' : 'disabled'}>Ristampa (${run.ristampe})</button><small>1, 2, 3 oppure frecce e Invio</small></div>`, 'inserto');
      d.querySelectorAll('canvas').forEach((c, i) => stampaScheda(c, of[i])); this.lega(d, '.scheda', b => { Suono.fx('scelta'); const id = b.dataset.id; this.chiudi(); prendiChiosa(id); fine(); }); this.lega(d, '[data-r]', () => { if (run.ristampe > 0) { run.ristampe--; run.giro++; giri(); } }); }; giri();
  },
  memoria(i, fine) { this.scelta(); const m = MEMORIE[i], d = this.mostra(`<h2>${m[0]}</h2><div class="filetto"></div><p class="lettura">${m[1]}</p><div class="azioni"><button class="bott">Riponi nel Foglio-Madre</button><small>+10 frammenti</small></div>`, 'inserto'); this.lega(d, 'button', () => { this.chiudi(); fine(); }); },
  corte(fine) {
    this.scelta(); const r = rngPer(G.run.seed, 'corte', G.room.k), of = r.shuffle(RELIQUIE.filter(q => !rel(q.id))).slice(0, 3), esci = v => { this.chiudi(); fine(v); };
    const d = this.mostra(`<h2>La Corte dei Margini</h2><p class="sotto">«Qui dentro non si paga in moneta. Lascia un pezzo di te, tanto domani ti rilegano.»</p><div class="chiose">${of.map((q, i) => `<button class="scheda" data-id="${q.id}"><canvas width="440" height="240" data-i="${i}"></canvas><b>${q.n}</b><p>${q.d}</p><p class="malus">${q.m}</p><span class="piede"><span>Patto</span><span>${i + 1}</span></span></button>`).join('')}</div><div class="azioni"><button class="bott" data-no data-f>Tieni tutto e vai</button><small>Un patto vale fino alla rilegatura</small></div>`, 'inserto', () => esci(false));
    d.querySelectorAll('canvas').forEach((c, i) => stampaReliquia(c, of[i].id)); this.lega(d, '.scheda', b => { G.run.reliquie.push(b.dataset.id); const n = calcola(); esci(true); if (n) { timbra('BOZZA RIUSCITA', ASSI[n[0]].liv[n[1] - 1][0]); Suono.fx('riuscita'); } else timbra('PATTO SIGLATO', RELIQUIE.find(q => q.id === b.dataset.id).n); }); this.lega(d, '[data-no]', () => esci(false));
  },
  resoconto() {
    const r = G.run, t = Math.floor(r.tempo), ch = Object.keys(r.chiose); return `<div class="colonne"><table class="dati"><tr><td>Piano raggiunto</td><td>${r.piano} di 400</td></tr><tr><td>Tempo</td><td>${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}</td></tr><tr><td>Nemici ridotti in cenere</td><td>${r.uccisi}</td></tr><tr><td>Serrata più grande</td><td>${r.maxSerrata} nemici</td></tr><tr><td>Edizione</td><td>${r.giornaliera ? 'del giorno, ' : ''}n. ${r.seed}</td></tr><tr><td>Frammenti raccolti</td><td>+${r.framm}</td></tr></table>
      <div><p class="barrate">${ch.length ? 'Chiose sfaldate in cenere: ' + ch.map(id => `<s>${chiosa(id).n}${r.chiose[id] > 1 ? ' ×2' : ''}</s>`).join(', ') + '.' : 'Nessuna chiosa da sfaldare.'}</p><p class="barrate" style="margin-top:14px">Restano il Foglio-Madre e le Righe incise.</p></div></div>`;
  },
  morte() {
    const r = G.run; profilo.frammenti += r.framm; salva(); const conv = RIGHE.some(q => riga(q.id) < q.c.length && q.c[riga(q.id)] <= profilo.frammenti);
    const d = this.mostra(`<h2>Rilegatura</h2><p class="sotto">Ti ha fermato ${NOMI[r.causa] || 'la Cartiera'}. I tubi ti comprimono e ti riportano nell’atrio.</p><div class="filetto"></div>${this.resoconto()}<div class="azioni" style="margin-top:34px"><button class="bott" data-a="via" data-f>Risali</button><button class="bott" data-a="righe">Righe incise (${profilo.frammenti})</button><button class="bott" data-a="t">Frontespizio</button>${conv ? '<small>Hai abbastanza frammenti per incidere una riga</small>' : ''}</div>`, 'foglio morte');
    this.lega(d, 'button', b => ({ via: () => this.parti(), righe: () => this.righe(), t: () => this.titolo() })[b.dataset.a]());
  },
  righe(sel = 0) {
    G.room = null; G.run = null; G.stato = 'menu'; const d = this.mostra(`<h2>Righe incise</h2><p class="sotto">Restano sul telaio dopo ogni rilegatura. Hai <b>${profilo.frammenti} frammenti</b>.</p><div class="righe">${RIGHE.map((q, i) => { const l = riga(q.id), c = q.c[l]; return `<button data-i="${i}" class="${c === undefined || c > profilo.frammenti ? 'no' : ''}"><b>${q.n}</b><span>${q.d}</span><span>${l} di ${q.c.length}</span><span class="costo">${c === undefined ? 'incisa' : c + ' frammenti'}</span></button>`; }).join('')}</div><div class="azioni"><button class="bott" data-via>Risali</button><button class="bott" data-t>Frontespizio</button></div>`, 'foglio', () => this.titolo());
    this.lega(d, '.righe button', (b, i) => { const q = RIGHE[i], c = q.c[riga(q.id)]; if (c === undefined || c > profilo.frammenti) { Suono.fx('vuotoago'); return; } profilo.frammenti -= c; profilo.righe[q.id] = riga(q.id) + 1; salva(); Suono.fx('timbro'); this.righe(i); }); this.lega(d, '[data-via]', () => this.parti()); this.lega(d, '[data-t]', () => this.titolo()); d.querySelectorAll('.righe button')[sel].focus();
  },
  foglioMadre() { const d = this.mostra(`<h2>Foglio-Madre</h2><p class="sotto">${profilo.memorie.length ? 'Quello che hai riportato giù, nell’ordine in cui la Cartiera l’ha lasciato leggere.' : 'Ancora bianco. Cerca le porte con il segno della memoria.'}</p><div class="filetto"></div><div class="memorie">${profilo.memorie.slice().sort((a, b) => a - b).map(i => `<div><b>${MEMORIE[i][0]}</b>${MEMORIE[i][1]}</div>`).join('')}</div><div class="azioni"><button class="bott">Frontespizio</button></div>`, 'foglio', () => this.titolo()); this.lega(d, 'button', () => this.titolo()); },
  opzioni(torna) {
    const o = profilo.opz, d = this.mostra(`<h2>Comandi e opzioni</h2><div class="filetto"></div><div class="colonne"><table class="dati comandi"><tr><td>Muovi</td><td>WASD, frecce, levetta sinistra</td></tr><tr><td>Stecca</td><td>tasto sinistro, J, grilletto destro o X</td></tr><tr><td>Ago</td><td>tasto destro, K, dorsale destro o B</td></tr><tr><td>Scatto, e serra il filo</td><td>Spazio, Maiusc, L, A</td></tr><tr><td>Tratta</td><td>E, Y</td></tr><tr><td>Pausa</td><td>P, Esc, Start</td></tr><tr><td>Schermo intero, muto</td><td>F, M</td></tr></table>
      <div><label class="opz">Musica<input type="range" min="0" max="100" value="${o.musica * 100}" data-k="musica"><span>${Math.round(o.musica * 100)}</span></label><label class="opz">Effetti<input type="range" min="0" max="100" value="${o.effetti * 100}" data-k="effetti"><span>${Math.round(o.effetti * 100)}</span></label><div class="azioni"><button class="bott" data-s>Scosse dello schermo: ${o.scosse ? 'sì' : 'no'}</button></div><p class="sotto">Ago su un muro o un pilastro: il filo si ancora lì, e i cuciti ci finiscono contro. Ago oltre un vuoto: ci cadono dentro.</p></div></div><div class="azioni" style="margin-top:30px"><button class="bott" data-b data-f>Indietro</button></div>`, 'foglio', torna);
    d.querySelectorAll('input').forEach(i => i.addEventListener('input', () => { o[i.dataset.k] = i.value / 100; i.nextElementSibling.textContent = i.value; Object.assign(Suono.vol, { musica: o.musica, effetti: o.effetti }); Suono.avvia(); Suono.applica(); salva(); })); this.lega(d, '[data-s]', b => { o.scosse = !o.scosse; b.textContent = 'Scosse dello schermo: ' + (o.scosse ? 'sì' : 'no'); salva(); }); this.lega(d, '[data-b]', torna);
  },
  pausa() {
    if (G.stato !== 'gioco' || G.trans || !G.run) return; G.stato = 'pausa'; const r = G.run, ch = Object.keys(r.chiose);
    const d = this.mostra(`<h2>Pausa</h2><div class="filetto"></div><div class="colonne" style="height:330px"><div class="barrate">${ch.length ? ch.map(id => { const c = chiosa(id); return `<div style="font-size:14px;line-height:1.35;margin-bottom:6px"><b>${c.n}${r.chiose[id] > 1 ? ' ×2' : ''}</b> ${c.d}</div>`; }).slice(0, 12).join('') : 'Nessuna chiosa, per ora.'}</div><div class="barrate" style="font-size:14px">${Object.keys(ASSI).map(a => `<b>${ASSI[a].nome}</b><br>${ASSI[a].liv.map((l, i) => `${r.livelli[a] > i ? '<b>Attiva: </b>' : SOGLIE[i] + ' chiose: '}${l[0]}. ${l[1]}`).join('<br>')}`).join('<br>')}</div></div><div class="azioni"><button class="bott" data-a="r" data-f>Riprendi</button><button class="bott" data-a="o">Comandi e opzioni</button><button class="bott" data-a="x">Abbandona la risalita</button></div>`, 'inserto', () => this.chiudi());
    this.lega(d, 'button', b => ({ r: () => this.chiudi(), o: () => this.opzioni(() => { G.stato = 'gioco'; this.pausa(); }), x: () => { profilo.frammenti += r.framm; salva(); this.titolo(); } })[b.dataset.a]());
  },
  finale() {
    const d = this.mostra(`<h2>L’ultima lastra</h2><p class="sotto">La Rotativa è ferma. Sotto il vetro, Ossa-Nove è composta per intero, tranne una riga: «Fermata da». Il Turno Zero non era un guasto. Era la bozza, e il peso che manca alla pagina è il tuo.</p><div class="chiose" style="height:260px"><button class="scheda" data-k="ferma"><b>Fai da fermacarte</b><p>Stenditi sulla lastra. La città resta com’è, ferma e intera.</p><span class="piede"><span></span><span>1</span></span></button><button class="scheda" data-k="volta"><b>Lascia voltare la pagina</b><p>Alza la mano. L’edizione esce, e quello che viene dopo non è scritto.</p><span class="piede"><span></span><span>2</span></span></button></div>`, 'foglio finale');
    this.lega(d, '.scheda', b => { const k = b.dataset.k, r = G.run; profilo.frammenti += r.framm; profilo.vinte++; if (!profilo.finali.includes(k)) profilo.finali.push(k); const nuova = r.tir >= profilo.tiraturaMax && profilo.tiraturaMax < 5; if (nuova) profilo.tiraturaMax++; profilo.record = 400; salva();
      const e = this.mostra(`<h2>${FINALI[k][0]}</h2><p class="lettura" style="font-size:23px">${FINALI[k][1]}</p>${this.resoconto()}<div class="azioni"><button class="bott">Frontespizio</button>${nuova ? '<small>Nuova tiratura disponibile dal frontespizio: macchine più dure</small>' : ''}</div>`, 'foglio finale'); this.lega(e, 'button', () => this.titolo()); });
  }
};

/* illustrazioni delle schede: tre assi, tre forme */
function stampaScheda(c, ch) {
  const x = c.getContext('2d'), r = makeRng(hashStr(ch.id)); x.scale(2, 2); R4(0, 0, 220, 120, C.i, C.k, 2, x);
  if (ch.a === 'ink') { for (let i = 0; i < 6; i++) { const cx = 24 + r() * 172, q = i < 2 ? 26 + r() * 16 : 7 + r() * 15, cy = 14 + r() * 62; if (q > 12) { const l = 14 + r() * 50; x.fillStyle = C.k; x.beginPath(); x.moveTo(cx - 7, cy); x.quadraticCurveTo(cx - 2, cy + q, cx - 2.2, cy + q + l); x.arc(cx, cy + q + l, 3.4, Math.PI, 0, true); x.quadraticCurveTo(cx + 2, cy + q, cx + 7, cy); x.fill(); } goccia(cx, cy, q, i * 2 + r() * 5, C.k, x); goccia(cx - q * .3, cy - q * .28, q * .17, i, C.w, x); } R4(0, 0, 220, 120, null, C.k, 2, x); }
  else if (ch.a === 'carta') { const n = r.int(3, 5); for (let i = 0; i < n; i++) { x.save(); x.translate(40 + i * 140 / (n - 1), 60 + (r() - .5) * 16); x.rotate((r() - .5) * .7); R4(-21, -36, 42, 72, C.w, C.k, 2, x); for (let k = 0; k < 9; k++) R4(-15, -29 + k * 7, k === 8 ? 14 : 30, 1.6, C.k, null, 0, x); x.restore(); } }
  else { let q = 10; while (q < 200) { const w = Math.min(210 - q, 16 + r.int(0, 3) * 12), h = 36 + r.int(0, 4) * 16; if (w < 8) break; R4(q, 112 - h, w, h, r() < .3 ? C.g : C.k, C.k, 2, x); R4(q, 112 - h * .45, w, 3, C.i, null, 0, x); q += w + 3; } R4(0, 112, 220, 8, C.k, null, 0, x); }
}
function stampaReliquia(c, id) {
  const x = c.getContext('2d'); x.scale(2, 2); R4(0, 0, 220, 120, C.k, null, 0, x); const cx = 110, cy = 60;
  if (id === 'cieco') { cerchio(cx, cy, 40, C.w, null, 0, x); poli([[20, 63], [180, 57], [205, 60], [180, 64]], C.k, C.w, 2, x); }
  else if (id === 'ossa') { for (let i = 0; i < 4; i++) { R4(62 + i * 26, 22, 12, 76, C.w, null, 0, x); cerchio(68 + i * 26 - 5, 20, 7, C.w, null, 0, x); cerchio(68 + i * 26 + 5, 20, 7, C.w, null, 0, x); } }
  else if (id === 'rovente') { poli([[30, 52], [170, 48], [196, 60], [170, 72], [30, 68]], C.w, null, 0, x); for (let i = 0; i < 7; i++) R4(46 + i * 18, 55, 6, 10, C.k, null, 0, x); }
  else if (id === 'cuore') { for (let i = 0; i < 4; i++) cerchio(cx, cy, 46 - i * 12, i % 2 ? C.k : C.w, null, 0, x); linea([[0, 60], [70, 60], [84, 30], [104, 92], [122, 44], [134, 60], [220, 60]], C.g, 4, x); }
  else { testo('NOME', cx, 80, 56, C.w, 'center', 900, x); for (let i = 0; i < 6; i++) linea([[30 + i * 4, 40 + i * 9], [190 - i * 3, 36 + i * 9]], C.k, 4, x); }
}

/* copertina: la torre, i ponti, la nebbia */
let cop = null, copK = 0;
function copertina() {
  if (!cop || copK !== K) { copK = K; cop = document.createElement('canvas'); cop.width = cv.width; cop.height = cv.height; const c = cop.getContext('2d'); c.setTransform(K, 0, 0, K, 0, 0); const r = makeRng(9); R4(0, 0, W, H, C.w, null, 0, c); c.save(); c.beginPath(); c.rect(560, 0, 720, 720); c.clip(); R4(560, 0, 720, 720, C.i, null, 0, c);
    const torre = (x, y0, w, h, pr, chiaro) => { let y = 760; while (y > y0) { const hh = h * (.7 + r() * .7), o = (r() - .5) * w * .22, ww = w * (.86 + r() * .28), xx = x + o - ww / 2; poli([[xx + ww, y - hh], [xx + ww + pr, y - hh - pr * .5], [xx + ww + pr, y - pr * .5], [xx + ww, y]], C.k, C.k, 1.4, c); for (let k = 0; k < hh; k += 5) linea([[xx + ww + 2, y - k], [xx + ww + pr, y - k - pr * .5]], C.g, 1, c); R4(xx, y - hh, ww, hh, chiaro ? C.i : C.g, C.k, chiaro ? 1.4 : 2.4, c); for (let k = 3; k < hh; k += chiaro ? 7 : 4) linea([[xx, y - k], [xx + ww * (.25 + r() * .75), y - k]], chiaro ? C.g : C.k, .8, c); if (!chiaro) { const n = Math.floor(ww / 30); for (let i = 0; i < n; i++) if (r() < .72) { const ax = xx + 8 + i * (ww - 12) / n, aw = 17, ah = Math.min(hh - 10, 30); c.beginPath(); c.moveTo(ax, y - 4); c.lineTo(ax, y - ah + 8); c.arc(ax + aw / 2, y - ah + 8, aw / 2, Math.PI, 0); c.lineTo(ax + aw, y - 4); c.closePath(); c.fillStyle = r() < .12 ? C.w : C.k; c.fill(); } } poli([[xx, y - hh], [xx + pr, y - hh - pr * .5], [xx + ww + pr, y - hh - pr * .5], [xx + ww, y - hh]], C.w, C.k, 1.4, c); y -= hh; } };
    torre(640, 330, 90, 60, 20, true); torre(1210, 240, 110, 66, 26, true); for (const [a, b, d, e] of [[640, 420, 860, 380], [1210, 330, 1030, 300], [1210, 520, 1000, 540]]) { linea([[a, b], [d, e]], C.k, 5, c); for (let i = 0; i < 12; i++) linea([[lerp(a, d, i / 12), lerp(b, e, i / 12)], [lerp(a, d, (i + .5) / 12), lerp(b, e, (i + .5) / 12) + 15], [lerp(a, d, (i + 1) / 12), lerp(b, e, (i + 1) / 12)]], C.k, 1.2, c); }
    torre(930, -40, 230, 74, 54, false); c.restore(); linea([[560, 0], [560, 720]], C.k, 5, c); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cop, 0, 0); g.setTransform(K, 0, 0, K, 0, 0); g.save(); g.beginPath(); g.rect(563, 0, 720, 720); g.clip();
  for (let i = 0; i < 8; i++) { const y = 560 + i * 24; g.beginPath(); g.moveTo(560, 740); for (let x = 560; x <= 1290; x += 14) g.lineTo(x, y + Math.sin(x * .012 + G.t * (.35 + i * .05) + i * 1.7) * 12 + Math.sin(x * .031 - G.t * .4 + i) * 4); g.lineTo(1290, 740); g.closePath(); g.fillStyle = i % 2 ? C.i : C.w; g.fill(); }
  const P = [[690, 640], [905, 520], [1015, 350], [880, 215], [1000, 90]], t = G.t * .8, ox = Math.sin(t) * 5; const Q = P.map(([x, y], i) => [x + ox * (i % 2 ? 1 : -1), y]); linea(Q, C.k, 7); linea(Q, C.w, 3); for (const [x, y] of Q.slice(1, 4)) for (const [c, l] of [[C.k, 9], [C.w, 4]]) { linea([[x - 11, y - 11], [x + 11, y + 11]], c, l); linea([[x + 11, y - 11], [x - 11, y + 11]], c, l); }
  conT(Q[4][0], Q[4][1], -.82, 1, 1, () => poli([[-10, -5], [56, -3], [76, 0], [56, 3], [-10, 5]], C.w, C.k, 3)); conT(690, 652, 0, 1.75, 1.75, () => legatore({ x: 0, y: 0, vx: 0, vy: 0, ang: -.8, dash: 0, inv: 0, flash: 0, passo: 0, sw: null })); g.restore();
}

/* ---------- comandi ---------- */
const tasti = new Set(); const MOV = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
function naviga(dx, dy) {
  const L = [...ui.querySelectorAll('button:not(:disabled), input')]; if (!L.length) return; const a = document.activeElement; if (!L.includes(a)) { L[0].focus(); return; } const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let b = null, bs = 1e9;
  for (const e of L) { if (e === a) continue; const q = e.getBoundingClientRect(), u = q.left + q.width / 2 - x, v = q.top + q.height / 2 - y, av = u * dx + v * dy, la = Math.abs(u * dy) + Math.abs(v * dx); if (av < 6) continue; const s = av + la * 1.6; if (s < bs) { bs = s; b = e; } } if (b) { b.focus(); Suono.fx('ui'); }
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.code; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(k) && !(k === 'Tab' && UI.aperto) && !(e.target.tagName === 'INPUT' && k.startsWith('ArrowL') || e.target.tagName === 'INPUT' && k === 'ArrowRight')) e.preventDefault();
  if (UI.aperto && (k === 'Enter' || k === 'NumpadEnter') && (e.repeat || performance.now() < blocco0)) { e.preventDefault(); return; }
  tasti.add(k); if (e.repeat) return;
  if (k === 'KeyF') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => { }); return; }
  if (k === 'KeyM') { muto = !muto; Object.assign(Suono.vol, muto ? { musica: 0, effetti: 0 } : { musica: profilo.opz.musica, effetti: profilo.opz.effetti }); Suono.applica(); return; }
  if (UI.aperto) { const m = MOV[k]; if (m && !(e.target.tagName === 'INPUT' && m[0])) { naviga(...m); return; } if (/^(Digit|Numpad)[1-4]$/.test(k)) { const b = ui.querySelectorAll('.scheda')[+k.slice(-1) - 1]; if (b) b.click(); return; } if ((k === 'Escape' || k === 'KeyP') && UI.indietro && performance.now() > blocco0) UI.indietro(); return; }
  if (k === 'Escape' || k === 'KeyP') { UI.pausa(); return; }
  if (k === 'KeyJ') { In.modo = 'tasti'; In.attB = .16; } if (k === 'KeyK') { In.modo = 'tasti'; In.agoB = .16; } if (k === 'Space' || k === 'ShiftLeft' || k === 'ShiftRight' || k === 'KeyL') In.scattoB = .16; if (k === 'KeyE') In.usaB = .16;
  if (k === 'KeyT' && G.room && G.room.tut && !G.trans && G.stato === 'gioco') entraPorta({ premioDi: 'ink', bozza: 'pulita' });
});
addEventListener('keyup', e => { tasti.delete(e.code); if (e.code === 'Space' && UI.aperto) e.preventDefault(); });
let muto = false;
const punta = e => { const r = palco.getBoundingClientRect(); In.ax = (e.clientX - r.left) / r.width * W; In.ay = (e.clientY - r.top) / r.height * H; };
addEventListener('pointermove', e => { punta(e); if (Math.abs(e.movementX) + Math.abs(e.movementY) > 1) In.modo = 'mouse'; });
palco.addEventListener('pointerdown', e => { Suono.avvia(); if (UI.aperto) return; punta(e); In.modo = 'mouse'; if (e.button === 0) { In.att = true; In.attB = .16; } if (e.button === 2) In.agoB = .16; e.preventDefault(); });
addEventListener('pointerup', e => { if (e.button === 0) In.att = false; }); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => { tasti.clear(); In.att = false; UI.pausa(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { UI.pausa(); if (Suono.ctx) Suono.ctx.suspend(); } else if (Suono.ctx) Suono.ctx.resume(); });
const padPrima = {}; let padNav = 0;
function leggiComandi() {
  let x = 0, y = 0; for (const k of tasti) if (MOV[k]) { x += MOV[k][0]; y += MOV[k][1]; } x = clamp(x, -1, 1); y = clamp(y, -1, 1); if (tasti.has('KeyJ')) In.attB = Math.max(In.attB, .02);
  const pad = navigator.getGamepads ? [...navigator.getGamepads()].find(p => p && p.connected && p.mapping === 'standard') : null;
  if (pad) {
    const B2 = i => pad.buttons[i] && pad.buttons[i].value > .4, giu = i => { const v = B2(i), r = v && !padPrima[i]; padPrima[i] = v; return r; }, lx = pad.axes[0], ly = pad.axes[1], rx = pad.axes[2], ry = pad.axes[3]; const a = giu(0), b = giu(1), xx = giu(2), yy = giu(3), rb = giu(5), rt = giu(7), lb = giu(4), lt = giu(6), st = giu(9);
    if (UI.aperto) { const dx = (B2(15) ? 1 : 0) - (B2(14) ? 1 : 0) || (Math.abs(lx) > .6 ? Math.sign(lx) : 0), dy = (B2(13) ? 1 : 0) - (B2(12) ? 1 : 0) || (Math.abs(ly) > .6 ? Math.sign(ly) : 0); if (dx || dy) { if (performance.now() > padNav) { padNav = performance.now() + 220; naviga(dx, dx ? 0 : dy); } } else padNav = 0; if (a && document.activeElement.tagName === 'BUTTON') document.activeElement.click(); else if ((b || st) && UI.indietro && performance.now() > blocco0) UI.indietro(); }
    else { if (Math.hypot(lx, ly) > .22) { x = lx; y = ly; In.modo = 'pad'; } if (Math.hypot(rx, ry) > .35) { In.stick = Math.atan2(ry, rx); In.modo = 'pad'; } else if (In.modo === 'pad') In.stick = null; if (xx || rt) In.attB = .16; if (B2(2) || B2(7)) In.attB = Math.max(In.attB, .02); if (b || rb) In.agoB = .16; if (a || lb || lt) In.scattoB = .16; if (yy) In.usaB = .16; if (st) UI.pausa(); }
  }
  In.x = x; In.y = y;
}

/* ---------- ciclo ---------- */
let scala = 1, ultimo = performance.now(), resto = 0;
function adatta() { scala = Math.min(innerWidth / W, innerHeight / H); palco.style.transform = `scale(${scala}) translate(-50%,-50%)`; ridimensiona(scala); }
addEventListener('resize', adatta);
function quadro(ora) {
  requestAnimationFrame(quadro); let dt = Math.min(.1, (ora - ultimo) / 1000); ultimo = ora; if (dt < 0) dt = 0; leggiComandi(); if (G.run) Suono.atto = G.run.atto; resto += dt; let n = 0; while (resto >= 1 / 60 && n++ < 5) { passo(1 / 60); resto -= 1 / 60; } if (n >= 5) resto = 0; stampa();
}
function stampa() { if (G.room) disegna(); else if (G.trans) { copertina(); voltata(G.trans); } else copertina(); }
impostaCanvas($('#tela')); Object.assign(Suono.vol, { musica: profilo.opz.musica, effetti: profilo.opz.effetti }); adatta(); UI.titolo(); requestAnimationFrame(quadro);
