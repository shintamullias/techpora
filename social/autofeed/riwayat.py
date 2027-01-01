#!/usr/bin/env python3
"""Riwayat (Repliz + riwayat_log.jsonl) & slot kosong 7 hari ke depan untuk semua akun di brands.json (Instagram, TikTok, Threads).
  python3 riwayat.py
"""
import datetime, json
from jadwal import semua_jadwal, WIB, ROOT
conf = json.loads((ROOT / "brands.json").read_text())
S = semua_jadwal(); now = datetime.datetime.now(WIB)
# jadwal yang sudah tayang dihapus dari Repliz oleh bersih.py; ringkasannya tersimpan di riwayat_log.jsonl
_log = ROOT / "riwayat_log.jsonl"
if _log.exists():
    _ids = {s["_id"] for s in S}
    S += [r for r in (json.loads(l) for l in _log.read_text().splitlines() if l.strip()) if r["_id"] not in _ids]
for platform, daftar in (("INSTAGRAM", conf["akun"]), ("TIKTOK", conf.get("tiktok", [])), ("REELS", conf.get("reels", [])), ("THREADS", conf.get("threads", []))):
    print(f"===== {platform}")
    for a in daftar:
        mine = sorted([s for s in S if s.get("accountId") == a["accountId"]], key=lambda s: s["scheduleAt"])
        if a.get("platform") == "instagram" or platform == "INSTAGRAM":  # akun IG yang juga punya reels: pisahkan feed vs video
            mine = [s for s in mine if (s.get("type") == "video") == (platform == "REELS")]
        hari = {datetime.datetime.fromisoformat(s["scheduleAt"].replace("Z", "+00:00")).astimezone(WIB).date() for s in mine if s.get("status") not in ("failed", "error")}
        kosong = [(now.date() + datetime.timedelta(days=i)).isoformat() for i in range(1, 8) if now.date() + datetime.timedelta(days=i) not in hari]
        print(f"@{a['username']} ({a['brand']}, {a['kota']}, jam {a['jam']}) | kosong: {kosong}")
        if platform == "INSTAGRAM":
            print("   layout terakhir:", [(s["scheduleAt"][:10], s["title"].replace("autofeed:", "")) for s in mine if (s.get("title") or "").startswith("autofeed:")][-6:])
        else:
            print("   terakhir:", [(s["scheduleAt"][:10], (s.get("title") or "").replace("autofeed:", ""), (s.get("description") or "")[:60].replace("\n", " ")) for s in mine][-5:])
        gagal = [(s["scheduleAt"][:16], s.get("errorMessage")) for s in mine if s.get("status") in ("failed", "error")][-3:]
        if gagal: print("   GAGAL:", gagal)
