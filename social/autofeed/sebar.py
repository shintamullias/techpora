#!/usr/bin/env python3
"""SATU NASKAH, BANYAK AKUN: render 1 spec video ke beberapa akun (tema, logo, kota masing-masing) lalu jadwalkan
sebagai Reels IG / video TikTok. Hemat kredit: teks "vo" identik -> suara diambil dari cache vo_cache/ (0 kredit).

Di spec & caption boleh pakai {kota}, {brand}, {hashtag}; JANGAN taruh {kota} di "vo"/"vo_teks" (beda teks = kredit baru).

  python3 sebar.py --spec out/x.json --caption out/x.txt --tanggal 2027-01-05 --tag seo:i3-vs-ryzen3:a-vs-b --grup rentop      # simulasi
  python3 sebar.py ... --akun sewalaptopbogor sewalaptopbekasii --go
Grup: rentop / laptora / techpora = semua akun di brands.json > reels dengan brand itu; semua = semua reels kecuali techpora.macbook.
"""
import argparse, json, re, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent
conf = json.loads((ROOT / "brands.json").read_text())
ap = argparse.ArgumentParser()
ap.add_argument("--spec", required=True); ap.add_argument("--caption", required=True)
ap.add_argument("--tanggal", required=True); ap.add_argument("--tag", required=True)
ap.add_argument("--akun", nargs="*"); ap.add_argument("--grup"); ap.add_argument("--go", action="store_true")
ar = ap.parse_args()
reels = [r for r in conf["reels"] if r["username"] != "techpora.macbook"]
if ar.akun: target = [r for r in conf["reels"] + conf["tiktok"] if r["username"] in ar.akun]
elif ar.grup: target = [r for r in reels if ar.grup == "semua" or r["brand"] == ar.grup]
else: sys.exit("isi --akun atau --grup")
spec0 = json.loads(Path(ar.spec).read_text()); cap0 = Path(ar.caption).read_text()
if any("{kota}" in (s.get("vo", "") + s.get("vo_teks", "")) for s in spec0["scenes"]):
    print("⚠️  {kota} di vo -> tiap akun memakai kredit ElevenLabs baru. Sebaiknya hapus dari vo.")
out = ROOT / "out" / "sebar"; out.mkdir(parents=True, exist_ok=True)
def isi(x, r):
    ig = next((a for a in conf["akun"] if a["username"] == r.get("sumberIG")), {})
    m = {"kota": r["kota"], "brand": r.get("brandNama", r["brand"]), "hashtag": " ".join(r.get("hashtag") or ig.get("hashtag", []))}
    return re.sub(r"\{(kota|brand|hashtag)\}", lambda g: m[g.group(1)], x)
gagal = []
for r in target:
    u = r["username"]; base = out / f"{ar.tanggal}_{u.replace('.', '-')}"
    spec = json.loads(isi(json.dumps(spec0, ensure_ascii=False), r)); spec["akun"] = u
    for s, s0 in zip(spec["scenes"], spec0["scenes"]):  # vo tetap persis seperti aslinya (cache)
        for k in ("vo", "vo_teks"):
            if k in s0: s[k] = s0[k]
    base.with_suffix(".json").write_text(json.dumps(spec, ensure_ascii=False, indent=1))
    base.with_suffix(".txt").write_text(isi(cap0, r))
    print(f"== @{u} ({r['brand']}, {r['kota']}, jam {r['jam']})")
    if subprocess.run(["node", str(ROOT / "render_video.js"), str(base.with_suffix(".json"))]).returncode: gagal.append(u); continue
    cmd = ["python3", str(ROOT / "tiktok.py"), "--akun", u, "--video", str(base.with_suffix(".mp4")), "--cover", f"{base}_cover.jpg",
           "--caption", str(base.with_suffix(".txt")), "--tanggal", ar.tanggal, "--jam", r["jam"], "--tag", ar.tag] + (["--go"] if ar.go else [])
    if subprocess.run(cmd).returncode: gagal.append(u)
print("Selesai." + (f" GAGAL: {gagal}" if gagal else " Semua OK."))
sys.exit(1 if gagal else 0)
