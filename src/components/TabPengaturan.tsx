import RiwayatCadangan from "./RiwayatCadangan";
import { useEffect, useState } from "react";
import { supabase, rp, KATEGORI_BIAYA, teksKebijakanTelat, hitungDendaTelat, type Pengaturan } from "@/lib/supabase";
import { KOLOM_KONFIG, muatUlangKonfigurasi, type Konfigurasi } from "@/lib/konfigurasi";
import { PanelKeamanan } from "./Keamanan";
import TtdPemilik from "./TtdPemilik";

const inp = "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

const BAGIAN = [
  { key: "bisnis", label: "Profil bisnis" },
  { key: "ttd", label: "Tanda tangan" },
  { key: "sewa", label: "Aturan sewa & harga" },
  { key: "denda", label: "Denda & pembatalan" },
  { key: "keuangan", label: "Keuangan & invoice" },
  { key: "notif", label: "Notifikasi" },
  { key: "integrasi", label: "Integrasi & AI" },
  { key: "keamanan", label: "Keamanan akun" },
  { key: "sistem", label: "Status sistem" },
  { key: "riwayat", label: "Riwayat & cadangan" },
] as const;
type Bagian = (typeof BAGIAN)[number]["key"];

const NOTIF: [string, string][] = [
  ["wa_pelanggan", "Pesan WhatsApp otomatis ke pelanggan (konfirmasi, bayar, pengingat)"],
  ["wa_pic", "Pesan WhatsApp tugas ke PIC"],
  ["pengingat_bayar", "Pengingat tagihan jatuh tempo"],
  ["pengingat_maintenance", "Pengingat maintenance rutin jadi tugas"],
];

function Kartu({ judul, ket, children, simpan, tersimpan }: { judul: string; ket?: string; children: React.ReactNode; simpan?: () => void; tersimpan?: boolean }) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
      <div className="border-b border-border px-5 py-4">
        <h3 className="text-sm font-semibold text-slate-900">{judul}</h3>
        {ket && <p className="mt-0.5 text-xs text-muted-foreground">{ket}</p>}
      </div>
      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">{children}</div>
      {simpan && (
        <div className="flex justify-end border-t border-border px-5 py-3">
          <button onClick={simpan} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90">{tersimpan ? "✓ Tersimpan" : "Simpan"}</button>
        </div>
      )}
    </section>
  );
}

export default function TabPengaturan({ muat, setGalat, peran = "super" }: { set: Pengaturan; muat: () => void; setGalat: (s: string) => void; peran?: string }) {
  const [aktif, setAktif] = useState<Bagian>("bisnis");
  const [k, setK] = useState<Konfigurasi | null>(null);
  const [tersimpan, setTersimpan] = useState(false);
  const [kategoriBaru, setKategoriBaru] = useState("");
  const [ai, setAi] = useState({ key: "", model: "", aktif: false });
  const [sistem, setSistem] = useState<{ up: { waktu: string; status: number; ms: number }[]; galat: { id: number; waktu: string; halaman: string; pesan: string }[] }>({ up: [], galat: [] });
  const superAdmin = peran === "super";

  useEffect(() => {
    supabase.from("pengaturan").select(KOLOM_KONFIG).maybeSingle().then(({ data }) => setK(data as unknown as Konfigurasi));
    supabase.rpc("ai_aktif").then(({ data }) => setAi((a) => ({ ...a, aktif: !!data })));
  }, []);
  useEffect(() => {
    if (aktif !== "sistem") return;
    Promise.all([
      supabase.from("cek_uptime").select("waktu, status, ms").order("waktu", { ascending: false }).limit(336),
      supabase.from("log_galat").select("id, waktu, halaman, pesan").order("waktu", { ascending: false }).limit(30),
    ]).then(([u, g]) => setSistem({ up: (u.data as never[]) || [], galat: (g.data as never[]) || [] }));
  }, [aktif]);

  const ubah = <K extends keyof Konfigurasi>(kunci: K, nilai: Konfigurasi[K]) => setK((x) => (x ? { ...x, [kunci]: nilai } : x));
  const simpan = async (kolom: (keyof Konfigurasi)[]) => {
    if (!k) return;
    setGalat("");
    const isi = Object.fromEntries(kolom.map((c) => [c, k[c]]));
    const { error } = await supabase.from("pengaturan").update(isi).eq("id", true);
    if (error) return setGalat(error.message);
    setTersimpan(true); setTimeout(() => setTersimpan(false), 2000);
    muatUlangKonfigurasi(); muat();
  };
  const simpanAi = async () => {
    const { error } = await supabase.rpc("simpan_ai_key", { p_key: ai.key, p_model: ai.model });
    if (error) return setGalat(error.message);
    setAi({ key: "", model: "", aktif: ai.key.trim().length > 10 });
    muatUlangKonfigurasi();
  };

  if (!k) return <p className="text-sm text-muted-foreground">Memuat pengaturan…</p>;
  const teks = (kunci: keyof Konfigurasi, label: string, ph?: string) => (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      <input className={inp} placeholder={ph} value={(k[kunci] as string) ?? ""} onChange={(e) => ubah(kunci, e.target.value as never)} />
    </label>
  );
  const angka = (kunci: keyof Konfigurasi, label: string, sat?: string) => (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}{sat ? ` (${sat})` : ""}</span>
      <input className={inp} inputMode="numeric" value={Number(k[kunci] || 0).toLocaleString("id-ID")}
        onChange={(e) => ubah(kunci, (Number(e.target.value.replace(/\D/g, "")) || 0) as never)} />
    </label>
  );
  const contoh = hitungDendaTelat(150, 100000, k.denda_telat_persen, k.denda_telat_maks_jam);
  const upOk = sistem.up.filter((x) => x.status >= 200 && x.status < 400).length;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[200px_1fr]">
      <div className="flex gap-1.5 overflow-x-auto lg:flex-col">
        {BAGIAN.map((b) => (
          <button key={b.key} onClick={() => setAktif(b.key)}
            className={"shrink-0 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors " + (aktif === b.key ? "bg-primary text-white" : "text-slate-700 hover:bg-slate-100")}>
            {b.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {!superAdmin && aktif !== "keamanan" && aktif !== "ttd" && <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">Hanya Super Admin yang bisa mengubah pengaturan bisnis. Kamu tetap bisa melihatnya.</p>}

        {aktif === "bisnis" && (
          <Kartu judul="Profil & kontak bisnis" ket="Dipakai di dokumen (invoice, kwitansi, perjanjian) dan pesan WhatsApp" simpan={() => simpan(["nama_bisnis", "alamat_bisnis", "wa_bisnis", "email_bisnis", "mata_uang"])} tersimpan={tersimpan}>
            {teks("nama_bisnis", "Nama bisnis")}
            {teks("wa_bisnis", "WhatsApp bisnis", "62821…")}
            {teks("email_bisnis", "Email bisnis")}
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Mata uang</span>
              <select className={inp} value={k.mata_uang} onChange={(e) => ubah("mata_uang", e.target.value)}><option value="IDR">IDR — Rupiah</option></select>
            </label>
            <div className="sm:col-span-2">{teks("alamat_bisnis", "Alamat", "Jl. R. Mangun Muka Raya, Rawamangun, Jakarta Timur")}</div>
          </Kartu>
        )}

        {aktif === "sewa" && (
          <Kartu judul="Aturan sewa, deposit & ongkir" ket="Harga sewa per unit (harian/mingguan/bulanan) diatur di Inventaris → tiap unit" simpan={() => simpan(["durasi_min_hari", "durasi_maks_hari", "jam_ambil_default", "deposit_default", "ongkir_per_km", "ongkir_minimum", "biaya_jemput"])} tersimpan={tersimpan}>
            {angka("durasi_min_hari", "Durasi sewa minimum", "hari")}
            {angka("durasi_maks_hari", "Durasi sewa maksimum", "hari")}
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Jam ambil default</span>
              <input type="time" className={inp} value={(k.jam_ambil_default || "10:00").slice(0, 5)} onChange={(e) => ubah("jam_ambil_default", e.target.value)} />
            </label>
            {angka("deposit_default", "Deposit default", "Rp")}
            {angka("ongkir_per_km", "Ongkir antar per km", "Rp")}
            {angka("ongkir_minimum", "Ongkir minimum", "Rp")}
            {angka("biaya_jemput", "Biaya jemput (pickup)", "Rp")}
            <p className="self-end text-xs text-muted-foreground">Contoh ongkir: 3 km → {rp(Math.max(k.ongkir_minimum, 3 * k.ongkir_per_km))} · 8 km → {rp(Math.max(k.ongkir_minimum, 8 * k.ongkir_per_km))}</p>
          </Kartu>
        )}

        {aktif === "denda" && (
          <Kartu judul="Denda keterlambatan & pembatalan" ket="Teks kebijakan otomatis tampil di perjanjian sewa; saran denda di layar pengembalian ikut aturan ini" simpan={() => simpan(["denda_telat_persen", "denda_telat_maks_jam", "batal_gratis_jam", "batal_potong_persen", "kebijakan_batal"])} tersimpan={tersimpan}>
            {angka("denda_telat_persen", "Denda per jam", "% tarif harian")}
            {angka("denda_telat_maks_jam", "Maksimal jam dihitung per jam", "jam")}
            <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 sm:col-span-2">{teksKebijakanTelat(k.denda_telat_persen, k.denda_telat_maks_jam)}<br /><b>Contoh:</b> telat 2,5 jam, tarif Rp100.000 → {contoh.ket} = {rp(contoh.denda)}</p>
            {angka("batal_gratis_jam", "Batal gratis bila lebih dari", "jam sebelum mulai")}
            {angka("batal_potong_persen", "Potongan bila batal mendadak", "% biaya sewa")}
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Teks kebijakan pembatalan</span>
              <textarea rows={3} className={inp} value={k.kebijakan_batal || ""} onChange={(e) => ubah("kebijakan_batal", e.target.value)} />
            </label>
          </Kartu>
        )}

        {aktif === "keuangan" && (
          <Kartu judul="Keuangan, bagi hasil & invoice" simpan={() => simpan(["kategori_biaya", "porsi_pemilik_default", "format_invoice", "catatan_invoice"])} tersimpan={tersimpan}>
            <div className="sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Kategori pengeluaran</span>
              <div className="flex flex-wrap gap-1.5">
                {KATEGORI_BIAYA.map((c) => <span key={c.key} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">{c.label}</span>)}
                {(k.kategori_biaya || []).filter((x) => !KATEGORI_BIAYA.some((c) => c.key === x)).map((x) => (
                  <span key={x} className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">{x}
                    <button onClick={() => ubah("kategori_biaya", k.kategori_biaya.filter((y) => y !== x))}>×</button></span>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <input className={inp} placeholder="Kategori baru, mis. sewa gudang" value={kategoriBaru} onChange={(e) => setKategoriBaru(e.target.value)} />
                <button onClick={() => { const v = kategoriBaru.trim().toLowerCase(); if (v && !k.kategori_biaya.includes(v)) ubah("kategori_biaya", [...k.kategori_biaya, v]); setKategoriBaru(""); }}
                  className="shrink-0 rounded-lg border border-border px-3 text-sm">Tambah</button>
              </div>
            </div>
            {angka("porsi_pemilik_default", "Porsi pemilik default (unit titipan)", "%")}
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Format nomor invoice</span>
              <input className={inp} value={k.format_invoice} onChange={(e) => ubah("format_invoice", e.target.value)} />
              <span className="mt-1 block text-[11px] text-muted-foreground">{"{YYYY}"} tahun, {"{MM}"} bulan, {"{NNNN}"} nomor urut per bulan. Berlaku untuk pesanan baru.</span>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Catatan kaki invoice (rekening, syarat bayar)</span>
              <textarea rows={3} className={inp} value={k.catatan_invoice || ""} onChange={(e) => ubah("catatan_invoice", e.target.value)} placeholder="Transfer ke BCA 123… a.n. …" />
            </label>
          </Kartu>
        )}

        {aktif === "notif" && (
          <Kartu judul="Notifikasi" ket="Template pesan diatur di Pusat WhatsApp → Template" simpan={() => simpan(["notifikasi"])} tersimpan={tersimpan}>
            {NOTIF.map(([kunci, label]) => (
              <label key={kunci} className="flex items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" checked={k.notifikasi?.[kunci] !== false} onChange={(e) => ubah("notifikasi", { ...k.notifikasi, [kunci]: e.target.checked })} />{label}
              </label>
            ))}
          </Kartu>
        )}

        {aktif === "integrasi" && (
          <Kartu judul="Integrasi" ket="Kunci API disimpan di server dan tidak pernah dikirim ke browser">
            <div className="sm:col-span-2 text-sm">
              <p className="font-medium">WhatsApp API</p>
              <p className="text-xs text-muted-foreground">Atur provider & token di Pusat WhatsApp → Pengaturan API.</p>
            </div>
            <div className="sm:col-span-2 text-sm">
              <p className="font-medium">Asisten AI (Anthropic Claude) — {ai.aktif ? <span className="text-emerald-600">tersambung</span> : <span className="text-amber-600">belum tersambung</span>}</p>
              <p className="text-xs text-muted-foreground">Analisis bawaan (risiko pelanggan, rekomendasi harga, prediksi maintenance, ringkasan) jalan tanpa API. API key dibutuhkan untuk tanya-jawab bebas & draf balasan chat pelanggan. Buat key di console.anthropic.com.</p>
            </div>
            {superAdmin && (<>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-muted-foreground">API key {ai.aktif && "(isi untuk mengganti)"}</span>
                <input type="password" autoComplete="off" className={inp} value={ai.key} onChange={(e) => setAi({ ...ai, key: e.target.value })} placeholder="sk-ant-…" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Model</span>
                <input className={inp} value={ai.model} onChange={(e) => setAi({ ...ai, model: e.target.value })} placeholder={k.ai_model || "claude-sonnet-5-5"} />
              </label>
              <div className="flex gap-2 sm:col-span-2">
                <button onClick={simpanAi} disabled={!ai.key && !ai.model} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Simpan</button>
                {ai.aktif && <button onClick={async () => { await supabase.rpc("simpan_ai_key", { p_key: "", p_model: "" }); setAi({ key: "", model: "", aktif: false }); muatUlangKonfigurasi(); }} className="rounded-lg border border-border px-3 py-2 text-sm text-rose-600">Putuskan</button>}
              </div>
            </>)}
          </Kartu>
        )}

        {aktif === "ttd" && <TtdPemilik setGalat={setGalat} superAdmin={superAdmin} />}
        {aktif === "keamanan" && <PanelKeamanan setGalat={setGalat} superAdmin={superAdmin} />}

        {aktif === "sistem" && (
          <Kartu judul="Status sistem" ket="Situs dicek otomatis tiap 30 menit; error di dashboard tercatat otomatis">
            <div className="rounded-lg bg-slate-50 p-3 text-sm">
              <p className="text-xs text-muted-foreground">Uptime 7 hari</p>
              <p className="text-lg font-semibold">{sistem.up.length ? ((upOk / sistem.up.length) * 100).toFixed(1) + "%" : "—"}</p>
              <p className="text-xs text-muted-foreground">{sistem.up[0] ? `Cek terakhir ${new Date(sistem.up[0].waktu).toLocaleString("id-ID", { timeStyle: "short", dateStyle: "short" })} · HTTP ${sistem.up[0].status} · ${sistem.up[0].ms} ms` : "Belum ada data"}</p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 text-sm">
              <p className="text-xs text-muted-foreground">Rata-rata respons</p>
              <p className="text-lg font-semibold">{sistem.up.length ? Math.round(sistem.up.reduce((s, x) => s + x.ms, 0) / sistem.up.length) + " ms" : "—"}</p>
              <p className="text-xs text-muted-foreground">Cadangan database otomatis tiap hari 02:00 WIB</p>
            </div>
            <div className="sm:col-span-2">
              <p className="mb-1 text-xs font-semibold">Error terbaru di dashboard</p>
              {sistem.galat.length === 0 ? <p className="text-xs text-emerald-700">Tidak ada error tercatat ✓</p> : sistem.galat.map((g) => (
                <p key={g.id} className="truncate border-b border-border py-1 text-xs"><span className="text-muted-foreground">{new Date(g.waktu).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" })} · {g.halaman}</span> — {g.pesan}</p>
              ))}
            </div>
          </Kartu>
        )}

        {aktif === "riwayat" && <RiwayatCadangan setGalat={setGalat} muat={muat} />}
      </div>
    </div>
  );
}
