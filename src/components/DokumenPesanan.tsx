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

type Pemilik = { nama: string; jabatan: string; gambar: string | null };

/** Terbilang rupiah (bahasa Indonesia) untuk kwitansi. */
function terbilang(n: number): string {
  const s = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  const f = (x: number): string =>
    x < 12 ? s[x] : x < 20 ? f(x - 10) + " belas" : x < 100 ? f(Math.floor(x / 10)) + " puluh " + f(x % 10)
    : x < 200 ? "seratus " + f(x - 100) : x < 1000 ? f(Math.floor(x / 100)) + " ratus " + f(x % 100)
    : x < 2000 ? "seribu " + f(x - 1000) : x < 1e6 ? f(Math.floor(x / 1000)) + " ribu " + f(x % 1000)
    : x < 1e9 ? f(Math.floor(x / 1e6)) + " juta " + f(x % 1e6) : f(Math.floor(x / 1e9)) + " miliar " + f(x % 1e9);
  const h = f(Math.abs(Math.round(n))).replace(/\s+/g, " ").trim();
  return (h ? h.charAt(0).toUpperCase() + h.slice(1) : "Nol") + " rupiah";
}
const tglJam = (d: Date) => d.toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });

export async function susun(jenis: Jenis, p: Pesanan, u: Unit | undefined, bayar: Pembayaran[], versi: number, pemilik: Pemilik) {
  const k = konfigSekarang();
  const bisnis = k?.nama_bisnis || "Techpora.id";
  const w = waktuPesanan(p);
  const milik = bayar.filter((b) => b.pesanan_id === p.id).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  const diterima = milik.reduce((s, b) => s + (b.jenis === "refund" ? -1 : 1) * b.jumlah, 0);
  const sisa = Math.max(0, p.total - diterima);
  const lunas = p.status !== "batal" && sisa === 0 && p.total > 0;
  const kode = { konfirmasi: "BK", invoice: "INV", kwitansi: "KW", perjanjian: "PJ", serah: "BAST", kembali: "BAP", kerusakan: "LK", telat: "LT" }[jenis];
  const no = p.no_invoice ? (jenis === "invoice" ? p.no_invoice : p.no_invoice.replace(/^INV/, kode)) : `${kode}-${p.mulai.replaceAll("-", "").slice(2)}-${p.id.slice(0, 4).toUpperCase()}`;
  const judul = ({ konfirmasi: "Konfirmasi Pemesanan", invoice: "Invoice", kwitansi: "Kwitansi", perjanjian: "Perjanjian Sewa", serah: "Berita Acara Serah Terima", kembali: "Berita Acara Pengembalian", kerusakan: "Laporan Kerusakan", telat: "Laporan Keterlambatan" } as const)[jenis];
  const sekarang = new Date();
  const waAngka = (k?.wa_bisnis || "6282177984041").replace(/\D/g, "");
  const waTampil = waAngka.replace(/^62/, "0").replace(/(\d{4})(\d{4})(\d+)/, "$1-$2-$3");
  const satuan = { harian: "hari", mingguan: "minggu", bulanan: "bulan" }[p.durasi_tipe as string] || p.durasi_tipe;

  // ---------- potongan tampilan ----------
  const itemRows: { d: string; sub?: string; q: string; h?: number; j: number }[] = [
    { d: `Sewa ${u?.nama || p.unit_id}`, sub: `${p.unit_id}${u?.spek ? " · " + u.spek : ""}`, q: `${p.durasi_jumlah} ${satuan}`, h: p.durasi_jumlah ? Math.round(p.harga_sewa / p.durasi_jumlah) : p.harga_sewa, j: p.harga_sewa },
    ...(p.harga_antar ? [{ d: "Antar / jemput unit", sub: p.jarak_km ? `${p.jarak_km} km` : undefined, q: "1", h: p.harga_antar, j: p.harga_antar }] : []),
    ...(p.item || []).map((i) => ({ d: i.nama, q: "1", h: i.jumlah, j: i.jumlah })),
  ];
  const tabelItem = (rows = itemRows) => `<table class="items"><thead><tr><th class="n">No</th><th>Deskripsi</th><th class="c">Durasi/Qty</th><th class="r">Harga</th><th class="r">Jumlah</th></tr></thead><tbody>${rows.map((r, i) =>
    `<tr><td class="n">${i + 1}</td><td><b>${esc(r.d)}</b>${r.sub ? `<div class="sub">${esc(r.sub)}</div>` : ""}</td><td class="c">${esc(r.q)}</td><td class="r">${r.h !== undefined ? rp(r.h) : ""}</td><td class="r">${rp(r.j)}</td></tr>`).join("")}</tbody></table>`;
  const ringkas = (baris: [string, number, string?][]) => `<table class="sum">${baris.map(([l, v, c]) => `<tr class="${c || ""}"><td>${l}</td><td class="r">${v < 0 ? "− " + rp(-v) : rp(v)}</td></tr>`).join("")}</table>`;
  const subtotal = itemRows.reduce((s, r) => s + r.j, 0);
  const ringkasTagihan = ringkas([
    ["Subtotal", subtotal],
    ...(p.diskon ? [[`Diskon${p.voucher_kode ? " (" + esc(p.voucher_kode) + ")" : ""}`, -p.diskon] as [string, number]] : []),
    ["Total", p.total, "tot"],
    ...(jenis !== "konfirmasi" || diterima ? [["Sudah dibayar", -diterima] as [string, number], ["Sisa tagihan", sisa, "due"] as [string, number, string]] : []),
  ]);
  const ttdPemilik = (label = "Hormat kami,") => `<div class="sig"><div class="sl">${label}<br><b>${esc(bisnis)}</b></div>
    <div class="si">${pemilik.gambar ? `<img src="${pemilik.gambar}" alt="Tanda tangan">` : ""}</div>
    <div class="sn">${esc(pemilik.nama)}</div><div class="sj">${esc(pemilik.jabatan)}</div></div>`;
  const ttdPenyewa = (label = "Penyewa,") => `<div class="sig"><div class="sl">${label}<br>&nbsp;</div><div class="si"></div><div class="sn">${esc(p.pelanggan?.nama || "")}</div><div class="sj">Penyewa</div></div>`;
  const blokTtd = (kiriPenyewa: boolean, labelKami?: string) => `<div class="sigs">${kiriPenyewa ? ttdPenyewa() : "<div></div>"}${ttdPemilik(labelKami)}</div>`;
  const foto = (urls: string[]) => urls.length ? `<div class="foto">${urls.map((x) => `<img src="${x}">`).join("")}</div>` : `<p class="muted">Belum ada foto kondisi terlampir.</p>`;
  const CEK = u?.kategori === "sepatu" ? ["Sol & jahitan", "Upper / bahan", "Tali & insole", "Kebersihan", "Dus / tas"] : ["Layar", "Keyboard & touchpad", "Baterai & charger", "Port & engsel", "Body / goresan", "Tas & aksesoris"];
  const cek = (items: string[]) => `<table class="items"><thead><tr><th>Pemeriksaan</th><th class="c">Baik</th><th class="c">Ada catatan</th><th>Keterangan</th></tr></thead><tbody>${items.map((i) => `<tr><td>${i}</td><td class="c">☐</td><td class="c">☐</td><td></td></tr>`).join("")}</tbody></table>`;
  const catatanBayar = k?.catatan_invoice ? `<div class="note"><div class="nt">Informasi pembayaran</div>${esc(k.catatan_invoice).replace(/\n/g, "<br>")}</div>` : "";

  // ---------- isi per jenis ----------
  let isi = "";
  if (jenis === "invoice" || jenis === "konfirmasi") {
    isi = tabelItem() + `<div class="split"><div>${catatanBayar}
      ${jenis === "konfirmasi" ? `<div class="note"><div class="nt">Yang perlu disiapkan</div>• KTP asli saat pengambilan unit<br>• Tanda tangan perjanjian sewa: <b>techpora.id/ttd/${esc(p.token)}</b>${p.deposit ? `<br>• Deposit ${rp(p.deposit)} (dikembalikan setelah unit kembali dalam kondisi baik)` : ""}</div>` : ""}
      ${jenis === "invoice" ? `<div class="note"><div class="nt">Syarat</div>Pembayaran paling lambat <b>${tglIndo(p.jatuh_tempo_bayar || p.mulai)}</b>. Denda keterlambatan pengembalian unit ${k?.denda_telat_persen ?? 15}% dari tarif harian per jam (maks. ${k?.denda_telat_maks_jam ?? 3} jam), selebihnya dihitung 1 hari sewa.</div>` : ""}
      </div><div>${ringkasTagihan}</div></div>` + blokTtd(false);
  }
  if (jenis === "kwitansi") {
    isi = `<div class="kw">
      <div class="kr"><span>Telah terima dari</span><b>${esc(p.pelanggan?.nama)}</b></div>
      <div class="kr"><span>Uang sejumlah</span><i>${terbilang(diterima)}</i></div>
      <div class="kr"><span>Untuk pembayaran</span><b>Sewa ${esc(u?.nama || p.unit_id)} (${esc(p.unit_id)}), periode ${tglIndo(p.mulai)} – ${tglIndo(p.selesai)}${p.no_invoice ? `, invoice ${esc(p.no_invoice)}` : ""}</b></div>
      </div>
      <table class="items"><thead><tr><th class="n">No</th><th>Tanggal</th><th>Metode</th><th class="r">Jumlah</th></tr></thead><tbody>${milik.map((b, i) => `<tr><td class="n">${i + 1}</td><td>${tglIndo(b.tanggal)}</td><td>${esc(b.jenis === "refund" ? "Refund" : b.metode || "-")}</td><td class="r">${b.jenis === "refund" ? "− " : ""}${rp(b.jumlah)}</td></tr>`).join("")}</tbody></table>
      <div class="split"><div><div class="amount">${rp(diterima)}</div><p class="muted">Total tagihan ${rp(p.total)} · ${lunas ? "LUNAS" : `sisa ${rp(sisa)}`}</p></div><div>${ttdPemilik(`Jakarta, ${tglIndo(milik[milik.length - 1]?.tanggal || sekarang.toISOString().slice(0, 10))}<br>Penerima,`)}</div></div>`;
  }
  if (jenis === "serah") isi = `<p>Pada hari ini, <b>${tglIndo(p.mulai)}</b> pukul <b>${w.dari.slice(11)} WIB</b>, ${esc(bisnis)} telah menyerahkan unit di atas kepada penyewa dalam keadaan baik, bersih, dan berfungsi normal, dengan hasil pemeriksaan sebagai berikut:</p>${cek(CEK)}${p.deposit ? `<p>Deposit yang diterima: <b>${rp(p.deposit)}</b>.</p>` : ""}<h3>Foto kondisi saat diserahkan</h3>${foto(await fotoKondisi(p.id, "serah"))}<p class="muted">Dengan ditandatanganinya berita acara ini, penyewa menyatakan telah menerima unit dan tunduk pada perjanjian sewa.</p>` + blokTtd(true, "Yang menyerahkan,");
  if (jenis === "kembali") isi = `<p>Unit telah dikembalikan pada <b>${p.kembali_pada ? tglJam(new Date(p.kembali_pada)) : "-"}</b> (jadwal ${tglIndo(p.selesai)} ${w.sampai.slice(11)} WIB) dengan hasil pemeriksaan sebagai berikut:</p>${cek(CEK)}<div class="note"><div class="nt">Catatan kondisi</div>${esc(p.kembali_catatan || "Tidak ada catatan.")}</div>${p.deposit ? `<p>Deposit ${rp(p.deposit)}: <b>${p.deposit_status === "dipotong" ? `dipotong ${rp(p.deposit_potong || 0)}` : p.deposit_status === "dikembalikan" ? "dikembalikan penuh" : esc(p.deposit_status)}</b></p>` : ""}<h3>Foto kondisi saat dikembalikan</h3>${foto(await fotoKondisi(p.id, "kembali"))}` + blokTtd(true, "Yang menerima,");
  if (jenis === "kerusakan") {
    const rusak = (p.item || []).filter((i) => /kerusakan|kehilangan/i.test(i.nama));
    isi = `<p>Berdasarkan pemeriksaan saat pengembalian, ditemukan kerusakan/kehilangan pada unit dengan uraian berikut:</p><div class="note">${esc(p.kembali_catatan || "-")}</div>${tabelItem(rusak.map((i) => ({ d: i.nama, q: "1", h: i.jumlah, j: i.jumlah })))}<div class="split"><div></div><div>${ringkas([["Total biaya kerusakan", rusak.reduce((a, i) => a + i.jumlah, 0), "tot"]])}</div></div><h3>Foto sebelum disewa</h3>${foto(await fotoKondisi(p.id, "serah"))}<h3>Foto setelah dikembalikan</h3>${foto(await fotoKondisi(p.id, "kembali"))}` + blokTtd(true);
  }
  if (jenis === "telat") {
    const tl = (p.item || []).filter((i) => /terlambat|keterlambatan/i.test(i.nama));
    const akt = p.kembali_pada ? new Date(p.kembali_pada) : new Date();
    const mnt = Math.max(0, Math.round((akt.getTime() - Date.parse(w.sampai + ":00+07:00")) / 6e4));
    isi = `<table class="kv"><tr><td>Jadwal pengembalian</td><td><b>${tglIndo(p.selesai)} ${w.sampai.slice(11)} WIB</b></td></tr><tr><td>Pengembalian aktual</td><td><b>${p.kembali_pada ? tglJam(akt) : "Belum dikembalikan"}</b></td></tr><tr><td>Lama keterlambatan</td><td><b>${Math.floor(mnt / 60)} jam ${mnt % 60} menit</b></td></tr></table>
      <div class="note"><div class="nt">Ketentuan</div>Denda ${k?.denda_telat_persen ?? 15}% dari tarif harian (${rp(u?.harian || 0)}) per jam yang dimulai, maksimal ${k?.denda_telat_maks_jam ?? 3} jam; keterlambatan lebih dari ${k?.denda_telat_maks_jam ?? 3} jam dihitung 1 hari sewa penuh dan berlaku kelipatan.</div>
      ${tabelItem(tl.map((i) => ({ d: i.nama, q: "1", h: i.jumlah, j: i.jumlah })))}<div class="split"><div></div><div>${ringkas([["Total denda", tl.reduce((a, i) => a + i.jumlah, 0), "tot"]])}</div></div>` + blokTtd(true);
  }

  const status = p.status === "batal" ? ["DIBATALKAN", "#b91c1c"] : lunas ? ["LUNAS", "#047857"] : diterima > 0 ? ["DIBAYAR SEBAGIAN", "#b45309"] : ["BELUM DIBAYAR", "#b91c1c"];
  const tampilStatus = jenis === "invoice" || jenis === "konfirmasi";
  const meta: [string, string][] = [
    ["Nomor", no], ["Tanggal", tglIndo(sekarang.toISOString().slice(0, 10))],
    ...(jenis === "invoice" ? [["Jatuh tempo", tglIndo(p.jatuh_tempo_bayar || p.mulai)] as [string, string]] : []),
    ...(p.no_invoice && jenis !== "invoice" ? [["Ref. invoice", p.no_invoice] as [string, string]] : []),
  ];

  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(judul)} ${esc(no)} · ${esc(bisnis)}</title>
<style>
@page{size:A4;margin:14mm 14mm 16mm}
*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:"Helvetica Neue",Arial,sans-serif;color:#1e2330;font-size:12.5px;line-height:1.5;margin:0;background:#eef1f5}
.page{max-width:800px;margin:20px auto;background:#fff;padding:36px 40px 28px;box-shadow:0 2px 14px rgba(15,23,42,.08);position:relative;overflow:hidden}
.hd{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;padding-bottom:14px;border-bottom:3px solid #1d8cf8}
.hd img{height:30px}.co{text-align:right;font-size:11px;color:#556070;line-height:1.55}.co b{color:#1e2330;font-size:12.5px}
.tt{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin:22px 0 18px}
.tt h1{font-size:24px;letter-spacing:.06em;text-transform:uppercase;margin:0;color:#11151c;font-weight:800}
.badge{display:inline-block;margin-top:6px;padding:3px 10px;border-radius:999px;font-size:10.5px;font-weight:700;letter-spacing:.05em;border:1.5px solid}
.meta{border-collapse:collapse;font-size:11.5px}.meta td{padding:2px 0 2px 14px}.meta td:first-child{color:#6b7584;padding-left:0}.meta td:last-child{text-align:right;font-weight:600}
.parties{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:18px}
.pt{background:#f6f8fb;border-radius:8px;padding:11px 13px}.pt .lb{font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#1d8cf8;font-weight:700;margin-bottom:3px}
.pt b{font-size:13px}.pt div{color:#475262}
table.items{width:100%;border-collapse:collapse;margin:10px 0 6px}
.items th{background:#11151c;color:#fff;font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;padding:8px 9px;text-align:left;font-weight:600}
.items td{padding:9px;border-bottom:1px solid #e6eaf0;vertical-align:top}.items .sub{font-size:11px;color:#6b7584}
.n{width:34px;text-align:center!important}.c{text-align:center!important}.r{text-align:right!important;white-space:nowrap}
.split{display:grid;grid-template-columns:1.15fr 1fr;gap:22px;margin-top:10px;align-items:start}
table.sum{width:100%;border-collapse:collapse}.sum td{padding:6px 0;border-bottom:1px solid #eef1f5}
.sum .tot td{font-weight:800;font-size:14.5px;border-top:2px solid #11151c;border-bottom:0;padding-top:9px}
.sum .due td{font-weight:700;color:${sisa > 0 ? "#b91c1c" : "#047857"}}
.note{background:#f6f8fb;border-left:3px solid #1d8cf8;border-radius:4px;padding:9px 12px;margin:10px 0;font-size:11.5px;color:#3b4554}
.nt{font-weight:700;color:#11151c;margin-bottom:2px;font-size:11px;text-transform:uppercase;letter-spacing:.05em}
.kv{border-collapse:collapse;width:100%;margin:6px 0}.kv td{padding:6px 0;border-bottom:1px solid #eef1f5}.kv td:first-child{color:#6b7584;width:42%}
.kw{border:1px solid #dfe4eb;border-radius:8px;padding:6px 16px;margin-bottom:12px}.kr{display:grid;grid-template-columns:150px 1fr;gap:10px;padding:9px 0;border-bottom:1px dashed #dfe4eb}.kr:last-child{border:0}.kr span{color:#6b7584}
.amount{display:inline-block;font-size:22px;font-weight:800;padding:8px 18px;border:2px solid #11151c;border-radius:6px;margin-top:8px;background:#f6f8fb}
.sigs{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:30px;page-break-inside:avoid}
.sig{text-align:center;font-size:11.5px}.sl{color:#475262;min-height:34px}.si{height:78px;display:flex;align-items:center;justify-content:center}.si img{max-height:78px;max-width:190px}
.sn{font-weight:700;border-top:1px solid #1e2330;display:inline-block;min-width:180px;padding-top:4px;margin-top:2px}.sj{color:#6b7584;font-size:11px}
h3{font-size:12px;text-transform:uppercase;letter-spacing:.06em;margin:18px 0 6px;color:#11151c}p{margin:8px 0}.muted{color:#6b7584;font-size:11.5px}
.foto{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.foto img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px;border:1px solid #e6eaf0}
.stamp{position:absolute;top:150px;right:40px;transform:rotate(-14deg);border:3px solid ${status[1]};color:${status[1]};font-weight:800;font-size:22px;letter-spacing:.12em;padding:4px 14px;border-radius:8px;opacity:.22}
.ft{margin-top:26px;padding-top:10px;border-top:1px solid #e6eaf0;display:flex;justify-content:space-between;gap:12px;font-size:10px;color:#8a93a1}
.bar{max-width:800px;margin:0 auto 20px;text-align:right}.bar button{padding:10px 18px;border-radius:8px;border:0;background:#1d8cf8;color:#fff;font-weight:700;cursor:pointer}
@media(max-width:640px){.page{padding:22px 18px;margin:0}.parties,.split,.sigs{grid-template-columns:1fr}.tt{flex-direction:column;align-items:flex-start}.meta td:last-child{text-align:left}.foto{grid-template-columns:repeat(3,1fr)}}
@media print{body{background:#fff}.page{box-shadow:none;margin:0;max-width:none;padding:0}.bar{display:none}}
</style></head><body>
<div class="page">
${tampilStatus && (lunas || p.status === "batal") ? `<div class="stamp">${status[0]}</div>` : ""}
<div class="hd"><img src="https://techpora.id/techpora-logo.png" alt="${esc(bisnis)}">
<div class="co"><b>${esc(bisnis)}</b><br>${esc(k?.alamat_bisnis || "Jl. R. Mangun Muka Raya, Rawamangun, Jakarta Timur")}<br>WhatsApp ${waTampil}${k?.email_bisnis ? " · " + esc(k.email_bisnis) : ""} · techpora.id</div></div>
<div class="tt"><div><h1>${esc(judul)}</h1>${tampilStatus ? `<span class="badge" style="color:${status[1]};border-color:${status[1]}">${status[0]}</span>` : ""}</div>
<table class="meta">${meta.map(([a, b]) => `<tr><td>${a}</td><td>${esc(b)}</td></tr>`).join("")}</table></div>
<div class="parties">
<div class="pt"><div class="lb">${jenis === "invoice" ? "Ditagihkan kepada" : "Penyewa"}</div><b>${esc(p.pelanggan?.nama)}</b><div>${esc(p.pelanggan?.wa || "")}</div>${p.antar && p.alamat ? `<div>${esc(p.alamat)}</div>` : ""}</div>
<div class="pt"><div class="lb">Detail sewa</div><b>${esc(u?.nama || p.unit_id)}</b> <span style="color:#6b7584">(${esc(p.unit_id)}${u?.serial_number ? " · SN " + esc(u.serial_number) : ""})</span>
<div>Ambil: ${tglIndo(p.mulai)}, ${w.dari.slice(11)} WIB</div><div>Kembali: ${tglIndo(p.selesai)}, ${w.sampai.slice(11)} WIB</div></div>
</div>
${isi}
<div class="ft"><span>Dokumen ini diterbitkan secara elektronik oleh sistem ${esc(bisnis)} dan sah tanpa tanda tangan basah.</span><span style="white-space:nowrap">${esc(no)} · v${versi} · ${sekarang.toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jakarta" })}</span></div>
</div>
<div class="bar"><button onclick="print()">Cetak / Simpan PDF</button></div>
</body></html>`;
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
    if (!konfigSekarang()) await muatUlangKonfigurasi();
    const { data: pm } = await supabase.rpc("ttd_pemilik");
    const pemilik: Pemilik = { nama: pm?.nama || "Shinta Mulia Seftiani", jabatan: pm?.jabatan || "Pemilik", gambar: pm?.gambar || null };
    const html = await susun(jenis, p, u, pembayaran, versi, pemilik);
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
