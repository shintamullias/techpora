import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  supabase, rp, hariDari, tambahHari, tglIndo, tglHariIndo, hitungOngkir, waLink, beririsan, pesanGalat, waktuPesanan, hitungDiskon, voucherBerlaku, JENIS_DOKUMEN, KATEGORI, totalItem,
  kelompokkanBayar, sisaTagihan, sudahJatuhTempo,
  type Pelanggan, type Unit, type Pesanan, type Pengaturan, type StatusPesanan, type Dokumen, type Pengeluaran,
  type Kategori, type Saring, type ItemPesanan,
  type Pic, type Tugas, type Voucher, type Pembayaran, kompresGambar } from "@/lib/supabase";
import TabKeuangan from "@/components/TabKeuangan";
import TabTugas from "@/components/TabTugas";
import TabPiutang from "@/components/TabPiutang";
import TabVoucher from "@/components/TabVoucher";
import Overview from "@/components/Overview";
import CrmPelanggan from "@/components/CrmPelanggan";
import PemilikBagiHasil from "@/components/PemilikBagiHasil";
import LaporanKeuangan from "@/components/LaporanKeuangan";
import AsetUnit from "@/components/AsetUnit";
import { ModalSerahTerima, ModalPengembalian, ModalPerpanjang } from "@/components/AksiPesanan";
import DokumenPesanan from "@/components/DokumenPesanan";
import BuktiBayar, { unggahBukti, perluBukti } from "@/components/BuktiBayar";
import TabLaporan from "@/components/TabLaporan";
import TabWhatsApp from "@/components/TabWhatsApp";
import TabAdmin from "@/components/TabAdmin";
import TabPengaturan from "@/components/TabPengaturan";
import TabMaintenance from "@/components/TabMaintenance";
import TabAI from "@/components/TabAI";
import { TabLeads } from "@/components/TabLeads";
import PusatNotifikasi from "@/components/PusatNotifikasi";
import { MfaTantangan, catatMasuk, pasangPencatatGalat } from "@/components/Keamanan";
import TabKalender, { type Maintenance } from "@/components/TabKalender";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Dashboard — Techpora" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: Dashboard,
});

const SUMBER_PELANGGAN: [string, string][] = [
  ["google_organik", "Google (pencarian)"], ["google_maps", "Google Maps"], ["google_ads", "Google Ads"],
  ["instagram", "Instagram"], ["tiktok", "TikTok"], ["threads", "Threads"], ["pelanggan_lama", "Pelanggan lama"],
  ["referensi", "Rekomendasi teman"], ["marketplace", "Marketplace"], ["lainnya", "Lainnya"],
];
const KODE_SUMBER = new Set(SUMBER_PELANGGAN.map(([v]) => v));

/** Tebak sumber dari pesan pertama pelanggan (kode "(Ref: …)" yang otomatis ditambahkan website / iklan IG). */
function sumberDariPesan(t: string): string {
  const x = t.toLowerCase();
  if (!x.trim()) return "";
  if (/ref:\s*ig ads|lihat iklan di instagram/.test(x)) return "instagram";
  const m = /\(ref:[^)]*?·\s*([a-z0-9.\- ]+)/.exec(x);
  const a = m ? m[1].trim() : "";
  if (a === "iklan" || a.includes("google ads") || /gclid/.test(x)) return "google_ads";
  if (a.includes("google")) return "google_organik";
  if (a.includes("instagram")) return "instagram";
  if (a.includes("tiktok")) return "tiktok";
  if (a.includes("threads")) return "threads";
  if (a.includes("facebook")) return "instagram";
  if (/\(ref:/.test(x)) return "google_organik";
  if (/maps|gmaps/.test(x)) return "google_maps";
  return "";
}

type LeadTerbuka = { id: string; dibuat_pada: string; kanal: string; halaman: string | null; sumber: string | null; medium: string | null; gclid: string | null; nama: string | null; status: string };

/** Terjemahkan atribusi lead website ke kode sumber pesanan. */
function sumberDariLead(l: Pick<LeadTerbuka, "sumber" | "medium" | "gclid">): string {
  const s = (l.sumber || "").toLowerCase();
  if (l.gclid || l.medium === "cpc") return "google_ads";
  if (s === "google") return "google_organik";
  if (s === "ig" || s.includes("instagram")) return "instagram";
  if (s.includes("tiktok")) return "tiktok";
  if (s.includes("threads")) return "threads";
  return "lainnya";
}

type Tab = "beranda" | "kalender" | "pesanan" | "tugas" | "pelanggan" | "unit" | "keuangan" | "piutang" | "voucher" | "laporan" | "whatsapp" | "admin" | "pengaturan" | "maintenance" | "ai" | "leads";

function Dashboard() {
  const nav = useNavigate();
  const [siap, setSiap] = useState(false);
  const [boleh, setBoleh] = useState(false);
  const [tab, setTab] = useState<Tab>("beranda");
  const [peran, setPeran] = useState("super");
  const [lihatUang, setLihatUang] = useState(true);
  const [mfaPerlu, setMfaPerlu] = useState(false);
  const [namaku, setNamaku] = useState("");
  const [menuBuka, setMenuBuka] = useState(false);
  // Isian awal formulir pesanan saat sel kalender diketuk.
  const [tugasBaru, setTugasBaru] = useState(false);
  const [maintenance, setMaintenance] = useState<Maintenance[]>([]);
  const [icsToken, setIcsToken] = useState("");
  const [isiBaru, setIsiBaru] = useState<{ unit_id?: string; mulai?: string } | null>(null);
  const [kat, setKat] = useState<Saring>("semua");
  const [pelanggan, setPelanggan] = useState<Pelanggan[]>([]);
  const [unit, setUnit] = useState<Unit[]>([]);
  const [pesanan, setPesanan] = useState<Pesanan[]>([]);
  const [set, setSet] = useState<Pengaturan>({ ongkir_per_km: 10000, ongkir_minimum: 50000 });
  const [biaya, setBiaya] = useState<Pengeluaran[]>([]);
  const [tugas, setTugas] = useState<Tugas[]>([]);
  const [pic, setPic] = useState<Pic[]>([]);
  const [voucher, setVoucher] = useState<Voucher[]>([]);
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([]);
  const [galat, setGalat] = useState("");

  const muat = async () => {
    const { data: sesi } = await supabase.auth.getSession();
    if (!sesi.session) return nav({ to: "/masuk" });
    const { data: me } = await supabase.from("profil").select("is_admin, nama, peran, aktif, lihat_keuangan").eq("id", sesi.session.user.id).maybeSingle();
    if (!me?.is_admin || me.aktif === false) { setBoleh(false); setSiap(true); return; }
    // 2FA: bila akun punya authenticator, wajib verifikasi kode dulu (aal2) sebelum data dimuat
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") { setMfaPerlu(true); setSiap(true); return; }
    setMfaPerlu(false);
    setPeran(me.peran || "super");
    setLihatUang(me.lihat_keuangan ?? ["super", "keuangan"].includes(me.peran || "super"));
    catatMasuk(sesi.session.user.id, sesi.session.user.email || "", aal?.currentLevel || "aal1");
    setNamaku((me.nama || "").split(" ")[0]);
    setBoleh(true);
    const [p, u, o, s, rh, b, tg, pc, vc, by, mt] = await Promise.all([
      supabase.from("pelanggan").select("*").order("dibuat_pada", { ascending: false }),
      supabase.from("unit").select("*").order("urutan"),
      supabase.from("pesanan").select("id, no_invoice, pelanggan_id, unit_id, durasi_tipe, durasi_jumlah, mulai, jam, jam_selesai, voucher_id, voucher_kode, diskon, selesai, total_hari, antar, alamat, jarak_km, harga_sewa, harga_antar, item, total, status, status_bayar, deposit, deposit_status, deposit_potong, kembali_pada, kembali_catatan, jatuh_tempo_bayar, batal_pada, batal_alasan, batal_oleh, catatan, sumber, dibuat_pada, token, ttd_nama, ttd_pada, ttd_setuju, pelanggan(nama, wa), unit(nama, kategori)").order("mulai", { ascending: false }),
      supabase.from("pengaturan").select("ongkir_per_km, ongkir_minimum").maybeSingle(),
      supabase.rpc("pengaturan_rahasia"),
      supabase.from("pengeluaran").select("*").order("tanggal", { ascending: false }),
      supabase.from("tugas").select("*, pic(nama, email), pelanggan(nama, wa)").order("jatuh_tempo", { ascending: false }),
      supabase.from("pic").select("*").order("nama"),
      supabase.from("voucher").select("*").order("dibuat_pada", { ascending: false }),
      supabase.from("pembayaran").select("*").order("tanggal", { ascending: false }),
      supabase.from("maintenance").select("*").order("mulai"),
    ]);
    setMaintenance(((mt.data as Maintenance[]) || []).filter((m) => m.status !== "batal"));
    setIcsToken((rh.data as { ics_token?: string } | null)?.ics_token || "");
    setTugas((tg.data as unknown as Tugas[]) || []);
    setPic((pc.data as Pic[]) || []);
    setVoucher((vc.data as Voucher[]) || []);
    setPembayaran((by.data as Pembayaran[]) || []);
    setBiaya((b.data as Pengeluaran[]) || []);
    setPelanggan((p.data as Pelanggan[]) || []);
    // Urut per kategori (laptop dulu, sepatu terakhir), lalu kode unit — dipakai di semua tampilan.
    const bobot = (k?: string) => (k === "laptop" ? 0 : k === "sepatu" ? 2 : 1);
    setUnit(((u.data as Unit[]) || []).sort((a, b) => bobot(a.kategori) - bobot(b.kategori) || a.id.localeCompare(b.id, "id", { numeric: true })));
    // Kolom dipilih eksplisit, jadi bentuk relasi harus dilepas dulu ke unknown.
    setPesanan((o.data as unknown as Pesanan[]) || []);
    if (s.data) setSet(s.data as Pengaturan);
    setSiap(true);
  };

  useEffect(() => { muat(); return pasangPencatatGalat(); }, []);

  // Auto-refresh saat kembali ke halaman (mis. habis input dari perangkat lain)
  // supaya data keuangan & pesanan selalu sinkron tanpa reload manual.
  useEffect(() => {
    const segarkan = () => { if (document.visibilityState === "visible") muat(); };
    window.addEventListener("focus", segarkan);
    document.addEventListener("visibilitychange", segarkan);
    return () => {
      window.removeEventListener("focus", segarkan);
      document.removeEventListener("visibilitychange", segarkan);
    };
  }, []);

  /* ---------- saringan kategori ----------
     Satu unit selalu milik tepat satu kategori, jadi seluruh tab cukup
     disaring lewat unit_id-nya. Pelanggan ikut tersaring dari pesanan. */
  const katUnit = useMemo(() => {
    const m: Record<string, string> = {};
    unit.forEach((u) => { m[u.id] = u.kategori || "laptop"; });
    return m;
  }, [unit]);

  const cocok = (unitId?: string | null) =>
    kat === "semua" || (!!unitId && katUnit[unitId] === kat);

  const unitTampil = useMemo(
    () => (kat === "semua" ? unit : unit.filter((u) => (u.kategori || "laptop") === kat)),
    [unit, kat],
  );
  const pesananTampil = useMemo(
    () => (kat === "semua" ? pesanan : pesanan.filter((p) => cocok(p.unit_id))),
    [pesanan, kat, katUnit],
  );
  const pelangganTampil = useMemo(() => {
    if (kat === "semua") return pelanggan;
    const ada = new Set(pesananTampil.map((p) => p.pelanggan_id));
    return pelanggan.filter((p) => ada.has(p.id));
  }, [pelanggan, pesananTampil, kat]);
  const biayaTampil = useMemo(() => {
    if (kat === "semua") return biaya;
    // Biaya kategori terpilih tampil penuh; biaya "umum" dibagi 50:50
    // (separuh dibebankan ke tiap kategori) supaya total tetap terbaca utuh.
    return biaya
      .filter((b) => {
        const kb = b.kategori_bisnis || "umum";
        return kb === kat || kb === "umum";
      })
      .map((b) => {
        const kb = b.kategori_bisnis || "umum";
        return kb === "umum"
          ? { ...b, jumlah: Math.round(b.jumlah / 2), keterangan: (b.keterangan ? b.keterangan + " " : "") + "(½ biaya umum)" }
          : b;
      });
  }, [biaya, kat]);

  if (!siap) return <Pusat>Memuat…</Pusat>;
  if (mfaPerlu) return <Pusat><MfaTantangan selesai={() => { setSiap(false); muat(); }} /></Pusat>;
  if (!boleh)
    return (
      <Pusat>
        <p className="mb-2 font-serif text-xl">Khusus admin</p>
        <Link to="/masuk" className="text-primary underline underline-offset-4">Masuk dengan akun admin</Link>
      </Pusat>
    );

  const aktif = pesananTampil.filter((p) => p.status === "berjalan").length;
  const akanDatang = pesananTampil.filter((p) => p.status === "dipesan").length;
  const hariIniIso = new Date().toISOString().slice(0, 10);
  const tugasHariIni = tugas.filter((t) =>
    (t.status === "menunggu" || t.status === "dikerjakan") && t.jatuh_tempo <= hariIniIso).length;
  const salam = (() => {
    const j = new Date().getHours();
    return j < 11 ? "Selamat pagi" : j < 15 ? "Selamat siang" : j < 19 ? "Selamat sore" : "Selamat malam";
  })();

  // Hak akses menu per peran (penjagaan tulis juga ditegakkan di database).
  const AKSES: Record<string, Tab[]> = {
    operasional: ["beranda", "leads", "kalender", "pesanan", "tugas", "pelanggan", "unit", "maintenance", "piutang", "whatsapp", "ai", "pengaturan"],
    keuangan: ["beranda", "leads", "pesanan", "pelanggan", "keuangan", "piutang", "voucher", "laporan", "ai", "pengaturan"],
    inventaris: ["beranda", "kalender", "unit", "maintenance", "tugas", "pengaturan"],
    pic: ["kalender", "tugas", "pengaturan"],
  };
  const UANG: Tab[] = ["keuangan", "piutang", "voucher", "laporan"];
  function bolehTab(k: Tab) {
    if (k === "admin") return peran === "super";
    if (UANG.includes(k) && !lihatUang) return false;
    if (peran === "super" || peran === "viewer") return true;
    return (AKSES[peran] || []).includes(k);
  }
  if (!bolehTab(tab)) setTimeout(() => setTab(peran === "pic" ? "tugas" : "beranda"), 0);

  // Menu mengikuti susunan aplikasi operasional: dikelompokkan Harian / Data / Uang.
  const IKON: Record<string, string> = {
    beranda: "M3 9.5 10 3l7 6.5M5 8.5V17h10V8.5",
    leads: "M3 4h14l-5 6v5l-4 2v-7L3 4Z",
    maintenance: "M12.5 3.5a3.5 3.5 0 0 0-4.3 4.3L3 13l2 2 5.2-5.2a3.5 3.5 0 0 0 4.3-4.3l-2 2-2-2 2-2Z",
    ai: "M10 2l1.6 4.4L16 8l-4.4 1.6L10 14l-1.6-4.4L4 8l4.4-1.6L10 2Zm5 10 .8 2.2 2.2.8-2.2.8L15 18l-.8-2.2-2.2-.8 2.2-.8.8-2.2Z",
    kalender: "M3 4h14v13H3V4Zm0 4h14M7 2v4m6-4v4",
    pesanan: "M4 4h10l1 3v9H4V4Zm0 4h11M7 12h5",
    tugas: "M3 3h14v14H3V3Zm3.5 7 2.5 2.5L14 7.5",
    pelanggan: "M7 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 8a5 5 0 0 1 10 0M13 4a3 3 0 0 1 0 6m5 7a5 5 0 0 0-4-4.9",
    unit: "M3 5h14v8H3V5Zm-1 11h16M8 16v1.5m4-1.5v1.5",
    keuangan: "M10 2v16M6 5h6a2 2 0 0 1 0 4H8a2 2 0 0 0 0 4h6",
    piutang: "M5 2h10v16l-2.5-1.5L10 18l-2.5-1.5L5 18V2Zm3 5h4m-4 4h4",
    voucher: "M2 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v2a2 2 0 0 0 0 2v2a2 2 0 0 0-2 2H4a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-2V7Zm10-2v10",
    laporan: "M3 17h14M5 14V9m4 5V5m4 9v-6m4 6V3",
    whatsapp: "M3 17l1.2-3.6A7 7 0 1 1 7 16.6L3 17Z",
    admin: "M10 2l6 2.5v5c0 4-2.7 7-6 8.5-3.3-1.5-6-4.5-6-8.5v-5L10 2Zm-2.5 8 2 2 3.5-3.5",
    pengaturan: "M10 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6.5-3a6.5 6.5 0 0 0-.1-1.2l1.6-1.3-1.5-2.6-2 .7a6.5 6.5 0 0 0-2-1.2L12 2H8l-.5 2.1a6.5 6.5 0 0 0-2 1.2l-2-.7L2 7.2l1.6 1.3a6.5 6.5 0 0 0 0 2.4L2 12.2l1.5 2.6 2-.7a6.5 6.5 0 0 0 2 1.2L8 17.4h4l.5-2.1a6.5 6.5 0 0 0 2-1.2l2 .7 1.5-2.6-1.6-1.3c.1-.4.1-.8.1-1.2Z",
  };
  const NAV_GRUP: [string, [Tab, string][]][] = [
    ["Harian", [["beranda", "Ringkasan"], ["leads", "Leads Website"], ["kalender", "Kalender Sewa"], ["pesanan", "Pemesanan"], ["tugas", "Tugas & PIC"]]],
    ["Data", [["pelanggan", "Pelanggan"], ["unit", "Inventaris"], ["maintenance", "Maintenance"]]],
    ["Uang", [["keuangan", "Keuangan"], ["piutang", "Piutang"], ["voucher", "Voucher"], ["laporan", "Laporan"]]],
    ["Lainnya", [["ai", "Asisten AI"], ["whatsapp", "Pusat WhatsApp"], ["admin", "Manajemen Admin"], ["pengaturan", "Pengaturan"]]],
  ].map(([g, items]) => [g, (items as [Tab, string][]).filter(([k]) => bolehTab(k))] as [string, [Tab, string][]]).filter(([, items]) => items.length > 0);
  const JUDUL_TAB: Record<Tab, string> = {
    beranda: "Ringkasan", leads: "Leads Website", kalender: "Kalender Sewa", pesanan: "Pemesanan", tugas: "Tugas & PIC",
    pelanggan: "Pelanggan", unit: "Inventaris", keuangan: "Keuangan", piutang: "Piutang", voucher: "Voucher",
    laporan: "Laporan & Analitik", whatsapp: "Pusat WhatsApp", admin: "Manajemen Admin", pengaturan: "Pengaturan",
    maintenance: "Maintenance", ai: "Asisten AI",
  };
  const grupUang = tab === "keuangan" || tab === "piutang" || tab === "voucher" || tab === "laporan";
  const grupData = tab === "pelanggan" || tab === "unit" || tab === "maintenance";
  const NAV_HP: [Tab, string, string][] = [
    ["beranda", "Beranda", IKON.beranda],
    ["kalender", "Kalender", IKON.kalender],
    ["pesanan", "Pesanan", IKON.pesanan],
    ["tugas", "Tugas", IKON.tugas],
    ["keuangan", "Uang", IKON.keuangan],
    ["pelanggan", "Data", IKON.pelanggan],
  ].filter(([k]) => bolehTab(k as Tab)) as [Tab, string, string][];
  const navAktif = (k: Tab) => tab === k || (k === "pelanggan" && grupData) || (k === "keuangan" && grupUang);
  const keluar = async () => { await supabase.auth.signOut(); nav({ to: "/masuk" }); };

  return (
    <div className="adm flex min-h-screen bg-[#F6F8FA] pb-24 text-slate-900 lg:pb-0">

      {/* Sidebar — gaya aplikasi operasional, hanya layar lebar */}
      {menuBuka && <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden" onClick={() => setMenuBuka(false)} />}
      <aside className={"fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col border-r border-border bg-white transition-transform lg:sticky lg:top-0 lg:w-60 lg:translate-x-0 " +
        (menuBuka ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex h-16 items-center gap-2.5 border-b border-border px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary font-bold text-white">T</div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Techpora</p>
            <p className="truncate text-[11px] text-muted-foreground">Operations Dashboard</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {NAV_GRUP.map(([grup, items]) => (
            <div key={grup} className="mb-4">
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">{grup}</p>
              <div className="space-y-0.5">
                {items.map(([k, label]) => {
                  const on = tab === k;
                  return (
                    <button key={k} onClick={() => { setTab(k); setMenuBuka(false); }}
                      className={"flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors " +
                        (on ? "bg-primary text-white shadow-sm" : "text-slate-600 hover:bg-slate-100")}>
                      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d={IKON[k]} /></svg>
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="border-t border-border p-3">
          <button onClick={keluar} className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50">Keluar</button>
        </div>
      </aside>

      {/* Kolom konten */}
      <div className="min-w-0 flex-1">
        {/* Bilah atas */}
        <header className="sticky top-0 z-20 border-b border-border bg-white/85 backdrop-blur-md">
          <div className="flex h-14 items-center gap-3 px-4 lg:h-16 lg:px-6">
            <button onClick={() => setMenuBuka(true)} aria-label="Buka menu"
              className="-ml-1 rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden">
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><path d="M3 5h14M3 10h14M3 15h14" /></svg>
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold sm:text-base">{JUDUL_TAB[tab]}</h1>
              <p className="hidden text-xs text-muted-foreground sm:block">{tglHariIndo(hariIniIso)}</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div className="hidden items-center gap-2 sm:flex">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
                  {(namaku || "A").slice(0, 1).toUpperCase()}
                </div>
                <p className="text-sm font-medium">{namaku || "Admin"}</p>
              </div>
              <PusatNotifikasi pesanan={pesanan} pembayaran={pembayaran} tugas={tugas} unit={unit} maintenance={maintenance} keTab={(k) => setTab(k as Tab)} lihatUang={lihatUang} />
              <button onClick={keluar}
                className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >Keluar</button>
            </div>
          </div>
        </header>

        <div className="px-4 pt-4 lg:px-6">
          <p className="text-sm text-slate-600">
            {salam}{namaku ? `, ${namaku}` : ""} 👋 — <b className="text-primary">{aktif}</b> unit di luar · <b className="text-amber-600">{akanDatang}</b> akan datang ·{" "}
            <button onClick={() => setTab("tugas")} className="underline-offset-4 hover:underline">
              <b className={tugasHariIni > 0 ? "text-rose-600" : "text-emerald-600"}>{tugasHariIni}</b> tugas hari ini
            </button>
          </p>

          {/* Saringan kategori (Semua / Laptop / Sepatu) */}
          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
            {([["semua","Semua"], ...KATEGORI.map((k) => [k.key, k.label])] as [Saring,string][]).map(([k,t]) => {
              const n = k === "semua" ? unit.length : unit.filter((u) => (u.kategori || "laptop") === k).length;
              return (
                <button key={k} onClick={() => setKat(k)}
                  className={"flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition " +
                    (kat===k ? "bg-primary text-white" : "border border-border bg-white text-slate-600 hover:bg-slate-50")}>
                  {t}<span className={kat===k ? "text-white/70" : "text-slate-400"}>{n}</span>
                </button>
              );
            })}
          </div>
        </div>

        <main className="space-y-4 px-4 py-4 lg:px-6">
        {galat && <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{galat}</p>}
        {tab === "beranda" && (
          <Overview pesanan={pesananTampil} pembayaran={pembayaran} unit={unitTampil} tugas={tugas} biaya={biaya} keTab={setTab}
            bookingBaru={() => { setIsiBaru({}); setTab("pesanan"); }} tugasBaru={() => { setTugasBaru(true); setTab("tugas"); }} />
        )}
        {grupData && (
          <div className="flex rounded-full border border-border bg-white p-1 shadow-sm lg:hidden">
            {([["pelanggan", "Pelanggan"], ["unit", "Inventaris"]] as [Tab, string][]).map(([k, t]) => (
              <button key={k} onClick={() => setTab(k)}
                className={"flex-1 rounded-full py-2 text-sm font-semibold transition " +
                  (tab === k ? "bg-primary text-white" : "text-slate-500")}>
                {t}
              </button>
            ))}
          </div>
        )}
        {grupUang && (
          <div className="flex rounded-full border border-border bg-white p-1 shadow-sm lg:hidden">
            {([["keuangan", "Keuangan"], ["piutang", "Piutang"], ["voucher", "Voucher"], ["laporan", "Laporan"]] as [Tab, string][]).map(([k, t]) => (
              <button key={k} onClick={() => setTab(k)}
                className={"flex-1 rounded-full py-2 text-sm font-semibold transition " +
                  (tab === k ? "bg-primary text-white" : "text-slate-500")}>
                {t}
              </button>
            ))}
          </div>
        )}
        {tab === "kalender" && <TabKalender pesanan={pesananTampil} unit={unitTampil} tugas={tugas} pic={pic} maintenance={maintenance}
          icsUrl={icsToken ? `${import.meta.env.VITE_SUPABASE_URL ?? "https://deegpogdpdhyzprjjksc.supabase.co"}/functions/v1/kalender-ics?t=${icsToken}` : ""} muat={muat} setGalat={setGalat} onBaru={(isi) => { setIsiBaru(isi || {}); setTab("pesanan"); }} />}
        {tab === "pesanan" && <TabPesanan pesanan={pesananTampil} pembayaran={pembayaran} pelanggan={pelanggan} unit={unitTampil} voucher={voucher} set={set} muat={muat} setGalat={setGalat} isiBaru={isiBaru} habisPakai={() => setIsiBaru(null)} />}
        {tab === "pelanggan" && (<>
          <CrmPelanggan pelanggan={pelangganTampil} pesanan={pesananTampil} pembayaran={pembayaran} muat={muat} setGalat={setGalat} />
          <div className="h-4" />
          <TabPelanggan pelanggan={pelangganTampil} pesanan={pesananTampil} muat={muat} setGalat={setGalat} />
        </>)}
        {tab === "unit" && <TabUnit unit={unitTampil} unitSemua={unit} kat={kat} set={set} muat={muat} setGalat={setGalat} pesanan={pesanan} pembayaran={pembayaran} biaya={biaya} />}
        {tab === "tugas" && <TabTugas tugas={tugas} pic={pic} pesanan={pesanan} muat={muat} setGalat={setGalat} bukaAwal={tugasBaru} habisBuka={() => setTugasBaru(false)} />}
        {tab === "keuangan" && (<>
          <TabKeuangan pesanan={pesananTampil} pembayaran={pembayaran} unit={unitTampil} biaya={biayaTampil} muat={muat} setGalat={setGalat} />
          <PemilikBagiHasil pesanan={pesanan} pembayaran={pembayaran} biaya={biaya} unit={unit} muatInduk={muat} setGalat={setGalat} />
        </>)}
        {tab === "piutang" && <TabPiutang pesanan={pesananTampil} pembayaran={pembayaran} muat={muat} setGalat={setGalat} />}
        {tab === "voucher" && <TabVoucher voucher={voucher} pesanan={pesanan} pelanggan={pelanggan} pembayaran={pembayaran} muat={muat} setGalat={setGalat} />}
        {tab === "laporan" && <LaporanKeuangan pesanan={pesanan} pembayaran={pembayaran} biaya={biaya} unit={unit} pelanggan={pelanggan} />}
        {tab === "laporan" && <div className="h-4" />}
        {tab === "laporan" && <TabLaporan pesanan={pesananTampil} pembayaran={pembayaran} biaya={biayaTampil} unit={unitTampil} pelanggan={pelanggan} />}
        {tab === "whatsapp" && <TabWhatsApp pesanan={pesananTampil} pembayaran={pembayaran} tugas={tugas} pic={pic} muat={muat} />}
        {tab === "admin" && <TabAdmin setGalat={setGalat} />}
        {tab === "pengaturan" && <TabPengaturan set={set} muat={muat} setGalat={setGalat} peran={peran} />}
        {tab === "maintenance" && <TabMaintenance unit={unit} muat={muat} setGalat={setGalat} />}
        {tab === "leads" && <TabLeads setGalat={setGalat} />}
        {tab === "ai" && <TabAI pesanan={pesanan} pembayaran={pembayaran} unit={unit} pelanggan={pelanggan} biaya={biaya} maintenance={maintenance} tugas={tugas} lihatUang={lihatUang} />}
        </main>
      </div>

      {/* Navigasi bawah — hanya HP, mudah dijangkau jempol */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-white/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-3xl">
          {NAV_HP.map(([k, label, d]) => {
            const on = navAktif(k);
            return (
              <button key={k} onClick={() => setTab(k)}
                className={"flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-semibold transition " + (on ? "text-primary" : "text-slate-400")}>
                <span className={"flex h-7 w-11 items-center justify-center rounded-full transition " + (on ? "bg-primary/10" : "")}>
                  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={on ? 2 : 1.6} strokeLinecap="round" strokeLinejoin="round">
                    <path d={d} />
                  </svg>
                </span>
                {label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

const Pusat = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center text-muted-foreground">{children}</div>
);

/* ============ TAB 0: BERANDA (hari ini) ============ */

const inp = "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

function Kol({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}

function Kartu({ children, judul, aksi }: { children: React.ReactNode; judul: string; aksi?: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">{judul}</h2>
        {aksi}
      </div>
      {children}
    </section>
  );
}

const warnaBar: Record<StatusPesanan, string> = {
  menunggu: "#94A3B8",
  dipesan: "#F59E0B",
  berjalan: "#3B82F6",
  selesai: "#10B981",
  batal: "#CBD5E1",
};

const warnaStatus: Record<StatusPesanan, string> = {
  menunggu: "bg-white text-slate-600 border-slate-300 border-dashed",
  dipesan: "bg-amber-50 text-amber-800 border-amber-200",
  berjalan: "bg-blue-50 text-blue-800 border-blue-200",
  selesai: "bg-emerald-50 text-emerald-800 border-emerald-200",
  batal: "bg-slate-100 text-slate-600 border-slate-200",
};

const labelStatus: Record<StatusPesanan, string> = {
  menunggu: "Menunggu konfirmasi", dipesan: "Dikonfirmasi", berjalan: "Berjalan", selesai: "Selesai", batal: "Dibatalkan",
};

/* ============ TAB 1: KALENDER ============ */
/* ============ TAB 2: PESANAN ============ */
function TabPesanan({ pesanan, pembayaran, pelanggan, unit, voucher, set, muat, setGalat, isiBaru, habisPakai }: {
  pesanan: Pesanan[]; pembayaran: Pembayaran[]; pelanggan: Pelanggan[]; unit: Unit[]; voucher: Voucher[]; set: Pengaturan; muat: () => void; setGalat: (s: string) => void;
  isiBaru?: { unit_id?: string; mulai?: string } | null; habisPakai?: () => void;
}) {
  const [cariP, setCariP] = useState("");
  const [fStat, setFStat] = useState("semua");
  const [batas, setBatas] = useState(30);
  const [buka, setBuka] = useState(false);
  const [edit, setEdit] = useState<string | null>(null);
  const kosong = { pelanggan_id: "", unit_id: "", durasi_tipe: "harian" as const, durasi_jumlah: 1, mulai: "", jam: "08:00", jam_selesai: "", voucher_id: "", antar: "tidak" as const, alamat: "", jarak: "", catatan: "", sumber: "", lead_id: "", item: [] as ItemPesanan[], status_bayar: "belum" as "belum" | "sebagian" | "lunas", dp: "", konfirmasi: true, deposit: "" };
  const [f, setF] = useState<any>(kosong);
  // Lead website 14 hari terakhir yang belum ditautkan ke pesanan, untuk dipilih saat mencatat booking.
  const [leadTerbuka, setLeadTerbuka] = useState<LeadTerbuka[]>([]);
  const [sibuk, setSibuk] = useState(false);
  const [bayarUntuk, setBayarUntuk] = useState<Pesanan | null>(null);
  const [dokUntuk, setDokUntuk] = useState<Pesanan | null>(null);
  const [modal, setModal] = useState<{ jenis: "serah" | "kembali" | "perpanjang"; p: Pesanan } | null>(null);
  const [fileBukti, setFileBukti] = useState<File | null>(null);
  const s = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));

  const tutup = () => { setBuka(false); setEdit(null); setF(kosong); };

  useEffect(() => {
    if (!buka || edit) return;
    const dari = new Date(Date.now() - 14 * 864e5).toISOString();
    supabase.from("leads").select("id, dibuat_pada, kanal, halaman, sumber, medium, gclid, nama, status")
      .is("pesanan_id", null).neq("status", "gagal").gte("dibuat_pada", dari).order("dibuat_pada", { ascending: false }).limit(60)
      .then(({ data }) => setLeadTerbuka((data as LeadTerbuka[]) || []));
  }, [buka, edit]);

  // Pesanan baru: sumber terisi otomatis (pelanggan lama → "Pelanggan lama", lalu sumber di data pelanggan). Admin tetap bisa mengganti.
  useEffect(() => {
    if (edit || !f.pelanggan_id || f.sumber) return;
    const pernah = pesanan.some((p) => p.pelanggan_id === f.pelanggan_id && p.status !== "batal");
    const dariPel = pelanggan.find((x) => x.id === f.pelanggan_id)?.sumber || "";
    const tebak = pernah ? "pelanggan_lama" : KODE_SUMBER.has(dariPel) ? dariPel : "";
    if (tebak) s("sumber", tebak);
  }, [f.pelanggan_id]); // eslint-disable-line react-hooks/exhaustive-deps

  const pilihLead = (id: string) => {
    const l = leadTerbuka.find((x) => x.id === id);
    setF((p: any) => ({ ...p, lead_id: id, sumber: l && (!p.sumber || p.sumber === "lainnya") ? sumberDariLead(l) : p.sumber }));
  };

  // Dibuka dari kalender: langsung tampilkan formulir dengan unit & tanggal terisi.
  useEffect(() => {
    if (!isiBaru) return;
    setEdit(null);
    setF({ ...kosong, unit_id: isiBaru.unit_id || "", mulai: isiBaru.mulai || "" });
    setBuka(true);
    habisPakai?.();
  }, [isiBaru]); // eslint-disable-line react-hooks/exhaustive-deps

  const bukaTambah = () => {
    if (buka && !edit) return tutup();
    setEdit(null); setF(kosong); setBuka(true);
  };

  /* Mengisi ulang formulir dari pesanan yang dipilih. Status tidak ikut
     diubah di sini — status tetap lewat tombol alur (diantar/kembali/batal). */
  const bukaEdit = (o: Pesanan) => {
    if (edit === o.id) return tutup();
    setEdit(o.id);
    setF({
      pelanggan_id: o.pelanggan_id, unit_id: o.unit_id,
      durasi_tipe: o.durasi_tipe, durasi_jumlah: o.durasi_jumlah || 1,
      mulai: o.mulai, jam: (o.jam || "08:00").slice(0, 5), jam_selesai: (o.jam_selesai || "").slice(0, 5), voucher_id: o.voucher_id || "",
      antar: o.antar || "tidak",
      alamat: o.alamat || "", jarak: String(o.jarak_km || ""), catatan: o.catatan || "", sumber: (o as any).sumber || "",
      item: Array.isArray(o.item) ? o.item.map((i) => ({ ...i })) : [],
      status_bayar: o.status_bayar || "belum", dp: "", deposit: o.deposit ? String(o.deposit) : "",
    });
    setBuka(true);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const u = unit.find((x) => x.id === f.unit_id);
  const tipeAda = useMemo(() => (u ? (["harian","mingguan","bulanan"] as const).filter((t) => u[t] > 0) : (["harian"] as const)), [u]);
  useEffect(() => { if (u && !tipeAda.includes(f.durasi_tipe)) s("durasi_tipe", tipeAda[0]); }, [f.unit_id]);

  const n = Math.max(1, Number(f.durasi_jumlah) || 1);
  // Hari dari baris "Perpanjangan N hari" ikut dihitung, supaya mengedit pesanan tidak mengembalikan tanggal kembali ke durasi awal.
  const hariPerpanjang = (f.item || []).reduce((a: number, i: ItemPesanan) => { const m = /^Perpanjangan (\d+) hari/.exec(i.nama || ""); return a + (m ? Number(m[1]) : 0); }, 0);
  const totalHari = hariDari(f.durasi_tipe, n) + hariPerpanjang;
  const selesai = f.mulai ? tambahHari(f.mulai, totalHari) : "";
  const hargaSewa = u ? (u[f.durasi_tipe as "harian"] || 0) * n : 0;
  const km = Math.max(0, Number(f.jarak) || 0);
  const hargaAntar = hitungOngkir(km, f.antar, set);
  const itemBersih: ItemPesanan[] = (f.item || [])
    .filter((i: ItemPesanan) => i.nama.trim() !== "" || Number(i.jumlah))
    .map((i: ItemPesanan) => ({ nama: i.nama.trim(), jumlah: Number(i.jumlah) || 0 }));
  const jumlahItem = totalItem(f.item);
  const jamKembali = f.jam_selesai || f.jam;
  // aturan voucher: kategori unit, pelanggan, segmen (baru/loyal), minimal transaksi, batas per pelanggan
  const riwayatPel = pesanan.filter((p) => p.pelanggan_id === f.pelanggan_id && p.id !== edit && p.status !== "batal");
  const konteksV = (v: Voucher) => ({ kategori: u?.kategori, pelangganId: f.pelanggan_id, jumlahSewa: riwayatPel.length,
    pakaiPelanggan: riwayatPel.filter((p) => p.voucher_id === v.id).length, hargaSewa });
  const pilihanVoucher = voucher.filter((v) => v.id === f.voucher_id || voucherBerlaku(v, f.durasi_tipe, f.mulai, konteksV(v)));
  const vDipilih = voucher.find((v) => v.id === f.voucher_id) || null;
  const diskon = hitungDiskon(vDipilih, hargaSewa);
  const total = hargaSewa - diskon + hargaAntar + jumlahItem;

  const setItem = (idx: number, patch: Partial<ItemPesanan>) =>
    setF((p: any) => ({ ...p, item: p.item.map((it: ItemPesanan, i: number) => (i === idx ? { ...it, ...patch } : it)) }));
  const tambahItem = () => setF((p: any) => ({ ...p, item: [...(p.item || []), { nama: "", jumlah: 0 }] }));
  const hapusItem = (idx: number) => setF((p: any) => ({ ...p, item: p.item.filter((_: ItemPesanan, i: number) => i !== idx) }));

  // Bentrok dihitung sampai jam: kembali 10.00 lalu disewa lagi 13.00 di hari yang sama tidak dianggap bentrok.
  const bentrok = useMemo(() => {
    if (!f.unit_id || !f.mulai) return null;
    const ini = waktuPesanan({ mulai: f.mulai, selesai, jam: f.jam, jam_selesai: jamKembali });
    return pesanan.find((p) => {
      if (p.id === edit || p.unit_id !== f.unit_id || p.status === "batal" || p.status === "selesai") return false;
      const w = waktuPesanan(p);
      return beririsan(ini.dari, ini.sampai, w.dari, w.sampai);
    });
  }, [f.unit_id, f.mulai, f.jam, jamKembali, selesai, pesanan, edit]);

  const simpan = async () => {
    if (!f.pelanggan_id || !f.unit_id || !f.mulai) return setGalat("Pelanggan, unit, dan tanggal mulai wajib diisi.");
    if (!edit && !f.sumber) return setGalat("Pilih sumber pelanggan (dari mana dia tahu Techpora) supaya iklan dan konten bisa diukur sampai jadi pesanan.");
    if (vDipilih && vDipilih.bisa_digabung === false && (f.item || []).some((i: ItemPesanan) => Number(i.jumlah) < 0))
      return setGalat(`Voucher ${vDipilih.kode} tidak bisa digabung dengan diskon lain. Hapus baris diskon atau pilih voucher lain.`);
    // Booking terkonfirmasi tidak boleh bentrok (dijaga juga oleh database); Pending boleh disimpan dulu.
    const statusBaru = edit ? undefined : (f.konfirmasi ? "dipesan" : "menunggu");
    const aktifLagi = edit ? pesanan.find((p) => p.id === edit)?.status : statusBaru;
    if (bentrok && aktifLagi !== "menunggu") {
      const w = waktuPesanan(bentrok);
      return setGalat(`Bentrok dengan ${bentrok.pelanggan?.nama || "pesanan lain"} (${tglIndo(bentrok.mulai)} ${w.dari.slice(11)} – ${tglIndo(bentrok.selesai)} ${w.sampai.slice(11)}). Ubah jam/tanggal/unit, atau simpan sebagai Menunggu konfirmasi.`);
    }
    setSibuk(true); setGalat("");
    const isi = {
      pelanggan_id: f.pelanggan_id, unit_id: f.unit_id, durasi_tipe: f.durasi_tipe, durasi_jumlah: n,
      mulai: f.mulai, jam: f.jam, jam_selesai: f.jam_selesai || null, selesai, total_hari: totalHari,
      voucher_id: vDipilih?.id || null, voucher_kode: vDipilih?.kode || null, diskon, antar: f.antar,
      alamat: f.alamat.trim(), jarak_km: km, harga_sewa: hargaSewa, harga_antar: hargaAntar,
      deposit: Number(String(f.deposit || "").replace(/\D/g, "")) || 0,
      ...(!edit || !pesanan.find((x) => x.id === edit)?.deposit_status || pesanan.find((x) => x.id === edit)?.deposit_status === "tidak" || pesanan.find((x) => x.id === edit)?.deposit_status === "belum"
        ? { deposit_status: Number(String(f.deposit || "").replace(/\D/g, "")) ? "belum" : "tidak" } : {}),
      item: itemBersih, total, catatan: f.catatan.trim(), sumber: f.sumber || null,
      ...(statusBaru ? { status: statusBaru } : {}),
    };
    const dp = Number(String(f.dp || "").replace(/\D/g, ""));
    if (!edit && f.status_bayar === "sebagian" && !dp) { setSibuk(false); return setGalat("Isi jumlah DP yang sudah dibayar."); }
    const { data: hasil, error } = edit
      ? await supabase.from("pesanan").update(isi).eq("id", edit).select("id").single()
      : await supabase.from("pesanan").insert(isi).select("id").single();
    // Pembayaran selalu dicatat di tabel pembayaran; status bayar dihitung otomatis dari situ.
    const awal = f.status_bayar === "lunas" ? total : f.status_bayar === "sebagian" ? dp : 0;
    if (!error && !edit && awal > 0 && hasil?.id) {
      let bukti: string | null = null;
      try { if (fileBukti) bukti = await unggahBukti(hasil.id, fileBukti); } catch (e) { setGalat("Pesanan tersimpan, tapi bukti gagal diunggah: " + (e as Error).message); }
      setFileBukti(null);
      const { error: e2 } = await supabase.from("pembayaran").insert({ pesanan_id: hasil.id, jumlah: awal, bukti, tanggal: new Date().toISOString().slice(0, 10), metode: "transfer", catatan: f.status_bayar === "lunas" ? "Lunas saat pemesanan" : "DP saat pemesanan" });
      if (e2) { setSibuk(false); return setGalat(e2.message); }
    }
    if (!error && !edit && f.lead_id && hasil?.id) {
      const { error: e3 } = await supabase.from("leads").update({ pesanan_id: hasil.id, status: "jadi" }).eq("id", f.lead_id);
      if (e3) setGalat("Pesanan tersimpan, tapi lead gagal ditautkan: " + e3.message);
    }
    setSibuk(false);
    if (error) return setGalat(pesanGalat(error.message));
    tutup(); muat();
  };

  const hapusPesanan = async (o: Pesanan) => {
    const nama = o.pelanggan?.nama || "pelanggan ini";
    if (!confirm(`Hapus permanen pesanan ${nama} · ${o.unit_id} (${tglIndo(o.mulai)})?\n\nData ini tidak bisa dikembalikan. Kalau sewanya cuma batal, pakai tombol Batal saja supaya riwayatnya tetap tersimpan.`)) return;
    const { error } = await supabase.from("pesanan").delete().eq("id", o.id);
    if (error) return setGalat(error.message);
    if (edit === o.id) tutup();
    muat();
  };

  const ubahStatus = async (id: string, status: StatusPesanan) => {
    let ekstra: Record<string, unknown> = {};
    if (status === "batal") {
      const alasan = prompt("Alasan pembatalan?");
      if (alasan === null) return;
      ekstra = { batal_alasan: alasan.trim() || null };
    }
    const { error } = await supabase.from("pesanan").update({ status, ...ekstra }).eq("id", id);
    if (error) return setGalat(pesanGalat(error.message));
    if (status === "batal") {
      const net = pembayaran.filter((b) => b.pesanan_id === id).reduce((s, b) => s + (b.jenis === "refund" ? -1 : 1) * b.jumlah, 0);
      if (net > 0) alert(`Pesanan dibatalkan. Ada uang masuk ${rp(net)} — kalau dikembalikan, catat refund lewat tombol Pembayaran.`);
    }
    muat();
  };

  return (
    <>
      {dokUntuk && <DokumenPesanan p={dokUntuk} unit={unit} pembayaran={pembayaran} onTutup={() => setDokUntuk(null)} />}
      {bayarUntuk && <BuktiBayar pesanan={bayarUntuk} onTutup={() => setBayarUntuk(null)} onUbah={muat} />}
      {modal?.jenis === "serah" && <ModalSerahTerima p={modal.p} setGalat={setGalat} onTutup={() => setModal(null)} onSelesai={() => { setModal(null); muat(); }} />}
      {modal?.jenis === "kembali" && <ModalPengembalian p={modal.p} unit={unit} setGalat={setGalat} onTutup={() => setModal(null)} onSelesai={() => { setModal(null); muat(); }} />}
      {modal?.jenis === "perpanjang" && <ModalPerpanjang p={modal.p} unit={unit} setGalat={setGalat} onTutup={() => setModal(null)} onSelesai={() => { setModal(null); muat(); }} />}
      <Kartu judul="Pesanan" aksi={
        <button onClick={bukaTambah} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">
          {buka && !edit ? "Tutup" : "+ Tambah"}
        </button>}>
        {buka && (
          <div className="mb-4 space-y-3 rounded-xl border border-border bg-secondary/40 p-3">
            {edit && <p className="text-sm font-semibold text-foreground">Edit pesanan</p>}
            {pelanggan.length === 0 && <p className="text-sm text-destructive">Tambahkan pelanggan dulu di tab Pelanggan.</p>}
            <Kol label="Pelanggan">
              <select value={f.pelanggan_id} onChange={(e) => { const id = e.target.value; const lama = !edit && pesanan.some((p) => p.pelanggan_id === id && p.status !== "batal"); setF((p: any) => ({ ...p, pelanggan_id: id, sumber: lama && !p.sumber ? "pelanggan_lama" : p.sumber })); }} className={inp}>
                <option value="">— pilih —</option>
                {pelanggan.map((p) => <option key={p.id} value={p.id}>{p.nama} · {p.wa}</option>)}
              </select>
            </Kol>
            <Kol label="Unit">
              <select value={f.unit_id} onChange={(e) => s("unit_id", e.target.value)} className={inp}>
                <option value="">— pilih —</option>
                {unit.filter((x) => (x.aktif && (x.kondisi || "baik") === "baik") || x.id === f.unit_id).map((x) => <option key={x.id} value={x.id}>{x.id} · {x.nama} · {rp(x.harian)}/hari</option>)}
              </select>
            </Kol>
            {u && (
              <>
                <div className="flex gap-2">
                  {tipeAda.map((t) => (
                    <button key={t} onClick={() => s("durasi_tipe", t)}
                      className={"flex-1 rounded-lg border px-2 py-2 text-sm font-semibold capitalize " + (f.durasi_tipe===t?"border-primary bg-primary/5 text-primary":"border-border text-muted-foreground")}>{t}</button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Kol label={`Jumlah ${f.durasi_tipe === "harian" ? "hari" : f.durasi_tipe === "mingguan" ? "minggu" : "bulan"}`}>
                    <input type="number" min={1} value={f.durasi_jumlah} onChange={(e) => s("durasi_jumlah", e.target.value)} className={inp} />
                  </Kol>
                  <Kol label="Tanggal mulai"><input type="date" value={f.mulai} onChange={(e) => s("mulai", e.target.value)} className={inp} /></Kol>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Kol label="Jam ambil"><input type="time" value={f.jam} onChange={(e) => s("jam", e.target.value)} className={inp} /></Kol>
                  <Kol label="Jam kembali"><input type="time" value={jamKembali} onChange={(e) => s("jam_selesai", e.target.value === f.jam ? "" : e.target.value)} className={inp} /></Kol>
                </div>
                {f.durasi_tipe === "harian" && n >= 3 && u.mingguan > 0 && (() => {
                  const harian = u.harian * n; const mgg = u.mingguan * Math.ceil(n / 7); const nMgg = Math.ceil(n / 7);
                  return (
                    <p className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-900">
                      Tawarkan paket mingguan: {nMgg} minggu ({nMgg * 7} hari) {rp(mgg)} vs {n} hari harian {rp(harian)}
                      {mgg <= harian ? ` — pelanggan hemat ${rp(harian - mgg)} dan dapat ${nMgg * 7 - n} hari ekstra.` : ` — selisih ${rp(mgg - harian)} untuk ${nMgg * 7 - n} hari ekstra.`}
                      {" "}<button type="button" onClick={() => setF((p: any) => ({ ...p, durasi_tipe: "mingguan", durasi_jumlah: nMgg }))} className="font-semibold underline">Ganti ke mingguan</button>
                    </p>
                  );
                })()}
                {f.mulai && <p className="text-xs text-muted-foreground">Ambil <b className="text-foreground">{tglIndo(f.mulai)} {f.jam}</b> · kembali <b className="text-foreground">{tglIndo(selesai)} {jamKembali}</b></p>}
                {bentrok && (() => { const w = waktuPesanan(bentrok); return (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                    Bentrok: {bentrok.unit_id} dipakai {bentrok.pelanggan?.nama} {tglIndo(bentrok.mulai)} {w.dari.slice(11)} – {tglIndo(bentrok.selesai)} {w.sampai.slice(11)}. Geser jam atau tanggal, atau pilih unit lain.
                  </p>); })()}
                <div className="flex gap-2">
                  {([["tidak","Ambil sendiri"],["antar","Antar saja"],["pp","Antar + jemput"]] as const).map(([k,t]) => (
                    <button key={k} onClick={() => s("antar", k)}
                      className={"flex-1 rounded-lg border px-2 py-2 text-xs font-semibold " + (f.antar===k?"border-primary bg-primary/5 text-primary":"border-border text-muted-foreground")}>{t}</button>
                  ))}
                </div>
                {f.antar !== "tidak" && (
                  <>
                    <Kol label="Alamat"><input value={f.alamat} onChange={(e) => s("alamat", e.target.value)} placeholder="Jalan, patokan" className={inp} /></Kol>
                    <Kol label="Jarak (km)"><input type="number" min={0} value={f.jarak} onChange={(e) => s("jarak", e.target.value)} className={inp} /></Kol>
                    <p className="text-xs text-muted-foreground">{rp(set.ongkir_per_km)}/km, minimum {rp(set.ongkir_minimum)}.</p>
                  </>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <Kol label="Deposit / jaminan (Rp)"><input inputMode="numeric" value={f.deposit} onChange={(e) => s("deposit", e.target.value)} placeholder="0 = tanpa deposit" className={inp} /></Kol>
                  <Kol label={edit ? "Sumber pelanggan" : "Sumber pelanggan *"}><select value={f.sumber || ""} onChange={(e) => s("sumber", e.target.value)} className={inp + (!edit && !f.sumber ? " border-amber-400" : "")}>
                    <option value="">Pilih sumber…</option>
                    {SUMBER_PELANGGAN.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select></Kol>
                  {!edit && (
                    <div className="col-span-2">
                      <Kol label="Tempel pesan pertama pelanggan (opsional, sumber terisi otomatis)">
                        <textarea rows={2} placeholder="Contoh: Halo, mau sewa laptop (Ref: /sewa-laptop-jakarta · Google Ads)" className={inp}
                          onChange={(e) => { const t = sumberDariPesan(e.target.value); if (t) s("sumber", t); }} />
                      </Kol>
                      <p className="mt-1 text-[11px] text-muted-foreground">Cek pesan pertama di WA: ada “· Google Ads” / “· iklan” = Google Ads, “Ref: IG Ads” / “lihat iklan di Instagram” = Instagram, “Ref: …” tanpa kata iklan = Google (pencarian). Tidak ada Ref → tanya pelanggan “tahu Techpora dari mana?”. Pelanggan yang pernah sewa terisi “Pelanggan lama” otomatis.</p>
                    </div>
                  )}
                  {!edit && (
                    <Kol label="Lead website (opsional)"><select value={f.lead_id || ""} onChange={(e) => pilihLead(e.target.value)} className={inp}>
                      <option value="">{leadTerbuka.length ? "Bukan dari lead website" : "Tidak ada lead terbuka"}</option>
                      {leadTerbuka.map((l) => (
                        <option key={l.id} value={l.id}>
                          {tglIndo(l.dibuat_pada.slice(0, 10))} {new Date(l.dibuat_pada).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} · {SUMBER_PELANGGAN.find(([v]) => v === sumberDariLead(l))?.[1]} · {l.halaman || "-"}{l.nama ? ` · ${l.nama}` : ""}
                        </option>
                      ))}
                    </select></Kol>
                  )}
                  <Kol label="Catatan"><input value={f.catatan} onChange={(e) => s("catatan", e.target.value)} className={inp} /></Kol>
                </div>
                {(() => { const c = pelanggan.find((x) => x.id === f.pelanggan_id); return c?.blacklist ? (
                  <p className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-800"><b>Pelanggan ini di-blacklist</b>{c.blacklist_alasan ? `: ${c.blacklist_alasan}` : ""}. Booking baru akan ditolak.</p>) : c && !c.terverifikasi ? (
                  <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">Pelanggan ini <b>belum diverifikasi</b>. Cek identitas & dokumen di menu Pelanggan sebelum unit diserahkan.</p>) : null; })()}

                <Kol label="Voucher">
                  <select value={f.voucher_id} onChange={(e) => s("voucher_id", e.target.value)} className={inp}>
                    <option value="">Tanpa voucher</option>
                    {pilihanVoucher.map((v) => (
                      <option key={v.id} value={v.id}>{v.kode} · {v.tipe === "persen" ? `${v.nilai}%` : rp(v.nilai)}{v.periode !== "semua" ? ` · ${v.periode}` : ""}</option>
                    ))}
                  </select>
                </Kol>
                {voucher.some((v) => v.aktif) && pilihanVoucher.length === 0 && (
                  <p className="-mt-1 text-xs text-muted-foreground">Tidak ada voucher yang berlaku untuk sewa {f.durasi_tipe}{f.mulai ? ` mulai ${tglIndo(f.mulai)}` : ""}.</p>
                )}

                {!edit && (
                  <label className="flex items-start gap-2 rounded-lg border border-border px-3 py-2.5 text-sm">
                    <input type="checkbox" className="mt-0.5" checked={f.konfirmasi} onChange={(e) => s("konfirmasi", e.target.checked)} />
                    <span><b>Langsung konfirmasi</b><br /><span className="text-xs text-muted-foreground">Unit dikunci untuk jadwal ini. Matikan untuk menyimpan sebagai “Menunggu konfirmasi” (unit belum dikunci).</span></span>
                  </label>
                )}
                {edit ? (
                  <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-muted-foreground">
                    Status bayar: <b className="text-foreground">{f.status_bayar === "lunas" ? "Lunas" : f.status_bayar === "sebagian" ? "DP / sebagian" : f.status_bayar === "refund" ? "Refund" : "Belum bayar"}</b> — dihitung otomatis dari riwayat pembayaran. Tambah pembayaran atau refund lewat tombol Pembayaran.
                  </p>
                ) : (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground">Pembayaran</p>
                  <div className="flex gap-2">
                    {([["belum","Belum bayar"],["sebagian","DP / sebagian"],["lunas","Lunas"]] as const).map(([k,t]) => (
                      <button key={k} type="button" onClick={() => s("status_bayar", k)}
                        className={"flex-1 rounded-lg border px-2 py-2 text-xs font-semibold " + (f.status_bayar===k?"border-primary bg-primary/5 text-primary":"border-border text-muted-foreground")}>{t}</button>
                    ))}
                  </div>
                  {f.status_bayar !== "belum" && (
                    <label className={inp + " block cursor-pointer truncate text-sm text-slate-600"}>
                      {fileBukti ? `📎 ${fileBukti.name}` : "📎 Foto bukti transfer (disarankan)"}
                      <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => setFileBukti(e.target.files?.[0] || null)} />
                    </label>
                  )}
                  {f.status_bayar === "sebagian" && !edit && (
                    <Kol label="Jumlah DP yang sudah masuk (Rp)"><input inputMode="numeric" value={f.dp} onChange={(e) => s("dp", e.target.value)} placeholder="mis. 100000" className={inp} /></Kol>
                  )}
                </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-muted-foreground">Tambahan &amp; diskon</p>
                    <button onClick={tambahItem} className="rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-foreground">+ Baris</button>
                  </div>
                  {(f.item || []).length === 0 && (
                    <p className="text-xs text-muted-foreground">Belum ada. Pakai ini untuk sewa mouse, tas, denda telat, atau potongan harga.</p>
                  )}
                  {(f.item || []).map((it: ItemPesanan, i: number) => {
                    const potongan = Number(it.jumlah) < 0;
                    return (
                      <div key={i} className="space-y-2 rounded-lg border border-border bg-white p-2">
                        <div className="flex min-w-0 gap-2">
                          <input value={it.nama} onChange={(e) => setItem(i, { nama: e.target.value })}
                            placeholder={potongan ? "Diskon langganan" : "Sewa mouse"} className={inp + " min-w-0 flex-1"} />
                          <button onClick={() => hapusItem(i)} aria-label="Hapus baris"
                            className="shrink-0 rounded-lg border border-border px-3 text-sm font-semibold text-muted-foreground">×</button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <select value={potongan ? "kurang" : "tambah"}
                            onChange={(e) => setItem(i, { jumlah: Math.abs(Number(it.jumlah) || 0) * (e.target.value === "kurang" ? -1 : 1) })}
                            className={inp + " min-w-0"}>
                            <option value="tambah">Tambah</option>
                            <option value="kurang">Diskon</option>
                          </select>
                          <input type="number" inputMode="numeric" min={0} value={Math.abs(Number(it.jumlah) || 0) || ""}
                            onChange={(e) => setItem(i, { jumlah: (Number(e.target.value) || 0) * (potongan ? -1 : 1) })}
                            placeholder="Rp" className={inp + " min-w-0"} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl border-2 border-dashed border-border p-3 text-sm">
                  <Baris k={`${u.nama} · ${n} ${f.durasi_tipe}`} v={hargaSewa} />
                  {diskon > 0 && <Baris k={`Voucher ${vDipilih?.kode}`} v={-diskon} />}
                  {f.antar !== "tidak" && <Baris k={`Antar${f.antar === "pp" ? " + jemput" : ""} ${km} km`} v={hargaAntar} />}
                  {itemBersih.map((it, i) => <Baris key={i} k={it.nama || (it.jumlah < 0 ? "Diskon" : "Tambahan")} v={it.jumlah} />)}
                  <div className="mt-2 flex items-baseline justify-between border-t border-border pt-2">
                    <span className="font-semibold text-muted-foreground">TOTAL</span>
                    <span className="font-serif text-2xl text-foreground">{rp(total)}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={simpan} disabled={sibuk} className="flex-1 rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground disabled:opacity-60">
                    {sibuk ? "Menyimpan…" : edit ? "Simpan perubahan" : "Simpan pesanan"}
                  </button>
                  <button onClick={tutup} className="rounded-lg border border-border px-4 py-3 text-sm font-semibold text-foreground">Batal</button>
                </div>
              </>
            )}
          </div>
        )}

        {pesanan.length > 0 && (
          <div className="mb-3 flex gap-2">
            <input value={cariP} onChange={(e) => { setCariP(e.target.value); setBatas(30); }} placeholder="Cari nama, unit, no. invoice…" className={inp} />
            <select value={fStat} onChange={(e) => { setFStat(e.target.value); setBatas(30); }} className={inp + " w-auto"}>
              <option value="semua">Semua status</option><option value="aktif">Aktif (menunggu/dipesan/berjalan)</option>
              <option value="menunggu">Menunggu</option><option value="dipesan">Dipesan</option><option value="berjalan">Berjalan</option>
              <option value="selesai">Selesai</option><option value="batal">Batal</option><option value="belum">Belum lunas</option>
            </select>
          </div>
        )}
        {(() => {
          const q = cariP.trim().toLowerCase();
          const hasil = pesanan.filter((p) =>
            (fStat === "semua" || (fStat === "aktif" ? ["menunggu", "dipesan", "berjalan"].includes(p.status) : fStat === "belum" ? p.status !== "batal" && p.status_bayar !== "lunas" && p.status_bayar !== "refund" : p.status === fStat)) &&
            (!q || `${p.pelanggan?.nama || ""} ${p.unit_id} ${p.unit?.nama || ""} ${p.no_invoice || ""} ${p.pelanggan?.wa || ""}`.toLowerCase().includes(q)));
          return (<>
        {hasil.length === 0 ? <p className="py-6 text-center text-sm text-slate-400">{pesanan.length ? "Tidak ada pesanan yang cocok dengan pencarian/filter." : "Belum ada pesanan."}</p> : (
          <ul className="space-y-2.5 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
            {hasil.slice(0, batas).map((p) => (
              <li key={p.id} className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
                <div className="h-1" style={{ background: warnaBar[p.status] }} />
                <div className="p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-900">{p.pelanggan?.nama}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-600">{p.unit_id}</span> · {tglHariIndo(p.mulai)} {waktuPesanan(p).dari.slice(11)} → {tglHariIndo(p.selesai)} {waktuPesanan(p).sampai.slice(11)}
                      </p>
                      <p className="text-xs text-slate-400">{p.durasi_jumlah} {p.durasi_tipe}{p.antar !== "tidak" ? ` · antar ${p.jarak_km} km` : ""}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-lg font-bold text-slate-900">{rp(p.total)}</p>
                      {p.status === "batal" && p.batal_pada && (
                        <p className="text-[11px] text-slate-500">Dibatalkan {new Date(p.batal_pada).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}{p.batal_oleh ? ` oleh ${p.batal_oleh}` : ""}{p.batal_alasan ? ` · ${p.batal_alasan}` : ""}</p>
                      )}
                      {!!p.deposit && <p className="text-[11px] text-slate-600">Deposit {rp(p.deposit)} · {({ belum: "belum diterima", diterima: "dipegang", dikembalikan: "sudah dikembalikan", dipotong: `dipotong ${rp(p.deposit_potong || 0)}`, tidak: "" } as Record<string, string>)[p.deposit_status || "belum"]}</p>}
                      {p.kembali_catatan && <p className="text-[11px] text-slate-600">Kondisi kembali: {p.kembali_catatan}</p>}
                      {!!p.diskon && <p className="text-[11px] text-emerald-700">Voucher {p.voucher_kode} −{rp(p.diskon)}</p>}
                      {(p.item || []).length > 0 && (
                        <p className="text-[11px] text-slate-400">
                          {(p.item || []).map((it) => `${it.nama || (it.jumlah < 0 ? "Diskon" : "Tambahan")} ${it.jumlah < 0 ? "−" : "+"}${rp(Math.abs(it.jumlah))}`).join(" · ")}
                        </p>
                      )}
                      <span className={"mt-0.5 inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold " + warnaStatus[p.status]}>{labelStatus[p.status]}</span>
                      {(p.status !== "batal" || p.status_bayar === "refund") && (
                        <span className={"ml-1 mt-0.5 inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold " + (p.status_bayar === "lunas" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : p.status_bayar === "refund" ? "border-violet-200 bg-violet-50 text-violet-700" : p.status_bayar === "sebagian" ? "border-amber-200 bg-amber-50 text-amber-700" : "border-rose-200 bg-rose-50 text-rose-700")}>
                          {p.status_bayar === "lunas" ? "Lunas" : p.status_bayar === "sebagian" ? "DP" : p.status_bayar === "refund" ? "Refund" : "Belum bayar"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className={"mt-2.5 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium " + (p.ttd_setuju ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700")}>
                    <span className={"h-1.5 w-1.5 shrink-0 rounded-full " + (p.ttd_setuju ? "bg-emerald-500" : "bg-amber-500")} />
                    <span className="truncate">
                      {p.ttd_setuju
                        ? `Ditandatangani${p.ttd_nama ? ` · ${p.ttd_nama}` : ""}${p.ttd_pada ? ` · ${new Date(p.ttd_pada).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}` : ""}`
                        : "Perjanjian belum ditandatangani"}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {!p.ttd_setuju && p.pelanggan?.wa && (
                      <a href={waLink(p.pelanggan.wa, `Halo kak ${p.pelanggan.nama}, ini perjanjian sewa ${p.unit?.nama} untuk ${tglIndo(p.mulai)}. Mohon dibaca lalu tanda tangan langsung di halaman ini ya:\n\n${typeof window !== "undefined" ? window.location.origin : "https://techpora.id"}/ttd/${p.token}\n\nNanti saat serah terima tinggal cek unit, tidak perlu tanda tangan lagi 🙏`)}
                        target="_blank" rel="noreferrer"
                        className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90">Kirim link TTD</a>
                    )}
                    {p.status === "menunggu" && <Aksi onClick={() => ubahStatus(p.id, "dipesan")}>Konfirmasi</Aksi>}
                    {p.status === "dipesan" && <Aksi onClick={() => setModal({ jenis: "serah", p })}>Serah terima</Aksi>}
                    {p.status === "berjalan" && <Aksi onClick={() => setModal({ jenis: "kembali", p })}>Unit kembali</Aksi>}
                    {(p.status === "berjalan" || p.status === "dipesan") && <Aksi onClick={() => setModal({ jenis: "perpanjang", p })}>Perpanjang</Aksi>}
                    <Aksi onClick={() => setDokUntuk(p)}>Dokumen</Aksi>
                    {p.status !== "batal" && p.status !== "selesai" && <Aksi onClick={() => ubahStatus(p.id, "batal")}>Batal</Aksi>}
                    <Aksi onClick={() => bukaEdit(p)}>{edit === p.id ? "Tutup edit" : "Edit"}</Aksi>
                    {p.pelanggan?.wa && (
                      <a href={waLink(p.pelanggan.wa, `Halo kak ${p.pelanggan.nama}, konfirmasi sewa ${p.unit?.nama} ${tglIndo(p.mulai)} — ${tglIndo(p.selesai)} pukul ${p.jam}. Total ${rp(p.total)}. Terima kasih 🙏`)}
                        target="_blank" rel="noreferrer" className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600">WhatsApp</a>
                    )}
                    <a href={`/ttd/${p.token}`} target="_blank" rel="noreferrer"
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600">Perjanjian</a>
                    {(() => {
                      const milik = pembayaran.filter((b) => b.pesanan_id === p.id);
                      const kurang = milik.filter(perluBukti).length;
                      return (
                        <button onClick={() => setBayarUntuk(p)}
                          className={"rounded-lg border px-3 py-1.5 text-xs font-semibold " + (kurang ? "border-amber-300 bg-amber-50 text-amber-800" : "border-slate-200 text-slate-600")}>
                          Pembayaran{milik.length ? ` (${milik.length})` : ""}{kurang ? ` · ${kurang} tanpa bukti` : ""}
                        </button>
                      );
                    })()}
                    <button onClick={() => hapusPesanan(p)}
                      className="ml-auto rounded-lg px-2 py-1.5 text-xs font-semibold text-red-400 hover:text-red-600">Hapus</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        {hasil.length > batas && <button onClick={() => setBatas(batas + 30)} className="mt-3 w-full rounded-lg border border-border bg-white py-2.5 text-sm font-semibold text-slate-600">Tampilkan lebih banyak ({hasil.length - batas} lagi)</button>}
          </>);
        })()}
      </Kartu>
    </>
  );
}

const Aksi = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
  <button onClick={onClick} className="rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-secondary">{children}</button>
);

const Baris = ({ k, v }: { k: string; v: number }) => (
  <div className="flex items-baseline justify-between gap-2 py-0.5">
    <span className="text-muted-foreground">{k}</span>
    <span className="flex-1 border-b border-dotted border-border" />
    {/* Potongan ditulis dengan tanda minus di depan, bukan "Rp-20.000". */}
    <span className={v < 0 ? "text-emerald-700" : "text-foreground"}>
      {v < 0 ? `− ${rp(Math.abs(v))}` : rp(v)}
    </span>
  </div>
);

/* ============ TAB 3: PELANGGAN ============ */
function TabPelanggan({ pelanggan, pesanan, muat, setGalat }: { pelanggan: Pelanggan[]; pesanan: Pesanan[]; muat: () => void; setGalat: (s: string) => void }) {
  const kosong = { nama: "", wa: "", instagram: "", alamat: "", no_darurat: "", catatan: "" };
  const [f, setF] = useState(kosong);
  const [buka, setBuka] = useState(false);
  const [edit, setEdit] = useState<string | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const [cari, setCari] = useState("");
  const s = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const tutup = () => { setBuka(false); setEdit(null); setF(kosong); };

  const bukaTambah = () => {
    if (buka && !edit) return tutup();
    setEdit(null); setF(kosong); setBuka(true);
  };

  const bukaEdit = (o: Pelanggan) => {
    if (edit === o.id) return tutup();
    setEdit(o.id);
    setF({
      nama: o.nama || "", wa: o.wa || "", instagram: o.instagram || "",
      alamat: o.alamat || "", no_darurat: o.no_darurat || "", catatan: o.catatan || "",
    });
    setBuka(true);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const simpan = async () => {
    if (!f.nama.trim() || !f.wa.trim()) return setGalat("Nama dan nomor WA wajib diisi.");
    setSibuk(true); setGalat("");
    const isi = { ...f, nama: f.nama.trim(), wa: f.wa.trim() };
    const { error } = edit
      ? await supabase.from("pelanggan").update(isi).eq("id", edit)
      : await supabase.from("pelanggan").insert(isi);
    setSibuk(false);
    if (error) return setGalat(error.message);
    tutup(); muat();
  };

  const hapus = async (id: string) => {
    const { error } = await supabase.from("pelanggan").delete().eq("id", id);
    if (error) return setGalat("Tidak bisa dihapus, kemungkinan masih terpakai di pesanan.");
    if (edit === id) tutup();
    muat();
  };

  const daftar = pelanggan.filter((p) => (p.nama + p.wa + p.instagram).toLowerCase().includes(cari.toLowerCase()));

  return (
    <Kartu judul="Pelanggan" aksi={
      <button onClick={bukaTambah} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">
        {buka && !edit ? "Tutup" : "+ Tambah"}
      </button>}>
      {buka && (
        <div className="mb-4 space-y-3 rounded-xl border border-border bg-secondary/40 p-3">
          {edit && <p className="text-sm font-semibold text-foreground">Edit pelanggan</p>}
          <Kol label="Nama sesuai KTP"><input value={f.nama} onChange={(e) => s("nama", e.target.value)} className={inp} /></Kol>
          <div className="grid grid-cols-2 gap-3">
            <Kol label="Nomor WhatsApp"><input value={f.wa} onChange={(e) => s("wa", e.target.value)} placeholder="08…" className={inp} /></Kol>
            <Kol label="Instagram"><input value={f.instagram} onChange={(e) => s("instagram", e.target.value)} placeholder="@user" className={inp} /></Kol>
          </div>
          <Kol label="Alamat"><input value={f.alamat} onChange={(e) => s("alamat", e.target.value)} className={inp} /></Kol>
          <Kol label="Nomor darurat"><input value={f.no_darurat} onChange={(e) => s("no_darurat", e.target.value)} className={inp} /></Kol>
          <Kol label="Catatan verifikasi"><input value={f.catatan} onChange={(e) => s("catatan", e.target.value)} placeholder="mis. KTP + KTM ok, GetContact bersih" className={inp} /></Kol>
          <div className="flex gap-2">
            <button onClick={simpan} disabled={sibuk} className="flex-1 rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground disabled:opacity-60">
              {sibuk ? "Menyimpan…" : edit ? "Simpan perubahan" : "Simpan pelanggan"}
            </button>
            <button onClick={tutup} className="rounded-lg border border-border px-4 py-3 text-sm font-semibold text-foreground">Batal</button>
          </div>
        </div>
      )}

      {pelanggan.length > 4 && <input value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari nama / WA…" className={inp + " mb-3"} />}

      {daftar.length === 0 ? <p className="text-sm text-muted-foreground">Belum ada pelanggan.</p> : (
        <ul className="space-y-2 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
          {daftar.map((p) => (
            <KartuPelanggan key={p.id} p={p} jml={pesanan.filter((o) => o.pelanggan_id === p.id).length} riwayat={pesanan.filter((o) => o.pelanggan_id === p.id)} muat={muat}
              hapus={hapus} setGalat={setGalat} bukaEdit={bukaEdit} sedangEdit={edit === p.id} />
          ))}
        </ul>
      )}
    </Kartu>
  );
}

function KartuPelanggan({ p, jml, riwayat, muat, hapus, setGalat, bukaEdit, sedangEdit }: {
  p: Pelanggan; jml: number; riwayat: Pesanan[]; muat: () => void; hapus: (id: string) => void; setGalat: (s: string) => void;
  bukaEdit: (p: Pelanggan) => void; sedangEdit: boolean;
}) {
  const [buka, setBuka] = useState(false);
  const [dok, setDok] = useState<Dokumen[]>([]);
  const [sibuk, setSibuk] = useState("");

  const muatDok = async () => {
    const { data } = await supabase.from("dokumen").select("*").eq("pelanggan_id", p.id);
    setDok((data as Dokumen[]) || []);
  };

  const unggah = async (jenis: string, file: File) => {
    if (file.size > 10 * 1024 * 1024) return setGalat("Ukuran file maksimal 10 MB.");
    setSibuk(jenis); setGalat("");
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${p.id}/${jenis}-${Date.now()}.${ext}`;
      file = await kompresGambar(file);
      const { error: e1 } = await supabase.storage.from("dokumen").upload(path, file);
      if (e1) throw e1;
      const { error: e2 } = await supabase.from("dokumen").insert({ pelanggan_id: p.id, jenis, path, nama_file: file.name });
      if (e2) throw e2;
      await muatDok();
    } catch (e: any) {
      setGalat("Gagal mengunggah: " + String(e?.message || e));
    } finally { setSibuk(""); }
  };

  const lihat = async (d: Dokumen) => {
    const { data, error } = await supabase.storage.from("dokumen").createSignedUrl(d.path, 600);
    if (error) return setGalat(error.message);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  };

  const hapusDok = async (d: Dokumen) => {
    await supabase.storage.from("dokumen").remove([d.path]);
    await supabase.from("dokumen").delete().eq("id", d.id);
    muatDok();
  };

  const lengkap = JENIS_DOKUMEN.filter((j) => j.wajib).every((j) => dok.some((d) => d.jenis === j.key));

  return (
    <li className="rounded-xl border border-border">
      <button onClick={() => { setBuka(!buka); if (!buka && !dok.length) muatDok(); }} className="flex w-full items-start justify-between gap-3 p-3 text-left">
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground">{p.nama}
            <button onClick={async () => {
              if (!p.terverifikasi && !confirm(`Tandai ${p.nama} sudah diverifikasi (identitas & dokumen dicek)?`)) return;
              const { error } = await supabase.from("pelanggan").update({ terverifikasi: !p.terverifikasi, verifikasi_pada: p.terverifikasi ? null : new Date().toISOString() }).eq("id", p.id);
              if (error) setGalat(error.message); else muat();
            }} className={"ml-1.5 rounded-full px-2 py-0.5 align-middle text-[10px] font-semibold " + (p.terverifikasi ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700")}>
              {p.terverifikasi ? "✓ Terverifikasi" : "Belum diverifikasi"}
            </button>
          </p>
          <p className="truncate text-xs text-muted-foreground">{p.wa}{p.instagram && ` · ${p.instagram}`}</p>
          {p.catatan && <p className="mt-1 text-xs text-muted-foreground">{p.catatan}</p>}
        </div>
        <div className="shrink-0 text-right">
          <span className="block text-xs text-muted-foreground">{jml}× sewa</span>
          <span className="text-xs text-muted-foreground">{buka ? "tutup" : "berkas"}</span>
        </div>
      </button>

      {buka && (
        <div className="space-y-3 border-t border-border p-3">
          {p.alamat && <p className="text-xs text-muted-foreground"><b className="text-foreground">Alamat:</b> {p.alamat}</p>}
          {p.no_darurat && <p className="text-xs text-muted-foreground"><b className="text-foreground">Darurat:</b> {p.no_darurat}</p>}
          {riwayat.length > 0 && (
            <div className="rounded-lg border border-border">
              <p className="border-b border-border px-2.5 py-1.5 text-[11px] font-semibold text-muted-foreground">
                Riwayat transaksi · {riwayat.filter((o) => o.status !== "batal").length} sewa · {rp(riwayat.filter((o) => o.status !== "batal").reduce((a, o) => a + o.total, 0))}
              </p>
              <ul className="divide-y divide-border/60">
                {riwayat.slice(0, 15).map((o) => (
                  <li key={o.id} className="flex justify-between gap-2 px-2.5 py-1.5 text-[11px]">
                    <span className="truncate">{tglIndo(o.mulai)} · {o.unit_id} {o.unit?.nama}</span>
                    <span className={"shrink-0 " + (o.status === "batal" ? "text-slate-400 line-through" : o.status_bayar === "lunas" ? "text-emerald-700" : "text-rose-600")}>{rp(o.total)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Berkas persyaratan {dok.length > 0 && (lengkap ? <span className="text-primary">· wajib lengkap</span> : <span className="text-amber-700">· belum lengkap</span>)}
            </p>
            <div className="space-y-2">
              {JENIS_DOKUMEN.map((j) => {
                const ada = dok.filter((d) => d.jenis === j.key);
                return (
                  <div key={j.key} className="rounded-lg border border-border p-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm text-foreground">
                        {j.label} {j.wajib && <span className="text-destructive">*</span>}
                      </span>
                      <label className="shrink-0 cursor-pointer rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-secondary">
                        {sibuk === j.key ? "Mengunggah…" : ada.length ? "+ Tambah" : "Unggah"}
                        <input type="file" accept="image/*,application/pdf" className="hidden" disabled={sibuk === j.key}
                          onChange={(e) => { const file = e.target.files?.[0]; if (file) unggah(j.key, file); e.target.value = ""; }} />
                      </label>
                    </div>
                    {ada.map((d) => (
                      <div key={d.id} className="mt-1.5 flex items-center gap-2 rounded bg-secondary/60 px-2 py-1.5">
                        <button onClick={() => lihat(d)} className="min-w-0 flex-1 truncate text-left text-xs text-primary underline underline-offset-2">
                          {d.nama_file || "lihat berkas"}
                        </button>
                        <button onClick={() => hapusDok(d)} className="shrink-0 text-xs text-muted-foreground">hapus</button>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Berkas tersimpan privat. Tautan yang dibuka hanya berlaku 10 menit.</p>
          </div>

          <div className="flex gap-1.5 border-t border-border pt-3">
            <a href={waLink(p.wa)} target="_blank" rel="noreferrer" className="rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-foreground">WhatsApp</a>
            <button onClick={() => bukaEdit(p)} className="rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-foreground">
              {sedangEdit ? "Tutup edit" : "Edit"}
            </button>
            {jml === 0 && <button onClick={() => hapus(p.id)} className="ml-auto text-xs text-muted-foreground underline underline-offset-2">Hapus pelanggan</button>}
          </div>
        </div>
      )}
    </li>
  );
}

/* ============ TAB 4: UNIT ============ */
function TabUnit({ unit, unitSemua, kat, set, muat, setGalat, pesanan, pembayaran, biaya }: {
  unit: Unit[]; unitSemua: Unit[]; kat: Saring; set: Pengaturan; muat: () => void; setGalat: (s: string) => void;
  pesanan: Pesanan[]; pembayaran: Pembayaran[]; biaya: Pengeluaran[];
}) {
  const [aset, setAset] = useState<string>("");
  /* Nilai awal ikut kategori yang sedang dipilih: sepatu memakai bagi hasil
     investor 40%, laptop memakai porsi Techpora 70%. */
  const bawaan = (k: Saring) => {
    const kategori: Kategori = k === "sepatu" ? "sepatu" : "laptop";
    return {
      id: "", nama: "", spek: "", harian: "", mingguan: "", bulanan: "",
      modal: "", nilai_ganti: "", kategori,
      pemilik: kategori === "sepatu" ? "" : "Techpora",
      porsi: kategori === "sepatu" ? "40" : "70",
    };
  };
  const [f, setF] = useState(() => bawaan(kat));
  const [buka, setBuka] = useState(false);
  const [edit, setEdit] = useState<string | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const [ongkir, setOngkir] = useState(set);
  const s = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const tutup = () => { setBuka(false); setEdit(null); setF(bawaan(kat)); };

  const bukaTambah = () => {
    if (buka && !edit) return tutup();
    setEdit(null); setF(bawaan(kat)); setBuka(true);
  };

  const bukaEdit = (u: Unit) => {
    if (edit === u.id) return tutup();
    setEdit(u.id);
    setF({
      id: u.id, nama: u.nama || "", spek: u.spek || "",
      harian: String(u.harian || ""), mingguan: String(u.mingguan || ""), bulanan: String(u.bulanan || ""),
      modal: String(u.modal || ""), nilai_ganti: String(u.nilai_ganti || ""),
      pemilik: u.pemilik || "", porsi: String(u.porsi_pemilik ?? ""),
      kategori: (u.kategori || "laptop") as Kategori,
    });
    setBuka(true);
  };

  const simpan = async () => {
    if (!f.id.trim() || !f.nama.trim()) return setGalat("Kode unit dan nama wajib diisi.");
    setSibuk(true); setGalat("");
    const isi = {
      nama: f.nama.trim(), spek: f.spek.trim(), kategori: f.kategori,
      harian: Number(f.harian) || 0, mingguan: Number(f.mingguan) || 0, bulanan: Number(f.bulanan) || 0,
      modal: Number(f.modal) || 0, nilai_ganti: Number(f.nilai_ganti) || 0,
      pemilik: f.pemilik.trim() || "Techpora", porsi_pemilik: Number(f.porsi) || 0,
    };
    const { error } = edit
      ? await supabase.from("unit").update(isi).eq("id", edit)
      : await supabase.from("unit").insert({
          id: f.id.trim().toUpperCase(),
          urutan: Math.max(0, ...unitSemua.map((u) => u.urutan || 0)) + 1,
          ...isi,
        });
    setSibuk(false);
    if (error) return setGalat(error.code === "23505" ? "Kode unit itu sudah dipakai." : error.message);
    tutup(); muat();
  };

  const ubah = async (id: string, patch: Partial<Unit>) => {
    const { error } = await supabase.from("unit").update(patch).eq("id", id);
    if (error) setGalat(error.message); else muat();
  };

  return (
    <>
      {aset && unitSemua.find((x) => x.id === aset) && <AsetUnit u={unitSemua.find((x) => x.id === aset)!} pesanan={pesanan} pembayaran={pembayaran} biaya={biaya} onTutup={() => setAset("")} muat={muat} setGalat={setGalat} />}
      <Kartu judul="Unit" aksi={
        <button onClick={bukaTambah} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">
          {buka && !edit ? "Tutup" : "+ Tambah"}
        </button>}>
        {buka && (
          <div className="mb-4 space-y-3 rounded-xl border border-border bg-secondary/40 p-3">
            <p className="text-sm font-semibold text-foreground">
              {edit ? `Edit unit ${edit}` : "Unit baru"}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Kol label="Kode unit">
                <input value={f.id} onChange={(e) => s("id", e.target.value)} disabled={!!edit}
                  placeholder={f.kategori === "sepatu" ? "SS-008" : "TP-07"}
                  className={inp + (edit ? " opacity-60" : "")} />
              </Kol>
              <Kol label="Kategori">
                <select value={f.kategori} onChange={(e) => s("kategori", e.target.value)} className={inp}>
                  {KATEGORI.map((k) => <option key={k.key} value={k.key}>{k.label}</option>)}
                </select>
              </Kol>
            </div>
            <Kol label="Nama"><input value={f.nama} onChange={(e) => s("nama", e.target.value)} placeholder={f.kategori === "sepatu" ? "ZENITH FG WhiteGold" : "Lenovo ThinkPad"} className={inp} /></Kol>
            <Kol label={f.kategori === "sepatu" ? "Jenis & ukuran" : "Spesifikasi"}>
              <input value={f.spek} onChange={(e) => s("spek", e.target.value)} placeholder={f.kategori === "sepatu" ? "Bola · uk 43" : "i3 · 8GB · SSD 256GB"} className={inp} />
            </Kol>
            <div className="grid grid-cols-3 gap-2">
              <Kol label="Harian"><input type="number" value={f.harian} onChange={(e) => s("harian", e.target.value)} className={inp} /></Kol>
              <Kol label="Mingguan"><input type="number" value={f.mingguan} onChange={(e) => s("mingguan", e.target.value)} className={inp} /></Kol>
              <Kol label="Bulanan"><input type="number" value={f.bulanan} onChange={(e) => s("bulanan", e.target.value)} className={inp} /></Kol>
            </div>
            <p className="text-xs text-muted-foreground">Isi 0 kalau durasi itu tidak ditawarkan.</p>
            <div className="grid grid-cols-2 gap-3">
              <Kol label="Modal / harga beli"><input type="number" value={f.modal} onChange={(e) => s("modal", e.target.value)} placeholder="3000000" className={inp} /></Kol>
              <Kol label="Nilai ganti bila hilang"><input type="number" value={f.nilai_ganti} onChange={(e) => s("nilai_ganti", e.target.value)} placeholder="3500000" className={inp} /></Kol>
            </div>
            <p className="text-xs text-muted-foreground">Modal dipakai menghitung balik modal. Nilai ganti muncul di perjanjian sewa.</p>
            <div className="grid grid-cols-2 gap-3">
              <Kol label="Pemilik unit"><input value={f.pemilik} onChange={(e) => s("pemilik", e.target.value)} placeholder="Techpora / nama investor" className={inp} /></Kol>
              <Kol label="Porsi pemilik (%)"><input type="number" value={f.porsi} onChange={(e) => s("porsi", e.target.value)} className={inp} /></Kol>
            </div>
            <div className="flex gap-2">
              <button onClick={simpan} disabled={sibuk} className="flex-1 rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground disabled:opacity-60">
                {sibuk ? "Menyimpan…" : edit ? "Simpan perubahan" : "Simpan unit"}
              </button>
              <button onClick={tutup} className="rounded-lg border border-border px-4 py-3 text-sm font-semibold text-foreground">Batal</button>
            </div>
          </div>
        )}

        {unit.length === 0 && (
          <p className="rounded-lg bg-secondary px-3 py-2 text-sm text-muted-foreground">
            Belum ada unit di kategori ini.
          </p>
        )}

        <ul className="space-y-2 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
          {unit.map((u) => (
            <li key={u.id} className={"rounded-xl border p-3 " + (u.aktif ? "border-border" : "border-dashed border-border opacity-60")}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">
                    <span className="font-mono text-xs text-muted-foreground">{u.id}</span> · {u.nama}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{u.spek}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {rp(u.harian)}/hari{u.mingguan ? ` · ${rp(u.mingguan)}/mgg` : ""}{u.bulanan ? ` · ${rp(u.bulanan)}/bln` : ""}
                  </p>
                  <p className="text-xs text-muted-foreground">Modal {rp(u.modal)} · {u.pemilik} ({u.porsi_pemilik}%)</p>
                </div>
                <div className="flex shrink-0 flex-col gap-1.5">
                  <button onClick={() => setAset(u.id)} className="rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-foreground">Aset</button>
                  <button onClick={() => bukaEdit(u)}
                    className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
                    {edit === u.id ? "Tutup" : "Edit"}
                  </button>
                  <select value={u.kondisi || "baik"} onChange={(e) => ubah(u.id, { kondisi: e.target.value as Unit["kondisi"] })}
                    className={"rounded-lg border px-1.5 py-1 text-xs font-semibold " + (u.kondisi === "rusak" ? "border-rose-300 text-rose-700" : u.kondisi === "maintenance" ? "border-amber-300 text-amber-700" : "border-border text-foreground")}>
                    <option value="baik">Baik</option><option value="maintenance">Maintenance</option><option value="rusak">Rusak</option>
                  </select>
                  <button onClick={() => ubah(u.id, { aktif: !u.aktif })}
                    className="rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-foreground">
                    {u.aktif ? "Nonaktifkan" : "Aktifkan"}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Kartu>

      <Kartu judul="Ongkir">
        <div className="grid grid-cols-2 gap-3">
          <Kol label="Per km"><input type="number" value={ongkir.ongkir_per_km} onChange={(e) => setOngkir({ ...ongkir, ongkir_per_km: Number(e.target.value) || 0 })} className={inp} /></Kol>
          <Kol label="Minimum"><input type="number" value={ongkir.ongkir_minimum} onChange={(e) => setOngkir({ ...ongkir, ongkir_minimum: Number(e.target.value) || 0 })} className={inp} /></Kol>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Contoh: 3 km → {rp(Math.max(ongkir.ongkir_minimum, 3 * ongkir.ongkir_per_km))} · 8 km → {rp(Math.max(ongkir.ongkir_minimum, 8 * ongkir.ongkir_per_km))}
        </p>
        <button
          onClick={async () => {
            const { error } = await supabase.from("pengaturan").update(ongkir).eq("id", true);
            if (error) setGalat(error.message); else muat();
          }}
          className="mt-3 w-full rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground">Simpan ongkir</button>
      </Kartu>
    </>
  );
}
