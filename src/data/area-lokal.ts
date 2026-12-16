/**
 * Konten lokal unik per halaman area — tujuannya supaya tiap halaman area punya isi
 * yang berbeda (bukan templat ganti nama kota) dan layak diindeks Google.
 * Aturan: hanya fakta umum yang bisa diverifikasi + fakta layanan Techpora di areas.ts.
 * Jangan menulis estimasi waktu/ongkir pasti; selalu "dikonfirmasi admin".
 */
export type AreaLokal = {
  panduan: { h: string; p: string }[];
  faq: { q: string; a: string }[];
};

export const areaLokal: Record<string, AreaLokal> = {
  "sewa-laptop-jakarta-timur": {
    panduan: [
      { h: "Kenapa Jakarta Timur paling cepat dilayani", p: "Gudang dan titik ambil Techpora ada di Rawamangun, Pulogadung, jadi wilayah Jakarta Timur adalah area terdekat kami. Penyewa di Rawamangun, Pulomas, Utan Kayu, dan Jatinegara biasanya memilih ambil sendiri karena jaraknya dekat, sementara pelanggan di Cakung, Duren Sawit, Cipayung, atau Ciracas lebih sering minta diantar. Kedekatan ini membuat Jakarta Timur cocok untuk kebutuhan mendadak: laptop rusak menjelang presentasi, tambahan unit untuk pelatihan kantor di kawasan industri, atau sewa harian untuk ujian di kampus sekitar Rawamangun dan Cawang." },
      { h: "Siapa yang biasanya menyewa di Jakarta Timur", p: "Profil penyewa di Jakarta Timur cukup beragam. Mahasiswa UNJ dan UKI banyak menyewa saat skripsi, sidang, atau ujian berbasis komputer. Perusahaan di Kawasan Industri Pulogadung dan sekitarnya menyewa untuk staf baru, audit, atau pelatihan. Panitia acara di gedung pertemuan Jatinegara dan Cawang menyewa beberapa unit sekaligus bersama proyektor. Untuk kebutuhan lebih dari satu hari, paket mingguan biasanya lebih hemat daripada mengulang sewa harian." },
    ],
    faq: [
      { q: "Bisa ambil laptop langsung di Rawamangun?", a: "Bisa. Kirim jadwal lewat WhatsApp dulu supaya unit disiapkan dan dicek sebelum kamu datang." },
      { q: "Daerah Jakarta Timur mana saja yang bisa diantar?", a: "Seluruh Jakarta Timur, termasuk Cakung, Duren Sawit, Cipayung, Ciracas, dan Kramat Jati. Biaya antar dihitung sesuai jarak dan dikonfirmasi admin." },
      { q: "Ada laptop untuk kebutuhan kantor di Pulogadung?", a: "Ada, mulai ThinkPad sampai Acer Aspire 5 i5, dengan invoice dan kwitansi resmi untuk perusahaan." },
    ],
  },
  "sewa-laptop-rawamangun": {
    panduan: [
      { h: "Ambil langsung di titik kami", p: "Rawamangun adalah basis operasional Techpora, di Jl. R. Mangun Muka Raya, Pulogadung. Bagi warga sekitar Jl. Pemuda, Balai Pustaka, Jl. Pramuka, atau kawasan Velodrome, cara tercepat adalah ambil sendiri: kamu bisa melihat unit, mencoba keyboard dan layar, lalu langsung membawanya pulang. Proses serah terima mencakup pengecekan kondisi bersama dan foto unit, sehingga saat pengembalian tidak ada salah paham soal kondisi barang." },
      { h: "Cocok untuk mahasiswa dan pekerja di sekitar", p: "Kampus UNJ Rawamangun berada sangat dekat, sehingga banyak mahasiswa menyewa untuk tugas akhir, ujian, atau mengganti laptop yang sedang diservis. Pekerja kantoran dan pelaku UMKM di sekitar Arion Mall dan Jl. Pemuda juga sering menyewa laptop harian untuk rapat klien atau pekerjaan lepas yang butuh spesifikasi lebih tinggi, seperti MacBook untuk desain. Karena jaraknya dekat, perpanjangan sewa atau tukar unit pun bisa dilakukan lebih fleksibel." },
    ],
    faq: [
      { q: "Perlu janjian dulu sebelum datang?", a: "Sebaiknya ya. Chat WhatsApp dengan tanggal dan jam ambil supaya unit sudah dicek dan siap." },
      { q: "Bisa tukar unit kalau ternyata kurang cocok?", a: "Bisa, selama unit lain tersedia. Selisih harga mengikuti tarif unit pengganti." },
      { q: "Dekat dari UNJ?", a: "Ya, titik ambil kami berada di kawasan Rawamangun yang sama dengan kampus UNJ." },
    ],
  },
  "sewa-laptop-pulogadung": {
    panduan: [
      { h: "Untuk kawasan industri dan perkantoran", p: "Pulogadung dikenal dengan Kawasan Industri Pulogadung (JIEP) yang berisi banyak pabrik dan kantor operasional. Kebutuhan laptop di sini sering berupa unit tambahan untuk staf administrasi musiman, tim audit, pelatihan karyawan, atau pengganti laptop kantor yang sedang diperbaiki. Techpora berbasis di Pulogadung, sehingga unit bisa diantar ke kawasan industri atau diambil langsung oleh perwakilan perusahaan." },
      { h: "Dokumen rapi untuk keperluan perusahaan", p: "Setiap sewa dilengkapi invoice dan kwitansi bernomor dari sistem kami, ditambah berita acara serah terima dan pengembalian. Dokumen ini memudahkan bagian keuangan dan pengadaan saat memproses biaya sewa. Untuk kebutuhan beberapa unit dengan spesifikasi seragam, sampaikan jumlah dan durasinya lewat WhatsApp agar admin bisa menyiapkan penawaran dan jadwal antar." },
    ],
    faq: [
      { q: "Bisa sewa beberapa unit sekaligus untuk pelatihan?", a: "Bisa. Sampaikan jumlah unit, tanggal, dan lokasi; admin akan mengecek ketersediaan unit yang setara." },
      { q: "Apakah ada invoice resmi?", a: "Ada. Invoice dan kwitansi bernomor serta berita acara serah terima diterbitkan dari sistem Techpora." },
      { q: "Bisa diantar ke Terminal Pulogadung atau Pulomas?", a: "Bisa, termasuk area Pulomas dan Jl. Bekasi Raya. Biaya antar dikonfirmasi admin sesuai jarak." },
    ],
  },
  "sewa-laptop-cempaka-putih": {
    panduan: [
      { h: "Tetangga dekat Rawamangun", p: "Cempaka Putih berbatasan langsung dengan Rawamangun dan Pulomas, sehingga termasuk area yang mudah dijangkau dari titik kami. Warga sekitar Jl. Letjen Suprapto, Cempaka Mas, dan Jl. Ahmad Yani bisa memilih ambil sendiri atau diantar. Kawasan ini banyak dihuni pekerja kantoran dan keluarga, sehingga kebutuhan yang sering muncul adalah laptop untuk anak sekolah daring, kerja dari rumah, atau presentasi mendadak." },
      { h: "Laptop untuk kerja dan kesehatan", p: "Di sekitar Cempaka Putih terdapat fasilitas kesehatan dan kantor layanan, sehingga cukup sering ada kebutuhan laptop sementara untuk administrasi, pelatihan, atau seminar internal. Untuk acara semacam ini, laptop bisa disewa bersama proyektor dan printer agar semua perangkat datang dalam satu kali antar. Pilih durasi harian untuk acara singkat atau mingguan bila kegiatan berlangsung beberapa hari." },
    ],
    faq: [
      { q: "Berapa lama antar ke Cempaka Putih?", a: "Karena dekat dengan Rawamangun, pengantaran biasanya cepat; jam pastinya dikonfirmasi admin sesuai antrean." },
      { q: "Bisa sewa laptop sekaligus proyektor?", a: "Bisa. Proyektor Epson dan ViewSonic tersedia dan bisa diantar bersamaan." },
      { q: "Cocok untuk anak sekolah daring?", a: "Cocok. HP 14s atau ThinkPad sudah cukup untuk kelas online, tugas, dan aplikasi dasar." },
    ],
  },
  "sewa-laptop-matraman": {
    panduan: [
      { h: "Jalur cepat ke Salemba dan Pramuka", p: "Matraman terletak di antara Rawamangun dan Salemba, dilalui Jl. Matraman Raya dan Jl. Pramuka, serta dekat Stasiun Pondok Jati. Posisi ini membuat pengantaran dari Rawamangun relatif singkat. Mahasiswa yang berkuliah di sekitar Salemba, pekerja di koridor Pramuka, dan pemilik usaha kecil di Berlan sering memanfaatkan sewa harian ketika laptop pribadi bermasalah atau butuh perangkat tambahan." },
      { h: "Pilih unit sesuai pekerjaan", p: "Untuk mengetik, kelas online, dan spreadsheet, HP 14s atau ThinkPad sudah memadai. Untuk desain grafis, edit video ringan, atau presentasi yang menuntut tampilan rapi, MacBook Air M1 atau Acer Aspire 5 i5 lebih nyaman dipakai. Ceritakan kebutuhanmu lewat WhatsApp, admin akan menyarankan unit yang paling pas agar kamu tidak membayar spesifikasi yang tidak terpakai." },
    ],
    faq: [
      { q: "Bisa diantar ke dekat Stasiun Pondok Jati?", a: "Bisa, termasuk area Berlan dan Jl. Matraman Raya. Biaya antar menyesuaikan jarak." },
      { q: "Ada laptop untuk desain?", a: "Ada MacBook Air M1, MacBook Pro M1, dan Acer Aspire 5 i5." },
      { q: "Bisa sewa satu hari saja?", a: "Bisa, sewa dihitung per 24 jam sejak unit diterima." },
    ],
  },
  "sewa-laptop-jakarta-selatan": {
    panduan: [
      { h: "Koridor kantor dan kreatif", p: "Jakarta Selatan memadukan pusat bisnis seperti SCBD, Sudirman, dan TB Simatupang dengan kawasan kreatif di Kemang dan Blok M. Permintaan laptop di sini banyak datang dari agensi, startup, dan pekerja lepas yang butuh MacBook untuk desain, editing, atau presentasi klien. Pengantaran ke gedung perkantoran biasanya diatur ke lobi atau resepsionis sesuai kebijakan gedung, jadi sampaikan detail lokasi saat memesan." },
      { h: "Sewa untuk acara di Senayan dan sekitarnya", p: "Kawasan Senayan sering menjadi lokasi pameran, seminar, dan konferensi. Panitia biasanya membutuhkan beberapa laptop untuk registrasi peserta, operator presentasi, atau booth pameran. Sewa beberapa unit sekaligus bersama proyektor membuat koordinasi lebih mudah karena semua perangkat datang dari satu penyedia dan dicek sebelum diserahkan. Pesan lebih awal untuk tanggal acara besar agar unit terjamin tersedia." },
    ],
    faq: [
      { q: "Bisa antar ke gedung kantor di SCBD atau Sudirman?", a: "Bisa. Sertakan nama gedung dan aturan penerimaan barang; biaya antar dikonfirmasi admin." },
      { q: "MacBook tersedia untuk sewa harian?", a: "Tersedia MacBook Air M1, MacBook Pro M1, dan MacBook Neo, mulai harian." },
      { q: "Bisa sewa untuk pameran di Senayan?", a: "Bisa, termasuk beberapa unit laptop dan proyektor sekaligus." },
    ],
  },
  "sewa-laptop-jakarta-barat": {
    panduan: [
      { h: "Dari Grogol sampai Kalideres", p: "Jakarta Barat mencakup kawasan kampus dan pusat belanja di Grogol, perkantoran dan hunian di Kebon Jeruk, hingga area Puri Indah dan Kalideres. Mahasiswa di sekitar Grogol sering menyewa untuk tugas, ujian, dan sidang, sedangkan pekerja di Kebon Jeruk dan Puri menyewa untuk proyek sementara atau perangkat cadangan. Karena jaraknya lebih jauh dari Rawamangun, pesanan sebaiknya dikirim lebih awal agar jadwal antar bisa diatur." },
      { h: "Sewa mingguan lebih masuk akal", p: "Untuk wilayah yang cukup jauh dari titik kami, banyak penyewa memilih durasi mingguan atau bulanan supaya biaya antar tidak berulang. Untuk sewa minimal mingguan di area Jakarta, ongkir antar gratis, sehingga total biayanya sering lebih ringan daripada sewa harian berkali-kali. Admin bisa membantu menghitung pilihan paling hemat berdasarkan tanggal pakai yang kamu butuhkan." },
    ],
    faq: [
      { q: "Ongkir ke Jakarta Barat berapa?", a: "Dihitung sesuai jarak dan dikonfirmasi admin; gratis untuk sewa minimal mingguan di area Jakarta." },
      { q: "Bisa diantar ke kos di sekitar Grogol?", a: "Bisa. Kirim alamat lengkap dan patokan saat memesan." },
      { q: "Apakah bisa perpanjang tanpa mengembalikan unit dulu?", a: "Bisa, cukup konfirmasi lewat WhatsApp sebelum masa sewa berakhir." },
    ],
  },
  "sewa-laptop-jakarta-utara": {
    panduan: [
      { h: "Kawasan pameran dan bisnis", p: "Jakarta Utara memiliki beberapa lokasi acara besar seperti JIExpo Kemayoran dan kawasan PIK, serta pusat bisnis di Kelapa Gading, Sunter, dan Pluit. Kebutuhan laptop di sini kerap terkait pameran, pelatihan, dan kantor operasional distribusi. Untuk acara pameran, panitia biasanya memerlukan laptop di booth, alat registrasi, dan proyektor untuk presentasi produk." },
      { h: "Kelapa Gading dekat dari Rawamangun", p: "Di antara wilayah Jakarta Utara, Kelapa Gading dan Sunter termasuk yang paling dekat dari Rawamangun, sehingga pengantaran ke sana relatif lebih cepat. Untuk Pluit, Muara Karang, atau PIK yang lebih jauh, sebaiknya pesan sehari sebelumnya. Sampaikan jam pemakaian dan lokasi persis, misalnya nama hall atau nomor booth, supaya pengantaran tepat waktu." },
    ],
    faq: [
      { q: "Bisa antar ke JIExpo Kemayoran saat pameran?", a: "Bisa. Sertakan nama hall atau nomor booth dan jam loading." },
      { q: "Kelapa Gading bisa diantar hari yang sama?", a: "Sering bisa karena dekat dari Rawamangun, tergantung stok dan antrean; konfirmasi ke admin." },
      { q: "Ada paket untuk beberapa unit?", a: "Ada, sampaikan jumlah unit dan durasinya untuk penawaran." },
    ],
  },
  "sewa-laptop-jakarta-pusat": {
    panduan: [
      { h: "Perkantoran Thamrin, Menteng, dan Cikini", p: "Jakarta Pusat dipenuhi kantor pemerintahan, perusahaan, dan hotel di koridor Sudirman–Thamrin serta Menteng. Banyak kebutuhan sewa di sini berupa laptop untuk rapat, pelatihan, rombongan dinas yang datang dari luar kota, atau tamu yang lupa membawa perangkat. Pengantaran ke hotel dan gedung perkantoran bisa diatur, dan unit dilengkapi charger sehingga langsung siap dipakai." },
      { h: "Laptop untuk tamu dan peserta acara", p: "Hotel dan gedung pertemuan di Jakarta Pusat sering menjadi lokasi seminar dan workshop. Penyelenggara dapat menyewa laptop untuk pembicara, operator, atau peserta, sekaligus proyektor untuk ruang acara. Senen dan Tanah Abang yang padat aktivitas niaga juga kerap membutuhkan laptop sementara untuk administrasi toko atau pencatatan stok saat musim ramai." },
    ],
    faq: [
      { q: "Bisa antar ke hotel di Jakarta Pusat?", a: "Bisa. Sertakan nama hotel, nama tamu, dan nomor kamar atau lobi penerimaan." },
      { q: "Unit sudah ada aplikasi kantor?", a: "Unit sudah terpasang OS dan aplikasi dasar; kebutuhan aplikasi khusus bisa ditanyakan saat memesan." },
      { q: "Bisa sewa untuk rombongan dinas beberapa hari?", a: "Bisa, pilih durasi harian atau mingguan sesuai jadwal kegiatan." },
    ],
  },
  "sewa-laptop-tangerang": {
    panduan: [
      { h: "BSD, Alam Sutera, dan Gading Serpong", p: "Tangerang, khususnya BSD, Alam Sutera, dan Gading Serpong, berkembang sebagai kawasan hunian, kampus, dan pusat acara. Kampus seperti UMN dan Prasmul, serta lokasi pameran besar di BSD, membuat kebutuhan laptop di sini cukup tinggi, mulai dari mahasiswa hingga panitia acara. Karena jaraknya cukup jauh dari Rawamangun, pengantaran perlu dijadwalkan lebih awal." },
      { h: "Rencanakan durasi agar hemat", p: "Untuk Tangerang, durasi mingguan atau bulanan biasanya lebih efisien dibanding harian karena biaya antar tidak perlu berulang. Pekerja yang menunggu laptop kantor baru, mahasiswa yang mengerjakan proyek akhir, atau keluarga yang butuh laptop untuk sekolah daring sering memilih paket bulanan. Tanyakan admin untuk simulasi biaya sesuai lama pemakaian dan lokasi persismu." },
    ],
    faq: [
      { q: "Techpora melayani BSD dan Alam Sutera?", a: "Ya, pengantaran ke area Tangerang termasuk BSD dan Alam Sutera dengan biaya sesuai jarak." },
      { q: "Bisa sewa untuk acara di BSD?", a: "Bisa. Sampaikan nama venue, jam loading, dan jumlah unit." },
      { q: "Mana lebih hemat, harian atau bulanan?", a: "Untuk pemakaian lebih dari seminggu, mingguan atau bulanan hampir selalu lebih hemat." },
    ],
  },
  "sewa-laptop-bekasi": {
    panduan: [
      { h: "Bekasi Kota sampai kawasan industri", p: "Bekasi mencakup area hunian dan komersial seperti Summarecon Bekasi, Harapan Indah, Grand Galaxy, dan Kemang Pratama, hingga kawasan industri Jababeka dan MM2100 di arah Cikarang. Dari Rawamangun, Bekasi Kota relatif mudah dijangkau lewat Jl. Bekasi Raya atau tol. Kebutuhan umum di sini adalah laptop untuk karyawan pabrik dan kantor, pelatihan, serta keluarga yang sekolah dan bekerja dari rumah." },
      { h: "Untuk perusahaan di Jababeka dan MM2100", p: "Perusahaan di kawasan industri sering membutuhkan laptop sementara untuk staf baru, audit, atau proyek implementasi sistem. Sewa bulanan memberi biaya yang jelas tanpa harus membeli aset, dan setiap transaksi disertai invoice serta kwitansi resmi. Untuk lokasi yang lebih jauh seperti Cikarang, jadwalkan pengantaran lebih awal dan sertakan prosedur masuk kawasan bila ada." },
    ],
    faq: [
      { q: "Bisa antar ke Summarecon atau Harapan Indah?", a: "Bisa. Biaya antar dihitung sesuai jarak dan dikonfirmasi admin." },
      { q: "Melayani kawasan Jababeka dan MM2100?", a: "Bisa diatur, sampaikan alamat pabrik/kantor dan prosedur masuk kawasan." },
      { q: "Ada sewa bulanan untuk karyawan?", a: "Ada, dengan invoice dan kwitansi resmi untuk perusahaan." },
    ],
  },
  "sewa-laptop-depok": {
    panduan: [
      { h: "Kota kampus: UI, Gunadarma, PNJ", p: "Depok dikenal sebagai kota kampus dengan Universitas Indonesia, Universitas Gunadarma, dan Politeknik Negeri Jakarta di sekitar Margonda dan Beji. Banyak mahasiswa menyewa laptop menjelang ujian, praktikum, skripsi, atau ketika laptop pribadi rusak di tengah semester. Kos-kosan di sekitar Margonda dan Kukusan termasuk lokasi pengantaran yang sering kami layani." },
      { h: "Sewa untuk masa skripsi", p: "Masa pengerjaan skripsi biasanya berlangsung berminggu-minggu, sehingga paket bulanan lebih hemat daripada sewa harian berulang. Pilih HP 14s atau ThinkPad untuk menulis dan olah data ringan, atau Acer Aspire 5 i5 dan MacBook bila perlu aplikasi yang lebih berat. Simpan file skripsi di cloud atau flashdisk pribadi supaya tetap aman setelah unit dikembalikan." },
    ],
    faq: [
      { q: "Bisa antar ke kos dekat UI atau Gunadarma?", a: "Bisa. Kirim alamat kos dan patokan; biaya antar sesuai jarak." },
      { q: "Ada paket untuk skripsi?", a: "Paket mingguan dan bulanan cocok untuk masa skripsi dan lebih hemat dari harian." },
      { q: "Bisa sewa mendadak untuk ujian besok?", a: "Bisa selama stok tersedia; chat secepatnya agar jadwal antar bisa diatur." },
    ],
  },
  "sewa-laptop-bogor": {
    panduan: [
      { h: "Dari Stasiun Bogor sampai Sentul", p: "Bogor mencakup pusat kota di sekitar Stasiun Bogor, Baranangsiang, dan Jl. Pajajaran, kampus IPB Dramaga, hingga Cibinong dan Sentul. Kebutuhan laptop di sini datang dari mahasiswa IPB, pekerja yang tinggal di Bogor dan bekerja jarak jauh, serta penyelenggara acara dan pelatihan di hotel atau convention center di kawasan Sentul. Sampaikan lokasi persis karena jarak antarwilayah di Bogor cukup bervariasi." },
      { h: "Workation dan pelatihan di Bogor", p: "Bogor populer sebagai lokasi retret, rapat kerja, dan pelatihan perusahaan di villa atau hotel. Untuk kegiatan seperti ini, laptop dan proyektor bisa disewa bersamaan agar sesi presentasi berjalan lancar. Pilih durasi sesuai lama acara, dan konfirmasi jadwal pengantaran serta penjemputan dengan admin sebelum hari kegiatan." },
    ],
    faq: [
      { q: "Bisa ambil dekat Stasiun Bogor?", a: "Detail titik ambil dan pengantaran di Bogor dikonfirmasi admin lewat WhatsApp sesuai jadwalmu." },
      { q: "Melayani IPB Dramaga?", a: "Bisa diatur, sampaikan alamat dan jadwal pemakaian." },
      { q: "Bisa sewa proyektor untuk rapat kerja di Sentul?", a: "Bisa, laptop dan proyektor dapat disewa bersamaan." },
    ],
  },
  "sewa-laptop-bandung": {
    panduan: [
      { h: "Titik ambil di sekitar Stasiun Bandung", p: "Untuk Bandung, patokan layanan Techpora adalah Stasiun Bandung. Kamu bisa ambil sendiri di titik sekitar stasiun, cocok bagi yang baru tiba dengan kereta dari Jakarta, atau minta diantar di area Bandung. Unit yang tersedia di Bandung adalah HP 14s, Lenovo ThinkPad, ASUS VivoBook, dan Acer Aspire 5, jadi pastikan pilihan unitmu sesuai daftar ini saat memesan." },
      { h: "Mahasiswa dan pekerja remote", p: "Bandung memiliki banyak kampus seperti ITB, Unpad, dan Telkom University, serta komunitas pekerja kreatif di sekitar Dago dan Dipatiukur. Kebutuhan sewa yang sering muncul adalah laptop untuk ujian, tugas akhir, hackathon, atau kerja jarak jauh selama tinggal sementara di Bandung. Untuk pemakaian lebih dari seminggu, paket mingguan atau bulanan biasanya lebih hemat." },
    ],
    faq: [
      { q: "Unit apa saja yang tersedia di Bandung?", a: "HP 14s, Lenovo ThinkPad, ASUS VivoBook, dan Acer Aspire 5." },
      { q: "Bisa ambil di dekat Stasiun Bandung?", a: "Bisa, titik ambil berada di sekitar Stasiun Bandung; jadwal dikonfirmasi admin." },
      { q: "Bisa diantar ke Dago atau Dipatiukur?", a: "Bisa, pengantaran di area Bandung dengan biaya sesuai jarak." },
    ],
  },
  "sewa-laptop-jogja": {
    panduan: [
      { h: "Unit ready di pusat kota Yogyakarta", p: "Di Jogja, unit Techpora tersedia di pusat kota dan mudah dijangkau dari Malioboro, Tugu, serta kawasan kampus UGM dan UNY. Kamu bisa ambil sendiri atau minta diantar di area Yogyakarta. Pilihan unit di Jogja meliputi HP 14s, Lenovo ThinkPad, ASUS VivoBook, MacBook Air M1, dan MacBook Pro M1, sehingga cocok untuk kebutuhan kuliah maupun kerja kreatif." },
      { h: "Workation, kuliah, dan kreator", p: "Jogja banyak dipilih untuk workation dan tinggal sementara, sehingga sewa laptop menjadi solusi bagi yang tidak ingin membawa perangkat kantor dalam perjalanan. Mahasiswa di sekitar UGM, UNY, dan Condongcatur sering menyewa untuk ujian dan tugas akhir, sementara kreator dan desainer memilih MacBook untuk editing. Sampaikan tanggal datang dan pulang agar durasi sewa pas dengan jadwal perjalananmu." },
    ],
    faq: [
      { q: "Ada MacBook di Jogja?", a: "Ada, MacBook Air M1 dan MacBook Pro M1." },
      { q: "Bisa diantar ke penginapan di Prawirotaman atau Malioboro?", a: "Bisa, pengantaran di area Yogyakarta dengan biaya sesuai jarak." },
      { q: "Cocok untuk workation seminggu?", a: "Cocok, paket mingguan biasanya lebih hemat daripada sewa harian." },
    ],
  },
};
