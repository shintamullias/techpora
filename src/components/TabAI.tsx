import { useMemo, useState } from "react";
import {
  supabase, rp, tglIndo, tambahHari, waktuPesanan, kelompokkanBayar, sisaTagihan, sudahJatuhTempo, beririsan, waLink,
  type Pesanan, type Pembayaran, type Unit, type Pelanggan, type Pengeluaran, type Tugas,
} from "@/lib/supabase";
import { useKonfigurasi } from "@/lib/konfigurasi";
import type { Maintenance } from "./TabKalender";

/* Asisten AI rental.
   - Analisis bawaan (tanpa API, dihitung dari data asli): ringkasan operasional, cek ketersediaan,
     rekomendasi harga, risiko pelanggan, pengingat bayar, performa unit, prediksi maintenance,
     analisis pendapatan & insight bisnis.
   - Tanya bebas / draf balasan chat pelanggan: lewat fungsi server "asisten-ai" (Claude), aktif bila API key diisi. */

type Bagian = "ringkasan" | "cek" | "harga" | "risiko" | "tagih" | "unit" | "mt" | "uang" | "tanya";
const BAG: [Bagian, string][] = [
  ["ringkasan", "Ringkasan & insight"], ["tanya", "Tanya AI"], ["cek", "Cek ketersediaan"], ["harga", "Rekomendasi harga"],
  ["risiko", "Risiko pelanggan"], ["tagih", "Pengingat bayar"], ["unit", "Performa unit"], ["mt", "Prediksi maintenance"], ["uang", "Analisis pendapatan"],
];
const inp = "w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";
const hariIni = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
const selisih = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const pct = (x: number) => Math.round(x * 100) + "%";

export default function TabAI({ pesanan, pembayaran, unit, pelanggan, biaya, maintenance, tugas, lihatUang }: {
  pesanan: Pesanan[]; pembayaran: Pembayaran[]; unit: Unit[]; pelanggan: Pelanggan[]; biaya: Pengeluaran[]; maintenance: Maintenance[]; tugas: Tugas[]; lihatUang: boolean;
}) {
  const konfig = useKonfigurasi();
  const [bag, setBag] = useState<Bagian>("ringkasan");
  const hari = hariIni();
  const hidup = useMemo(() => pesanan.filter((p) => p.status !== "batal"), [pesanan]);
  const bayar = useMemo(() => kelompokkanBayar(pembayaran), [pembayaran]);
  const aktif = unit.filter((u) => u.aktif);

  // ---------- performa & utilisasi per unit (60 hari terakhir) ----------
  const perf = useMemo(() => {
    const dari = tambahHari(hari, -60);
    return aktif.map((u) => {
      const ps = hidup.filter((p) => p.unit_id === u.id);
      const hariSewa = ps.reduce((s, p) => {
        const a = p.mulai > dari ? p.mulai : dari, b = p.selesai < hari ? p.selesai : hari;
        return s + Math.max(0, selisih(a, b));
      }, 0);
      const util = hariSewa / 60;
      const omzet90 = ps.filter((p) => p.mulai >= tambahHari(hari, -90)).reduce((s, p) => s + p.total, 0);
      const omzetTotal = ps.reduce((s, p) => s + p.total, 0);
      const modal = u.harga_beli || u.modal || u.nilai_ganti || 0;
      const terakhirMt = maintenance.filter((m) => m.unit_id === u.id && m.status === "selesai").map((m) => m.selesai).sort().pop() || u.tgl_beli || null;
      const pakaiSejakMt = terakhirMt ? ps.filter((p) => p.selesai > terakhirMt).reduce((s, p) => s + p.total_hari, 0) : null;
      return { u, util, hariSewa, omzet90, omzetTotal, modal, roi: modal ? omzetTotal / modal : null, n: ps.length, terakhirMt, pakaiSejakMt };
    }).sort((a, b) => b.util - a.util);
  }, [aktif, hidup, maintenance, hari]);

  // ---------- risiko pelanggan ----------
  const risiko = useMemo(() => pelanggan.map((c) => {
    const ps = hidup.filter((p) => p.pelanggan_id === c.id);
    const batal = pesanan.filter((p) => p.pelanggan_id === c.id && p.status === "batal").length;
    const telat = ps.filter((p) => p.kembali_pada && p.kembali_pada.slice(0, 16) > waktuPesanan(p).sampai).length;
    const sisa = ps.filter((p) => sudahJatuhTempo(p)).reduce((s, p) => s + sisaTagihan(p, bayar), 0);
    const alasan: string[] = [];
    let skor = 0;
    if (c.blacklist) { skor += 100; alasan.push("blacklist"); }
    if (sisa > 0) { skor += 40; alasan.push(`tunggakan ${rp(sisa)}`); }
    if (telat) { skor += 15 * telat; alasan.push(`${telat}× telat kembali`); }
    if (batal >= 2) { skor += 10 * batal; alasan.push(`${batal}× batal`); }
    if (!c.terverifikasi) { skor += 15; alasan.push("belum verifikasi KTP"); }
    if (ps.length === 0) { skor += 5; alasan.push("pelanggan baru"); }
    if (ps.length >= 3 && !telat && sisa === 0) { skor -= 15; alasan.push(`${ps.length}× sewa lancar`); }
    const level = skor >= 60 ? "tinggi" : skor >= 25 ? "sedang" : "rendah";
    return { c, skor, level, alasan, n: ps.length };
  }).filter((r) => r.n > 0 || r.c.blacklist).sort((a, b) => b.skor - a.skor), [pelanggan, hidup, pesanan, bayar]);

  // ---------- pendapatan per bulan (kas masuk bersih) ----------
  const bulanan = useMemo(() => {
    const m: Record<string, { masuk: number; keluar: number; sewa: number }> = {};
    for (let i = 5; i >= 0; i--) { const d = new Date(hari); d.setMonth(d.getMonth() - i); m[d.toISOString().slice(0, 7)] = { masuk: 0, keluar: 0, sewa: 0 }; }
    pembayaran.forEach((b) => { const k = b.tanggal.slice(0, 7); if (m[k]) m[k].masuk += (b.jenis === "refund" ? -1 : 1) * b.jumlah; });
    biaya.forEach((b) => { const k = b.tanggal.slice(0, 7); if (m[k]) m[k].keluar += b.jumlah; });
    hidup.forEach((p) => { const k = p.mulai.slice(0, 7); if (m[k]) m[k].sewa++; });
    return Object.entries(m);
  }, [pembayaran, biaya, hidup, hari]);

  const utang = hidup.filter((p) => sudahJatuhTempo(p) && sisaTagihan(p, bayar) > 0).sort((a, b) => a.mulai.localeCompare(b.mulai));
  const kini = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 16);
  const ops = {
    ambil: hidup.filter((p) => (p.status === "dipesan" || p.status === "menunggu") && p.mulai === hari),
    kembali: hidup.filter((p) => p.status === "berjalan" && p.selesai === hari),
    telat: hidup.filter((p) => p.status === "berjalan" && waktuPesanan(p).sampai < kini),
    basi: hidup.filter((p) => (p.status === "dipesan" || p.status === "menunggu") && waktuPesanan(p).dari < kini),
    jalan: hidup.filter((p) => p.status === "berjalan"),
    tugas: tugas.filter((t) => (t.status === "menunggu" || t.status === "dikerjakan") && t.jatuh_tempo <= hari),
    mt: maintenance.filter((m) => m.status === "dikerjakan"),
  };
  const utilRata = perf.length ? perf.reduce((s, x) => s + x.util, 0) / perf.length : 0;
  const [bl0, bl1] = [bulanan[bulanan.length - 1]?.[1], bulanan[bulanan.length - 2]?.[1]];

  const insight: string[] = [];
  if (lihatUang && bl0 && bl1 && bl1.masuk > 0) insight.push(`Kas masuk bulan ini ${rp(bl0.masuk)} (${bl0.masuk >= bl1.masuk ? "naik" : "turun"} ${pct(Math.abs(bl0.masuk - bl1.masuk) / bl1.masuk)} dari bulan lalu ${rp(bl1.masuk)}).`);
  insight.push(`Utilisasi rata-rata 60 hari: ${pct(utilRata)}. ${utilRata > 0.7 ? "Permintaan tinggi — pertimbangkan tambah unit di kategori terlaris." : utilRata < 0.35 ? "Banyak unit menganggur — dorong promo mingguan/bulanan atau iklan lokal." : "Seimbang."}`);
  const top = perf[0], bawah = [...perf].reverse().find((x) => x.n >= 0);
  if (top) insight.push(`Unit paling laris: ${top.u.id} (${pct(top.util)} terpakai). Paling sepi: ${bawah?.u.id} (${pct(bawah?.util || 0)}).`);
  if (lihatUang && utang.length) insight.push(`${utang.length} tagihan jatuh tempo senilai ${rp(utang.reduce((s, p) => s + sisaTagihan(p, bayar), 0))} — kirim pengingat dari tab Pengingat bayar.`);
  const rTinggi = risiko.filter((r) => r.level === "tinggi").length;
  if (rTinggi) insight.push(`${rTinggi} pelanggan berisiko tinggi; minta deposit/verifikasi sebelum sewa berikutnya.`);
  if (ops.basi.length) insight.push(`${ops.basi.length} pesanan statusnya belum diperbarui (masih "dipesan" padahal jadwal lewat) — data laporan & kalender jadi kurang akurat.`);

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {BAG.map(([k, t]) => <button key={k} onClick={() => setBag(k)} className={"shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold " + (bag === k ? "bg-primary text-white" : "border border-border bg-white text-slate-600")}>{t}</button>)}
      </div>

      {bag === "ringkasan" && (
        <div className="space-y-3">
          <Kotak judul={`Ringkasan operasional — ${tglIndo(hari)}`}>
            <ul className="space-y-1 text-sm">
              <li>• {ops.jalan.length} unit sedang disewa, {aktif.length - ops.jalan.length - ops.mt.length} siap sewa, {ops.mt.length} maintenance.</li>
              <li>• Serah terima hari ini: {ops.ambil.length ? ops.ambil.map((p) => `${p.unit_id} (${p.pelanggan?.nama} ${(p.jam || "").slice(0, 5)})`).join(", ") : "tidak ada"}.</li>
              <li>• Pengembalian hari ini: {ops.kembali.length ? ops.kembali.map((p) => `${p.unit_id} (${p.pelanggan?.nama})`).join(", ") : "tidak ada"}.</li>
              {ops.telat.length > 0 && <li className="text-rose-700">• Terlambat kembali: {ops.telat.map((p) => `${p.unit_id} (${p.pelanggan?.nama})`).join(", ")}.</li>}
              <li>• {ops.tugas.length} tugas jatuh tempo hari ini/terlewat.</li>
            </ul>
          </Kotak>
          <Kotak judul="Insight bisnis">
            <ul className="space-y-1.5 text-sm">{insight.map((s, i) => <li key={i}>• {s}</li>)}</ul>
          </Kotak>
        </div>
      )}

      {bag === "tanya" && <TanyaAI aktif={!!konfig?.ai_aktif} />}
      {bag === "cek" && <CekKetersediaan unit={aktif} pesanan={hidup} maintenance={maintenance} />}

      {bag === "harga" && (
        <Tabel kepala={["Unit", "Harian", "Utilisasi 60 hr", "Rekomendasi"]} ket="Aturan: utilisasi >75% → naikkan ±10%; <30% → promo mingguan/bulanan; di antaranya → pertahankan. Keputusan akhir tetap di kamu."
          baris={perf.map((x) => {
            const r = x.util > 0.75 ? `Naikkan ke ±${rp(Math.round((x.u.harian * 1.1) / 5000) * 5000)}` : x.util < 0.3 ? `Promo: mingguan ${rp(Math.round((x.u.mingguan || x.u.harian * 6) * 0.85 / 5000) * 5000)}` : "Pertahankan";
            return [`${x.u.id} · ${x.u.nama}`, rp(x.u.harian), pct(x.util), r];
          })} />
      )}

      {bag === "risiko" && (
        <Tabel kepala={["Pelanggan", "Risiko", "Alasan"]} ket="Skor dari tunggakan, keterlambatan, pembatalan, verifikasi & blacklist."
          baris={risiko.slice(0, 40).map((r) => [r.c.nama, <span key="l" className={r.level === "tinggi" ? "font-semibold text-rose-600" : r.level === "sedang" ? "text-amber-700" : "text-emerald-700"}>{r.level}</span>, r.alasan.join(", ") || "-"])} />
      )}

      {bag === "tagih" && (
        !lihatUang ? <p className="text-sm text-muted-foreground">Butuh izin lihat data keuangan.</p> :
        utang.length === 0 ? <Kotak judul="Pengingat bayar"><p className="text-sm text-emerald-700">Tidak ada tagihan jatuh tempo ✓</p></Kotak> :
        <div className="space-y-2">
          {utang.map((p) => {
            const sisa = sisaTagihan(p, bayar), lama = selisih(p.jatuh_tempo_bayar || p.mulai, hari);
            const teks = `Halo ${p.pelanggan?.nama || ""}, kami dari ${konfig?.nama_bisnis || "Techpora"} ingin mengingatkan tagihan sewa ${p.unit?.nama || p.unit_id} (${tglIndo(p.mulai)}–${tglIndo(p.selesai)})${p.no_invoice ? `, invoice ${p.no_invoice}` : ""} sebesar ${rp(sisa)}${lama > 0 ? `, sudah lewat ${lama} hari dari jatuh tempo` : ""}. Mohon konfirmasinya ya. Terima kasih 🙏`;
            return (
              <div key={p.id} className="flex items-center gap-2 rounded-xl border border-border bg-white p-3">
                <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{p.pelanggan?.nama} · {rp(sisa)}</p><p className="text-xs text-muted-foreground">{p.unit_id} · {lama > 0 ? `lewat ${lama} hari` : "jatuh tempo hari ini"}</p></div>
                {p.pelanggan?.wa && <a href={waLink(p.pelanggan.wa, teks)} target="_blank" rel="noreferrer" className="shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">Kirim WA</a>}
              </div>
            );
          })}
        </div>
      )}

      {bag === "unit" && (
        <Tabel kepala={lihatUang ? ["Unit", "Sewa", "Utilisasi", "Omzet 90 hr", "Total omzet", "Balik modal"] : ["Unit", "Sewa", "Utilisasi"]}
          baris={perf.map((x) => lihatUang ? [`${x.u.id} · ${x.u.nama}`, x.n, pct(x.util), rp(x.omzet90), rp(x.omzetTotal), x.roi === null ? "-" : pct(x.roi)] : [`${x.u.id} · ${x.u.nama}`, x.n, pct(x.util)])} />
      )}

      {bag === "mt" && (
        <Tabel kepala={["Unit", "Maintenance terakhir", "Hari disewa sejak itu", "Prediksi"]} ket="Prediksi dari interval unit dan intensitas pemakaian: unit yang sering disewa perlu dicek lebih cepat."
          baris={perf.map((x) => {
            const iv = x.u.interval_maintenance_hari || 90;
            const umur = x.terakhirMt ? selisih(x.terakhirMt, hari) : null;
            const beban = x.pakaiSejakMt !== null ? x.pakaiSejakMt / (iv * 0.6) : 0;
            const skor = Math.max(umur !== null ? umur / iv : 0, beban);
            const pred = umur === null ? "Isi tgl beli unit" : skor >= 1 ? "Perlu sekarang" : skor >= 0.8 ? `±${Math.max(1, Math.round(iv * (1 - skor)))} hari lagi` : `±${Math.round(iv * (1 - skor))} hari lagi`;
            return [`${x.u.id} · ${x.u.nama}`, x.terakhirMt ? tglIndo(x.terakhirMt) : "-", x.pakaiSejakMt ?? "-", <span key="p" className={skor >= 1 ? "font-semibold text-rose-600" : skor >= 0.8 ? "text-amber-700" : ""}>{pred}</span>];
          }).sort((a, b) => String(a[3]).localeCompare(String(b[3])))} />
      )}

      {bag === "uang" && (
        !lihatUang ? <p className="text-sm text-muted-foreground">Butuh izin lihat data keuangan.</p> :
        <Tabel kepala={["Bulan", "Jumlah sewa", "Kas masuk", "Pengeluaran", "Bersih"]} ket="Kas masuk = pembayaran diterima dikurangi refund (sama dengan tab Keuangan)."
          baris={bulanan.map(([b, v]) => [b, v.sewa, rp(v.masuk), rp(v.keluar), <b key="n" className={v.masuk - v.keluar < 0 ? "text-rose-600" : ""}>{rp(v.masuk - v.keluar)}</b>])} />
      )}
    </div>
  );
}

function Kotak({ judul, children }: { judul: string; children: React.ReactNode }) {
  return <section className="rounded-xl border border-border bg-white p-4"><h3 className="mb-2 text-sm font-semibold">{judul}</h3>{children}</section>;
}
function Tabel({ kepala, baris, ket }: { kepala: string[]; baris: React.ReactNode[][]; ket?: string }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white">
      {ket && <p className="border-b border-border px-3 py-2 text-[11px] text-muted-foreground">{ket}</p>}
      <table className="w-full text-xs">
        <thead><tr className="text-left text-muted-foreground">{kepala.map((k) => <th key={k} className="whitespace-nowrap px-3 py-2 font-medium">{k}</th>)}</tr></thead>
        <tbody>{baris.map((r, i) => <tr key={i} className="border-t border-border">{r.map((c, j) => <td key={j} className="px-3 py-1.5">{c}</td>)}</tr>)}</tbody>
      </table>
      {baris.length === 0 && <p className="px-3 py-4 text-center text-xs text-muted-foreground">Belum ada data.</p>}
    </div>
  );
}

function CekKetersediaan({ unit, pesanan, maintenance }: { unit: Unit[]; pesanan: Pesanan[]; maintenance: Maintenance[] }) {
  const h = hariIni();
  const [dari, setDari] = useState(h);
  const [sampai, setSampai] = useState(tambahHari(h, 1));
  const [kat, setKat] = useState("semua");
  const hasil = unit.filter((u) => kat === "semua" || (u.kategori || "laptop") === kat).map((u) => {
    const bentrok = pesanan.find((p) => p.unit_id === u.id && (p.status === "dipesan" || p.status === "berjalan" || p.status === "menunggu") && beririsan(p.mulai, p.selesai === p.mulai ? tambahHari(p.selesai, 1) : p.selesai, dari, sampai));
    const mt = maintenance.find((m) => m.unit_id === u.id && (m.status === "terjadwal" || m.status === "dikerjakan") && beririsan(m.mulai, tambahHari(m.selesai, 1), dari, sampai));
    const bebasLagi = bentrok ? bentrok.selesai : null;
    return { u, ok: !bentrok && !mt && u.kondisi !== "rusak", alasan: bentrok ? `disewa ${bentrok.pelanggan?.nama || ""} s/d ${tglIndo(bentrok.selesai)}` : mt ? "maintenance" : u.kondisi === "rusak" ? "rusak" : "", bebasLagi };
  });
  const hari = Math.max(1, selisih(dari, sampai));
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2">
        <label className="text-xs">Mulai<input type="date" className={inp} value={dari} onChange={(e) => setDari(e.target.value)} /></label>
        <label className="text-xs">Selesai<input type="date" className={inp} value={sampai} onChange={(e) => setSampai(e.target.value)} /></label>
        <label className="text-xs">Kategori<select className={inp} value={kat} onChange={(e) => setKat(e.target.value)}><option value="semua">Semua</option><option value="laptop">Laptop</option><option value="sepatu">Sepatu</option></select></label>
      </div>
      <p className="text-xs text-muted-foreground">{hasil.filter((x) => x.ok).length} dari {hasil.length} unit tersedia untuk {hari} hari.</p>
      <div className="overflow-hidden rounded-xl border border-border bg-white">
        {hasil.sort((a, b) => Number(b.ok) - Number(a.ok)).map((x) => (
          <div key={x.u.id} className="flex items-center gap-2 border-b border-border px-3 py-2 text-sm last:border-0">
            <span className={"h-2 w-2 shrink-0 rounded-full " + (x.ok ? "bg-emerald-500" : "bg-slate-300")} />
            <span className="min-w-0 flex-1 truncate">{x.u.id} · {x.u.nama}{!x.ok && <span className="text-xs text-muted-foreground"> — {x.alasan}</span>}</span>
            {x.ok && <span className="shrink-0 text-xs font-semibold">{rp(hari >= 30 && x.u.bulanan ? Math.round((x.u.bulanan * hari) / 30) : hari >= 7 && x.u.mingguan ? Math.round((x.u.mingguan * hari) / 7) : x.u.harian * hari)}</span>}
          </div>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">Estimasi harga proporsional dari tarif harian/mingguan/bulanan, belum termasuk ongkir & diskon.</p>
    </div>
  );
}

function TanyaAI({ aktif }: { aktif: boolean }) {
  const [mode, setMode] = useState<"tanya" | "balas">("tanya");
  const [teks, setTeks] = useState("");
  const [jawab, setJawab] = useState("");
  const [muat, setMuat] = useState(false);
  const contoh = mode === "tanya"
    ? ["Unit mana yang paling menguntungkan bulan ini?", "Pelanggan siapa yang paling sering sewa?", "Kenapa pendapatan bulan ini turun?", "Laptop apa yang kosong tanggal 20–22?"]
    : ["Kak, MacBook ada buat besok 3 hari? harganya berapa?", "Bisa antar ke Bekasi? total berapa kak buat seminggu"];
  const kirim = async () => {
    if (!teks.trim()) return;
    setMuat(true); setJawab("");
    const { data, error } = await supabase.functions.invoke("asisten-ai", { body: { mode, pertanyaan: teks } });
    setMuat(false);
    if (error) {
      let p = error.message; try { p = (await (error as { context?: Response }).context?.json())?.error || p; } catch { /* abaikan */ }
      return setJawab("⚠ " + p);
    }
    setJawab((data as { jawaban?: string; error?: string }).jawaban || (data as { error?: string }).error || "-");
  };
  if (!aktif) return (
    <Kotak judul="Tanya AI belum aktif">
      <p className="text-sm text-muted-foreground">Isi API key Anthropic di Pengaturan → Integrasi & AI (khusus Super Admin). Setelah itu kamu bisa bertanya bebas soal data bisnis (“unit mana paling untung?”) dan minta draf balasan chat pelanggan lengkap dengan cek stok & harga. Semua analisis lain di halaman ini sudah jalan tanpa API.</p>
    </Kotak>
  );
  return (
    <div className="space-y-2">
      <div className="flex gap-1.5">
        {([["tanya", "Tanya data bisnis"], ["balas", "Draf balasan pelanggan"]] as const).map(([k, l]) =>
          <button key={k} onClick={() => { setMode(k); setJawab(""); }} className={"rounded-lg px-3 py-1.5 text-xs font-semibold " + (mode === k ? "bg-slate-900 text-white" : "border border-border bg-white")}>{l}</button>)}
      </div>
      <textarea rows={3} className={inp} value={teks} onChange={(e) => setTeks(e.target.value)} placeholder={mode === "tanya" ? "Tanya apa saja tentang pesanan, unit, pelanggan, keuangan…" : "Tempel chat dari pelanggan di sini…"} />
      <div className="flex flex-wrap gap-1.5">{contoh.map((c) => <button key={c} onClick={() => setTeks(c)} className="rounded-full border border-border bg-white px-2.5 py-1 text-[11px] text-slate-600">{c}</button>)}</div>
      <button onClick={kirim} disabled={muat || !teks.trim()} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{muat ? "Berpikir…" : mode === "tanya" ? "Tanya" : "Buat draf"}</button>
      {jawab && (
        <div className="rounded-xl border border-border bg-white p-3">
          <p className="whitespace-pre-wrap text-sm">{jawab}</p>
          <button onClick={() => navigator.clipboard?.writeText(jawab)} className="mt-2 text-xs font-semibold text-primary">Salin</button>
        </div>
      )}
      <p className="text-[11px] text-muted-foreground">AI membaca ringkasan data terbaru (tanpa nomor HP/alamat pelanggan). Periksa ulang angka penting sebelum dipakai.</p>
    </div>
  );
}
