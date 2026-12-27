/* Duello del bot contro il Torchio-Autore: DuelloTorchio(60). Restituisce vittorie, durata, danni subiti e tempo per fase. */
window.DuelloTorchio = (n = 60, o = {}) => {
  const p0 = JSON.stringify(profilo), s0 = window.salva, E = []; window.salva = () => { };
  if (!G.room) { nuovaRun(1); creaStanza(G.run.grafo.col[0][0]); }
  try {
    for (let i = 0; i < n; i++) {
      const r = makeRng(900 + i * 31), ch = o.chiose || Array.from({ length: 5 }, () => r.pick(o.asse ? CHIOSE.filter(c => c.a === o.asse) : CHIOSE).id);
      Bot.gioca(5000 + i, { chiose: ch, passo: PASSI, stanza: { premioDi: 'boss', bozza: 'pulita' }, max: 1, reaz: o.reaz || .3 }); CutscenePlayer.concludi(); const R = G.room; let k = 0, danno = 0; const fasi = {}, cause = {};
      while (R.boss && G.stato !== 'morte' && k++ < 60 * 240) { Bot.pensa({ reaz: o.reaz || .3, aghi: true, fermo: o.fermo }); if (o.fermo) { In.x = In.y = 0; In.scattoB = 0; } if (o.dio) G.p.hp = G.p.max; const h = G.p.hp; passo(1 / 60); if (CutscenePlayer.attivo) CutscenePlayer.concludi(); if (o.disegna && k % 15 === 0) disegna(); if (R.boss) fasi[R.boss.fase] = (fasi[R.boss.fase] || 0) + 1 / 60; if (G.p.hp < h) { danno += h - G.p.hp; cause[G.run.causa] = (cause[G.run.causa] || 0) + h - G.p.hp; } }
      E.push({ v: !R.boss, t: k / 60, danno, fasi, cause });
    }
  } finally { profilo = JSON.parse(p0); window.salva = s0; G.room = null; G.run = null; G.stato = 'menu'; UI.titolo(); }
  const m = f => +(E.reduce((s, e) => s + f(e), 0) / E.length).toFixed(1), cause = {}; E.forEach(e => { for (const c in e.cause) cause[c] = Math.round((cause[c] || 0) + e.cause[c]); });
  return { vinte: E.filter(e => e.v).length + '/' + n, durata: m(e => e.t), min: Math.min(...E.map(e => e.t | 0)), max: Math.max(...E.map(e => e.t | 0)), danno: m(e => e.danno), fasi: [0, 1, 2].map(f => m(e => e.fasi[f] || 0)), cause };
};
