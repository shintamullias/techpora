// node render_video.js <spec.json>  -> <spec>.mp4 (1080x1920, 30fps) + <spec>_cover.jpg + <spec>_cek.jpg
// spec.versi 3 (default untuk spec baru) = ilustrasi flat + karakter (video3.html), musik "santai" + efek suara.
// spec.versi 2 = gaya pastel lama (video.html), musik "dj".
const { chromium } = require('playwright'); const { spawnSync, spawn } = require('child_process');
const path = require('path'); const fs = require('fs');
(async () => {
  const f = process.argv[2]; const spec = JSON.parse(fs.readFileSync(f, 'utf8'));
  const conf = JSON.parse(fs.readFileSync(path.join(__dirname, 'brands.json'), 'utf8'));
  const a = [...conf.tiktok, ...(conf.reels || [])].find(x => x.username === spec.akun); if (!a) { console.error('akun TikTok/Reels tidak dikenal'); process.exit(1); }
  const ig = conf.akun.find(x => x.username === a.sumberIG) || {};
  const B = { ...ig, ...a, wa: conf.wa, tema: conf.tema[a.temaVideo || a.brand], logo: ig.logo, logoDark: ig.logoDark };
  const v3 = (spec.versi || 3) >= 3;
  const base = f.replace(/\.json$/, ''); const wav = base + '_musik.wav'; const sfxf = base + '_sfx.json';
  // ---- voice over (opsional): adegan dengan "vo" -> TTS neural, durasi adegan menyesuaikan narasi
  let vo = null; const voPlan = [];
  if (v3 && spec.scenes.some(x => x.vo)) {
    const t = spawnSync('python3', [path.join(__dirname, 'tts.py'), f], { stdio: 'inherit' }); if (t.status) process.exit(1);
    vo = JSON.parse(fs.readFileSync(base + '_vo.json', 'utf8'));
    const B_ = 0.46875, LEAD = 0.35; let b = 0; const tl = [];
    spec.scenes.forEach((sc, i) => { const v = vo[i];
      if (v) { const need = Math.ceil((LEAD + v.dur + 0.55) / B_); sc.beats = Math.max(sc.beats || 8, need);
        const t0 = b * B_ + LEAD; voPlan.push([v.file, +t0.toFixed(3)]); tl.push(...v.words.map(w => [+(t0 + w[0]).toFixed(3), +w[1].toFixed(3), w[2]])); }
      b += sc.beats || 8; });
    spec.subtitle = spec.subtitle === false ? [] : tl;
  }
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.join(__dirname, v3 ? 'video3.html' : 'video.html'));
  const dur = await p.evaluate(([s, b]) => window.render(s, b), [spec, B]);
  const beats = Math.round(dur / 0.46875);
  fs.writeFileSync(sfxf, JSON.stringify(await p.evaluate(() => window.SFX || [])));
  if (voPlan.length) fs.writeFileSync(base + '_voplan.json', JSON.stringify(voPlan));
  const m = spawnSync('python3', [path.join(__dirname, 'musik.py'), '--beats', String(beats), '--drop', String(spec.dropBeat || 4), '--seed', String(spec.seed || 1),
    '--gaya', spec.musik || (v3 ? 'santai' : 'dj'), '--sfx', sfxf, ...(voPlan.length ? ['--vo', base + '_voplan.json'] : []), '--out', wav], { stdio: 'inherit' });
  if (m.status) process.exit(1);
  const FPS = 30, frames = Math.round(dur * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', wav,
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', '20', '-c:a', 'aac', '-b:a', '192k', '-af', 'loudnorm=I=-14:TP=-1.5',
    '-shortest', '-movflags', '+faststart', base + '.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < frames; i++) {
    await p.evaluate(t => window.seek(t), i / FPS);
    const buf = await p.screenshot({ type: 'jpeg', quality: 90 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  // cover = frame awal (judul hook sudah tampil penuh)
  await p.evaluate(t => window.seek(t), spec.coverDetik ?? 1.2);
  await p.screenshot({ path: base + '_cover.jpg', type: 'jpeg', quality: 90 });
  // kontak-sheet: 1 frame per adegan (menjelang akhir adegan)
  let b0 = 0; const outs = [];
  for (const [k, s] of spec.scenes.entries()) { const t = (b0 + (s.beats || 8) - 0.6) * 0.46875; await p.evaluate(t => window.seek(t), t);
    const o = `${base}_cek${k}.jpg`; await p.screenshot({ path: o, type: 'jpeg', quality: 70 }); outs.push(o); b0 += s.beats || 8; }
  await br.close();
  spawnSync('python3', ['-c', `import sys\nfrom PIL import Image\nfs=sys.argv[2:];ims=[Image.open(x).resize((270,480)) for x in fs]\ng=Image.new('RGB',(280*len(ims),480),'white')\nfor i,im in enumerate(ims): g.paste(im,(i*280,0))\ng.save(sys.argv[1],quality=80)`, base + '_cek.jpg', ...outs]);
  outs.forEach(o => fs.unlinkSync(o));
  console.log('OK', base + '.mp4', dur.toFixed(2) + 's', '| cover:', base + '_cover.jpg', '| cek:', base + '_cek.jpg');
})();
