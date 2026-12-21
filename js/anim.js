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
    document.querySelectorAll(".introTeks h1 .w").forEach((w, i, a) => { if (i >= a.length - 2) w.classList.add("ac"); });
    g.from(".introBar", {y: -22, opacity: 0, duration: .8, delay: .1, ease: "power2.out"});
    g.timeline({defaults: {ease: "power3.out"}})
      .from(h, {yPercent: 130, rotateX: -90, opacity: 0, stagger: .035, duration: .9, transformOrigin: "0 100%"}, .2)
      .from(".introTeks p", {y: 26, opacity: 0, duration: .8}, "-=.45")
      .from(".introTeks .btn.mulai", {scale: .5, opacity: 0, duration: .8, ease: "back.out(2.2)"}, "-=.45")
      .from(".introTeks small", {opacity: 0, duration: .6}, "-=.2")
      .from(".introZona span", {y: 14, opacity: 0, stagger: .08, duration: .5}, "-=.4")
      .add(() => g.fromTo(".btn.mulai", {boxShadow: "0 0 0 0 rgba(242,183,5,.65)"}, {boxShadow: "0 0 0 18px rgba(242,183,5,0)", repeat: -1, duration: 1.7, ease: "power1.out"}));
    magnet(".btn.mulai");
    const glow = $("glow");
    if (glow) { const gx = g.quickTo(glow, "x", {duration: .7}), gy = g.quickTo(glow, "y", {duration: .7}); addEventListener("mousemove", e => { gx(e.clientX - 210); gy(e.clientY - 210); }); }
  }

  function masuk() {
    if (!ok()) return;
    g.timeline({defaults: {ease: "power3.out"}})
      .from(".head", {y: -50, opacity: 0, duration: .7})
      .from(".panel .sec:nth-of-type(-n+2)", {x: -60, opacity: 0, duration: .75, stagger: .12}, "-=.4")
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
  return {intro, masuk, drop, pin, klik, daftar};
})();
