"use strict";
/* Cuaca: data nyata dari Open-Meteo (gratis, tanpa API key) + animasi hujan di atas peta */
const Cuaca = (() => {
  const NAMA = ["Tanpa hujan", "Hujan ringan", "Hujan sedang", "Hujan lebat"];
  const JUMLAH = [0, 180, 460, 900];
  const OPSI = [["auto", "Otomatis"], ["0", "Tanpa"], ["1", "Ringan"], ["2", "Sedang"], ["3", "Lebat"]];
  let mode = "auto", nyata = 0, level = 0, risiko = true, cv, ctx, W = 0, H = 0, drops = [], rip = [], kilat = 0, nextKilat = 0, ubah = () => {};
  const wrap = () => document.querySelector(".mapwrap");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const deskripsi = c => c === 0 ? "Cerah" : c <= 3 ? "Berawan" : c <= 48 ? "Berkabut" : c <= 57 ? "Gerimis" : c <= 65 ? "Hujan" : c <= 82 ? "Hujan deras sesaat" : "Badai petir";
  const dariKode = c => c >= 95 ? 3 : c === 65 || c === 82 ? 3 : c === 63 || c === 81 ? 2 : [51, 53, 55, 56, 57, 61, 66, 80].includes(c) ? 1 : 0;

  function baru(acak) {
    return {x: Math.random() * (W + 240) - 120, y: acak ? Math.random() * H : -30, l: 12 + Math.random() * 18, v: (11 + Math.random() * 10) * (.75 + level * .3), o: .25 + Math.random() * .4};
  }
  function ukuran() { if (!cv) return; W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; sinkron(); }
  function sinkron() { drops = Array.from({length: JUMLAH[level]}, () => baru(true)); rip = []; }

  function loop(t) {
    requestAnimationFrame(loop);
    ctx.clearRect(0, 0, W, H);
    if (!level) return;
    ctx.lineWidth = 1.3; ctx.lineCap = "round";
    const geser = reduce ? 0 : 1;
    drops.forEach(d => {
      ctx.strokeStyle = `rgba(205,225,245,${d.o})`;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * .28, d.y + d.l); ctx.stroke();
      d.y += d.v * geser; d.x -= d.v * .28 * geser;
      if (d.y > H) { if (Math.random() < .35 && rip.length < 70) rip.push({x: d.x, y: H * (.45 + Math.random() * .55), r: 1, a: .6}); Object.assign(d, baru(false)); }
    });
    ctx.lineWidth = 1;
    rip = rip.filter(p => p.a > .02);
    rip.forEach(p => { ctx.strokeStyle = `rgba(220,235,250,${p.a})`; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * .4, 0, 0, 6.3); ctx.stroke(); p.r += .7; p.a *= .93; });
    if (level === 3 && !reduce) {
      if (t > nextKilat) { kilat = 1; nextKilat = t + 3500 + Math.random() * 7000; if (typeof Suara !== "undefined") Suara.petir(); }
      if (kilat > .03) { ctx.fillStyle = `rgba(255,255,255,${kilat * .55})`; ctx.fillRect(0, 0, W, H); kilat *= (kilat > .5 ? .9 : .84); if (kilat < .3 && kilat > .26) kilat = .8; }
    }
  }

  function terapkan() {
    const baruLevel = mode === "auto" ? nyata : +mode;
    const berubah = baruLevel !== level;
    level = baruLevel;
    wrap().classList.toggle("mendung", level > 0);
    if (typeof Suara !== "undefined") Suara.hujan(level);
    if (berubah) { sinkron(); ubah(); }
  }
  function chips() {
    const el = document.getElementById("hujanChips");
    el.innerHTML = OPSI.map(o => `<button class="chip" data-m="${o[0]}" aria-pressed="${o[0] === mode}">${o[1]}</button>`).join("");
  }

  async function muat() {
    const el = document.getElementById("cuacaNow");
    try {
      const p = CFG.CUACA;
      const r = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lng}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&timezone=Asia%2FBangkok`)).json();
      const c = r.current, mm = c.precipitation;
      nyata = Math.max(dariKode(c.weather_code), mm > 7.5 ? 3 : mm > 2.5 ? 2 : mm > 0 ? 1 : 0);
      el.innerHTML = `<div class="suhu">${Math.round(c.temperature_2m)}°C</div><div><b>${deskripsi(c.weather_code)}</b><small>Hujan ${mm} mm/jam · Lembap ${c.relative_humidity_2m}% · Angin ${Math.round(c.wind_speed_10m)} km/jam</small></div>`;
    } catch (e) {
      nyata = 0; el.textContent = "Data cuaca nyata butuh internet. Gunakan mode simulasi.";
    }
    terapkan();
  }

  function init(onUbah) {
    ubah = onUbah;
    cv = document.createElement("canvas"); cv.className = "hujan"; wrap().appendChild(cv); ctx = cv.getContext("2d");
    ukuran(); addEventListener("resize", ukuran);
    chips();
    document.getElementById("hujanChips").onclick = e => { const b = e.target.closest(".chip"); if (b) { mode = b.dataset.m; chips(); terapkan(); } };
    document.getElementById("naikHujan").onchange = e => { risiko = e.target.checked; ubah(); };
    requestAnimationFrame(loop);
    muat(); setInterval(muat, 600000);
  }
  return {init, naik: () => level > 0 && risiko, level: () => level, nama: () => NAMA[level]};
})();
