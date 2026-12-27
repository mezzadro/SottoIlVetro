# Sotto il Vetro, v1.2

Apri `gioco/index.html` con un doppio clic. Nessuna installazione, nessuna connessione, nessuna libreria esterna.

## Comandi
| Azione | Mouse e tastiera | Solo tastiera | Gamepad |
|---|---|---|---|
| Muovi | WASD | frecce | levetta sinistra |
| Stecca | tasto sinistro | J | RT o X |
| Ago | tasto destro | K | RB o B |
| Scatto, serra il filo | Spazio o Maiusc | L | A |
| Compra, tratta | E | E | Y |
| Pausa | P o Esc | P o Esc | Start |

F schermo intero, M muto.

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
| `gioco/js/dati.js` | chiose e tag, `SINERGIE`, `ARTICOLI` e prezzi, bozze, reliquie, Righe incise, testi, vita dei boss, piante delle stanze |
| `gioco/js/gioco.js` | regole: giocatore, filo, nemici, boss, Cadenza |
| `gioco/js/pixel.js` | motore a pixel: palette, retini, font bitmap, sprite, icone |
| `gioco/js/disegno.js` | grafica della partita e colonna di stato |
| `gioco/js/interfaccia.js` | menu, comandi, ciclo principale |
| `gioco/js/audio.js` | `AudioEngine`: tutti i suoni e il battito della Cadenza |
| `strumenti/bot.js` | bot di prova per il bilanciamento |
| `strumenti/audio-prova.js` | misura e provino dell'audio |
| `strumenti/verifica.js` | 26 prove automatiche delle regole v1.1 |

## Checklist di prova v1.1
**Automatica.** Apri il gioco, incolla nella console del browser (F12) il contenuto di `strumenti/verifica.js`, poi scrivi `Verifica()`. Ogni riga deve iniziare con `OK`. Il profilo salvato non viene toccato.

**A mano, composizioni.** Ogni chiosa vale +1 per ciascuno dei suoi tag, mostrati in fondo alla scheda.
- [ ] La scheda che completa una composizione porta la striscia "Compone: ...". Sceglila: timbro COMPOSIZIONE e casella che lampeggia nella colonna.
- [ ] Sanguinamento d'Autore (2 Inchiostro, 1 Carta): i primi due colpi della stecca e gli aghi lasciano tracce, lo scatto sopra le fa esplodere.
- [ ] Impaginazione Pesante (2 Piombo, 1 Carta): chi viene stordito resta in una cornice che ferma i proiettili. Serve una fonte di stordimento, per esempio Interlinea.
- [ ] Bozza Corretta (2 Carta, 1 Inchiostro): la stanza si apre con una gru, che dopo un tuo critico fa critici anche lei.
- [ ] Stampa Errata (1, 1, 1): oltre la tacca rossa della Cadenza i nemici si sfasano in rosso e subiscono +35%.

**A mano, Bottega.**
- [ ] Sulla mappa in basso a sinistra c'è un ramo laterale con il banco. Dopo quella stanza compare una quarta porta, "Bottega".
- [ ] Senza grani il prezzo è grigio ed E non compra. Con i grani: timbro VENDUTO e icona nella colonna.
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
| Composizione, Bozza Riuscita | `sinergia` | `annuncia` |
| Cambio stanza | `stanza` | `voltaPagina` |
| Rilegatura | `rilegatura` | `muori` |
| Battito | `AudioEngine.cadenza(...)` | `passo`: 62 bpm a pressione zero, 98 al massimo, più atto e boss |
| Sblocco, muto, volumi | `avvia`, `imposta` | `interfaccia.js`: primo tasto o clic, `mutoSiNo`, `opzioni` |
