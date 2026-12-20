"use strict";
const WARNA = {merah:"#D64545", kuning:"#F2B705", hijau:"#2E8B57", menunggu:"#7C8790"};
const NAMA = {merah:"Zona tinggi", kuning:"Zona sedang", hijau:"Zona rendah", menunggu:"Menunggu verifikasi"};
const KEY = "webgis-laporan-demo";
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

let contoh = [], sheet = [], lokal = [], filter = "semua", pos = null, pin = null, turTimer = null, turI = 0;
try { lokal = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { lokal = []; }

/* ---------- Peta ---------- */
const map = L.map("map", {zoomControl: false}).setView([WILAYAH[0].lat, 106.58], 11);
const lapisan = {};
Object.entries(DASAR).forEach(([n, d]) => lapisan[n] = L.tileLayer(d.url, {maxZoom: d.max, attribution: d.attr, subdomains: "abcd"}));
const awal = Object.keys(DASAR)[0];
let dasarAktif = awal;
lapisan[awal].addTo(map);
function tileThumb(d) {
  const z = 10, n = 2 ** z, r = -6.2 * Math.PI / 180;
  const x = Math.floor((106.58 + 180) / 360 * n), y = Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n);
  return d.url.replace("{s}", "a").replace("{z}", z).replace("{x}", x).replace("{y}", y).replace("{r}", "");
}
function dasarUI() {
  const th = n => `url(${tileThumb(DASAR[n])})`;
  $("basemap").innerHTML = `<button class="bmToggle" aria-expanded="false" aria-label="Pilih peta dasar" style="background-image:${th(dasarAktif)}"><span>Peta</span></button>
    <div class="bmList">${Object.keys(DASAR).map((n, i) => `<button class="bmItem" data-n="${esc(n)}" aria-pressed="${n === dasarAktif}" style="--i:${i}"><span class="thumb" style="background-image:${th(n)}"></span><em>${esc(n)}</em></button>`).join("")}</div>`;
}
dasarUI();
$("basemap").onclick = e => {
  const it = e.target.closest(".bmItem"), tg = e.target.closest(".bmToggle");
  if (it) { Object.values(lapisan).forEach(l => map.removeLayer(l)); lapisan[it.dataset.n].addTo(map); dasarAktif = it.dataset.n; dasarUI(); $("basemap").classList.remove("buka"); }
  else if (tg) { const b = $("basemap").classList.toggle("buka"); tg.setAttribute("aria-expanded", b); }
};
map.on("click", () => $("basemap").classList.remove("buka"));
const grup = L.layerGroup().addTo(map);
L.control.zoom({position: "bottomright"}).addTo(map);
L.control.scale({imperial: false, position: "bottomright"}).addTo(map);
new ResizeObserver(() => map.invalidateSize()).observe($("map"));

function toast(t) {
  const el = $("toast"); el.textContent = t; el.style.display = "block";
  clearTimeout(toast.t); toast.t = setTimeout(() => el.style.display = "none", 4500);
}

/* ---------- Data ---------- */
const semua = () => [...contoh, ...sheet, ...lokal];
const NAIK = {hijau: "kuning", kuning: "merah", merah: "merah"};
const kelas = d => d.status === "menunggu" ? "menunggu" : (Cuaca.naik() ? NAIK[d.tingkat] : d.tingkat);
const simpan = () => localStorage.setItem(KEY, JSON.stringify(lokal));

async function muat() {
  try {
    contoh = (await (await fetch("data/titik-contoh.json")).json()).map(d => ({...d, contoh: true}));
  } catch (e) {
    toast("Data contoh gagal dimuat. Buka lewat localhost, bukan klik dua kali file HTML.");
  }
  if (CFG.SHEET_CSV) {
    try {
      const rows = csv(await (await fetch(CFG.SHEET_CSV)).text());
      const h = rows.shift().map(x => x.trim().toLowerCase()), ix = k => h.indexOf(k);
      sheet = rows.map(r => ({lat: parseFloat(r[ix("lat")]), lng: parseFloat(r[ix("lng")]), tingkat: (r[ix("tingkat")] || "").trim().toLowerCase(),
        ruas: r[ix("ruas")] || "Ruas belum diisi", jenis: r[ix("jenis")] || "-", status: (r[ix("status")] || "").trim().toLowerCase()}))
        .filter(d => !isNaN(d.lat) && !isNaN(d.lng) && WARNA[d.tingkat] && d.status === "valid");
      if (sheet.length) contoh = [];
    } catch (e) { toast("Data Google Sheets gagal dimuat. Memakai data contoh."); }
  }
  render();
}
function csv(t) {
  const rows = []; let r = [], c = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"' && t[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; }
    else if (ch === '"') q = true; else if (ch === ",") { r.push(c); c = ""; }
    else if (ch === "\n") { r.push(c); rows.push(r); r = []; c = ""; } else if (ch !== "\r") c += ch;
  }
  if (c || r.length) { r.push(c); rows.push(r); }
  return rows;
}

/* ---------- Tampilan ---------- */
function popupHtml(d) {
  const k = kelas(d), gelap = k === "kuning" ? "#2B2F33" : "#fff";
  const naikTxt = k !== d.tingkat && d.status !== "menunggu" ? `<div>Naik dari zona ${d.tingkat} karena hujan</div>` : "";
  const asal = d.contoh ? "Data contoh untuk demo" : d.status === "menunggu" ? "Laporan baru, belum diverifikasi" : "Laporan terverifikasi";
  return `<div class="popup"><b>${esc(d.ruas)}</b><div>Jenis: ${esc(d.jenis)}</div>
    <div><span class="tag" style="background:${WARNA[k]};color:${gelap}">${NAMA[k]}</span></div><div>${asal}</div>${naikTxt}
    ${d.status === "menunggu" ? `<button data-verif="${esc(d.id)}">Verifikasi (admin)</button>` : ""}</div>`;
}

function render() {
  grup.clearLayers();
  const data = semua(), n = {merah: 0, kuning: 0, hijau: 0, menunggu: 0}, tampil = []; let naikN = 0;
  data.forEach(d => {
    const k = kelas(d); n[k]++; if (d.status !== "menunggu" && k !== d.tingkat) naikN++;
    if (filter !== "semua" && filter !== k) return;
    tampil.push(d);
    if (k === "merah") L.marker([d.lat, d.lng], {icon: L.divIcon({className: "pulse", html: "<span></span>", iconSize: [40, 40]}), interactive: false, keyboard: false}).addTo(grup);
    d.marker = L.circleMarker([d.lat, d.lng], {radius: 10, color: "#fff", weight: 2.5, fillColor: WARNA[k], fillOpacity: k === "menunggu" ? .65 : .95,
      dashArray: k === "menunggu" ? "3 3" : null}).bindPopup(popupHtml(d)).addTo(grup);
    Anim.drop(d.marker);
  });
  const total = data.length || 1;
  $("stats").innerHTML = ["merah", "kuning", "hijau", "menunggu"].map(k =>
    `<div class="stat"><b style="color:${k === "kuning" ? "#9A7400" : WARNA[k]}">${n[k]}</b><span>${k === "menunggu" ? "Tunggu" : k[0].toUpperCase() + k.slice(1)}</span></div>`).join("");
  $("bars").innerHTML = ["merah", "kuning", "hijau", "menunggu"].map(k => `<div style="width:${n[k] / total * 100}%;background:${WARNA[k]}"></div>`).join("");
  $("naikInfo").textContent = Cuaca.naik() ? `${Cuaca.nama()}: ${naikN} titik naik satu tingkat risiko.` : "";
  Efek.angka(); Efek.grafik(n); Efek.panas(tampil);
  $("sumber").textContent = contoh.length ? "Menampilkan data contoh untuk demo, bukan hasil survei lapangan." : "Data dari laporan warga yang sudah diverifikasi admin.";
  $("jumlah").textContent = `(${tampil.length})`;
  $("daftar").innerHTML = tampil.map((d, i) => `<li><button data-i="${i}"><i style="background:${WARNA[kelas(d)]}"></i><span>${esc(d.ruas)}<small>${esc(d.jenis)}</small></span></button></li>`).join("");
  Anim.daftar();
  $("daftar").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    const d = tampil[+b.dataset.i]; map.flyTo([d.lat, d.lng], 17); d.marker.openPopup();
  };
}

function chips() {
  const o = [["semua", "Semua", ""], ["merah", "Merah", WARNA.merah], ["kuning", "Kuning", WARNA.kuning], ["hijau", "Hijau", WARNA.hijau], ["menunggu", "Menunggu", WARNA.menunggu]];
  $("chips").innerHTML = o.map(x => `<button class="chip" data-f="${x[0]}" aria-pressed="${x[0] === filter}">${x[2] ? `<i style="background:${x[2]}"></i>` : ""}${x[1]}</button>`).join("");
}
$("chips").onclick = e => { const b = e.target.closest(".chip"); if (b) { filter = b.dataset.f; chips(); render(); } };

$("wilayah").innerHTML = WILAYAH.map((w, i) => `<button data-w="${i}">${esc(w.nama)}</button>`).join("");
$("wilayah").onclick = e => { const b = e.target.closest("button"); if (b) { const w = WILAYAH[+b.dataset.w]; map.flyTo([w.lat, w.lng], w.z); } };

map.on("popupopen", e => {
  const b = e.popup.getElement().querySelector("[data-verif]");
  if (b) b.onclick = () => {
    const d = lokal.find(x => x.id === b.dataset.verif);
    if (d) { d.status = "valid"; simpan(); map.closePopup(); render(); toast("Laporan diverifikasi. Titik tampil sesuai zona bahayanya."); }
  };
});

/* ---------- Pencarian ---------- */
$("cari").onsubmit = async e => {
  e.preventDefault();
  const q = $("q").value.trim(); if (!q) return;
  try {
    const r = await (await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=id&q=" + encodeURIComponent(q))).json();
    if (!r.length) return toast("Lokasi tidak ditemukan. Coba nama jalan atau kecamatan.");
    map.flyTo([+r[0].lat, +r[0].lon], 16);
  } catch (err) { toast("Pencarian butuh koneksi internet."); }
};

/* ---------- Lapor ---------- */
function setPin(lat, lng, fly) {
  pos = {lat: +lat.toFixed(6), lng: +lng.toFixed(6)};
  if (pin) pin.remove();
  pin = L.circleMarker([lat, lng], {radius: 12, color: "#0F3D2E", weight: 3, fillColor: "#fff", fillOpacity: 1}).addTo(map);
  $("koord").innerHTML = `Titik laporan: <code>${pos.lat}, ${pos.lng}</code>`;
  $("btnLapor").disabled = false;
  Anim.klik(lat, lng); Anim.pin(pin);
  if (fly) map.flyTo([lat, lng], 17);
}
map.on("click", e => setPin(e.latlng.lat, e.latlng.lng, false));
$("btnGps").onclick = () => {
  if (!navigator.geolocation) return toast("Browser tidak mendukung lokasi. Klik langsung di peta.");
  navigator.geolocation.getCurrentPosition(p => setPin(p.coords.latitude, p.coords.longitude, true),
    () => toast("Lokasi tidak bisa diakses. Izinkan akses lokasi atau klik di peta."), {enableHighAccuracy: true, timeout: 10000});
};
$("btnLapor").onclick = () => { $("dlgKoord").innerHTML = `Titik: <code>${pos.lat}, ${pos.lng}</code>`; $("frm").reset(); $("dlg").showModal(); };
$("dlg").addEventListener("close", () => {
  if ($("dlg").returnValue !== "simpan" || !pos) return;
  const f = new FormData($("frm"));
  lokal.push({id: "L" + Date.now(), lat: pos.lat, lng: pos.lng, ruas: f.get("ruas"), jenis: f.get("jenis"), tingkat: f.get("tingkat"), status: "menunggu"});
  simpan(); render();
  toast("Laporan terkirim. Status: menunggu verifikasi admin.");
});

/* ---------- Google Form untuk warga ---------- */
function linkForm() {
  if (!CFG.FORM_URL) return null;
  const u = new URL(CFG.FORM_URL); u.searchParams.set("usp", "pp_url");
  if (pos && CFG.ENTRY_LAT) u.searchParams.set(CFG.ENTRY_LAT, pos.lat);
  if (pos && CFG.ENTRY_LNG) u.searchParams.set(CFG.ENTRY_LNG, pos.lng);
  return u.toString();
}
const belumForm = () => toast("Google Form belum diatur. Isi FORM_URL di js/config.js, lihat README.");
$("btnForm").onclick = () => { const u = linkForm(); if (!u) return belumForm(); window.open(u, "_blank", "noopener"); };
$("btnQR").onclick = () => {
  const u = linkForm(); if (!u) return belumForm();
  $("qrBox").innerHTML = Efek.qr(u);
  $("qrLink").textContent = pos ? "Koordinat titik yang dipilih ikut terisi otomatis." : "Pilih titik di peta dulu agar koordinat terisi otomatis.";
  $("dlgQR").showModal();
};
$("btnPanas").onclick = () => { const on = Efek.togglePanas(); $("btnPanas").classList.toggle("aktif", on); $("btnPanas").setAttribute("aria-pressed", on); };
$("btnReset").onclick = () => { if (confirm("Hapus semua laporan demo di browser ini?")) { lokal = []; simpan(); render(); } };

/* ---------- Tur dan mode presentasi ---------- */
function langkahTur() {
  const w = WILAYAH[1 + turI % (WILAYAH.length - 1)]; turI++;
  map.flyTo([w.lat, w.lng], w.z);
  const dekat = semua().filter(d => d.marker && map.distance([d.lat, d.lng], [w.lat, w.lng]) < 1500)[0];
  if (dekat) setTimeout(() => dekat.marker.openPopup(), 1800);
}
function toggleTur() {
  const b = $("btnTur");
  if (turTimer) { clearInterval(turTimer); turTimer = null; b.textContent = "Mulai tur"; b.classList.remove("aktif"); return; }
  filter = "semua"; chips(); render();
  b.textContent = "Hentikan tur"; b.classList.add("aktif"); langkahTur();
  turTimer = setInterval(langkahTur, CFG.TUR_MS);
}
$("btnTur").onclick = toggleTur;
function presentasi(on) {
  $("app").classList.toggle("presentasi", on);
  $("btnPresentasi").textContent = on ? "Keluar presentasi" : "Mode presentasi";
  setTimeout(() => map.invalidateSize(), 350);
  if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  if (!on && document.fullscreenElement) document.exitFullscreen();
}
$("btnPresentasi").onclick = () => presentasi(!$("app").classList.contains("presentasi"));
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("app").classList.contains("presentasi")) presentasi(false); });

$("btnMalam").onclick = () => { const on = document.querySelector(".mapwrap").classList.toggle("malam"); $("btnMalam").classList.toggle("aktif", on); $("btnMalam").setAttribute("aria-pressed", on); };
$("btnAlur").onclick = () => Anim.alur();
function togglePanel() {
  const t = $("app").classList.toggle("tutup");
  $("btnPanel").setAttribute("aria-expanded", !t);
  $("btnPanel").setAttribute("aria-label", t ? "Tampilkan panel" : "Sembunyikan panel");
  $("btnPanel").title = t ? "Tampilkan panel (tekan P)" : "Sembunyikan panel (tekan P)";
}
$("btnPanel").onclick = togglePanel;
document.addEventListener("keydown", e => { if (e.key.toLowerCase() === "p" && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !$("intro")) togglePanel(); });
chips(); muat(); Cuaca.init(render); Efek.intro(); Anim.intro(); if (!$("intro")) Anim.masuk();
