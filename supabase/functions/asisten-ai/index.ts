// Asisten AI Techpora: menjawab pertanyaan data bisnis / membuat draf balasan pelanggan.
// Hanya untuk admin aktif. API key dibaca dari tabel pengaturan (tidak pernah ke browser).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const balas = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: CORS });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const srv = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    const { data: u } = await srv.auth.getUser(jwt);
    if (!u?.user) return balas({ error: "Belum masuk" }, 401);
    const { data: me } = await srv.from("profil").select("is_admin, aktif, peran, lihat_keuangan").eq("id", u.user.id).maybeSingle();
    if (!me?.is_admin || me.aktif === false) return balas({ error: "Khusus admin" }, 403);
    const uang = me.lihat_keuangan ?? ["super", "keuangan"].includes(me.peran);

    const { mode, pertanyaan } = await req.json();
    if (!pertanyaan || String(pertanyaan).length > 2000) return balas({ error: "Pertanyaan kosong/terlalu panjang" }, 400);
    const { data: set } = await srv.from("pengaturan").select("ai_key, ai_model, nama_bisnis, ongkir_per_km, ongkir_minimum, denda_telat_persen, denda_telat_maks_jam, kebijakan_batal, deposit_default").maybeSingle();
    if (!set?.ai_key) return balas({ error: "API key AI belum diisi di Pengaturan" }, 400);

    const hari = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
    const dari = new Date(Date.now() - 180 * 864e5).toISOString().slice(0, 10);
    const [unit, pes, bay, biaya, mt] = await Promise.all([
      srv.from("unit").select("id, nama, spek, kategori, harian, mingguan, bulanan, kondisi, aktif, harga_beli").eq("aktif", true).order("urutan"),
      srv.from("pesanan").select("no_invoice, unit_id, mulai, jam, selesai, jam_selesai, total_hari, total, status, status_bayar, kembali_pada, pelanggan(nama)").gte("selesai", dari).order("mulai"),
      uang ? srv.from("pembayaran").select("tanggal, jumlah, jenis").gte("tanggal", dari) : Promise.resolve({ data: [] }),
      uang ? srv.from("pengeluaran").select("tanggal, kategori, jumlah, unit_id").gte("tanggal", dari) : Promise.resolve({ data: [] }),
      srv.from("maintenance").select("unit_id, mulai, selesai, status, jenis, biaya").in("status", ["terjadwal", "dikerjakan"]),
    ]);
    const bulan: Record<string, { masuk: number; keluar: number }> = {};
    (bay.data || []).forEach((b: any) => { const k = b.tanggal.slice(0, 7); (bulan[k] ||= { masuk: 0, keluar: 0 }).masuk += (b.jenis === "refund" ? -1 : 1) * b.jumlah; });
    (biaya.data || []).forEach((b: any) => { const k = b.tanggal.slice(0, 7); (bulan[k] ||= { masuk: 0, keluar: 0 }).keluar += b.jumlah; });
    const pesanan = (pes.data || []).map((p: any) => ({ inv: p.no_invoice, unit: p.unit_id, pelanggan: p.pelanggan?.nama?.split(" ")[0], mulai: `${p.mulai} ${(p.jam || "").slice(0, 5)}`, selesai: `${p.selesai} ${(p.jam_selesai || p.jam || "").slice(0, 5)}`, hari: p.total_hari, status: p.status, ...(uang ? { total: p.total, bayar: p.status_bayar } : {}) }));
    const konteks = {
      hari_ini: hari, bisnis: set.nama_bisnis,
      aturan: { ongkir_per_km: set.ongkir_per_km, ongkir_min: set.ongkir_minimum, deposit: set.deposit_default, denda_telat: `${set.denda_telat_persen}%/jam tarif harian, maks ${set.denda_telat_maks_jam} jam lalu dihitung 1 hari`, pembatalan: set.kebijakan_batal },
      unit: (unit.data || []).map((x: any) => ({ id: x.id, nama: x.nama, spek: x.spek, kategori: x.kategori, harian: x.harian, mingguan: x.mingguan, bulanan: x.bulanan, kondisi: x.kondisi, ...(uang ? { harga_beli: x.harga_beli } : {}) })),
      maintenance_aktif: mt.data, pesanan_180_hari: pesanan, ...(uang ? { kas_per_bulan: bulan } : {}),
    };
    const sistem = mode === "balas"
      ? `Kamu CS ${set.nama_bisnis} (rental laptop & sepatu, Jakarta). Buat SATU draf balasan WhatsApp untuk chat pelanggan: ramah, singkat, bahasa Indonesia santai-sopan (panggil "Kak"). Cek ketersediaan unit dari data pesanan (unit bentrok bila rentang tanggal beririsan dengan pesanan status dipesan/berjalan/menunggu, atau maintenance). Hitung harga dari tarif unit (harian; pakai tarif mingguan/bulanan bila durasinya pas). Jangan janji hal di luar data; bila info kurang (tanggal/durasi/alamat), tanyakan. Jangan sebut nama pelanggan lain. Keluarkan hanya teks balasan.`
      : `Kamu analis bisnis ${set.nama_bisnis}. Jawab pertanyaan pemilik berdasarkan DATA JSON di bawah saja, dalam bahasa Indonesia, ringkas (poin bila perlu), sertakan angka. Bila data tidak cukup, katakan terus terang. ${uang ? "" : "Pengguna ini tidak berizin melihat data keuangan; jangan bahas uang."}`;
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": set.ai_key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: set.ai_model || "claude-sonnet-5-5", max_tokens: 1200, system: sistem + "\n\nDATA:\n" + JSON.stringify(konteks), messages: [{ role: "user", content: String(pertanyaan) }] }),
    });
    const j = await r.json();
    if (!r.ok) return balas({ error: "AI: " + (j?.error?.message || r.status) }, 502);
    return balas({ jawaban: (j.content || []).map((c: any) => c.text || "").join("").trim() });
  } catch (e) {
    return balas({ error: (e as Error).message }, 500);
  }
});
