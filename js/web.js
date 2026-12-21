"use strict";
/* Perilaku situs: animasi saat scroll dan suara antarmuka. */
(() => {
  const $ = id => document.getElementById(id);

  /* Bagian panel muncul halus saat di-scroll (dua bagian pertama sudah dianimasikan oleh Anim.masuk) */
  const panel = $("panel");
  if (panel && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const els = panel.querySelectorAll(".sec:nth-of-type(n+3), .foot");
    els.forEach(e => e.classList.add("rv"));
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("rv-in"); io.unobserve(en.target); } }), {root: panel, threshold: .12});
    els.forEach(e => io.observe(e));
  }

  /* Suara klik. Bunyi baru aktif setelah interaksi pertama, sesuai aturan browser */
  document.addEventListener("click", e => {
    if (e.target.closest("#btnMulai")) return Suara.mulai();
    if (e.target.closest("button, select, .chip")) Suara.klik();
  }, true);
  document.addEventListener("keydown", e => { if (e.key === "Enter" && $("intro")) Suara.mulai(); }, true);

  /* Pintasan tersembunyi: tombol M mematikan atau menyalakan suara (tanpa tombol di layar) */
  document.addEventListener("keydown", e => {
    if (e.key.toLowerCase() !== "m" || e.ctrlKey || e.metaKey || e.altKey || $("intro")) return;
    if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    Suara.atur(!Suara.nyala()); if (Suara.nyala()) Suara.klik();
  });

  /* Bersihkan service worker lama dari versi sebelumnya, kalau ada */
  if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
  if (window.caches) caches.delete("jalan-rusak-v1").catch(() => {});
})();
