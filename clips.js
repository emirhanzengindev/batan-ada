// Batan Ada - tur klipleri
// Oyun her turun son ~30 saniyesini kaydedip POST /clip ile gönderir.
// Klipler CLIP_DIR klasöründe (varsayılan ./klipler) MP4 olarak saklanır, /klipler sayfasında listelenir.

import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';

const MAX_BYTES = 80 * 1024 * 1024; // tek klip en fazla 80 MB
const KEEP = Number(process.env.CLIP_KEEP || 40); // en fazla bu kadar klip tutulur, eskiler silinir

let ffmpeg = null;
try { ffmpeg = (await import('ffmpeg-static')).default; } catch { /* ffmpeg yoksa klipler olduğu gibi saklanır */ }

export function createClips(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const queue = [];
  let busy = false;

  const list = () => fs.readdirSync(dir)
    .filter((f) => /\.(mp4|webm)$/.test(f) && !f.startsWith('_'))
    .map((f) => ({ f, t: fs.statSync(path.join(dir, f)).mtimeMs, size: fs.statSync(path.join(dir, f)).size }))
    .sort((a, b) => b.t - a.t);

  const prune = () => { for (const c of list().slice(KEEP)) fs.rmSync(path.join(dir, c.f), { force: true }); };

  // MediaRecorder çıktısını TikTok'un sevdiği düz MP4'e çevir (webm ise yeniden kodla, mp4 ise sadece düzenle)
  function convert(src, done) {
    const dst = src.replace(/^_/, '').replace(/\.(webm|mp4)$/, '.mp4');
    const tmp = path.join(dir, '_tmp-' + dst);
    const isMp4 = src.endsWith('.mp4');
    const args = ['-y', '-loglevel', 'error', '-i', path.join(dir, src),
      ...(isMp4 ? ['-c', 'copy'] : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-threads', '1', '-r', '30']),
      '-an', '-movflags', '+faststart', '-f', 'mp4', tmp];
    execFile(ffmpeg, args, { timeout: 15 * 60 * 1000 }, (err) => {
      if (err) {
        console.error('[klip] dönüştürülemedi, ham hali saklanıyor:', err.message);
        fs.renameSync(path.join(dir, src), path.join(dir, src.replace(/^_/, '')));
      } else {
        fs.renameSync(tmp, path.join(dir, dst));
        fs.rmSync(path.join(dir, src), { force: true });
        console.log('[klip] hazır:', dst);
      }
      fs.rmSync(tmp, { force: true });
      done();
    });
  }
  function pump() {
    if (busy || !queue.length) return;
    busy = true;
    convert(queue.shift(), () => { busy = false; prune(); pump(); });
  }

  function upload(req, res, query) {
    const ext = query.get('ext') === 'mp4' ? 'mp4' : 'webm';
    const who = (query.get('w') || 'kazanan').normalize('NFKD').replace(/[^\w.-]+/g, '').slice(0, 24) || 'kazanan';
    const tr = new Date(Date.now() + 3 * 3600e3).toISOString(); // Türkiye saati (UTC+3)
    const stamp = tr.slice(0, 10) + '_' + tr.slice(11, 19).replace(/:/g, '');
    const raw = `_${stamp}_${who}.${ext}`;
    const out = fs.createWriteStream(path.join(dir, raw));
    let size = 0, failed = false;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BYTES && !failed) { failed = true; out.destroy(); fs.rmSync(path.join(dir, raw), { force: true }); res.writeHead(413); res.end(); req.destroy(); }
      else if (!failed) out.write(c);
    });
    req.on('end', () => {
      if (failed) return;
      out.end(() => {
        if (size < 1000) { fs.rmSync(path.join(dir, raw), { force: true }); res.writeHead(400); return res.end(); }
        res.writeHead(200); res.end('ok');
        console.log(`[klip] alındı: ${raw} (${(size / 1e6).toFixed(1)} MB)`);
        if (ffmpeg) { queue.push(raw); pump(); }
        else { fs.renameSync(path.join(dir, raw), path.join(dir, raw.slice(1))); prune(); }
      });
    });
  }

  function page(res) {
    const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const items = list();
    const waiting = queue.length + (busy ? 1 : 0);
    const cards = items.map(({ f, size }) => {
      const m = f.match(/^(\d{4}-\d\d-\d\d)_(\d\d)(\d\d)\d\d_(.+)\.(mp4|webm)$/);
      const title = m ? `${esc(m[4])}` : esc(f);
      const when = m ? `${m[1].split('-').reverse().join('.')} ${m[2]}:${m[3]}` : '';
      const u = '/klipler/' + encodeURIComponent(f);
      return `<li><video src="${u}" controls preload="metadata" playsinline></video>
        <div class="meta"><b>Kazanan: ${title}</b><span>${when} · ${(size / 1e6).toFixed(1)} MB</span>
        <a class="btn" href="${u}?indir">İndir</a></div></li>`;
    }).join('');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end(`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Batan Ada · Klipler</title>
<style>
body{margin:0;background:#0c2730;color:#f4ead6;font:16px/1.5 system-ui,sans-serif}
main{max-width:1100px;margin:0 auto;padding:24px 16px}
h1{font-size:34px;margin:0 0 4px;color:#ffd166}
p{margin:0 0 18px;opacity:.85}
ul{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}
li{background:#123844;border-radius:16px;overflow:hidden}
video{width:100%;aspect-ratio:9/16;background:#000;display:block}
.meta{padding:10px 12px;display:grid;gap:4px}
.meta span{font-size:14px;opacity:.75}
.btn{display:inline-block;text-align:center;background:#ff5a4e;color:#fff;text-decoration:none;font-weight:700;padding:10px;border-radius:12px;margin-top:6px}
.note{background:#123844;border-radius:12px;padding:10px 14px}
</style></head><body><main>
<h1>Batan Ada · Klipler</h1>
<p>Her turun son anları ve kazananı. En yenisi en üstte.${waiting ? ` <b>${waiting} klip hazırlanıyor…</b> sayfayı birazdan yenile.` : ''}</p>
${items.length ? `<ul>${cards}</ul>` : '<p class="note">Henüz klip yok. Canlı yayında bir tur bitince burada görünecek.</p>'}
<p class="note" style="margin-top:20px">Klipler sunucu yeniden başlayınca silinebilir. Yayın bitince beğendiklerini hemen indir.</p>
</main></body></html>`);
  }

  function file(req, res, name, query) {
    const f = path.basename(name);
    const full = path.join(dir, f);
    if (!/\.(mp4|webm)$/.test(f) || f.startsWith('_') || !fs.existsSync(full)) { res.writeHead(404); return res.end(); }
    const stat = fs.statSync(full);
    const type = f.endsWith('.mp4') ? 'video/mp4' : 'video/webm';
    const headers = { 'Content-Type': type, 'Accept-Ranges': 'bytes' };
    if (query.has('indir')) headers['Content-Disposition'] = `attachment; filename="batan-ada_${f}"`;
    const range = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
    if (range) {
      const start = range[1] ? Number(range[1]) : 0;
      const end = range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1;
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Content-Length': end - start + 1 });
      return fs.createReadStream(full, { start, end }).pipe(res);
    }
    res.writeHead(200, { ...headers, 'Content-Length': stat.size });
    fs.createReadStream(full).pipe(res);
  }

  return { upload, page, file };
}
