'use strict';
/* SOTTO IL VETRO — dati canonici: palette, chiose, bozze, reliquie, righe, testi.
   Regola di stampa: si usano solo questi cinque colori, pieni. I mezzi toni si fanno a retino. */
/* gli inchiostri stanno in pixel.js */

/* ---------- caso, con semi separati per scopo ---------- */
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function makeRng(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
  f.pick = a => a[Math.floor(f() * a.length)];
  f.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return f;
}
const rngPer = (seed, ...k) => makeRng(hashStr(seed + ':' + k.join(':')));

const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

/* ---------- arena ---------- */
const W = 1280, H = 720, CELL = 40, COLS = 26, ROWS = 13;
const AX0 = 216, AY0 = 132, AX1 = AX0 + COLS * CELL, AY1 = AY0 + ROWS * CELL;

/* ---------- assi ---------- */
const ASSI = {
  ink: { nome: 'Inchiostro', liv: [
    ['A vivo', 'Le macchie corrodono al doppio della velocità e si accumulano fino a 12.'],
    ['Fiume nero', 'Ogni uccisione ricarica uno scatto. Velocità +15%.']] },
  carta: { nome: 'Carta', liv: [
    ['Gabbia', 'Ogni serrata su 2+ nemici stende una griglia che rallenta e cancella i proiettili.'],
    ['Risma', 'Fino a 6 gru di carta. Ogni stanza si apre con due gru già piegate.']] },
  piombo: { nome: 'Piombo', liv: [
    ['Pieno piombo', 'Serrare 3+ nemici stordisce tutta l’arena.'],
    ['Corpo morto', 'Ogni serrata conta un nemico in più.']] }
};
const SOGLIE = [4, 7];

/* ---------- composizioni: sinergie fra tag. Ogni chiosa conta per il tag principale (a) e per l'eventuale secondario (b) ---------- */
const SINERGIE = [
  { id: 'autore', n: 'Sanguinamento d’Autore', c: { ink: 2, carta: 1 }, d: 'I colpi rapidi lasciano tracce d’inchiostro. Attraversale con lo scatto: esplodono a catena.' },
  { id: 'pesante', n: 'Impaginazione Pesante', c: { piombo: 2, carta: 1 }, d: 'Chi viene stordito resta in una cornice che ferma i proiettili nemici.' },
  { id: 'corretta', n: 'Bozza Corretta', c: { carta: 2, ink: 1 }, d: 'Gru, fogli e trappole ereditano critico, macchie e stordimento del tuo ultimo colpo. Ogni stanza si apre con una gru.' },
  { id: 'errata', n: 'Stampa Errata', c: { ink: 1, piombo: 1, carta: 1 }, d: 'Con la Cadenza oltre metà tutti vanno in Refuso e subiscono +35%. I Refusi sempre. La Cadenza corre il 15% di più.', rischio: true }
];

/* ---------- Tipografia-Bottega: articoli che durano fino a fine atto ---------- */
const ARTICOLI = [
  { id: 'lucida', n: 'Carta lucida', p: 6, d: 'Vedi prima dove nascerà la prossima ondata e dove puntano Refusi e proiettili. Velocità +10%.' },
  { id: 'fredda', n: 'Pressa a freddo', p: 6, d: 'La Cadenza rallenta del 35%.', m: 'Stecca e serrata: danni -20%.' },
  { id: 'fresco', n: 'Inchiostro fresco', p: 5, d: 'Ogni tuo colpo morde una seconda volta: 5 danni extra.', m: 'Ogni porta costa 2 grani. Se mancano, si secca.' },
  { id: 'antiriflesso', n: 'Vetro antiriflesso', p: 5, d: 'In ogni stanza annulla il primo proiettile che ti colpirebbe, anche in Refuso cromatico.' }
];
const COSTO_PORTA = 2, RINCARO = [1, 2, 3.6]; // i prezzi salgono con l'atto: un banco intero non deve essere alla portata

/* ---------- chiose: potenziamenti della run (max 2 copie) ---------- */
const CHIOSE = [
  { id: 'penna', a: 'ink', n: 'Penna rapida', d: 'Velocità +12%. Lo scatto si ricarica il 15% più in fretta.' },
  { id: 'macchia', a: 'ink', n: 'Macchia', d: 'Ogni colpo di stecca lascia una macchia che corrode nel tempo.' },
  { id: 'scia', a: 'ink', n: 'Scia', d: 'Lo scatto versa una striscia d’inchiostro che macchia chi la calpesta.' },
  { id: 'intinto', a: 'ink', n: 'Ago intinto', d: 'L’ago applica 3 macchie al nemico che cuce.' },
  { id: 'capillare', a: 'ink', n: 'Capillarità', d: 'Chi muore macchiato schizza le sue macchie sui vicini.' },
  { id: 'doppio', a: 'ink', n: 'Doppio tratto', d: 'Uno scatto in più prima di ricaricare.' },
  { id: 'assorbi', a: 'ink', b: 'carta', n: 'Carta assorbente', d: 'I nemici macchiati si muovono il 25% più lenti.' },
  { id: 'salasso', a: 'ink', b: 'piombo', n: 'Salasso', d: 'Un nemico su sei, se muore macchiato, restituisce 4 di telaio.' },

  { id: 'risguardo', a: 'carta', n: 'Risguardo', d: 'Un foglio para il prossimo colpo. Si ricompone in 12 secondi.' },
  { id: 'filigrana', a: 'carta', b: 'ink', n: 'Filigrana', d: 'Il filo teso ferma i proiettili e taglia chi lo attraversa.' },
  { id: 'origami', a: 'carta', b: 'ink', n: 'Origami', d: 'Serrare 2+ nemici piega una gru che combatte per te.' },
  { id: 'quaderno', a: 'carta', n: 'Quaderno', d: 'Due fogli ti orbitano attorno: feriscono e fermano i proiettili.' },
  { id: 'piega', a: 'carta', b: 'piombo', n: 'Piega a libro', d: 'La stecca rimanda i proiettili al mittente.' },
  { id: 'segnalibro', a: 'carta', n: 'Segnalibro', d: 'Un ago in più nel rocchetto.' },
  { id: 'paravento', a: 'carta', n: 'Paravento', d: 'Lo scatto lascia dietro di te un foglio che ferma i proiettili.' },
  { id: 'margine', a: 'carta', n: 'Margine largo', d: 'La stecca arriva il 25% più lontano.' },

  { id: 'corpo72', a: 'piombo', b: 'ink', n: 'Corpo 72', d: 'Il terzo colpo della stecca batte a terra e colpisce tutto intorno.' },
  { id: 'contraccolpo', a: 'piombo', b: 'carta', n: 'Contraccolpo', d: 'Spinta +60%. Chi sbatte contro un muro subisce 12 danni.' },
  { id: 'fusione', a: 'piombo', n: 'Fusione', d: 'La serrata fa il 40% di danni in più.' },
  { id: 'interlinea', a: 'piombo', n: 'Interlinea', d: 'Il terzo colpo stordisce per 0,8 secondi.' },
  { id: 'pesomorto', a: 'piombo', n: 'Peso morto', d: 'Telaio massimo +25 e recuperi 25. Velocità -4%.' },
  { id: 'lega', a: 'piombo', n: 'Lega densa', d: 'Danni +30% contro nemici storditi.' },
  { id: 'caduta', a: 'piombo', b: 'carta', n: 'Forma in caduta', d: 'Dove il filo si serra cade un blocco di caratteri: danno ad area.' },
  { id: 'cliche', a: 'piombo', n: 'Cliché', d: 'Colpi critici +12%. Un critico fa il doppio.' }
];
const chiosa = id => CHIOSE.find(c => c.id === id);

/* ---------- bozze: modificatori di stanza ---------- */
const BOZZE = {
  pulita: { n: 'Bozza pulita', d: 'Nessuna correzione.', f: 0, gr: .25 },
  cromatico: { n: 'Refuso cromatico', b: 'Cromatico', d: 'Mordono solo i proiettili pieni.', f: 3, gr: 0.32 },
  pressione: { n: 'Pressione di stampa', b: 'Pressione', d: 'Ondate serrate, doppio bottino.', f: 3, gr: 0.40 },
  fresco: { n: 'Lastra bagnata', d: 'Si scivola. Le spinte valgono doppio.', f: 3, gr: .32 },
  vapore: { n: 'Fuga di vapore', d: 'Getti a strisce. Scottano anche loro.', f: 4, gr: 0.38 },
  oscura: { n: 'Camera oscura', d: 'Si vede poco. Il rosso si vede sempre.', f: 4, gr: 0.40 }
};
const PREMI = {
  ink: { n: 'Inchiostro' }, carta: { n: 'Carta' }, piombo: { n: 'Piombo' },
  colla: { n: 'Colla d’ossa' }, memoria: { n: 'Memoria' }, corte: { n: 'Corte dei Margini' }, bottega: { n: 'Tipografia-Bottega' }, boss: { n: 'Macchina-Autore' }
};

/* ---------- reliquie della Corte ---------- */
const RELIQUIE = [
  { id: 'cieco', n: 'Punteruolo del cieco', d: 'L’ago trapassa e cuce ogni nemico sulla linea.', m: 'Cedi la vista lontana: il campo visivo si restringe.' },
  { id: 'ossa', n: 'Colla della Gilda', d: 'La serrata fa il 60% di danni in più.', m: 'Cedi la mappa: le porte non dichiarano più nulla.' },
  { id: 'rovente', n: 'Stecca rovente', d: 'La stecca fa il 60% di danni in più.', m: 'Cedi le cure: niente ti ripara più. Ogni ottavo fendente ti scotta di 3.' },
  { id: 'cuore', n: 'Cuore di riserva', d: 'Fendi il 25% più in fretta. Ogni uccisione allenta la Cadenza.', m: 'Cedi il silenzio: la Cadenza corre il 50% più veloce.' },
  { id: 'nome', n: 'Nome raschiato', d: 'Vali una chiosa in più su ogni asse, e apre subito le composizioni.', m: 'Cedi il nome: telaio massimo -35.' }
];

/* ---------- righe incise: progressione permanente ---------- */
const RIGHE = [
  { id: 'occhio', n: 'Occhio di bozza', d: 'Scegli fra quattro chiose invece di tre.', c: [16] },
  { id: 'dedica', n: 'Dedica', d: 'Ogni risalita comincia con una chiosa a caso.', c: [22] },
  { id: 'ristampa', n: 'Ristampa', d: 'Rimescoli le chiose offerte, una volta per livello.', c: [14, 28] },
  { id: 'agoinciso', n: 'Quarto ago', d: 'Un ago in più nel rocchetto.', c: [30] },
  { id: 'punto', n: 'Punto di riserva', d: 'Una volta per risalita sopravvivi, a 35 di telaio.', c: [40] },
  { id: 'telaio', n: 'Telaio temprato', d: 'Telaio massimo +10 per livello.', c: [12, 24, 36] },
  { id: 'tasca', n: 'Tasca cucita', d: 'Alla rilegatura salvi il 40% dei grani per livello.', c: [16, 30] },
  { id: 'battito', n: 'Battito lento', d: 'La Cadenza sale il 20% più piano.', c: [26] }
];

/* ---------- atti ---------- */
const ATTI = [
  { n: 'Archivi', num: 'I', boss: 'torchio', piani: [1, 130], hp: 1, dmg: 1,
    pool: [['sgualcito', 1, 5], ['punzone', 1.4, 4], ['rullo', 2, 2], ['correttore', 1.6, 1.6]] },
  { n: 'Serre', num: 'II', boss: 'linotype', piani: [131, 265], hp: 1.6, dmg: 1.2,
    pool: [['sgualcito', 1, 4], ['punzone', 1.4, 4], ['rullo', 2, 3], ['correttore', 1.6, 2], ['timbro', 2.2, 3], ['compositore', 4.5, 1.4]] },
  { n: 'Sale macchine', num: 'III', boss: 'rotativa', piani: [266, 400], hp: 2.2, dmg: 1.4,
    pool: [['sgualcito', 1, 3], ['punzone', 1.4, 4], ['rullo', 2, 3], ['correttore', 1.6, 2], ['timbro', 2.2, 3], ['cesoia', 1.8, 3.5], ['compositore', 4.5, 2]] }
];
const NOMI = {
  sgualcito: 'uno Sgualcito', punzone: 'un Punzone', rullo: 'un Rullo', correttore: 'un Correttore', timbro: 'un Timbro',
  cesoia: 'una Cesoia', compositore: 'un Compositore', refuso: 'un Refuso', vapore: 'il vapore del Turno Zero',
  vuoto: 'la Sospensione', torchio: 'il Torchio', linotype: 'la Linotype', rotativa: 'la Rotativa', stecca: 'la tua stecca rovente'
};
const BOSS = {
  torchio: { n: 'Il Torchio', s: 'Macchina-Autore, atto primo', q: 'Ha pressato ogni nome della città. Il tuo non viene pulito.', hp: 640 },
  linotype: { n: 'La Linotype', s: 'Macchina-Autore, atto secondo', q: 'Fonde righe intere e non rilegge mai.', hp: 1150 },
  rotativa: { n: 'La Rotativa', s: 'Macchina-Autore, ultima edizione', q: 'Gira da prima del Collasso. Aspetta solo un fermacarte.', hp: 1750 }
};

/* ---------- frammenti di memoria ---------- */
const MEMORIE = [
  ['Verbale 001', 'Il primo Turno Zero durò undici minuti. Al dodicesimo, l’archivio C stava dove prima c’era la mensa. Nessuno firmò il verbale.'],
  ['Ordine di carta', 'Quattrocento bobine, consegna unica. Alla voce «titolo dell’opera» qualcuno ha scritto: Ossa-Nove, completa.'],
  ['Nota di reparto', 'I Compositori hanno chiesto le maschere. Dicono che chi vede la pagina finita non riesce più a comporla.'],
  ['Lettera respinta', 'Cara, il ponte sette è sceso nella Sospensione. Lavoriamo lo stesso. Le macchine non sembrano averlo notato.'],
  ['Scheda tecnica L-1', 'Legatore, serie unica. Peso a riposo: identico alla prima copia. La coincidenza è voluta.'],
  ['Registro dei nomi', 'I Refusi rispondono se li chiami. Hanno ancora la postura di chi aspettava la fine del turno.'],
  ['Appunto a matita', 'Non è guasta. Una macchina guasta sbaglia a caso. Questa sbaglia sempre verso l’alto.'],
  ['Circolare della Gilda', 'Il Foglio-Madre non va letto dal portatore. Se il portatore chiede cosa c’è scritto, rilegare di nuovo.'],
  ['Bozza corretta', 'Dove diceva «evacuare» ora dice «impaginare». La correzione è di mano ignota, in rosso.'],
  ['Misura del pilone', 'L’ultimo pilone cala di un dito ogni notte. La Cartiera sale di un piano ogni notte. Qualcuno tiene il conto.'],
  ['Colophon incompleto', 'Finito di stampare nell’anno... per i tipi della Cartiera... Copie: una. Fermata da: ______'],
  ['Il tuo progetto', 'Costole d’ottone per il peso. Vetro perché la pagina sotto si legga. Nessuna voce per il ritorno.']
];
const FINALI = {
  ferma: ['Fermacarte', 'Ti stendi sull’ultima lastra. Il peso è esatto, lo è sempre stato. La Rotativa rallenta, poi smette. Sotto il vetro del tuo torace Ossa-Nove resta intera: ogni ponte, ogni nome, ferma. Fuori, la nebbia sale di un dito e non trova più niente da cancellare.'],
  volta: ['Voltare pagina', 'Togli la mano dalla lastra. L’ultima edizione esce senza di te, un foglio dopo l’altro, dai condotti del Polmone, sopra la Sospensione. Qualcuno, su un pilone che non conosci, ne raccoglie uno e legge il tuo nome. Il Turno Zero ricomincia. Stavolta hai deciso tu cosa stampa.']
};

/* ---------- piante delle stanze: [colonna, riga, larghezza, altezza, tipo] ---------- */
const PIANTE = [
  [[5, 3, 2, 2, 'b'], [19, 3, 2, 2, 'b'], [5, 8, 2, 2, 'b'], [19, 8, 2, 2, 'b']],
  [[8, 5, 1, 3, 'b'], [17, 5, 1, 3, 'b'], [11, 4, 4, 2, 'v']],
  [[4, 3, 5, 1, 'b'], [17, 3, 5, 1, 'b'], [4, 9, 5, 1, 'b'], [17, 9, 5, 1, 'b']],
  [[6, 4, 3, 3, 'v'], [17, 4, 3, 3, 'v'], [12, 6, 2, 1, 'b']],
  [[10, 3, 1, 2, 'b'], [15, 3, 1, 2, 'b'], [4, 6, 3, 1, 'b'], [19, 6, 3, 1, 'b'], [11, 7, 4, 1, 'b']],
  [[3, 5, 4, 2, 'v'], [19, 5, 4, 2, 'v'], [9, 3, 2, 1, 'b'], [15, 3, 2, 1, 'b'], [9, 8, 2, 1, 'b'], [15, 8, 2, 1, 'b']],
  [[7, 3, 1, 4, 'b'], [12, 5, 2, 2, 'v'], [18, 6, 1, 4, 'b']],
  [[5, 6, 2, 2, 'b'], [10, 3, 2, 2, 'b'], [15, 6, 2, 2, 'b'], [20, 3, 2, 2, 'b']],
  [[2, 3, 3, 2, 'v'], [21, 8, 3, 2, 'v'], [9, 6, 3, 1, 'b'], [15, 4, 3, 1, 'b']]
];
