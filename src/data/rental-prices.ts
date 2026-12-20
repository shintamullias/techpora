// Shared official rates used by the catalog and editorial generation; never import a route into scripts.
export const RENTAL_PRICES = {
  laptop: { daily: 79_000, weekly: 450_000, monthly: 1_400_000 },
  macbook: { daily: 250_000, weekly: 1_500_000, monthly: 4_500_000 },
  macbookProM1: { daily: 250_000, weekly: 1_500_000, monthly: 4_500_000 },
  macbookNeo: { daily: 250_000, weekly: 1_500_000, monthly: 4_500_000 },
} as const;

/** Harga promo "mulai" (Shinta, 20 Des 2026): setara paket bulanan HP 14s (Rp1,4 jt / 30 hari ≈ Rp47rb). Harga per unit tetap di atas. */
export const HARGA_MULAI = 49_000;
export const KETERANGAN_HARGA_MULAI = "setara paket bulanan";

export function formatRupiah(amount: number): string {
  return `Rp${amount.toLocaleString("id-ID")}`;
}