// Bangun peta "artikel terkait" untuk halaman uang (area/layanan) dari artikel blog yang terbit.
// Jalankan: node scripts/artikel-terkait.mjs  → menulis src/data/artikel-terkait.ts
import fs from "node:fs";
import path from "node:path";

const DIR = "src/content/blog/generated";
const posts = fs.readdirSync(DIR).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")));
const teks = (p) => `${p.slug} ${p.title} ${JSON.stringify(p.keywords || "")}`.toLowerCase();

const HALAMAN = {
  "sewa-laptop-jakarta": ["jakarta", "harian", "murah", "biaya", "deposit"],
  "sewa-laptop-jakarta-selatan": ["jakarta selatan", "jakarta-selatan", "kantor", "startup"],
  "sewa-laptop-jakarta-timur": ["jakarta timur", "jakarta-timur", "rawamangun", "umkm", "mahasiswa"],
  "sewa-laptop-jakarta-barat": ["jakarta barat", "jakarta-barat", "event", "kantor"],
  "sewa-laptop-jakarta-utara": ["jakarta utara", "jakarta-utara", "event", "pameran"],
  "sewa-laptop-jakarta-pusat": ["jakarta pusat", "jakarta-pusat", "kantor", "seminar"],
  "sewa-laptop-tangerang": ["tangerang", "kantor", "wfh"],
  "sewa-laptop-bekasi": ["bekasi", "kantor", "umkm"],
  "sewa-laptop-depok": ["depok", "mahasiswa", "skripsi"],
  "sewa-laptop-bogor": ["bogor", "mahasiswa", "skripsi"],
  "sewa-laptop-bandung": ["bandung", "mahasiswa", "event"],
  "sewa-laptop-jogja": ["jogja", "yogyakarta", "mahasiswa"],
  "sewa-laptop-rawamangun": ["rawamangun", "unj", "mahasiswa", "jakarta timur"],
  "sewa-laptop-pulogadung": ["pulogadung", "rawamangun", "umkm", "jakarta timur"],
  "sewa-laptop-cempaka-putih": ["cempaka", "mahasiswa", "jakarta pusat"],
  "sewa-laptop-matraman": ["matraman", "jakarta timur", "mahasiswa"],
  "sewa-laptop-event-jakarta": ["event", "seminar", "pelatihan", "hackathon", "pameran", "proyektor"],
  "sewa-laptop-ujian-online": ["ujian", "cpns", "tes online", "utbk", "zoom"],
  "sewa-laptop-skripsi": ["skripsi", "sidang", "tugas akhir", "mahasiswa"],
  "sewa-laptop-kantor": ["kantor", "perusahaan", "karyawan", "umkm", "wfh"],
  "sewa-laptop-mahasiswa-jakarta": ["mahasiswa", "skripsi", "kuliah", "sidang"],
  "sewa-laptop-harian-jakarta": ["harian", "per hari", "mendadak", "biaya"],
  "sewa-laptop-jakarta-bulanan": ["bulanan", "harian vs bulanan", "resign", "wfh", "kantor"],
  "sewa-laptop-jakarta-pribadi": ["pribadi", "deposit", "ktp", "syarat", "pertama kali"],
  "sewa-macbook": ["macbook", "editing", "desain", "content creator"],
  "sewa-printer-jakarta": ["printer", "cetak", "event"],
  "sewa-proyektor-jakarta": ["proyektor", "presentasi", "seminar", "event"],
};

const peta = {};
for (const [hal, kunci] of Object.entries(HALAMAN)) {
  const skor = posts.map((p) => {
    const t = teks(p);
    let s = 0;
    kunci.forEach((k, i) => { if (t.includes(k)) s += kunci.length - i + 1; });
    return { p, s };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || (b.p.date || "").localeCompare(a.p.date || ""));
  peta[hal] = skor.slice(0, 6).map(({ p }) => ({ slug: p.slug, title: p.title }));
}

const out = `// Dibuat otomatis oleh scripts/artikel-terkait.mjs — jangan diedit manual.\nexport type ArtikelTerkait = { slug: string; title: string };\nexport const artikelTerkait: Record<string, ArtikelTerkait[]> = ${JSON.stringify(peta, null, 2)};\n`;
fs.writeFileSync("src/data/artikel-terkait.ts", out);
console.log(Object.entries(peta).map(([k, v]) => `${k}: ${v.length}`).join("\n"));
