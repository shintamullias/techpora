import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const inp = "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";
const perangkat = () => {
  const ua = navigator.userAgent;
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac/.test(ua) ? "macOS" : /Windows/.test(ua) ? "Windows" : "Lainnya";
  const br = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : /Firefox\//.test(ua) ? "Firefox" : "Browser";
  return `${br} · ${os}`;
};

/** Catat masuk sekali per sesi browser. */
export async function catatMasuk(userId: string, email: string, aal: string) {
  try {
    const k = "tp_masuk_" + userId;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, "1");
    await supabase.from("riwayat_masuk").insert({ user_id: userId, email, perangkat: perangkat(), aal });
  } catch { /* abaikan */ }
}

/** Monitoring galat: kirim error JS ke tabel log_galat (maks 5 per halaman). */
export function pasangPencatatGalat() {
  let n = 0;
  const kirim = (pesan: string, detail?: string) => {
    if (n++ >= 5) return;
    supabase.from("log_galat").insert({ halaman: location.pathname, pesan: pesan.slice(0, 500), detail: (detail || "").slice(0, 1500) }).then(() => {});
  };
  const e1 = (e: ErrorEvent) => kirim(e.message, e.error?.stack);
  const e2 = (e: PromiseRejectionEvent) => kirim(String(e.reason?.message || e.reason), e.reason?.stack);
  window.addEventListener("error", e1);
  window.addEventListener("unhandledrejection", e2);
  return () => { window.removeEventListener("error", e1); window.removeEventListener("unhandledrejection", e2); };
}

/** Layar verifikasi kode 2FA (authenticator) sebelum dashboard dibuka. */
export function MfaTantangan({ selesai }: { selesai: () => void }) {
  const [kode, setKode] = useState("");
  const [galat, setGalat] = useState("");
  const verifikasi = async () => {
    setGalat("");
    const { data } = await supabase.auth.mfa.listFactors();
    const f = data?.totp.find((x) => x.status === "verified");
    if (!f) return selesai();
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: f.id, code: kode.trim() });
    if (error) return setGalat("Kode salah atau kedaluwarsa. Coba kode terbaru di aplikasi authenticator.");
    selesai();
  };
  return (
    <div className="w-full max-w-xs text-left">
      <p className="mb-1 font-serif text-xl">Verifikasi 2 langkah</p>
      <p className="mb-3 text-sm text-muted-foreground">Masukkan 6 digit kode dari aplikasi authenticator (Google Authenticator, Authy, dll).</p>
      <input className={inp + " text-center text-lg tracking-[0.4em]"} inputMode="numeric" maxLength={6} autoFocus value={kode}
        onChange={(e) => setKode(e.target.value.replace(/\D/g, ""))} onKeyDown={(e) => e.key === "Enter" && verifikasi()} />
      {galat && <p className="mt-2 text-xs text-rose-600">{galat}</p>}
      <button onClick={verifikasi} disabled={kode.length !== 6} className="mt-3 w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white disabled:opacity-50">Verifikasi</button>
      <button onClick={async () => { await supabase.auth.signOut(); location.href = "/masuk"; }} className="mt-2 w-full text-xs text-muted-foreground underline">Keluar</button>
    </div>
  );
}

type Masuk = { id: number; email: string; waktu: string; perangkat: string; aal: string };

/** Pengaturan → Keamanan: 2FA, ganti sandi, keluar dari perangkat lain, riwayat masuk. */
export function PanelKeamanan({ setGalat, superAdmin }: { setGalat: (s: string) => void; superAdmin: boolean }) {
  const [faktor, setFaktor] = useState<{ id: string; status: string }[]>([]);
  const [daftar, setDaftar] = useState<{ id: string; qr: string; secret: string } | null>(null);
  const [kode, setKode] = useState("");
  const [sandi, setSandi] = useState("");
  const [info, setInfo] = useState("");
  const [riwayat, setRiwayat] = useState<Masuk[]>([]);

  const muat = async () => {
    const { data } = await supabase.auth.mfa.listFactors();
    setFaktor((data?.totp || []).map((f) => ({ id: f.id, status: f.status })));
    const { data: r } = await supabase.from("riwayat_masuk").select("id, email, waktu, perangkat, aal").order("waktu", { ascending: false }).limit(30);
    setRiwayat((r as Masuk[]) || []);
  };
  useEffect(() => { muat(); }, []);

  const aktif = faktor.some((f) => f.status === "verified");
  const mulai2fa = async () => {
    setGalat("");
    for (const f of faktor.filter((x) => x.status !== "verified")) await supabase.auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "Techpora " + Date.now() });
    if (error) return setGalat(error.message);
    setDaftar({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  };
  const konfirmasi2fa = async () => {
    if (!daftar) return;
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: daftar.id, code: kode.trim() });
    if (error) return setGalat("Kode salah. Pastikan jam HP sesuai dan pakai kode terbaru.");
    setDaftar(null); setKode(""); setInfo("2FA aktif. Setiap masuk dashboard akan diminta kode authenticator."); muat();
  };
  const matikan2fa = async () => {
    if (!confirm("Matikan verifikasi 2 langkah?")) return;
    for (const f of faktor) { const { error } = await supabase.auth.mfa.unenroll({ factorId: f.id }); if (error) return setGalat(error.message); }
    setInfo("2FA dimatikan."); muat();
  };
  const gantiSandi = async () => {
    if (sandi.length < 8) return setGalat("Sandi minimal 8 karakter.");
    const { error } = await supabase.auth.updateUser({ password: sandi });
    if (error) return setGalat(error.message);
    setSandi(""); setInfo("Sandi berhasil diganti.");
  };
  const keluarLain = async () => {
    const { error } = await supabase.auth.signOut({ scope: "others" });
    if (error) return setGalat(error.message);
    setInfo("Semua sesi di perangkat lain sudah dikeluarkan.");
  };

  const Bag = ({ j, k, c }: { j: string; k?: string; c: React.ReactNode }) => (
    <section className="rounded-xl border border-border bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold">{j}</h3>{k && <p className="mb-3 mt-0.5 text-xs text-muted-foreground">{k}</p>}{c}</section>
  );

  return (
    <div className="space-y-3">
      {info && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{info}</p>}
      <Bag j="Verifikasi 2 langkah (2FA)" k={aktif ? "Aktif — dashboard meminta kode authenticator setiap masuk." : "Belum aktif. Disarankan untuk semua admin."} c={
        daftar ? (
          <div className="space-y-2">
            <p className="text-xs">1. Scan QR ini di Google Authenticator / Authy.</p>
            <img src={daftar.qr} alt="QR 2FA" className="h-44 w-44 rounded-lg border border-border bg-white p-1" />
            <p className="break-all text-[11px] text-muted-foreground">Atau masukkan kode manual: <b>{daftar.secret}</b></p>
            <p className="text-xs">2. Masukkan 6 digit kode yang muncul.</p>
            <div className="flex gap-2">
              <input className={inp + " tracking-[0.3em]"} inputMode="numeric" maxLength={6} value={kode} onChange={(e) => setKode(e.target.value.replace(/\D/g, ""))} />
              <button onClick={konfirmasi2fa} disabled={kode.length !== 6} className="shrink-0 rounded-lg bg-primary px-4 text-sm font-semibold text-white disabled:opacity-50">Aktifkan</button>
            </div>
          </div>
        ) : aktif ? <button onClick={matikan2fa} className="rounded-lg border border-rose-200 px-3 py-2 text-sm text-rose-600">Matikan 2FA</button>
          : <button onClick={mulai2fa} className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white">Aktifkan 2FA</button>
      } />
      <Bag j="Ganti sandi" c={
        <div className="flex gap-2">
          <input type="password" className={inp} placeholder="Sandi baru (min. 8 karakter)" value={sandi} onChange={(e) => setSandi(e.target.value)} autoComplete="new-password" />
          <button onClick={gantiSandi} className="shrink-0 rounded-lg bg-primary px-4 text-sm font-semibold text-white">Simpan</button>
        </div>
      } />
      <Bag j="Sesi aktif" k="Keluarkan akun ini dari semua perangkat lain (mis. HP hilang atau pernah login di komputer orang)." c={
        <button onClick={keluarLain} className="rounded-lg border border-border px-3 py-2 text-sm">Keluar dari perangkat lain</button>
      } />
      <Bag j={superAdmin ? "Riwayat masuk semua admin" : "Riwayat masuk saya"} c={
        <div className="max-h-72 overflow-y-auto text-xs">
          {riwayat.length === 0 && <p className="text-muted-foreground">Belum ada catatan.</p>}
          {riwayat.map((r) => (
            <div key={r.id} className="flex justify-between gap-2 border-b border-border py-1.5 last:border-0">
              <span className="truncate">{r.email}<span className="text-muted-foreground"> · {r.perangkat}{r.aal === "aal2" ? " · 2FA" : ""}</span></span>
              <span className="shrink-0 text-muted-foreground">{new Date(r.waktu).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" })}</span>
            </div>
          ))}
        </div>
      } />
    </div>
  );
}
