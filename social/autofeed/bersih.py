#!/usr/bin/env python3
"""Hapus dari Repliz jadwal yang SUDAH TAYANG (status "success"), hanya untuk akun di brands.json
(permintaan pemilik 1 Jan 2027: "selalu hapus konten repliz yang sudah uploaded").

Menurut docs.repliz.com (remove-schedule), menghapus jadwal TIDAK menghapus postingan yang sudah tayang
di Instagram/TikTok/Threads; yang hilang hanya catatan jadwalnya di dashboard Repliz.
Jadwal pending/error TIDAK disentuh (error tetap disimpan agar bisa dilaporkan & dijadwalkan ulang).

  python3 bersih.py          # simulasi: tampilkan jumlah per akun
  python3 bersih.py --go     # hapus
"""
import json, sys, urllib.request, urllib.error
from collections import Counter
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from jadwal import semua_jadwal, BASE, _auth, ROOT

conf = json.loads((ROOT / "brands.json").read_text())
ids = {a["accountId"]: a["username"] for k in ("akun", "tiktok", "threads", "reels") for a in conf.get(k, [])}
target = [s for s in semua_jadwal() if s.get("status") == "success" and s.get("accountId") in ids]
print(f"Jadwal sudah tayang di akun kita: {len(target)}")
for (u, n) in Counter(ids[s["accountId"]] for s in target).most_common(): print(f"  @{u}: {n}")
if "--go" not in sys.argv: print("(simulasi, tambahkan --go untuk menghapus)"); sys.exit()
# simpan ringkasan dulu ke riwayat_log.jsonl (dipakai riwayat.py untuk rotasi & anti-ulang topik)
LOG = ROOT / "riwayat_log.jsonl"
ada = {json.loads(l)["_id"] for l in LOG.read_text().splitlines() if l.strip()} if LOG.exists() else set()
with LOG.open("a") as f:
    for s in target:
        if s["_id"] in ada: continue
        f.write(json.dumps({k: s.get(k) for k in ("_id", "accountId", "scheduleAt", "type", "title", "status")} |
                           {"description": (s.get("description") or "")[:200]}, ensure_ascii=False) + "\n")
ok = gagal = 0
for s in target:
    req = urllib.request.Request(f"{BASE}/public/schedule/{s['_id']}", method="DELETE", headers={"Authorization": _auth()})
    try:
        urllib.request.urlopen(req, timeout=60).read(); ok += 1
    except urllib.error.HTTPError as e:
        gagal += 1; print("  gagal", s["_id"], e.code, e.read().decode()[:120])
print(f"✅ Dihapus: {ok} | gagal: {gagal}")
