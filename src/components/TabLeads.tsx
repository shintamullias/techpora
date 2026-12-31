import { useEffect, useMemo, useState } from "react";
import { supabase, tglIndo, waLink } from "@/lib/supabase";

type Lead = {
  id: string; dibuat_pada: string; kanal: string; halaman: string | null; sumber: string | null; medium: string | null;
  kampanye: string | null; gclid: string | null; nama: string | null; perusahaan: string | null; kontak: string | null;
  unit: string | null; jumlah: number | null; pesan: string | null; status: string; catatan: string | null;
};

const STATUS = [
  { v: "baru", l: "Baru", c: "bg-sky-100 text-sky-800" },
  { v: "dihubungi", l: "Dihubungi", c: "bg-amber-100 text-amber-800" },
  { v: "jadi", l: "Jadi sewa", c: "bg-emerald-100 text-emerald-800" },
  { v: "gagal", l: "Tidak jadi", c: "bg-zinc-200 text-zinc-700" },
];

export function asalLead(l: Pick<Lead, "sumber" | "medium" | "gclid">) {
  if (l.gclid || l.medium === "cpc") return "Google Ads";
  if (l.sumber === "google") return "Google organik";
  if (!l.sumber || l.sumber === "langsung") return "Langsung";
  return l.sumber.charAt(0).toUpperCase() + l.sumber.slice(1);
}

/** Leads dari website: setiap klik WhatsApp dan formulir penawaran, lengkap dengan asal kunjungan. */
export function TabLeads({ setGalat }: { setGalat: (s: string) => void }) {
  const [data, setData] = useState<Lead[]>([]);
  const [hari, setHari] = useState(30);
  const [filter, setFilter] = useState("semua");

  const muat = async () => {
    const dari = new Date(Date.now() - hari * 864e5).toISOString();
    const { data: d, error } = await supabase.from("leads").select("*").gte("dibuat_pada", dari).order("dibuat_pada", { ascending: false }).limit(500);
    if (error) return setGalat(error.message);
    setData((d as Lead[]) || []);
  };
  useEffect(() => { muat(); }, [hari]);

  const ubah = async (id: string, status: string) => {
    const { error } = await supabase.from("leads").update({ status }).eq("id", id);
    if (error) return setGalat(error.message);
    setData((x) => x.map((l) => (l.id === id ? { ...l, status } : l)));
  };

  const ringkas = useMemo(() => {
    const m = new Map<string, { n: number; jadi: number }>();
    for (const l of data) { const k = asalLead(l); const r = m.get(k) || { n: 0, jadi: 0 }; r.n++; if (l.status === "jadi") r.jadi++; m.set(k, r); }
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n);
  }, [data]);
  const halaman = useMemo(() => {
    const m = new Map<string, number>();
    for (const l of data) m.set(l.halaman || "-", (m.get(l.halaman || "-") || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [data]);
  // Lead "Baru" lebih dari 24 jam = belum ditindaklanjuti.
  const basi = (l: Lead) => l.status === "baru" && Date.now() - new Date(l.dibuat_pada).getTime() > 864e5;
  const nBasi = data.filter(basi).length;
  const tampil = filter === "semua" ? data : filter === "basi" ? data.filter(basi) : data.filter((l) => l.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-lg font-bold">Leads website</h2>
        {[7, 30, 90].map((h) => (
          <button key={h} onClick={() => setHari(h)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${hari === h ? "bg-zinc-900 text-white" : "bg-white ring-1 ring-zinc-200"}`}>{h} hari</button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-4 ring-1 ring-zinc-200">
          <p className="text-sm font-semibold">Asal leads</p>
          <table className="mt-2 w-full text-sm">
            <thead><tr className="text-left text-xs text-zinc-500"><th className="py-1">Asal</th><th>Leads</th><th>Jadi sewa</th></tr></thead>
            <tbody>
              {ringkas.map(([k, r]) => (<tr key={k} className="border-t border-zinc-100"><td className="py-1.5">{k}</td><td>{r.n}</td><td>{r.jadi}</td></tr>))}
              {!ringkas.length && <tr><td colSpan={3} className="py-3 text-zinc-500">Belum ada leads di periode ini.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="rounded-2xl bg-white p-4 ring-1 ring-zinc-200">
          <p className="text-sm font-semibold">Halaman penghasil leads</p>
          <table className="mt-2 w-full text-sm">
            <tbody>{halaman.map(([k, n]) => (<tr key={k} className="border-t border-zinc-100"><td className="py-1.5 break-all">{k}</td><td className="text-right">{n}</td></tr>))}</tbody>
          </table>
        </div>
      </div>

      {nBasi > 0 && (
        <button onClick={() => setFilter("basi")} className="w-full rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-left text-sm text-amber-900">
          <b>{nBasi} lead belum ditindaklanjuti lebih dari 24 jam.</b> Cocokkan dengan chat WA (kode Ref), balas, lalu ubah statusnya. Untuk sewa 3 hari ke atas, tawarkan paket mingguan.
        </button>
      )}

      <div className="flex flex-wrap gap-2">
        {[{ v: "semua", l: "Semua" }, ...STATUS].map((s) => (
          <button key={s.v} onClick={() => setFilter(s.v)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${filter === s.v ? "bg-zinc-900 text-white" : "bg-white ring-1 ring-zinc-200"}`}>
            {s.l} ({s.v === "semua" ? data.length : data.filter((l) => l.status === s.v).length})
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {tampil.map((l) => (
          <div key={l.id} className="rounded-2xl bg-white p-4 ring-1 ring-zinc-200">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold">{tglIndo(l.dibuat_pada.slice(0, 10))} {new Date(l.dibuat_pada).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</span>
              <span className="rounded-full bg-zinc-100 px-2 py-0.5">{l.kanal === "form" ? "Formulir" : "WhatsApp"}</span>
              <span className="rounded-full bg-zinc-100 px-2 py-0.5">{asalLead(l)}{l.kampanye ? ` · ${l.kampanye}` : ""}</span>
              <span className="text-zinc-500">{l.halaman}</span>
              <select value={l.status} onChange={(e) => ubah(l.id, e.target.value)}
                className={`ml-auto rounded-full px-2 py-1 text-xs font-semibold ${STATUS.find((s) => s.v === l.status)?.c}`}>
                {STATUS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
              </select>
            </div>
            {(l.nama || l.perusahaan) && <p className="mt-2 text-sm font-semibold">{l.nama}{l.perusahaan ? ` — ${l.perusahaan}` : ""}{l.jumlah ? ` · ${l.jumlah} unit` : ""}</p>}
            {l.pesan && <p className="mt-1 whitespace-pre-line text-sm text-zinc-600 line-clamp-4">{l.pesan}</p>}
            {l.kontak && <a href={waLink(l.kontak, `Halo ${l.nama || ""}, ini admin Techpora terkait permintaan penawaranmu.`)} target="_blank" rel="noreferrer"
              className="mt-2 inline-block rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">Balas via WA</a>}
          </div>
        ))}
        {!tampil.length && <p className="rounded-2xl bg-white p-6 text-center text-sm text-zinc-500 ring-1 ring-zinc-200">Belum ada leads. Leads muncul otomatis setiap pengunjung menekan tombol WhatsApp atau mengirim formulir di techpora.id.</p>}
      </div>
    </div>
  );
}
