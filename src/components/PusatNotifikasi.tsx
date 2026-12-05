import { useMemo, useState } from "react";
import { rp, tglIndo, tambahHari, waktuPesanan, kelompokkanBayar, sisaTagihan, sudahJatuhTempo, type Pesanan, type Pembayaran, type Tugas, type Unit } from "@/lib/supabase";
import { tugasTelat } from "./TabTugas";
import type { Maintenance } from "./TabKalender";

type Notif = { kunci: string; nada: "merah" | "kuning" | "biru"; judul: string; isi: string; tab: string };

/** Pusat notifikasi global: satu lonceng yang merangkum semua hal yang perlu ditindaklanjuti. */
export default function PusatNotifikasi({ pesanan, pembayaran, tugas, unit, maintenance, keTab, lihatUang }: {
  pesanan: Pesanan[]; pembayaran: Pembayaran[]; tugas: Tugas[]; unit: Unit[]; maintenance: Maintenance[]; keTab: (t: string) => void; lihatUang: boolean;
}) {
  const [buka, setBuka] = useState(false);
  const [dibaca, setDibaca] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem("tp_notif_baca") || "[]"); } catch { return []; } });

  const daftar = useMemo<Notif[]>(() => {
    const kini = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 16);
    const hari = kini.slice(0, 10);
    const hidup = pesanan.filter((p) => p.status !== "batal");
    const n: Notif[] = [];
    hidup.filter((p) => p.status === "berjalan" && waktuPesanan(p).sampai < kini).forEach((p) =>
      n.push({ kunci: "telat-" + p.id, nada: "merah", judul: `Terlambat kembali: ${p.unit_id}`, isi: `${p.pelanggan?.nama || "-"} · seharusnya ${tglIndo(p.selesai)}`, tab: "pesanan" }));
    hidup.filter((p) => (p.status === "dipesan" || p.status === "menunggu") && waktuPesanan(p).dari < kini).forEach((p) =>
      n.push({ kunci: "basi-" + p.id + p.status, nada: "kuning", judul: `Status belum diperbarui: ${p.unit_id}`, isi: `${p.pelanggan?.nama || "-"} · mulai ${tglIndo(p.mulai)}, masih "${p.status}"`, tab: "pesanan" }));
    hidup.filter((p) => (p.status === "dipesan" || p.status === "menunggu") && p.mulai === hari && waktuPesanan(p).dari >= kini).forEach((p) =>
      n.push({ kunci: "ambil-" + p.id + hari, nada: "biru", judul: `Serah terima hari ini: ${p.unit_id}`, isi: `${p.pelanggan?.nama || "-"} · ${(p.jam || "").slice(0, 5)}`, tab: "kalender" }));
    hidup.filter((p) => p.status === "berjalan" && p.selesai === hari && waktuPesanan(p).sampai >= kini).forEach((p) =>
      n.push({ kunci: "kembali-" + p.id + hari, nada: "biru", judul: `Kembali hari ini: ${p.unit_id}`, isi: `${p.pelanggan?.nama || "-"} · ${(p.jam_selesai || p.jam || "").slice(0, 5)}`, tab: "kalender" }));
    const telatTugas = tugas.filter(tugasTelat);
    if (telatTugas.length) n.push({ kunci: "tugas-" + telatTugas.map((t) => t.id).join(), nada: "merah", judul: `${telatTugas.length} tugas melewati tenggat`, isi: telatTugas.slice(0, 3).map((t) => t.judul).join(" · "), tab: "tugas" });
    if (lihatUang) {
      const bayar = kelompokkanBayar(pembayaran);
      const utang = hidup.filter((p) => sudahJatuhTempo(p) && sisaTagihan(p, bayar) > 0);
      if (utang.length) n.push({ kunci: "piutang-" + utang.map((p) => p.id + sisaTagihan(p, bayar)).join(), nada: "kuning", judul: `${utang.length} tagihan jatuh tempo`, isi: `Total ${rp(utang.reduce((s, p) => s + sisaTagihan(p, bayar), 0))}`, tab: "piutang" });
    }
    maintenance.filter((m) => m.status === "dikerjakan" && m.selesai < hari).forEach((m) =>
      n.push({ kunci: "mtlama-" + m.id, nada: "kuning", judul: `Maintenance lewat perkiraan: ${m.unit_id}`, isi: `Target selesai ${tglIndo(m.selesai)}`, tab: "maintenance" }));
    const batas = tambahHari(hari, 7);
    const due = unit.filter((u) => u.aktif && u.tgl_beli && !maintenance.some((m) => m.unit_id === u.id && (m.status === "terjadwal" || m.status === "dikerjakan"))).filter((u) => {
      const akhir = maintenance.filter((m) => m.unit_id === u.id && m.status === "selesai").map((m) => m.selesai).sort().pop() || u.tgl_beli!;
      return tambahHari(akhir, u.interval_maintenance_hari || 90) <= batas;
    });
    if (due.length) n.push({ kunci: "mtdue-" + due.map((u) => u.id).join() + hari.slice(0, 7), nada: "biru", judul: `${due.length} unit waktunya maintenance`, isi: due.slice(0, 5).map((u) => u.id).join(", "), tab: "maintenance" });
    return n;
  }, [pesanan, pembayaran, tugas, unit, maintenance, lihatUang]);

  const baru = daftar.filter((x) => !dibaca.includes(x.kunci)).length;
  const tandaiBaca = () => {
    const k = daftar.map((x) => x.kunci);
    setDibaca(k);
    try { localStorage.setItem("tp_notif_baca", JSON.stringify(k)); } catch { /* abaikan */ }
  };
  const W = { merah: "bg-rose-500", kuning: "bg-amber-500", biru: "bg-sky-500" };

  return (
    <div className="relative">
      <button onClick={() => setBuka(!buka)} aria-label="Notifikasi" className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100">
        <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M5 8a5 5 0 0 1 10 0c0 5 2 6 2 6H3s2-1 2-6Zm3.5 9a1.5 1.5 0 0 0 3 0" /></svg>
        {baru > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">{baru}</span>}
      </button>
      {buka && (<>
        <div className="fixed inset-0 z-30" onClick={() => setBuka(false)} />
        <div className="fixed left-3 right-3 top-14 z-40 max-h-[70vh] overflow-y-auto rounded-xl border border-border bg-white shadow-lg sm:absolute sm:left-auto sm:right-0 sm:top-11 sm:w-96">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <p className="text-sm font-semibold">Notifikasi</p>
            {baru > 0 && <button onClick={tandaiBaca} className="text-xs text-primary">Tandai sudah dibaca</button>}
          </div>
          {daftar.length === 0 && <p className="px-4 py-8 text-center text-sm text-muted-foreground">Semua beres. Tidak ada yang perlu ditindaklanjuti ✓</p>}
          {daftar.map((x) => (
            <button key={x.kunci} onClick={() => { keTab(x.tab); setBuka(false); }} className={"flex w-full gap-2.5 border-b border-border px-4 py-2.5 text-left last:border-0 hover:bg-slate-50 " + (dibaca.includes(x.kunci) ? "opacity-60" : "")}>
              <span className={"mt-1.5 h-2 w-2 shrink-0 rounded-full " + W[x.nada]} />
              <span className="min-w-0"><span className="block text-sm font-medium">{x.judul}</span><span className="block truncate text-xs text-muted-foreground">{x.isi}</span></span>
            </button>
          ))}
        </div>
      </>)}
    </div>
  );
}
