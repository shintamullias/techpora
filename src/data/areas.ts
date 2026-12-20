// Data area layanan — konten unik per halaman untuk SEO lokal.
// Setiap area memiliki framing/urutan/highlight yang berbeda, bukan copy-paste.

export type AreaProduct = {
  name: string;
  category: "Laptop" | "Printer" | "Proyektor";
  specs?: string;
  daily: string;
  weekly: string;
  monthly: string;
  featured?: boolean;
};

export type AreaData = {
  slug: string; // full URL path, e.g. "sewa-laptop-jakarta-selatan"
  area: string; // "Jakarta Selatan"
  areaShort: string; // "Jaksel"
  title: string;
  metaDescription: string;
  keywords: string;
  h1: string;
  intro: string; // 2–3 paragraf unik
  highlights: { title: string; desc: string }[]; // 3–4 poin lokal
  landmarks: string[]; // kawasan/kampus/kantor yang biasa dilayani
  units: AreaProduct[]; // subset unit yang paling relevan
  eta: string; // estimasi pengiriman
  useCases: string[]; // 3-4 use case dominan di area itu
};

const laptops: Record<string, AreaProduct> = {
  hp14s: { name: "HP 14s", category: "Laptop", specs: "AMD A9 · 8GB · SSD 512GB + HDD 1TB", daily: "Rp79.000", weekly: "Rp450.000", monthly: "Rp1.400.000", featured: true },
  thinkpad: { name: "Lenovo ThinkPad", category: "Laptop", specs: "i3 · 8GB · SSD 256GB", daily: "Rp100.000", weekly: "Rp650.000", monthly: "Rp1.500.000" },
  vivobook: { name: "ASUS VivoBook", category: "Laptop", specs: "i3 · 8GB · SSD 256GB", daily: "Rp135.000", weekly: "Rp850.000", monthly: "Rp2.000.000" },
  redmibook: { name: "RedmiBook 15", category: "Laptop", specs: "i3 · 8GB · SSD 256GB", daily: "Rp135.000", weekly: "Rp850.000", monthly: "Rp2.000.000" },
  acer: { name: "Acer Aspire 5", category: "Laptop", specs: "i5 · 8GB · SSD 256GB", daily: "Rp175.000", weekly: "Rp1.100.000", monthly: "Rp3.000.000" },
  macbook: { name: "MacBook Air M1", category: "Laptop", specs: "M1 · 8GB · SSD 256GB", daily: "Rp250.000", weekly: "Rp1.500.000", monthly: "Rp4.500.000", featured: true },
  macbookPro: { name: "MacBook Pro M1", category: "Laptop", specs: "M1 · 8GB · SSD 256GB", daily: "Rp250.000", weekly: "Rp1.500.000", monthly: "Rp4.500.000" },
  epsonPrinter: { name: "Epson L3210", category: "Printer", specs: "Print · Scan · Copy", daily: "Rp100.000", weekly: "Rp500.000", monthly: "Rp1.500.000" },
  hpPrinter: { name: "HP Smart Tank 215", category: "Printer", specs: "Print · Scan · Copy", daily: "Rp125.000", weekly: "Rp650.000", monthly: "Rp2.000.000" },
  viewsonic: { name: "ViewSonic SP3", category: "Proyektor", specs: "Portable · HD", daily: "Rp150.000", weekly: "Rp850.000", monthly: "Rp2.500.000" },
  epsonProj: { name: "Epson EB-E600", category: "Proyektor", specs: "3LCD · 3500 Lumens", daily: "Rp200.000", weekly: "Rp1.200.000", monthly: "Rp3.500.000" },
};

export const areas: AreaData[] = [
  {
    slug: "sewa-laptop-jakarta-selatan",
    area: "Jakarta Selatan",
    areaShort: "Jaksel",
    title: "Sewa Laptop Jakarta Selatan Mulai Rp49rb, MacBook Ready",
    metaDescription:
      "Sewa laptop Jakarta Selatan harian, mingguan, bulanan. MacBook, ThinkPad, VivoBook siap kirim ke Kemang, Senayan, Pondok Indah, TB Simatupang. Fast response WA.",
    keywords: "sewa laptop jakarta selatan, rental laptop jaksel, sewa macbook jakarta selatan, sewa laptop kemang, sewa laptop senayan, sewa laptop pondok indah",
    h1: "Sewa Laptop Jakarta Selatan — Techpora",
    intro:
      "Butuh sewa laptop di area Jakarta Selatan? Techpora melayani pengiriman laptop, printer, dan proyektor ke kawasan Kemang, Senayan, SCBD, Pondok Indah, Cilandak, hingga TB Simatupang. Cocok untuk startup di co-working, meeting di kantor Sudirman-Senayan, atau kebutuhan pribadi mahasiswa area Blok M dan sekitarnya. Unit yang paling dicari di Jaksel: MacBook Air M1 dan Acer Aspire 5 (i5) — banyak dipakai untuk kerja remote dan presentasi klien.",
    highlights: [
      { title: "Cepat ke SCBD & Sudirman", desc: "Pengiriman kilat ke gedung perkantoran di sekitar Sudirman, SCBD, dan Senayan." },
      { title: "Bulanan Favorit di Jaksel", desc: "Sewa bulanan MacBook & i5 populer untuk freelancer dan pekerja hybrid di area co-working Kemang." },
      { title: "Unit Premium Ready", desc: "MacBook Air M1 stok banyak — cocok untuk meeting klien tanpa khawatir tampilan." },
    ],
    landmarks: ["Kemang", "Senayan", "SCBD", "Sudirman", "Pondok Indah", "Cilandak", "TB Simatupang", "Blok M", "Fatmawati"],
    eta: "Estimasi tiba 1–3 jam sesuai jarak dari Rawamangun.",
    useCases: [
      "Kerja remote / hybrid di co-working Kemang & SCBD",
      "Presentasi klien di kantor Sudirman-Senayan",
      "Mahasiswa Universitas Pancasila, Al-Azhar, London School",
      "Event / seminar di hotel kawasan Senayan & Kuningan",
    ],
    units: [laptops.macbook, laptops.macbookPro, laptops.acer, laptops.vivobook, laptops.thinkpad, laptops.epsonProj],
  },
  {
    slug: "sewa-laptop-jakarta-timur",
    area: "Jakarta Timur",
    areaShort: "Jaktim",
    title: "Sewa Laptop Jakarta Timur Mulai Rp49rb/Hari | Techpora",
    metaDescription:
      "Solusi rental laptop murah dan cepat di Jakarta Timur. Basis di Rawamangun, ambil langsung tanpa ongkir atau kirim <1 jam. Mulai Rp49rb/hari (paket bulanan), tanpa deposit.",
    keywords: "sewa laptop jakarta timur, rental laptop jakarta timur, solusi rental laptop murah dan cepat, sewa laptop rawamangun, rental laptop jaktim, sewa laptop cakung, sewa laptop pulogadung, sewa laptop duren sawit",
    h1: "Sewa & Rental Laptop Jakarta Timur",
    intro:
      "Techpora adalah solusi rental laptop murah dan cepat untuk warga Jakarta Timur. Kami berbasis di Rawamangun, jadi pengambilan langsung di sini paling praktis dan tanpa ongkir. Kami rutin melayani area Rawamangun, Cawang, Cakung, Pulogadung, Duren Sawit, Kampung Melayu, hingga Jatinegara. Banyak mahasiswa UNJ, UKI, dan STIE Trisakti yang sewa harian untuk sidang dan tugas kuliah — dan kantor-kantor di Kawasan Industri Pulogadung sewa mingguan untuk kebutuhan staff temporary.",
    highlights: [
      { title: "Ambil Sendiri di Rawamangun", desc: "Hemat ongkir. Alamat toko: Jl. R. Mangun Muka Raya, siap sambut kapan pun jam operasional." },
      { title: "Dekat Kampus UNJ", desc: "Mahasiswa UNJ tinggal jalan kaki. Sewa harian ThinkPad & VivoBook paling laris untuk skripsi." },
      { title: "Kirim Kilat", desc: "Pengiriman ke area Jaktim biasanya di bawah 1 jam." },
    ],
    landmarks: ["Rawamangun", "Cawang", "Cakung", "Pulogadung", "Duren Sawit", "Kampung Melayu", "Jatinegara", "UNJ", "UKI Cawang"],
    eta: "Ambil sendiri di Rawamangun (0 ongkir) atau kirim < 1 jam.",
    useCases: [
      "Sidang & skripsi mahasiswa UNJ, UKI, STIE Trisakti",
      "Kantor Kawasan Industri Pulogadung (staff temporary)",
      "Event kecil-menengah di venue Jaktim",
      "Kebutuhan harian keluarga (belajar anak, kerja WFH)",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.redmibook, laptops.acer, laptops.epsonPrinter],
  },
  {
    slug: "sewa-laptop-jakarta-barat",
    area: "Jakarta Barat",
    areaShort: "Jakbar",
    title: "Sewa Laptop Jakarta Barat Mulai Rp49rb/Hari | Techpora",
    metaDescription:
      "Sewa laptop Jakarta Barat harian & bulanan. Kirim ke Grogol, Kebon Jeruk, Puri Indah, Kalideres, Taman Anggrek. Cocok untuk mahasiswa Untar, Binus, Trisakti.",
    keywords: "sewa laptop jakarta barat, rental laptop jakbar, sewa laptop grogol, sewa laptop puri indah, sewa laptop binus, sewa laptop untar",
    h1: "Sewa Laptop Jakarta Barat — Techpora",
    intro:
      "Untuk area Jakarta Barat, Techpora menjangkau Grogol, Kebon Jeruk, Puri Indah, Kalideres, Taman Anggrek, hingga Meruya. Area ini punya banyak permintaan dari mahasiswa Untar, Binus, dan Trisakti untuk sewa bulanan — jauh lebih hemat dari beli laptop baru. Selain itu, banyak agency dan startup kecil di area Green Ville-Kebon Jeruk yang sewa 3–5 unit untuk staff proyek jangka pendek.",
    highlights: [
      { title: "Sewa Bulanan Hemat", desc: "Mahasiswa Binus/Untar/Trisakti banyak yang ambil paket bulanan untuk semesteran." },
      { title: "Bundle untuk Agency", desc: "Sewa 3–5 unit sekaligus untuk tim proyek jangka pendek — harga bisa dibicarakan." },
      { title: "Kirim ke Mall Area", desc: "Pengiriman ke tenant di Taman Anggrek, Central Park, atau Puri Indah Mall bisa diatur." },
    ],
    landmarks: ["Grogol", "Kebon Jeruk", "Puri Indah", "Kalideres", "Taman Anggrek", "Central Park", "Meruya", "Green Ville"],
    eta: "Estimasi pengiriman 2–4 jam ke area Jakarta Barat.",
    useCases: [
      "Mahasiswa Untar, Binus, Trisakti — sewa semesteran",
      "Startup / agency Kebon Jeruk — tim proyek",
      "Kerja freelance di co-working area Puri",
      "Kebutuhan tenant mall (event booth, launching)",
    ],
    units: [laptops.vivobook, laptops.redmibook, laptops.thinkpad, laptops.macbook, laptops.macbookPro, laptops.viewsonic],
  },
  {
    slug: "sewa-laptop-jakarta-utara",
    area: "Jakarta Utara",
    areaShort: "Jakut",
    title: "Sewa Laptop Jakarta Utara Mulai Rp49rb/Hari | Techpora",
    metaDescription:
      "Sewa laptop Jakarta Utara untuk event MICE, pameran, dan kantor. Kirim ke PIK, Kelapa Gading, Sunter, Ancol, Pluit. Paket bulk untuk event tersedia.",
    keywords: "sewa laptop jakarta utara, rental laptop jakut, sewa laptop kelapa gading, sewa laptop pik, sewa laptop pluit, sewa laptop event ancol",
    h1: "Sewa Laptop Jakarta Utara — Techpora",
    intro:
      "Jakarta Utara adalah kawasan MICE (Meeting, Incentive, Convention, Exhibition) — dan Techpora sudah biasa melayani sewa laptop volume banyak untuk event di JIExpo Kemayoran, Ancol, hingga ICE PIK. Selain itu, kami juga sering kirim unit ke perkantoran di Sunter, Kelapa Gading, dan Pluit untuk kebutuhan training staff atau mengganti laptop rusak dadakan. Untuk perorangan di Jakarta Utara yang butuh laptop harian atau bulanan — mahasiswa, freelancer, atau pekerja remote — kami juga melayani dengan syarat cukup dokumen tanpa deposit uang. Meski basis kami di Rawamangun, pengiriman ke Jakarta Utara dijadwalkan dengan baik supaya unit sampai tepat waktu, terutama untuk event yang tidak bisa ditunda.",
    highlights: [
      { title: "Ready untuk Event Besar", desc: "Sewa 20–50+ unit sekaligus untuk registrasi event, booth, dan pameran di JIExpo/Ancol/ICE PIK." },
      { title: "Antar-Jemput di Venue", desc: "Tim kami antar sekaligus jemput di lokasi acara, hemat waktu panitia." },
      { title: "Unit Seragam", desc: "Untuk event, semua unit spek seragam — tampilan booth rapi dan profesional." },
      { title: "Juga Melayani Perorangan", desc: "Bukan cuma event — mahasiswa, freelancer, dan kantor kecil di Jakut juga kami layani, tanpa deposit." },
    ],
    landmarks: ["Kelapa Gading", "Sunter", "PIK", "Pluit", "Ancol", "JIExpo Kemayoran", "Muara Karang", "Kemayoran", "ICE PIK", "Penjaringan"],
    eta: "Pengiriman event bisa dijadwalkan H-1. Standar 2–3 jam ke area Jakarta Utara.",
    useCases: [
      "Event & pameran di JIExpo, Ancol, ICE PIK",
      "Training kantor di Sunter & Kelapa Gading",
      "Booth registrasi (bulk 20–50 unit)",
      "Replace laptop rusak dadakan di kantor Pluit",
      "Kebutuhan perorangan: mahasiswa, freelancer, WFH",
    ],
    units: [laptops.vivobook, laptops.thinkpad, laptops.redmibook, laptops.acer, laptops.epsonProj, laptops.viewsonic],
  },
  {
    slug: "sewa-laptop-jakarta-pusat",
    area: "Jakarta Pusat",
    areaShort: "Jakpus",
    title: "Sewa Laptop Jakarta Pusat Mulai Rp49rb/Hari | Techpora",
    metaDescription:
      "Sewa laptop Jakarta Pusat untuk kantor Sudirman-Thamrin, hotel Menteng, dan venue seminar Kemayoran. Fast response, unit siap pakai, invoice tersedia.",
    keywords: "sewa laptop jakarta pusat, rental laptop jakpus, sewa laptop sudirman, sewa laptop thamrin, sewa laptop menteng, sewa laptop kemayoran",
    h1: "Sewa Laptop Jakarta Pusat — Techpora",
    intro:
      "Jakarta Pusat adalah jantung perkantoran & venue seminar Jakarta. Techpora rutin melayani sewa laptop untuk kantor pusat perusahaan di Sudirman-Thamrin, seminar di hotel kawasan Menteng, hingga event di kawasan Kemayoran. Kalau butuh invoice untuk klaim ke kantor, tinggal request — kami siapkan dokumen sesuai kebutuhan corporate.",
    highlights: [
      { title: "Invoice Corporate", desc: "Butuh dokumen untuk reimburse kantor? Kami siapkan invoice resmi." },
      { title: "Meeting-Ready", desc: "MacBook Air & Acer i5 populer untuk presentasi ke direksi & klien." },
      { title: "Cepat ke Hotel", desc: "Kirim langsung ke concierge hotel Menteng/Thamrin untuk speaker seminar." },
    ],
    landmarks: ["Sudirman", "Thamrin", "Menteng", "Kemayoran", "Cikini", "Tanah Abang", "Senen"],
    eta: "Estimasi tiba 1–3 jam ke area perkantoran Jakpus.",
    useCases: [
      "Kantor pusat Sudirman-Thamrin (staff & meeting)",
      "Speaker seminar di hotel Menteng",
      "Event conference di JCC & Balai Kartini",
      "Media & agency kawasan Kebon Sirih",
    ],
    units: [laptops.macbook, laptops.macbookPro, laptops.acer, laptops.vivobook, laptops.thinkpad, laptops.epsonProj],
  },
  {
    slug: "sewa-laptop-tangerang",
    area: "Tangerang",
    areaShort: "Tangerang",
    title: "Sewa Laptop Tangerang & BSD Mulai Rp49rb/Hari",
    metaDescription:
      "Sewa laptop Tangerang harian & bulanan. Kirim ke BSD, Alam Sutera, Karawaci, Gading Serpong, Bintaro. Cocok untuk mahasiswa Prasmul, UMN, SGU.",
    keywords: "sewa laptop tangerang, rental laptop bsd, sewa laptop alam sutera, sewa laptop karawaci, sewa laptop umn, sewa laptop prasmul",
    h1: "Sewa Laptop Tangerang — Techpora",
    intro:
      "Kawasan Tangerang (BSD, Alam Sutera, Karawaci, Gading Serpong, Bintaro) berkembang pesat sebagai hub pendidikan & tech startup. Techpora melayani mahasiswa Prasmul, UMN, SGU, hingga Binus BSD yang butuh sewa laptop bulanan untuk kuliah — dan startup di The Breeze / QBig BSD yang butuh unit tambahan untuk hackathon atau bootcamp.",
    highlights: [
      { title: "Favorit Mahasiswa BSD", desc: "Sewa bulanan Acer Aspire 5 & VivoBook untuk mahasiswa UMN, Prasmul, SGU." },
      { title: "Tech Startup Friendly", desc: "Startup di The Breeze BSD sering sewa 5–10 unit untuk sprint/bootcamp." },
      { title: "Free Shipping Bulanan", desc: "Sewa minimal mingguan ke Tangerang gratis ongkir." },
    ],
    landmarks: ["BSD", "Alam Sutera", "Karawaci", "Gading Serpong", "Bintaro", "The Breeze", "QBig", "UMN", "Prasmul"],
    eta: "Pengiriman ke Tangerang biasanya 2–4 jam.",
    useCases: [
      "Mahasiswa UMN, Prasmul, SGU, Binus BSD",
      "Tech startup — sprint & hackathon",
      "Bootcamp coding di co-working BSD",
      "Kantor kawasan Karawaci Office Park",
    ],
    units: [laptops.acer, laptops.vivobook, laptops.macbook, laptops.macbookPro, laptops.thinkpad, laptops.epsonProj],
  },
  {
    slug: "sewa-laptop-bekasi",
    area: "Bekasi",
    areaShort: "Bekasi",
    title: "Sewa Laptop Bekasi Mulai Rp49rb/Hari, Bisa Diantar",
    metaDescription:
      "Sewa laptop Bekasi untuk training kantor & kebutuhan bulanan. Kirim ke Bekasi Kota, Summarecon, Harapan Indah, Grand Galaxy. Fast response WhatsApp.",
    keywords: "sewa laptop bekasi, rental laptop bekasi, sewa laptop summarecon bekasi, sewa laptop harapan indah, sewa laptop training bekasi",
    h1: "Sewa Laptop Bekasi — Techpora",
    intro:
      "Bekasi banyak dihuni pekerja pabrik & kantor kawasan industri (MM2100, Jababeka, Cikarang) — dan Techpora rutin melayani sewa laptop untuk training staff HRD, sertifikasi ISO, hingga audit tahunan. Untuk warga Summarecon Bekasi, Harapan Indah, dan Grand Galaxy, sewa harian juga banyak untuk kebutuhan freelance & anak kuliah remote.",
    highlights: [
      { title: "Training HRD & Audit", desc: "Sewa 10–30 unit untuk training staff perusahaan kawasan industri Bekasi." },
      { title: "Pengiriman Cikarang", desc: "Melayani hingga Cikarang & MM2100 dengan jadwal H-1." },
      { title: "Paket Bulanan Populer", desc: "Warga Summarecon & Harapan Indah banyak ambil bulanan untuk WFH." },
    ],
    landmarks: ["Bekasi Kota", "Summarecon Bekasi", "Harapan Indah", "Grand Galaxy", "Kemang Pratama", "Jababeka", "Cikarang", "MM2100"],
    eta: "Estimasi pengiriman 3–5 jam. Untuk Cikarang bisa dijadwalkan H-1.",
    useCases: [
      "Training kantor kawasan industri (MM2100, Jababeka)",
      "Audit tahunan & sertifikasi ISO",
      "Warga Summarecon/Harapan Indah untuk WFH",
      "Mahasiswa Kalbis, Bina Nusantara Bekasi",
    ],
    units: [laptops.thinkpad, laptops.vivobook, laptops.acer, laptops.redmibook, laptops.epsonPrinter],
  },
  {
    slug: "sewa-laptop-depok",
    area: "Depok",
    areaShort: "Depok",
    title: "Sewa Laptop Depok Mulai Rp49rb/Hari — Dekat UI & Margonda",
    metaDescription:
      "Sewa laptop Depok untuk mahasiswa UI, Gunadarma, dan kebutuhan skripsi. Harian & bulanan. Kirim ke Margonda, Beji, Cinere, Cimanggis, Sawangan.",
    keywords: "sewa laptop depok, rental laptop depok, sewa laptop margonda, sewa laptop ui, sewa laptop skripsi depok, sewa laptop gunadarma",
    h1: "Sewa Laptop Depok — Techpora",
    intro:
      "Depok adalah kota mahasiswa — dan Techpora sudah lama jadi andalan mahasiswa UI, Gunadarma, dan Politeknik Negeri Jakarta untuk sewa laptop skripsi, sidang, dan tugas akhir. Yang paling laris di sini: sewa bulanan ASUS VivoBook / Acer Aspire 5 untuk 1–3 bulan menuju wisuda. Kami juga melayani area Beji, Cinere, Cimanggis, hingga Sawangan.",
    highlights: [
      { title: "#1 untuk Skripsi", desc: "Paket bulanan i5 laris untuk mahasiswa yang lagi ngerjain revisi & sidang." },
      { title: "Antar ke Kos Margonda", desc: "Kirim langsung ke kos-kosan sekitar UI & Gunadarma." },
      { title: "Refund Cepat", desc: "Selesai sidang, unit tinggal dibalikin — jaminan diproses cepat." },
    ],
    landmarks: ["Margonda", "UI Depok", "Gunadarma", "Beji", "Cinere", "Cimanggis", "Sawangan", "PNJ"],
    eta: "Pengiriman ke Depok 2–4 jam. Bisa antar langsung ke kos.",
    useCases: [
      "Mahasiswa UI, Gunadarma, PNJ — skripsi & sidang",
      "Tugas akhir & TA (bulanan)",
      "Anak SMA les online (harian/mingguan)",
      "Freelance mahasiswa Depok",
    ],
    units: [laptops.vivobook, laptops.acer, laptops.thinkpad, laptops.redmibook, laptops.macbook, laptops.macbookPro],
  },
  {
    slug: "sewa-laptop-rawamangun",
    area: "Rawamangun",
    areaShort: "Rawamangun",
    title: "Sewa Laptop Rawamangun Mulai Rp49rb — Ambil Langsung",
    metaDescription:
      "Sewa & rental laptop Rawamangun, Jakarta Timur. Basis toko di Jl. R. Mangun Muka Raya — ambil langsung tanpa ongkir, mulai Rp49rb/hari (paket bulanan), tanpa deposit.",
    keywords: "sewa laptop rawamangun, rental laptop rawamangun, sewa laptop dekat unj, rental laptop pulogadung, sewa laptop jakarta timur, sewa laptop harian rawamangun",
    h1: "Sewa & Rental Laptop di Rawamangun",
    intro:
      "Rawamangun adalah rumah Techpora. Toko kami ada di Jl. R. Mangun Muka Raya, jadi buat warga Rawamangun ini sewa laptop paling dekat yang bisa diambil langsung tanpa ongkir sepeser pun. Tidak perlu menunggu pengiriman, tidak perlu menyeberang kota — cukup mampir, cek unitnya sendiri, dan bawa pulang hari itu juga. Kawasan ini padat kampus dan kantor: mahasiswa UNJ yang kosnya di sekitar Pemuda dan Balai Pustaka sering sewa harian untuk sidang, sementara kantor di Kawasan Industri Pulogadung yang bersebelahan kerap sewa mingguan untuk staff tambahan. Karena kami benar-benar berada di sini, respons dan serah terimanya jauh lebih cepat dibanding penyedia yang basisnya di luar Jakarta Timur.",
    highlights: [
      { title: "Toko di Rawamangun", desc: "Jl. R. Mangun Muka Raya. Ambil langsung, nol ongkir, cek unit di tempat sebelum bawa pulang." },
      { title: "Jalan Kaki dari Kos UNJ", desc: "Mahasiswa di sekitar Pemuda, Balai Pustaka, dan Pramuka tinggal jalan kaki atau sekali naik ojek." },
      { title: "Buka Sampai Malam", desc: "Laptop bermasalah menjelang sidang besok pagi? Chat malam ini, unit bisa siap." },
    ],
    landmarks: ["Jl. Pemuda", "Balai Pustaka", "Jl. Pramuka", "Arion Mall", "UNJ", "Velodrome Rawamangun", "Kawasan Industri Pulogadung", "Sunan Giri"],
    eta: "Ambil sendiri di toko (0 ongkir) atau kirim ke sekitar Rawamangun dalam hitungan menit.",
    useCases: [
      "Mahasiswa UNJ untuk sidang skripsi & tugas kuliah",
      "Kantor & pabrik Kawasan Industri Pulogadung",
      "Warga Rawamangun untuk kebutuhan mendadak",
      "Acara & pelatihan di venue sekitar Rawamangun",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.acer, laptops.epsonPrinter, laptops.viewsonic],
  },
  {
    slug: "sewa-laptop-event-jakarta",
    area: "Event Jakarta",
    areaShort: "Event",
    title: "Sewa Laptop Event Jakarta, Banyak Unit — Mulai Rp49rb",
    metaDescription:
      "Sewa laptop untuk event di Jakarta: seminar, workshop, ujian serentak, pameran, hingga lomba. Unit seragam, siap antar ke venue, mulai Rp49rb/hari (paket bulanan).",
    keywords: "sewa laptop event jakarta, rental laptop seminar, sewa laptop workshop jakarta, sewa laptop ujian serentak, rental laptop pameran jakarta, sewa laptop lomba",
    h1: "Sewa Laptop untuk Event di Jakarta",
    intro:
      "Event punya kebutuhan yang berbeda dari sewa perorangan: jumlahnya banyak, waktunya ketat, dan tidak ada ruang untuk unit yang bermasalah di tengah acara. Techpora melayani kebutuhan laptop untuk seminar, workshop, pelatihan, ujian serentak, pameran, hingga lomba di berbagai venue Jakarta. Kami paham bahwa untuk panitia, yang paling menentukan bukan sekadar harga, melainkan kepastian: unit datang tepat waktu, jumlahnya sesuai, dan siap dipakai begitu tiba. Karena itu setiap unit kami cek sebelum diserahkan, dan untuk pesanan beberapa unit kami usahakan spesifikasi yang seragam supaya pengalaman peserta konsisten. Sampaikan tanggal, jumlah, dan jenis acaramu, dan kami bantu susun kebutuhannya.",
    highlights: [
      { title: "Unit Seragam", desc: "Untuk beberapa unit, kami usahakan spesifikasi setara supaya semua peserta dapat pengalaman sama." },
      { title: "Antar ke Venue", desc: "Diantar dan disiapkan di lokasi acara, sudah dicek berfungsi sebelum peserta datang." },
      { title: "Booking Jauh Hari", desc: "Amankan tanggal event-mu lebih awal supaya jumlah unit terjamin, terutama untuk acara besar." },
    ],
    landmarks: ["Hotel & convention", "Kampus", "Co-working space", "Gedung pelatihan", "Balai pertemuan", "Kantor"],
    eta: "Diantar ke venue sesuai jadwal acara. Untuk jumlah banyak, koordinasi H-beberapa hari.",
    useCases: [
      "Seminar, workshop, dan pelatihan perusahaan",
      "Ujian serentak & asesmen berbasis komputer",
      "Pameran, expo, dan booth interaktif",
      "Lomba, hackathon, dan kompetisi",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.redmibook, laptops.acer, laptops.epsonProj],
  },
  {
    slug: "sewa-laptop-ujian-online",
    area: "Ujian Online Jakarta",
    areaShort: "Ujian Online",
    title: "Sewa Laptop untuk Ujian Online & Psikotes — Mulai Rp49rb",
    metaDescription:
      "Sewa laptop untuk ujian online, psikotes rekrutmen, tes sertifikasi, dan tryout dari rumah. Webcam & mic siap, dicek sebelum diserahkan. Mulai Rp49rb/hari (paket bulanan).",
    keywords: "sewa laptop ujian online, sewa laptop psikotes online, sewa laptop tes online, sewa laptop cpns, sewa laptop tryout, rental laptop ujian jakarta",
    h1: "Sewa Laptop untuk Ujian Online, Psikotes & Tes Sertifikasi",
    intro:
      "Banyak tahap seleksi sekarang dikerjakan dari rumah: psikotes dan tes kemampuan dari perusahaan, wawancara video, ujian kampus daring, sampai tes sertifikasi dengan pengawas online. Masalahnya, sistem ujian seperti ini biasanya meminta kamera dan mikrofon yang berfungsi, browser versi terbaru, serta koneksi yang stabil selama satu sampai beberapa jam penuh, dan tidak semua orang punya laptop yang memenuhi syarat itu tepat di hari H. Menyewa untuk satu atau dua hari sering jauh lebih masuk akal daripada membeli. Unit Techpora kami cek dulu sebelum diserahkan, termasuk kamera, mikrofon, baterai, dan Wi-Fi, supaya kamu bisa fokus ke soal, bukan ke perangkat. Saran kami: ambil unit sehari sebelum ujian, jalankan tes sistem (system check) dari penyelenggara, dan latih satu sesi simulasi. Untuk ujian yang wajib dikerjakan di lokasi resmi dengan komputer penyelenggara, laptop sewaan tetap berguna untuk latihan dan tryout di rumah.",
    highlights: [
      { title: "Webcam & Mic Dicek", desc: "Kamera, mikrofon, dan speaker diuji sebelum unit diserahkan — syarat utama ujian dengan pengawas online." },
      { title: "Sewa 1 Hari Cukup", desc: "Ambil sehari sebelum ujian untuk tes sistem, kembalikan setelah selesai. Tidak perlu beli laptop baru." },
      { title: "Baterai & Charger Lengkap", desc: "Unit lengkap dengan charger supaya aman untuk ujian berdurasi panjang." },
    ],
    landmarks: ["Psikotes rekrutmen", "Ujian kampus daring", "Tes sertifikasi online", "Wawancara video", "Tryout CPNS & UTBK", "Tes bahasa online"],
    eta: "Ambil sendiri di Rawamangun atau diantar ke area Jakarta (biaya sesuai jarak). Sarankan ambil H-1 ujian.",
    useCases: [
      "Psikotes & tes kemampuan rekrutmen perusahaan dari rumah",
      "Ujian kampus daring dan tes dengan pengawas online",
      "Tryout & latihan soal CPNS, PPPK, atau UTBK",
      "Wawancara kerja lewat video call",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.acer, laptops.macbook],
  },
  {
    slug: "sewa-laptop-skripsi",
    area: "Skripsi & Sidang Jakarta",
    areaShort: "Skripsi",
    title: "Sewa Laptop untuk Skripsi & Sidang — Harian/Bulanan",
    metaDescription:
      "Laptop rusak menjelang deadline skripsi? Sewa laptop harian, mingguan, atau bulanan untuk olah data, revisi, dan sidang. Tersedia proyektor. Mulai Rp49rb/hari (paket bulanan).",
    keywords: "sewa laptop untuk skripsi, sewa laptop skripsi jakarta, sewa laptop sidang, rental laptop mahasiswa skripsi, sewa laptop olah data spss, sewa laptop bulanan mahasiswa",
    h1: "Sewa Laptop untuk Skripsi, Olah Data & Sidang",
    intro:
      "Masa skripsi adalah saat laptop paling dibutuhkan dan paling tidak boleh bermasalah: menulis bab demi bab, mengolah data penelitian, merapikan daftar pustaka, revisi berkali-kali, sampai presentasi di depan dosen penguji. Kalau laptop pribadi rusak, diservis berminggu-minggu, atau spesifikasinya tidak kuat menjalankan aplikasi pengolah data, menyewa adalah jalan tengah yang jauh lebih ringan dibanding membeli unit baru. Techpora menyediakan sewa harian untuk keperluan singkat seperti sidang atau seminar proposal, serta sewa mingguan dan bulanan yang lebih hemat untuk masa pengerjaan yang panjang. Untuk sidang dan seminar hasil, kami juga menyewakan proyektor. Satu kebiasaan penting: simpan semua file skripsi di cloud atau flashdisk sendiri, bukan hanya di laptop sewaan, supaya pekerjaanmu tetap aman setelah unit dikembalikan.",
    highlights: [
      { title: "Bulanan Lebih Hemat", desc: "Untuk masa pengerjaan skripsi yang panjang, paket bulanan jauh lebih ringan dibanding sewa harian berulang." },
      { title: "Siap Olah Data", desc: "Pilih unit i5 atau MacBook untuk aplikasi statistik dan desain yang lebih berat." },
      { title: "Sekalian Proyektor", desc: "Butuh untuk seminar proposal atau sidang? Proyektor bisa disewa bersamaan." },
      { title: "Dekat Kampus UNJ", desc: "Basis kami di Rawamangun — mahasiswa sekitar bisa ambil langsung." },
    ],
    landmarks: ["UNJ Rawamangun", "UI Salemba", "UPN Veteran Jakarta", "Universitas Trisakti", "Universitas Gunadarma", "Kampus se-Jakarta"],
    eta: "Ambil sendiri di Rawamangun atau diantar ke area Jakarta (biaya sesuai jarak).",
    useCases: [
      "Menulis & revisi skripsi saat laptop pribadi diservis",
      "Olah data penelitian (statistik, spreadsheet, desain)",
      "Sidang, seminar proposal, dan seminar hasil",
      "Sewa bulanan selama masa pengerjaan tugas akhir",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.acer, laptops.macbook, laptops.epsonProj],
  },
  {
    slug: "sewa-laptop-kantor",
    area: "Kantor Jakarta",
    areaShort: "Kantor",
    title: "Sewa Laptop Kantor & Perusahaan Jakarta — Mulai Rp49rb",
    metaDescription:
      "Sewa laptop untuk kantor dan perusahaan di Jakarta: karyawan baru, proyek sementara, audit, training, atau pengganti unit diservis. Harian sampai bulanan.",
    keywords: "sewa laptop kantor, sewa laptop perusahaan jakarta, rental laptop kantor bulanan, sewa laptop karyawan, sewa laptop proyek, sewa laptop banyak unit",
    h1: "Sewa Laptop untuk Kantor & Perusahaan di Jakarta",
    intro:
      "Kebutuhan laptop di kantor sering datang mendadak dan sifatnya sementara: karyawan baru yang mulai sebelum unit inventaris tiba, tim proyek atau auditor yang hanya bertugas beberapa minggu, pelatihan internal, magang, atau laptop kantor yang harus diservis. Membeli unit untuk kebutuhan seperti ini membuat aset menumpuk dan modal tertahan, sementara menyewa membuat biaya menjadi pengeluaran operasional yang jelas dan bisa dihentikan kapan saja. Techpora menyewakan laptop harian, mingguan, dan bulanan, dari unit kantor standar hingga MacBook, lengkap dengan printer dan proyektor bila diperlukan untuk ruang rapat. Setiap transaksi dilengkapi invoice dan kwitansi bernomor resmi dari sistem kami, sehingga mudah diproses bagian keuangan. Sampaikan jumlah unit, durasi, dan lokasi kantormu lewat WhatsApp, dan kami susun penawarannya.",
    highlights: [
      { title: "Invoice & Kwitansi Resmi", desc: "Dokumen bernomor dengan kop dan tanda tangan, siap untuk proses keuangan perusahaan." },
      { title: "Bulanan untuk Karyawan", desc: "Paket bulanan cocok untuk karyawan baru, kontrak proyek, atau masa tunggu pengadaan." },
      { title: "Banyak Unit Sekaligus", desc: "Untuk training atau tim proyek, beberapa unit dengan spesifikasi setara bisa disiapkan." },
      { title: "Printer & Proyektor", desc: "Lengkapi ruang rapat sementara dengan printer dan proyektor dari kami." },
    ],
    landmarks: ["Sudirman–Thamrin", "Kuningan & Mega Kuningan", "TB Simatupang", "Kelapa Gading", "Pulogadung", "Kantor se-Jakarta"],
    eta: "Diantar ke kantor di area Jakarta (biaya sesuai jarak) atau ambil sendiri di Rawamangun.",
    useCases: [
      "Karyawan baru & masa tunggu pengadaan laptop",
      "Tim proyek, auditor, dan konsultan sementara",
      "Training internal dan program magang",
      "Pengganti laptop kantor yang sedang diservis",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.redmibook, laptops.acer, laptops.macbook, laptops.hpPrinter, laptops.epsonProj],
  },
  {
    slug: "sewa-laptop-mahasiswa-jakarta",
    area: "Mahasiswa Jakarta",
    areaShort: "Mahasiswa",
    title: "Sewa Laptop Mahasiswa Jakarta Mulai Rp49rb/Hari",
    metaDescription:
      "Rental laptop mahasiswa Jakarta untuk skripsi, sidang, tugas, dan ujian online. Tanpa deposit, harian mulai Rp79rb, bisa bulanan. Dekat kampus UNJ.",
    keywords: "rental laptop mahasiswa jakarta, sewa laptop mahasiswa jakarta, sewa laptop skripsi, sewa laptop sidang, sewa laptop ujian online, rental laptop kuliah",
    h1: "Sewa Laptop untuk Mahasiswa Jakarta",
    intro:
      "Buat mahasiswa, laptop sering jadi kebutuhan yang muncul mendadak dan tidak selalu terjangkau untuk dibeli. Laptop rusak menjelang sidang, butuh perangkat lebih layak untuk ujian online berpengawas, atau sekadar butuh unit sementara selama laptop utama diperbaiki — semuanya bisa diatasi dengan menyewa. Techpora melayani mahasiswa di seluruh Jakarta, dengan basis di Rawamangun yang dekat kampus UNJ. Kami tahu kondisi kantong mahasiswa, jadi harga kami mulai Rp49rb/hari (paket bulanan) per hari tanpa deposit, dan ada opsi bulanan yang jauh lebih hemat untuk kebutuhan sepanjang semester seperti mengerjakan skripsi. Cukup foto dokumen identitas, tidak perlu setor uang jaminan.",
    highlights: [
      { title: "Ramah Kantong Mahasiswa", desc: "Harian Rp79rb, tanpa deposit. Paket bulanan setara Rp49rb/hari, paling hemat untuk satu semester." },
      { title: "Dekat Kampus UNJ", desc: "Basis di Rawamangun. Mahasiswa UNJ dan sekitarnya bisa ambil langsung tanpa ongkir." },
      { title: "Cocok Ujian Online", desc: "Unit dengan kamera dan mikrofon berfungsi untuk ujian berpengawas dan sidang daring." },
    ],
    landmarks: ["UNJ", "UKI", "STIE Trisakti", "IISIP", "Kampus sekitar Jaktim", "Kos mahasiswa"],
    eta: "Ambil sendiri di Rawamangun (0 ongkir) atau diantar ke kos/kampus area Jakarta.",
    useCases: [
      "Skripsi & sidang akhir",
      "Ujian online berpengawas (proctored)",
      "Tugas kuliah & presentasi kelompok",
      "Pengganti sementara saat laptop diperbaiki",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.redmibook],
  },
  {
    slug: "sewa-laptop-harian-jakarta",
    area: "Harian",
    areaShort: "Harian",
    title: "Sewa Laptop Jakarta Harian — Mulai Rp79rb/Hari",
    metaDescription:
      "Sewa laptop Jakarta harian mulai Rp79.000/hari, tanpa deposit. Cocok untuk kebutuhan mendadak, event sehari, atau coba dulu sebelum sewa bulanan. Bisa diantar.",
    keywords: "sewa laptop jakarta harian, sewa laptop harian jakarta, sewa laptop harian, rental laptop harian, sewa laptop per hari jakarta, sewa laptop 1 hari",
    h1: "Sewa Laptop Jakarta Harian",
    intro:
      "Sewa laptop harian adalah pilihan paling fleksibel saat kamu butuh perangkat untuk waktu singkat — rapat sehari, ujian online, presentasi, atau sekadar mengganti laptop yang sedang diperbaiki. Di Techpora, sewa harian dimulai dari Rp79.000 per hari untuk HP 14s, tanpa deposit uang, cukup dengan dokumen identitas. Perhitungannya sederhana: satu hari dihitung per 24 jam sejak unit kamu terima, jadi kamu tahu persis biayanya sejak awal. Untuk kebutuhan yang lebih panjang, tersedia juga paket mingguan dan bulanan yang lebih hemat per harinya.",
    highlights: [
      { title: "Mulai Rp79.000/Hari", desc: "Tarif harian paling terjangkau untuk HP 14s. Pilihan unit lain tersedia sesuai kebutuhan." },
      { title: "Tanpa Deposit Uang", desc: "Cukup foto dokumen identitas. Tidak perlu menahan uang jaminan." },
      { title: "Bisa Ambil atau Diantar", desc: "Ambil langsung di Rawamangun tanpa ongkir, atau diantar ke lokasimu." },
    ],
    landmarks: ["Rawamangun", "Jakarta Timur", "Jakarta Pusat", "Jakarta Selatan", "UNJ", "Kawasan Industri Pulogadung"],
    eta: "Untuk kebutuhan harian mendadak, unit bisa disiapkan cepat. Ambil sendiri atau diantar.",
    useCases: [
      "Kebutuhan mendadak (rapat, ujian, presentasi sehari)",
      "Event atau acara sehari",
      "Pengganti sementara laptop yang diperbaiki",
      "Coba dulu sebelum memutuskan sewa bulanan",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.acer, laptops.redmibook, laptops.macbook, laptops.macbookPro],
  },
  {
    slug: "sewa-laptop-jakarta-bulanan",
    area: "Bulanan",
    areaShort: "Bulanan",
    title: "Sewa Laptop Jakarta Bulanan — Mulai Rp1,4jt/Bulan",
    metaDescription:
      "Sewa laptop Jakarta bulanan mulai Rp1.400.000/bulan — jauh lebih hemat dari tarif harian. Favorit untuk skripsi, WFH, staff kontrak. Tanpa deposit, bisa diantar.",
    keywords: "sewa laptop jakarta bulanan, sewa laptop bulanan jakarta, sewa laptop bulanan, rental laptop bulanan jakarta, sewa laptop per bulan, sewa laptop sebulan jakarta",
    h1: "Sewa Laptop Jakarta Bulanan",
    intro:
      "Paket bulanan adalah cara paling hemat menyewa laptop di Jakarta. Hitungannya jelas: HP 14s yang harian Rp79.000 hanya Rp1.400.000 untuk sebulan penuh — setara Rp47.000 per hari, hampir setengah tarif harian. Karena itulah sewa bulanan jadi paket paling laris di Techpora: mahasiswa menjelang sidang skripsi, karyawan WFH yang laptopnya rusak, freelancer yang sedang pegang proyek, sampai kantor yang menambah staf kontrak. Perpanjangan juga gampang — kalau sebulan ternyata kurang, tinggal chat admin sebelum masa sewa habis dan unit tetap di tangan kamu tanpa proses ulang.",
    highlights: [
      { title: "Setengah Harga Tarif Harian", desc: "Bulanan Rp1,4–4,5 juta tergantung unit. Jauh lebih hemat dibanding harian × 30." },
      { title: "Perpanjang Tanpa Ribet", desc: "Chat admin sebelum jatuh tempo, masa sewa lanjut tanpa unit ditarik dulu." },
      { title: "Tanpa Deposit Uang", desc: "Cukup dokumen identitas. Uangmu tidak tertahan selama sebulan penuh." },
    ],
    landmarks: ["Rawamangun", "Jakarta Timur", "Jakarta Selatan", "UI", "UNJ", "Binus", "SCBD"],
    eta: "Unit bulanan disiapkan dan dicek penuh sebelum diantar. Ambil sendiri di Rawamangun juga bisa.",
    useCases: [
      "Skripsi dan tugas akhir (1–3 bulan paling umum)",
      "WFH atau pengganti laptop pribadi yang rusak lama",
      "Staff kontrak dan proyek kantor jangka pendek",
      "Freelancer yang butuh perangkat selama proyek berjalan",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.acer, laptops.macbook, laptops.macbookPro],
  },
  {
    slug: "sewa-laptop-jakarta-pribadi",
    area: "Pribadi",
    areaShort: "Pribadi",
    title: "Sewa Laptop Jakarta untuk Pribadi — Tanpa Deposit",
    metaDescription:
      "Sewa laptop Jakarta untuk pribadi atas nama perorangan — tanpa perlu PT atau surat kantor. Harian mulai Rp79rb, bulanan Rp1,4jt (setara Rp49rb/hari). Proses cepat via WA.",
    keywords: "sewa laptop jakarta pribadi, sewa laptop pribadi, sewa laptop perorangan jakarta, sewa laptop untuk pribadi, sewa laptop personal jakarta, sewa laptop atas nama pribadi",
    h1: "Sewa Laptop Jakarta untuk Kebutuhan Pribadi",
    intro:
      "Banyak tempat rental laptop di Jakarta hanya mau melayani perusahaan — minta surat kantor, NPWP badan, atau minimal order puluhan unit. Di Techpora, penyewa perorangan justru pelanggan utama kami. Kamu bisa sewa satu unit saja, atas nama pribadi, cukup dengan foto dokumen identitas — tanpa deposit uang, tanpa surat-surat kantor. Prosesnya sepenuhnya lewat WhatsApp: pilih unit, kirim dokumen, tanda tangan digital, unit diantar atau kamu ambil di Rawamangun. Mau sewa sehari untuk ujian online, seminggu untuk mudik kerja, atau bulanan untuk skripsi dan WFH — semuanya bisa.",
    highlights: [
      { title: "Atas Nama Perorangan", desc: "Tidak perlu PT, surat kantor, atau NPWP badan. Satu unit pun kami layani." },
      { title: "Tanpa Deposit Uang", desc: "Jaminan cukup dokumen identitas — uangmu tidak tertahan." },
      { title: "Proses via WhatsApp", desc: "Pilih unit, kirim dokumen, ttd digital — unit siap diantar ke rumah atau kos." },
    ],
    landmarks: ["Rawamangun", "Jakarta Timur", "Jakarta Selatan", "Jakarta Pusat", "Kos & apartemen area kampus"],
    eta: "Diantar ke rumah, kos, atau apartemen — atau ambil sendiri di Rawamangun tanpa ongkir.",
    useCases: [
      "Ujian online, tugas kuliah, dan skripsi",
      "Laptop pribadi rusak atau sedang diservis",
      "WFH dan kerja freelance dari rumah",
      "Kebutuhan hiburan atau belajar di rumah",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.redmibook, laptops.acer, laptops.macbook, laptops.macbookPro],
  },
  {
    slug: "sewa-laptop-pulogadung",
    area: "Pulogadung",
    areaShort: "Pulogadung",
    title: "Sewa Laptop Pulogadung Mulai Rp49rb/Hari | Techpora",
    metaDescription:
      "Sewa laptop Pulogadung, Jakarta Timur — dekat basis kami di Rawamangun. Cepat sampai ke Kawasan Industri Pulogadung, mulai Rp49rb/hari (paket bulanan), tanpa deposit.",
    keywords: "sewa laptop pulogadung, rental laptop pulogadung, sewa laptop kawasan industri pulogadung, sewa laptop jakarta timur",
    h1: "Sewa & Rental Laptop di Pulogadung",
    intro:
      "Pulogadung bersebelahan langsung dengan Rawamangun, tempat toko Techpora berada — jadi untuk warga dan kantor di Pulogadung, kami termasuk penyedia terdekat yang bisa sampai cepat. Kawasan Industri Pulogadung padat dengan pabrik dan kantor yang kerap butuh laptop tambahan mendadak: untuk staf kontrak, audit, pelatihan, atau presentasi ke klien. Karena jaraknya dekat, unit bisa diambil langsung atau diantar dalam waktu singkat tanpa ongkir yang membengkak. Kami paham kebutuhan kantor berbeda dari perorangan — butuh cepat, butuh pasti, dan sering butuh beberapa unit sekaligus.",
    highlights: [
      { title: "Dekat dari Basis Kami", desc: "Rawamangun dan Pulogadung bersebelahan. Antar cepat, ongkir minim." },
      { title: "Siap untuk Kantor", desc: "Beberapa unit sekaligus untuk staf tambahan, pelatihan, atau audit." },
      { title: "Ambil atau Diantar", desc: "Bisa ambil langsung di toko atau diantar ke kantor kawasan industri." },
    ],
    landmarks: ["Kawasan Industri Pulogadung", "JIEP", "Terminal Pulogadung", "Jl. Bekasi Raya", "Rawamangun", "Pulomas"],
    eta: "Antar cepat ke area Pulogadung dari basis Rawamangun, atau ambil sendiri tanpa ongkir.",
    useCases: [
      "Kantor & pabrik untuk staf tambahan",
      "Pelatihan & audit di kawasan industri",
      "Presentasi ke klien",
      "Kebutuhan perorangan warga Pulogadung",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.acer, laptops.epsonProj, laptops.epsonPrinter],
  },
  {
    slug: "sewa-laptop-cempaka-putih",
    area: "Cempaka Putih",
    areaShort: "Cempaka Putih",
    title: "Sewa Laptop Cempaka Putih Mulai Rp49rb/Hari | Techpora",
    metaDescription:
      "Sewa laptop Cempaka Putih — dekat dari basis kami di Rawamangun, cepat sampai. Mulai Rp49rb/hari (paket bulanan), tanpa deposit, bisa ambil langsung atau diantar.",
    keywords: "sewa laptop cempaka putih, rental laptop cempaka putih, sewa laptop jakarta pusat, sewa laptop dekat cempaka putih",
    h1: "Sewa & Rental Laptop di Cempaka Putih",
    intro:
      "Cempaka Putih berbatasan dengan area Rawamangun dan Pulomas, sehingga dari basis Techpora unit bisa sampai dengan cepat. Kawasan ini punya campuran perkantoran, rumah sakit besar, dan permukiman — kebutuhannya beragam, dari staf kantor yang butuh unit tambahan, tenaga kesehatan yang butuh laptop untuk pelatihan, sampai warga yang laptopnya sedang bermasalah. Karena jaraknya dekat, kamu tidak perlu menunggu pengiriman lama atau membayar ongkir jauh. Cukup sampaikan lokasi dan kebutuhanmu, unit bisa diantar atau diambil langsung di toko kami.",
    highlights: [
      { title: "Jarak Dekat", desc: "Berbatasan dengan Rawamangun dan Pulomas — antar cepat, ongkir minim." },
      { title: "Untuk Beragam Kebutuhan", desc: "Kantor, tenaga kesehatan, pelatihan, hingga kebutuhan perorangan." },
      { title: "Tanpa Deposit", desc: "Cukup dokumen identitas, mulai Rp49rb/hari dengan paket bulanan." },
    ],
    landmarks: ["RS Islam Cempaka Putih", "Jl. Letjen Suprapto", "Cempaka Mas", "Pulomas", "Rawamangun", "Jl. Ahmad Yani"],
    eta: "Antar cepat ke Cempaka Putih dari basis Rawamangun, atau ambil sendiri tanpa ongkir.",
    useCases: [
      "Perkantoran sekitar Letjen Suprapto",
      "Pelatihan tenaga kesehatan",
      "Kebutuhan mendadak warga",
      "Presentasi & rapat",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.acer, laptops.redmibook, laptops.epsonProj],
  },
  {
    slug: "sewa-laptop-matraman",
    area: "Matraman",
    areaShort: "Matraman",
    title: "Sewa Laptop Matraman Mulai Rp49rb/Hari | Techpora",
    metaDescription:
      "Sewa laptop Matraman, Jakarta Timur — dekat dari basis kami di Rawamangun. Cepat sampai, mulai Rp49rb/hari (paket bulanan), tanpa deposit, bisa diantar atau ambil sendiri.",
    keywords: "sewa laptop matraman, rental laptop matraman, sewa laptop jakarta timur, sewa laptop dekat matraman",
    h1: "Sewa & Rental Laptop di Matraman",
    intro:
      "Matraman berada di jalur yang menghubungkan Jakarta Timur dan Pusat, tidak jauh dari basis Techpora di Rawamangun. Kawasan ini ramai dengan permukiman padat, sekolah, dan usaha kecil — kebutuhan sewa laptopnya sering muncul mendadak: pelajar dan mahasiswa untuk tugas, pelaku usaha untuk mengurus pembukuan atau katalog daring, atau warga yang butuh pengganti sementara. Karena jaraknya dekat, unit bisa sampai cepat tanpa ongkir yang jauh. Sampaikan lokasi dan kebutuhanmu, kami bantu siapkan unit yang sesuai.",
    highlights: [
      { title: "Akses Cepat", desc: "Di jalur Rawamangun–Matraman, unit sampai cepat tanpa ongkir jauh." },
      { title: "Untuk Pelajar & UMKM", desc: "Tugas sekolah, pembukuan usaha, katalog daring, hingga pengganti mendadak." },
      { title: "Fleksibel", desc: "Harian, mingguan, atau bulanan — sesuai kebutuhanmu." },
    ],
    landmarks: ["Jl. Matraman Raya", "Stasiun Pondok Jati", "Berlan", "Salemba", "Rawamangun", "Jl. Pramuka"],
    eta: "Antar cepat ke Matraman dari basis Rawamangun, atau ambil sendiri tanpa ongkir.",
    useCases: [
      "Pelajar & mahasiswa untuk tugas",
      "UMKM untuk pembukuan & katalog",
      "Pengganti laptop sementara",
      "Kebutuhan rumahan mendadak",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.acer],
  },
  {
    slug: "sewa-laptop-bogor",
    area: "Bogor",
    areaShort: "Bogor",
    title: "Sewa Laptop Bogor Mulai Rp49rb/Hari — Dekat Stasiun",
    metaDescription:
      "Sewa laptop Bogor dekat Stasiun Bogor. HP, ThinkPad, VivoBook, hingga i5 siap antar ke Kota Bogor, Baranangsiang, Dramaga, sampai Cibinong. Mulai Rp49rb/hari (paket bulanan), tanpa deposit, fast response WA.",
    keywords:
      "sewa laptop bogor, rental laptop bogor, sewa laptop dekat stasiun bogor, sewa laptop dramaga, sewa laptop cibinong, rental laptop bogor harian",
    h1: "Sewa Laptop Bogor — Techpora",
    intro:
      "Cari sewa laptop di Bogor? Techpora melayani area Kota Bogor dan sekitarnya dengan patokan Stasiun Bogor — memudahkan kamu yang mau ambil sendiri sepulang kerja atau minta antar ke lokasi. Dari Baranangsiang, Kebun Raya, sampai kawasan kampus IPB Dramaga dan Cibinong, unit bisa disiapkan sesuai kebutuhan. Kota hujan bikin rencana sering berubah mendadak; kalau laptop pribadi lagi rusak atau butuh unit tambahan untuk kerja, kami bantu cepat. Sampaikan lokasi dan durasinya, kami arahkan unit yang paling pas.",
    highlights: [
      { title: "Patokan Stasiun Bogor", desc: "Gampang untuk ambil sendiri atau titik temu antar di sekitar Stasiun Bogor dan Baranangsiang." },
      { title: "Dekat Kampus IPB", desc: "Sering dipakai mahasiswa Dramaga untuk tugas, sidang, dan olah data penelitian." },
      { title: "Harian sampai Bulanan", desc: "Fleksibel — dari sewa 1 hari untuk acara sampai bulanan untuk kerja proyek." },
    ],
    landmarks: ["Stasiun Bogor", "Baranangsiang", "Kebun Raya Bogor", "IPB Dramaga", "Cibinong", "Sentul", "Tajur", "Jl. Pajajaran"],
    eta: "Ambil sendiri di titik sekitar Stasiun Bogor, atau minta antar ke lokasimu di area Bogor.",
    useCases: [
      "Mahasiswa IPB untuk tugas & sidang",
      "Kerja remote / WFH sementara",
      "Acara, seminar, & pelatihan",
      "Pengganti laptop pribadi yang rusak",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.acer],
  },
  {
    slug: "sewa-laptop-bandung",
    area: "Bandung",
    areaShort: "Bandung",
    title: "Sewa Laptop Bandung Mulai Rp49rb/Hari — Dekat Stasiun",
    metaDescription:
      "Sewa laptop Bandung dekat Stasiun Bandung. HP, ThinkPad, VivoBook siap antar ke Kota Bandung, Dago, Dipatiukur, sampai area kampus ITB & Unpad. Mulai Rp49rb/hari (paket bulanan), tanpa deposit.",
    keywords:
      "sewa laptop bandung, rental laptop bandung, sewa laptop dekat stasiun bandung, sewa laptop mahasiswa bandung, rental laptop bandung harian, sewa laptop itb unpad",
    h1: "Sewa Laptop Bandung — Techpora",
    intro:
      "Cari sewa laptop di Bandung? Techpora melayani Kota Bandung dan sekitarnya dengan patokan Stasiun Bandung, memudahkan kamu yang mau ambil sendiri atau minta antar ke lokasi. Bandung padat dengan mahasiswa dan pekerja kreatif — dari kawasan kampus seperti ITB, Unpad Dipatiukur, dan Telkom, sampai area kerja dan coworking di Dago dan sekitarnya. Untuk mahasiswa yang butuh laptop skripsi atau ujian, pekerja WFH yang perangkatnya bermasalah, atau panitia acara yang butuh beberapa unit, kami bantu siapkan cepat. Sampaikan lokasi dan durasimu, kami arahkan unit yang paling sesuai.",
    highlights: [
      { title: "Patokan Stasiun Bandung", desc: "Gampang untuk ambil sendiri atau titik temu antar di sekitar Stasiun Bandung dan pusat kota." },
      { title: "Dekat Kampus", desc: "Sering dipakai mahasiswa ITB, Unpad, dan Telkom untuk tugas, sidang, dan ujian online." },
      { title: "Untuk Kerja & Event", desc: "Pekerja WFH, meeting, sampai acara — unit siap pakai, harian sampai bulanan." },
    ],
    landmarks: ["Stasiun Bandung", "Dago", "Dipatiukur", "ITB", "Unpad", "Telkom University", "Alun-alun Bandung", "Jl. Braga"],
    eta: "Ambil sendiri di titik sekitar Stasiun Bandung, atau minta antar ke lokasimu di area Bandung.",
    useCases: [
      "Mahasiswa ITB/Unpad/Telkom untuk tugas & sidang",
      "Kerja remote / WFH sementara",
      "Meeting & event di Bandung",
      "Pengganti laptop yang sedang diperbaiki",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.acer],
  },
  {
    slug: "sewa-laptop-jogja",
    area: "Yogyakarta",
    areaShort: "Jogja",
    title: "Sewa Laptop Jogja Mulai Rp49rb/Hari — MacBook Ready",
    metaDescription:
      "Sewa laptop Jogja di pusat kota. HP, ThinkPad, VivoBook, sampai MacBook siap antar ke Malioboro, UGM, Tugu, hingga Sleman. Mulai Rp49rb/hari (paket bulanan), tanpa deposit, fast response WA.",
    keywords:
      "sewa laptop jogja, rental laptop jogja, sewa laptop yogyakarta, sewa laptop dekat ugm, sewa laptop malioboro, sewa macbook jogja",
    h1: "Sewa Laptop Jogja — Techpora",
    intro:
      "Butuh sewa laptop di Jogja? Techpora hadir di pusat kota Yogyakarta, jadi unit gampang dijangkau dari Malioboro, Tugu, sampai kawasan kampus UGM dan UNY. Sebagai kota pelajar sekaligus kota kreatif, kebutuhannya beragam — mahasiswa yang butuh laptop untuk skripsi dan sidang, konten kreator dan desainer yang cari MacBook untuk editing, sampai peserta workshop dan wisatawan yang tetap harus kerja remote sambil di Jogja. Unit ready di lokasi, tinggal sesuaikan durasi dan spesifikasi. Kabari kebutuhanmu lewat WA, kami siapkan yang paling cocok.",
    highlights: [
      { title: "Di Pusat Kota", desc: "Mudah dijangkau dari Malioboro, Tugu, dan kawasan kampus UGM–UNY." },
      { title: "MacBook untuk Kreator", desc: "MacBook Air M1 ready — favorit desainer dan editor di kota kreatif ini." },
      { title: "Cocok untuk Mahasiswa", desc: "Skripsi, sidang, olah data, sampai kebutuhan kepanitiaan kampus." },
    ],
    landmarks: ["Malioboro", "Tugu Jogja", "UGM", "UNY", "Sleman", "Bantul", "Prawirotaman", "Condongcatur"],
    eta: "Unit ready di pusat kota Jogja — bisa ambil sendiri atau minta antar ke lokasimu di area Yogyakarta.",
    useCases: [
      "Mahasiswa untuk skripsi & sidang",
      "Konten kreator & desainer (MacBook)",
      "Workshop, pelatihan, & event",
      "Wisatawan yang kerja remote",
    ],
    units: [laptops.hp14s, laptops.thinkpad, laptops.vivobook, laptops.macbook, laptops.macbookPro],
  },
];

export const areaBySlug = (slug: string) => areas.find((a) => a.slug === slug);

/** Daftar harga resmi semua unit (dipakai halaman /harga-sewa-laptop). */
export const katalogHarga: AreaProduct[] = Object.values(laptops);
