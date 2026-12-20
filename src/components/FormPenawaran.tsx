import { useState } from "react";
import { catatLead } from "@/lib/lead";
import { WA_NUMBER } from "@/lib/wa";

const inp = "mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary";

/** Formulir minta penawaran untuk kantor/event: tersimpan di tabel leads, lalu lanjut ke WhatsApp. */
export function FormPenawaran({ konteks }: { konteks: string }) {
  const [f, setF] = useState({ nama: "", perusahaan: "", kontak: "", jumlah: "10", tanggal: "", durasi: "", catatan: "" });
  const [terkirim, setTerkirim] = useState(false);
  const s = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const kirim = (e: React.FormEvent) => {
    e.preventDefault();
    const pesan = [
      `Halo Techpora, saya minta penawaran sewa laptop (${konteks}).`,
      `• Nama: ${f.nama}`, `• Perusahaan/instansi: ${f.perusahaan || "-"}`,
      `• Jumlah unit: ${f.jumlah}`, `• Tanggal mulai: ${f.tanggal || "-"}`, `• Durasi: ${f.durasi || "-"}`,
      f.catatan ? `• Kebutuhan: ${f.catatan}` : "",
    ].filter(Boolean).join("\n");
    catatLead({ kanal: "form", nama: f.nama, perusahaan: f.perusahaan, kontak: f.kontak, jumlah: Number(f.jumlah) || undefined, unit: konteks, pesan });
    setTerkirim(true);
    (window as any).__tpSudahDicatat = true;
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(pesan)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="penawaran" className="border-t border-border bg-secondary/40 py-14">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold sm:text-3xl">Minta penawaran harga</h2>
        <p className="mt-2 text-muted-foreground">Isi kebutuhanmu, admin kirim penawaran lengkap dengan invoice resmi. Biasanya dibalas dalam 15 menit di jam kerja.</p>
        {terkirim ? (
          <p className="mt-6 rounded-xl border border-border bg-background p-5 text-sm">Terima kasih, permintaanmu sudah kami terima. Kalau WhatsApp tidak terbuka, chat kami di 0821-7798-4041.</p>
        ) : (
          <form onSubmit={kirim} className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">Nama<input required value={f.nama} onChange={s("nama")} className={inp} /></label>
            <label className="text-sm font-medium">Perusahaan / instansi<input value={f.perusahaan} onChange={s("perusahaan")} className={inp} /></label>
            <label className="text-sm font-medium">Nomor WhatsApp<input required inputMode="tel" value={f.kontak} onChange={s("kontak")} placeholder="08…" className={inp} /></label>
            <label className="text-sm font-medium">Jumlah unit<input required type="number" min={1} max={1000} value={f.jumlah} onChange={s("jumlah")} className={inp} /></label>
            <label className="text-sm font-medium">Tanggal mulai<input type="date" value={f.tanggal} onChange={s("tanggal")} className={inp} /></label>
            <label className="text-sm font-medium">Durasi<input value={f.durasi} onChange={s("durasi")} placeholder="mis. 3 hari, 1 bulan" className={inp} /></label>
            <label className="text-sm font-medium sm:col-span-2">Kebutuhan lain<textarea rows={3} value={f.catatan} onChange={s("catatan")} placeholder="Spesifikasi, software, lokasi antar…" className={inp} /></label>
            <button type="submit" className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 sm:col-span-2 sm:justify-self-start">Kirim permintaan penawaran</button>
          </form>
        )}
      </div>
    </section>
  );
}
