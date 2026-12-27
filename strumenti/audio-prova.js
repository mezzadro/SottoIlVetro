/* Prove dell'audio, da incollare in console.
   await MisuraAudio()  rende ogni suono fuori linea, attraverso la catena vera, e controlla livelli e timbro
   Provino()            suona in fila tutta la libreria, con il nome in console */
{
  const SR = 44100;
  const rendi = async (dur, fn, liv = {}) => {
    const c = new OfflineAudioContext(2, SR * dur, SR), E = Object.create(AudioEngine); Object.assign(E, { ctx: null, voci: [], ultimi: {}, scarto: 0, prova: true, serieGrani: 0, tGrano: -9, liv: { generale: 0.8, musica: 0.6, effetti: 0.8, muto: false, ...liv } });
    E.costruisci(c); E.drG.gain.value = liv.bordone ? 0.05 : 0; fn(E); const b = await c.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1), m = new Float32Array(L.length); let pk = 0; for (let i = 0; i < m.length; i++) { m[i] = (L[i] + R[i]) / 2; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); } return { m, pk, E };
  };
  const fft = (x, a, n = 4096) => { const re = new Float64Array(n), im = new Float64Array(n); for (let i = 0; i < n; i++) re[i] = (x[a + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n)); for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) [re[i], re[j]] = [re[j], re[i]]; } for (let l = 2; l <= n; l <<= 1) for (let i = 0; i < n; i += l) for (let k = 0; k < l / 2; k++) { const w = -2 * Math.PI * k / l, c = Math.cos(w), s = Math.sin(w), p = i + k, q = p + l / 2, u = re[q] * c - im[q] * s, v = re[q] * s + im[q] * c; re[q] = re[p] - u; im[q] = im[p] - v; re[p] += u; im[p] += v; } let e = 0, t = 0; for (let i = 1; i < n / 2; i++) { const w = re[i] ** 2 + im[i] ** 2; e += w; t += w * i * SR / n; } return e ? t / e : 0; };
  const db = v => 20 * Math.log10(v + 1e-9), rms = (m, a, b) => { let s = 0; for (let i = a; i < b; i++) s += m[i] ** 2; return Math.sqrt(s / (b - a)); }, media = a => a.reduce((x, y) => x + y, 0) / a.length;
  /* forza percepita approssimata: RMS massimo su 50 ms */
  const forte = m => { let k = 0; for (let i = 0; i + 2205 < m.length; i += 551) k = Math.max(k, rms(m, i, i + 2205)); return db(k); };
  const suono = async (n, f = 1) => { const { m, pk } = await rendi(3.1, E => { E.scarto = 0.5; E.fx(n, f); }).then(r => ({ m: r.m.subarray(SR / 2), pk: r.pk })); let fine = 0; const s = pk * 0.03; for (let i = 0; i < m.length; i++) if (Math.abs(m[i]) > s) fine = i; return { m, pk, dur: fine / SR * 1000, forte: forte(m), hz: fft(m, 0) }; };
  window.MisuraAudio = async () => {
    const esiti = [], tab = {}, ok = (n, v, x = '') => esiti.push((v ? 'OK  ' : 'NO  ') + n + '  [' + x + ']');
    for (const n in AudioEngine.SFX) { const r = await suono(n, n === 'schianto' ? 3 : 1); tab[n] = r; }
    const elenco = Object.entries(tab).map(([n, r]) => `${n.padEnd(12)} picco ${db(r.pk).toFixed(1).padStart(6)} dB  forza ${r.forte.toFixed(1).padStart(6)}  ${r.dur.toFixed(0).padStart(5)} ms  ${r.hz.toFixed(0).padStart(5)} Hz`);
    ok('Tutti i suoni si sentono e nessuno satura', Object.values(tab).every(r => r.pk > 0.01 && r.pk < 0.9), Object.keys(tab).length + ' suoni');
    const I = [], K = [], P = []; for (let i = 0; i < 8; i++) { I.push((await suono('inchiostro')).hz); K.push((await suono('carta')).hz); P.push((await suono('piombo')).hz); }
    ok('Assi distinti: piombo < inchiostro < carta, senza sovrapporsi', Math.max(...P) * 2 < Math.min(...I) && Math.max(...I) * 1.7 < Math.min(...K), [P, I, K].map(a => media(a).toFixed(0)).join(' / ') + ' Hz');
    const ink = tab.inchiostro.m; ok('Inchiostro: lo sweep sale', fft(ink, 2600, 1024) > fft(ink, 200, 1024) * 1.2, fft(ink, 200, 1024).toFixed(0) + ' -> ' + fft(ink, 2600, 1024).toFixed(0) + ' Hz');
    /* misura non pesata: a 100 Hz l'orecchio sente molto meno che a 1 kHz, quindi il piombo deve misurare più forte */
    ok('Assi: livelli vicini (10 dB non pesati)', Math.abs(tab.inchiostro.forte - tab.piombo.forte) < 10 && Math.abs(tab.carta.forte - tab.piombo.forte) < 10, [tab.inchiostro, tab.carta, tab.piombo].map(r => r.forte.toFixed(1)).join(' / '));
    ok('Avviso e serrata non restano sepolti (entro 12 dB dal piombo)', [tab.telegrafo, tab.serra].every(r => tab.piombo.forte - r.forte < 12), [tab.telegrafo, tab.serra, tab.piombo].map(r => r.forte.toFixed(1)).join(' / '));
    // grani ravvicinati: il tono sale, dopo una pausa riparte
    let serie; await rendi(3, E => { serie = [0, 0.1, 0.2, 0.3, 1.4].map(t => { E.scarto = t; E.fx('grano'); return E.serieGrani; }); }); ok('Grani: tono crescente se ravvicinati, poi riparte', serie.join() === '0,1,2,3,0', serie.join());
    // battito
    const batte = async sat => { const bpm = 62 + 36 * Math.min(1.2, sat), r = await rendi(4, E => { for (let n = 0; n * 15 / bpm < 3.9; n++) { E.scarto = n * 15 / bpm; E.cadenza(n, sat, true); } }); return db(rms(r.m, 0, r.m.length)); }, b = [await batte(0), await batte(0.5), await batte(1)]; ok('Cadenza: il battito cresce con la pressione', b[1] > b[0] + 1 && b[2] > b[1] + 1, b.map(x => x.toFixed(1)).join(' -> ') + ' dB');
    // tempesta: 6 s di eventi a caso, cursori al massimo
    let max = 0, chiesti = 0, fatti = 0; const nomi = Object.keys(AudioEngine.SFX).filter(n => !['rilegatura', 'crollo', 'stanza'].includes(n)), T = await rendi(6, E => { for (let t = 0; t < 5.8; t += 0.012) { E.scarto = t; chiesti++; if (E.fx(nomi[Math.random() * nomi.length | 0], 1 + Math.random() * 3, Math.random() * 1280)) fatti++; max = Math.max(max, E.voci.length); if (Math.round(t / 0.012) % 11 === 0) E.cadenza(Math.round(t / 0.132), 1, true); } }, { generale: 0.8, musica: 1, effetti: 1, bordone: 1 });
    ok('Tempesta: picco sotto -1 dBFS e voci entro il limite', T.pk < 0.892 && max <= MAX_VOCI, `picco ${db(T.pk).toFixed(1)} dB, ${max} voci, ${fatti} di ${chiesti} suonati`);
    const piatti = T.m.reduce((n, v, i, a) => n + (Math.abs(v) > 0.7 && v === a[i - 1] ? 1 : 0), 0); ok('Tempesta: nessun tratto appiattito', piatti < 5, piatti + ' campioni');
    // l'avviso buca la mischia
    const mischia = async t => (await rendi(1.2, E => { for (let i = 0; i < 12; i++) { E.scarto = i * 0.05; E.fx(['colpo', 'morte', 'inchiostro', 'piombo', 'sparo'][i % 5]); } if (t) { E.scarto = 0.5; ok('Avviso: suona anche a voci piene', (() => { while (E.voci.length < MAX_VOCI) E.voci.push({ g: E.ctx.createGain(), t: 0, fine: 9, pri: 3 }); return E.fx('telegrafo'); })(), 'priorità 6'); } })); await mischia(true);
    const A = Object.values(tab), M2 = await rendi(1, E => E.fx('piombo'), { muto: true }); ok('Muto: silenzio assoluto', M2.pk === 0, 'picco ' + M2.pk); const D = await rendi(1, E => { E.fx('piombo'); }, { generale: 0 }); ok('Volume a zero: silenzio', D.pk < 1e-4, D.pk.toFixed(5));
    return [...esiti, '', ...elenco].join('\n');
  };
  window.Provino = async () => { AudioEngine.avvia(); for (const n in AudioEngine.SFX) { console.log(n); AudioEngine.fx(n, n === 'schianto' ? 3 : 1); await new Promise(r => setTimeout(r, ['rilegatura', 'crollo'].includes(n) ? 2400 : 800)); } };
}
