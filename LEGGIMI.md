# Sotto il Vetro

Apri `gioco/index.html` con un doppio clic. Nessuna installazione, nessuna connessione, nessuna libreria esterna.

## Comandi
| Azione | Mouse e tastiera | Solo tastiera | Gamepad |
|---|---|---|---|
| Muovi | WASD | frecce | levetta sinistra |
| Stecca | tasto sinistro | J | RT o X |
| Ago | tasto destro | K | RB o B |
| Scatto, serra il filo | Spazio o Maiusc | L | A |
| Pausa | P o Esc | P o Esc | Start |

F schermo intero, M muto.

## Mettere il gioco su itch.io
1. `python strumenti/pacchetto.py` rigenera `sotto-il-vetro-itch.zip`.
2. Su itch.io: *Create new project*, **Kind of project: HTML**.
3. Carica lo zip e spunta **This file will be played in the browser**.
4. *Embed options*: **1280 × 720**, con **Fullscreen button** attivo.
5. Compila la sezione **AI disclosure**: codice, grafica, suoni e testi aggiunti al GDD sono generati con IA.

## Versione per PC, più avanti
Il gioco è una cartella statica: si può incorporare così com'è in Electron o Tauri. Il salvataggio sta nel `localStorage`, quindi la versione PC parte da un profilo nuovo.

## Dove mettere le mani
| File | Contenuto |
|---|---|
| `gioco/js/dati.js` | chiose, bozze, reliquie, Righe incise, testi, vita dei boss, piante delle stanze |
| `gioco/js/gioco.js` | regole: giocatore, filo, nemici, boss, Cadenza |
| `gioco/js/disegno.js` | grafica della partita |
| `gioco/js/interfaccia.js` | menu, comandi, ciclo principale |
| `gioco/js/suono.js` | musica ed effetti sintetizzati |
| `strumenti/bot.js` | bot di prova per il bilanciamento |
