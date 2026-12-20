"use strict";
/* Animasi: GSAP (framework animasi) + CSS. Semua efek menghormati prefers-reduced-motion. */
const Anim = (() => {
  const g = window.gsap;
  const ok = () => !!g && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = id => document.getElementById(id);
  let alurTl = null;

  function pecah(el) {
    const t = el.textContent; el.setAttribute("aria-label", t);
    el.innerHTML = t.split(" ").map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="h">${c}</span>`).join("")}</span>`).join(" ");
    return el.querySelectorAll(".h");
  }
  function magnet(sel) {
    const el = document.querySelector(sel); if (!el || !ok()) return;
    const x = g.quickTo(el, "x", {duration: .4, ease: "power3"}), y = g.quickTo(el, "y", {duration: .4, ease: "power3"});
    el.addEventListener("mousemove", e => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .3); y((e.clientY - r.top - r.height / 2) * .4); });
    el.addEventListener("mouseleave", () => { x(0); y(0); });
  }

  function intro() {
    if (!$("intro") || !ok()) return;
    const h = pecah(document.querySelector(".introTeks h1"));
    g.timeline({defaults: {ease: "power3.out"}})
      .from(h, {yPercent: 130, rotateX: -90, opacity: 0, stagger: .035, duration: .9, transformOrigin: "0 100%"}, .2)
      .from(".introTeks p", {y: 26, opacity: 0, duration: .8}, "-=.45")
      .from(".introTeks .btn.mulai", {scale: .5, opacity: 0, duration: .8, ease: "back.out(2.2)"}, "-=.45")
      .from(".introTeks small", {opacity: 0, duration: .6}, "-=.2")
      .add(() => g.fromTo(".btn.mulai", {boxShadow: "0 0 0 0 rgba(242,183,5,.65)"}, {boxShadow: "0 0 0 18px rgba(242,183,5,0)", repeat: -1, duration: 1.7, ease: "power1.out"}));
    magnet(".btn.mulai");
    const glow = $("glow");
    if (glow) { const gx = g.quickTo(glow, "x", {duration: .7}), gy = g.quickTo(glow, "y", {duration: .7}); addEventListener("mousemove", e => { gx(e.clientX - 210); gy(e.clientY - 210); }); }
  }

  function masuk() {
    if (!ok()) return;
    g.timeline({defaults: {ease: "power3.out"}})
      .from(".head", {y: -50, opacity: 0, duration: .7})
      .from(".panel .sec", {x: -60, opacity: 0, duration: .75, stagger: .12}, "-=.4")
      .from(".tools .btn", {y: -30, opacity: 0, duration: .6, stagger: .07}, "-=.95")
      .from(".panelBtn,.basemap", {scale: 0, opacity: 0, duration: .7, ease: "back.out(2.5)", stagger: .12}, "-=.6");
  }

  function drop(m) {
    if (!ok()) return;
    const o = {v: 0}; m.setRadius(0);
    g.to(o, {v: 10, duration: 1, ease: "elastic.out(1,.45)", delay: Math.random() * .6, onUpdate: () => m.setRadius(o.v)});
  }
  function pin(p) { if (!ok()) return; const o = {r: 36}; p.setRadius(o.r); g.to(o, {r: 12, duration: .9, ease: "bounce.out", onUpdate: () => p.setRadius(o.r)}); }
  function klik(lat, lng) {
    const m = L.marker([lat, lng], {icon: L.divIcon({className: "klik", html: "<span></span>", iconSize: [64, 64]}), interactive: false, keyboard: false}).addTo(map);
    setTimeout(() => m.remove(), 1200);
  }
  function daftar() { if (ok()) g.from("#daftar li", {x: -34, opacity: 0, duration: .5, stagger: .045, ease: "power2.out", clearProps: "all"}); }

  function alur() {
    const dlg = $("dlgAlur"), svg = $("alurSvg");
    const N = [["Warga", "Lapor lewat QR atau web"], ["Google Form", "Foto, jenis, koordinat"], ["Google Sheets", "Data tersimpan"], ["Admin", "Verifikasi: valid"], ["Peta Web-GIS", "Titik tampil berwarna"]];
    const X = i => 35 + i * 175;
    svg.innerHTML = N.slice(1).map((_, i) => `<path class="lnk" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${g ? 1 : 0}" d="M${X(i) + 130} 105H${X(i + 1)}"/>`).join("") +
      N.map((n, i) => `<g class="nd" transform="translate(${X(i)} 60)"><rect width="130" height="90" rx="14"/><text class="no" x="65" y="26">${i + 1}</text><text class="tt" x="65" y="50">${n[0]}</text><text class="ds" x="65" y="72">${n[1]}</text></g>`).join("") +
      `<g id="hasil">${["#D64545", "#F2B705", "#2E8B57"].map((c, i) => `<circle cx="${X(4) + 30 + i * 35}" cy="34" r="9" fill="${c}"/>`).join("")}</g><circle class="pk" id="pk" r="10" cx="${X(0) + 65}" cy="105"/>`;
    dlg.showModal();
    if (!ok()) return;
    if (alurTl) alurTl.kill();
    const rects = [...svg.querySelectorAll(".nd rect")], links = [...svg.querySelectorAll(".lnk")], hasil = svg.querySelectorAll("#hasil circle"), pk = svg.querySelector("#pk");
    g.set(hasil, {scale: 0, transformOrigin: "50% 50%"});
    alurTl = g.timeline({repeat: -1, repeatDelay: 1.4});
    rects.forEach((r, i) => {
      alurTl.to(r, {stroke: "#F2B705", strokeWidth: 5, fill: "#1B5E45", duration: .3}, i === 0 ? 0 : ">");
      if (i < 4) alurTl.to(links[i], {strokeDashoffset: 0, duration: .4}, "<").to(pk, {attr: {cx: X(i + 1) + 65}, duration: .75, ease: "power2.inOut"}, "<+=.1");
    });
    alurTl.to(hasil, {scale: 1, duration: .8, ease: "elastic.out(1,.4)", stagger: .15}, ">-.1");
    dlg.addEventListener("close", () => { if (alurTl) alurTl.kill(); }, {once: true});
  }

  /* Efek global: riak pada tombol dan kemiringan 3D kartu angka */
  document.addEventListener("click", e => {
    const b = e.target.closest(".btn"); if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(), s = document.createElement("span"), d = Math.max(r.width, r.height) * 2;
    s.className = "rip"; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(s); setTimeout(() => s.remove(), 700);
  });
  const st = $("stats");
  if (st && g) {
    st.addEventListener("mousemove", e => { const c = e.target.closest(".stat"); if (!c || !ok()) return; const r = c.getBoundingClientRect();
      g.to(c, {rotateY: ((e.clientX - r.left) / r.width - .5) * 34, rotateX: -((e.clientY - r.top) / r.height - .5) * 34, transformPerspective: 420, duration: .3}); });
    st.addEventListener("mouseout", e => { const c = e.target.closest(".stat"); if (c) g.to(c, {rotateX: 0, rotateY: 0, duration: .6, ease: "elastic.out(1,.5)"}); });
  }
  return {intro, masuk, drop, pin, klik, daftar, alur};
})();
