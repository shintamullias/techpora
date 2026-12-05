import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

const inp = "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

/** Potong ruang kosong, latar putih jadi transparan, tinta jadi gelap rapi, skala maks 600px → PNG data URL. */
function rapikan(src: HTMLCanvasElement | HTMLImageElement, dariFoto: boolean): string | null {
  const w = "naturalWidth" in src ? src.naturalWidth : src.width, h = "naturalHeight" in src ? src.naturalHeight : src.height;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d")!; x.drawImage(src, 0, 0);
  const d = x.getImageData(0, 0, w, h), a = d.data;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let i = 0; i < a.length; i += 4) {
    const terang = (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11);
    const tinta = dariFoto ? terang < 150 : a[i + 3] > 20;
    if (!tinta) { a[i + 3] = 0; continue; }
    if (dariFoto) { const k = Math.min(255, Math.max(0, (150 - terang) * 2.2)); a[i] = 20; a[i + 1] = 28; a[i + 2] = 60; a[i + 3] = k; }
    const p = i / 4, px = p % w, py = (p - px) / w;
    if (px < minX) minX = px; if (px > maxX) maxX = px; if (py < minY) minY = py; if (py > maxY) maxY = py;
  }
  if (maxX < 0) return null;
  x.putImageData(d, 0, 0);
  const pad = 8, bw = maxX - minX + 1 + pad * 2, bh = maxY - minY + 1 + pad * 2;
  const s = Math.min(1, 600 / bw, 220 / bh);
  const o = document.createElement("canvas"); o.width = Math.round(bw * s); o.height = Math.round(bh * s);
  o.getContext("2d")!.drawImage(c, minX - pad, minY - pad, bw, bh, 0, 0, o.width, o.height);
  return o.toDataURL("image/png");
}

/** Pengaturan → Tanda tangan: tanda tangan pemilik yang otomatis menempel di semua dokumen. */
export default function TtdPemilik({ setGalat, superAdmin }: { setGalat: (s: string) => void; superAdmin: boolean }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const [data, setData] = useState({ nama: "", jabatan: "", gambar: null as string | null });
  const [baru, setBaru] = useState<string | null>(null);
  const [mode, setMode] = useState<"gambar" | "foto">("gambar");
  const [ok, setOk] = useState("");
  const gores = useRef(false);

  useEffect(() => { supabase.rpc("ttd_pemilik").then(({ data: d }) => d && setData({ nama: d.nama || "", jabatan: d.jabatan || "", gambar: d.gambar || null })); }, []);
  useEffect(() => {
    const c = kanvas.current; if (!c || mode !== "gambar") return;
    const r = c.getBoundingClientRect(); c.width = r.width * 2; c.height = r.height * 2;
    const x = c.getContext("2d")!; x.lineWidth = 5; x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = "#141c3c";
  }, [mode]);

  const titik = (e: React.PointerEvent) => { const r = kanvas.current!.getBoundingClientRect(); return [(e.clientX - r.left) * 2, (e.clientY - r.top) * 2]; };
  const mulai = (e: React.PointerEvent) => { gores.current = true; const [x, y] = titik(e); const g = kanvas.current!.getContext("2d")!; g.beginPath(); g.moveTo(x, y); (e.target as Element).setPointerCapture(e.pointerId); };
  const gerak = (e: React.PointerEvent) => { if (!gores.current) return; const [x, y] = titik(e); const g = kanvas.current!.getContext("2d")!; g.lineTo(x, y); g.stroke(); };
  const henti = () => { if (!gores.current) return; gores.current = false; setBaru(rapikan(kanvas.current!, false)); };
  const bersih = () => { const c = kanvas.current; c?.getContext("2d")!.clearRect(0, 0, c.width, c.height); setBaru(null); };
  const dariFoto = (f?: File) => {
    if (!f) return;
    const img = new Image();
    img.onload = () => { const hasil = rapikan(img, true); if (!hasil) setGalat("Tanda tangan tidak terbaca. Foto di kertas putih dengan tinta gelap & cahaya terang."); setBaru(hasil); URL.revokeObjectURL(img.src); };
    img.src = URL.createObjectURL(f);
  };
  const simpan = async () => {
    setGalat(""); setOk("");
    const { error } = await supabase.rpc("simpan_ttd_pemilik", { p_gambar: baru, p_nama: data.nama, p_jabatan: data.jabatan });
    if (error) return setGalat(error.message);
    if (baru) setData((d) => ({ ...d, gambar: baru }));
    setBaru(null); bersih(); setOk("Tersimpan. Semua dokumen baru otomatis memakai tanda tangan ini.");
  };

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
      <div className="border-b border-border px-5 py-4">
        <h3 className="text-sm font-semibold text-slate-900">Tanda tangan pemilik</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">Otomatis menempel di invoice, kwitansi, konfirmasi, berita acara, laporan, dan perjanjian sewa.</p>
      </div>
      <div className="space-y-4 p-5">
        {ok && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{ok}</p>}
        <div className="flex items-end gap-4">
          <div className="text-center">
            <div className="flex h-24 w-56 items-center justify-center rounded-lg border border-dashed border-border bg-slate-50">
              {(baru || data.gambar) ? <img src={baru || data.gambar!} alt="Tanda tangan" className="max-h-20 max-w-[13rem]" /> : <span className="text-xs text-muted-foreground">Belum ada tanda tangan</span>}
            </div>
            <p className="mt-1 border-t border-slate-800 pt-0.5 text-xs font-semibold">{data.nama || "Nama"}</p>
            <p className="text-[11px] text-muted-foreground">{data.jabatan || "Jabatan"}</p>
          </div>
          {baru && <span className="mb-8 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">Pratinjau — belum disimpan</span>}
        </div>
        {superAdmin ? (<>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs text-muted-foreground">Nama di bawah tanda tangan<input className={inp} value={data.nama} onChange={(e) => setData({ ...data, nama: e.target.value })} /></label>
            <label className="block text-xs text-muted-foreground">Jabatan<input className={inp} value={data.jabatan} onChange={(e) => setData({ ...data, jabatan: e.target.value })} placeholder="Pemilik / Direktur" /></label>
          </div>
          <div className="flex gap-1.5">
            {([["gambar", "Tanda tangan di layar"], ["foto", "Unggah foto tanda tangan"]] as const).map(([k, l]) =>
              <button key={k} onClick={() => { setMode(k); setBaru(null); }} className={"rounded-lg px-3 py-1.5 text-xs font-semibold " + (mode === k ? "bg-slate-900 text-white" : "border border-border")}>{l}</button>)}
          </div>
          {mode === "gambar" ? (
            <div>
              <canvas ref={kanvas} className="h-44 w-full touch-none rounded-xl border-2 border-dashed border-border bg-white"
                onPointerDown={mulai} onPointerMove={gerak} onPointerUp={henti} onPointerLeave={henti} />
              <button onClick={bersih} className="mt-1 text-xs text-muted-foreground underline">Ulangi</button>
            </div>
          ) : (
            <div>
              <input type="file" accept="image/*" onChange={(e) => dariFoto(e.target.files?.[0])} className="text-sm" />
              <p className="mt-1 text-[11px] text-muted-foreground">Tanda tangan di kertas putih pakai pulpen hitam/biru, foto dari atas dengan cahaya terang. Latar putih otomatis dihapus.</p>
            </div>
          )}
          <button onClick={simpan} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">Simpan tanda tangan</button>
        </>) : <p className="text-xs text-muted-foreground">Hanya Super Admin yang bisa mengubah tanda tangan.</p>}
      </div>
    </section>
  );
}
