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
          "Sewa laptop Jakarta harian mulai Rp79rb, tanpa deposit. Laptop, printer & proyektor siap pakai, antar cepat dari Rawamangun untuk mahasiswa, kantor, dan event.",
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
          "Sewa laptop Jakarta harian mulai Rp79rb, tanpa deposit. Laptop, printer & proyektor siap pakai, antar cepat dari Rawamangun untuk mahasiswa, kantor, dan event.",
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
          "Sewa laptop Jakarta harian mulai Rp79rb, tanpa deposit. Laptop, printer & proyektor siap pakai, antar cepat dari Rawamangun untuk mahasiswa, kantor, dan event.",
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
          priceRange: "Rp79.000 - Rp4.500.000",
          sameAs: ["https://www.instagram.com/sewalaptopjakarta.co"],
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

  const unitCount = products.length;
  const startPrice =
    products
      .filter((p) => p.category === "Laptop")
      .map((p) => p.daily)
      .sort((a, b) => parseInt(a.replace(/\D/g, "")) - parseInt(b.replace(/\D/g, "")))[0] ||
    "Rp79.000";
  const catCopy: Record<Category, { h: string; p: string }> = {
    Laptop: {
      h: "untuk kuliah, kerja, dan acara",
      p: "Dari HP 14s untuk tugas harian sampai MacBook untuk desain dan editing. Semua sudah dicek sebelum diserahkan.",
    },
    Printer: {
      h: "untuk ujian, kantor, dan acara",
      p: "Print, scan, dan copy dalam satu unit tinta isi ulang — hemat untuk cetak banyak di tempat.",
    },
    Proyektor: {
      h: "yang tetap terang di ruang rapat",
      p: "Seminar, presentasi, kelas, sampai nobar. Kabel HDMI ikut dalam paket.",
    },
  };

  return (
    <div className="tp-home min-h-screen">
      {/* NAV */}
      <header className="sticky top-0 z-50 w-full border-b border-[var(--tp-line)] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#beranda" className="flex items-center gap-2">
            <img src={logoAsset.url} alt="Techpora.id" className="h-12 w-auto" />
          </a>
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigasi utama">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-sm font-medium text-[var(--tp-mute)] transition-colors hover:text-[var(--tp-blue)]"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="hidden lg:block">
            <button
              onClick={() => openBooking()}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--tp-navy)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--tp-blue)]"
            >
              <MessageCircle className="h-4 w-4" />
              Chat WhatsApp
            </button>
          </div>
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-md lg:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Buka menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-[var(--tp-line)] bg-white lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col px-4 py-3">
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-[var(--tp-line)] py-3 text-base font-medium last:border-0"
                >
                  {l.label}
                </a>
              ))}
              <button
                onClick={() => {
                  setMenuOpen(false);
                  openBooking();
                }}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--tp-blue)] py-3 text-sm font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                Chat WhatsApp
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* HERO — bidang biru, judul raksasa, label sewa */}
        <section id="beranda" className="relative overflow-hidden bg-[var(--tp-blue)] text-white">
          <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-0 lg:pt-20">
            <p className="max-w-md text-base font-medium text-white/85 sm:text-lg">
              Laptop, printer &amp; proyektor siap pakai — harian, mingguan, bulanan.
            </p>
            <h1 className="tp-display relative z-10 mt-4 text-[clamp(3.6rem,13.5vw,11.5rem)] font-extrabold leading-[0.84]">
              Sewa Laptop
              <span className="block text-[var(--tp-navy)]">Jakarta</span>
            </h1>

            <div className="relative mt-6 grid gap-8 lg:-mt-24 lg:grid-cols-12 lg:items-end">
              <div className="relative z-10 lg:col-span-4 lg:pb-16">
                <p className="max-w-sm text-base leading-relaxed text-white/85">
                  Untuk mahasiswa, freelancer, kantor, dan acara. Ambil di Rawamangun atau kami
                  antar ke lokasimu.
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:w-fit lg:flex-col">
                  <button
                    onClick={() => openBooking()}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-semibold text-[var(--tp-navy)] transition-colors hover:bg-[var(--tp-cyan)]"
                  >
                    <MessageCircle className="h-5 w-5" />
                    Cek ketersediaan
                  </button>
                  <a
                    href="#laptop"
                    className="inline-flex items-center justify-center rounded-full border border-white/40 px-7 py-3.5 text-base font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Lihat unit &amp; harga
                  </a>
                </div>
                <a
                  href={`tel:${PHONE.replace(/-/g, "")}`}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white"
                >
                  <Phone className="h-4 w-4" /> {PHONE}
                </a>
              </div>

              <div className="relative lg:col-span-8">
                <img
                  src="/units/macbook.png"
                  alt="MacBook Air M1 siap disewa di Techpora Jakarta"
                  width={944}
                  height={704}
                  fetchPriority="high"
                  decoding="async"
                  className="relative z-0 ml-auto w-[92%] max-w-[760px] drop-shadow-[0_40px_40px_rgba(11,31,58,0.35)]"
                />
                {/* label sewa tergantung */}
                <div className="tp-tag absolute left-[0%] top-[-14%] z-10 w-[118px] sm:left-[6%] sm:top-[-6%] sm:w-[170px] lg:left-[4%] lg:top-[2%] lg:w-[190px]">
                  <svg
                    viewBox="0 0 2 90"
                    className="mx-auto block h-14 w-[2px] sm:h-20"
                    aria-hidden="true"
                  >
                    <line
                      x1="1"
                      y1="0"
                      x2="1"
                      y2="90"
                      stroke="white"
                      strokeWidth="2"
                      strokeDasharray="3 4"
                    />
                  </svg>
                  <div className="relative rounded-[18px] rounded-t-[46px] bg-[var(--tp-cyan)] px-5 pb-5 pt-9 text-[var(--tp-navy)] shadow-[0_18px_30px_rgba(11,31,58,0.3)]">
                    <span
                      className="absolute left-1/2 top-3 h-4 w-4 -translate-x-1/2 rounded-full bg-[var(--tp-blue)] ring-4 ring-white/70"
                      aria-hidden="true"
                    />
                    <span className="block text-sm font-semibold">Mulai</span>
                    <span className="tp-display block text-3xl font-extrabold leading-none sm:text-5xl">
                      {startPrice.replace("Rp", "Rp").replace(".000", "rb")}
                    </span>
                    <span className="mt-1 block text-sm font-semibold">per hari</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* pita fakta */}
          <div className="border-t border-white/20 bg-[var(--tp-navy)]">
            <div className="mx-auto grid max-w-7xl grid-cols-2 divide-white/10 px-4 text-sm sm:px-6 md:grid-cols-4 md:divide-x lg:px-8">
              {[
                [`${unitCount} pilihan unit`, "laptop, printer, proyektor"],
                ["Harian sampai bulanan", "makin lama makin hemat"],
                ["Diantar atau ambil sendiri", "basis Rawamangun, Jakarta Timur"],
                ["Dicek sebelum diserahkan", "baterai, layar, port, aplikasi"],
              ].map(([a, b]) => (
                <div key={a} className="py-4 md:px-5 md:first:pl-0">
                  <div className="font-semibold text-white">{a}</div>
                  <div className="text-white/60">{b}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* KENAPA */}
        <section id="kenapa-kami" className="bg-white py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <h2 className="tp-display text-4xl font-bold leading-[1.02] sm:text-6xl">
                Tinggal buka, langsung kerja.
              </h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-[var(--tp-mute)]">
                Setiap unit keluar dari Rawamangun dalam keadaan bersih, baterai sehat, dan aplikasi
                dasar sudah terpasang. Kamu tidak perlu menyiapkan apa-apa.
              </p>
            </div>
            <ul className="lg:col-span-7">
              {[
                {
                  icon: ShieldCheck,
                  t: "Dicek sebelum diserahkan",
                  d: "Layar, keyboard, baterai, port, dan Wi-Fi diperiksa satu per satu. OS dan aplikasi dasar sudah terpasang.",
                },
                {
                  icon: Zap,
                  t: "Admin cepat membalas",
                  d: "Tanya stok, harga, atau rekomendasi unit langsung lewat WhatsApp, setiap hari.",
                },
                {
                  icon: Truck,
                  t: "Diantar ke lokasimu",
                  d: "Jakarta, Bekasi, Depok, Tangerang. Gratis ongkir area Jakarta untuk sewa minimal mingguan.",
                },
                {
                  icon: Clock,
                  t: "Sewa sesuai kebutuhan",
                  d: "Satu hari untuk sidang, satu minggu untuk acara, atau bulanan untuk proyek panjang.",
                },
              ].map((w) => (
                <li
                  key={w.t}
                  className="grid grid-cols-[44px_1fr] gap-5 border-t border-[var(--tp-line)] py-7 last:border-b"
                >
                  <span className="mt-1 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--tp-paper)] text-[var(--tp-blue)]">
                    <w.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="tp-display text-2xl font-semibold">{w.t}</h3>
                    <p className="mt-1.5 max-w-xl leading-relaxed text-[var(--tp-mute)]">{w.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* PRODUK per kategori */}
        {cats.map((cat, ci) => {
          const items = products.filter((p) => p.category === cat.label);
          return (
            <section
              key={cat.id}
              id={cat.id}
              className={`py-20 sm:py-24 ${ci % 2 === 0 ? "bg-[var(--tp-paper)]" : "bg-white"}`}
            >
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
                  <h2 className="tp-display text-4xl font-bold leading-[1.02] sm:text-5xl lg:col-span-7">
                    Sewa {cat.label.toLowerCase()}
                    <span className="block text-[var(--tp-blue)]">{catCopy[cat.label].h}</span>
                  </h2>
                  <p className="max-w-md text-[var(--tp-mute)] lg:col-span-5 lg:justify-self-end">
                    {catCopy[cat.label].p}
                  </p>
                </div>
                <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((u) => {
                    const img = getUnitImage(u.name);
                    return (
                      <article key={u.name} className="group flex flex-col">
                        <div
                          className={`relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[28px] p-8 ${ci % 2 === 0 ? "bg-white" : "bg-[var(--tp-paper)]"}`}
                        >
                          {img ? (
                            <img
                              src={img}
                              alt={`${u.name} — sewa ${u.category.toLowerCase()} Techpora`}
                              width={800}
                              height={600}
                              loading="lazy"
                              className={`max-h-full w-auto object-contain transition-transform duration-500 group-hover:scale-[1.03] ${hasWhiteBackdrop(u.name) ? "mix-blend-multiply" : ""}`}
                            />
                          ) : (
                            <cat.icon className="h-16 w-16 text-[var(--tp-blue)]/40" />
                          )}
                          <span className="absolute bottom-4 left-4 rounded-full bg-[var(--tp-cyan)] px-3.5 py-1.5 text-sm font-bold text-[var(--tp-navy)]">
                            {u.daily}
                            <span className="font-medium">/hari</span>
                          </span>
                          {u.featured && (
                            <span className="absolute right-4 top-4 rounded-full bg-[var(--tp-navy)] px-3 py-1 text-xs font-semibold text-white">
                              Premium
                            </span>
                          )}
                        </div>
                        <h3 className="tp-display mt-5 text-2xl font-semibold">{u.name}</h3>
                        {u.specs && <p className="mt-1 text-sm text-[var(--tp-mute)]">{u.specs}</p>}
                        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--tp-line)] pt-4 text-sm">
                          {u.weekly && (
                            <div>
                              <dt className="text-[var(--tp-mute)]">Mingguan</dt>
                              <dd className="font-semibold">{u.weekly}</dd>
                            </div>
                          )}
                          {u.monthly && (
                            <div>
                              <dt className="text-[var(--tp-mute)]">Bulanan</dt>
                              <dd className="font-semibold text-[var(--tp-blue)]">{u.monthly}</dd>
                            </div>
                          )}
                        </dl>
                        <button
                          onClick={() => openBooking(u.name)}
                          className="mt-5 inline-flex items-center justify-center gap-2 rounded-full border-2 border-[var(--tp-navy)] px-5 py-3 text-sm font-semibold transition-colors hover:bg-[var(--tp-navy)] hover:text-white"
                        >
                          <MessageCircle className="h-4 w-4" />
                          Cek ketersediaan {u.name}
                        </button>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}

        {/* CARA SEWA — urutan nyata */}
        <section id="cara" className="bg-[var(--tp-navy)] py-20 text-white sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="tp-display max-w-2xl text-4xl font-bold leading-[1.02] sm:text-6xl">
              Dari chat sampai unit di tanganmu
            </h2>
            <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
              {steps.map((s) => (
                <li key={s.n} className="border-t border-white/20 pt-5">
                  <span className="tp-display block text-6xl font-extrabold text-[var(--tp-cyan)]">
                    {Number(s.n)}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/65">{s.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* PERBANDINGAN */}
        <section id="perbandingan" className="bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="tp-display max-w-2xl text-4xl font-bold leading-[1.02] sm:text-5xl">
              Apa yang kamu dapat di Techpora
            </h2>
            <div className="mt-12 overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm sm:text-base">
                <thead>
                  <tr className="border-b-2 border-[var(--tp-navy)]">
                    <th className="py-4 pr-4 font-semibold text-[var(--tp-mute)]">Aspek</th>
                    <th className="py-4 pr-4 font-bold text-[var(--tp-blue)]">Techpora</th>
                    <th className="py-4 font-semibold text-[var(--tp-mute)]">
                      Umumnya di rental lain
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((c) => (
                    <tr key={c.title} className="border-b border-[var(--tp-line)] align-top">
                      <td className="py-5 pr-4 font-semibold">{c.title}</td>
                      <td className="py-5 pr-4">
                        <span className="inline-flex gap-2">
                          <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--tp-blue)]" />
                          {c.us}
                        </span>
                      </td>
                      <td className="py-5 text-[var(--tp-mute)]">{c.them}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* AREA */}
        <section id="area" className="bg-[var(--tp-paper)] py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <h2 className="tp-display text-4xl font-bold leading-[1.02] sm:text-6xl lg:col-span-7">
                Sewa laptop di Jabodetabek, Bandung &amp; Jogja
              </h2>
              <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-self-end">
                <a
                  href="/sewa-laptop-jakarta"
                  className="rounded-full bg-[var(--tp-blue)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--tp-navy)]"
                >
                  Sewa laptop Jakarta
                </a>
                <a
                  href="/rental-laptop-jakarta"
                  className="rounded-full border-2 border-[var(--tp-navy)] px-5 py-2 text-sm font-semibold hover:bg-white"
                >
                  Rental laptop Jakarta
                </a>
              </div>
            </div>
            <ul className="mt-12 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
              {areaLayanan.map((a) => (
                <li key={a.area} className="border-t border-[var(--tp-line)]">
                  <a href={`/${a.slug}`} className="group block py-5">
                    <h3 className="tp-display text-2xl font-semibold transition-colors group-hover:text-[var(--tp-blue)]">
                      {a.area}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--tp-mute)]">{a.desc}</p>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ULASAN — arahkan ke ulasan asli di Google */}
        <section id="review" className="bg-[var(--tp-cyan)] py-16 text-[var(--tp-navy)] sm:py-20">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div>
              <div className="flex gap-1" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-6 w-6 fill-[var(--tp-navy)] text-[var(--tp-navy)]" />
                ))}
              </div>
              <h2 className="tp-display mt-3 text-3xl font-bold leading-tight sm:text-5xl">
                Baca ulasan penyewa kami di Google Maps
              </h2>
            </div>
            <a
              href={MAPS_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--tp-navy)] px-7 py-3.5 text-base font-semibold text-white hover:bg-[var(--tp-blue)]"
            >
              <Star className="h-5 w-5" /> Buka ulasan Google
            </a>
          </div>
        </section>

        {/* BLOG */}
        <section id="blog-highlights" className="bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="tp-display max-w-2xl text-4xl font-bold leading-[1.02] sm:text-5xl">
                Panduan sebelum kamu menyewa
              </h2>
              <Link
                to="/blog"
                className="text-sm font-semibold text-[var(--tp-blue)] underline-offset-4 hover:underline"
              >
                Semua artikel
              </Link>
            </div>
            <div className="mt-10 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts
                .slice(0, 3)
                .map(
                  (p: { slug: string; title: string; description: string; category: string }) => (
                    <Link
                      key={p.slug}
                      to="/blog/$slug"
                      params={{ slug: p.slug }}
                      className="group block border-t-2 border-[var(--tp-navy)] py-6"
                    >
                      <span className="text-sm font-semibold text-[var(--tp-blue)]">
                        {p.category}
                      </span>
                      <h3 className="tp-display mt-2 text-xl font-semibold leading-snug group-hover:text-[var(--tp-blue)]">
                        {p.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--tp-mute)]">
                        {p.description}
                      </p>
                    </Link>
                  ),
                )}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="bg-[var(--tp-paper)] py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <h2 className="tp-display text-4xl font-bold leading-[1.02] sm:text-5xl lg:col-span-4 lg:self-start lg:sticky lg:top-24">
              Pertanyaan yang sering masuk
            </h2>
            <div className="lg:col-span-8">
              {faqData.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={i} className="border-t border-[var(--tp-line)] last:border-b">
                    <button
                      onClick={() => setOpenFaq(open ? null : i)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left"
                    >
                      <span className="text-base font-semibold sm:text-lg">{f.q}</span>
                      <ChevronDown
                        className={`h-5 w-5 flex-shrink-0 text-[var(--tp-blue)] transition-transform ${open ? "rotate-180" : ""}`}
                      />
                    </button>
                    {open && (
                      <div className="pb-6 leading-relaxed text-[var(--tp-mute)]">{f.a}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* LOKASI */}
        <section id="lokasi" className="bg-white py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
            <div className="lg:col-span-5">
              <h2 className="tp-display text-4xl font-bold leading-[1.02] sm:text-5xl">
                Sewa laptop Jakarta, dari Rawamangun
              </h2>
              <p className="mt-5 leading-relaxed text-[var(--tp-mute)]">
                Ambil sendiri di lokasi kami atau minta diantar ke area Jakarta dan sekitarnya.
              </p>
              <address className="mt-6 flex items-start gap-3 not-italic">
                <MapPin className="mt-1 h-5 w-5 flex-shrink-0 text-[var(--tp-blue)]" />
                <span>
                  <span className="block font-semibold">Techpora.id — Sewa Laptop Jakarta</span>
                  <span className="text-[var(--tp-mute)]">{ADDRESS}</span>
                </span>
              </address>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[var(--tp-navy)] px-6 py-3 text-sm font-semibold hover:bg-[var(--tp-paper)]"
                >
                  <MapPin className="h-4 w-4" /> Buka di Google Maps
                </a>
                <button
                  onClick={() => openBooking()}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--tp-blue)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--tp-navy)]"
                >
                  <MessageCircle className="h-4 w-4" /> Cek ketersediaan
                </button>
              </div>
            </div>
            <div className="overflow-hidden rounded-[28px] lg:col-span-7">
              <iframe
                title="Lokasi Techpora.id Sewa Laptop Jakarta"
                src={MAPS_EMBED}
                width="100%"
                height="400"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[400px] w-full border-0"
              />
            </div>
          </div>
        </section>

        {/* CTA AKHIR */}
        <section id="kontak" className="bg-[var(--tp-blue)] text-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-20 sm:px-6 sm:py-24 lg:flex-row lg:items-end lg:justify-between lg:px-8">
            <h2 className="tp-display max-w-3xl text-5xl font-extrabold leading-[0.95] sm:text-7xl">
              Butuh unit untuk besok?
            </h2>
            <div className="max-w-sm">
              <p className="text-lg text-white/85">
                Kirim tanggal dan kebutuhanmu. Admin cek stok dan rekomendasikan unit yang pas.
              </p>
              <button
                onClick={() => openBooking()}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-4 text-base font-semibold text-[var(--tp-navy)] hover:bg-[var(--tp-cyan)] sm:w-auto"
              >
                <MessageCircle className="h-5 w-5" /> Cek ketersediaan sekarang
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[var(--tp-navy)] text-white/75">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div>
            <div className="inline-block rounded-xl bg-white px-3 py-2">
              <img src={logoAsset.url} alt="Techpora.id" className="h-10 w-auto" />
            </div>
            <p className="mt-4 max-w-xs text-sm">
              Sewa laptop, printer &amp; proyektor di Jakarta, Bandung, dan Jogja.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Kontak</h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 text-[var(--tp-cyan)]" />
                <button onClick={() => openBooking()} className="hover:text-white">
                  WhatsApp {PHONE}
                </button>
              </li>
              <li className="flex items-center gap-2.5">
                <Instagram className="h-4 w-4 text-[var(--tp-cyan)]" />
                <a
                  href="https://instagram.com/sewalaptopjakarta.co"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  @sewalaptopjakarta.co
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 text-[var(--tp-cyan)]" />
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  {ADDRESS}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Layanan</h4>
            <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {[
                ["/sewa-laptop-jakarta", "Sewa Laptop Jakarta"],
                ["/sewa-laptop-jakarta-timur", "Laptop Jakarta Timur"],
                ["/sewa-macbook", "Sewa MacBook"],
                ["/sewa-printer-jakarta", "Sewa Printer"],
                ["/sewa-proyektor-jakarta", "Sewa Proyektor"],
                ["/sewa-laptop-harian-jakarta", "Sewa Laptop Harian"],
                ["/sewa-laptop-jakarta-bulanan", "Sewa Laptop Bulanan"],
                ["/sewa-laptop-jakarta-pribadi", "Sewa Laptop Pribadi"],
                ["/sewa-laptop-skripsi", "Laptop Skripsi"],
                ["/sewa-laptop-kantor", "Laptop Kantor"],
                ["/blog", "Blog"],
              ].map(([h, l]) => (
                <li key={h}>
                  <a href={h} className="hover:text-white">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto max-w-7xl px-4 py-5 text-xs text-white/50 sm:px-6 lg:px-8">
            Copyright © Techpora.id
          </div>
        </div>
      </footer>

      {/* WhatsApp mengambang */}
      <button
        onClick={() => openBooking()}
        aria-label="Chat WhatsApp"
        className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105"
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
