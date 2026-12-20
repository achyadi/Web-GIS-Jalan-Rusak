WEBGIS ZONA BAHAYA JALAN RUSAK - KELOMPOK 4 (Informatika Lingkungan)

CARA MENJALANKAN DI LOCALHOST
Opsi A (Windows, ada Python): klik dua kali jalankan.bat, lalu buka http://localhost:8000
Opsi B (XAMPP): salin folder ini ke C:\xampp\htdocs\webgis, start Apache, buka http://localhost/webgis
Jangan buka index.html dengan klik dua kali, karena data JSON butuh server.

Butuh internet untuk: tile peta, pencarian lokasi, font.

PENGATURAN: js/config.js (Google Form, Google Sheets, interval tur)
DATA CONTOH: data/titik-contoh.json (koordinat perkiraan, bukan hasil survei)

SARAN ALUR DEMO
1. Mode presentasi, lalu Mulai tur (otomatis keliling 5 wilayah)
2. Klik titik merah, jelaskan popup
3. Klik peta, Isi laporan, kirim (titik abu-abu putus-putus = menunggu)
4. Klik titik itu, Verifikasi (admin), titik jadi berwarna
5. Reset laporan demo sebelum presentasi berikutnya

Peta dasar: OpenStreetMap, CARTO, Esri (gratis, tanpa API key, wajib atribusi).

GOOGLE FORM UNTUK WARGA
1. Buat Google Form dengan pertanyaan: Ruas jalan, Jenis kerusakan, Tingkat bahaya, Latitude, Longitude, Foto (opsional).
2. Klik titik tiga di pojok kanan atas form, pilih "Dapatkan link isi otomatis". Isi Latitude dan Longitude dengan angka apa saja, klik "Dapatkan link".
3. Dari link yang muncul, salin bagian sebelum tanda ? (berakhir /viewform) ke FORM_URL, dan nomor entry.xxxxxxx untuk ENTRY_LAT dan ENTRY_LNG di js/config.js.
4. Tombol "Buka Google Form" dan "Kode QR" di panel Lapor akan aktif. Tampilkan QR di layar agar audiens bisa scan.
5. Untuk menampilkan laporan di peta: tab Responses > ikon Sheets, tambah kolom status (isi "valid" setelah diperiksa), publikasikan sebagai CSV, tempel di SHEET_CSV.

EFEK: intro 3D (Three.js), peta panas, grafik donat, titik merah berdenyut, tur otomatis. Lewati intro dengan menambah ?langsung di URL.

CUACA
- Cuaca nyata dari Open-Meteo (gratis, tanpa API key). Titik pengamatan diatur di CFG.CUACA (js/config.js).
- Panel "Cuaca dan hujan": Otomatis (ikut data nyata) atau simulasi Ringan/Sedang/Lebat. Saat hujan, zona naik satu tingkat risiko (bisa dimatikan).
- Tombol "Mode malam", "Alur sistem", "Peta panas", "Mulai tur", dan "Mode presentasi" ada di pojok kanan atas peta.

ANIMASI (GSAP) DAN KONTROL
- Intro: huruf judul muncul bergantian, tombol magnetik, cahaya mengikuti kursor. Peta masuk dengan animasi bertahap.
- Titik jatuh membal saat peta dimuat, daftar titik muncul bergantian, kartu angka miring 3D saat disentuh kursor, tombol punya efek riak.
- Tombol panah di kiri atas peta (atau tekan P) menyembunyikan dan menampilkan panel.
- Tombol "Peta" di kiri bawah membuka pilihan peta dasar (OpenStreetMap dan Satelit Esri).
- "Alur sistem" menampilkan animasi paket data dari warga sampai peta, cocok untuk slide alur sistem.
