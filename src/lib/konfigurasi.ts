import { useEffect, useState } from "react";
import { supabase } from "./supabase";

/** Konfigurasi bisnis dari tabel pengaturan (satu baris). Di-cache sekali per sesi; panggil muatUlangKonfigurasi() setelah menyimpan. */
export type Konfigurasi = {
  nama_bisnis: string; alamat_bisnis: string | null; wa_bisnis: string | null; email_bisnis: string | null; mata_uang: string;
  ongkir_per_km: number; ongkir_minimum: number; biaya_jemput: number;
  durasi_min_hari: number; durasi_maks_hari: number; jam_ambil_default: string; deposit_default: number;
  denda_telat_persen: number; denda_telat_maks_jam: number;
  batal_gratis_jam: number; batal_potong_persen: number; kebijakan_batal: string;
  kategori_biaya: string[]; porsi_pemilik_default: number; format_invoice: string; catatan_invoice: string | null;
  notifikasi: Record<string, boolean>; ai_model: string | null; ai_aktif?: boolean;
};
export const KOLOM_KONFIG =
  "nama_bisnis, alamat_bisnis, wa_bisnis, email_bisnis, mata_uang, ongkir_per_km, ongkir_minimum, biaya_jemput, durasi_min_hari, durasi_maks_hari, jam_ambil_default, deposit_default, denda_telat_persen, denda_telat_maks_jam, batal_gratis_jam, batal_potong_persen, kebijakan_batal, kategori_biaya, porsi_pemilik_default, format_invoice, catatan_invoice, notifikasi, ai_model";

let cache: Konfigurasi | null = null;
let janji: Promise<Konfigurasi | null> | null = null;
const pendengar = new Set<(k: Konfigurasi | null) => void>();

export async function muatUlangKonfigurasi() {
  janji = (async () => {
    const { data } = await supabase.from("pengaturan").select(KOLOM_KONFIG).maybeSingle();
    const { data: ai } = await supabase.rpc("ai_aktif");
    cache = data ? ({ ...(data as unknown as Konfigurasi), ai_aktif: !!ai }) : null;
    pendengar.forEach((f) => f(cache));
    return cache;
  })();
  return janji;
}

export const konfigSekarang = () => cache;

export function useKonfigurasi() {
  const [k, setK] = useState<Konfigurasi | null>(cache);
  useEffect(() => {
    pendengar.add(setK);
    if (!cache && !janji) muatUlangKonfigurasi();
    return () => { pendengar.delete(setK); };
  }, []);
  return k;
}
