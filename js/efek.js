"use strict";
/* Efek visual: intro 3D (Three.js), angka berjalan, grafik donat (Chart.js), kode QR */
const Efek = (() => {
  let donat = null, gelap = false;

  function intro() {
    const el = document.getElementById("intro");
    if (!el) return;
    if (!window.THREE || location.search.includes("langsung")) { el.remove(); return; }
    const cv = document.getElementById("introCanvas");
    const r = new THREE.WebGLRenderer({canvas: cv, antialias: true});
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.setClearColor(0x0F3D2E, 1);
    const s = new THREE.Scene(); s.fog = new THREE.Fog(0x0F3D2E, 10, 70);
    const cam = new THREE.PerspectiveCamera(60, 1, .1, 120); cam.position.set(0, 1.4, 12);
    const BM = c => new THREE.MeshBasicMaterial({color: c});
    const ke = (m, x, y, z) => { m.position.set(x, y, z); s.add(m); return m; };

    /* Jalan, marka tengah, dan garis tepi */
    const jalan = new THREE.Mesh(new THREE.PlaneGeometry(9, 140), BM(0x15241E));
    jalan.rotation.x = -Math.PI / 2; ke(jalan, 0, 0, -50);
    const bergerak = [], mat = BM(0xF2B705);
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(.22, 2), mat);
      m.rotation.x = -Math.PI / 2; ke(m, 0, .02, 8 - i * 6); bergerak.push(m);
    }
    [-4.5, 4.5].forEach(x => { const t = new THREE.Mesh(new THREE.PlaneGeometry(.12, 140), BM(0xBFD6CB)); t.rotation.x = -Math.PI / 2; ke(t, x, .02, -50); });

    /* Cahaya cakrawala */
    const kc = document.createElement("canvas"); kc.width = kc.height = 256;
    const kx = kc.getContext("2d"), gr = kx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(242,183,5,.55)"); gr.addColorStop(.45, "rgba(242,183,5,.12)"); gr.addColorStop(1, "rgba(242,183,5,0)");
    kx.fillStyle = gr; kx.fillRect(0, 0, 256, 256);
    ke(new THREE.Mesh(new THREE.PlaneGeometry(110, 46), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(kc), transparent: true, depthWrite: false, fog: false})), 0, 7, -88);

    /* Tiang lampu di kiri dan kanan jalan */
    const tiang = [], batang = new THREE.CylinderGeometry(.05, .05, 4.2, 6), bola = new THREE.SphereGeometry(.18, 12, 12), bolaB = new THREE.SphereGeometry(.55, 12, 12);
    const halo = new THREE.MeshBasicMaterial({color: 0xFFE9A0, transparent: true, opacity: .18, depthWrite: false});
    for (let i = 0; i < 16; i++) {
      const g = new THREE.Group();
      const b = new THREE.Mesh(batang, BM(0x3A4A43)); b.position.y = 2.1;
      const l = new THREE.Mesh(bola, BM(0xFFF3C4)); l.position.y = 4.3;
      const h = new THREE.Mesh(bolaB, halo); h.position.y = 4.3;
      g.add(b, l, h); ke(g, 5.4, 0, 8 - i * 9); tiang.push(g);
    }

    /* Penanda titik bahaya: cincin berdenyut, berkas cahaya, dan kepala yang melayang */
    const lubang = [], sorot = new THREE.CylinderGeometry(.07, .07, 3.2, 8, 1, true);
    for (let i = 0; i < 14; i++) {
      const g = new THREE.Group(), warna = i % 3 === 0 ? 0xD64545 : i % 3 === 1 ? 0xF2B705 : 0x2E8B57;
      const inti = new THREE.Mesh(new THREE.CircleGeometry(.45, 32), BM(warna));
      const cincin = new THREE.Mesh(new THREE.RingGeometry(.55, .65, 40), new THREE.MeshBasicMaterial({color: warna, transparent: true}));
      inti.rotation.x = cincin.rotation.x = -Math.PI / 2;
      const berkas = new THREE.Mesh(sorot, new THREE.MeshBasicMaterial({color: warna, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending}));
      berkas.position.y = 1.6;
      const kepala = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 16), BM(warna)); kepala.position.y = 3.3;
      g.add(inti, cincin, berkas, kepala);
      g.position.set((Math.random() - .5) * 7.5, .04, -Math.random() * 90 + 6); g.userData = {cincin, kepala, fase: Math.random() * 6};
      s.add(g); lubang.push(g);
    }

    /* Lampu kendaraan: yang berlawanan arah putih, yang searah merah */
    const kendaraan = [];
    for (let i = 0; i < 8; i++) {
      const dekat = i % 2 === 0, g = new THREE.Group(), w = dekat ? 0xFFF8E0 : 0xFF5A4A;
      [-.5, .5].forEach(x => { const m = new THREE.Mesh(new THREE.BoxGeometry(.3, .2, .3), BM(w)); m.position.set(x, .35, 0); g.add(m); });
      ke(g, dekat ? -2.2 : 2.2, 0, -i * 17); g.userData = {dekat}; kendaraan.push(g);
    }

    /* Debu melayang */
    const n = 500, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 60; p[i * 3 + 1] = Math.random() * 18 + 2; p[i * 3 + 2] = -Math.random() * 90; }
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(p, 3));
    s.add(new THREE.Points(pg, new THREE.PointsMaterial({color: 0xBFD6CB, size: .08, transparent: true, opacity: .7})));

    let mx = 0, my = 0, hidup = true, t0 = performance.now();
    const ukuran = () => {
      const W = innerWidth, H = innerHeight; r.setSize(W, H, false); cam.aspect = W / H;
      if (W > 900) cam.setViewOffset(W, H, -W * .17, 0, W, H); else cam.clearViewOffset(); /* adegan digeser ke kanan, sisi kiri bersih untuk teks */
      cam.updateProjectionMatrix();
    };
    ukuran(); addEventListener("resize", ukuran);
    addEventListener("mousemove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (function loop() {
      if (!hidup) return; requestAnimationFrame(loop);
      const t = (performance.now() - t0) / 1000, e = reduce ? 1 : 1 - Math.pow(1 - Math.min(1, t / 2.8), 3);
      const v = reduce ? 0 : .22 * (1 + (1 - e) * 2.2);
      bergerak.forEach(m => { m.position.z += v; if (m.position.z > 9) m.position.z -= 144; });
      tiang.forEach(g => { g.position.z += v; if (g.position.z > 9) g.position.z -= 144; });
      kendaraan.forEach(g => { g.position.z += v * (g.userData.dekat ? 2.6 : .5); if (g.position.z > 9) g.position.z -= 140; });
      lubang.forEach(g => { g.position.z += v; if (g.position.z > 8) g.position.z -= 96;
        const k = 1 + .35 * Math.sin(t * 2.4 + g.userData.fase); g.userData.cincin.scale.set(k, k, k); g.userData.cincin.material.opacity = 1.2 - k * .6;
        g.userData.kepala.position.y = 3.3 + Math.sin(t * 2 + g.userData.fase) * .15; });
      cam.position.z = 12 - 5 * e;
      cam.position.x += (mx * 3 - cam.position.x) * .04;
      cam.position.y += (1.4 + 1.8 * e + Math.sin(t * .6) * .15 - my * .8 - cam.position.y) * .06;
      cam.lookAt(0, 0, -25);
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
      data: {labels: ["Merah", "Kuning", "Hijau", "Menunggu"], datasets: [{data: d, backgroundColor: ["#D64545", "#F2B705", "#2E8B57", "#7C8790"], borderColor: gelap ? "#0F1714" : "#fff", borderWidth: 2}]},
      options: {cutout: "62%", maintainAspectRatio: false, animation: {duration: 1100}, plugins: {legend: {position: "right", labels: {color: gelap ? "#DCE6E1" : "#2B2F33", boxWidth: 10, font: {family: "Inter", size: 12}}}}}});
  }

  function qr(url) {
    const q = qrcode(0, "M"); q.addData(url); q.make();
    return q.createSvgTag({cellSize: 6, margin: 2, scalable: true});
  }
  function tema(on) {
    gelap = on;
    if (!donat) return;
    donat.options.plugins.legend.labels.color = on ? "#DCE6E1" : "#2B2F33";
    donat.data.datasets[0].borderColor = on ? "#0F1714" : "#fff";
    donat.update();
  }
  return {intro, angka, grafik, qr, tema};
})();
