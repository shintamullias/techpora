import { useEffect, useMemo, useState } from "react";
import { supabase, rp, tglIndo, tambahHari, pesanGalat, type Unit } from "@/lib/supabase";

/* Maintenance Management: jadwal preventif/korektif/inspeksi, checklist, biaya & spare part,
   vendor, downtime, dan laporan. Status "dikerjakan" otomatis membuat unit tidak tersedia
   (kondisi = maintenance) dan rentang tanggalnya memblokir booking; "selesai" mengembalikan
   unit ke kondisi baik dan biaya otomatis tercatat di Pengeluaran (kategori perawatan). */

type Status = "terjadwal" | "dikerjakan" | "selesai" | "batal";
type Mt = {
  id: string; unit_id: string; mulai: string; selesai: string; catatan: string | null; jenis: string; status: Status;
  judul: string | null; vendor_id: string | null; teknisi: string | null; biaya: number;
  sparepart: { nama: string; harga: number; qty?: number }[]; checklist: { item: string; ok: boolean; catatan?: string }[];
  hasil: string | null; mulai_pada: string | null; selesai_pada: string | null;
};
type Vendor = { id: string; nama: string; wa: string | null; alamat: string | null; spesialis: string | null; catatan: string | null; aktif: boolean };

const inp = "w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";
const WARNA: Record<Status, string> = {
  terjadwal: "bg-sky-50 text-sky-700 border-sky-200", dikerjakan: "bg-amber-50 text-amber-800 border-amber-200",
  selesai: "bg-emerald-50 text-emerald-700 border-emerald-200", batal: "bg-slate-100 text-slate-500 border-slate-200",
};
const CEK: Record<string, string[]> = {
  laptop: ["Fisik & casing", "Layar", "Keyboard & touchpad", "Baterai & charger", "Port USB/HDMI", "Kamera, mic & speaker", "Wi-Fi & Bluetooth", "Suhu & kipas", "Update OS & antivirus", "Hapus data penyewa sebelumnya"],
  sepatu: ["Sol & grip", "Upper & jahitan", "Tali", "Insole", "Cuci & deodorize", "Noda/bau"],
  lain: ["Fisik", "Fungsi utama", "Kabel & aksesoris", "Kebersihan"],
};
const hariIni = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
const angka = (s: string) => Number(String(s).replace(/[^\d]/g, "")) || 0;
const durasiHari = (m: Mt) => {
  const a = Date.parse(m.mulai_pada || m.mulai), b = m.selesai_pada ? Date.parse(m.selesai_pada) : m.status === "dikerjakan" ? Date.now() : Date.parse(m.selesai);
  return Math.max(0, Math.round(((b - a) / 864e5) * 10) / 10);
};

export default function TabMaintenance({ unit, muat, setGalat }: { unit: Unit[]; muat: () => void; setGalat: (s: string) => void }) {
  const [data, setData] = useState<Mt[]>([]);
  const [vendor, setVendor] = useState<Vendor[]>([]);
  const [bagian, setBagian] = useState<"daftar" | "jadwal" | "vendor" | "laporan">("daftar");
  const [fStatus, setFStatus] = useState<"aktif" | Status | "semua">("aktif");
  const [fUnit, setFUnit] = useState("");
  const [edit, setEdit] = useState<Partial<Mt> | null>(null);
  const [vEdit, setVEdit] = useState<Partial<Vendor> | null>(null);
  const [simpan, setSimpan] = useState(false);

  const ambil = async () => {
    const [m, v] = await Promise.all([
      supabase.from("maintenance").select("*").order("mulai", { ascending: false }),
      supabase.from("vendor_maintenance").select("*").order("nama"),
    ]);
    if (m.error) setGalat(pesanGalat(m.error.message));
    setData((m.data as Mt[]) || []); setVendor((v.data as Vendor[]) || []);
  };
  useEffect(() => { ambil(); }, []);

  const namaUnit = (id: string) => unit.find((u) => u.id === id)?.nama || id;
  const katUnit = (id: string) => unit.find((u) => u.id === id)?.kategori || "laptop";
  const tampil = data.filter((m) => (!fUnit || m.unit_id === fUnit) &&
    (fStatus === "semua" || (fStatus === "aktif" ? m.status === "terjadwal" || m.status === "dikerjakan" : m.status === fStatus)));

  // Jadwal preventif: maintenance selesai terakhir (atau tgl beli) + interval unit
  const jatuhTempo = useMemo(() => unit.filter((u) => u.aktif).map((u) => {
    const akhir = data.filter((m) => m.unit_id === u.id && m.status === "selesai").map((m) => m.selesai)[0] || u.tgl_beli || null;
    const ada = data.some((m) => m.unit_id === u.id && (m.status === "terjadwal" || m.status === "dikerjakan"));
    const due = akhir ? tambahHari(akhir, u.interval_maintenance_hari || 90) : null;
    return { u, akhir, due, ada };
  }).filter((x) => !x.ada).sort((a, b) => (a.due || "0").localeCompare(b.due || "0")), [unit, data]);

  const baru = (unitId = "", jenis = "preventif") => setEdit({
    unit_id: unitId, jenis, status: "terjadwal", mulai: hariIni(), selesai: hariIni(), biaya: 0, sparepart: [],
    checklist: (CEK[katUnit(unitId)] || CEK.lain).map((item) => ({ item, ok: false })), judul: jenis === "preventif" ? "Perawatan rutin" : "",
  });

  const simpanMt = async (ubahStatus?: Status) => {
    if (!edit?.unit_id) return setGalat("Pilih unit dulu.");
    if ((edit.selesai || "") < (edit.mulai || "")) return setGalat("Tanggal selesai tidak boleh sebelum tanggal mulai.");
    setSimpan(true); setGalat("");
    const biayaSp = (edit.sparepart || []).reduce((s, x) => s + (x.harga || 0) * (x.qty || 1), 0);
    const isi = {
      unit_id: edit.unit_id, jenis: edit.jenis, status: ubahStatus || edit.status, judul: edit.judul || null, mulai: edit.mulai, selesai: edit.selesai,
      vendor_id: edit.vendor_id || null, teknisi: edit.teknisi || null, biaya: Math.max(edit.biaya || 0, 0) || biayaSp,
      sparepart: edit.sparepart || [], checklist: edit.checklist || [], hasil: edit.hasil || null, catatan: edit.catatan || null,
    };
    const { error } = edit.id ? await supabase.from("maintenance").update(isi).eq("id", edit.id) : await supabase.from("maintenance").insert(isi);
    setSimpan(false);
    if (error) return setGalat(pesanGalat(error.message));
    setEdit(null); ambil(); muat();
  };
  const ubahStatus = async (m: Mt, s: Status) => {
    const isi: Partial<Mt> = { status: s };
    if (s === "selesai" && m.selesai > hariIni()) isi.selesai = hariIni(); // buka kembali jadwal unit
    if (s === "dikerjakan" && m.mulai > hariIni()) isi.mulai = hariIni();
    const { error } = await supabase.from("maintenance").update(isi).eq("id", m.id);
    if (error) return setGalat(pesanGalat(error.message));
    ambil(); muat();
  };
  const simpanVendor = async () => {
    if (!vEdit?.nama?.trim()) return setGalat("Nama vendor wajib.");
    const isi = { nama: vEdit.nama.trim(), wa: vEdit.wa || null, alamat: vEdit.alamat || null, spesialis: vEdit.spesialis || null, catatan: vEdit.catatan || null, aktif: vEdit.aktif ?? true };
    const { error } = vEdit.id ? await supabase.from("vendor_maintenance").update(isi).eq("id", vEdit.id) : await supabase.from("vendor_maintenance").insert(isi);
    if (error) return setGalat(pesanGalat(error.message));
    setVEdit(null); ambil();
  };

  // Laporan tahun berjalan
  const tahun = hariIni().slice(0, 4);
  const lap = useMemo(() => {
    const th = data.filter((m) => m.status === "selesai" && m.selesai.startsWith(tahun));
    const per: Record<string, { n: number; biaya: number; down: number; korektif: number }> = {};
    th.forEach((m) => { const r = (per[m.unit_id] ||= { n: 0, biaya: 0, down: 0, korektif: 0 }); r.n++; r.biaya += m.biaya; r.down += durasiHari(m); if (m.jenis === "korektif") r.korektif++; });
    const sp: Record<string, { qty: number; total: number }> = {};
    th.forEach((m) => m.sparepart.forEach((x) => { const r = (sp[x.nama] ||= { qty: 0, total: 0 }); r.qty += x.qty || 1; r.total += (x.harga || 0) * (x.qty || 1); }));
    const perVendor: Record<string, { n: number; biaya: number; hari: number }> = {};
    th.forEach((m) => { const k = vendor.find((v) => v.id === m.vendor_id)?.nama || "Internal"; const r = (perVendor[k] ||= { n: 0, biaya: 0, hari: 0 }); r.n++; r.biaya += m.biaya; r.hari += durasiHari(m); });
    return { th, per, sp, perVendor, biaya: th.reduce((s, m) => s + m.biaya, 0), down: th.reduce((s, m) => s + durasiHari(m), 0) };
  }, [data, vendor, tahun]);

  const BTN = (on: boolean) => "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold " + (on ? "bg-primary text-white" : "border border-border bg-white text-slate-600");

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {([["daftar", "Daftar & riwayat"], ["jadwal", `Jadwal preventif (${jatuhTempo.filter((x) => !x.due || x.due <= tambahHari(hariIni(), 14)).length})`], ["vendor", "Vendor"], ["laporan", "Laporan"]] as const).map(([k, t]) =>
          <button key={k} onClick={() => setBagian(k)} className={BTN(bagian === k)}>{t}</button>)}
        <button onClick={() => baru("", "korektif")} className="ml-auto shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white">+ Maintenance</button>
      </div>

      {bagian === "daftar" && (<>
        <div className="flex flex-wrap gap-2">
          <select className={inp + " w-auto"} value={fStatus} onChange={(e) => setFStatus(e.target.value as typeof fStatus)}>
            <option value="aktif">Terjadwal & dikerjakan</option><option value="terjadwal">Terjadwal</option><option value="dikerjakan">Dikerjakan</option>
            <option value="selesai">Selesai</option><option value="batal">Batal</option><option value="semua">Semua</option>
          </select>
          <select className={inp + " w-auto"} value={fUnit} onChange={(e) => setFUnit(e.target.value)}>
            <option value="">Semua unit</option>{unit.map((u) => <option key={u.id} value={u.id}>{u.id} · {u.nama}</option>)}
          </select>
        </div>
        {tampil.length === 0 && <p className="rounded-xl border border-dashed border-border bg-white p-6 text-center text-sm text-muted-foreground">Belum ada maintenance di filter ini. Cek tab Jadwal preventif untuk unit yang sudah waktunya dirawat.</p>}
        <div className="space-y-2">
          {tampil.map((m) => {
            const ok = m.checklist.filter((c) => c.ok).length;
            return (
              <div key={m.id} className="rounded-xl border border-border bg-white p-3">
                <div className="flex flex-wrap items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{m.unit_id} · {namaUnit(m.unit_id)}</p>
                    <p className="text-xs text-muted-foreground">{m.judul || "-"} · {m.jenis} · {tglIndo(m.mulai)}–{tglIndo(m.selesai)}{m.checklist.length ? ` · checklist ${ok}/${m.checklist.length}` : ""}</p>
                    <p className="text-xs text-muted-foreground">{vendor.find((v) => v.id === m.vendor_id)?.nama || m.teknisi || "Internal"}{m.biaya ? ` · ${rp(m.biaya)}` : ""}{m.status !== "terjadwal" ? ` · downtime ${durasiHari(m)} hari` : ""}</p>
                  </div>
                  <span className={"rounded-full border px-2 py-0.5 text-[11px] font-semibold " + WARNA[m.status]}>{m.status}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {m.status === "terjadwal" && <button onClick={() => ubahStatus(m, "dikerjakan")} className="rounded-lg bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white">Mulai kerjakan</button>}
                  {(m.status === "terjadwal" || m.status === "dikerjakan") && <button onClick={() => setEdit({ ...m, status: m.status })} className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">Selesaikan…</button>}
                  <button onClick={() => setEdit(m)} className="rounded-lg border border-border px-2.5 py-1 text-xs font-semibold">Detail / ubah</button>
                  {(m.status === "terjadwal" || m.status === "dikerjakan") && <button onClick={() => ubahStatus(m, "batal")} className="rounded-lg border border-border px-2.5 py-1 text-xs text-rose-600">Batal</button>}
                </div>
              </div>
            );
          })}
        </div>
      </>)}

      {bagian === "jadwal" && (
        <div className="overflow-hidden rounded-xl border border-border bg-white">
          <p className="border-b border-border px-3 py-2 text-xs text-muted-foreground">Berdasarkan interval maintenance tiap unit (atur di Inventaris → detail aset). Unit yang sudah punya jadwal aktif tidak ditampilkan.</p>
          {jatuhTempo.map(({ u, akhir, due }) => {
            const lewat = due && due <= hariIni(), dekat = due && due <= tambahHari(hariIni(), 14);
            return (
              <div key={u.id} className="flex items-center gap-2 border-b border-border px-3 py-2 last:border-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{u.id} · {u.nama}</p>
                  <p className={"text-xs " + (lewat ? "font-semibold text-rose-600" : dekat ? "text-amber-700" : "text-muted-foreground")}>
                    {due ? `Jatuh tempo ${tglIndo(due)}` : "Belum ada data tgl beli/maintenance"} · terakhir {akhir ? tglIndo(akhir) : "-"} · tiap {u.interval_maintenance_hari || 90} hari
                  </p>
                </div>
                <button onClick={() => baru(u.id, "preventif")} className="shrink-0 rounded-lg border border-primary px-2.5 py-1 text-xs font-semibold text-primary">Jadwalkan</button>
              </div>
            );
          })}
        </div>
      )}

      {bagian === "vendor" && (
        <div className="space-y-2">
          <button onClick={() => setVEdit({ aktif: true })} className="rounded-lg border border-primary px-3 py-1.5 text-xs font-semibold text-primary">+ Vendor</button>
          {vendor.length === 0 && <p className="rounded-xl border border-dashed border-border bg-white p-6 text-center text-sm text-muted-foreground">Belum ada vendor servis. Tambahkan bengkel/teknisi langganan supaya riwayat biaya per vendor terlacak.</p>}
          {vendor.map((v) => {
            const st = lap.perVendor[v.nama];
            return (
              <div key={v.id} className="flex items-start gap-2 rounded-xl border border-border bg-white p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{v.nama} {!v.aktif && <span className="text-xs text-muted-foreground">(nonaktif)</span>}</p>
                  <p className="text-xs text-muted-foreground">{[v.spesialis, v.wa, v.alamat].filter(Boolean).join(" · ") || "-"}</p>
                  {st && <p className="text-xs text-muted-foreground">{tahun}: {st.n} pekerjaan · {rp(st.biaya)} · rata-rata {(st.hari / st.n).toFixed(1)} hari</p>}
                </div>
                {v.wa && <a href={`https://wa.me/${v.wa.replace(/^0/, "62").replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="rounded-lg border border-border px-2 py-1 text-xs">WA</a>}
                <button onClick={() => setVEdit(v)} className="rounded-lg border border-border px-2 py-1 text-xs">Ubah</button>
              </div>
            );
          })}
        </div>
      )}

      {bagian === "laporan" && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[["Maintenance selesai " + tahun, String(lap.th.length)], ["Total biaya", rp(lap.biaya)], ["Total downtime", lap.down.toFixed(1) + " hari"],
              ["Rata-rata penyelesaian", lap.th.length ? (lap.down / lap.th.length).toFixed(1) + " hari" : "-"]].map(([l, n]) => (
              <div key={l} className="rounded-xl border border-border bg-white p-3"><p className="text-[11px] text-muted-foreground">{l}</p><p className="text-base font-semibold">{n}</p></div>
            ))}
          </div>
          <Tabel judul="Per unit" kepala={["Unit", "Jumlah", "Korektif", "Biaya", "Downtime"]}
            baris={Object.entries(lap.per).sort((a, b) => b[1].biaya - a[1].biaya).map(([k, r]) => [`${k} · ${namaUnit(k)}`, r.n, r.korektif, rp(r.biaya), r.down.toFixed(1) + " hr"])} />
          <Tabel judul="Spare part" kepala={["Spare part", "Qty", "Total"]} baris={Object.entries(lap.sp).map(([k, r]) => [k, r.qty, rp(r.total)])} />
          <Tabel judul="Per vendor" kepala={["Vendor", "Pekerjaan", "Biaya", "Rata-rata hari"]} baris={Object.entries(lap.perVendor).map(([k, r]) => [k, r.n, rp(r.biaya), (r.hari / r.n).toFixed(1)])} />
          <p className="text-[11px] text-muted-foreground">Biaya maintenance selesai otomatis masuk Pengeluaran (kategori Perawatan), jadi laporan keuangan & profit per unit ikut terhitung tanpa input ganda.</p>
        </div>
      )}

      {edit && (
        <Modal judul={edit.id ? "Detail maintenance" : "Maintenance baru"} tutup={() => setEdit(null)}>
          <div className="grid grid-cols-2 gap-2">
            <label className="col-span-2 text-xs">Unit
              <select className={inp} value={edit.unit_id || ""} onChange={(e) => setEdit({ ...edit, unit_id: e.target.value, checklist: edit.checklist?.some((c) => c.ok) ? edit.checklist : (CEK[katUnit(e.target.value)] || CEK.lain).map((item) => ({ item, ok: false })) })}>
                <option value="">Pilih unit…</option>{unit.map((u) => <option key={u.id} value={u.id}>{u.id} · {u.nama}</option>)}
              </select></label>
            <label className="text-xs">Jenis
              <select className={inp} value={edit.jenis} onChange={(e) => setEdit({ ...edit, jenis: e.target.value })}>
                <option value="preventif">Preventif (rutin)</option><option value="korektif">Korektif (perbaikan)</option><option value="inspeksi">Inspeksi</option>
              </select></label>
            <label className="text-xs">Status
              <select className={inp} value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as Status })}>
                {(["terjadwal", "dikerjakan", "selesai", "batal"] as Status[]).map((s) => <option key={s}>{s}</option>)}
              </select></label>
            <label className="col-span-2 text-xs">Judul / keluhan<input className={inp} value={edit.judul || ""} onChange={(e) => setEdit({ ...edit, judul: e.target.value })} placeholder="mis. Ganti keyboard, servis rutin" /></label>
            <label className="text-xs">Mulai<input type="date" className={inp} value={edit.mulai || ""} onChange={(e) => setEdit({ ...edit, mulai: e.target.value })} /></label>
            <label className="text-xs">Selesai (perkiraan)<input type="date" className={inp} value={edit.selesai || ""} onChange={(e) => setEdit({ ...edit, selesai: e.target.value })} /></label>
            <label className="text-xs">Vendor
              <select className={inp} value={edit.vendor_id || ""} onChange={(e) => setEdit({ ...edit, vendor_id: e.target.value || null })}>
                <option value="">Internal</option>{vendor.filter((v) => v.aktif || v.id === edit.vendor_id).map((v) => <option key={v.id} value={v.id}>{v.nama}</option>)}
              </select></label>
            <label className="text-xs">Teknisi / PIC<input className={inp} value={edit.teknisi || ""} onChange={(e) => setEdit({ ...edit, teknisi: e.target.value })} /></label>
          </div>
          <p className="mt-3 text-xs font-semibold">Checklist inspeksi</p>
          <div className="mt-1 grid grid-cols-1 gap-1 sm:grid-cols-2">
            {(edit.checklist || []).map((c, i) => (
              <label key={i} className="flex items-center gap-2 rounded-lg border border-border px-2 py-1.5 text-xs">
                <input type="checkbox" checked={c.ok} onChange={(e) => setEdit({ ...edit, checklist: edit.checklist!.map((x, j) => j === i ? { ...x, ok: e.target.checked } : x) })} />{c.item}
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs font-semibold">Spare part</p>
          {(edit.sparepart || []).map((s, i) => (
            <div key={i} className="mt-1 flex gap-1.5">
              <input className={inp} placeholder="Nama part" value={s.nama} onChange={(e) => setEdit({ ...edit, sparepart: edit.sparepart!.map((x, j) => j === i ? { ...x, nama: e.target.value } : x) })} />
              <input className={inp + " w-16"} inputMode="numeric" placeholder="Qty" value={s.qty || 1} onChange={(e) => setEdit({ ...edit, sparepart: edit.sparepart!.map((x, j) => j === i ? { ...x, qty: angka(e.target.value) || 1 } : x) })} />
              <input className={inp + " w-28"} inputMode="numeric" placeholder="Harga" value={s.harga ? s.harga.toLocaleString("id-ID") : ""} onChange={(e) => setEdit({ ...edit, sparepart: edit.sparepart!.map((x, j) => j === i ? { ...x, harga: angka(e.target.value) } : x) })} />
              <button onClick={() => setEdit({ ...edit, sparepart: edit.sparepart!.filter((_, j) => j !== i) })} className="px-1 text-rose-600">×</button>
            </div>
          ))}
          <button onClick={() => setEdit({ ...edit, sparepart: [...(edit.sparepart || []), { nama: "", harga: 0, qty: 1 }] })} className="mt-1 text-xs font-semibold text-primary">+ spare part</button>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="text-xs">Total biaya (Rp)
              <input className={inp} inputMode="numeric" value={edit.biaya ? edit.biaya.toLocaleString("id-ID") : ""} onChange={(e) => setEdit({ ...edit, biaya: angka(e.target.value) })}
                placeholder={rp((edit.sparepart || []).reduce((s, x) => s + (x.harga || 0) * (x.qty || 1), 0))} /></label>
            <p className="self-end text-[11px] text-muted-foreground">Kosong = jumlah spare part. Masuk Pengeluaran saat status selesai.</p>
            <label className="col-span-2 text-xs">Hasil pekerjaan<textarea className={inp} rows={2} value={edit.hasil || ""} onChange={(e) => setEdit({ ...edit, hasil: e.target.value })} /></label>
          </div>
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button onClick={() => setEdit(null)} className="rounded-lg border border-border px-3 py-2 text-sm">Tutup</button>
            {edit.status !== "selesai" && edit.id && <button disabled={simpan} onClick={() => simpanMt("selesai")} className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white">Simpan & selesai</button>}
            <button disabled={simpan} onClick={() => simpanMt()} className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white">{simpan ? "Menyimpan…" : "Simpan"}</button>
          </div>
        </Modal>
      )}

      {vEdit && (
        <Modal judul={vEdit.id ? "Ubah vendor" : "Vendor baru"} tutup={() => setVEdit(null)}>
          <div className="space-y-2">
            {([["nama", "Nama bengkel/teknisi"], ["spesialis", "Spesialis (mis. MacBook, layar)"], ["wa", "No. WhatsApp"], ["alamat", "Alamat"], ["catatan", "Catatan"]] as const).map(([k, l]) => (
              <label key={k} className="block text-xs">{l}<input className={inp} value={(vEdit[k] as string) || ""} onChange={(e) => setVEdit({ ...vEdit, [k]: e.target.value })} /></label>
            ))}
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={vEdit.aktif ?? true} onChange={(e) => setVEdit({ ...vEdit, aktif: e.target.checked })} />Aktif</label>
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button onClick={() => setVEdit(null)} className="rounded-lg border border-border px-3 py-2 text-sm">Tutup</button>
            <button onClick={simpanVendor} className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white">Simpan</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Tabel({ judul, kepala, baris }: { judul: string; kepala: string[]; baris: (string | number)[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white">
      <p className="border-b border-border px-3 py-2 text-xs font-semibold">{judul}</p>
      {baris.length === 0 ? <p className="px-3 py-4 text-center text-xs text-muted-foreground">Belum ada data.</p> : (
        <table className="w-full text-xs">
          <thead><tr className="text-left text-muted-foreground">{kepala.map((k) => <th key={k} className="px-3 py-1.5 font-medium">{k}</th>)}</tr></thead>
          <tbody>{baris.map((r, i) => <tr key={i} className="border-t border-border">{r.map((c, j) => <td key={j} className="px-3 py-1.5">{c}</td>)}</tr>)}</tbody>
        </table>
      )}
    </div>
  );
}

export function Modal({ judul, tutup, children }: { judul: string; tutup: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/40 sm:items-center" onClick={tutup}>
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-4 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold">{judul}</h3><button onClick={tutup} className="text-lg leading-none text-muted-foreground">×</button></div>
        {children}
      </div>
    </div>
  );
}
