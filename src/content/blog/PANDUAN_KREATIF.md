> WAJIB (Shinta, 20 Des 2026): baca /KPI.md di root repo sebelum menulis. Tiap artikel harus mengejar satu indikator KPI (halaman terindeks, ranking kata kunci uang, leads) dan lebih baik dari artikel kemarin; tulis indikator yang dikejar di laporan.

# Panduan Kreatif Artikel Techpora (wajib dibaca tiap run artikel)

Permintaan Shinta, 7 Des 2026: tetap 2 artikel per hari, tapi setiap artikel harus UNIK dan punya sudut yang belum
dimiliki pesaing. Tugasmu bukan sekadar menulis ulang topik umum. Cari bahan yang benar-benar baru.

## 1. Riset ide sebelum memilih topik (maks ±6 pencarian, hemat token)

Ambil ide dari minimal DUA sumber berikut, lalu pilih yang paling kuat untuk slot hari itu:

1. **BANK_IDE.md** di folder ini: ambil ide berstatus `[ ]` yang cocok dengan rotasi hari ini. Setelah terbit, tandai `[x]`
   beserta slug. Setiap run WAJIB menambah 2 ide baru yang spesifik (bukan generik) ke bagian "Ide baru".
2. **Pertanyaan nyata orang**: WebSearch kata kunci hari ini dan catat pertanyaan "Orang juga bertanya", variasi
   autocomplete, serta pertanyaan di forum (Reddit r/indonesia, Kaskus, Quora, grup mahasiswa). Jawab pertanyaan yang belum
   dijawab tuntas oleh halaman 1 Google.
3. **Kalender & berita yang sedang terjadi** (cek tanggal lewat WebSearch, sebut sumbernya secara umum): jadwal UTBK-SNBT,
   seleksi CPNS/PPPK dan BUMN, wisuda dan awal semester, musim lapor SPT (Jan–Mar), Ramadan dan mudik, Harbolnas, libur
   akhir tahun, pameran besar di JIExpo/ICE BSD/JCC, rilis OS atau aplikasi yang membuat laptop lama tidak kompatibel,
   perubahan harga perangkat.
4. **Data internal Techpora** (Supabase project `deegpogdpdhyzprjjksc`, HANYA SELECT, jangan ubah data apa pun): hitung pola
   agregat dari tabel `pesanan` (status ≠ batal) dan `unit`, misalnya durasi sewa paling umum, unit/kategori paling
   sering disewa, hari dan jam ambil tersibuk, proporsi sewa harian vs bulanan, musim ramai per bulan. Boleh dipakai
   sebagai "Data Techpora" dengan menyebut periode dan jumlah transaksi yang dihitung. DILARANG menyebut nama, nomor,
   alamat pelanggan, nilai transaksi per orang, atau total omzet. Bila jumlah data < 30 transaksi, cukup sebut pola
   secara kualitatif, jangan persentase.
5. **Celah pesaing**: buka 2–3 hasil teratas untuk kata kunci hari itu, cari yang TIDAK mereka bahas (hitungan biaya,
   checklist, troubleshooting, perbandingan jujur, kasus tertentu), lalu jadikan itu inti artikelmu.

## 2. Wajib ada minimal satu "elemen unik" per artikel

- Data agregat Techpora (lihat aturan di atas), atau
- hitungan biaya sendiri yang transparan (sewa vs beli vs servis, per skenario, dengan rumus yang ditulis), atau
- checklist/template orisinal yang bisa langsung dipakai (mis. checklist H-1 sidang, checklist serah terima laptop),
  atau
- panduan troubleshooting langkah demi langkah untuk masalah spesifik (mis. proyektor "no signal", webcam tidak
  terdeteksi saat ujian online), atau
- perbandingan unit yang benar-benar Techpora miliki dengan spesifikasi resmi pabrikan (sebut sumbernya), atau
- skenario contoh yang JELAS diberi label "contoh" (bukan testimoni, bukan klien nyata).

## 3. Sudut kreatif yang boleh dieksplorasi (jangan terpaku "sewa laptop + kota")

- Situasi darurat: laptop mati H-1 sidang, laptop kantor ditarik saat resign, laptop diservis 2 minggu, kena virus/ransomware,
  laptop kehujanan, charger hilang saat perjalanan dinas.
- Profesi dan aktivitas spesifik: admin live shopping, MC/operator event, fotografer pernikahan (backup tethering),
  guru les privat, panitia 17-an atau pernikahan (slideshow), staf pajak saat musim SPT, relawan acara, peserta bootcamp,
  pekerja kontrak, ekspatriat atau wisatawan kerja di Jakarta/Jogja/Bandung.
- Perangkat lain: printer untuk UMKM musiman (pesanan hampers, PO lebaran), proyektor untuk nobar, ibadah, kelas
  pelatihan, atau pameran.
- Format pembeda: mitos vs fakta, kesalahan umum, kalkulator manual, timeline H-30 s/d H-1, studi perbandingan, glosarium
  istilah spesifikasi, "pertanyaan yang sebaiknya kamu tanyakan sebelum menyewa".

## 4. Cek keunikan sebelum menulis

- Bandingkan judul calon dengan semua judul di `generated/` memakai difflib (rasio > 0,6 = tolak, cari sudut lain).
- Jangan memakai kerangka heading yang sama dengan 10 artikel terakhir.
- Jika tidak menemukan sudut yang benar-benar baru, tulis artikel dari BANK_IDE.md; jangan menerbitkan artikel generik.

## 5. Halaman layanan baru (boleh jadi tujuan tautan internal)

`/sewa-laptop-ujian-online`, `/sewa-laptop-skripsi`, `/sewa-laptop-kantor` (selain daftar halaman sah di prompt).
