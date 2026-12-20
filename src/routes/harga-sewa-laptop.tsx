import { createFileRoute, Link } from "@tanstack/react-router";
import { katalogHarga, type AreaProduct } from "@/data/areas";
import { HARGA_MULAI } from "@/data/rental-prices";
import { buildWaSimple, waLink } from "@/lib/wa";
import { WaMelayang } from "@/components/WaMelayang";
import { ArtikelTerkait } from "@/components/ArtikelTerkait";

const SITE_URL = "https://techpora.id";
const PATH = "/harga-sewa-laptop";
const DIPERBARUI = "2026-12-20";
const TITLE = "Harga Sewa Laptop Jakarta 2026 — Daftar Lengkap per Unit";
const DESC = "Daftar harga sewa laptop, MacBook, printer, dan proyektor di Jakarta: harian, mingguan, bulanan per unit. Mulai Rp49rb/hari dengan paket bulanan, tanpa deposit.";

const angka = (s: string) => Number(s.replace(/\D/g, "")) || 0;
const rp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;
const perHariBulanan = (u: AreaProduct) => Math.round(angka(u.monthly) / 30 / 100) * 100;

const KELOMPOK: { judul: string; kategori: AreaProduct["category"]; catatan: string }[] = [
  { judul: "Laptop & MacBook", kategori: "Laptop", catatan: "Semua unit dicek sebelum diserahkan, lengkap dengan charger." },
  { judul: "Printer", kategori: "Printer", catatan: "Print, scan, dan copy. Tinta awal terisi." },
  { judul: "Proyektor", kategori: "Proyektor", catatan: "Termasuk kabel HDMI. Cocok untuk rapat, kelas, dan acara." },
];

const FAQ = [
  { q: "Berapa harga sewa laptop paling murah di Techpora?", a: `Mulai ${rp(HARGA_MULAI)}/hari dengan paket bulanan HP 14s (Rp1.400.000 per 30 hari). Tarif harian HP 14s Rp79.000.` },
  { q: "Apakah ada deposit?", a: "Tidak ada deposit uang. Verifikasi cukup dengan dokumen identitas dan perjanjian sewa digital." },
  { q: "Bagaimana satu hari sewa dihitung?", a: "Satu hari = 24 jam sejak jam ambil. Ambil pukul 10.00, kembali besok pukul 10.00." },
  { q: "Berapa denda keterlambatan?", a: "Tiap jam terlambat dikenai 15% dari tarif harian, maksimal 3 jam. Lewat dari 3 jam dihitung satu hari penuh." },
  { q: "Apakah harga sudah termasuk antar?", a: "Ambil sendiri di Rawamangun tanpa biaya. Antar ke Jakarta, Bekasi, Depok, dan Tangerang dikenai ongkir sesuai jarak." },
  { q: "Kapan sebaiknya pilih paket mingguan atau bulanan?", a: "Kalau butuh 5 hari atau lebih, bandingkan dengan paket mingguan. Untuk 3 minggu ke atas, paket bulanan hampir selalu paling hemat." },
];

export const Route = createFileRoute("/harga-sewa-laptop")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: `${SITE_URL}${PATH}` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}${PATH}` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "OfferCatalog",
          name: "Harga sewa Techpora",
          url: `${SITE_URL}${PATH}`,
          itemListElement: katalogHarga.map((u) => ({
            "@type": "Offer",
            name: `Sewa ${u.name}`,
            price: angka(u.daily),
            priceCurrency: "IDR",
            unitText: "per hari",
          })),
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Harga Sewa Laptop", item: `${SITE_URL}${PATH}` },
          ],
        }),
      },
    ],
  }),
  component: HargaPage,
});

function HargaPage() {
  const wa = waLink(buildWaSimple());
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="text-lg font-bold">Techpora.id</Link>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Chat WhatsApp</a>
        </div>
      </header>
      <main>
        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <nav className="text-xs text-muted-foreground"><Link to="/" className="hover:underline">Beranda</Link> / Harga Sewa Laptop</nav>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Harga sewa laptop Jakarta, lengkap per unit</h1>
          <p className="mt-2 text-sm text-muted-foreground">Diperbarui {new Date(DIPERBARUI).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</p>
          <p className="mt-5 text-lg">
            Sewa di Techpora mulai {rp(HARGA_MULAI)}/hari dengan paket bulanan, atau Rp79.000 untuk sewa harian HP 14s. Tanpa deposit uang, ambil sendiri di Rawamangun atau diantar.
          </p>
        </section>

        {KELOMPOK.map((k) => {
          const unit = katalogHarga.filter((u) => u.category === k.kategori);
          return (
            <section key={k.kategori} className="mx-auto max-w-5xl px-4 pb-10 sm:px-6">
              <h2 className="text-2xl font-bold">{k.judul}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{k.catatan}</p>
              <div className="mt-4 overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="bg-secondary/60 text-left">
                    <tr><th className="p-3">Unit</th><th className="p-3">Spesifikasi</th><th className="p-3">Harian</th><th className="p-3">Mingguan</th><th className="p-3">Bulanan</th><th className="p-3">Setara/hari (bulanan)</th></tr>
                  </thead>
                  <tbody>
                    {unit.map((u) => (
                      <tr key={u.name} className="border-t border-border">
                        <td className="p-3 font-semibold">{u.name}</td>
                        <td className="p-3 text-muted-foreground">{u.specs}</td>
                        <td className="p-3">{u.daily}</td>
                        <td className="p-3">{u.weekly}</td>
                        <td className="p-3">{u.monthly}</td>
                        <td className="p-3">{rp(perHariBulanan(u))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}

        <section className="mx-auto max-w-4xl px-4 pb-12 sm:px-6">
          <h2 className="text-2xl font-bold">Cara menghitung biaya sewa</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5">
            <li>Hitung berapa hari kamu butuh unit. Satu hari = 24 jam sejak jam ambil.</li>
            <li>Untuk 1–4 hari, pakai tarif harian. Untuk 5 hari atau lebih, bandingkan dengan paket mingguan.</li>
            <li>Untuk 3 minggu atau lebih, paket bulanan biasanya paling hemat.</li>
            <li>Tambahkan ongkir kalau minta diantar. Ambil sendiri di Rawamangun gratis.</li>
          </ol>
          <h2 className="mt-10 text-2xl font-bold">Pertanyaan soal harga</h2>
          <div className="mt-4 space-y-4">
            {FAQ.map((f) => (
              <div key={f.q}><h3 className="font-semibold">{f.q}</h3><p className="mt-1 text-muted-foreground">{f.a}</p></div>
            ))}
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            <Link to="/sewa-laptop-harian-jakarta" className="rounded-xl border border-border p-4 text-sm font-medium hover:border-primary">Sewa laptop harian</Link>
            <Link to="/sewa-laptop-jakarta-bulanan" className="rounded-xl border border-border p-4 text-sm font-medium hover:border-primary">Sewa laptop bulanan</Link>
            <Link to="/sewa-macbook" className="rounded-xl border border-border p-4 text-sm font-medium hover:border-primary">Sewa MacBook</Link>
          </div>
        </section>
        <ArtikelTerkait halaman="sewa-laptop-harian-jakarta" judul="Panduan biaya & durasi sewa" />
      </main>
      <WaMelayang href={wa} />
    </div>
  );
}
