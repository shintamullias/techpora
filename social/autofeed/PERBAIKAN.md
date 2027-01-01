# Peningkatan harian (WAJIB setiap sesi)

Permintaan pemilik (30 Nov 2026): konten setiap hari harus lebih baik, lebih smooth, dan lebih inovatif dari segi VISUAL dan MATERI. Setiap sesi harian WAJIB menyelesaikan minimal:
- **1 peningkatan VISUAL** pada toolkit (engine.html untuk feed IG, video3.html untuk video TikTok, musik.py), dan
- **1 peningkatan MATERI** (ide/format/hook/topik baru, gaya caption, struktur cerita, atau bank kata kunci),
lalu langsung dipakai di konten besok.

## Aturan aman
1. Kerjakan perubahan kecil dan terukur (maks ±60 menit kerja). Jangan merombak total; tambahkan atau haluskan.
2. Gaya inti tetap: feed IG clean ala @transgo.id; video TikTok v3 ilustrasi flat + karakter chibi ala @ardio.animasi; warna & logo brand, WA 0821-7798-4041, harga resmi. Spec lama harus tetap bisa dirender (jangan mengganti nama field yang sudah dipakai; field baru harus opsional dengan default).
3. Uji sebelum dipakai: render ulang minimal 1 contoh di `contoh/` yang terdampak (`node render.js` / `node render_video.js`), BUKA hasilnya, bandingkan dengan sebelumnya. Kalau hasilnya lebih jelek atau error, batalkan perubahan itu (git checkout file) dan coba ide lain.
4. Catat di bagian **Log** di bawah (tanggal, visual apa, materi apa, file yang diubah, hasil uji), dan centang item backlog yang selesai. Tambahkan 1–2 ide baru ke backlog setiap hari.
5. Simpan: commit HANYA folder `social/autofeed/` ke branch `claude/techpora-reels-video-concept-j3m9ht` lalu push (lihat RUTINITAS langkah 0). Jangan menyentuh file website di luar folder itu, jangan push ke `main`.
6. Sebut peningkatan hari itu dalam laporan ke pemilik (1–2 kalimat + contoh gambar/video yang memakainya).

## Backlog ide VISUAL (ambil yang paling berdampak dulu)
- [ ] Mulut karakter bergerak (buka-tutup) saat ada chat/teks muncul, supaya terasa "ngomong".
- [ ] Karakter berjalan masuk/keluar frame (kaki melangkah), bukan hanya muncul dari bawah.
- [ ] Kamera pan/zoom antar bagian adegan (mis. dari wajah ke laptop) dan parallax latar (awan, gedung bergerak beda kecepatan).
- [ ] Latar baru: kos-kosan, kafe/coworking, venue seminar/event, ruang ujian online, lobby kantor, stasiun KRL.
- [ ] Kurir naik motor dengan roda berputar + asap kecil; kotak paket dibuka memperlihatkan laptop.
- [ ] Transisi variasi: zoom-through layar laptop/HP, iris circle, swipe kertas; pilih acak per video.
- [ ] Teks subtitle kecil di bawah judul (narasi tertulis) untuk penonton tanpa suara.
- [ ] Partikel kecil: konfeti saat "berhasil", tetes keringat saat panik, tanda "!" di atas kepala.
- [ ] Variasi warna kulit/rambut/hijab & baju karakter supaya tidak monoton (masih flat & rapi).
- [ ] Feed IG: layout carousel 3–5 slide (tips, perbandingan, checklist) dengan gaya yang sama; layout testimoni/rating untuk Techpora; layout "unit of the week".
- [ ] Musik: 3–4 variasi gaya santai (lo-fi, ukulele, funky) dipilih per pilar; efek suara lebih halus (volume & panning).

## Backlog ide MATERI
- [ ] Seri bersambung "Hari-hari anak skripsi" (episode 1, 2, 3...) dengan karakter tetap.
- [ ] Format "POV:" dan "Tim A vs Tim B" untuk TikTok; "mitos vs fakta" sewa laptop.
- [ ] Kalender momen: UTS/UAS, wisuda, CPNS, Harbolnas, akhir tahun, Ramadan, libur sekolah — cek tanggal lewat WebSearch sebelum dipakai.
- [ ] Bank hook relatable per persona (mahasiswa, freelancer, EO, HR/onboarding, guru/ujian online, UMKM).
- [ ] Bank kata kunci SEO per kota dari pencarian nyata (Google autocomplete lewat WebSearch) — catat di sini kata kunci yang sudah dipakai.
- [ ] Caption: variasi pembuka (pertanyaan, angka, cerita 1 kalimat), CTA yang tidak selalu sama, maks 3 emoji.
- [ ] Threads: format polling A/B/C, "jujur aja...", cerita mini; balas pola diskusi yang paling ramai (lihat komentar bila bisa dibaca).

## Kata kunci SEO yang sudah dipakai
- sewa laptop bogor harian, sewa laptop bogor tanpa deposit, sewa laptop jakarta harian, sewa laptop jakarta bulanan

## Log
- 2026-11-30 — VISUAL: video TikTok v3 (ilustrasi flat + karakter chibi, cover hook, pil bernomor, stiker komik, kartu info, kalender, transisi garis kuning, musik santai + efek suara, cover otomatis jadi thumbnail). MATERI: struktur cerita hook → solusi → bukti → CTA per pilar; video pricelist Senin versi papan harga toko. File: video3.html, musik.py, render_video.js, tiktok.py, contoh/v3_*.json. Uji: 4 contoh dirender & dicek.
- 2026-12-03: TikTok kini memakai VOICE OVER neural (tts.py, suara Gadis/Ardi) + subtitle kata per kata dengan sorotan kata aktif + ducking musik. Pelafalan diverifikasi dengan Whisper: "chat" harus dieja "chet", hindari "H-1" di narasi. Ide berikut: variasi suara per pilar (Ardi untuk SEO/evergreen), intonasi lebih ekspresif di hook.
- 2026-12-07: Akun baru @techpora.macbook (feed + Reels harian, tema `mac`, harga_mac M1–M5, playbook MACBOOK.md). jadwal.py mendukung CAROUSEL (beberapa --png); slot feed dan video dihitung terpisah. Pricelist ≤6 baris otomatis lebih besar + baris ikon keunggulan. Kartu CTA video bisa diatur per akun (ctaAtas/ctaHarga/ctaBawah). Voice over pindah ke ElevenLabs "jessica" (multilingual v2) dengan cadangan Microsoft; "M1" dieja "M satu" untuk ElevenLabs, subtitle tetap "M1".
- 2026-12-07: Hemat kredit ElevenLabs: model flash v2.5 (½ kredit, lolos Whisper), cache per kalimat (render ulang 0 kredit), batas 380 karakter/video & 1.200/hari, mode draf gratis VO_DRAF=1.
- 2027-01-01 (sesi pemilik): `bersih.py` hapus jadwal Repliz yang sudah tayang (465 dihapus, riwayat disimpan di riwayat_log.jsonl & dibaca riwayat.py); TikTok Jakarta pakai tema video oren (`temaVideo`); adegan video baru `vs`, `spek`, `rekom` (+ karakter presenter); Reels IG untuk 7 akun IG lain + `sebar.py` (satu naskah banyak akun, VO dari cache); stiker "UPDATE HARGA <tanggal>" di pricelist + aturan Senin MacBook bertanggal; ejaan ElevenLabs i5 → "i lima".
- 2027-01-01: 2 akun TikTok baru dari Repliz (@sewalaptopjogjaaa LAPTORA 13:00, @sewalaptopbandung0 RENTOP 14:00) masuk brands.json > tiktok; videonya memakai naskah TikTok Bogor via sebar.py --akun.
