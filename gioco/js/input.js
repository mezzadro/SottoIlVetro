'use strict';
/* InputManager: il gioco chiede azioni, mai tasti.

   Due strati separati, con le stesse azioni e tre posti ciascuna:
     mappa (alias keyboardBindings)     tastiera e mouse: 'KeyJ', 'Space', 'Mouse0'       profilo.opz.tasti
     gamepadBindings                    controller: 'Pad0'..'Pad15', 'StickLU/LD/LL/LR'   profilo.opz.pad
   Il codice dice da solo a quale strato appartiene.

   premi(codice) / rilascia(codice)     tastiera e mouse; restituisce l'azione legata
   aggiorna(gamepad)                    legge il controller; restituisce i codici appena premuti
   attiva('dash'), asse(), assePad()    stato tenuto premuto
   conflitto(azione, posto, codice)     chi usa già quel comando, o null
   assegna(azione, posto, codice, modo) modo: 'scambia' | 'sovrascrivi' quando c'è un conflitto
   activeDevice, usa(modo)              'keyboard' | 'gamepad'; bloccato mentre `ascolto` aspetta un comando */
const POSTI = 3;
const PREDEFINITI = {
  moveUp: ['KeyW', 'ArrowUp', null], moveDown: ['KeyS', 'ArrowDown', null], moveLeft: ['KeyA', 'ArrowLeft', null], moveRight: ['KeyD', 'ArrowRight', null],
  primaryAttack: ['Mouse0', 'KeyJ', null], secondaryAction: ['Mouse2', 'KeyK', null], dash: ['Space', 'Shift', 'KeyL'], interact: ['KeyE', null, null],
  pauseMenu: ['KeyP', null, null], floorMap: ['Tab', null, null], muteAudio: ['KeyM', null, null], fullscreen: ['KeyF', null, null], skipTutorial: ['KeyT', null, null]
};
const PREDEFINITI_PAD = {
  moveUp: ['StickLU', 'Pad12', null], moveDown: ['StickLD', 'Pad13', null], moveLeft: ['StickLL', 'Pad14', null], moveRight: ['StickLR', 'Pad15', null],
  primaryAttack: ['Pad2', 'Pad7', null], secondaryAction: ['Pad1', 'Pad5', null], dash: ['Pad0', 'Pad4', 'Pad6'], interact: ['Pad3', null, null],
  pauseMenu: ['Pad9', null, null], floorMap: ['Pad8', null, null], muteAudio: ['Pad10', null, null], fullscreen: [null, null, null], skipTutorial: ['Pad11', null, null]
};
const AZIONI = Object.keys(PREDEFINITI), AZIONI_PAD = AZIONI.filter(a => a !== 'fullscreen'); // il browser concede lo schermo intero solo a tasti e clic
const VERSI = { moveUp: [0, -1], moveDown: [0, 1], moveLeft: [-1, 0], moveRight: [1, 0] };
const LEVE = { U: [1, -1], D: [1, 1], L: [0, -1], R: [0, 1] }; // [asse, segno]
const ZONA = { min: .05, max: .45, sx: .18, dx: .25 };
/* Esc riporta sempre alla pausa: così nessuna mappa può chiudere il giocatore fuori dai menu. Gli altri servono al browser.
   Tab in partita è libero (apre la mappa); nei menu resta al browser, che ci sposta il fuoco */
const RISERVATI = /^(Escape|Control|Alt|Meta|CapsLock|ContextMenu|PrintScreen|ScrollLock|NumLock|Pause|F\d+|Fn.*|Audio.*|Media.*|Browser.*|Launch.*|)$/;
/* la levetta destra mira; il pulsante centrale è del sistema */
const RISERVATI_PAD = /^(StickR.|Pad(1[6-9]|[2-9]\d))$/;
const SEGNI = { Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', NumpadAdd: '+', NumpadSubtract: '-', NumpadMultiply: '*', NumpadDivide: '/', NumpadDecimal: '.' };
/* nomi dei pulsanti 0-11 e 16 per famiglia di controller; la posizione è la stessa, cambia la scritta */
const FAMIGLIE = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'SELECT', 'START', 'L3', 'R3'],
  sony: ['croce', 'cerchio', 'quadro', 'triangolo', 'L1', 'R1', 'L2', 'R2', 'SHARE', 'OPTIONS', 'L3', 'R3'],
  nintendo: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '-', '+', 'L3', 'R3']
};

const InputManager = {
  mappa: {}, gamepadBindings: {}, premuti: new Set(), tastiera: null,
  zone: { sx: ZONA.sx, dx: ZONA.dx }, vibrazione: true,
  /* ascolto: funzione che riceve il prossimo comando (rimappatura). prova: il controller si mostra e basta */
  ascolto: null, scade: 0, prova: false,
  pad: null, rif: [0, 0, 0, 0], muti: new Set(),
  get keyboardBindings() { return this.mappa; },

  /* ---------- dispositivo attivo ---------- */
  get activeDevice() { return In.modo === 'pad' ? 'gamepad' : 'keyboard'; },
  /* modo: 'mouse' | 'tasti' | 'pad' (mouse e tasti mirano in modo diverso, ma sono lo stesso dispositivo) */
  usa(modo) { if (this.ascolto) return; if (modo !== 'pad' && In.modo === 'pad') { this.rif = this.pad ? this.pad.grezzi.slice() : [0, 0, 0, 0]; In.stick = null; } In.modo = modo; },

  /* ---------- strati ---------- */
  diPad: c => /^(Pad\d|Stick)/.test(c || ''),
  strato(d) { return d === 'gamepad' ? this.gamepadBindings : this.mappa; },
  /* destra e sinistra dello stesso modificatore sono un tasto solo */
  norma: c => String(c || '').replace(/^(Shift|Control|Alt|Meta)(Left|Right)$/, '$1').replace(/^OS(Left|Right)$/, 'Meta'),
  copia: m => Object.fromEntries(AZIONI.map(a => [a, m[a].slice()])),
  /* d: 'keyboard' | 'gamepad' | niente = entrambi */
  ripristina(d) {
    if (d !== 'gamepad') this.mappa = this.copia(PREDEFINITI); if (d !== 'keyboard') { this.gamepadBindings = this.copia(PREDEFINITI_PAD); this.zone = { sx: ZONA.sx, dx: ZONA.dx }; }
    this.premuti.clear();
  },
  /* una mappa salvata si accetta azione per azione: valori estranei e doppioni si scartano, le azioni assenti prendono i predefiniti liberi */
  pulisci(m, base, pad) {
    if (!m || typeof m !== 'object') return this.copia(base); if (pad && !m.floorMap && Array.isArray(m.muteAudio) && m.muteAudio[0] === 'Pad8') m = { ...m, floorMap: ['Pad8'], muteAudio: [Object.values(m).some(v => Array.isArray(v) && v.includes('Pad10')) ? null : 'Pad10', ...m.muteAudio.slice(1)] }; /* salvataggi fino alla v1.4: Select passa alla mappa */
    const visti = new Set(), nuova = {}, forma = pad ? /^(Pad\d+|StickL[UDLR])$/ : /^(?!Pad\d|Stick)[A-Za-z]+\d*$/;
    for (const a of AZIONI) if (Array.isArray(m[a])) nuova[a] = Array.from({ length: POSTI }, (_, i) => { const c = m[a][i]; if (typeof c !== 'string' || !forma.test(c) || this.riservato(c) || visti.has(c) || (pad && a === 'fullscreen')) return null; visti.add(c); return c; });
    for (const a of AZIONI) if (!nuova[a]) nuova[a] = base[a].map(c => c && !visti.has(c) ? (visti.add(c), c) : null);
    if (pad && !nuova.pauseMenu.some(Boolean)) { for (const a of AZIONI) nuova[a] = nuova[a].map(c => c === 'Pad9' ? null : c); nuova.pauseMenu[0] = 'Pad9'; }
    return nuova;
  },
  carica(tasti, pad, zone) {
    this.ripristina(); this.mappa = this.pulisci(tasti, PREDEFINITI, false); this.gamepadBindings = this.pulisci(pad, PREDEFINITI_PAD, true);
    for (const k of ['sx', 'dx']) { const v = zone && zone[k]; if (typeof v === 'number' && isFinite(v)) this.zone[k] = Math.max(ZONA.min, Math.min(ZONA.max, v)); }
  },
  riservato(c) { c = this.norma(c); return this.diPad(c) ? RISERVATI_PAD.test(c) : RISERVATI.test(c); },
  mappaDi(c) { return this.diPad(c) ? this.gamepadBindings : this.mappa; },
  azione(c) { c = this.norma(c); const m = this.mappaDi(c); return AZIONI.find(a => m[a].includes(c)) || null; },
  premi(c) { this.premuti.add(this.norma(c)); return this.azione(c); },
  rilascia(c) { this.premuti.delete(this.norma(c)); return this.azione(c); },
  azzera() { this.premuti.clear(); },
  attiva(a) { return this.mappa[a].some(c => c && this.premuti.has(c)); },
  asse() { const v = a => this.attiva(a) ? 1 : 0; return [v('moveRight') - v('moveLeft'), v('moveDown') - v('moveUp')]; },

  conflitto(a, i, c) { c = this.norma(c); const m = this.mappaDi(c); for (const b of AZIONI) { const j = m[b].indexOf(c); if (j >= 0 && !(b === a && j === i)) return { azione: b, posto: j }; } return null; },
  /* sul controller non c'è un Esc: l'ultimo pulsante della pausa non si può togliere */
  ultimaPausa(m, a, i) { return m === this.gamepadBindings && a === 'pauseMenu' && !m[a].some((c, j) => c && j !== i); },
  /* restituisce l'azione rimasta senza comandi, se ce n'è una */
  assegna(a, i, c, modo) {
    c = this.norma(c); if (this.riservato(c)) return null; const m = this.mappaDi(c), altro = this.conflitto(a, i, c), prima = m[a][i], scambia = altro && (modo === 'scambia' || altro.azione === a);
    if (altro && !(scambia && prima) && altro.azione !== a && this.ultimaPausa(m, altro.azione, altro.posto)) return null;
    if (altro) m[altro.azione][altro.posto] = scambia ? prima : null;
    m[a][i] = c; this.premuti.clear(); return altro && !m[altro.azione].some(Boolean) ? altro.azione : null;
  },
  svuota(a, i, d) { const m = this.strato(d); if (this.ultimaPausa(m, a, i)) return false; m[a][i] = null; this.premuti.clear(); return true; },

  /* ---------- controller ---------- */
  /* zona morta radiale: sotto la soglia zero, sopra si riparte da zero fino a 1, senza scatti e senza spigoli in diagonale */
  radiale(x, y, z) { const m = Math.hypot(x, y); if (!(m > z)) return [0, 0]; const k = Math.min(1, (m - z) / (1 - z)) / m; return [x * k, y * k]; },
  collega(g) { this.pad = { indice: g.index, id: String(g.id || ''), giu: new Set(), sx: [0, 0], dx: [0, 0], grezzi: [0, 0, 0, 0] }; this.rif = [0, 0, 0, 0]; this.muti.clear(); },
  aggiorna(g) {
    if (!this.pad || this.pad.indice !== g.index) this.collega(g); const P = this.pad, nuovi = [], A = i => +g.axes[i] || 0; P.grezzi = [A(0), A(1), A(2), A(3)]; P.sx = this.radiale(A(0), A(1), this.zone.sx); P.dx = this.radiale(A(2), A(3), this.zone.dx);
    const segna = (c, v, su, sotto) => { const era = P.giu.has(c), ora = v > (era ? sotto : su); if (ora && !era) { P.giu.add(c); nuovi.push(c); } else if (!ora && era) { P.giu.delete(c); this.muti.delete(c); } };
    g.buttons.forEach((b, i) => segna('Pad' + i, Math.max(b.value || 0, b.pressed && !b.value ? 1 : 0), .45, .3));
    for (const l of ['L', 'R']) for (const v in LEVE) segna('Stick' + l + v, (l === 'L' ? P.sx : P.dx)[LEVE[v][0]] * LEVE[v][1], .55, .35);
    for (const i of [0, 2]) if (Math.hypot(P.grezzi[i], P.grezzi[i + 1]) < .3) this.rif[i] = this.rif[i + 1] = 0;
    return nuovi;
  },
  /* una levetta spostata davvero. Una che deriva, ferma fuori centro, non si riprende il gioco */
  mosso() { const P = this.pad; return !!P && [0, 2].some(i => Math.hypot(P.grezzi[i], P.grezzi[i + 1]) >= Math.max(.3, (i ? this.zone.dx : this.zone.sx) + .05) && Math.hypot(P.grezzi[i] - this.rif[i], P.grezzi[i + 1] - this.rif[i + 1]) >= .3); },
  /* i pulsanti tenuti premuti in un menu non agiscono in partita finché non si rilasciano */
  zittisci() { for (const c of this.pad.giu) if (c.startsWith('Pad')) this.muti.add(c); },
  valore(c) { const P = this.pad; if (!P || !c) return 0; if (c.startsWith('StickL')) { const [i, s] = LEVE[c[6]]; return Math.max(0, P.sx[i] * s); } return P.giu.has(c) && !this.muti.has(c) ? 1 : 0; },
  attivaPad(a) { return this.gamepadBindings[a].some(c => c && (c.startsWith('Stick') ? this.pad && this.pad.giu.has(c) : this.valore(c))); },
  assePad() { const v = a => Math.max(...this.gamepadBindings[a].map(c => this.valore(c))); return [v('moveRight') - v('moveLeft'), v('moveDown') - v('moveUp')]; },
  get famiglia() { const id = this.pad ? this.pad.id : ''; return /054c|playstation|dualshock|dualsense/i.test(id) ? 'sony' : /057e|nintendo|joy-?con/i.test(id) ? 'nintendo' : 'xbox'; },
  /* breve e leggera: 'piombo' (terzo colpo, peso) e 'rilegatura' (morte) */
  vibra(k) {
    if (!this.vibrazione || this.activeDevice !== 'gamepad' || !this.pad || !navigator.getGamepads) return false; const g = navigator.getGamepads()[this.pad.indice], v = g && g.vibrationActuator; if (!v || !v.playEffect) return false;
    const [duration, strongMagnitude, weakMagnitude] = { piombo: [45, .35, .15], rilegatura: [240, .5, .3] }[k]; try { const p = v.playEffect('dual-rumble', { startDelay: 0, duration, strongMagnitude, weakMagnitude }); if (p && p.catch) p.catch(() => { }); } catch (e) { return false; } return true;
  },

  /* ---------- nomi ---------- */
  nome(c) {
    if (!c) return ''; if (this.diPad(c)) { if (c.startsWith('Stick')) return LOC.t('tasto.' + c.slice(0, 6)) + (c[6] ? ' ' + LOC.t('tasto.verso' + c[6]) : ''); const n = +c.slice(3); return n > 11 && n < 16 ? LOC.t('tasto.croceta') + ' ' + LOC.t('tasto.verso' + 'UDLR'[n - 12]) : n === 16 ? 'Home' : (s => LOC.voce('tasto.' + s) || s)(FAMIGLIE[this.famiglia][n] || String(n)); }
    const v = LOC.voce('tasto.' + c); if (v) return v; const num = /^Numpad(.+)$/.exec(c); if (num) return LOC.t('tasto.num', { n: num[1] === 'Enter' ? LOC.t('tasto.Enter') : SEGNI[c] || num[1] });
    /* la lettera stampata sulla tastiera del giocatore (AZERTY, QWERTZ...), se il browser la dice */
    const s = this.tastiera && this.tastiera.get(c); if (s && s.trim()) { const g = s.length === 1 && F[s.toUpperCase()] ? s.toUpperCase() : s; if ([...g].every(x => F[x])) return g; }
    return SEGNI[c] || c.replace(/^(Key|Digit)/, '').slice(0, 14);
  },
  /* i comandi di un'azione per il dispositivo in uso, dal più adatto */
  scelti(a, d = this.activeDevice) { const L = this.strato(d)[a].filter(Boolean); return d === 'keyboard' && In.modo === 'tasti' ? [...L.filter(c => !c.startsWith('Mouse')), ...L.filter(c => c.startsWith('Mouse'))] : L; },
  etichetta(a) { const c = this.scelti(a)[0]; return c ? this.nome(c) : LOC.t('tasti.nessuno'); },
  /* codici da mostrare per il movimento: un gruppo per ogni posto completo; levetta e croce intere valgono un'icona sola */
  movimento() {
    const m = this.strato(this.activeDevice), G4 = ['moveUp', 'moveLeft', 'moveDown', 'moveRight'], L = [];
    for (let i = 0; i < POSTI; i++) { const c = G4.map(a => m[a][i]); if (!c.every(Boolean)) continue; const s = c.join(); L.push(s === 'StickLU,StickLL,StickLD,StickLR' ? ['StickL'] : s === 'Pad12,Pad14,Pad13,Pad15' ? ['PadCroce'] : c); }
    return L.length ? L : [G4.map(a => this.scelti(a)[0]).filter(Boolean)];
  }
};
InputManager.ripristina();
if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { InputManager.tastiera = m; Glifi.vuota(); }).catch(() => { });
