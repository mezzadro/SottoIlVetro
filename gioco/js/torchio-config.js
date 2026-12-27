'use strict';
/* Il Torchio-Autore: tutti i numeri del duello. Il contenuto è JSON puro: si copia, si modifica e si rimette con
   Torchio.configura(testo). Torchio.esporta() lo restituisce, Torchio.valida(c) ne elenca gli errori.
   Tempi in secondi, distanze in unità logiche (arena 1040 x 520), danni prima del moltiplicatore d'atto. */
const TORCHIO_CFG = {
  "vita": 560,
  "corpo": { "w": 200, "h": 120 },
  "scudo": { "max": 60, "attesa": 3, "ricarica": 9 },
  "arena": { "margine": 30, "coperture": [[290, 170], [750, 170], [290, 370], [750, 370]], "vitaCopertura": 2 },
  "fasi": [
    { "id": "impaginazione", "da": 1, "a": 0.65, "giro": ["colonna", "rullo", "colonna", "raffredda"], "corsie": [1, 2], "raffredda": 3 },
    { "id": "correzione", "da": 0.64, "a": 0.3, "giro": ["croce", "pesante", "colonna", "raffredda"], "corsie": [1, 2], "raffredda": 3, "correttori": { "perGiro": 1, "max": 2 } },
    { "id": "tiratura", "da": 0.29, "a": 0, "giro": ["rapida", "vapore"], "corsie": [1], "raffredda": 0, "aperta": { "cicli": 3, "durata": 5, "vulnerabile": 1.5 }, "perimetro": { "passi": 3, "x": 40, "y": 16, "refusi": 8 } }
  ],
  "telegrafo": { "colonna": 1.15, "rullo": 1.1, "croce": 1.3, "pesante": 1, "rapida": 1, "vapore": 1.15, "atterra": 1 },
  "danno": { "colonna": 22, "rullo": 16, "croce": 20, "pesante": 16, "vapore": 12, "refuso": 7, "scarto": 7 },
  "colonna": { "posa": 1, "scarti": 6, "velScarti": 170 },
  "rullo": { "vel": 400, "spessore": 18, "riparo": 130, "cadenza": 0.35 },
  "croce": { "braccio": 220, "lettera": 40, "ritardo": 0.65, "lettere": 3, "lontana": 260 },
  "pesante": { "colpi": 2, "intervallo": 0.55, "vel": 300, "r": 20 },
  "rapida": { "colpi": 3, "intervallo": 0.6 },
  "vapore": { "fasce": 2, "alta": 84, "dura": 0.7, "cadenza": 0.3 },
  "correttore": { "cancella": 0.6 },
  "cambio": 1.7,
  "colpo": { "arresto": 0.06, "arrestoLastra": 0.07, "scossa": 14 },
  "assi": {
    "ink": { "dura": 9, "rallenta": 0.25, "rallentaRiuscita": 0.33, "minimo": 0.1 },
    "carta": { "gru": 1, "gruRiuscita": 2, "blocca": 1.2 },
    "piombo": { "stordisce": 1.2, "stordisceRiuscita": 1.8, "lancio": 900, "danno": 40 }
  },
  "spinta": 520
};
