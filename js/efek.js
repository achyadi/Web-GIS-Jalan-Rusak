"use strict";
/* Efek visual: intro 3D (Three.js), angka berjalan, grafik donat (Chart.js), peta panas (leaflet.heat), kode QR */
const Efek = (() => {
  let donat = null, panasLayer = null, panasOn = false, terakhir = [];
  const BOBOT = {merah: 1, kuning: .6, hijau: .3, menunggu: .3};

  function intro() {
    const el = document.getElementById("intro");
    if (!el) return;
    if (!window.THREE || location.search.includes("langsung")) { el.remove(); return; }
    const cv = document.getElementById("introCanvas");
    const r = new THREE.WebGLRenderer({canvas: cv, antialias: true});
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.setClearColor(0x0F3D2E, 1);
    const s = new THREE.Scene(); s.fog = new THREE.Fog(0x0F3D2E, 10, 70);
    const cam = new THREE.PerspectiveCamera(60, 1, .1, 120); cam.position.set(0, 3.2, 7);
    const jalan = new THREE.Mesh(new THREE.PlaneGeometry(9, 140), new THREE.MeshBasicMaterial({color: 0x15241E}));
    jalan.rotation.x = -Math.PI / 2; jalan.position.z = -50; s.add(jalan);
    const bergerak = [], mat = new THREE.MeshBasicMaterial({color: 0xF2B705});
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(.22, 2), mat);
      m.rotation.x = -Math.PI / 2; m.position.set(0, .02, 8 - i * 6); s.add(m); bergerak.push(m);
    }
    [-4.5, 4.5].forEach(x => { const t = new THREE.Mesh(new THREE.PlaneGeometry(.12, 140), new THREE.MeshBasicMaterial({color: 0xBFD6CB}));
      t.rotation.x = -Math.PI / 2; t.position.set(x, .02, -50); s.add(t); });
    const lubang = [];
    for (let i = 0; i < 14; i++) {
      const g = new THREE.Group();
      const warna = i % 3 === 0 ? 0xD64545 : i % 3 === 1 ? 0xF2B705 : 0x2E8B57;
      const inti = new THREE.Mesh(new THREE.CircleGeometry(.45, 32), new THREE.MeshBasicMaterial({color: warna}));
      const cincin = new THREE.Mesh(new THREE.RingGeometry(.55, .65, 40), new THREE.MeshBasicMaterial({color: warna, transparent: true}));
      inti.rotation.x = cincin.rotation.x = -Math.PI / 2; g.add(inti, cincin);
      g.position.set((Math.random() - .5) * 7.5, .04, -Math.random() * 90 + 6); g.userData = {cincin, fase: Math.random() * 6};
      s.add(g); lubang.push(g);
    }
    const n = 500, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 60; p[i * 3 + 1] = Math.random() * 18 + 2; p[i * 3 + 2] = -Math.random() * 90; }
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(p, 3));
    s.add(new THREE.Points(pg, new THREE.PointsMaterial({color: 0xBFD6CB, size: .08, transparent: true, opacity: .7})));
    let mx = 0, hidup = true, t0 = performance.now();
    const ukuran = () => { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
    ukuran(); addEventListener("resize", ukuran);
    addEventListener("mousemove", e => mx = e.clientX / innerWidth - .5);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (function loop() {
      if (!hidup) return; requestAnimationFrame(loop);
      const t = (performance.now() - t0) / 1000, v = reduce ? 0 : .22;
      bergerak.forEach(m => { m.position.z += v; if (m.position.z > 9) m.position.z -= 144; });
      lubang.forEach(g => { g.position.z += v; if (g.position.z > 8) g.position.z -= 96;
        const k = 1 + .35 * Math.sin(t * 2.4 + g.userData.fase); g.userData.cincin.scale.set(k, k, k); g.userData.cincin.material.opacity = 1.2 - k * .6; });
      cam.position.x += (mx * 3 - cam.position.x) * .04; cam.position.y = 3.2 + Math.sin(t * .6) * .15; cam.lookAt(0, 0, -25);
      r.render(s, cam);
    })();
    const tutup = () => {
      el.classList.add("keluar");
      if (window.Anim) setTimeout(Anim.masuk, 250);
      setTimeout(() => { hidup = false; r.dispose(); el.remove(); removeEventListener("resize", ukuran); if (typeof map !== "undefined") map.invalidateSize(); }, 800);
      removeEventListener("keydown", tombol);
    };
    const tombol = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tutup(); } };
    addEventListener("keydown", tombol);
    document.getElementById("btnMulai").onclick = tutup;
  }

  function angka() {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelectorAll(".stat b").forEach(el => {
      const target = +el.textContent; if (reduce || !target) return;
      const mulai = performance.now();
      (function f(now) { const k = Math.min((now - mulai) / 900, 1); el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(mulai);
    });
  }

  function grafik(n) {
    const cv = document.getElementById("donat"); if (!cv || !window.Chart) return;
    const d = [n.merah, n.kuning, n.hijau, n.menunggu];
    if (donat) { donat.data.datasets[0].data = d; donat.update(); return; }
    donat = new Chart(cv, {type: "doughnut",
      data: {labels: ["Merah", "Kuning", "Hijau", "Menunggu"], datasets: [{data: d, backgroundColor: ["#D64545", "#F2B705", "#2E8B57", "#7C8790"], borderColor: "#fff", borderWidth: 2}]},
      options: {cutout: "62%", maintainAspectRatio: false, animation: {duration: 1100}, plugins: {legend: {position: "right", labels: {boxWidth: 10, font: {family: "Inter", size: 12}}}}}});
  }

  function panas(data) {
    terakhir = data;
    if (panasLayer) { map.removeLayer(panasLayer); panasLayer = null; }
    if (panasOn) panasLayer = L.heatLayer(data.map(d => [d.lat, d.lng, BOBOT[d.status === "menunggu" ? "menunggu" : d.tingkat]]),
      {radius: 38, blur: 28, maxZoom: 14, gradient: {.3: "#2E8B57", .6: "#F2B705", 1: "#D64545"}}).addTo(map);
  }
  function togglePanas() { panasOn = !panasOn; panas(terakhir); return panasOn; }

  function qr(url) {
    const q = qrcode(0, "M"); q.addData(url); q.make();
    return q.createSvgTag({cellSize: 6, margin: 2, scalable: true});
  }
  return {intro, angka, grafik, panas, togglePanas, qr};
})();
