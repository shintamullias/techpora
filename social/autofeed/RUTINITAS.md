# Autofeed harian: 8 Instagram feed + 8 Reels IG + 4 video TikTok + 5 Threads sewa laptop

> **BERSIHKAN REPLIZ (WAJIB tiap sesi, Shinta 1 Jan 2027: "selalu hapus konten repliz yang sudah uploaded"):** di awal sesi jalankan `python3 bersih.py --go`. Skrip menyimpan ringkasan ke `riwayat_log.jsonl` (dipakai riwayat.py untuk rotasi) lalu menghapus dari Repliz HANYA jadwal berstatus `success` milik akun di brands.json. Postingan yang sudah tayang di IG/TikTok/Threads TIDAK ikut terhapus (docs Repliz). Jadwal `pending` dan `error` jangan dihapus. `riwayat_log.jsonl` ikut di-commit supaya sesi berikutnya tetap tahu riwayatnya.

> WAJIB (Shinta, 20 Des 2026): baca KPI.md di folder ini setiap sesi. Peningkatan harian (langkah 2) dan konten hari ini harus mengejar satu indikator KPI (pengikut @techpora.id, chat WA/leads, tautan ke halaman uang) dan lebih baik dari kemarin; laporkan indikator yang dikejar + perbaikannya.

Tujuan: setiap hari 1 feed (gambar 1080×1350) di tiap akun, gaya clean & profesional dengan kiblat feeds **@transgo.id**: produk besar di tengah, judul tebal miring dua warna, logo kiri atas, baris 4 ikon keunggulan, tombol WhatsApp di bawah. Satu sesi menyiapkan feeds untuk **BESOK** (6 akun).

## Akun, brand, jam tayang (WIB) — lihat brands.json
| Akun | Brand (tema) | Kota | Jam |
|---|---|---|---|
| @sewalaptopjogjaa | LAPTORA (kuning-hitam) | Jogja | 08:00 |
| @sewalaptopdepokk | LAPTORA | Depok | 09:00 |
| @sewalaptopbogor | RENTOP (oranye-hitam-krem) | Bogor | 10:00 |
| @sewalaptopbekasii | RENTOP | Bekasi | 11:00 |
| @sewalaptopbandungg | RENTOP | Bandung | 12:00 |
| @sewalaptopjakarta.co | Techpora (biru-navy) | Jakarta | 17:00 |
| @techpora.id | Techpora (biru-navy) — akun brand utama | Jakarta | 19:00 |
| @techpora.macbook | MAC (graphite-silver + biru Techpora) — khusus MacBook | Jakarta | feed 18:00 + REELS 20:00 |

**@techpora.macbook (ditambahkan 7 Des 2026): WAJIB baca `MACBOOK.md`.** Setiap hari 1 feed (18:00) + 1 Reels (20:00), semua tentang MacBook M1–M5, fokus sales. Harga dari `brands.json > harga_mac`. Senin: carousel pricelist (`contoh/mac/mac_1..3.json`, jadwal dengan `--png` 3 file) + reels pricelist. Reels dirender dengan `render_video.js` (akun ada di brands.json > reels) dan dijadwalkan dengan `tiktok.py --akun techpora.macbook ...` (otomatis jadi Reels IG). Contoh: `contoh/mac/`.

**@techpora.id (ditambahkan 30 Nov 2026):** akun brand utama Techpora. Setiap hari layout, unit, dan topiknya WAJIB beda dari @sewalaptopjakarta.co. 1–2 kali per minggu boleh menampilkan printer/proyektor (harga di brands.json > harga_lain; foto ada untuk Epson L3210 & Epson EB-E600). Senin tetap pricelist laptop.

## Fakta yang BOLEH dipakai (keputusan pemilik 14 Nov 2026)
- WhatsApp semua akun: **0821-7798-4041** (https://wa.me/6282177984041). Wajib ada di caption (jadwal.py menolak jika tidak ada).
- Harga = harga website techpora.id, sama untuk semua brand (brands.json > harga): HP 14s 79rb/450rb/1,4jt; ThinkPad 100rb/650rb/1,5jt; VivoBook & RedmiBook 135rb/850rb/2jt; Acer Aspire 5 175rb/1,1jt/3jt; MacBook Air M1, MacBook Pro M1, MacBook Neo 250rb/1,5jt/4,5jt (harian/mingguan/bulanan).
- Keunggulan: tanpa deposit; unit dicek, dibersihkan, siap pakai (Office & OS terupdate); antar ke lokasi (Jakarta, Bekasi, Depok, Tangerang; untuk Bogor/Bandung/Jogja tulis "antar atau ambil, detail ongkir lewat WA"); harian–mingguan–bulanan; bisa perorangan, satu unit pun dilayani; untuk event 20–50+ unit seragam diantar & disiapkan di venue; fast response WhatsApp.
- Gratis ongkir HANYA untuk Jakarta dengan sewa minimal mingguan (pakai hanya di akun Jakarta, selalu dengan syaratnya).
- HARGA PROMO (Shinta, 20 Des 2026): boleh tulis "mulai Rp49rb/hari" HANYA sebagai setara paket bulanan HP 14s (Rp1,4jt/30 hari). Tarif harian HP 14s tetap 79rb; jangan tulis 49rb sebagai tarif harian.
- Rating Google Maps Techpora 5,0 (boleh disebut untuk akun Techpora). DILARANG menyebut jumlah ulasan, "4.9/5 & 128+ ulasan", atau testimoni bernama (Sinta P., Budi H.) — data itu tidak valid dan sudah dihapus dari website.
- DILARANG mengarang: harga lain, promo/diskon, testimoni, jumlah pelanggan, unit yang tidak ada (tidak ada laptop gaming), janji waktu antar di luar daftar ini. Jangan menyebut TransGo atau pesaing.


## TikTok (VIDEO animasi 9:16, ±15 detik) — brands.json > tiktok
| Akun | Brand (tema video) | Kota | Jam |
|---|---|---|---|
| @sewalaptopbogorr | RENTOP (gelap + oranye) | Bogor | 15:00 |
| @sewalaptopjakartaa | Techpora, tema video **OREN** (`temaVideo: rentop`, logo tetap Techpora; permintaan pemilik 1 Jan 2027, JANGAN biru) | Jakarta | 16:00 |
| @sewalaptopjogjaaa (baru 1 Jan 2027) | LAPTORA (kuning-hitam) | Jogja | 13:00 |
| @sewalaptopbandung0 (baru 1 Jan 2027) | RENTOP | Bandung | 14:00 |
Dua akun TikTok baru TIDAK butuh naskah sendiri: pakai naskah TikTok Bogor hari itu lewat `python3 sebar.py --spec <naskah Bogor> --caption <caption TikTok template> --tanggal <besok> --tag ... --akun sewalaptopjogjaaa sewalaptopbandung0 --go` (suara dari cache, 0 kredit; tema/logo/kota otomatis). Caption TikTok pendek (200–450 karakter) + #fyp.
**VARIASI FORMAT VIDEO (WAJIB, Shinta 20 Des 2026: "jangan monoton, sesuai konten yang diangkat")** — berlaku untuk TikTok dan Reels (@techpora.macbook). Sebelum menulis naskah, tentukan dulu topik, lalu pilih FORMAT yang paling cocok dengan topik itu:
| Format | Cocok untuk | Struktur adegan |
|---|---|---|
| Mitos vs Fakta | salah paham soal sewa (deposit, KTP, laptop bekas) | hook mitos → layar terbelah merah/hijau → 2–3 fakta → CTA |
| POV cerita | situasi darurat (laptop mati H-1 sidang, event besok) | teks "POV: ..." → 3 adegan kronologi chibi → solusi → CTA |
| Hitung biaya | harian vs mingguan vs bulanan, beli vs sewa | kalkulator/angka bergerak → perbandingan batang → kesimpulan |
| A vs B | MacBook vs Windows, ThinkPad vs VivoBook | layar terbelah, skor per kriteria, pemenang per kebutuhan |
| Checklist hitung mundur | cek unit saat serah terima, persiapan ujian online | daftar 5→1 dengan centang animasi |
| Jawab komentar | pertanyaan nyata calon penyewa | stiker komentar ala TikTok → jawaban singkat → CTA |
| Masalah → solusi | kerja/kuliah terhambat perangkat | sebelum (merah, chaos) → sesudah (rapi) |
| Pricelist | khusus Senin | sesuai aturan mingguan |
Aturan: format TIDAK boleh sama dengan video terakhir akun yang sama (cek `python3 riwayat.py`, catat format di `--tag <pilar>:<topik>:<format>`); hook 3 detik pertama berbeda gaya tiap hari (pertanyaan, angka mengejutkan, POV, larangan "jangan sewa laptop sebelum..."); ritme musik dan warna aksen ikut menyesuaikan suasana topik (darurat = cepat & kontras, hitung biaya = tenang & rapi). Akhir video selalu sebut halaman techpora.id yang relevan di caption (mis. techpora.id/harga-sewa-laptop).

TikTok = VIDEO motion graphic (bukan foto), dibuat dengan `video.html` + `render_video.js`, musik orisinal 128 BPM dari `musik.py` (bebas hak cipta).

**VOICE OVER WAJIB (sejak 4 Des 2026)**: setiap adegan diberi `"vo"` (naskah yang diucapkan), dan spec diberi `"suara":"gadis"` + `"vo_rate":"+4%"` (dipakai bila ElevenLabs gagal). `render_video.js` otomatis memanggil `tts.py` (mesin utama ElevenLabs suara "jessica", sejak 7 Des 2026; cadangan otomatis Microsoft id-ID), memanjangkan adegan sesuai narasi, mengecilkan musik saat narasi, dan menampilkan subtitle kata per kata. Contoh lengkap: `contoh/v3_sales_vo.json`. **HEMAT KREDIT ELEVENLABS (WAJIB, permintaan pemilik 7 Des 2026: "super irit kredit"):**
- Model `eleven_flash_v2_5` (setengah kredit). Naskah VO maks 380 karakter per video (tts.py menolak bila lebih). Batas harian 1.200 karakter; lewat batas, otomatis memakai suara Microsoft gratis.
- Selama naskah/visual masih diubah, render DRAF gratis: `VO_DRAF=1 node render_video.js <spec>` (suara Microsoft). Kunci naskah dulu (cek frame + baca ulang naskah), baru render FINAL sekali tanpa `VO_DRAF`.
- Render ulang dengan teks yang sama = 0 kredit (cache `vo_cache/`). Kalau Whisper menemukan kata salah, ubah HANYA kalimat adegan itu; adegan lain tetap dari cache.
- Dilarang: tes suara/eksperimen dengan ElevenLabs, generate ulang tanpa perubahan teks, atau naskah panjang bertele-tele.
- Laporkan total "kredit ElevenLabs hari ini" (dicetak tts.py) di laporan harian.

Aturan naskah supaya pelafalan JELAS:
- Kalimat pendek (5–12 kata per adegan), bahasa lisan santai, satu ide per adegan; adegan pertama = hook pertanyaan (≤ 2 detik pertama sudah bicara).
- Angka ditulis dengan kata di `vo` ("tujuh puluh sembilan ribu"), lalu `"vo_teks"` versi tulisan untuk subtitle: token `Rp79rb{4}` = menggantikan 4 kata ucapan.
- JANGAN "H-1/H-3" di narasi (terdengar "hamil satu"): pakai "sehari sebelum", "tiga hari sebelum".
- Kata asing/merek: `tts.py` punya KAMUS pelafalan (chat→chet, RENTOP→Rentop) dan ejaan ElevenLabs otomatis (M1→"M satu", i5→"i lima"). WAJIB cek Whisper SEBELUM menjadwalkan (termasuk sebelum `sebar.py --go`). Kata baru yang terdengar aneh → tambahkan ke KAMUS.
- CTA penutup: "Yuk, chat WhatsApp sekarang!" (nomor tampil di layar, tidak dibacakan).
- WAJIB cek pelafalan: `pip install -q edge-tts faster-whisper`, lalu transkripsi audio video (model Whisper "small", bahasa id; decode audio dulu ke float32 16 kHz dengan ffmpeg, jangan kirim path mp4 langsung). Kalau ada kata yang salah dengar, ubah ejaan/kalimat dan render ulang.

**SENIN = video PRICELIST** di kedua akun TikTok (pilar sales, di luar rotasi), gaya v3: lihat `contoh/v3_price.json`. Hari lain: tiga PILAR, bergiliran per akun (hari ini Bogor & Jakarta harus beda pilar; jangan pilar yang sama 2 hari berturut-turut di satu akun):
- **seo**: adegan pertama `cari` = animasi mengetik kata kunci di kolom pencarian, lalu jawabannya. Kata kunci yang SAMA dipakai di teks layar, kalimat pertama caption, dan hashtag. Bank kata kunci: sewa laptop <kota> (harian/murah/bulanan/terdekat/tanpa deposit/untuk skripsi/untuk event/untuk kerja), rental laptop <kota>, sewa macbook <kota>, sewa laptop per hari, harga sewa laptop.
- **sales**: `hook` (pertanyaan/masalah) → `harga` (1 unit + paket) → `list` (keunggulan) → `cta`.
- **evergreen**: edukasi yang berguna walau penonton tidak menyewa: `hook` → `banding` (beli vs sewa, HP 14s vs ThinkPad, harian vs bulanan) atau `poin`/`list` (tips baterai, spek skripsi, checklist sidang/presentasi, backup file, persiapan event) → `cta`.

GAYA VIDEO v3 (DEFAULT sejak 30 Nov 2026 — kiblat pemilik: motion graphic ilustrasi @ardio.animasi): ilustrasi flat 2D dengan karakter chibi (kepala besar), latar cerita (kamar, layar HP dengan tangan, jalan + kurir, kampus/sidang, kantor, toko brand), judul hook di atas (label kecil + teks putih tebal + garis aksen), label pil bernomor, stiker komik ("LHO?!", "WOW!", "HEMAT!"), kartu info dengan angka berputar/dicoret, transisi garis kuning diagonal, musik santai + efek suara otomatis. Frame pertama = COVER (judul hook langsung tampil), otomatis diunggah sebagai thumbnail. Spec WAJIB `"versi":3`. Durasi ideal 18–25 detik (40–52 beat).

Struktur cerita (wajib): HOOK masalah/pertanyaan relatable (adegan 1, judul + stiker) → SOLUSI (chat/cari di HP) → BUKTI/MANFAAT (kurir + pil keunggulan, kampus/kantor berhasil, kartu harga) → CTA (`cta`, 8 beat).
- sales: kamar/kantor (masalah) → hp chat → jalan kurir + pil → kampus/kantor (berhasil) → info harga → cta. Contoh `contoh/v3_sales.json`.
- seo: judul = kata kunci ("Sewa laptop Jakarta harian?") → hp `cari` dengan kata kunci yang sama → info harga → jalan kurir + pil area → cta. Contoh `contoh/v3_seo.json`.
- evergreen: pertanyaan edukatif → kalender/info pembanding (nilai1 dicoret vs nilai2) → rumus/tips (judul + pil) → cta. Contoh `contoh/v3_ever.json`.
- Senin pricelist: kamar (hook "Price list minggu ini") → `daftar` (8 unit, 14 beat) → info bulanan → cta. Contoh `contoh/v3_price.json`.

Adegan v3 (`tipe`):
- `kamar` / `kantor` {judul{label,teks}, karakter[], laptop?(default true), pil[]?, pilTop?, stiker{teks,x,y,b,warna?}?, tag[{teks,x,y,b}]?}
- `hp` {layar:"chat"|"cari", chat[["kamu"|"admin","teks"]] (3 pesan), kata, hasil, produk?, judul{label,teks:""}?, stiker?}
- `jalan` {kurir:true?, karakter[]?, pil[]?, pilTop?, judul?, stiker?, tag?}
- `kampus` {judul?, karakter[]? (default mahasiswa presentasi + dosen mengangguk), stiker?}
- `info` {latar:"jalan"|"kamar", header, nilai1? (teks yang dicoret), nilai2 (angka: "79000"), satuan?, sub, produk?, karakter[]}
- `kalender` {label, atas, dari, sampai, teks}
- `daftar` {header, baris[[gambar,nama,harga]], jeda?, catatan?}
- `cta` {atas?, harga?, bawah?, pelanggan?}
- `vs` {judul{label,teks:""}, kiri{nama,sub,img?}, kanan{...}, baris[[label, teks kiri, teks kanan, unggul "k"|"n"|"="]] (3–4 baris), kesimpulan, karakter[]?}
- `spek` {judul, produk, nama, harga?, baris[[ikon cpu|ram|ssd|layar|baterai|berat|os|grafis, nilai, arti]] (3–4 baris)}
- `rekom` {judul, ikon?, header, kebutuhan[3 teks], unit[[gambar, nama, spek, harga]] (1–3 unit, unit pertama = rekomendasi utama)}
Karakter: {peran: mahasiswa|mahasiswi|pekerja|dosen|admin|kurir|bapak, ekspresi: senyum|senang|kaget|sedih|datar, pose: diam|dadah|hore|pegang|tunjuk, x?, s?, flip?, angguk?, nangis?}. Judul maks ±6 kata (kapital otomatis), teks pil maks ±5 kata. Ganti `seed` tiap video. Gaya lama v2 (pastel) hanya jika `"versi":2`.

Langkah: tulis `out/<tgl>/vid_<akun>.json` → `node render_video.js out/<tgl>/vid_<akun>.json` (±2 menit) → BUKA `vid_<akun>_cover.jpg` (cover: judul terbaca, tidak terpotong) dan `vid_<akun>_cek.jpg` (1 frame per adegan: lengan/stiker tidak menutup wajah, teks tidak menabrak) dan cek teks tidak terpotong/tumpang tindih, harga & WA benar → caption `out/<tgl>/tt_<akun>.txt` (200–450 karakter, kalimat pertama memuat kata kunci, harga dari daftar fakta, "Chat WA 0821-7798-4041", 4–5 hashtag huruf kecil termasuk #sewalaptop<kota> + #fyp) → `python3 tiktok.py --akun <akun> --video out/<tgl>/vid_<akun>.mp4 --caption out/<tgl>/tt_<akun>.txt --tanggal <besok> --tag <pilar>:<topik-singkat> --go` (tag dipakai riwayat.py untuk rotasi pilar).
Jika render video gagal total, cadangannya foto: `--png out/<tgl>/<akunIG>.png` (laporkan ke pemilik).

## ANIMASI VARIATIF SEMUA AKUN (Shinta 1 Jan 2027) — Reels IG untuk 7 akun IG lain (brands.json > reels)
Tiap akun IG sekarang juga dapat 1 Reels animasi per hari (jam di brands.json > reels: techpora.id 12:00, bogor 18:30, bekasii 19:00, jogjaa 19:30, bandungg 20:00, depokk 20:30, jakarta.co 21:00). Tujuannya sales + evergreen + SEO + perbandingan sekaligus.
- **SATU NASKAH, BANYAK AKUN (hemat kredit):** naskah video TikTok Bogor dipakai untuk Reels grup `rentop` + `laptora`, naskah TikTok Jakarta untuk grup `techpora`. `python3 sebar.py --spec <spec> --caption <txt> --tanggal <besok> --tag <pilar>:<topik>:<format> --grup rentop --go` (ulang untuk `laptora`, `techpora`). Tema, logo, dan kota otomatis per akun; `{kota}`, `{brand}`, `{hashtag}` di spec/caption diganti otomatis. `vo` JANGAN memuat `{kota}` → suara diambil dari cache (0 kredit ElevenLabs untuk akun ke-2 dst).
- **FORMAT EDUKASI BARU (wajib dipakai minimal 3× seminggu, bergantian):**
  - `vs` = perbandingan 2 hal (Core i3 vs Ryzen 3, Air vs Pro, harian vs bulanan, ThinkPad vs VivoBook). Contoh `contoh/variasi/vs_i3_ryzen3.json`.
  - `spek` = arti spesifikasi satu unit (CPU/RAM/SSD/layar/baterai/berat → artinya untuk pemakai). Dipakai di contoh yang sama.
  - `rekom` = "laptop yang cocok untuk ..." (anak arsitek, DKV, akuntansi, programmer, content creator, admin kantor, guru, event): checklist kebutuhan → unit dari katalog. Contoh `contoh/variasi/rekom_arsitek.json`.
  - Bank topik: bedanya i3/i5/Ryzen, RAM 8GB cukup untuk apa, SSD vs HDD, laptop untuk AutoCAD/SketchUp, untuk Canva/Photoshop, untuk coding, untuk ujian online, untuk Zoom/meeting, spesifikasi minimal skripsi, MacBook vs Windows, HP 14s vs ThinkPad.
  - JUJUR: unit & spek HANYA dari brands.json > harga (tidak ada unit Ryzen 3 dan laptop gaming di katalog; pengetahuan umum boleh, tapi yang ditawarkan hanya unit yang ada). Pekerjaan berat (render 3D, game) → "chat dulu, admin bantu cek", jangan janji lancar.

## Threads (percakapan) — brands.json > threads
| Akun | Brand | Kota | Jam |
|---|---|---|---|
| @sewalaptopbogor | RENTOP | Bogor | 10:30 |
| @sewalaptopbekasii | RENTOP | Bekasi | 11:30 |
| @sewalaptopbandungg | RENTOP | Bandung | 12:30 |
| @sewalaptopcikarang | RENTOP | Cikarang | 13:00 |
| @renttop.id | RENTOP | Jakarta | 17:30 |
Tujuannya MEMANCING OBROLAN, bukan iklan. Format per akun: 1 postingan utama + 2 balasan berantai (file `out/<tgl>/threads.json`, lihat contoh).
- Utama (maks 480 karakter): pertanyaan terbuka/relatable yang gampang dijawab: polling A/B/C, "tim X atau tim Y?", "pernah nggak…", "jujur aja…", cerita singkat, opini ringan yang tidak menyinggung. Bahasa santai (gue/aku/kalian boleh), maks 1 emoji. Tanpa hashtag & link di postingan utama.
- Balasan 1: insight/tips berguna yang memperkaya diskusi (bukan jualan).
- Balasan 2 (terakhir): sambungkan ke layanan secara halus + harga dari daftar fakta + "WA 0821-7798-4041" (WA hanya di sini) + WAJIB 1 TAUTAN techpora.id yang nyambung dengan topik (Shinta, 20 Des 2026: Threads cepat terindeks Google, jadi tiap thread menyumbang tautan ke halaman uang/artikel). Ambil dari daftar "TAUTAN THREADS" di bawah, tiap akun beda tautan per hari, rotasi supaya semua halaman kebagian dalam seminggu. Tulis URL lengkap https://techpora.id/... tanpa singkatan.
- TAUTAN THREADS (pilih yang paling nyambung): halaman uang — /sewa-laptop-jakarta, /harga-sewa-laptop, /sewa-laptop-harian-jakarta, /sewa-laptop-jakarta-bulanan, /sewa-laptop-jakarta-pribadi, /sewa-laptop-mahasiswa-jakarta, /sewa-laptop-skripsi, /sewa-laptop-ujian-online, /sewa-laptop-kantor, /sewa-laptop-event-jakarta, /sewa-macbook, /sewa-printer-jakarta, /sewa-proyektor-jakarta, halaman kota (/sewa-laptop-bogor, /sewa-laptop-bekasi, /sewa-laptop-bandung, /sewa-laptop-depok, /sewa-laptop-tangerang, /sewa-laptop-jogja); atau artikel blog terbaru yang topiknya sama (ambil slug dari https://techpora.id/sitemap.xml, hanya URL /blog/ yang ada di sitemap). Minimal 3 dari 5 akun menautkan halaman uang, sisanya boleh artikel.
- Topik tiap akun BERBEDA dan relevan dengan kotanya (kampus, kawasan industri, kantor, event). Jangan ulang topik 14 hari terakhir (`python3 riwayat.py`). Hindari politik, SARA, dan topik sensitif.
- Bank ide (variasikan): umur laptop & perawatan; beli vs sewa; momen laptop ngadat; onboarding karyawan; skripsi & sidang; WFH vs WFO; laptop pinjaman; persiapan event/seminar; baterai & charger; aplikasi wajib kerja/kuliah; MacBook vs Windows untuk kerja; backup file; tips presentasi; ujian online; kerja di kafe.
- VOLUME (Shinta, 20 Des 2026: perbanyak Threads): tiap akun 2 thread/hari. Thread siang = `out/<tgl>/threads.json`, thread malam = `out/<tgl>/threads_malam.json` dengan topik & tautan BERBEDA dari thread siang.
- `python3 threads.py out/<tgl>/threads.json --tanggal <besok> --go` lalu `python3 threads.py out/<tgl>/threads_malam.json --tanggal <besok> --slot malam --go`

## Layout yang tersedia (engine.html)
`hero` (kota + stiker harga) · `produk` (1 unit + paket harian/mingguan/bulanan) · `pricelist` (tabel 8 laptop otomatis) · `persona` (mahasiswa/freelancer/kantor) · `siapkerja` (panel samping) · `hariini` (latar gelap, 3 laptop) · `angka` (event 20–50+ unit) · `tips` (3–4 langkah/checklist edukasi) · `kenapa` (4 kartu alasan).
Contoh spec lengkap ada di folder `contoh/`. Kata di antara `*bintang*` = warna aksen brand.

Rotasi: setiap akun jangan memakai layout yang sama dengan 4 postingan autofeed terakhirnya (lihat `python3 riwayat.py`), dan dalam satu hari 6 akun minimal memakai 4 layout berbeda. Ganti unit unggulan dan sudut pesan (mahasiswa/skripsi, kerja/WFH, event, bulanan hemat, harga, cara sewa, perawatan). **HARI PRICELIST = setiap SENIN** (permintaan pemilik 16 Nov 2026): hari Senin keenam akun IG WAJIB memakai layout `pricelist` (tabel otomatis 8 laptop; variasikan `kecil`, `judul`, `sub`, `produk`, dan caption per akun, sebut kotanya), dan di hari lain layout `pricelist` TIDAK dipakai. Judul tiap akun BEDA (jangan copy-paste antar akun), sebut kota akun bila pas.

## Langkah setiap sesi
0. **PENINGKATAN HARIAN (WAJIB, baca PERBAIKAN.md):** sebelum membuat konten besok, kerjakan 1 peningkatan VISUAL + 1 peningkatan MATERI di repo clone (`~/techpora-src/social/autofeed/`), uji dengan render contoh, catat di Log PERBAIKAN.md, lalu salin ke `~/autofeed/` dan pakai untuk konten besok. Simpan: `cd ~/techpora-src && git add social/autofeed && git commit -m "Autofeed: <ringkas perbaikan>" && git push origin HEAD:claude/techpora-reels-video-concept-j3m9ht` (hanya folder social/autofeed, jangan ke main). Kalau push gagal, tetap lanjutkan konten dan laporkan.
1. Siapkan alat (sekali per sesi):
   `mkdir -p ~/autofeed && cd ~/autofeed && curl -sfL <URL_TOOLKIT> | tar -xz`
   Pastikan `node -e "require('playwright')"` jalan (Chromium sudah terpasang di container). `pip install -q pillow numpy soundfile edge-tts faster-whisper` (musik, voice over, dan cek pelafalan video TikTok).
2. `python3 riwayat.py` → lihat layout terakhir & hari kosong. Target = BESOK (WIB). Akun yang besok sudah terisi: lewati.
3. Untuk tiap akun yang kosong, tulis `out/<tanggal>/<username>.json` (spec) dan `out/<tanggal>/<username>.txt` (caption).
4. Render: `node render.js out/<tanggal>/*.json` lalu BUKA setiap PNG (Read) dan cek: teks tidak terpotong/tumpang tindih, logo jelas, harga sesuai daftar, tidak ada typo, kota benar. Perbaiki spec & render ulang bila perlu.
5. Caption (Bahasa Indonesia, 500–1.000 karakter, beda tiap akun): kalimat pembuka yang relevan dengan gambar → 2–3 kalimat isi yang berguna (bukan pengulangan teks gambar) → CTA "Chat WhatsApp 0821-7798-4041 (https://wa.me/6282177984041)" → baris kosong → 4–6 hashtag (2 hashtag kota dari brands.json + yang relevan). Tanpa emoji berlebihan (maks 3).
6. Jadwalkan tiap akun: `python3 jadwal.py --akun <u> --png <png> --caption <txt> --tanggal <besok> --tag <layout>:<unit> --go`
   (jam default dari brands.json; skrip menolak jika slot hari itu sudah terisi).
7. Setelah IG terjadwal: buat 2 video TikTok (lihat bagian TikTok) dan 5 Threads (lihat bagian Threads) untuk tanggal yang sama.
8. Buat kolase 6 gambar IG (PIL, 3×2) dan kirim ke pemilik lewat SendUserFile + ringkasan singkat: akun IG (jam, judul, unit), 2 TikTok (jam), dan kalimat utama 5 Threads. Sebutkan pemilik bisa membatalkan dari dashboard Repliz sebelum jam tayang.
9. Cek juga jadwal kemarin & hari ini: kalau ada status `failed`/`error` di akun-akun ini, laporkan dan jadwalkan ulang bila masih masuk akal.

Jangan memposting ke akun di luar brands.json, jangan menghapus jadwal selain yang dihapus `bersih.py` (status success di akun kita), jangan mengubah harga/WA tanpa persetujuan pemilik.
