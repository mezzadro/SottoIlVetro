# Sotto il Vetro, v1.6

Apri `gioco/index.html` con un doppio clic. Nessuna installazione, nessuna connessione, nessuna libreria esterna.

## Comandi
| Azione | Mouse e tastiera | Solo tastiera | Gamepad |
|---|---|---|---|
| Muovi | WASD | frecce | levetta sinistra o croce |
| Stecca | tasto sinistro | J | RT o X |
| Ago | tasto destro | K | RB o B |
| Scatto, serra il filo | Spazio o Maiusc | L | A, LB o LT |
| Compra, tratta, raccogli | E | E | Y |
| Pausa | P o Esc | P o Esc | Start |
| Mappa | Tab | Tab | Select |
| Muto | M | M | L3 |
| Mira | puntatore | automatica | levetta destra, altrimenti automatica |

F schermo intero. Tutto si riassegna in **Impostazioni**, schede **Tastiera** e **Controller** (dal titolo o dalla pausa). Nei menu il controller ha comandi fissi: croce o levetta per spostarsi, A conferma, B torna indietro, LB e RB cambiano scheda, Y svuota una casella. Le frecce navigano i menu ed Esc apre la pausa, con qualunque mappa.

## Mettere il gioco su itch.io
1. `python strumenti/pacchetto.py` rigenera `sotto-il-vetro-itch.zip`.
2. Su itch.io: *Create new project*, **Kind of project: HTML**.
3. Carica lo zip e spunta **This file will be played in the browser**.
4. *Embed options*: **960 × 540**, con **Fullscreen button** attivo. È il doppio esatto dei 480 × 270 nativi: a 1280 × 720 resterebbe un bordo nero.
5. Compila la sezione **AI disclosure**: codice, grafica, suoni e testi aggiunti al GDD sono generati con IA.

## Versione per PC, più avanti
Il gioco è una cartella statica: si può incorporare così com'è in Electron o Tauri. Il salvataggio sta nel `localStorage`, quindi la versione PC parte da un profilo nuovo.

## Dove mettere le mani
| File | Contenuto |
|---|---|
| `gioco/js/dati.js` | tag delle chiose, `SINERGIE`, `ARTICOLI` e prezzi, bozze, reliquie, Righe incise, vita dei boss, piante delle stanze |
| `gioco/js/gioco.js` | regole: giocatore, filo, nemici, boss, Cadenza |
| `gioco/js/pixel.js` | motore a pixel: palette, retini, font bitmap, sprite, icone |
| `gioco/js/disegno.js` | grafica della partita |
| `gioco/js/hud.js` | HUD ai quattro angoli, tooltip, banchi della Bottega, anteprima delle sinergie, barra della Cadenza |
| `gioco/js/torchio-config.js` | tutti i numeri del Torchio-Autore, in JSON puro |
| `gioco/js/torchio.js` | `Torchio`: macchina a stati, attacchi, coperture, assi e stampa del boss dell'atto I |
| `gioco/js/mappa.js` | `Mappa`: nebbia, connessioni, celle, riquadro dell'HUD; `ICONE_MAPPA`: atlante 7x7 |
| `gioco/js/interfaccia.js` | menu, comandi, ciclo principale |
| `gioco/js/locale.js` | tutti i testi, `LOCALE.it` e `LOCALE.en`, funzione `t(chiave, parametri)` |
| `gioco/js/input.js` | `InputManager`: i due strati di comandi, conflitti, dispositivo attivo, zone morte, vibrazione |
| `gioco/js/glifi.js` | atlante delle icone dei comandi, `InputGlyph(azione)`, frasi con icone |
| `gioco/js/audio.js` | `AudioEngine`: tutti i suoni e il battito della Cadenza |
| `strumenti/bot.js` | bot di prova per il bilanciamento |
| `strumenti/torchio-prova.js` | 52 prove del Torchio-Autore |
| `strumenti/torchio-bot.js` | `DuelloTorchio(60)`: vittorie, durata e danni del solo duello |
| `strumenti/audio-prova.js` | misura e provino dell'audio |
| `strumenti/mappa-prova.js` | 26 prove della mappa |
| `strumenti/interfaccia-prova.js` | 40 prove di menu, conferme, banchi, delta e accessibilità |
| `strumenti/pad-prova.js` | 50 prove del controller, con un controller finto |
| `strumenti/lingue-prova.js` | prove di lingue e comandi; impaginazione e contrasto di 2740 schermate |
| `strumenti/verifica.js` | 26 prove automatiche delle regole v1.1 |

## Checklist di prova v1.1
**Automatica.** Apri il gioco, incolla nella console del browser (F12) il contenuto di `strumenti/verifica.js`, poi scrivi `Verifica()`. Ogni riga deve iniziare con `OK`. Il profilo salvato non viene toccato.

**A mano, sinergie.** Ogni chiosa vale +1 per ciascuno dei suoi tag, mostrati accanto al nome.
- [ ] La scheda che completa una sinergia porta il riquadro nero "Si attiva". Sceglila: timbro SINERGIA e casella che lampeggia in basso a sinistra.
- [ ] Sanguinamento d'Autore (2 Inchiostro, 1 Carta): i primi due colpi della stecca e gli aghi lasciano tracce, lo scatto sopra le fa esplodere.
- [ ] Impaginazione Pesante (2 Piombo, 1 Carta): chi viene stordito resta in una cornice che ferma i proiettili. Serve una fonte di stordimento, per esempio Interlinea.
- [ ] Bozza Corretta (2 Carta, 1 Inchiostro): la stanza si apre con una gru, che dopo un tuo critico fa critici anche lei.
- [ ] Stampa Errata (1, 1, 1): oltre la tacca lunga a metà della Cadenza i nemici si sfasano in rosso e subiscono +35%.

**A mano, Bottega.**
- [ ] Nel livello della Bottega la mappa mostra una cella a destra, collegata di lato. A porte aperte diventa un timbro. Dopo quella stanza compare una quarta porta, "Bottega".
- [ ] Senza grani il banco è grigio, il prezzo rosso e barrato, ed E non compra. Con i grani: timbro VENDUTO e icona nella colonna.
- [ ] Uscendo si riprende l'atto da dove lo avevi lasciato.

**A mano, reset.**
- [ ] Battuto il boss, le icone degli articoli spariscono. Grani e chiose restano.
- [ ] Con Inchiostro fresco ogni porta scala 2 grani. Se mancano: timbro INCHIOSTRO SECCO.
- [ ] Alla Rilegatura il foglio riporta "Grani salvati 0 di N". Con la Riga incisa "Tasca cucita" ne torna il 40% per livello.

## Audio v1.2
Per ascoltare tutta la libreria in fila: apri il gioco, premi un tasto, incolla in console `strumenti/audio-prova.js` e scrivi `Provino()`. `await MisuraAudio()` controlla livelli, timbro, limite di voci e muto.

Ogni suono è una riga di `AudioEngine.SFX`: priorità, intervallo minimo, voci contemporanee, sintesi. Si richiama con `AudioEngine.fx(nome, forza, x)`.

| Evento | Suono | Dove si aggancia |
|---|---|---|
| Passi, scatto | `passo`, `scatto` | `gioco.js`, `muoviGiocatore` |
| Colpo della stecca | `colpo` più l'asse dominante; il terzo sempre `piombo` | `gioco.js`, `suonaColpo` |
| Effetti di Inchiostro, Carta, Piombo | `AudioEngine.asse(...)`, `scoppio` | `cuci`, `scoppia`, `muoviGiocatore`, `schianto`, gru in `passo` |
| Avviso d'attacco | `telegrafo` | `tele`: ogni segnale rosso passa da lì |
| Morte di un nemico | `morte` | `uccidi` |
| Refuso | `refuso` | nascita dei nemici, in `passo` |
| Grani | `granocade`, `grano` | `lasciaGrano`, raccolta in `passo` |
| Acquisto | `acquisto` | `compra` |
| Sinergia, Bozza Riuscita | `sinergia` | `annuncia` |
| Cambio stanza | `stanza` | `voltaPagina` |
| Rilegatura | `rilegatura` | `muori` |
| Battito | `AudioEngine.cadenza(...)` | `passo`: 62 bpm a pressione zero, 98 al massimo, più atto e boss |
| Sblocco, muto, volumi | `avvia`, `imposta` | `interfaccia.js`: primo tasto o clic, `mutoSiNo`, `opzioni` |

## Lingue e comandi v1.3

### Schema delle chiavi
`t('gruppo.nome', { parametri })`. I segnaposto sono fra graffe: `'{tasto} Compra: {n} grani'`. Un valore `[singolare, plurale]` si sceglie con `n`. Se manca una chiave in inglese si usa l'italiano.

| Gruppi | Contenuto |
|---|---|
| `chiosa.<id>`, `sinergia.<id>`, `articolo.<id>`, `reliquia.<id>`, `riga.<id>`, `bozza.<id>` | `.n` nome, `.d` descrizione, `.e` effetto breve, `.m` costo o malus, `.em` malus breve, `.b` nome breve |
| `asse.<ink, carta, piombo>` | `.n` nome del tag, `.liv` le due Bozze Riuscite |
| `boss.<id>`, `atto.<0-2>`, `premio.<id>`, `causa.<id>` | macchine, atti, premi delle porte, chi ti ha fermato |
| `memoria.<0-11>`, `epilogo.<ferma, volta>` | `[titolo, testo]` |
| `hud`, `mappa`, `torchio`, `cadenza`, `delta`, `raccogli`, `porta`, `bottega`, `tutorial`, `timbro` | testi in partita |
| `pad` | pannello del controller |
| `titolo`, `ui`, `chiose`, `leggi`, `corte`, `resoconto`, `morte`, `righe`, `pausa`, `finale` | menu e schede |
| `opz`, `tasti`, `tasto` | Impostazioni, azioni, nomi dei tasti |

**Terza lingua:** copia il blocco `en` in `LOCALE` con un altro codice, aggiungilo a `LOC.nomi` e alla lista `['it', 'en']` in `opzioni` (`interfaccia.js`).

**Nuova azione:** aggiungila a `PREDEFINITI` e `PREDEFINITI_PAD` (`input.js`), a `tasti.<azione>` nelle due lingue e a `esegui` (`interfaccia.js`).

### Checklist
1. Impostazioni, English: titolo, menu e nome della scheda del browser cambiano subito.
2. In partita: pausa, Impostazioni, cambia lingua, riprendi. Stanza, telaio e chiose restano.
3. Scheda Tastiera: assegna `J` allo scatto. Appare l'avviso; prova Scambia, Sovrascrivi e Annulla.
4. Prova `F5`: viene rifiutato. `Esc` annulla l'attesa. `Canc` svuota una casella.
5. Cambia il tasto di "Compra, tratta": in Bottega il testo mostra quello nuovo, e quello vecchio non compra più.
6. Ricarica la pagina: lingua e tasti restano. Ripristina tastiera, premuto due volte, riporta i tasti all'origine.
7. In console, dopo `bot.js` e `lingue-prova.js`: `ProvaLingue()` e `ProvaImpaginazione()`.

## Controller e icone v1.3b

### Come funziona
- `InputManager.mappa` (tastiera e mouse) e `InputManager.gamepadBindings` (controller) hanno le stesse azioni e tre posti ciascuna. Si salvano in `profilo.opz.tasti`, `.pad` e `.zone`.
- `InputManager.activeDevice` vale `keyboard` o `gamepad`. Cambia al primo pulsante o alla prima levetta spostata, e torna indietro al primo tasto o clic. Mentre si aspetta un nuovo comando resta fermo.
- Zone morte radiali, una per levetta: 0.18 il movimento, 0.25 la mira, fra 0.05 e 0.45.
- Vibrazione: breve sul terzo colpo e sulla caduta di piombo, più lunga sulla Rilegatura. Mai da tastiera.
- Riservati: la levetta destra (mira) e il pulsante centrale. La pausa conserva sempre almeno un pulsante. Lo schermo intero resta solo su tastiera, perché il browser lo concede solo a tasti e clic.

### Mappatura delle icone
| Codice | Xbox, predefinito | PlayStation | Nintendo |
|---|---|---|---|
| `Pad0` `Pad1` `Pad2` `Pad3` | A B X Y, in un tondo | croce, cerchio, quadrato, triangolo | B A Y X |
| `Pad4` `Pad5` | LB RB, dorsale | L1 R1 | L R |
| `Pad6` `Pad7` | LT RT, grilletto con base doppia | L2 R2 | ZL ZR |
| `Pad8` `Pad9` | SELECT START, pastiglia | SHARE OPTIONS | - + |
| `Pad10` `Pad11` | L3 R3, pastiglia | L3 R3 | L3 R3 |
| `Pad12`-`Pad15` | croce con il braccio premuto pieno | uguale | uguale |
| `StickLU` `LD` `LL` `LR` | tondo L con freccia | uguale | uguale |
| `StickL`, `PadCroce` | levetta e croce intere | uguale | uguale |

| Codice | Icona |
|---|---|
| `Mouse0` `Mouse1` `Mouse2` | mouse con il pulsante sinistro, la rotella o il destro pieni |
| `Mouse3` `Mouse4` | mouse con 4 o 5 |
| `ArrowUp`... | tasto con freccia |
| ogni altro tasto | tasto con il suo nome, largo quanto serve |

Stati di `InputGlyph(azione, { dispositivo, posto, stato })`: `inverso` su fondo nero, `attivo` rosso, `ascolto` bordo rosso tratteggiato che lampeggia, `conflitto` rosso con il bollo "!".

### Checklist
1. **Cambio a caldo.** In Bottega, accanto a un banco: premi un pulsante del controller e l'icona diventa Y; premi un tasto e torna E.
2. **Rimappatura.** Scheda Controller, casella "Compra, tratta", A, poi L3. La A usata per scegliere non viene catturata. Senza risposta l'attesa finisce dopo 8 secondi.
3. **Conflitti.** Assegna X allo scatto: avviso rosso e bollo sulla casella occupata. Prova Scambia, Sovrascrivi, Annulla. Prova a dare Start a un'altra azione: Sovrascrivi non c'è.
4. **Prova dal vivo.** "Prova i pulsanti": ciò che premi diventa rosso, Start tenuto premuto esce. Alza la zona morta finché il quadratino a levetta ferma è nero.
5. **Ripristino.** Ripristina controller non tocca la tastiera, e viceversa. La scelta sulla vibrazione resta com'è.
6. **Vibrazione.** Terzo colpo della stecca su un nemico: impulso breve. Con "Vibrazione: no" niente.
7. **Distacco.** Stacca il controller in partita: il gioco va in pausa.
8. In console, dopo `pad-prova.js`: `ProvaPad()`.

## Interfaccia v1.4

### Componenti (`gioco/js/hud.js`)
| Componente | Cosa fa |
|---|---|
| `pagina(R)` | tutto l'HUD, sulla griglia `HUD`: margine esterno 8, colonna 8-70, testata e piede 80-472 |
| `tooltip(cx, base, { icone, nome, dopo, effetto, malus, azione, rosso })` | scheda a tre righe: nome con icone, effetto, comando |
| `delta(chiosa)` | la sinergia, o la Bozza Riuscita, che quella chiosa accende o avvicina |
| `statoBanco(articolo)` | `compra`, `manca` o `attivo` |
| `cadenza(R)`, `faseCadenza(R)` | barra e fase: calma, sale, Refusi vicini (dall'85% del limite), Refusi |
| `ridotto()`, `pulsa(hz)`, `grande()` | le due opzioni di accessibilità: ogni nuovo lampeggio passa da `pulsa` |

In `interfaccia.js`: `Pagina.fuoco` stampa l'anello, `bott(..., { rischio: 1 })` chiede una seconda pressione, `bott(..., { su })` stampa un interruttore.

### Checklist
**Leggibilità**
1. Guarda l'HUD per tre secondi e coprilo: vita, grani e fase della Cadenza devono restarti in mente.
2. Impostazioni, Testo grande: l'anteprima cambia subito. Prova chiose, Bottega, Corte, pausa e Righe incise, in italiano e in inglese.
3. Riduci flash e scosse: colpi e boss non scuotono lo schermo, i lampeggi rallentano.
4. Passa il puntatore sulla testata, sulle chiose e sulle sinergie: si apre il dettaglio.

**Navigazione con il controller**
1. Titolo, Impostazioni (tre schede), pausa, chiose e Corte senza toccare il mouse: il filo bianco del fuoco si vede sempre.
2. B torna indietro ovunque tranne che nella scelta delle chiose, che è obbligata.
3. Abbandona e Ripristina: la prima A mostra "Premi ancora" in rosso; B o uno spostamento annullano.
4. In Bottega: vicino a un banco compare il tooltip con l'icona del controller.

**Contrasto**
1. Testo nero su bianco 21:1, vermiglio su bianco 4,6:1. L'ardesia (4,4:1) resta solo su pulsanti spenti e caselle vuote.
2. Guarda lo schermo in scala di grigi: banchi e Cadenza si distinguono da icona, trama e testo, non solo dal colore.
3. In console, dopo `bot.js`, `lingue-prova.js` e `interfaccia-prova.js`: `ProvaInterfaccia()` e `ProvaImpaginazione()`. La seconda deve segnalare solo ardesia su elementi spenti e la scritta dipinta sulla Rotativa.

## Mappa v1.5

La mappa si legge dal basso verso l'alto, come la risalita. Ogni riga è un livello e le stanze stanno nello stesso ordine delle porte. La Bottega sta di lato.

### Stati
| Stato | Cella |
|---|---|
| corrente | bianca, bordo nero doppio |
| completata | ghiaccio, bordo nero |
| vicina | bordo ardesia tratteggiato; "?" finché le porte non si aprono |
| svelata dalla Carta lucida | bordo ardesia pieno, angolo piegato |
| resta qualcosa | tacca nera sul lato destro |

Le stanze non collegate restano nascoste. Fanno eccezione la **Carta lucida** (tutto l'atto) e la Riga incisa **Indice inciso** (solo Bottega e boss). Il boss si riconosce sempre quando è la stanza dopo. Con la Colla della Gilda le vicine restano "?"; la Carta lucida ne svela il tipo, non la Bozza.

Il vermiglio segna solo la porta verso Pressione di stampa, Fuga di vapore o Camera oscura (`rischio: true` in `BOZZE`) e, con la Cadenza in allarme, la porta da cui sei entrato.

### Atlante `ICONE_MAPPA` (`gioco/js/mappa.js`)
Griglia 7x7, con la sagoma nei 5x5 centrali: `sicura` croce, `scontro` aghi incrociati, `bottega` timbro, `boss` corona con il vermiglio, `ignota` punto interrogativo. La vista estesa le usa a scala doppia; `corte`, `bottega` e `boss` valgono anche per i cartelli delle porte.

### Checklist
1. **Centraggio.** Sali tre stanze: la cella corrente resta nella riga di mezzo del riquadro e la mappa scorre sotto.
2. **Nebbia.** Appena entri, le stanze sopra sono "?". Vinci e raccogli il premio: compaiono le icone, nello stesso ordine delle porte.
3. **Carta lucida.** Compra l'articolo: compaiono tutte le stanze dell'atto con l'angolo piegato. Battuto il boss, la nebbia torna.
4. **Mappa estesa.** Tab o Select la apre e ferma il gioco; frecce o croce scelgono una stanza; Tab, Esc o B la chiudono. Riassegna "Mappa" nelle Impostazioni e riprova.
5. **IT/EN.** Cambia lingua dalla pausa e riapri la mappa: titolo, legenda e dettagli cambiano.
6. In console, dopo `mappa-prova.js`: `ProvaMappa()`.

## Il Torchio-Autore v1.6

Boss dell'atto I, Linotype Mk.IV, nella Sala delle Matrici. Tre colonne di stampa, quattro margini, quattro Blocchi di Composizione.

### Ciclo
```
intro > giro 1 > cambio > giro 2 > cambio > giro 3 > vittoria
giro 1  Impaginazione (100-65%)       colonna > giu > rullo > colonna > giu > raffredda
giro 2  Correzione di Bozza (64-30%)  croce > pesante > colonna > giu > raffredda   + Correttori
giro 3  Ultima Tiratura (29-0%)       (rapida > giu > vapore) x3 > aperta           + perimetro
```
La macchina è colpibile solo a terra: `giu`, `raffredda`, `aperta`. Sotto la soglia la vita si ferma a 64% o 29% e parte `cambio` (1,7 s, invulnerabile): nessun colpo salta una fase. Il cambio toglie segni e proiettili, rifà la lastra e rimette i quattro blocchi.

| Stato | Cosa fa | Come si evita |
|---|---|---|
| `colonna` | una o due corsie, alternate | l'altra corsia |
| `rullo` | spazzola tutta la sala | Scatto, o dietro un blocco |
| `croce` | prima la croce, poi gli angoli | dentro una lettera bianca: salva da entrambe |
| `pesante` | due Refusi pesanti mirati | un blocco li ferma e si rompe |
| `rapida` | tre corsie, una ogni 0,6 s | entra in quella appena battuta |
| `vapore` | due fasce orizzontali non contigue | la fascia libera |
| `aperta` | cinque secondi, danni x1,5, niente lastra | colpisci |

**Blocchi:** due battute o un Refuso pesante. Il terzo colpo di stecca li sposta. **Lastra:** 60 punti che assorbono prima della vita; dopo 3 s senza colpi si ricarica di 9 al secondo. **Cadenza:** accelera il rullo fino al 35% e alza il vapore fino al 30%.

### Assi
Basta una chiosa con quel tag.
- **Inchiostro:** lo Scatto che attraversa un margine lo macchia per 9 s. Ogni margine macchiato rallenta la lastra del 25% (33% con la Bozza Riuscita).
- **Carta:** nella fase 2 ogni giro chiama una gru (due con la Bozza Riuscita). Gru, paraventi, griglie, Quaderno e Filigrana tagliano la linea di mira dei Correttori per 1,2 s.
- **Piombo:** il terzo colpo inceppa la macchina in raffreddamento, una volta per finestra (+1,2 s, +1,8 con la Bozza Riuscita). I blocchi vengono lanciati: sulla macchina si rompono e fanno 40 danni.

### Configurazione
`torchio-config.js` è JSON puro. In console:
```
Torchio.esporta()          // testo JSON attuale
Torchio.valida(oggetto)    // elenco degli errori, vuoto se va bene
Torchio.configura(testo)   // valida e applica dal prossimo duello
```
| Chiave | Contenuto |
|---|---|
| `vita`, `scudo`, `corpo` | vita, lastra (`max`, `attesa`, `ricarica`), ingombro |
| `fasi[]` | `id`, soglie `da` e `a`, `giro` (stati in ordine), `corsie`, `raffredda`; facoltativi `correttori`, `aperta`, `perimetro` |
| `telegrafo` | durata dei segni, solo fra 1.0 e 1.3 s |
| `colpo` | arresto fra 0.045 e 0.070 s, scossa |
| `danno`, `rullo`, `croce`, `pesante`, `rapida`, `vapore` | numeri di ogni attacco |
| `assi` | effetti di Inchiostro, Carta e Piombo |

### Contratti
- `ferisci` chiama `Torchio.subisce(b, danni, o)`; `o.terzo` segna il terzo colpo di stecca.
- `tele({ bozza: true, ... })` stampa un segno di bozza; `dentro(x, y)` ne definisce la forma; `cancellato` lo riduce ai crocini d'angolo.
- `AudioEngine.fx`: `battuta`, `vapore`, `lastra`, `spazzola`, `fase`, `aperta`, `vittoria`.
- Suggerimenti: `Torchio.nota(chiave, azione)`, testi in `torchio.nota.*`, tasto da `InputGlyph`. Ognuno compare una volta per risalita.

### Checklist delle transizioni
1. **100 > 65%.** Porta la vita sotto la prima tacca rossa: si ferma lì, compare "CORREZIONE DI BOZZA", i blocchi tornano quattro.
2. **64 > 30%.** Lo stesso con "ULTIMA TIRATURA"; i Correttori spariscono.
3. **Colpo enorme.** Con molto danno non si salta mai una fase.
4. **Macchia.** Un sanguinamento che supera la soglia fa partire il cambio come un colpo.
5. **Terzo giro.** Dopo tre coppie rapida e vapore arriva "BOZZA APERTA"; alla chiusura i danni tornano normali.
6. **Perimetro.** Tre strette, poi basta; a vittoria ottenuta la sala si riapre.
7. **Pausa e mappa** durante un segno: tutto si ferma e riprende.
8. **IT/EN e tasti.** Cambia lingua e dispositivo: suggerimenti e icone seguono.
9. In console, dopo `bot.js` e `torchio-prova.js`: `ProvaTorchio()`. Dopo `torchio-bot.js`: `DuelloTorchio(60)`.
