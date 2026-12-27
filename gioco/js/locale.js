'use strict';
/* Lingue. Tutti i testi del gioco stanno qui, e solo qui.

   t('hud.telaio')                      testo semplice
   t('bottega.compra', { tasto, n })    {nome} viene sostituito
   t('titolo.frammenti', { n })         [singolare, plurale]: decide n

   Se una chiave manca nella lingua attiva si usa l'italiano; se manca anche lì, si vede la chiave.
   LOC.imposta('en') cambia lingua: tutto si ridisegna al fotogramma dopo. */
const LOCALE = {
  it: {
    asse: {
    ink: { n: 'Inchiostro', liv: [
      ['A vivo', 'Le macchie corrodono al doppio della velocità e si accumulano fino a 12.'],
      ['Fiume nero', 'Ogni uccisione ricarica uno scatto. Velocità +15%.']] },
    carta: { n: 'Carta', liv: [
      ['Gabbia', 'Ogni serrata su 2+ nemici stende una griglia che rallenta e cancella i proiettili.'],
      ['Risma', 'Fino a 6 gru di carta. Ogni stanza si apre con due gru già piegate.']] },
    piombo: { n: 'Piombo', liv: [
      ['Pieno piombo', 'Serrare 3+ nemici stordisce tutta l’arena.'],
      ['Corpo morto', 'Ogni serrata conta un nemico in più.']] }
    },
    sinergia: {
      autore: { n: 'Sanguinamento d’Autore', e: 'Tracce che esplodono con lo scatto', d: 'I colpi rapidi lasciano tracce d’inchiostro. Attraversale con lo scatto: esplodono a catena.' },
      pesante: { n: 'Impaginazione Pesante', e: 'Gli storditi fermano i proiettili', d: 'Chi viene stordito resta in una cornice che ferma i proiettili nemici.' },
      corretta: { n: 'Bozza Corretta', e: 'Gru e fogli copiano i tuoi colpi', d: 'Gru, fogli e trappole ereditano critico, macchie e stordimento del tuo ultimo colpo. Ogni stanza si apre con una gru.' },
      errata: { n: 'Stampa Errata', e: 'Nemici in Refuso: danni +35%', d: 'Con la Cadenza oltre metà tutti vanno in Refuso e subiscono +35%. I Refusi sempre. La Cadenza corre il 15% di più.' }
    },
    articolo: {
      lucida: { n: 'Carta lucida', e: 'Vedi le ondate, velocità +10%', d: 'Vedi prima dove nascerà la prossima ondata e dove puntano Refusi e proiettili. Velocità +10%.' },
      fredda: { n: 'Pressa a freddo', e: 'Cadenza -35%', em: 'Danni -20%', d: 'La Cadenza rallenta del 35%.', m: 'Stecca e serrata: danni -20%.' },
      fresco: { n: 'Inchiostro fresco', e: '+5 danni per colpo', em: '-2 grani a porta', d: 'Ogni tuo colpo morde una seconda volta: 5 danni extra.', m: 'Ogni porta costa 2 grani. Se mancano, si secca.' },
      antiriflesso: { n: 'Vetro antiriflesso', e: 'Annulla 1 proiettile a stanza', d: 'In ogni stanza annulla il primo proiettile che ti colpirebbe, anche in Refuso cromatico.' }
    },
    chiosa: {
      penna: { n: 'Penna rapida', e: 'Velocità +12%, scatto più pronto', d: 'Velocità +12%. Lo scatto si ricarica il 15% più in fretta.' },
      macchia: { n: 'Macchia', e: 'Ogni colpo macchia e corrode', d: 'Ogni colpo di stecca lascia una macchia che corrode nel tempo.' },
      scia: { n: 'Scia', e: 'Lo scatto lascia inchiostro', d: 'Lo scatto versa una striscia d’inchiostro che macchia chi la calpesta.' },
      intinto: { n: 'Ago intinto', e: 'Ago: +3 macchie', d: 'L’ago applica 3 macchie al nemico che cuce.' },
      capillare: { n: 'Capillarità', e: 'Chi muore macchia i vicini', d: 'Chi muore macchiato schizza le sue macchie sui vicini.' },
      doppio: { n: 'Doppio tratto', e: '+1 scatto', d: 'Uno scatto in più prima di ricaricare.' },
      assorbi: { n: 'Carta assorbente', e: 'Macchiati: velocità -25%', d: 'I nemici macchiati si muovono il 25% più lenti.' },
      salasso: { n: 'Salasso', e: '1 macchiato su 6: +4 telaio', d: 'Un nemico su sei, se muore macchiato, restituisce 4 di telaio.' },
      risguardo: { n: 'Risguardo', e: 'Para 1 colpo ogni 12 s', d: 'Un foglio para il prossimo colpo. Si ricompone in 12 secondi.' },
      filigrana: { n: 'Filigrana', e: 'Il filo ferma i proiettili', d: 'Il filo teso ferma i proiettili e taglia chi lo attraversa.' },
      origami: { n: 'Origami', e: 'Serrata su 2+: 1 gru alleata', d: 'Serrare 2+ nemici piega una gru che combatte per te.' },
      quaderno: { n: 'Quaderno', e: '2 fogli parano e feriscono', d: 'Due fogli ti orbitano attorno: feriscono e fermano i proiettili.' },
      piega: { n: 'Piega a libro', e: 'La stecca rimanda i colpi', d: 'La stecca rimanda i proiettili al mittente.' },
      segnalibro: { n: 'Segnalibro', e: '+1 ago', d: 'Un ago in più nel rocchetto.' },
      paravento: { n: 'Paravento', e: 'Lo scatto lascia un riparo', d: 'Lo scatto lascia dietro di te un foglio che ferma i proiettili.' },
      margine: { n: 'Margine largo', e: 'Portata stecca +25%', d: 'La stecca arriva il 25% più lontano.' },
      corpo72: { n: 'Corpo 72', e: 'Terzo colpo: danno ad area', d: 'Il terzo colpo della stecca batte a terra e colpisce tutto intorno.' },
      contraccolpo: { n: 'Contraccolpo', e: 'Spinta +60%, muro: 12 danni', d: 'Spinta +60%. Chi sbatte contro un muro subisce 12 danni.' },
      fusione: { n: 'Fusione', e: 'Danni serrata +40%', d: 'La serrata fa il 40% di danni in più.' },
      interlinea: { n: 'Interlinea', e: 'Terzo colpo: stordisce 0,8 s', d: 'Il terzo colpo stordisce per 0,8 secondi.' },
      pesomorto: { n: 'Peso morto', e: 'Telaio +25, velocità -4%', d: 'Telaio massimo +25 e recuperi 25. Velocità -4%.' },
      lega: { n: 'Lega densa', e: 'Danni +30% agli storditi', d: 'Danni +30% contro nemici storditi.' },
      caduta: { n: 'Forma in caduta', e: 'Serrata: blocco, danno ad area', d: 'Dove il filo si serra cade un blocco di caratteri: danno ad area.' },
      cliche: { n: 'Cliché', e: 'Critici +12%, danno doppio', d: 'Colpi critici +12%. Un critico fa il doppio.' }
    },
    bozza: {
      pulita: { n: 'Bozza pulita', d: 'Nessuna correzione.' },
      cromatico: { n: 'Refuso cromatico', b: 'Cromatico', d: 'Mordono solo i proiettili pieni.' },
      pressione: { n: 'Pressione di stampa', b: 'Pressione', d: 'Ondate serrate, doppio bottino.' },
      fresco: { n: 'Lastra bagnata', d: 'Si scivola. Le spinte valgono doppio.' },
      vapore: { n: 'Fuga di vapore', d: 'Getti a strisce. Scottano anche loro.' },
      oscura: { n: 'Camera oscura', d: 'Si vede poco. Il rosso si vede sempre.' }
    },
    premio: { ink: { n: 'Inchiostro' }, carta: { n: 'Carta' }, piombo: { n: 'Piombo' }, colla: { n: 'Colla d’ossa' }, memoria: { n: 'Memoria' }, corte: { n: 'Corte dei Margini' }, bottega: { n: 'Tipografia-Bottega' }, boss: { n: 'Macchina-Autore' } },
    reliquia: {
      cieco: { n: 'Punteruolo del cieco', e: 'L’ago cuce tutti in linea', em: 'Vista ridotta', d: 'L’ago trapassa e cuce ogni nemico sulla linea.', m: 'Cedi la vista lontana: il campo visivo si restringe.' },
      ossa: { n: 'Colla della Gilda', e: 'Danni serrata +60%', em: 'Porte senza indicazioni', d: 'La serrata fa il 60% di danni in più.', m: 'Cedi la mappa: le porte non dichiarano più nulla.' },
      rovente: { n: 'Stecca rovente', e: 'Danni stecca +60%', em: 'Niente cure, scotta ogni 8 colpi', d: 'La stecca fa il 60% di danni in più.', m: 'Cedi le cure: niente ti ripara più. Ogni ottavo fendente ti scotta di 3.' },
      cuore: { n: 'Cuore di riserva', e: 'Fendi più in fretta: +25%', em: 'Cadenza +50%, cala uccidendo', d: 'Fendi il 25% più in fretta. Ogni uccisione allenta la Cadenza.', m: 'Cedi il silenzio: la Cadenza corre il 50% più veloce.' },
      nome: { n: 'Nome raschiato', e: '+1 a ogni tag', em: 'Telaio massimo -35', d: 'Vali una chiosa in più su ogni asse, e apre subito le sinergie.', m: 'Cedi il nome: telaio massimo -35.' }
    },
    riga: {
      occhio: { n: 'Occhio di bozza', d: 'Scegli fra quattro chiose invece di tre.' },
      dedica: { n: 'Dedica', d: 'Ogni risalita comincia con una chiosa a caso.' },
      ristampa: { n: 'Ristampa', d: 'Rimescoli le chiose offerte, una volta per livello.' },
      agoinciso: { n: 'Quarto ago', d: 'Un ago in più nel rocchetto.' },
      punto: { n: 'Punto di riserva', d: 'Una volta per risalita sopravvivi, a 35 di telaio.' },
      telaio: { n: 'Telaio temprato', d: 'Telaio massimo +10 per livello.' },
      tasca: { n: 'Tasca cucita', d: 'Alla rilegatura salvi il 40% dei grani per livello.' },
      battito: { n: 'Battito lento', d: 'La Cadenza sale il 20% più piano.' }
    },
    atto: [{ n: 'Archivi' }, { n: 'Serre' }, { n: 'Sale macchine' }],
    causa: {
      sgualcito: 'uno Sgualcito', punzone: 'un Punzone', rullo: 'un Rullo', correttore: 'un Correttore', timbro: 'un Timbro',
      cesoia: 'una Cesoia', compositore: 'un Compositore', refuso: 'un Refuso', vapore: 'il vapore del Turno Zero',
      vuoto: 'la Sospensione', torchio: 'il Torchio', linotype: 'la Linotype', rotativa: 'la Rotativa', stecca: 'la tua stecca rovente', ignota: 'la Cartiera'
    },
    boss: {
      torchio: { n: 'Il Torchio', s: 'Macchina-Autore, atto primo', q: 'Ha pressato ogni nome della città. Il tuo non viene pulito.' },
      linotype: { n: 'La Linotype', s: 'Macchina-Autore, atto secondo', q: 'Fonde righe intere e non rilegge mai.' },
      rotativa: { n: 'La Rotativa', s: 'Macchina-Autore, ultima edizione', q: 'Gira da prima del Collasso. Aspetta solo un fermacarte.' }
    },
    memoria: [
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
    ],
    epilogo: {
      ferma: ['Fermacarte', 'Ti stendi sull’ultima lastra. Il peso è esatto, lo è sempre stato. La Rotativa rallenta, poi smette. Sotto il vetro del tuo torace Ossa-Nove resta intera: ogni ponte, ogni nome, ferma. Fuori, la nebbia sale di un dito e non trova più niente da cancellare.'],
      volta: ['Voltare pagina', 'Togli la mano dalla lastra. L’ultima edizione esce senza di te, un foglio dopo l’altro, dai condotti del Polmone, sopra la Sospensione. Qualcuno, su un pilone che non conosci, ne raccoglie uno e legge il tuo nome. Il Turno Zero ricomincia. Stavolta hai deciso tu cosa stampa.']
    },
    gioco: {
      titolo: 'Sotto il Vetro',
      riga1: 'Sotto',
      riga2: 'il Vetro',
      aria: 'Sotto il Vetro, area di gioco'
    },
    titolo: {
      intro: 'La Cartiera ha quattrocento piani e ogni notte li riscrive. Sei l’ultimo Legatore. Cuci ciò che incontri, serra il filo, sali.',
      via: 'Comincia la risalita',
      record: 'record {n}',
      giorno: 'Edizione del giorno',
      oggi: 'oggi',
      tiratura: 'Tiratura',
      di: '{a} di {b}',
      righe: 'Righe incise',
      frammenti: ['{n} frammento', '{n} frammenti'],
      madre: 'Foglio-Madre'
    },
    ui: {
      impostazioni: 'Impostazioni',
      frontespizio: 'Frontespizio',
      risali: 'Risali',
      indietro: 'Indietro',
      sicuro: 'Premi ancora', scegli: '{tasto} Scegli'
    },
    hud: {
      atrio: 'Atrio',
      atto: 'Atto {n}',
      prova: 'Prova di cucitura',
      telaio: 'Telaio',
      aghi: 'Aghi',
      scatti: 'Scatti',
      composizione: 'Sinergie',
      grani: 'Grani',
      frammenti: 'Frammenti',
      cadenza: 'Cadenza',
      muto: 'Muto',
      rotativa: 'ULTIMA EDIZIONE',
      doppio: 'Doppio bottino',
      macchinaFerma: 'Macchina ferma',
      corte: 'Corte dei Margini',
      corteD: 'Tra i muri si tratta.',
      piano: 'Piano {n}',
      framm: 'Framm.',
      restano: ['{n} stanza', '{n} stanze'],
      qui: 'sei qui',
      fatto: 'fatto',
      avanti: 'premio'
    },
    porta: {
      ignota: 'Non dichiarato',
      bottega: 'Bottega',
      corte: 'Corte',
      fine: 'fine atto',
      laterale: 'ramo laterale',
      pace: 'senza scontri'
    },
    bottega: {
      n: 'Tipografia-Bottega',
      d: 'Gli articoli durano fino a fine atto.',
      muto: 'Il venditore non parla.',
      avvicinati: 'Avvicinati a un banco',
      compra: '{tasto} Compra: {n} grani',
      mancano: 'Mancano {n} grani',
      dura: 'fino a fine atto',
      attivo: 'attivo',
      gia: 'Già attivo'
    },
    tutorial: {
      muovi: 'Muoviti',
      colpisci: 'Colpisci con la stecca',
      cuci: 'Cuci due sagome',
      serra: 'Scatta per serrare il filo',
      serraD: '{tasto}: i cuciti si schiantano fra loro',
      sali: 'Sali',
      saliD: 'attraversa la porta in alto',
      salta: '{tasto} salta'
    },
    timbro: {
      composizione: 'SINERGIA',
      riuscita: 'BOZZA RIUSCITA',
      secco: 'INCHIOSTRO SECCO',
      seccoD: 'mancavano i grani per la porta',
      venduto: 'VENDUTO',
      vendutoD: '{n}, fino a fine atto',
      punto: 'PUNTO DI RISERVA',
      puntoD: 'la cucitura tiene',
      annullato: 'ANNULLATO',
      vuoto: 'NEL VUOTO',
      reciso: 'FILO RECISO',
      margini: 'MARGINI STRETTI',
      marginiD: 'la gabbia si chiude',
      zero: 'TURNO ZERO',
      zeroD: 'resta sotto il fermacarte',
      ferma: 'MACCHINA FERMA',
      visto: 'VISTO, SI STAMPI',
      vistoD: 'piano {n}',
      satura: 'ARIA SATURA',
      saturaD: 'arrivano i Refusi: sali',
      cucitura: 'CUCITURA VALIDA',
      cucituraD: 'la porta è aperta',
      patto: 'PATTO SIGLATO',
      frammenti: '+{n} frammenti'
    },
    chiose: {
      scegli: 'Scegli una chiosa',
      aiuto: '1, 2, 3 o frecce e Invio',
      aiutoPad: '{muovi} e {ok}',
      rischio: ' (rischio)',
      seconda: 'Seconda copia',
      ristampa: 'Ristampa ({n})',
      composizioni: 'Sinergie'
    },
    delta: {
      attiva: 'Attiva: {n}',
      su: 'Sinergia attiva',
      accende: 'Si attiva',
      mancano: ['Manca {n} tag', 'Mancano {n} tag']
    },
    raccogli: {
      via: '{tasto} Raccogli',
      tratta: '{tasto} Tratta',
      scegli: '{tasto} Raccogli',
      tag: 'Scegli 1 chiosa su {n}',
      boss: '1 chiosa, tutti i tag',
      colla: 'Ripara il 35% del telaio',
      memoria: '+10 frammenti e un ricordo',
      corte: 'Un potere in cambio di un pezzo'
    },
    cadenza: {
      calma: 'calma',
      sale: 'sale',
      vicina: 'Refusi vicini',
      satura: 'Refusi!',
      ferma: 'ferma'
    },
    leggi: {
      riponi: 'Riponi nel Foglio-Madre',
      bianco: 'Ancora bianco. Cerca le porte con il segno della memoria.'
    },
    corte: {
      n: 'La Corte dei Margini',
      voce: '«Qui dentro non si paga in moneta. Lascia un pezzo di te, tanto domani ti rilegano.»',
      patto: 'Patto',
      via: 'Tieni tutto e vai',
      dura: 'Un patto vale fino alla rilegatura'
    },
    resoconto: {
      piano: 'Piano raggiunto',
      tempo: 'Tempo',
      uccisi: 'Nemici ridotti in cenere',
      serrata: 'Serrata più grande',
      nemici: ['{n} nemico', '{n} nemici'],
      edizione: 'Edizione',
      numero: 'n. {n}',
      numeroG: 'del giorno, n. {n}',
      frammenti: 'Frammenti raccolti',
      grani: 'Grani salvati',
      chiose: 'Chiose sfaldate in cenere: {n}.',
      nessuna: 'Nessuna chiosa da sfaldare.',
      composizioni: 'Sinergie: {n}.',
      restano: 'Restano il Foglio-Madre e le Righe incise.'
    },
    morte: {
      n: 'Rilegatura',
      d: 'Ti ha fermato {n}. I tubi ti comprimono e ti riportano nell’atrio.',
      righe: 'Righe incise ({n})',
      conviene: 'Hai abbastanza frammenti per incidere una riga'
    },
    righe: {
      d: 'Restano sul telaio dopo ogni rilegatura.',
      incisa: 'incisa'
    },
    pausa: {
      n: 'Pausa',
      aiuto: 'Scegli una voce per leggerla.',
      chiose: 'Chiose',
      vuoto: 'Nessuna, per ora.',
      riuscite: 'Bozze Riuscite',
      attiva: 'Attiva: {n}. {d}',
      soglia: 'A {s}: {n}. {d}',
      a: 'a {n}',
      articoli: 'Articoli, fino a fine atto',
      nessuno: 'Nessuno.',
      riprendi: 'Riprendi',
      abbandona: 'Abbandona la risalita',
      mappa: 'Mappa e bozza',
      edizione: 'Edizione {n}',
      tiratura: 'tiratura {n}'
    },
    finale: {
      n: 'L’ultima lastra',
      d: 'La Rotativa è ferma. Sotto il vetro, Ossa-Nove è composta per intero, tranne una riga: «Fermata da». Il Turno Zero non era un guasto. Era la bozza, e il peso che manca alla pagina è il tuo.',
      fermaN: 'Fai da fermacarte',
      fermaD: 'Stenditi sulla lastra. La città resta com’è, ferma e intera.',
      voltaN: 'Lascia voltare la pagina',
      voltaD: 'Alza la mano. L’edizione esce, e quello che viene dopo non è scritto.',
      tiratura: 'Nuova tiratura dal frontespizio: macchine più dure',
      nome: 'NOME'
    },
    opz: {
      generale: 'Generale',
      tastiera: 'Tastiera',
      controller: 'Controller',
      lingua: 'Lingua',
      volume: 'Volume',
      cadenza: 'Cadenza',
      effetti: 'Effetti',
      audio: 'Audio',
      acceso: 'acceso',
      muto: 'muto',
      riduci: 'Riduci flash e scosse',
      si: 'sì',
      no: 'no',
      formato: 'Formato',
      riempi: 'riempi la finestra',
      intero: 'pixel a misura intera',
      grande: 'Testo grande',
      esempio: 'Anteprima',
      spiega: { lingua: 'Cambia subito tutti i testi.', volume: 'Frecce o croce: più o meno.', audio: 'Spegne musica ed effetti.', grande: 'Chiose e descrizioni più leggibili.', riduci: 'Niente scosse, lampeggi lenti.', formato: 'Misura intera: pixel tutti uguali.', indietro: 'Le scelte sono già salvate.', scheda: 'Apre i comandi da cambiare.' },
      trucchi: { muro: 'Ago sul muro: il filo si ancora.', vuoto: 'Ago oltre il vuoto: ci cadono.', tag: 'Tag giusti insieme: nasce una sinergia.' }
    },
    tasti: {
      azione: 'Azione',
      moveUp: 'Su',
      moveDown: 'Giù',
      moveLeft: 'Sinistra',
      moveRight: 'Destra',
      primaryAttack: 'Stecca',
      secondaryAction: 'Ago',
      dash: 'Scatto, serrata',
      interact: 'Compra, tratta',
      pauseMenu: 'Pausa',
      muteAudio: 'Muto',
      fullscreen: 'Schermo intero',
      skipTutorial: 'Salta la prova',
      aiuto: 'Invio cambia, Canc svuota, Esc resta pausa.',
      aiutoPad: '{ok} cambia, {svuota} svuota, {no} torna indietro.',
      premi: '{azione}: premi un tasto. Esc annulla. ({s})',
      premiPad: '{azione}: premi un pulsante. Esc annulla. ({s})',
      riservato: '{tasto} è riservato. Scegline un altro.',
      ultimaPausa: 'La pausa deve avere almeno un pulsante.',
      conflitto: '{tasto} è già assegnato a: {azione}.',
      scambia: 'Scambia',
      sovrascrivi: 'Sovrascrivi',
      annulla: 'Annulla',
      fatto: '{azione}: ora {tasto}.',
      senza: '{azione}: nessun tasto assegnato.',
      ripristina: 'Ripristina tastiera',
      ripristinaPad: 'Ripristina controller',
      ripristinaTutto: 'Ripristina tutto',
      ripristinati: 'Comandi predefiniti ripristinati.',
      nessuno: 'nessun comando',
      o: ' o '
    },
    pad: {
      collegato: 'Controller collegato',
      assente: 'Nessun controller: premi un pulsante',
      estraneo: 'Controller non riconosciuto dal browser',
      zonaSx: 'Zona morta, movimento',
      zonaDx: 'Zona morta, mira',
      vibrazione: 'Vibrazione',
      prova: 'Prova i pulsanti',
      provaD: 'Premi tutto. Tieni {start} per uscire.'
    },
    tasto: {
      Space: 'Spazio',
      Shift: 'Maiusc',
      Control: 'Ctrl',
      Alt: 'Alt',
      Enter: 'Invio',
      Escape: 'Esc',
      Tab: 'Tab',
      Backspace: 'Backspace',
      Delete: 'Canc',
      Insert: 'Ins',
      Home: 'Inizio',
      End: 'Fine',
      PageUp: 'Pag su',
      PageDown: 'Pag giù',
      CapsLock: 'Bloc Maiusc',
      ArrowUp: 'Freccia su',
      ArrowDown: 'Freccia giù',
      ArrowLeft: 'Freccia sx',
      ArrowRight: 'Freccia dx',
      Mouse0: 'Mouse sx',
      Mouse1: 'Mouse centro',
      Mouse2: 'Mouse dx',
      Mouse3: 'Mouse 4',
      Mouse4: 'Mouse 5',
      num: 'Num {n}',
      StickL: 'Levetta sx',
      StickR: 'Levetta dx',
      croceta: 'Croce',
      versoU: 'su',
      versoD: 'giù',
      versoL: 'sinistra',
      versoR: 'destra',
      croce: 'Croce ×',
      cerchio: 'Cerchio',
      quadro: 'Quadrato',
      triangolo: 'Triangolo'
    }
  },

  en: {
    asse: {
      ink: { n: 'Ink', liv: [
        ['Full Bleed', 'Stains corrode twice as fast and stack up to 12.'],
        ['Black River', 'Every kill recharges one dash. Speed +15%.']] },
      carta: { n: 'Paper', liv: [
        ['The Grid', 'Cinching 2+ enemies lays down a grid that slows them and erases projectiles.'],
        ['Ream', 'Up to 6 paper cranes. Every room opens with two cranes already folded.']] },
      piombo: { n: 'Lead', liv: [
        ['Solid Lead', 'Cinching 3+ enemies stuns the whole arena.'],
        ['Dead Weight', 'Every cinch counts one extra enemy.']] }
    },
    sinergia: {
      autore: { n: 'Author’s Bleed', e: 'Trails that burst when you dash', d: 'Quick strikes leave ink trails. Dash through them: they burst in a chain.' },
      pesante: { n: 'Heavy Layout', e: 'The stunned stop projectiles', d: 'Anyone stunned is held in a frame that stops enemy projectiles.' },
      corretta: { n: 'Corrected Proof', e: 'Cranes and sheets copy your hits', d: 'Cranes, sheets and traps inherit crit, stains and stun from your last hit. Every room opens with a crane.' },
      errata: { n: 'Faulty Print', e: 'Pied enemies: damage +35%', d: 'With Cadence past half everyone turns Pied and takes +35%. Pied Type always does. Cadence runs 15% faster.' }
    },
    articolo: {
      lucida: { n: 'Glossy paper', e: 'See waves early, speed +10%', d: 'See early where the next wave will appear and where Pied Type and projectiles are aimed. Speed +10%.' },
      fredda: { n: 'Cold press', e: 'Cadence -35%', em: 'Damage -20%', d: 'Cadence slows by 35%.', m: 'Bone folder and cinch: damage -20%.' },
      fresco: { n: 'Fresh ink', e: '+5 damage per hit', em: '-2 grains per door', d: 'Each of your hits bites a second time: 5 extra damage.', m: 'Every door costs 2 grains. If you run short, it dries up.' },
      antiriflesso: { n: 'Anti-glare glass', e: 'Cancels 1 projectile per room', d: 'In every room it cancels the first projectile that would hit you, even in Chromatic Misprint.' }
    },
    chiosa: {
      penna: { n: 'Quick Quill', e: 'Speed +12%, faster dash', d: 'Speed +12%. Dash recharges 15% faster.' },
      macchia: { n: 'Stain', e: 'Every hit stains and corrodes', d: 'Every bone folder hit leaves a stain that corrodes over time.' },
      scia: { n: 'Trail', e: 'Dashing leaves ink', d: 'Dashing spills a strip of ink that stains whoever steps on it.' },
      intinto: { n: 'Dipped Needle', e: 'Needle: +3 stains', d: 'The needle applies 3 stains to the enemy it stitches.' },
      capillare: { n: 'Capillarity', e: 'The dying stain neighbours', d: 'Stained enemies splash their stains on those nearby when they die.' },
      doppio: { n: 'Double Stroke', e: '+1 dash', d: 'One more dash before recharging.' },
      assorbi: { n: 'Blotting Paper', e: 'Stained: speed -25%', d: 'Stained enemies move 25% slower.' },
      salasso: { n: 'Bloodletting', e: '1 in 6 stained: +4 frame', d: 'One enemy in six, if it dies stained, gives back 4 frame.' },
      risguardo: { n: 'Endpaper', e: 'Blocks 1 hit every 12 s', d: 'A sheet blocks the next hit. It reforms in 12 seconds.' },
      filigrana: { n: 'Watermark', e: 'Thread stops projectiles', d: 'The taut thread stops projectiles and cuts whoever crosses it.' },
      origami: { n: 'Origami', e: 'Cinch 2+: 1 allied crane', d: 'Cinching 2+ enemies folds a crane that fights for you.' },
      quaderno: { n: 'Quire', e: '2 sheets block and wound', d: 'Two sheets orbit around you: they wound and stop projectiles.' },
      piega: { n: 'Book Fold', e: 'Folder returns projectiles', d: 'The bone folder sends projectiles back to their sender.' },
      segnalibro: { n: 'Bookmark', e: '+1 needle', d: 'One more needle on the spool.' },
      paravento: { n: 'Folding Screen', e: 'Dashing leaves a cover', d: 'Dashing leaves a sheet behind you that stops projectiles.' },
      margine: { n: 'Wide Margin', e: 'Folder reach +25%', d: 'The bone folder reaches 25% farther.' },
      corpo72: { n: '72 Point', e: 'Third strike: area damage', d: 'The third strike slams the ground and hits everything around.' },
      contraccolpo: { n: 'Recoil', e: 'Knockback +60%, wall: 12 dmg', d: 'Knockback +60%. Enemies slammed into a wall take 12 damage.' },
      fusione: { n: 'Casting', e: 'Cinch damage +40%', d: 'Cinching deals 40% more damage.' },
      interlinea: { n: 'Leading', e: 'Third strike: stuns 0.8 s', d: 'The third strike stuns for 0.8 seconds.' },
      pesomorto: { n: 'Deadweight', e: 'Frame +25, speed -4%', d: 'Max frame +25 and you recover 25. Speed -4%.' },
      lega: { n: 'Dense Alloy', e: 'Damage +30% to stunned', d: 'Damage +30% against stunned enemies.' },
      caduta: { n: 'Falling Forme', e: 'Cinch: block, area damage', d: 'Where the thread cinches, a block of type falls: area damage.' },
      cliche: { n: 'Cliché', e: 'Crits +12%, double damage', d: 'Critical hits +12%. A crit deals double.' }
    },
    bozza: {
      pulita: { n: 'Clean proof', d: 'No corrections.' },
      cromatico: { n: 'Chromatic misprint', b: 'Chromatic', d: 'Only solid projectiles bite.' },
      pressione: { n: 'Printing pressure', b: 'Pressure', d: 'Tight waves, double loot.' },
      fresco: { n: 'Wet plate', d: 'You slide. Knockback counts double.' },
      vapore: { n: 'Steam leak', d: 'Striped jets. They scald enemies too.' },
      oscura: { n: 'Darkroom', d: 'Little to see. Red always shows.' }
    },
    premio: { ink: { n: 'Ink' }, carta: { n: 'Paper' }, piombo: { n: 'Lead' }, colla: { n: 'Bone glue' }, memoria: { n: 'Memory' }, corte: { n: 'Court of Margins' }, bottega: { n: 'Type-Shop' }, boss: { n: 'Author-Machine' } },
    reliquia: {
      cieco: { n: 'Blind Man’s Awl', e: 'Needle stitches the whole line', em: 'Narrower sight', d: 'The needle pierces and stitches every enemy in line.', m: 'You give up far sight: your field of view narrows.' },
      ossa: { n: 'Guild Glue', e: 'Cinch damage +60%', em: 'Doors declare nothing', d: 'Cinching deals 60% more damage.', m: 'You give up the map: doors no longer declare anything.' },
      rovente: { n: 'Red-hot Folder', e: 'Folder damage +60%', em: 'No healing, burns every 8 hits', d: 'The bone folder deals 60% more damage.', m: 'You give up healing: nothing repairs you now. Every eighth strike burns you for 3.' },
      cuore: { n: 'Spare Heart', e: 'You strike 25% faster', em: 'Cadence +50%, kills ease it', d: 'You strike 25% faster. Every kill eases the Cadence.', m: 'You give up silence: Cadence runs 50% faster.' },
      nome: { n: 'Scraped Name', e: '+1 to every tag', em: 'Max frame -35', d: 'You count as one more gloss on every axis, and synergies open at once.', m: 'You give up your name: max frame -35.' }
    },
    riga: {
      occhio: { n: 'Proof Eye', d: 'Choose from four glosses instead of three.' },
      dedica: { n: 'Dedication', d: 'Every climb starts with a random gloss.' },
      ristampa: { n: 'Reprint', d: 'Reshuffle the glosses on offer, once per level.' },
      agoinciso: { n: 'Fourth Needle', d: 'One more needle on the spool.' },
      punto: { n: 'Spare Stitch', d: 'Once per climb you survive, at 35 frame.' },
      telaio: { n: 'Tempered Frame', d: 'Max frame +10 per level.' },
      tasca: { n: 'Sewn Pocket', d: 'Rebinding spares 40% of your grains per level.' },
      battito: { n: 'Slow Beat', d: 'Cadence rises 20% slower.' }
    },
    atto: [{ n: 'Archives' }, { n: 'Greenhouses' }, { n: 'Machine Halls' }],
    causa: {
      sgualcito: 'a Crumpled', punzone: 'a Punch', rullo: 'a Roller', correttore: 'a Proofreader', timbro: 'a Stamp',
      cesoia: 'a Shear', compositore: 'a Typesetter', refuso: 'Pied Type', vapore: 'Zero Shift steam',
      vuoto: 'the Suspension', torchio: 'the Press', linotype: 'the Linotype', rotativa: 'the Rotary', stecca: 'your red-hot folder', ignota: 'the Paper Mill'
    },
    boss: {
      torchio: { n: 'The Press', s: 'Author-Machine, act one', q: 'It has pressed every name in the city. Yours won’t come clean.' },
      linotype: { n: 'The Linotype', s: 'Author-Machine, act two', q: 'It casts whole lines and never rereads.' },
      rotativa: { n: 'The Rotary', s: 'Author-Machine, final edition', q: 'Turning since before the Collapse. It only wants a paperweight.' }
    },
    memoria: [
      ['Report 001', 'The first Zero Shift lasted eleven minutes. By the twelfth, archive C stood where the canteen had been. Nobody signed the report.'],
      ['Paper order', 'Four hundred reels, single delivery. Under “title of the work” someone wrote: Nine-Bones, complete.'],
      ['Department note', 'The Typesetters have asked for masks. They say that whoever sees the finished page can no longer set it.'],
      ['Returned letter', 'Dear, bridge seven has sunk into the Suspension. We work all the same. The machines don’t seem to have noticed.'],
      ['Data sheet L-1', 'Binder, one of a kind. Resting weight: identical to the first copy. The coincidence is intended.'],
      ['Register of names', 'Pied Type answers if you call it. It still has the posture of someone waiting for the shift to end.'],
      ['Pencilled note', 'It isn’t broken. A broken machine errs at random. This one always errs upwards.'],
      ['Guild circular', 'The Mother Sheet must not be read by its bearer. If the bearer asks what it says, rebind again.'],
      ['Corrected proof', 'Where it said “evacuate” it now says “paginate”. The correction is by an unknown hand, in red.'],
      ['Pylon survey', 'The last pylon sinks one finger every night. The Paper Mill rises one floor every night. Someone is keeping count.'],
      ['Unfinished colophon', 'Printed in the year... at the press of the Paper Mill... Copies: one. Held down by: ______'],
      ['Your blueprint', 'Brass ribs, for the weight. Glass, so the page beneath can be read. No entry for the return.']
    ],
    epilogo: {
      ferma: ['Paperweight', 'You lie down on the last plate. The weight is exact, it always was. The Rotary slows, then stops. Under the glass of your chest Nine-Bones stays whole: every bridge, every name, held still. Outside, the fog rises one finger and finds nothing left to erase.'],
      volta: ['Turning the page', 'You lift your hand from the plate. The last edition leaves without you, sheet after sheet, through the ducts of the Lung, over the Suspension. Someone, on a pylon you don’t know, picks one up and reads your name. The Zero Shift begins again. This time you chose what it prints.']
    },
    gioco: {
      titolo: 'Under the Glass',
      riga1: 'Under',
      riga2: 'the Glass',
      aria: 'Under the Glass, game area'
    },
    titolo: {
      intro: 'The Paper Mill has four hundred floors and rewrites them nightly. You are the last Binder. Stitch what you meet, cinch the thread, climb.',
      via: 'Begin the climb',
      record: 'best {n}',
      giorno: 'Daily edition',
      oggi: 'today',
      tiratura: 'Print run',
      di: '{a} of {b}',
      righe: 'Etched Lines',
      frammenti: ['{n} fragment', '{n} fragments'],
      madre: 'Mother Sheet'
    },
    ui: {
      impostazioni: 'Settings',
      frontespizio: 'Title page',
      risali: 'Climb again',
      indietro: 'Back',
      sicuro: 'Press again', scegli: '{tasto} Choose'
    },
    hud: {
      atrio: 'Lobby',
      atto: 'Act {n}',
      prova: 'Stitching test',
      telaio: 'Frame',
      aghi: 'Needle',
      scatti: 'Dash',
      composizione: 'Synergies',
      grani: 'Grains',
      frammenti: 'Fragments',
      cadenza: 'Cadence',
      muto: 'Mute',
      rotativa: 'LAST EDITION',
      doppio: 'Double loot',
      macchinaFerma: 'Machine halted',
      corte: 'Court of Margins',
      corteD: 'Between the walls, one bargains.',
      piano: 'Floor {n}',
      framm: 'Fragm.',
      restano: ['{n} room', '{n} rooms'],
      qui: 'you are here',
      fatto: 'done',
      avanti: 'reward'
    },
    porta: {
      ignota: 'Undeclared',
      bottega: 'Type-Shop',
      corte: 'Court',
      fine: 'end of act',
      laterale: 'side branch',
      pace: 'no fighting'
    },
    bottega: {
      n: 'Type-Shop',
      d: 'Goods last until the act ends.',
      muto: 'The vendor does not speak.',
      avvicinati: 'Step up to a counter',
      compra: '{tasto} Buy: {n} grains',
      mancano: '{n} grains short',
      dura: 'until act ends',
      attivo: 'active',
      gia: 'Already active'
    },
    tutorial: {
      muovi: 'Move',
      colpisci: 'Strike with the bone folder',
      cuci: 'Stitch two dummies',
      serra: 'Dash to cinch the thread',
      serraD: '{tasto}: the stitched crash together',
      sali: 'Climb',
      saliD: 'go through the door at the top',
      salta: '{tasto} skip'
    },
    timbro: {
      composizione: 'SYNERGY',
      riuscita: 'PROOF PASSED',
      secco: 'INK RUN DRY',
      seccoD: 'not enough grains for the door',
      venduto: 'SOLD',
      vendutoD: '{n}, until the act ends',
      punto: 'SPARE STITCH',
      puntoD: 'the stitching holds',
      annullato: 'VOIDED',
      vuoto: 'INTO THE VOID',
      reciso: 'THREAD CUT',
      margini: 'NARROW MARGINS',
      marginiD: 'the grid is closing',
      zero: 'ZERO SHIFT',
      zeroD: 'stay under the paperweight',
      ferma: 'MACHINE HALTED',
      visto: 'APPROVED FOR PRINT',
      vistoD: 'floor {n}',
      satura: 'AIR SATURATED',
      saturaD: 'Pied Type is coming: climb',
      cucitura: 'STITCHING VALID',
      cucituraD: 'the door is open',
      patto: 'PACT SEALED',
      frammenti: '+{n} fragments'
    },
    chiose: {
      scegli: 'Choose a gloss',
      aiuto: '1, 2, 3 or arrows and Enter',
      aiutoPad: '{muovi} and {ok}',
      rischio: ' (risk)',
      seconda: 'Second copy',
      ristampa: 'Reprint ({n})',
      composizioni: 'Synergies'
    },
    delta: {
      attiva: 'Activates: {n}',
      su: 'Synergy active',
      accende: 'Activates',
      mancano: ['{n} tag missing', '{n} tags missing']
    },
    raccogli: {
      via: '{tasto} Pick up',
      tratta: '{tasto} Bargain',
      scegli: '{tasto} Pick up',
      tag: 'Choose 1 gloss of {n}',
      boss: '1 gloss, any tag',
      colla: 'Repairs 35% of your frame',
      memoria: '+10 fragments and a memory',
      corte: 'A power for a piece of you'
    },
    cadenza: {
      calma: 'calm',
      sale: 'rising',
      vicina: 'Pied Type near',
      satura: 'Pied Type!',
      ferma: 'still'
    },
    leggi: {
      riponi: 'File in the Mother Sheet',
      bianco: 'Still blank. Look for doors with the memory mark.'
    },
    corte: {
      n: 'The Court of Margins',
      voce: '“No coin is taken in here. Leave a piece of yourself, they will rebind you tomorrow anyway.”',
      patto: 'Pact',
      via: 'Keep it all and go',
      dura: 'A pact holds until rebinding'
    },
    resoconto: {
      piano: 'Floor reached',
      tempo: 'Time',
      uccisi: 'Enemies turned to ash',
      serrata: 'Largest cinch',
      nemici: ['{n} enemy', '{n} enemies'],
      edizione: 'Edition',
      numero: 'no. {n}',
      numeroG: 'daily, no. {n}',
      frammenti: 'Fragments gathered',
      grani: 'Grains kept',
      chiose: 'Glosses flaked to ash: {n}.',
      nessuna: 'No glosses to flake away.',
      composizioni: 'Synergies: {n}.',
      restano: 'The Mother Sheet and the Etched Lines remain.'
    },
    morte: {
      n: 'Rebinding',
      d: 'Stopped by {n}. The tubes crush you and send you back to the lobby.',
      righe: 'Etched Lines ({n})',
      conviene: 'You have enough fragments to etch a line'
    },
    righe: {
      d: 'They stay on your frame after every rebinding.',
      incisa: 'etched'
    },
    pausa: {
      n: 'Paused',
      aiuto: 'Pick an entry to read it.',
      chiose: 'Glosses',
      vuoto: 'None yet.',
      riuscite: 'Passed Proofs',
      attiva: 'Active: {n}. {d}',
      soglia: 'At {s}: {n}. {d}',
      a: 'at {n}',
      articoli: 'Goods, until the act ends',
      nessuno: 'None.',
      riprendi: 'Resume',
      abbandona: 'Abandon the climb',
      mappa: 'Map and proof',
      edizione: 'Edition {n}',
      tiratura: 'run {n}'
    },
    finale: {
      n: 'The last plate',
      d: 'The Rotary is still. Under the glass, Nine-Bones is set in full, except for one line: “Held down by”. The Zero Shift was not a fault. It was the proof, and the weight the page lacks is yours.',
      fermaN: 'Be the paperweight',
      fermaD: 'Lie down on the plate. The city stays as it is, still and whole.',
      voltaN: 'Let the page turn',
      voltaD: 'Lift your hand. The edition goes out, and what comes next is unwritten.',
      tiratura: 'New print run on the title page: tougher machines',
      nome: 'NAME'
    },
    opz: {
      generale: 'General',
      tastiera: 'Keyboard',
      controller: 'Controller',
      lingua: 'Language',
      volume: 'Volume',
      cadenza: 'Cadence',
      effetti: 'Effects',
      audio: 'Audio',
      acceso: 'on',
      muto: 'muted',
      riduci: 'Reduce flash and shake',
      si: 'yes',
      no: 'no',
      formato: 'Scaling',
      riempi: 'fill the window',
      intero: 'whole pixels',
      grande: 'Large text',
      esempio: 'Preview',
      spiega: { lingua: 'Changes every text at once.', volume: 'Arrows or D-pad: louder or softer.', audio: 'Turns music and effects off.', grande: 'Larger glosses and descriptions.', riduci: 'No shaking, slow blinking.', formato: 'Whole pixels: every pixel is square.', indietro: 'Your choices are already saved.', scheda: 'Opens the controls to change.' },
      trucchi: { muro: 'Needle on a wall: thread anchors.', vuoto: 'Needle across a void: they fall.', tag: 'Matching tags light up a synergy.' }
    },
    tasti: {
      azione: 'Action',
      moveUp: 'Up',
      moveDown: 'Down',
      moveLeft: 'Left',
      moveRight: 'Right',
      primaryAttack: 'Bone folder',
      secondaryAction: 'Needle',
      dash: 'Dash, cinch',
      interact: 'Buy, bargain',
      pauseMenu: 'Pause',
      muteAudio: 'Mute',
      fullscreen: 'Fullscreen',
      skipTutorial: 'Skip the test',
      aiuto: 'Enter changes, Delete clears, Esc stays pause.',
      aiutoPad: '{ok} changes, {svuota} clears, {no} goes back.',
      premi: '{azione}: press a key. Esc cancels. ({s})',
      premiPad: '{azione}: press a button. Esc cancels. ({s})',
      riservato: '{tasto} is reserved. Choose another one.',
      ultimaPausa: 'Pause needs at least one button.',
      conflitto: '{tasto} is already assigned to: {azione}.',
      scambia: 'Swap',
      sovrascrivi: 'Overwrite',
      annulla: 'Cancel',
      fatto: '{azione}: now {tasto}.',
      senza: '{azione}: no key assigned.',
      ripristina: 'Reset keyboard',
      ripristinaPad: 'Reset controller',
      ripristinaTutto: 'Reset all',
      ripristinati: 'Default controls restored.',
      nessuno: 'no input',
      o: ' or '
    },
    pad: {
      collegato: 'Controller connected',
      assente: 'No controller: press a button',
      estraneo: 'Controller not recognised by the browser',
      zonaSx: 'Deadzone, movement',
      zonaDx: 'Deadzone, aim',
      vibrazione: 'Vibration',
      prova: 'Test the buttons',
      provaD: 'Press anything. Hold {start} to leave.'
    },
    tasto: {
      Space: 'Space',
      Shift: 'Shift',
      Control: 'Ctrl',
      Alt: 'Alt',
      Enter: 'Enter',
      Escape: 'Esc',
      Tab: 'Tab',
      Backspace: 'Backspace',
      Delete: 'Delete',
      Insert: 'Insert',
      Home: 'Home',
      End: 'End',
      PageUp: 'Page up',
      PageDown: 'Page down',
      CapsLock: 'Caps Lock',
      ArrowUp: 'Arrow up',
      ArrowDown: 'Arrow down',
      ArrowLeft: 'Arrow left',
      ArrowRight: 'Arrow right',
      Mouse0: 'Left mouse',
      Mouse1: 'Mid mouse',
      Mouse2: 'Right mouse',
      Mouse3: 'Mouse 4',
      Mouse4: 'Mouse 5',
      num: 'Num {n}',
      StickL: 'Left stick',
      StickR: 'Right stick',
      croceta: 'D-pad',
      versoU: 'up',
      versoD: 'down',
      versoL: 'left',
      versoR: 'right',
      croce: 'Cross ×',
      cerchio: 'Circle',
      quadro: 'Square',
      triangolo: 'Triangle'
    }
  }
};

const LOC = {
  lingua: 'it', nomi: { it: 'Italiano', en: 'English' },
  /* valore grezzo (anche liste e oggetti); undefined se non c'è in nessuna delle due lingue */
  voce(k, l = this.lingua) { let v = LOCALE[l]; for (const p of k.split('.')) { v = v === undefined || v === null ? undefined : v[p]; } return v === undefined && l !== 'it' ? this.voce(k, 'it') : v; },
  t(k, p) {
    let v = this.voce(k); if (Array.isArray(v)) v = v[p && +p.n === 1 ? 0 : 1]; if (typeof v !== 'string') return k;
    return p ? v.replace(/\{(\w+)\}/g, (m, c) => p[c] === undefined ? m : p[c]) : v;
  },
  imposta(l) { this.lingua = LOCALE[l] ? l : 'it'; document.documentElement.lang = this.lingua; document.title = this.t('gioco.titolo'); const c = document.getElementById('tela'); if (c) c.setAttribute('aria-label', this.t('gioco.aria')); },
  /* prima visita: la lingua del browser. Italiano se è italiano, altrimenti inglese */
  rileva: () => /^it\b/i.test(navigator.language || 'it') ? 'it' : 'en'
};
/* dove una variabile locale si chiama t, usare LOC.t */
const t = (k, p) => LOC.t(k, p);
