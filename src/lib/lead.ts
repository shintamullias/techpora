// Pencatat leads publik: atribusi kunjungan pertama (UTM/gclid/referrer),
// event GA4, dan baris di tabel `leads` setiap kali pengunjung membuka WhatsApp
// atau mengirim formulir. Tidak memakai supabase-js supaya bundle halaman publik tetap ringan.
const SB_URL = import.meta.env.VITE_SUPABASE_URL ?? "https://deegpogdpdhyzprjjksc.supabase.co";
const SB_KEY = import.meta.env.VITE_SUPABASE_KEY ?? "sb_publishable_EwP5fCkLuAouNBVUfbI2WQ_oly8JGFs";
const KUNCI = "tp_atribusi";

type Atribusi = { sumber?: string; medium?: string; kampanye?: string; gclid?: string; referrer?: string; landing?: string };

function baca(): Atribusi {
  try { return JSON.parse(localStorage.getItem(KUNCI) || "{}"); } catch { return {}; }
}

function tebakSumber(ref: string): { sumber?: string; medium?: string } {
  if (!ref) return {};
  try {
    const h = new URL(ref).hostname;
    if (h.endsWith("techpora.id")) return {};
    if (/google\./.test(h)) return { sumber: "google", medium: "organic" };
    if (/instagram\.com/.test(h)) return { sumber: "instagram", medium: "social" };
    if (/tiktok\.com/.test(h)) return { sumber: "tiktok", medium: "social" };
    if (/threads\.(net|com)/.test(h)) return { sumber: "threads", medium: "social" };
    if (/facebook\.com|fb\./.test(h)) return { sumber: "facebook", medium: "social" };
    if (/bing\.|duckduckgo|yahoo/.test(h)) return { sumber: h, medium: "organic" };
    return { sumber: h, medium: "referral" };
  } catch { return {}; }
}

/** Simpan sumber kunjungan pertama; UTM/gclid baru menimpa yang lama. */
export function simpanAtribusi() {
  if (typeof window === "undefined") return;
  const q = new URLSearchParams(location.search);
  const lama = baca();
  const gclid = q.get("gclid") || undefined;
  const utm = q.get("utm_source");
  let baru: Atribusi | null = null;
  if (gclid || utm) {
    baru = {
      sumber: utm || "google", medium: q.get("utm_medium") || (gclid ? "cpc" : undefined),
      kampanye: q.get("utm_campaign") || undefined, gclid,
      referrer: document.referrer.slice(0, 300) || undefined, landing: location.pathname,
    };
  } else if (!lama.landing) {
    const t = tebakSumber(document.referrer);
    baru = { ...t, sumber: t.sumber || "langsung", referrer: document.referrer.slice(0, 300) || undefined, landing: location.pathname };
  }
  if (baru) try { localStorage.setItem(KUNCI, JSON.stringify(baru)); } catch { /* storage diblokir */ }
}

function gtagEvent(nama: string, data: Record<string, unknown>) {
  const g = (window as any).gtag;
  if (typeof g === "function") g("event", nama, data);
}

export type DataLead = { kanal?: "whatsapp" | "form"; nama?: string; perusahaan?: string; kontak?: string; unit?: string; jumlah?: number; pesan?: string };

/** Catat satu lead (fire-and-forget, tidak pernah melempar error ke UI). */
export function catatLead(d: DataLead) {
  if (typeof window === "undefined") return;
  const a = baca();
  const kanal = d.kanal || "whatsapp";
  gtagEvent(kanal === "whatsapp" ? "klik_whatsapp" : "kirim_formulir", { event_category: "lead", page_path: location.pathname });
  gtagEvent("generate_lead", { currency: "IDR", value: 1, method: kanal });
  const baris = {
    kanal, halaman: location.pathname.slice(0, 200),
    sumber: a.sumber?.slice(0, 60), medium: a.medium?.slice(0, 60), kampanye: a.kampanye?.slice(0, 120),
    gclid: a.gclid?.slice(0, 200), referrer: a.referrer, landing: a.landing?.slice(0, 300),
    nama: d.nama?.slice(0, 120), perusahaan: d.perusahaan?.slice(0, 160), kontak: d.kontak?.slice(0, 60),
    unit: d.unit?.slice(0, 160), jumlah: d.jumlah, pesan: d.pesan?.slice(0, 1500),
  };
  try {
    fetch(`${SB_URL}/rest/v1/leads`, {
      method: "POST", keepalive: true,
      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(baris),
    }).catch(() => {});
  } catch { /* abaikan */ }
}

/** Tambah kode halaman ke teks WA supaya admin tahu asal chat. */
function beriKode(url: string): string {
  try {
    const u = new URL(url);
    const teks = u.searchParams.get("text") || "";
    if (teks.includes("(Ref:")) return url;
    const a = baca();
    const asal = a.medium === "cpc" ? "Google Ads" : a.sumber && a.sumber !== "langsung" ? a.sumber : "";
    u.searchParams.set("text", `${teks}${teks ? "\n" : ""}(Ref: ${location.pathname}${asal ? " · " + asal : ""})`);
    return u.toString();
  } catch { return url; }
}

const isWa = (url: string) => /wa\.me\/|api\.whatsapp\.com|whatsapp:\/\//.test(url);
function pesanDari(url: string) { try { return new URL(url).searchParams.get("text") || undefined; } catch { return undefined; } }

/** Pasang sekali di root: tangkap semua link WA dan window.open ke WA. */
export function pasangPelacakLead() {
  if (typeof window === "undefined" || (window as any).__tpLead) return;
  (window as any).__tpLead = true;
  if (location.pathname.startsWith("/admin") || location.pathname.startsWith("/ttd")) return;
  simpanAtribusi();
  document.addEventListener("click", (e) => {
    const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a || !isWa(a.href) || location.pathname.startsWith("/admin")) return;
    a.href = beriKode(a.href);
    catatLead({ kanal: "whatsapp", pesan: pesanDari(a.href) });
  }, true);
  const asli = window.open.bind(window);
  window.open = ((url?: string | URL, ...rest: any[]) => {
    const s = url ? String(url) : "";
    if (s && isWa(s) && !location.pathname.startsWith("/admin")) {
      const k = beriKode(s);
      if ((window as any).__tpSudahDicatat) (window as any).__tpSudahDicatat = false;
      else catatLead({ kanal: "whatsapp", pesan: pesanDari(k) });
      return asli(k, ...rest);
    }
    return asli(url as any, ...rest);
  }) as typeof window.open;
}
