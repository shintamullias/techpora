import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";

import { getUnitImage, hasWhiteBackdrop } from "@/assets/units";
import { RENTAL_PRICES, formatRupiah } from "@/data/rental-prices";

import {
  Check,
  MessageCircle,
  Phone,
  ShieldCheck,
  Zap,
  Clock,
  Truck,
  Instagram,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  Star,
  MapPin,
  Laptop as LaptopIcon,
  Printer as PrinterIcon,
  Projector as ProjectorIcon,
} from "lucide-react";
import logoAsset from "@/assets/techpora-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import { HARGA_MULAI, KETERANGAN_HARGA_MULAI } from "@/data/rental-prices";
const WA_NUMBER = "6282177984041";
const PHONE = "0821-7798-4041";
const SITE_URL = "https://techpora.id";
const MAPS_URL = "https://maps.app.goo.gl/1bv9kcf5ynWE9VWn9";
const MAPS_REVIEWS_URL = "https://maps.app.goo.gl/eGnQSXjp4SkUSdSE9";
const MAPS_EMBED =
  "https://www.google.com/maps?q=SEWA+LAPTOP+JAKARTA+Jl.+R.Mangun+Muka+Raya+Rawamangun+Jakarta+Timur&output=embed";
const ADDRESS = "Jl. R. Mangun Muka Raya, Rawamangun, Kec. Pulo Gadung, Jakarta Timur 13220";

type Category = "Laptop" | "Printer" | "Proyektor";

type Product = {
  name: string;
  category: Category;
  specs?: string;
  daily: string;
  weekly: string;
  monthly: string;
  featured?: boolean;
};

const products: Product[] = [
  {
    name: "HP 14s",
    category: "Laptop",
    specs: "AMD A9 · 8GB · SSD 512GB + HDD 1TB",
    daily: formatRupiah(RENTAL_PRICES.laptop.daily),
    weekly: formatRupiah(RENTAL_PRICES.laptop.weekly),
    monthly: formatRupiah(RENTAL_PRICES.laptop.monthly),
  },
  {
    name: "Lenovo ThinkPad",
    category: "Laptop",
    specs: "i3 · 8GB · SSD 256GB",
    daily: "Rp100.000",
    weekly: "Rp650.000",
    monthly: "Rp1.500.000",
  },
  {
    name: "ASUS VivoBook",
    category: "Laptop",
    specs: "i3 · 8GB · SSD 256GB",
    daily: "Rp135.000",
    weekly: "Rp850.000",
    monthly: "Rp2.000.000",
  },
  {
    name: "RedmiBook 15",
    category: "Laptop",
    specs: "i3 · 8GB · SSD 256GB",
    daily: "Rp135.000",
    weekly: "Rp850.000",
    monthly: "Rp2.000.000",
  },
  {
    name: "Acer Aspire 5",
    category: "Laptop",
    specs: "i5 · 8GB · SSD 256GB",
    daily: "Rp175.000",
    weekly: "Rp1.100.000",
    monthly: "Rp3.000.000",
  },
  {
    name: "MacBook Air M1",
    category: "Laptop",
    specs: "M1 · 8GB · SSD 256GB",
    daily: formatRupiah(RENTAL_PRICES.macbook.daily),
    weekly: formatRupiah(RENTAL_PRICES.macbook.weekly),
    monthly: formatRupiah(RENTAL_PRICES.macbook.monthly),
    featured: true,
  },
  {
    name: "MacBook Pro M1",
    category: "Laptop",
    specs: "M1 · 8GB · SSD 256GB",
    daily: formatRupiah(RENTAL_PRICES.macbookProM1.daily),
    weekly: formatRupiah(RENTAL_PRICES.macbookProM1.weekly),
    monthly: formatRupiah(RENTAL_PRICES.macbookProM1.monthly),
  },
  {
    name: "MacBook Neo",
    category: "Laptop",
    specs: "A18 Pro · 8GB · SSD 256GB",
    daily: formatRupiah(RENTAL_PRICES.macbookNeo.daily),
    weekly: formatRupiah(RENTAL_PRICES.macbookNeo.weekly),
    monthly: formatRupiah(RENTAL_PRICES.macbookNeo.monthly),
  },
  {
    name: "Epson L3210",
    category: "Printer",
    specs: "Print · Scan · Copy",
    daily: "Rp100.000",
    weekly: "Rp500.000",
    monthly: "Rp1.500.000",
  },
  {
    name: "HP Smart Tank 215",
    category: "Printer",
    specs: "Print · Scan · Copy",
    daily: "Rp125.000",
    weekly: "Rp650.000",
    monthly: "Rp2.000.000",
  },
  {
    name: "ViewSonic SP3",
    category: "Proyektor",
    specs: "Portable · HD",
    daily: "Rp150.000",
    weekly: "Rp850.000",
    monthly: "Rp2.500.000",
  },
  {
    name: "Epson EB-E600",
    category: "Proyektor",
    specs: "3LCD · 3500 Lumens",
    daily: "Rp200.000",
    weekly: "Rp1.200.000",
    monthly: "Rp3.500.000",
  },
  {
    name: "Epson EB-X600",
    category: "Proyektor",
    specs: "3LCD · XGA · 3700 Lumens",
    daily: "Rp225.000",
    weekly: "Rp1.350.000",
    monthly: "Rp4.000.000",
    featured: true,
  },
];

const faqData = [
  {
    q: "Minimal sewa berapa hari?",
    a: "Bisa harian, mingguan, hingga bulanan. Cocok untuk kebutuhan singkat 1 hari hingga proyek jangka panjang.",
  },
  {
    q: "Apakah bisa dikirim?",
    a: "Ya, tersedia layanan pengiriman ke seluruh area Jakarta (Selatan, Timur, Barat, Utara, Pusat) serta Tangerang, Bekasi, dan Depok. Kami juga punya unit di Bandung dan Jogja.",
  },
  {
    q: "Apakah unit sudah siap pakai?",
    a: "Ya, semua laptop, printer, dan proyektor dicek, dibersihkan, dan siap digunakan tanpa instalasi tambahan.",
  },
  {
    q: "Bisa untuk Zoom, meeting, dan event?",
    a: "Ya, cocok untuk Zoom, Google Meet, presentasi, registrasi event, dan kebutuhan kantor.",
  },
  {
    q: "Apakah tersedia sewa proyektor dan printer?",
    a: "Ya, kami menyediakan proyektor ViewSonic & Epson serta printer Epson L3210 dan HP Smart Tank 215.",
  },
  {
    q: "Bingung pilih unit?",
    a: "Admin siap membantu merekomendasikan unit sesuai kebutuhan dan budget.",
  },
  {
    q: "Sewa laptop untuk skripsi, apa rekomendasinya?",
    a: "Untuk skripsi dan sidang, kami rekomendasikan ASUS VivoBook atau Acer Aspire 5 (i5, 8GB, SSD) yang lancar untuk Word, SPSS, Zoom sidang, dan render dokumen. Bisa sewa bulanan agar lebih hemat.",
  },
  {
    q: "Sewa laptop untuk event atau pameran, bisa berapa unit?",
    a: "Kami melayani sewa laptop event dalam jumlah banyak (10–50+ unit) untuk registrasi, booth, training, dan pameran. Semua unit seragam, siap pakai, dan bisa diantar sekaligus dijemput di lokasi acara.",
  },
  {
    q: "Lebih hemat sewa harian atau bulanan?",
    a: "Sewa bulanan jauh lebih hemat jika kebutuhan lebih dari 10 hari. Contoh: ThinkPad harian Rp100rb × 15 hari = Rp1,5jt, sedangkan bulanan hanya Rp1,5jt untuk 30 hari. Untuk kebutuhan singkat 1–3 hari, pilih harian.",
  },
  {
    q: "Apa saja syarat sewa yang harus disiapkan?",
    a: "Wajib: KTP dan screenshot profil Instagram aktif. Pilih 2 dari dokumen pendukung: SIM, NPWP, KK, KTM, ID Card Kerja, atau Paspor. Dokumen jaminan dikembalikan setelah unit kembali dalam kondisi baik.",
  },
  {
    q: "Bagaimana ketentuan pembayaran, keterlambatan & tanggung jawab penyewa?",
    a: "Ketentuan penyewaan lengkap: (1) Booking unit terlebih dahulu. (2) Pembayaran lunas di awal masa sewa. (3) Penyewa bersedia didokumentasikan saat serah terima unit. (4) Penyewa bertanggung jawab atas kerusakan akibat human error selama masa sewa. (5) Kehilangan unit menjadi tanggung jawab penyewa. (6) Masa sewa dihitung 24 jam sejak unit diterima. (7) Keterlambatan pengembalian dikenakan biaya Rp10.000 per jam. (8) Unit tidak boleh dipindahtangankan kepada pihak lain. (9) Jika terdapat kendala penggunaan, wajib mengirimkan video bukti agar tim dapat melakukan pengecekan. (10) Dokumen jaminan dikembalikan setelah unit diterima kembali dalam kondisi baik.",
  },
];

const areaLayanan = [
  {
    area: "Jakarta Selatan",
    slug: "sewa-laptop-jakarta-selatan",
    desc: "Kemang, Senayan, Pondok Indah, Cilandak, TB Simatupang — pengiriman cepat untuk kantor & event.",
  },
  {
    area: "Jakarta Timur",
    slug: "sewa-laptop-jakarta-timur",
    desc: "Solusi rental laptop murah dan cepat di Rawamangun, Cawang, Cakung, Pulogadung — basis operasional kami, ambil sendiri tanpa ongkir.",
  },
  {
    area: "Rawamangun",
    slug: "sewa-laptop-rawamangun",
    desc: "Toko kami di Jl. R. Mangun Muka Raya — sewa laptop paling dekat, ambil langsung tanpa ongkir. Dekat kampus UNJ.",
  },
  {
    area: "Pulogadung",
    slug: "sewa-laptop-pulogadung",
    desc: "Kawasan Industri Pulogadung — dekat dari basis kami, cepat sampai untuk kebutuhan kantor & pabrik.",
  },
  {
    area: "Cempaka Putih",
    slug: "sewa-laptop-cempaka-putih",
    desc: "Letjen Suprapto, Cempaka Mas — berbatasan dengan Rawamangun, antar cepat tanpa ongkir jauh.",
  },
  {
    area: "Matraman",
    slug: "sewa-laptop-matraman",
    desc: "Matraman Raya, Berlan, Salemba — di jalur Rawamangun, cepat untuk pelajar, UMKM & kebutuhan mendadak.",
  },
  {
    area: "Jakarta Barat",
    slug: "sewa-laptop-jakarta-barat",
    desc: "Grogol, Kebon Jeruk, Puri Indah, Kalideres — sewa laptop harian & bulanan untuk mahasiswa & startup.",
  },
  {
    area: "Jakarta Utara",
    slug: "sewa-laptop-jakarta-utara",
    desc: "Kelapa Gading, Sunter, Ancol, PIK — cocok untuk event MICE dan pameran di kawasan bisnis Utara.",
  },
  {
    area: "Jakarta Pusat",
    slug: "sewa-laptop-jakarta-pusat",
    desc: "Sudirman, Thamrin, Menteng, Kemayoran — pengiriman ke perkantoran & venue seminar.",
  },
  {
    area: "Tangerang",
    slug: "sewa-laptop-tangerang",
    desc: "BSD, Alam Sutera, Karawaci, Gading Serpong — sewa laptop event dan kantor tersedia.",
  },
  {
    area: "Bekasi",
    slug: "sewa-laptop-bekasi",
    desc: "Bekasi Kota, Summarecon, Harapan Indah — antar unit untuk training & kebutuhan bulanan.",
  },
  {
    area: "Depok",
    slug: "sewa-laptop-depok",
    desc: "Margonda, UI, Cinere — favorit mahasiswa untuk sewa laptop skripsi dan tugas kuliah.",
  },
  {
    area: "Bogor",
    slug: "sewa-laptop-bogor",
    desc: "Stasiun Bogor, Baranangsiang, IPB Dramaga, Cibinong — ambil sendiri atau diantar, tanpa deposit.",
  },
  {
    area: "Bandung",
    slug: "sewa-laptop-bandung",
    desc: "Stasiun Bandung, Dago, kampus ITB/Unpad/Telkom — untuk mahasiswa, WFH, dan event.",
  },
  {
    area: "Jogja",
    slug: "sewa-laptop-jogja",
    desc: "Kota Yogyakarta & sekitarnya — sewa laptop harian sampai bulanan, tanpa deposit uang.",
  },
  {
    area: "Untuk Event",
    slug: "sewa-laptop-event-jakarta",
    desc: "Seminar, workshop, ujian serentak, pameran, lomba — unit seragam, diantar & disiapkan di venue.",
  },
  {
    area: "Sewa Harian",
    slug: "sewa-laptop-harian-jakarta",
    desc: "Butuh sehari-dua hari? Sewa laptop harian mulai Rp79rb, tanpa deposit — untuk kebutuhan mendadak, event sehari, atau coba dulu.",
  },
  {
    area: "Sewa Bulanan",
    slug: "sewa-laptop-jakarta-bulanan",
    desc: "Paket paling hemat — mulai Rp1,4jt/bulan, setengah harga tarif harian. Favorit untuk skripsi, WFH, dan staff kontrak.",
  },
  {
    area: "Untuk Pribadi",
    slug: "sewa-laptop-jakarta-pribadi",
    desc: "Sewa atas nama perorangan, satu unit pun dilayani — tanpa surat kantor, tanpa deposit, proses via WA.",
  },
  {
    area: "Untuk Mahasiswa",
    slug: "sewa-laptop-mahasiswa-jakarta",
    desc: "Skripsi, sidang, ujian online — tanpa deposit, harian mulai Rp79rb, ada opsi bulanan hemat.",
  },
  {
    area: "Skripsi & Sidang",
    slug: "sewa-laptop-skripsi",
    desc: "Laptop rusak jelang deadline? Sewa harian untuk sidang atau bulanan selama pengerjaan, plus proyektor untuk seminar.",
  },
  {
    area: "Ujian & Psikotes Online",
    slug: "sewa-laptop-ujian-online",
    desc: "Webcam & mic sudah dicek — untuk psikotes rekrutmen, ujian kampus daring, dan tes sertifikasi dari rumah.",
  },
  {
    area: "Kantor & Perusahaan",
    slug: "sewa-laptop-kantor",
    desc: "Karyawan baru, tim proyek, training, atau pengganti unit diservis — invoice & kwitansi resmi.",
  },
];

const comparison = [
  {
    title: "Garansi Unit",
    us: "Semua unit dicek & bergaransi selama masa sewa",
    them: "Sering apa adanya, tanpa jaminan performa",
  },
  {
    title: "Gratis Ongkir",
    us: "Gratis ongkir area Jakarta (min. sewa mingguan)",
    them: "Ongkir ditanggung penyewa",
  },
  {
    title: "Respon WhatsApp",
    us: "Fast response, admin siap bantu tiap hari",
    them: "Balas lambat, sulit dihubungi weekend",
  },
  {
    title: "Unit Ready Pakai",
    us: "Sudah terinstal, dibersihkan, siap pakai",
    them: "Belum siap, perlu setup ulang",
  },
  {
    title: "Pilihan Unit",
    us: "Laptop, Printer & Proyektor lengkap",
    them: "Terbatas hanya laptop",
  },
];

const fetchLatestPosts = createServerFn({ method: "GET" }).handler(async () => {
  const { posts } = await import("@/data/blog");
  return posts.slice(0, 3).map((p) => ({
    slug: p.slug,
    title: p.title,
    description: p.description,
    category: p.category,
  }));
});

export const Route = createFileRoute("/")({
  loader: () => fetchLatestPosts(),
  head: () => ({
    meta: [
      { title: "Sewa Laptop Jakarta Harian, Tanpa Deposit | Techpora.id" },
      {
        name: "description",
        content:
          "Sewa laptop Jakarta mulai Rp49rb/hari (paket bulanan), harian Rp79rb, tanpa deposit. Laptop, printer & proyektor siap pakai, antar cepat dari Rawamangun untuk mahasiswa, kantor, dan event.",
      },
      {
        name: "keywords",
        content:
          "sewa laptop jakarta, sewa laptop jakarta harian, sewa laptop jakarta bulanan, sewa laptop jakarta pribadi, rental laptop jakarta, sewa macbook jakarta, sewa printer jakarta, sewa proyektor jakarta, rental laptop event",
      },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
      { property: "og:title", content: "Sewa Laptop Jakarta Harian, Tanpa Deposit | Techpora.id" },
      {
        property: "og:description",
        content:
          "Sewa laptop Jakarta mulai Rp49rb/hari (paket bulanan), harian Rp79rb, tanpa deposit. Laptop, printer & proyektor siap pakai, antar cepat dari Rawamangun untuk mahasiswa, kantor, dan event.",
      },
      { property: "og:url", content: `${SITE_URL}/` },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:title", content: "Sewa Laptop Jakarta Harian, Tanpa Deposit | Techpora.id" },
      {
        name: "twitter:description",
        content:
          "Sewa laptop Jakarta mulai Rp49rb/hari (paket bulanan), harian Rp79rb, tanpa deposit. Laptop, printer & proyektor siap pakai, antar cepat dari Rawamangun untuk mahasiswa, kantor, dan event.",
      },
      { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
    ],

    links: [
      { rel: "canonical", href: `${SITE_URL}/` },
      { rel: "preload", as: "image", href: "/units/macbook.png", fetchpriority: "high" },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: "/fonts/bricolage-grotesque-latin-wght-normal.woff2",
        crossOrigin: "anonymous",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": ["LocalBusiness", "Store"],
          name: "Techpora.id — Sewa Laptop Jakarta",
          description:
            "Layanan sewa laptop, printer, dan proyektor harian, mingguan, dan bulanan di Jakarta.",
          url: SITE_URL,
          telephone: "+62821-7798-4041",
          image: `${SITE_URL}/og-image.jpg`,
          address: {
            "@type": "PostalAddress",
            streetAddress: "Jl. R. Mangun Muka Raya",
            addressLocality: "Rawamangun, Pulo Gadung",
            addressRegion: "Jakarta Timur",
            postalCode: "13220",
            addressCountry: "ID",
          },
          areaServed: [
            "Jakarta Selatan",
            "Jakarta Timur",
            "Jakarta Barat",
            "Jakarta Utara",
            "Jakarta Pusat",
            "Tangerang",
            "Bekasi",
            "Depok",
            "Bandung",
            "Yogyakarta",
          ],
          openingHoursSpecification: [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday",
              ],
              opens: "08:00",
              closes: "21:00",
            },
          ],
          priceRange: "Rp49.000 - Rp4.500.000",
          sameAs: [
            "https://www.instagram.com/techpora.id",
            "https://www.instagram.com/sewalaptopjakarta.co",
            "https://www.tiktok.com/@sewalaptopjakartaa",
          ],
          hasMap: MAPS_URL,
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqData.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
    ],
  }),
  component: Index,
});

const navLinks = [
  { href: "#beranda", label: "Beranda" },
  { href: "#laptop", label: "Laptop" },
  { href: "#printer", label: "Printer" },
  { href: "#proyektor", label: "Proyektor" },
  { href: "#kenapa-kami", label: "Kenapa Kami" },
  { href: "#area", label: "Area" },
  { href: "#review", label: "Review" },
  { href: "/blog", label: "Blog" },
  { href: "#lokasi", label: "Lokasi" },
];

const steps = [
  { n: "01", title: "Pilih Unit", desc: "Tentukan unit sesuai kebutuhan & budget." },
  { n: "02", title: "Hubungi Admin", desc: "Isi form cek ketersediaan via WhatsApp." },
  { n: "03", title: "Verifikasi Data", desc: "Kirim dokumen sesuai syarat sewa." },
  { n: "04", title: "Pembayaran", desc: "Lunas di awal masa sewa." },
  { n: "05", title: "Unit Dikirim", desc: "Unit sampai, siap pakai." },
];

type BookingForm = {
  unit: string;
  qty: string;
  start: string;
  end: string;
  purpose: string;
  pickup: "Ambil sendiri" | "Diantar";
  address: string;
};

const emptyBooking: BookingForm = {
  unit: "",
  qty: "1",
  start: "",
  end: "",
  purpose: "",
  pickup: "Ambil sendiri",
  address: "",
};

function buildWaText(b: BookingForm) {
  const lines = [
    "Halo Techpora, saya ingin cek ketersediaan unit:",
    "",
    `• Unit yang ingin disewa: ${b.unit || "-"}`,
    `• Jumlah unit: ${b.qty || "-"}`,
    `• Tanggal & jam mulai: ${b.start || "-"}`,
    `• Tanggal & jam selesai: ${b.end || "-"}`,
    `• Kebutuhan penggunaan: ${b.purpose || "-"}`,
    `• Pengambilan: ${b.pickup}`,
  ];
  if (b.pickup === "Diantar") lines.push(`• Alamat: ${b.address || "-"}`);
  lines.push("", "Saya lihat dari techpora.id.", "Terima kasih 🙏");
  return lines.join("\n");
}

function Index() {
  const posts = Route.useLoaderData();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [booking, setBooking] = useState<BookingForm>(emptyBooking);

  const openBooking = (preselectUnit?: string) => {
    setBooking({ ...emptyBooking, unit: preselectUnit ?? "" });
    setBookingOpen(true);
  };

  const submitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(buildWaText(booking))}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setBookingOpen(false);
  };

  const cats: { id: string; label: Category; icon: typeof LaptopIcon }[] = [
    { id: "laptop", label: "Laptop", icon: LaptopIcon },
    { id: "printer", label: "Printer", icon: PrinterIcon },
    { id: "proyektor", label: "Proyektor", icon: ProjectorIcon },
  ];

  const [tab, setTab] = useState<Category>("Laptop");
  const shown = products.filter((p) => p.category === tab);
  const toNum = (s: string) => parseInt(s.replace(/\D/g, ""), 10) || 0;
  const startPrice = HARGA_MULAI;
  const rb = (n: number) => `Rp${Math.round(n / 1000)}rb`;
  const W = "mx-auto max-w-6xl px-5 sm:px-8";
  const H2 = "tp-display text-[2rem] font-semibold leading-[1.08] sm:text-5xl";

  return (
    <div className="tp-home min-h-screen">
      {/* NAV */}
      <header className="sticky top-0 z-50 w-full border-b border-[var(--tp-line)] bg-white/92 backdrop-blur-xl">
        <div className={`${W} flex h-16 items-center justify-between`}>
          <a href="#beranda" aria-label="Techpora.id beranda">
            <img src={logoAsset.url} alt="Techpora.id" className="h-11 w-auto" />
          </a>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Navigasi utama">
            {[
              ["#katalog", "Unit & harga"],
              ["#cara", "Cara sewa"],
              ["#area", "Area"],
              ["/blog", "Blog"],
              ["#faq", "FAQ"],
            ].map(([h, l]) => (
              <a
                key={h}
                href={h}
                className="text-sm font-medium text-[var(--tp-mute)] hover:text-[var(--tp-navy)]"
              >
                {l}
              </a>
            ))}
          </nav>
          <button
            onClick={() => openBooking()}
            className="hidden rounded-full bg-[var(--tp-blue)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--tp-navy)] md:inline-flex"
          >
            Chat WhatsApp
          </button>
          <button
            className="inline-flex h-10 w-10 items-center justify-center md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Buka menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-[var(--tp-line)] bg-white md:hidden">
            <div className={`${W} flex flex-col py-2`}>
              {[
                ["#katalog", "Unit & harga"],
                ["#cara", "Cara sewa"],
                ["#area", "Area layanan"],
                ["/blog", "Blog"],
                ["#faq", "FAQ"],
                ["#lokasi", "Lokasi"],
              ].map(([h, l]) => (
                <a
                  key={h}
                  href={h}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-[var(--tp-line)] py-3.5 text-base font-medium last:border-0"
                >
                  {l}
                </a>
              ))}
              <button
                onClick={() => {
                  setMenuOpen(false);
                  openBooking();
                }}
                className="my-3 rounded-full bg-[var(--tp-blue)] py-3 text-sm font-semibold text-white"
              >
                Chat WhatsApp
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* HERO */}
        <section id="beranda" className="pb-16 pt-10 sm:pb-24 sm:pt-16">
          <div className={`${W} grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14`}>
            <div>
              <p className="text-sm font-semibold text-[var(--tp-blue)]">
                Techpora.id · Rawamangun, Jakarta Timur
              </p>
              <h1 className="tp-display mt-4 text-[2.9rem] font-semibold leading-[1.02] sm:text-6xl lg:text-[4.4rem]">
                Sewa Laptop Jakarta, siap pakai hari ini
              </h1>
              <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-[var(--tp-mute)]">
                Laptop, printer, dan proyektor untuk kuliah, kerja, dan acara. Sewa harian,
                mingguan, atau bulanan — ambil sendiri atau kami antar.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => openBooking()}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--tp-blue)] px-7 py-3.5 text-base font-semibold text-white hover:bg-[var(--tp-navy)]"
                >
                  <MessageCircle className="h-5 w-5" /> Cek ketersediaan
                </button>
                <a
                  href="#katalog"
                  className="inline-flex items-center justify-center rounded-full border border-[var(--tp-line)] px-7 py-3.5 text-base font-semibold hover:border-[var(--tp-navy)]"
                >
                  Lihat unit &amp; harga
                </a>
              </div>
              <dl className="mt-10 grid max-w-md grid-cols-3 border-t border-[var(--tp-line)] pt-6">
                {[
                  [rb(startPrice), "mulai / hari, paket bulanan"],
                  [String(products.length), "pilihan unit"],
                  ["3 kota", "Jabodetabek, Bandung, Jogja"],
                ].map(([a, b]) => (
                  <div key={b}>
                    <dt className="sr-only">{b}</dt>
                    <dd className="tp-display text-2xl font-semibold">{a}</dd>
                    <dd className="mt-0.5 text-xs leading-snug text-[var(--tp-mute)]">{b}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* panel studio */}
            <div className="relative">
              <div className="tp-studio relative aspect-[5/4] overflow-hidden rounded-[32px]">
                <img
                  src="/units/macbook.png"
                  alt="MacBook Air M1 siap disewa di Techpora Jakarta"
                  width={944}
                  height={704}
                  fetchPriority="high"
                  decoding="async"
                  className="absolute z-10 left-1/2 top-[54%] w-[84%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_34px_30px_rgba(5,20,50,0.45)]"
                />
                <span className="absolute bottom-5 left-5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur">
                  MacBook Air M1 · Rp250rb/hari
                </span>
              </div>
              <div className="tp-tag absolute -top-5 left-5 w-[108px] sm:left-auto sm:right-10 sm:w-[132px]">
                <div className="relative rounded-[16px] rounded-t-[40px] bg-[var(--tp-cyan)] px-4 pb-4 pt-8 text-[var(--tp-navy)] shadow-[0_16px_28px_rgba(11,31,58,0.28)]">
                  <span
                    className="absolute left-1/2 top-3 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-white"
                    aria-hidden="true"
                  />
                  <span className="block text-xs font-semibold">Mulai</span>
                  <span className="tp-display block text-[1.9rem] font-bold leading-none sm:text-4xl">
                    {rb(startPrice)}
                  </span>
                  <span className="mt-1 block text-xs font-semibold">per hari*</span>
                  <span className="mt-0.5 block text-[10px] leading-tight">*{KETERANGAN_HARGA_MULAI}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* JAMINAN */}
        <section className="border-y border-[var(--tp-line)] bg-[var(--tp-paper)]">
          <ul className={`${W} grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-4`}>
            {[
              {
                i: ShieldCheck,
                t: "Dicek sebelum diserahkan",
                d: "Layar, baterai, keyboard, port, dan Wi-Fi.",
              },
              { i: Zap, t: "Siap pakai", d: "OS dan aplikasi dasar sudah terpasang." },
              { i: Truck, t: "Diantar ke lokasimu", d: "Jakarta, Bekasi, Depok, Tangerang." },
              { i: Clock, t: "Harian sampai bulanan", d: "Makin lama sewa, makin hemat." },
            ].map((x) => (
              <li key={x.t} className="flex gap-3.5">
                <x.i className="mt-0.5 h-5 w-5 flex-shrink-0 text-[var(--tp-blue)]" />
                <div>
                  <div className="font-semibold">{x.t}</div>
                  <div className="text-sm text-[var(--tp-mute)]">{x.d}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* KATALOG */}
        <section id="katalog" className="scroll-mt-16 py-20 sm:py-28">
          <span id="laptop" className="block scroll-mt-20" />
          <span id="printer" className="block scroll-mt-20" />
          <span id="proyektor" className="block scroll-mt-20" />
          <div className={W}>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <h2 className={H2}>Unit &amp; harga sewa</h2>
              <div
                role="tablist"
                aria-label="Kategori unit"
                className="inline-flex w-full rounded-full bg-[var(--tp-paper)] p-1 sm:w-auto"
              >
                {cats.map((c) => (
                  <button
                    key={c.id}
                    role="tab"
                    aria-selected={tab === c.label}
                    onClick={() => setTab(c.label)}
                    className={`flex-1 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors sm:flex-none ${tab === c.label ? "bg-white text-[var(--tp-navy)] shadow-sm" : "text-[var(--tp-mute)] hover:text-[var(--tp-navy)]"}`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-4 max-w-xl text-[var(--tp-mute)]">
              Harga per unit. Ongkir antar dihitung sesuai jarak; gratis area Jakarta untuk sewa
              minimal mingguan.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-3">
              {shown.map((u) => {
                const img = getUnitImage(u.name);
                return (
                  <article key={u.name} className="flex flex-col">
                    <div className="relative aspect-[4/3] rounded-[20px] bg-[var(--tp-paper)] sm:rounded-[24px]">
                      <div className="absolute inset-4 sm:inset-7">
                        {img ? (
                          <img
                            src={img}
                            alt={`${u.name} — sewa ${u.category.toLowerCase()} Techpora`}
                            width={800}
                            height={600}
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <LaptopIcon className="m-auto h-14 w-14 text-[var(--tp-blue)]/40" />
                        )}
                      </div>
                      {u.featured && (
                        <span className="absolute right-3 top-3 rounded-full bg-[var(--tp-navy)] px-2.5 py-1 text-[10px] font-semibold text-white sm:text-[11px]">
                          Premium
                        </span>
                      )}
                    </div>
                    <h3 className="tp-display mt-4 text-base font-semibold leading-tight sm:text-xl">
                      {u.name}
                    </h3>
                    {u.specs && (
                      <p className="mt-1 text-xs text-[var(--tp-mute)] sm:text-sm">{u.specs}</p>
                    )}
                    <p className="mt-2">
                      <span className="text-base font-bold sm:text-lg">{u.daily}</span>
                      <span className="text-xs text-[var(--tp-mute)] sm:text-sm">/hari</span>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--tp-mute)] sm:text-sm">
                      {u.weekly && (
                        <span className="block sm:inline">
                          Mingguan{" "}
                          <span className="font-semibold text-[var(--tp-navy)]">{u.weekly}</span>
                        </span>
                      )}
                      {u.weekly && u.monthly && (
                        <span className="mx-2 hidden text-[var(--tp-line)] sm:inline">|</span>
                      )}
                      {u.monthly && (
                        <span className="block sm:inline">
                          Bulanan{" "}
                          <span className="font-semibold text-[var(--tp-blue)]">{u.monthly}</span>
                        </span>
                      )}
                    </p>
                    <button
                      onClick={() => openBooking(u.name)}
                      aria-label={`Cek ketersediaan ${u.name}`}
                      className="mt-auto inline-flex items-center justify-center rounded-full border border-[var(--tp-navy)] px-4 py-2.5 text-sm font-semibold hover:bg-[var(--tp-navy)] hover:text-white [margin-top:max(1rem,auto)]"
                    >
                      Sewa unit ini
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* CARA SEWA */}
        <section id="cara" className="bg-[var(--tp-navy)] py-20 text-white sm:py-28">
          <div className={W}>
            <h2 className={H2}>Cara sewa di Techpora</h2>
            <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
              {steps.map((s) => (
                <li key={s.n} className="border-t border-white/20 pt-5">
                  <span className="tp-display text-4xl font-semibold text-[var(--tp-cyan)]">
                    {Number(s.n)}
                  </span>
                  <h3 className="mt-3 font-semibold">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-white/65">{s.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* AREA */}
        <section id="area" className="py-20 sm:py-28">
          <div className={W}>
            <h2 className={H2}>Area layanan</h2>
            <p className="mt-4 max-w-xl text-[var(--tp-mute)]">
              Basis di Rawamangun, Jakarta Timur. Unit juga tersedia di Bandung dan Jogja.
            </p>
            <ul className="mt-10 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {areaLayanan.map((a) => (
                <li key={a.slug} className="border-t border-[var(--tp-line)]">
                  <a
                    href={`/${a.slug}`}
                    className="group flex items-start justify-between gap-4 py-4"
                  >
                    <span>
                      <span className="block font-semibold group-hover:text-[var(--tp-blue)]">
                        Sewa laptop {a.area}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-sm text-[var(--tp-mute)]">
                        {a.desc}
                      </span>
                    </span>
                    <ArrowRight className="mt-1 h-4 w-4 flex-shrink-0 text-[var(--tp-line)] group-hover:text-[var(--tp-blue)]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ULASAN + BLOG */}
        <section id="review" className="bg-[var(--tp-paper)] py-20 sm:py-28">
          <div className={`${W} grid gap-12 lg:grid-cols-[1fr_1.4fr]`}>
            <div>
              <h2 className={H2}>Kata penyewa kami</h2>
              <p className="mt-4 max-w-sm text-[var(--tp-mute)]">
                Ulasan asli dari pelanggan Techpora ada di Google Maps.
              </p>
              <a
                href={MAPS_REVIEWS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--tp-navy)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--tp-blue)]"
              >
                <Star className="h-4 w-4" /> Baca ulasan di Google
              </a>
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <h3 className="tp-display text-2xl font-semibold">Panduan sebelum menyewa</h3>
                <Link
                  to="/blog"
                  className="text-sm font-semibold text-[var(--tp-blue)] hover:underline"
                >
                  Semua artikel
                </Link>
              </div>
              <ul className="mt-4">
                {posts.slice(0, 4).map((p: { slug: string; title: string; category: string }) => (
                  <li key={p.slug} className="border-t border-[var(--tp-line)]">
                    <Link
                      to="/blog/$slug"
                      params={{ slug: p.slug }}
                      className="group flex items-start justify-between gap-4 py-4"
                    >
                      <span>
                        <span className="block text-xs font-semibold text-[var(--tp-blue)]">
                          {p.category}
                        </span>
                        <span className="mt-1 block font-semibold leading-snug group-hover:text-[var(--tp-blue)]">
                          {p.title}
                        </span>
                      </span>
                      <ArrowRight className="mt-5 h-4 w-4 flex-shrink-0 text-[var(--tp-line)] group-hover:text-[var(--tp-blue)]" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-20 sm:py-28">
          <div className={`${W} grid gap-10 lg:grid-cols-[1fr_1.6fr]`}>
            <h2 className={`${H2} lg:sticky lg:top-24 lg:self-start`}>Pertanyaan umum</h2>
            <div>
              {faqData.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={i} className="border-t border-[var(--tp-line)] last:border-b">
                    <button
                      onClick={() => setOpenFaq(open ? null : i)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left"
                    >
                      <span className="font-semibold">{f.q}</span>
                      <ChevronDown
                        className={`h-5 w-5 flex-shrink-0 text-[var(--tp-mute)] transition-transform ${open ? "rotate-180" : ""}`}
                      />
                    </button>
                    {open && (
                      <div className="pb-5 pr-8 leading-relaxed text-[var(--tp-mute)]">{f.a}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* LOKASI + CTA */}
        <section id="lokasi" className="pb-20 sm:pb-28">
          <div className={W}>
            <div className="grid overflow-hidden rounded-[32px] bg-[var(--tp-blue)] text-white lg:grid-cols-2">
              <div id="kontak" className="p-8 sm:p-12">
                <h2 className="tp-display text-[2rem] font-semibold leading-[1.08] sm:text-5xl">
                  Butuh unit untuk besok?
                </h2>
                <p className="mt-4 max-w-sm text-white/85">
                  Kirim tanggal dan kebutuhanmu. Admin cek stok dan bantu pilihkan unit.
                </p>
                <button
                  onClick={() => openBooking()}
                  className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-[var(--tp-navy)] hover:bg-[var(--tp-cyan)] sm:w-auto"
                >
                  <MessageCircle className="h-5 w-5" /> Cek ketersediaan
                </button>
                <address className="mt-10 flex gap-3 border-t border-white/20 pt-6 text-sm not-italic text-white/85">
                  <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0" />
                  <span>
                    <span className="block font-semibold text-white">
                      Techpora.id — Sewa Laptop Jakarta
                    </span>
                    {ADDRESS}
                    <br />
                    <a
                      href={MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block font-semibold text-white underline underline-offset-4"
                    >
                      Buka di Google Maps
                    </a>
                  </span>
                </address>
              </div>
              <iframe
                title="Lokasi Techpora.id Sewa Laptop Jakarta"
                src={MAPS_EMBED}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[320px] w-full border-0 bg-[var(--tp-navy)] lg:h-full"
              />
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[var(--tp-line)]">
        <div className={`${W} grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4`}>
          <div>
            <img src={logoAsset.url} alt="Techpora.id" className="h-10 w-auto" />
            <p className="mt-4 max-w-xs text-sm text-[var(--tp-mute)]">
              Sewa laptop, printer &amp; proyektor di Jakarta, Bandung, dan Jogja.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold">Kontak</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--tp-mute)]">
              <li>
                <button onClick={() => openBooking()} className="hover:text-[var(--tp-navy)]">
                  WhatsApp {PHONE}
                </button>
              </li>
              <li>
                <a
                  href="https://instagram.com/sewalaptopjakarta.co"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[var(--tp-navy)]"
                >
                  <Instagram className="h-4 w-4" />
                  @sewalaptopjakarta.co
                </a>
              </li>
              <li>
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--tp-navy)]"
                >
                  {ADDRESS}
                </a>
              </li>
            </ul>
          </div>
          <div className="lg:col-span-2">
            <h4 className="text-sm font-semibold">Layanan</h4>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm text-[var(--tp-mute)]">
              {[
                ["/sewa-laptop-jakarta", "Sewa laptop Jakarta"],
                ["/rental-laptop-jakarta", "Rental laptop Jakarta"],
                ["/sewa-laptop-jakarta-timur", "Sewa laptop Jakarta Timur"],
                ["/sewa-laptop-harian-jakarta", "Sewa laptop harian"],
                ["/sewa-laptop-jakarta-bulanan", "Sewa laptop bulanan"],
                ["/sewa-laptop-jakarta-pribadi", "Sewa laptop pribadi"],
                ["/sewa-macbook", "Sewa MacBook"],
                ["/harga-sewa-laptop", "Harga Sewa Laptop"],
                ["/sewa-printer-jakarta", "Sewa printer"],
                ["/sewa-proyektor-jakarta", "Sewa proyektor"],
                ["/sewa-laptop-skripsi", "Laptop untuk skripsi"],
                ["/sewa-laptop-kantor", "Laptop kantor"],
                ["/blog", "Blog"],
              ].map(([h, l]) => (
                <li key={h}>
                  <a href={h} className="hover:text-[var(--tp-navy)]">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-[var(--tp-line)]">
          <div className={`${W} py-5 text-xs text-[var(--tp-mute)]`}>Copyright © Techpora.id</div>
        </div>
      </footer>

      <button
        onClick={() => openBooking()}
        aria-label="Chat WhatsApp"
        className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg hover:scale-105"
      >
        <MessageCircle className="h-6 w-6" />
      </button>

      {/* Booking Dialog */}
      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Cek Ketersediaan Unit</DialogTitle>
            <DialogDescription>
              Boleh dibantu info berikut ya Kak 😊 — kami akan balas via WhatsApp.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitBooking} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="b-unit">Unit yang ingin disewa</Label>
              <Input
                id="b-unit"
                required
                placeholder="Contoh: MacBook Air M1"
                value={booking.unit}
                onChange={(e) => setBooking({ ...booking, unit: e.target.value })}
                maxLength={120}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="b-qty">Jumlah unit</Label>
                <Input
                  id="b-qty"
                  required
                  type="number"
                  min={1}
                  max={200}
                  value={booking.qty}
                  onChange={(e) => setBooking({ ...booking, qty: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-purpose">Kebutuhan</Label>
                <Input
                  id="b-purpose"
                  placeholder="Event / kantor / kuliah"
                  value={booking.purpose}
                  onChange={(e) => setBooking({ ...booking, purpose: e.target.value })}
                  maxLength={160}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="b-start">Mulai (tgl & jam)</Label>
                <Input
                  id="b-start"
                  required
                  type="datetime-local"
                  value={booking.start}
                  onChange={(e) => setBooking({ ...booking, start: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-end">Selesai (tgl & jam)</Label>
                <Input
                  id="b-end"
                  required
                  type="datetime-local"
                  value={booking.end}
                  onChange={(e) => setBooking({ ...booking, end: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Pengambilan</Label>
              <RadioGroup
                value={booking.pickup}
                onValueChange={(v) =>
                  setBooking({ ...booking, pickup: v as BookingForm["pickup"] })
                }
                className="grid grid-cols-2 gap-2"
              >
                <Label
                  htmlFor="p-self"
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-border p-3 has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                >
                  <RadioGroupItem id="p-self" value="Ambil sendiri" />
                  <span className="text-sm font-medium">Ambil sendiri</span>
                </Label>
                <Label
                  htmlFor="p-deliver"
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-border p-3 has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                >
                  <RadioGroupItem id="p-deliver" value="Diantar" />
                  <span className="text-sm font-medium">Diantar</span>
                </Label>
              </RadioGroup>
            </div>
            {booking.pickup === "Diantar" && (
              <div className="space-y-1.5">
                <Label htmlFor="b-address">Alamat pengiriman</Label>
                <Textarea
                  id="b-address"
                  required
                  placeholder="Alamat lengkap + patokan"
                  value={booking.address}
                  onChange={(e) => setBooking({ ...booking, address: e.target.value })}
                  maxLength={400}
                  rows={3}
                />
              </div>
            )}
            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setBookingOpen(false)}
                className="rounded-full"
              >
                Batal
              </Button>
              <Button type="submit" className="gap-2 rounded-full bg-primary hover:bg-primary/90">
                <MessageCircle className="h-4 w-4" />
                Kirim ke WhatsApp
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  if (!value) return null;
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={highlight ? "font-bold text-primary" : "font-semibold text-foreground"}>
        {value}
      </span>
    </div>
  );
}
