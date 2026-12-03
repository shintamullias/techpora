#!/usr/bin/env python3
"""Voice over neural (Microsoft Edge TTS, suara id-ID) per adegan + timing tiap kata untuk subtitle.

  python3 tts.py <spec.json>   -> <spec>_vo<i>.mp3 + <spec>_vo.json
spec.suara: "gadis" (perempuan) | "ardi" (laki-laki); spec.vo_rate: mis. "+6%".
Setiap adegan boleh punya "vo": teks narasi. Tulis seperti diucapkan: angka & singkatan dalam kata
("tujuh puluh sembilan ribu", "H min satu", "ka-te-pe"), nama brand sesuai ucapan ("Tekpora" bila perlu),
kalimat pendek dan jelas. Teks subtitle memakai "vo_teks" bila ada (versi tulisan), selain itu "vo".
"""
import asyncio, json, ssl, sys, os, re
from pathlib import Path
import edge_tts, edge_tts.communicate as C, edge_tts.network as N
CA = "/root/.ccr/ca-bundle.crt"
if os.path.exists(CA):
    ctx = ssl.create_default_context(cafile=CA); N.SSL_CTX = ctx; C.SSL_CTX = ctx
# kamus pelafalan (dicek dengan transkripsi Whisper): kiri = tulisan, kanan = ejaan untuk TTS.
# Hindari "H-1" di narasi (terdengar seperti "hamil satu"): pakai "sehari sebelum". Subtitle tetap memakai tulisan asli. Tambah entri baru bila ada kata yang terdengar salah.
KAMUS = {r"\b[Cc]hat\b": "chet", r"\bRENTOP\b": "Rentop", r"\bLAPTORA\b": "Laptora"}
def lafal(t):
    for k, v in KAMUS.items(): t = re.sub(k, v, t)
    return t
SUARA = {"gadis": "id-ID-GadisNeural", "ardi": "id-ID-ArdiNeural"}

async def satu(text, voice, rate, out):
    com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    words = []
    with open(out, "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append([ch["offset"] / 1e7, ch["duration"] / 1e7, ch["text"]])
    return words

async def main(path):
    spec = json.loads(Path(path).read_text()); base = path[:-5]
    voice = SUARA.get(spec.get("suara", "gadis"), spec.get("suara")); rate = spec.get("vo_rate", "+6%")
    hasil = []
    for i, s in enumerate(spec["scenes"]):
        if not s.get("vo"): hasil.append(None); continue
        out = f"{base}_vo{i}.mp3"
        for coba in range(3):
            try:
                words = await satu(lafal(s["vo"]), voice, rate, out); break
            except Exception as e:
                if coba == 2: raise
                await asyncio.sleep(2)
        import subprocess
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out], capture_output=True, text=True).stdout)
        # subtitle: ganti kata ucapan dengan versi tulisan bila jumlah kata sama
        # vo_teks: versi tulisan; token "Rp79rb{4}" = menggantikan 4 kata ucapan sekaligus
        tulis = s.get("vo_teks") or s["vo"]
        toks = [(m.group(1), int(m.group(2) or 1)) for m in re.finditer(r"(\S+?)(?:\{(\d+)\})?(?=\s|$)", tulis)]
        if sum(n for _, n in toks) == len(words):
            baru, k = [], 0
            for t, n in toks:
                g = words[k:k + n]; k += n
                baru.append([g[0][0], g[-1][0] + g[-1][1] - g[0][0], t])
            words = baru
        else:
            print(f"  ! adegan {i}: jumlah kata subtitle ({sum(n for _, n in toks)}) != ucapan ({len(words)}), pakai teks ucapan", file=sys.stderr)
        hasil.append({"file": out, "dur": dur, "words": words})
    Path(base + "_vo.json").write_text(json.dumps(hasil, ensure_ascii=False))
    print("VO ok:", [round(h["dur"], 2) if h else None for h in hasil])

asyncio.run(main(sys.argv[1]))
