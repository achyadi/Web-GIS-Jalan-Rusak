/* Pengaturan WebGIS. Ubah di sini, tidak perlu menyentuh app.js */
const CFG = {
  // Google Form (opsional). Link berakhir /viewform. Kosongkan untuk memakai alur demo lokal saja.
  FORM_URL: "https://docs.google.com/forms/d/e/1FAIpQLSdiDIZCgSm79px9pbdVNJWwwsRYtDt93N-_oUjc0SNY5JTPLg/viewform",
  ENTRY_LAT: "entry.2135751639",   // contoh: "entry.123456789"
  ENTRY_LNG: "entry.110627094",
  // Google Sheets yang dipublikasikan sebagai CSV (opsional). Kolom: lat,lng,tingkat,ruas,jenis,status
  SHEET_CSV: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ_V2UDKb94GyXEW-Z7soQDed842weNCyzY1YLjosRqtQpgiH3ejr3S_5jrbmZQ2lxAd06kTscmmFrR/pub?gid=0&single=true&output=csv",
  // Seberapa sering peta membaca ulang Google Sheets (milidetik)
  REFRESH_MS: 30000,
  // Titik cuaca (Open-Meteo, gratis tanpa API key)
  CUACA: {lat: -6.20, lng: 106.58}
};


// Peta dasar gratis tanpa API key. Wajib mencantumkan atribusi.
const DASAR = {
  "OpenStreetMap": {url:"https://tile.openstreetmap.org/{z}/{x}/{y}.png", attr:"&copy; OpenStreetMap contributors", max:19},
  "Satelit (Esri)": {url:"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", attr:"Tiles &copy; Esri", max:19}
};

// Pusat wilayah studi (koordinat perkiraan)
const WILAYAH = [
  {nama:"Semua", lat:-6.25, lng:106.58, z:11},
  {nama:"Pasar Kemis", lat:-6.1705, lng:106.5340, z:15},
  {nama:"Cikupa", lat:-6.2285, lng:106.5160, z:15},
  {nama:"Bitung", lat:-6.2310, lng:106.5750, z:15},
  {nama:"Daan Mogot", lat:-6.1690, lng:106.6300, z:15},
  {nama:"Cisauk", lat:-6.3230, lng:106.6340, z:15}
];
