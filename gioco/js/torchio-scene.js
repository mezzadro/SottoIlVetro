'use strict';
/* Le due scene del Torchio-Autore, in secondi. INTRO porta alla fase 1, SCONFITTA al bottino.
   Contesto c: { R: stanza, b: boss, p: Legatore, ... } */
const SCENE_TORCHIO = (() => {
  const CX = (AX0 + AX1) / 2, CY = AY0 + 250, V = n => CutscenePlayer.valore(n, CutscenePlayer.t), caso = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const sbuffo = (x, y, n = 5) => { for (let i = 0; i < n; i++) FX({ k: 'sbuffo', x: x + (i - (n - 1) / 2) * 16, y, vx: (i - (n - 1) / 2) * 34, vy: -14 - i % 3 * 16, r: 9 + i % 3 * 5, t: .55 + i % 3 * .16 }); };

  /* ==================== INTRO: "Impaginazione in Corso" ==================== */
  const accendi = i => ({ t: [.5, .7, .9][i], effetto: () => AudioEngine.fx('rele', 1, AX0 + 200 + i * 320) });
  const intro = {
    id: 'intro', durata: 4.5,
    tracce: {
      camX: [[0, -36], [3.6, -36], [4, 0, 'io']], camY: [[0, -18], [1, -18], [1.55, 11, 'io'], [2.35, 11], [2.85, 0, 'io']], bande: [[0, 1], [3.9, 1], [4.5, 0, 'io']], hud: [[0, 0], [3.95, 0], [4.35, 1]], barra: [[0, 0], [4, 0], [4.45, 1, 'su']],
      passi: [[0, AY1 + 8], [.4, AY1 - 34]], porta: [[0, 0], [.22, 0], [.33, 1, 'giu']],
      luce0: [[.5, 0], [.54, 1]], luce1: [[.7, 0], [.74, 1]], luce2: [[.9, 0], [.94, 1]],
      z: [[1, 480], [1.3, 330, 'su'], [1.42, 330], [1.65, 215, 'su'], [2, 205], [2.1, 0, 'giu'], [2.38, 0], [2.85, 150, 'io']],
      guida0: [[2.6, 0], [2.9, 1, 'io']], guida1: [[2.72, 0], [3.02, 1, 'io']], guida2: [[2.84, 0], [3.14, 1, 'io']]
    },
    eventi: [
      { t: .22, effetto: () => AudioEngine.fx('portone', 1, CX) },
      { t: .33, effetto: () => { scuoti(3); sbuffo(CX - 60, AY1 - 4); sbuffo(CX + 60, AY1 - 4); } },
      accendi(0), accendi(1), accendi(2),
      { t: 1.05, effetto: () => AudioEngine.fx('carrello', 1, CX) },
      { t: 1.3, effetto: () => { AudioEngine.fx('vapore', .5, CX); sbuffo(CX - 110, AY0 + 20); sbuffo(CX + 110, AY0 + 20); } },
      { t: 1.65, effetto: () => { AudioEngine.fx('vapore', .6, CX); sbuffo(CX - 110, AY0 + 70); sbuffo(CX + 110, AY0 + 70); } },
      { t: 2.1, stato: c => { c.b.pieno = false; }, effetto: c => { CutscenePlayer.arresta(TORCHIO_CFG.colpo.arresto); scuoti(8); AudioEngine.fx('battuta', 1, CX); InputManager.vibra('piombo'); FX({ k: 'blocchi', x: CX, y: CY, r: 150, t: .4 }); cenere(CX - 80, CY + 60, 10); cenere(CX + 80, CY + 60, 10); sbuffo(CX - 90, CY + 60); sbuffo(CX + 90, CY + 60); } },
      { t: 2.6, stato: c => { c.b.luce = true; }, effetto: () => AudioEngine.fx('rele', .8, AX0 + 200) }, { t: 2.72, effetto: () => AudioEngine.fx('rele', .8, CX) }, { t: 2.84, effetto: () => AudioEngine.fx('rele', .8, AX1 - 200) },
      { t: 3, effetto: () => { AudioEngine.fx('timbro', 1.4); scuoti(3); } },
      { t: 3.9, effetto: () => AudioEngine.fx('vapore', .35, CX) }
    ],
    prepara(c) { Object.assign(c.b, { x: CX, y: CY, z: 480, pieno: true, luce: false }); c.R.guide = { p: [0, 0, 0], rosso: true }; Object.assign(c.p, { x: CX, y: AY1 + 8, ang: -Math.PI / 2, inv: 0 }); },
    passo(c, t, dt) { const y = V('passi'); c.p.vy = (y - c.p.y) / dt; c.p.vx = 0; c.p.passo += Math.abs(y - c.p.y) * .07; c.p.y = y; c.b.z = V('z'); c.R.guide.p = [V('guida0'), V('guida1'), V('guida2')]; c.R.guide.rosso = t < 3.75; },
    fine(c, saltata) { Object.assign(c.b, { x: CX, y: CY, z: 150, pieno: false, luce: undefined, inv: true, t: saltata ? .5 : .3 }); c.R.guide = null; Object.assign(c.p, { x: CX, y: AY1 - 34, vx: 0, vy: 0, inv: .5 }); },
    sotto() { binari(CX); for (let i = 0; i < 3; i++) { const q = tr([AX0 + 183 + i * 337, AY0]); box(Math.round(q[0]) - 13, Math.round(q[1]) - 5, 26, 5, V('luce' + i) > 0 ? C.w : C.g, C.k); } },
    /* buio per colonne, luce del corridoio che si chiude alle spalle, lampade */
    sopra(c, t) {
      const L = [V('luce0'), V('luce1'), V('luce2')], a = tr([CX, AY1]), px = a[0], py = a[1], largo1 = 22 * (1 - V('porta')), m1 = tr([AX0 + 353, 0])[0], m2 = tr([AX1 - 353, 0])[0], x0 = AR[0] - 6, y0 = AR[1] - 25;
      if (L.some(l => l < 1)) box(x0, y0, 402, 225, (x, y) => { const l = L[x < m1 ? 0 : x < m2 ? 1 : 2], d = py - y; if (l >= 1) return 0; if (largo1 > 1 && d < 74 && Math.abs(x - px) < largo1 + d * .3) return soglia(x, y) < d / 120 ? C.k : 0; return soglia(x, y) < (1 - l) * .9 ? C.k : 0; });
      if (!ridotto()) L.forEach((l, i) => { const u = t - [.5, .7, .9][i]; if (u > 0 && u < .1) box(i === 0 ? x0 : Math.round(i === 1 ? m1 : m2), y0 + 24, 134, 197, retino(C.w, .7 * (1 - u / .1))); });
    },
    fuori(c, t, x, y) {
      if (y > 0) soffitto(CX, y, x);
      if (y < 0) { const X = Math.round(CX * ZOOM) + x, Y = 245 + y, g = Math.round(22 * (1 - V('porta'))); box(X - 30, Y - 1, 60, 30, C.g, C.k); box(X - 24, Y + 1, 48, 28, C.w); for (const s of [-1, 1]) { const w = 24 - g, u = s < 0 ? X - 24 : X + 24 - w; if (w > 0) { box(u, Y + 1, w, 28, C.k); for (let i = u + 2; i < u + w - 1; i += 4) box(i, Y + 3, 1, 24, C.g); } } if (g < 1) box(X - 24, Y + 6, 48, 3, C.i, C.k); }
    },
    quadro(c, t) { CutscenePlayer.timbro(LOC.t('torchio.scena.intro'), t - 3, .95, 178); }
  };
  /* rotaie verticali del carrello, dal soffitto alla parete */
  function binari(x) { ritaglia(AR[0], 0, AR[2], AR[1]); for (const s of [-78, 78]) { R4(x + s - 7, 0, 14, 132, C.k); R4(x + s - 1, 0, 3, 132, C.g); } tutto(); }
  function soffitto(cx, y, x) { const X = Math.round(cx * ZOOM) + x, h = 23 + y; box(76 + x, 0, 400, h, C.g); box(76 + x, 0, 400, h, tratto(C.k, 4, 2)); box(76 + x, h - 7, 400, 5, C.k); for (let i = 80; i < 476; i += 12) box(i + x, h - 5, 2, 1, C.i); for (const s of [-29, 29]) { box(X + s - 3, 0, 6, h, C.k); box(X + s, 0, 1, h, C.g); } }

  /* ==================== SCONFITTA: "Ultima Bozza" ==================== */
  const T0 = 1.62, YR = AY0 + 170, YP = (AY0 + AY1) / 2 + 20;      // schianto; dove resta il relitto; dove si posa il Colophon
  /* scaglie e cenere: posizione in funzione del tempo, così a scena finita restano sul pavimento dove sono cadute */
  const SCAGLIE = Array.from({ length: 84 }, (_, i) => { const a = caso(i) * TAU, r = 60 + caso(i + 200) * 250, lento = i % 3 > 0; return { x: Math.cos(a) * r * 1.35, y: 40 + Math.sin(a) * r * .62, h: 60 + caso(i + 400) * 150, d: lento ? 1.5 + caso(i + 600) * 1.5 : .5 + caso(i + 600) * .4, s: lento ? 1 + i % 2 : 2 + i % 3, col: i % 5 < 3 ? C.k : C.g, f: caso(i + 800) * 6 }; });
  function detriti(t, volo) { for (const q of SCAGLIE) { const u = clamp((t - T0) / q.d, 0, 1); if (t < T0 || u < 1 !== volo) continue; const e = 1 - (1 - u) ** 2, x = CX + q.x * e + Math.sin(t * 4 + q.f) * 9 * (1 - u) * Math.min(1, u * 4), y = YR + q.y * e; if (x < B.x0 + 4 || x > B.x1 - 8 || y < B.y0 + 6 || y > B.y1 - 6) continue; const p = tr([x, y - q.h * 4 * u * (1 - u)]); box(Math.round(p[0]), Math.round(p[1]), q.s, q.s > 2 ? q.s - 1 : q.s, q.col); } }
  const scoppia1 = (t, dx, dy) => ({ t, effetto: c => { const b = c.b, x = b.x + dx, y = b.y - b.z + dy; FX({ k: 'scoppio', x, y, t: .3, r: 46 }); FX({ k: 'blocchi', x, y, r: 60, t: .32 }); cenere(x, y, 9); scuoti(4); if (!ridotto()) b.flash = .06; AudioEngine.fx('scoppio', .9, x); } });
  const sconfitta = {
    id: 'sconfitta', durata: 5,
    tracce: {
      camX: [[.42, 0], [.8, -36, 'io'], [4.15, -36], [4.45, 0, 'io']], camY: [[.42, 0], [.9, 14, 'io'], [1.4, 14], [1.6, 0, 'giu']], bande: [[.18, 0], [.55, 1, 'su'], [4.2, 1], [4.8, 0, 'io']], hud: [[.18, 1], [.42, 0], [4.45, 0], [4.8, 1]], barra: [[0, 1], [.42, 1], [.43, 0]],
      flash: [[0, 1], [.07, 1], [.2, 0]],
      sale: [[.2, 0], [.5, .24, 'su'], [.58, .18], [.84, .56, 'su'], [.93, .5], [1.28, 1, 'io']], cade: [[1.4, 0], [T0, 1, 'giu']], arretra: [[.35, 0], [1.1, 1, 'io']],
      registro: [[3, 1], [3.9, 0]], esce: [[3.05, 0], [3.65, 1, 'su']], scende: [[3.75, 0], [4.2, 1, 'io']]
    },
    eventi: [
      { t: 0, effetto: () => { CutscenePlayer.arresta(.18); scuoti(12); AudioEngine.fx('stallo', 1, CX); InputManager.vibra('rilegatura'); } },
      { t: .18, stato: c => { c.p.sw = null; } },
      scoppia1(.45, -62, 20), scoppia1(.8, 70, -14), scoppia1(1.12, 8, 34),
      { t: 1.4, stato: c => { c.b.sgancio = true; }, effetto: () => { AudioEngine.fx('lastra', .8, CX); FX({ k: 'blocchi', x: CX, y: AY0 - 20, r: 60, t: .3 }); cenere(CX, AY0, 12, 'k'); } },
      { t: T0, stato: c => { const R = c.R; Object.assign(c.b, { x: CX, y: YR, z: 0, inclina: -.07, sgancio: true, rotto: true, luce: false }); R.guide = { p: [1, 1, 1], rotte: true }; for (const o of R.ost.slice()) if (o.cop && Math.abs(o.x + o.w / 2 - CX) < 160 && o.y < YP + 50 && o.y + o.h > YR - 90) Torchio.urta(R, o, 9); },
        effetto: () => { CutscenePlayer.arresta(.07); scuoti(18); AudioEngine.fx('lamiera', 1, CX); InputManager.vibra('rilegatura'); FX({ k: 'onda', x: CX, y: YR + 40, t: .7, r: 620 }); FX({ k: 'blocchi', x: CX, y: YR + 20, r: 190, t: .45 }); for (let i = 0; i < 5; i++) cenere(CX + (i - 2) * 50, YR + 60, 9); } },
      { t: 3, stato: c => { c.R.mB = { x0: AX0, x1: AX1, y0: AY0, y1: AY1, v: 135 }; }, effetto: () => AudioEngine.fx('colophon', 1, CX) },
      { t: 3.25, effetto: () => { AudioEngine.fx('timbro', 1.4); scuoti(3); } },
      { t: 4.2, effetto: () => { AudioEngine.fx('sfiato', 1, CX); sbuffo(CX - 80, YR + 20); sbuffo(CX + 80, YR + 20); } }
    ],
    prepara(c) {
      const { b, p } = c; c.da = { x: b.x, y: b.y, z: b.z }; c.p0 = { x: p.x, y: p.y }; Object.assign(b, { pieno: true, luce: true, spento: true, scudo: 0, inv: true, vuln: 1, stordito: false });
      // il Legatore arretra se sta dove cadrà la macchina, o dove si poserà il Colophon
      let x = p.x, y = p.y; if (Math.abs(x - CX) < 150 && y > YR - 105 && y < YP + 30) { const s = x < CX ? -1 : 1; x = CX + s * 165; } c.p1 = { x: clamp(x, B.x0 + p.r, B.x1 - p.r), y: clamp(y, B.y0 + p.r, B.y1 - p.r) };
      Object.assign(p, { vx: 0, vy: 0, dash: 0, inv: 0, flash: 0, punti: [] });
    },
    passo(c, t, dt) {
      const { b, p, R, da } = c, s = V('sale'), f = V('cade'), e = V('arretra'); muoviMargini(R, dt); if (CutscenePlayer.fermo <= 0) b.flash -= dt;
      if (t < T0) { b.x = lerp(da.x, CX, s); b.y = lerp(da.y, YR, s); b.z = lerp(lerp(da.z, 128, s), 0, f); b.inclina = -.07 * f; b.luce = ridotto() || t < .34 || t > .5 && t < .82 || t > .95 && t < 1.12; }
      const x = lerp(c.p0.x, c.p1.x, e), y = lerp(c.p0.y, c.p1.y, e); p.vx = (x - p.x) / dt; p.vy = (y - p.y) / dt; p.passo += Math.hypot(x - p.x, y - p.y) * .07; p.x = x; p.y = y; if (!p.sw) p.ang = angTo(p, { x: b.x, y: b.y - b.z }); R.guideT = t;
    },
    fine(c) { const { b, p, R } = c; Object.assign(p, { x: c.p1.x, y: c.p1.y, vx: 0, vy: 0, inv: .5 }); b.flash = 0; R.relitto = b; vintoBoss(b); risolvi(p, R); },
    /* il lampo sta sotto gli attori: sul bianco restano le sagome */
    sotto(c, t) { const f = V('flash'); if (f > 0 && !ridotto()) { ritaglia(AR[0] - 4, AR[1] - 25, 398, 225); box(0, 0, PW, PH, f >= 1 ? C.w : retino(C.w, f)); } ritaglia(...AR); detriti(t, false); tutto(); },
    sopra(c, t) {
      ritaglia(...AR); if (t > T0 && t < 3.1) for (let i = 0; i < 34; i++) { const u = clamp((t - T0) / (.7 + caso(i + 50) * .8), 0, 1), a = i / 34 * TAU + caso(i), q = 1 - (1 - u) ** 3; if (u < 1) cerchio(CX + Math.cos(a) * (60 + (120 + caso(i + 90) * 150) * q), YR + 46 + Math.sin(a) * (24 + 80 * q) - u * 40, 9 + (10 + i % 4 * 6) * q, retino(i % 3 ? C.g : C.k, (1 - u) * .85)); } detriti(t, true); tutto();
      const e = V('esce'), s = V('scende'); if (e > 0 && t < 5) { const bocca = YR - 82, y = s > 0 ? lerp(bocca - 38, YP - 34, s) - Math.sin(s * Math.PI) * 26 : bocca + 34 - 72 * e, q = tr([CX, bocca]); if (s <= 0) ritaglia(0, 0, PW, Math.round(q[1])); if (e < 1 || s < 1) for (const k of [-1, 1]) linea([[CX + k * 30, bocca], [CX + k * (46 + 20 * e), bocca - 90 * e]], scacchi(C.w)); Torchio.colophon(CX, y); tutto(); }
    },
    fuori(c, t, x, y) { if (y > 0) soffitto(CX, y, x); },
    quadro(c, t) { CutscenePlayer.timbro(LOC.t('torchio.scena.sconfitta'), t - 3.25, .95, 196); }
  };
  return { intro, sconfitta, detriti };
})();
