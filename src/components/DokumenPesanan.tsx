import { konfigSekarang, muatUlangKonfigurasi } from "@/lib/konfigurasi";
import { useEffect, useState } from "react";
import { supabase, rp, tglIndo, waktuPesanan, type Pesanan, type Unit, type Pembayaran } from "@/lib/supabase";

/* Pusat dokumen per booking: buat dokumen (PDF lewat menu cetak), simpan otomatis ke arsip dengan nomor versi,
   lihat versi lama, plus dokumen identitas pelanggan, bukti bayar, dan foto kondisi. */

const JENIS = {
  konfirmasi: "Konfirmasi booking", invoice: "Invoice", kwitansi: "Kwitansi", perjanjian: "Perjanjian sewa (TTD digital)",
  serah: "Berita acara serah terima", kembali: "Berita acara pengembalian", kerusakan: "Laporan kerusakan", telat: "Laporan keterlambatan",
} as const;
type Jenis = keyof typeof JENIS;
type Arsip = { id: string; jenis: string; versi: number; path: string; dibuat_oleh: string | null; dibuat_pada: string };
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

async function fotoKondisi(pid: string, tahap: string) {
  const { data } = await supabase.from("foto_kondisi").select("path").eq("pesanan_id", pid).eq("tahap", tahap);
  if (!data?.length) return [];
  const { data: s } = await supabase.storage.from("dokumen").createSignedUrls(data.map((x) => x.path), 31536000);
  return (s || []).map((x) => x.signedUrl).filter(Boolean) as string[];
}

async function susun(jenis: Jenis, p: Pesanan, u: Unit | undefined, bayar: Pembayaran[], versi: number) {
  const w = waktuPesanan(p);
  const milik = bayar.filter((b) => b.pesanan_id === p.id);
  const diterima = milik.reduce((s, b) => s + (b.jenis === "refund" ? -1 : 1) * b.jumlah, 0);
  const no = (jenis === "invoice" || jenis === "kwitansi") && p.no_invoice ? (jenis === "kwitansi" ? p.no_invoice.replace(/^INV/, "KW") : p.no_invoice) : `${{ konfirmasi: "BK", invoice: "INV", kwitansi: "KW", perjanjian: "PJ", serah: "BAST", kembali: "BAP", kerusakan: "LK", telat: "LT" }[jenis]}-${p.mulai.replaceAll("-", "").slice(2)}-${p.id.slice(0, 4).toUpperCase()}`;
  const baris = [
    [`Sewa ${u?.nama || p.unit_id} · ${p.durasi_jumlah} ${p.durasi_tipe}`, p.harga_sewa],
    ...(p.diskon ? [[`Voucher ${p.voucher_kode || ""}`, -p.diskon]] : []),
    ...(p.harga_antar ? [["Antar / jemput", p.harga_antar]] : []),
    ...(p.item || []).map((i) => [i.nama, i.jumlah]),
  ] as [string, number][];
  const tabel = (rows: [string, number][], totalLabel = "Total", total = p.total) =>
    `<table><tr><th>Rincian</th><th>Jumlah</th></tr>${rows.map(([n, v]) => `<tr><td>${esc(n)}</td><td>${rp(v)}</td></tr>`).join("")}<tr class="tot"><td>${totalLabel}</td><td>${rp(total)}</td></tr></table>`;
  const foto = (urls: string[]) => urls.length ? `<div class="foto">${urls.map((x) => `<img src="${x}">`).join("")}</div>` : `<p class="k">Belum ada foto kondisi.</p>`;
  const ttd = (kiri: string, kanan: string) => `<div class="ttd"><div>${esc(kiri)}<br><br><br>(________________)</div><div>${esc(kanan)}<br><br><br>(________________)</div></div>`;
  const cek = (items: string[]) => `<table><tr><th>Pemeriksaan</th><th>Baik</th><th>Catatan</th></tr>${items.map((i) => `<tr><td>${i}</td><td>☐</td><td></td></tr>`).join("")}</table>`;
  const CEK = u?.kategori === "sepatu" ? ["Sol & jahitan", "Upper / bahan", "Tali & insole", "Kebersihan", "Dus / tas"] : ["Layar", "Keyboard & touchpad", "Baterai & charger", "Port & engsel", "Body / goresan", "Tas & aksesoris"];
  let isi = "";
  if (jenis === "konfirmasi") isi = tabel(baris) + (p.deposit ? `<p>Deposit: <b>${rp(p.deposit)}</b> (dikembalikan setelah unit kembali)</p>` : "") + `<p class="k">Perjanjian sewa: techpora.id/ttd/${esc(p.token)} · Mohon bawa KTP asli saat pengambilan.</p>`;
  if (jenis === "invoice") isi = tabel(baris) + `<table><tr><td>Sudah dibayar</td><td>${rp(diterima)}</td></tr><tr class="tot"><td>Sisa tagihan</td><td>${rp(Math.max(0, p.total - diterima))}</td></tr></table><p class="k">Jatuh tempo: ${tglIndo(p.jatuh_tempo_bayar || p.mulai)}</p>` + (konfigSekarang()?.catatan_invoice ? `<p class="k" style="white-space:pre-wrap">${konfigSekarang()!.catatan_invoice!.replace(/</g, "&lt;")}</p>` : "");
  if (jenis === "kwitansi") isi = `<p>Telah diterima dari <b>${esc(p.pelanggan?.nama)}</b> uang sejumlah <b>${rp(diterima)}</b> untuk pembayaran sewa ${esc(u?.nama || p.unit_id)} periode ${tglIndo(p.mulai)} – ${tglIndo(p.selesai)}.</p>
    <table><tr><th>Tanggal</th><th>Metode</th><th>Jumlah</th></tr>${milik.map((b) => `<tr><td>${tglIndo(b.tanggal)}</td><td>${esc(b.jenis === "refund" ? "Refund" : b.metode)}</td><td>${rp((b.jenis === "refund" ? -1 : 1) * b.jumlah)}</td></tr>`).join("")}</table>
    <p>Status: <b>${p.status_bayar === "lunas" ? "LUNAS" : `Sisa ${rp(Math.max(0, p.total - diterima))}`}</b></p>` + ttd("Penerima,", "");
  if (jenis === "serah") isi = `<p>Pada ${tglIndo(p.mulai)} pukul ${w.dari.slice(11)} telah diserahkan unit berikut kepada penyewa dalam kondisi baik dan berfungsi.</p>${cek(CEK)}${p.deposit ? `<p>Deposit diterima: ${rp(p.deposit)}</p>` : ""}<h3>Foto kondisi saat diserahkan</h3>${foto(await fotoKondisi(p.id, "serah"))}` + ttd("Yang menyerahkan (Techpora),", "Penyewa,");
  if (jenis === "kembali") isi = `<p>Unit dikembalikan pada ${p.kembali_pada ? new Date(p.kembali_pada).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "-"} (jadwal ${tglIndo(p.selesai)} ${w.sampai.slice(11)}).</p>${cek(CEK)}<p>Catatan kondisi: ${esc(p.kembali_catatan || "-")}</p>${p.deposit ? `<p>Deposit ${rp(p.deposit)}: ${p.deposit_status === "dipotong" ? `dipotong ${rp(p.deposit_potong || 0)}` : p.deposit_status === "dikembalikan" ? "dikembalikan penuh" : esc(p.deposit_status)}</p>` : ""}<h3>Foto kondisi saat dikembalikan</h3>${foto(await fotoKondisi(p.id, "kembali"))}` + ttd("Yang menerima (Techpora),", "Penyewa,");
  if (jenis === "kerusakan") { const rusak = (p.item || []).filter((i) => /kerusakan|kehilangan/i.test(i.nama)); isi = `<p>Ditemukan kerusakan/kehilangan pada unit setelah disewa.</p><p>Uraian: ${esc(p.kembali_catatan || "-")}</p>${tabel(rusak.map((i) => [i.nama, i.jumlah]), "Total biaya kerusakan", rusak.reduce((a, i) => a + i.jumlah, 0))}<h3>Foto sebelum</h3>${foto(await fotoKondisi(p.id, "serah"))}<h3>Foto sesudah</h3>${foto(await fotoKondisi(p.id, "kembali"))}` + ttd("Techpora,", "Penyewa,"); }
  if (jenis === "telat") { const tl = (p.item || []).filter((i) => /terlambat|keterlambatan/i.test(i.nama)); const akt = p.kembali_pada ? new Date(p.kembali_pada) : new Date(); const jam = Math.max(0, Math.round((akt.getTime() - Date.parse(w.sampai + ":00+07:00")) / 36e5)); isi = `<p>Jadwal kembali: <b>${tglIndo(p.selesai)} ${w.sampai.slice(11)}</b><br>Kembali aktual: <b>${p.kembali_pada ? akt.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "belum kembali"}</b><br>Keterlambatan: <b>±${jam} jam</b></p>${tabel(tl.map((i) => [i.nama, i.jumlah]), "Total denda", tl.reduce((a, i) => a + i.jumlah, 0))}`; }

  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${no}</title>
<style>body{font-family:system-ui,sans-serif;color:#0f172a;max-width:760px;margin:24px auto;padding:0 16px;font-size:14px}h1{font-size:20px;margin:0}h3{font-size:14px;margin:16px 0 6px}
.k{color:#64748b;font-size:12px}table{width:100%;border-collapse:collapse;margin:10px 0}td,th{padding:7px 4px;border-bottom:1px solid #e2e8f0;text-align:left}td:last-child,th:last-child{text-align:right}
.tot td{font-weight:700;border-top:2px solid #0f172a}.g{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}.box{border:1px solid #e2e8f0;border-radius:8px;padding:9px}
.foto{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.foto img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px}.ttd{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:28px;text-align:center}
@media print{button{display:none}}</style></head><body>
<div style="display:flex;justify-content:space-between;gap:12px"><div><h1>Techpora</h1><div class="k">Sewa laptop & sepatu · Rawamangun, Jakarta Timur<br>WA 0821-7798-4041 · techpora.id</div></div>
<div style="text-align:right"><b>${esc(JENIS[jenis].toUpperCase())}</b><br><span class="k">${no} · versi ${versi}<br>${new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</span></div></div>
<div class="g"><div class="box"><div class="k">Penyewa</div><b>${esc(p.pelanggan?.nama)}</b><br>${esc(p.pelanggan?.wa)}</div>
<div class="box"><div class="k">Unit</div><b>${esc(p.unit_id)} · ${esc(u?.nama)}</b><br><span class="k">${esc(u?.spek)}${u?.serial_number ? ` · SN ${esc(u.serial_number)}` : ""}</span></div>
<div class="box"><div class="k">Ambil</div><b>${tglIndo(p.mulai)} ${w.dari.slice(11)}</b></div><div class="box"><div class="k">Kembali</div><b>${tglIndo(p.selesai)} ${w.sampai.slice(11)}</b></div></div>
${isi}
<button onclick="print()" style="margin-top:14px;padding:10px 16px;border-radius:8px;border:0;background:#0891b2;color:#fff;font-weight:600">Cetak / simpan PDF</button></body></html>`;
}

export default function DokumenPesanan({ p, unit, pembayaran, onTutup }: { p: Pesanan; unit: Unit[]; pembayaran: Pembayaran[]; onTutup: () => void }) {
  const u = unit.find((x) => x.id === p.unit_id);
  const [arsip, setArsip] = useState<Arsip[]>([]);
  const [ktp, setKtp] = useState<{ nama: string; path: string }[]>([]);
  const [sibuk, setSibuk] = useState("");
  const muat = async () => {
    const [a, d] = await Promise.all([
      supabase.from("arsip_dokumen").select("*").eq("pesanan_id", p.id).order("dibuat_pada", { ascending: false }),
      supabase.from("dokumen").select("*").eq("pelanggan_id", p.pelanggan_id),
    ]);
    setArsip((a.data as Arsip[]) || []);
    setKtp(((d.data as Record<string, string>[]) || []).map((x) => ({ nama: x.jenis || x.nama_file || "Dokumen", path: x.path })).filter((x) => x.path));
  };
  useEffect(() => { muat(); if (!konfigSekarang()) muatUlangKonfigurasi(); }, [p.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const buka = async (path: string) => {
    const { data } = await supabase.storage.from("dokumen").createSignedUrl(path, 900);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  };

  const buat = async (jenis: Jenis) => {
    if (jenis === "perjanjian") { window.open(`/ttd/${p.token}`, "_blank"); return; }
    const win = window.open("", "_blank");
    setSibuk(jenis);
    const versi = arsip.filter((a) => a.jenis === jenis).length + 1;
    const html = await susun(jenis, p, u, pembayaran, versi);
    if (win) { win.document.write(html); win.document.close(); }
    const path = `arsip/${p.id}/${jenis}-v${versi}-${Date.now()}.html`;
    const up = await supabase.storage.from("dokumen").upload(path, new Blob([html], { type: "text/html" }), { contentType: "text/html" });
    if (!up.error) await supabase.from("arsip_dokumen").insert({ pesanan_id: p.id, jenis, versi, path });
    setSibuk(""); muat();
  };

  const tersedia = (Object.keys(JENIS) as Jenis[]).filter((j) =>
    (j !== "kembali" || p.status === "selesai") && (j !== "kerusakan" || (p.item || []).some((i) => /kerusakan|kehilangan/i.test(i.nama))) &&
    (j !== "telat" || (p.item || []).some((i) => /keterlambatan/i.test(i.nama)) || (p.status === "berjalan" && waktuPesanan(p).sampai < new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16))));
  const bukti = pembayaran.filter((b) => b.pesanan_id === p.id && b.bukti);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center" onClick={onTutup}>
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white shadow-xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div><p className="font-semibold text-slate-900">Dokumen · {p.pelanggan?.nama}</p><p className="text-xs text-muted-foreground">{p.unit_id} · {tglIndo(p.mulai)} – {tglIndo(p.selesai)}</p></div>
          <button onClick={onTutup} aria-label="Tutup" className="text-slate-400">✕</button>
        </div>
        <div className="space-y-4 px-5 py-4">
          <div className="grid grid-cols-2 gap-2">
            {tersedia.map((j) => (
              <button key={j} onClick={() => buat(j)} disabled={!!sibuk} className="rounded-lg border border-border px-2.5 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                📄 {JENIS[j]}{sibuk === j ? " …" : ""}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground">Dokumen terbuka di tab baru (tekan Cetak / simpan PDF) dan otomatis tersimpan ke arsip dengan nomor versi.</p>

          <div>
            <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Arsip & riwayat versi</p>
            {arsip.length === 0 ? <p className="text-xs text-muted-foreground">Belum ada dokumen tersimpan.</p> : (
              <ul className="divide-y divide-border/60 rounded-lg border border-border">
                {arsip.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs">
                    <span className="truncate">{JENIS[a.jenis as Jenis] || a.jenis} · v{a.versi} · {new Date(a.dibuat_pada).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" })}{a.dibuat_oleh ? ` · ${a.dibuat_oleh}` : ""}</span>
                    <button onClick={() => buka(a.path)} className="shrink-0 font-semibold text-primary">Buka</button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Identitas pelanggan & bukti bayar</p>
            <div className="flex flex-wrap gap-1.5">
              {ktp.map((d, i) => <button key={i} onClick={() => buka(d.path)} className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold">🪪 {d.nama}</button>)}
              {bukti.map((b) => <button key={b.id} onClick={() => buka(b.bukti!)} className="rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">🧾 {rp(b.jumlah)} · {tglIndo(b.tanggal)}</button>)}
              {ktp.length === 0 && bukti.length === 0 && <p className="text-xs text-muted-foreground">Belum ada. Unggah KTP di menu Pelanggan, bukti bayar di tombol Pembayaran.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
