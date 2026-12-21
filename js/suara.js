"use strict";
/* Suara: semua efek dibuat langsung di browser (Web Audio), tanpa file audio.
   Browser baru mengizinkan bunyi setelah ada klik atau ketukan pertama. */
const Suara = (() => {
  let ctx = null, master = null, nyala = true, level = 0, hujanNode = null, buf = null;

  function siap() {
    if (!nyala) return false;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = .5; master.connect(ctx.destination);
      atur_hujan();
    }
    if (ctx.state === "suspended") ctx.resume();
    return true;
  }
  function derau() {
    if (buf) return buf;
    buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }
  function nada(f, d, o = {}) {
    if (!siap()) return;
    const t = ctx.currentTime + (o.tunda || 0), osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.jenis || "sine"; osc.frequency.setValueAtTime(f, t);
    if (o.ke) osc.frequency.exponentialRampToValueAtTime(o.ke, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.vol || .15, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    osc.connect(g).connect(master); osc.start(t); osc.stop(t + d + .02);
  }

  /* Efek antarmuka */
  const klik = () => nada(1000, .05, {jenis: "triangle", ke: 700, vol: .07});
  const pilih = () => nada(520, .12, {ke: 780, vol: .1});
  const sukses = () => { nada(660, .14, {vol: .12}); nada(880, .2, {tunda: .1, vol: .12}); nada(1320, .3, {tunda: .2, vol: .09}); };
  const tolak = () => nada(300, .25, {jenis: "triangle", ke: 170, vol: .12});
  const masuk = () => { nada(880, .3, {vol: .14}); nada(1175, .5, {tunda: .16, vol: .14}); };
  function mulai() {
    if (!siap()) return;
    const t = ctx.currentTime, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = derau(); f.type = "bandpass"; f.Q.value = 1.2;
    f.frequency.setValueAtTime(250, t); f.frequency.exponentialRampToValueAtTime(3200, t + .9);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.3, t + .35); g.gain.exponentialRampToValueAtTime(.0001, t + 1);
    src.connect(f).connect(g).connect(master); src.start(t); src.stop(t + 1.05);
    nada(523, .5, {tunda: .5, vol: .09}); nada(784, .7, {tunda: .62, vol: .09});
  }

  /* Hujan: derau yang disaring, kerasnya mengikuti tingkat hujan (0 sampai 3) */
  function mulai_hujan() {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = derau(); src.loop = true; f.type = "bandpass"; f.Q.value = .5; f.frequency.value = 2400; g.gain.value = 0;
    src.connect(f).connect(g).connect(master); src.start(); hujanNode = {src, f, g};
  }
  function atur_hujan() {
    if (!ctx) return;
    const target = nyala ? [0, .1, .18, .28][level] : 0;
    if (target > 0 && !hujanNode) mulai_hujan();
    if (!hujanNode) return;
    hujanNode.g.gain.setTargetAtTime(target, ctx.currentTime, .6);
    hujanNode.f.frequency.setTargetAtTime(2200 + 500 * level, ctx.currentTime, .6);
    if (target === 0) { const n = hujanNode; hujanNode = null; setTimeout(() => { try { n.src.stop(); } catch (e) {} }, 2500); }
  }
  function hujan(l) { level = l; atur_hujan(); }
  function petir() {
    if (!siap()) return;
    const t = ctx.currentTime + .3 + Math.random() * .6, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = derau(); f.type = "lowpass";
    f.frequency.setValueAtTime(220, t); f.frequency.exponentialRampToValueAtTime(70, t + 2.4);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.7, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + 2.6);
    src.connect(f).connect(g).connect(master); src.start(t); src.stop(t + 2.7);
  }

  function atur(v) {
    nyala = v;
    if (v) siap();
    atur_hujan();
    return nyala;
  }
  document.addEventListener("visibilitychange", () => { if (ctx) document.hidden ? ctx.suspend() : (nyala && ctx.resume()); });
  return {klik, pilih, sukses, tolak, masuk, mulai, hujan, petir, atur, nyala: () => nyala};
})();
