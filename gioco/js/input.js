'use strict';
/* InputManager: il gioco chiede azioni, mai tasti.

   premi(codice) / rilascia(codice)     da tastiera e mouse ('KeyJ', 'Space', 'Mouse0'); restituisce l'azione legata
   attiva('dash'), asse()               stato tenuto premuto
   conflitto(azione, posto, codice)     chi usa già quel tasto, o null
   assegna(azione, posto, codice, modo) modo: 'scambia' | 'sovrascrivi' quando c'è un conflitto
   etichetta(azione), elenco(azione)    nome del tasto per i testi a schermo

   Ogni azione ha tre posti. La mappa si salva in profilo.opz.tasti, il gamepad resta fisso. */
const POSTI = 3;
const PREDEFINITI = {
  moveUp: ['KeyW', 'ArrowUp', null], moveDown: ['KeyS', 'ArrowDown', null], moveLeft: ['KeyA', 'ArrowLeft', null], moveRight: ['KeyD', 'ArrowRight', null],
  primaryAttack: ['Mouse0', 'KeyJ', null], secondaryAction: ['Mouse2', 'KeyK', null], dash: ['Space', 'Shift', 'KeyL'], interact: ['KeyE', null, null],
  pauseMenu: ['KeyP', null, null], muteAudio: ['KeyM', null, null], fullscreen: ['KeyF', null, null], skipTutorial: ['KeyT', null, null]
};
const AZIONI = Object.keys(PREDEFINITI);
const VERSI = { moveUp: [0, -1], moveDown: [0, 1], moveLeft: [-1, 0], moveRight: [1, 0] };
const PAD = { moveUp: '', moveDown: '', moveLeft: '', moveRight: '', primaryAttack: 'X, RT', secondaryAction: 'B, RB', dash: 'A, LB, LT', interact: 'Y', pauseMenu: 'Start', muteAudio: '', fullscreen: '', skipTutorial: '' };
/* Esc riporta sempre alla pausa: così nessuna mappa può chiudere il giocatore fuori dai menu. Gli altri servono al browser */
const RISERVATI = /^(Escape|Tab|Control|Alt|Meta|CapsLock|ContextMenu|PrintScreen|ScrollLock|NumLock|Pause|F\d+|Fn.*|Audio.*|Media.*|Browser.*|Launch.*|)$/;
const SEGNI = { Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', NumpadAdd: '+', NumpadSubtract: '-', NumpadMultiply: '*', NumpadDivide: '/', NumpadDecimal: '.' };

const InputManager = {
  mappa: {}, premuti: new Set(), tastiera: null,
  /* destra e sinistra dello stesso modificatore sono un tasto solo */
  norma: c => String(c || '').replace(/^(Shift|Control|Alt|Meta)(Left|Right)$/, '$1').replace(/^OS(Left|Right)$/, 'Meta'),
  copia: m => Object.fromEntries(AZIONI.map(a => [a, m[a].slice()])),
  ripristina() { this.mappa = this.copia(PREDEFINITI); this.premuti.clear(); },
  /* una mappa salvata si accetta azione per azione: valori estranei e doppioni si scartano, le azioni assenti prendono i predefiniti liberi */
  carica(m) {
    this.ripristina(); if (!m || typeof m !== 'object') return; const visti = new Set(), nuova = {};
    for (const a of AZIONI) if (Array.isArray(m[a])) nuova[a] = Array.from({ length: POSTI }, (_, i) => { const c = m[a][i]; if (typeof c !== 'string' || !/^[A-Za-z]+\d*$/.test(c) || this.riservato(c) || visti.has(c)) return null; visti.add(c); return c; });
    for (const a of AZIONI) if (!nuova[a]) nuova[a] = PREDEFINITI[a].map(c => c && !visti.has(c) ? (visti.add(c), c) : null);
    this.mappa = nuova;
  },
  riservato(c) { return RISERVATI.test(this.norma(c)); },
  azione(c) { c = this.norma(c); return AZIONI.find(a => this.mappa[a].includes(c)) || null; },
  premi(c) { this.premuti.add(this.norma(c)); return this.azione(c); },
  rilascia(c) { this.premuti.delete(this.norma(c)); return this.azione(c); },
  azzera() { this.premuti.clear(); },
  attiva(a) { return this.mappa[a].some(c => c && this.premuti.has(c)); },
  asse() { const v = a => this.attiva(a) ? 1 : 0; return [v('moveRight') - v('moveLeft'), v('moveDown') - v('moveUp')]; },

  conflitto(a, i, c) { c = this.norma(c); for (const b of AZIONI) { const j = this.mappa[b].indexOf(c); if (j >= 0 && !(b === a && j === i)) return { azione: b, posto: j }; } return null; },
  /* restituisce l'azione rimasta senza tasti, se ce n'è una */
  assegna(a, i, c, modo) {
    c = this.norma(c); if (this.riservato(c)) return null; const altro = this.conflitto(a, i, c), prima = this.mappa[a][i];
    if (altro) this.mappa[altro.azione][altro.posto] = modo === 'scambia' || altro.azione === a ? prima : null;
    this.mappa[a][i] = c; this.premuti.clear(); return altro && !this.mappa[altro.azione].some(Boolean) ? altro.azione : null;
  },
  svuota(a, i) { this.mappa[a][i] = null; this.premuti.clear(); },

  /* ---------- nomi ---------- */
  nome(c) {
    if (!c) return ''; const v = LOC.voce('tasto.' + c); if (v) return v; const num = /^Numpad(.+)$/.exec(c); if (num) return LOC.t('tasto.num', { n: num[1] === 'Enter' ? LOC.t('tasto.Enter') : SEGNI[c] || num[1] });
    /* la lettera stampata sulla tastiera del giocatore (AZERTY, QWERTZ...), se il browser la dice */
    const s = this.tastiera && this.tastiera.get(c); if (s && s.trim()) { const g = s.length === 1 && F[s.toUpperCase()] ? s.toUpperCase() : s; if ([...g].every(x => F[x])) return g; }
    return SEGNI[c] || c.replace(/^(Key|Digit)/, '').slice(0, 14);
  },
  /* con tre posti pieni, il primo adatto al dispositivo in uso */
  scelti(a) { const L = this.mappa[a].filter(Boolean); return In.modo === 'tasti' ? [...L.filter(c => !c.startsWith('Mouse')), ...L.filter(c => c.startsWith('Mouse'))] : L; },
  etichetta(a) { if (In.modo === 'pad' && PAD[a]) return PAD[a].split(',')[0]; const c = this.scelti(a)[0]; return c ? this.nome(c) : LOC.t('tasti.nessuno'); },
  elenco(a, w = 999) { if (In.modo === 'pad' && PAD[a]) return PAD[a]; const L = this.scelti(a).map(c => this.nome(c)); if (!L.length) return LOC.t('tasti.nessuno'); while (L.length > 1 && largo(L.join(LOC.t('tasti.o'))) > w) L.pop(); return L.join(LOC.t('tasti.o')); },
  /* "W A S D, frecce": un gruppo per ogni posto completo */
  movimento() {
    const G4 = ['moveUp', 'moveLeft', 'moveDown', 'moveRight'], L = [];
    for (let i = 0; i < POSTI; i++) { const c = G4.map(a => this.mappa[a][i]); if (c.every(Boolean)) L.push(c.every(x => x.startsWith('Arrow')) ? LOC.t('tasti.frecce') : c.map(x => this.nome(x)).join(' ')); }
    return L.length ? L.join(', ') : G4.map(a => this.etichetta(a)).join(' ');
  }
};
InputManager.ripristina();
if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { InputManager.tastiera = m; }).catch(() => { });
