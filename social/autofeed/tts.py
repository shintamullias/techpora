#!/usr/bin/env python3
"""Voice over: ElevenLabs (utama, suara "jessica", model multilingual v2) atau Microsoft Edge TTS id-ID (cadangan otomatis) per adegan + timing tiap kata untuk subtitle.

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

# ---- ElevenLabs (utama bila tersedia): kunci disuntik otomatis oleh proxy environment untuk api.elevenlabs.io
EL_SUARA = {"jessica": "cgSgspJ2msm6clMCkdW9", "sarah": "EXAVITQu4vr4xnSDxMaL", "liam": "TX3LPaxmHKxFdv7VOQHJ"}
EL_MODEL = "eleven_flash_v2_5"  # setengah kredit multilingual_v2, pelafalan Indonesia lolos Whisper (7 Des 2026)
HEMAT = {"batas_harian": 1200, "maks_per_video": 380}  # karakter; lewat batas -> otomatis suara Microsoft (gratis)
CACHE = Path(__file__).resolve().parent / "vo_cache"
import hashlib, datetime
def _kredit(n=0):
    """Catat karakter ElevenLabs yang terpakai hari ini (vo_cache/kredit.json). n>0 = tambah. Kembalikan total hari ini."""
    CACHE.mkdir(exist_ok=True); f = CACHE / "kredit.json"; hari = datetime.date.today().isoformat()
    d = json.loads(f.read_text()) if f.exists() else {}
    d[hari] = d.get(hari, 0) + n; f.write_text(json.dumps(d)); return d[hari]
EL_SET = {"stability": 0.62, "similarity_boost": 0.75, "style": 0.12, "use_speaker_boost": True, "speed": 0.98}
ANGKA = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"]
def lafal_el(tok):  # ejaan khusus ElevenLabs (dicek Whisper): "M1" terdengar "MCU" -> "M satu", "i5" -> "i lima"
    # "i5" terdengar "iFyme"/"iMac" (Whisper, 1 Jan 2027) -> "i lima"; berlaku juga i3/i7/i9
    tok = re.sub(r"\bi([3579])\b", lambda m: "i " + ANGKA[int(m.group(1))], tok)
    return re.sub(r"\bM([0-9])\b", lambda m: "M " + ANGKA[int(m.group(1))], tok)

def eleven(text, voice, out):
    # ucapkan versi lafal, lalu gabungkan kembali kata ucapan -> token asli supaya subtitle tetap "M1"
    asli = text.split(); ucap = [lafal_el(t) for t in asli]; text = " ".join(ucap)
    import urllib.request, base64
    # CACHE: teks + suara + model sama -> pakai file lama, 0 kredit (render ulang tidak bayar lagi)
    kunci = hashlib.sha1(json.dumps([text, voice, EL_MODEL, EL_SET]).encode()).hexdigest()[:16]
    cf = CACHE / f"{kunci}.json"
    if cf.exists():
        d = json.loads(cf.read_text())
    else:
        if _kredit() + len(text) > HEMAT["batas_harian"]:
            raise RuntimeError(f"batas hemat harian {HEMAT['batas_harian']} karakter tercapai")
        body = json.dumps({"text": text, "model_id": EL_MODEL, "language_code": "id", "voice_settings": EL_SET}).encode()
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
                                     data=body, headers={"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy"), "Content-Type": "application/json"})
        d = json.loads(urllib.request.urlopen(req, timeout=180).read())
        _kredit(len(text)); CACHE.mkdir(exist_ok=True); cf.write_text(json.dumps(d))
    Path(out).write_bytes(base64.b64decode(d["audio_base64"]))
    al = d["alignment"]; ch, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    words, cur = [], None
    for c, a0, a1 in zip(ch, st, en):
        if c.isspace():
            if cur: words.append(cur); cur = None
            continue
        if cur is None: cur = [a0, a1 - a0, c]
        else: cur[1] = a1 - cur[0]; cur[2] += c
    if cur: words.append(cur)
    n = [len(u.split()) for u in ucap]
    if sum(n) == len(words):
        g, k = [], 0
        for t, c in zip(asli, n):
            ws = words[k:k + c]; k += c; g.append([ws[0][0], ws[-1][0] + ws[-1][1] - ws[0][0], t])
        words = g
    return [[w[0], w[1], w[2].strip(".,!?…;:\"'")] for w in words]

async def main(path):
    spec = json.loads(Path(path).read_text()); base = path[:-5]
    mesin = spec.get("mesin", "elevenlabs")
    if os.environ.get("VO_DRAF"): mesin = "edge"  # draf: suara Microsoft gratis selama naskah/visual masih diubah
    total = sum(len(s.get("vo", "")) for s in spec["scenes"])
    if mesin == "elevenlabs" and total > HEMAT["maks_per_video"]:
        sys.exit(f"Naskah VO {total} karakter > {HEMAT['maks_per_video']} (hemat kredit ElevenLabs). Ringkas naskahnya.")  # "elevenlabs" (utama) | "edge" (Microsoft, cadangan gratis)
    el_voice = EL_SUARA.get(spec.get("suara_el", "jessica"), spec.get("suara_el"))
    voice = SUARA.get(spec.get("suara", "gadis"), spec.get("suara")); rate = spec.get("vo_rate", "+6%")
    hasil = []
    for i, s in enumerate(spec["scenes"]):
        if not s.get("vo"): hasil.append(None); continue
        out = f"{base}_vo{i}.mp3"
        words = None
        if mesin == "elevenlabs":
            for coba in range(2):
                try:
                    words = eleven(s["vo"], el_voice, out); break
                except Exception as e:
                    print(f"  ! ElevenLabs gagal ({e}); " + ("coba lagi" if coba == 0 and "batas hemat" not in str(e) else "pakai suara Microsoft"), file=sys.stderr)
                    if "batas hemat" in str(e): break
            if words is None: mesin = "edge"
        if words is None:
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
    print("VO ok:", mesin, f"| kredit ElevenLabs hari ini: {_kredit()} karakter", [round(h["dur"], 2) if h else None for h in hasil])

asyncio.run(main(sys.argv[1]))
