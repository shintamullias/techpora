import { useEffect, useMemo, useState } from "react";
import { supabase, waLink, type Pesanan, type Pembayaran, type Tugas, type Pic } from "@/lib/supabase";

/* WhatsApp Center: antrian & jadwal kirim, riwayat + status, template, pesan personal, pengaturan API.
   Pesan otomatis dibuat database (booking dikonfirmasi, bayar masuk, perpanjang, deposit, maintenance,
   dan pengingat harian 07.00). Dengan API (Fonnte) terkirim sendiri; tanpa API tinggal ketuk kirim. */

type Pesan = { id: string; template: string | null; tujuan: string; nama: string | null; isi: string; jadwal: string; status: string; galat: string | null; dikirim_pada: string | null; oleh: string | null; ditangani: string | null; pesanan_id: string | null };
type Template = { kode: string; nama: string; isi: string; otomatis: boolean; urutan: number };
const STATUS: Record<string, [string, string]> = {
  antri: ["Siap kirim", "bg-amber-100 text-amber-800"], terkirim: ["Terkirim", "bg-emerald-100 text-emerald-800"], dibaca: ["Dibaca", "bg-sky-100 text-sky-800"],
  manual: ["Dikirim manual", "bg-emerald-50 text-emerald-700"], gagal: ["Gagal", "bg-rose-100 text-rose-800"], batal: ["Dibatalkan", "bg-slate-100 text-slate-500"],
};
const VAR = ["{nama}", "{unit}", "{mulai}", "{jam_ambil}", "{selesai}", "{jam_kembali}", "{total}", "{sisa}", "{deposit}", "{jatuh_tempo}", "{hari_telat}", "{link_ttd}"];
const inp = "w-full min-w-0 rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-primary";
const waktu = (t: string) => new Date(t).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function TabWhatsApp({ pesanan }: { pesanan: Pesanan[]; pembayaran: Pembayaran[]; tugas: Tugas[]; pic: Pic[]; muat: () => void }) {
  const [bagian, setBagian] = useState<"antri" | "riwayat" | "baru" | "template" | "api">("antri");
  const [pesan, setPesan] = useState<Pesan[]>([]);
  const [tpl, setTpl] = useState<Template[]>([]);
  const [api, setApi] = useState({ wa_provider: "manual", wa_token: "", cron_token: "" });
  const [saya, setSaya] = useState("");
  const [galat, setGalat] = useState("");
  const [fAdmin, setFAdmin] = useState("");

  const muat = async () => {
    const [a, b, c, u] = await Promise.all([
      supabase.from("pesan_wa").select("*").order("jadwal", { ascending: false }).limit(300),
      supabase.from("wa_template").select("*").order("urutan"),
      supabase.from("pengaturan").select("wa_provider, wa_token, cron_token").maybeSingle(),
      supabase.auth.getUser(),
    ]);
    setPesan((a.data as Pesan[]) || []); setTpl((b.data as Template[]) || []);
    if (c.data) setApi({ wa_provider: c.data.wa_provider || "manual", wa_token: c.data.wa_token || "", cron_token: c.data.cron_token || "" });
    setSaya(u.data.user?.email || "");
  };
  useEffect(() => { muat(); }, []);

  const pakaiApi = api.wa_provider !== "manual" && !!api.wa_token;
  const kini = new Date().toISOString();
  const antri = pesan.filter((p) => p.status === "antri").sort((a, b) => a.jadwal.localeCompare(b.jadwal));
  const siap = antri.filter((p) => p.jadwal <= kini);
  const terjadwal = antri.filter((p) => p.jadwal > kini);
  const riwayat = pesan.filter((p) => p.status !== "antri" && (!fAdmin || (p.ditangani || p.oleh) === fAdmin));
  const admins = [...new Set(pesan.map((p) => p.ditangani || p.oleh).filter(Boolean))] as string[];

  const kirimManual = async (p: Pesan) => {
    window.open(waLink(p.tujuan, p.isi), "_blank");
    await supabase.from("pesan_wa").update({ status: "manual", dikirim_pada: new Date().toISOString(), ditangani: saya }).eq("id", p.id);
    muat();
  };
  const kirimApi = async (id?: string) => {
    setGalat("");
    const { data, error } = await supabase.functions.invoke("kirim-wa", { body: id ? { id } : {} });
    if (error || data?.error) setGalat(data?.error || error?.message || "Gagal");
    muat();
  };
  const batalkan = async (p: Pesan) => { await supabase.from("pesan_wa").update({ status: "batal", ditangani: saya }).eq("id", p.id); muat(); };

  const Baris = ({ p, aksi }: { p: Pesan; aksi?: boolean }) => (
    <li className="rounded-xl border border-border p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">{p.nama || p.tujuan} <span className="font-normal text-muted-foreground">· {tpl.find((t) => t.kode === p.template)?.nama || "pesan personal"}</span></p>
          <p className="text-[11px] text-muted-foreground">{p.tujuan} · {p.status === "antri" ? `jadwal ${waktu(p.jadwal)}` : p.dikirim_pada ? `dikirim ${waktu(p.dikirim_pada)}` : waktu(p.jadwal)} · oleh {p.ditangani || p.oleh}</p>
        </div>
        <span className={"shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold " + (STATUS[p.status]?.[1] || "")}>{STATUS[p.status]?.[0] || p.status}</span>
      </div>
      <p className="mt-1.5 line-clamp-3 whitespace-pre-line text-xs text-slate-600">{p.isi}</p>
      {p.galat && <p className="mt-1 text-[11px] text-rose-600">{p.galat}</p>}
      {aksi && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button onClick={() => kirimManual(p)} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">Kirim via WhatsApp</button>
          {pakaiApi && <button onClick={() => kirimApi(p.id)} className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs font-semibold text-emerald-700">Kirim lewat API</button>}
          <button onClick={() => batalkan(p)} className="ml-auto rounded-lg px-2 py-1.5 text-xs text-slate-500">Batalkan</button>
        </div>
      )}
    </li>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {([["Siap kirim", siap.length], ["Terjadwal", terjadwal.length], ["Terkirim 7 hari", pesan.filter((p) => ["terkirim", "dibaca", "manual"].includes(p.status) && (p.dikirim_pada || "") > new Date(Date.now() - 7 * 864e5).toISOString()).length], ["Gagal", pesan.filter((p) => p.status === "gagal").length]] as const).map(([l, v]) => (
          <div key={l} className="rounded-xl border border-border bg-white px-3 py-2.5 shadow-sm"><p className="text-[11px] text-muted-foreground">{l}</p><p className="text-lg font-bold">{v}</p></div>
        ))}
      </div>
      <p className={"rounded-lg px-3 py-2 text-xs " + (pakaiApi ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900")}>
        {pakaiApi ? "WhatsApp API aktif — pesan terkirim otomatis tiap 5 menit sesuai jadwal." : "Mode manual — pesan otomatis disiapkan, tinggal ketuk “Kirim via WhatsApp”. Aktifkan API di tab Pengaturan API supaya terkirim sendiri."}
      </p>
      {galat && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{galat}</p>}

      <div className="flex gap-1.5 overflow-x-auto">
        {([["antri", `Antrian (${antri.length})`], ["riwayat", "Riwayat"], ["baru", "Pesan personal"], ["template", "Template"], ["api", "Pengaturan API"]] as const).map(([k, t]) => (
          <button key={k} onClick={() => setBagian(k)} className={"shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold " + (bagian === k ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600")}>{t}</button>
        ))}
      </div>

      {bagian === "antri" && (
        <div className="space-y-3">
          {pakaiApi && siap.length > 0 && <button onClick={() => kirimApi()} className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white">Kirim semua ({siap.length}) lewat API</button>}
          {siap.length === 0 && terjadwal.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">Tidak ada pesan menunggu. 🎉</p>}
          <ul className="space-y-2.5">{siap.map((p) => <Baris key={p.id} p={p} aksi />)}</ul>
          {terjadwal.length > 0 && <><p className="pt-2 text-xs font-semibold text-muted-foreground">Terjadwal</p><ul className="space-y-2.5">{terjadwal.map((p) => <Baris key={p.id} p={p} aksi />)}</ul></>}
        </div>
      )}

      {bagian === "riwayat" && (
        <div className="space-y-3">
          <select className={inp} value={fAdmin} onChange={(e) => setFAdmin(e.target.value)}><option value="">Semua admin</option>{admins.map((a) => <option key={a}>{a}</option>)}</select>
          <ul className="space-y-2.5">{riwayat.slice(0, 100).map((p) => <Baris key={p.id} p={p} />)}</ul>
          {riwayat.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">Belum ada riwayat.</p>}
        </div>
      )}

      {bagian === "baru" && <PesanBaru pesanan={pesanan} tpl={tpl} onSimpan={muat} />}

      {bagian === "template" && (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">Kata dalam kurung kurawal otomatis diganti data booking: {VAR.join(" ")}</p>
          {tpl.map((t) => <EditTemplate key={t.kode} t={t} onSimpan={muat} />)}
        </div>
      )}

      {bagian === "api" && (
        <div className="space-y-3 rounded-xl border border-border bg-white p-4 shadow-sm">
          <p className="text-sm font-semibold text-slate-900">WhatsApp Business API</p>
          <select className={inp} value={api.wa_provider} onChange={(e) => setApi({ ...api, wa_provider: e.target.value })}>
            <option value="manual">Manual (ketuk untuk kirim lewat WhatsApp HP)</option><option value="fonnte">Fonnte (otomatis)</option>
          </select>
          {api.wa_provider !== "manual" && <input className={inp} placeholder="Token API dari dashboard Fonnte" value={api.wa_token} onChange={(e) => setApi({ ...api, wa_token: e.target.value })} />}
          <button onClick={async () => { const { error } = await supabase.from("pengaturan").update({ wa_provider: api.wa_provider, wa_token: api.wa_token || null }).not("id", "is", null); if (error) setGalat(error.message); else muat(); }}
            className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white">Simpan</button>
          {api.wa_provider !== "manual" && (
            <div className="space-y-1 text-xs text-slate-600">
              <p>Untuk status terkirim/dibaca, isi <b>Webhook Status</b> di Fonnte dengan:</p>
              <input readOnly className={inp + " text-xs"} onFocus={(e) => e.target.select()} value={`https://deegpogdpdhyzprjjksc.supabase.co/functions/v1/kirim-wa?webhook=1&k=${api.cron_token}`} />
              <p>Cara dapat token: daftar di fonnte.com → hubungkan nomor WA bisnis (scan QR) → salin Token dari menu Device.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EditTemplate({ t, onSimpan }: { t: Template; onSimpan: () => void }) {
  const [isi, setIsi] = useState(t.isi);
  const simpan = async (ubah: Partial<Template>) => { await supabase.from("wa_template").update(ubah).eq("kode", t.kode); onSimpan(); };
  return (
    <div className="rounded-xl border border-border bg-white p-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-900">{t.nama}</p>
        <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={t.otomatis} onChange={(e) => simpan({ otomatis: e.target.checked })} /> Otomatis</label>
      </div>
      <textarea className={inp + " min-h-[96px] text-xs"} value={isi} onChange={(e) => setIsi(e.target.value)} />
      {isi !== t.isi && <button onClick={() => simpan({ isi })} className="mt-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white">Simpan template</button>}
    </div>
  );
}

function PesanBaru({ pesanan, tpl, onSimpan }: { pesanan: Pesanan[]; tpl: Template[]; onSimpan: () => void }) {
  const [pid, setPid] = useState("");
  const [kode, setKode] = useState("");
  const [isi, setIsi] = useState("");
  const [jadwal, setJadwal] = useState("");
  const [galat, setGalat] = useState("");
  const p = pesanan.find((x) => x.id === pid);
  const pilihan = useMemo(() => [...pesanan].filter((x) => x.status !== "batal").sort((a, b) => b.mulai.localeCompare(a.mulai)).slice(0, 120), [pesanan]);

  useEffect(() => {
    if (!kode || !pid) return;
    supabase.rpc("isi_template", { p_kode: kode, p_pesanan: pid }).then(({ data }) => data && setIsi(data as string));
  }, [kode, pid]);

  const simpan = async (kirimSekarang: boolean) => {
    if (!p?.pelanggan?.wa || !isi.trim()) return setGalat("Pilih booking (pelanggan ber-WA) dan isi pesan.");
    const { data, error } = await supabase.from("pesan_wa").insert({
      template: kode || null, pelanggan_id: p.pelanggan_id, pesanan_id: null, tujuan: p.pelanggan.wa, nama: p.pelanggan.nama, isi,
      jadwal: jadwal ? new Date(jadwal + ":00+07:00").toISOString() : new Date().toISOString(),
      ...(kirimSekarang ? { status: "manual", dikirim_pada: new Date().toISOString() } : {}),
    }).select("id").single();
    if (error) return setGalat(error.message);
    if (kirimSekarang) window.open(waLink(p.pelanggan.wa, isi), "_blank");
    await supabase.from("komunikasi").insert({ pelanggan_id: p.pelanggan_id, isi, jenis: kode || "personal" });
    setIsi(""); setJadwal(""); setGalat(""); onSimpan();
    return data;
  };

  return (
    <div className="space-y-2.5 rounded-xl border border-border bg-white p-4 shadow-sm">
      <select className={inp} value={pid} onChange={(e) => setPid(e.target.value)}>
        <option value="">Pilih pelanggan / booking…</option>
        {pilihan.map((x) => <option key={x.id} value={x.id}>{x.pelanggan?.nama} · {x.unit_id} · {x.mulai}</option>)}
      </select>
      <select className={inp} value={kode} onChange={(e) => setKode(e.target.value)}>
        <option value="">Tulis bebas</option>{tpl.map((t) => <option key={t.kode} value={t.kode}>{t.nama}</option>)}
      </select>
      <textarea className={inp + " min-h-[120px]"} value={isi} onChange={(e) => setIsi(e.target.value)} placeholder="Isi pesan (bisa diedit sebelum dikirim)" />
      <label className="block text-xs font-semibold text-muted-foreground">Jadwalkan (opsional)<input type="datetime-local" className={inp + " mt-1"} value={jadwal} onChange={(e) => setJadwal(e.target.value)} /></label>
      {galat && <p className="text-xs text-rose-600">{galat}</p>}
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => simpan(true)} className="rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white">Kirim sekarang</button>
        <button onClick={() => simpan(false)} className="rounded-lg border border-border py-2.5 text-sm font-semibold">{jadwal ? "Jadwalkan" : "Masukkan antrian"}</button>
      </div>
    </div>
  );
}
