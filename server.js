// Batan Ada - TikTok LIVE köprüsü
// Kullanım:  node server.js <tiktok_kullanici_adi> [port]
// Bulutta (Render vb.):  TIKTOK_USERNAME ortam değişkeni + node server.js
// Sonra tarayıcıda / LIVE Studio'da:  http://localhost:3000/?live&overlay

import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { TikTokLiveConnection, WebcastEvent, ControlEvent } from 'tiktok-live-connector';
import { createClips } from './clips.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const username = (process.argv[2] || process.env.TIKTOK_USERNAME || '').trim().replace(/^@/, '');
const port = Number(process.argv[3] || process.env.PORT || 3000);

if (!username) {
  console.log('Kullanım: node server.js <tiktok_kullanici_adi> [port]  (ya da TIKTOK_USERNAME ortam değişkeni)');
  process.exit(1);
}

// --- Oyun dosyalarını sun ---
const pub = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const clips = createClips(process.env.CLIP_DIR || path.join(__dirname, 'klipler'));
const server = http.createServer((req, res) => {
  const [url, qs = ''] = req.url.split('?');
  const query = new URLSearchParams(qs);
  if (url === '/clip' && req.method === 'POST') return clips.upload(req, res, query);
  if (url === '/klipler' || url === '/klipler/') return clips.page(res);
  if (url.startsWith('/klipler/')) return clips.file(req, res, decodeURIComponent(url.slice(9)), query);
  if (url.startsWith('/ws')) { res.writeHead(426); return res.end(); }
  if (url === '/health') { res.writeHead(200); return res.end('ok'); }
  const name = url === '/' ? 'index.html' : path.basename(decodeURIComponent(url));
  const type = TYPES[path.extname(name)];
  if (!type) { res.writeHead(404); return res.end(); }
  fs.readFile(path.join(pub, name), (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

// --- Oyuna olay gönderen WebSocket ---
const wss = new WebSocketServer({ server, path: '/ws' });
let lastStatus = 'Yayına bağlanılıyor…';
const send = (obj) => {
  const msg = JSON.stringify(obj);
  for (const c of wss.clients) if (c.readyState === 1) c.send(msg);
};
const status = (text) => { lastStatus = text; console.log('[durum]', text); send({ type: 'status', text }); };
wss.on('connection', (ws) => {
  ws.on('message', () => {}); // oyunun "ping" mesajları: bulut sunucunun uyumasını engeller
  ws.send(JSON.stringify({ type: 'host', name: '@' + username.replace(/^@/, '') }));
  ws.send(JSON.stringify({ type: 'status', text: lastStatus }));
});

const who = (d) => ({
  id: d.user?.uniqueId || String(d.user?.userId || 'anon'),
  name: d.user?.nickname || d.user?.uniqueId || 'izleyici',
});

// --- TikTok LIVE bağlantısı ---
const options = { processInitialData: false }; // yayın öncesi eski yorumlar oyuna karışmasın
if (process.env.SIGN_API_KEY) options.signApiKey = process.env.SIGN_API_KEY; // Euler Stream anahtarı (gerekirse)
const conn = new TikTokLiveConnection(username, options);

conn.on(WebcastEvent.CHAT, (d) => send({ type: 'comment', ...who(d), text: d.comment }));
conn.on(WebcastEvent.LIKE, (d) => send({ type: 'like', ...who(d), count: d.likeCount }));
conn.on(WebcastEvent.FOLLOW, (d) => send({ type: 'follow', ...who(d) }));
conn.on(WebcastEvent.GIFT, (d) => {
  // Seri hediyelerde (gül vb.) sadece seri bitince bir kez işle
  if (d.giftDetails?.giftType === 1 && !d.repeatEnd) return;
  const per = Number(d.giftDetails?.diamondCount ?? d.extendedGiftInfo?.diamond_count ?? 1) || 1;
  const count = Number(d.repeatCount || 1);
  send({ type: 'gift', ...who(d), diamonds: per * count, gift: d.giftDetails?.giftName });
});
conn.on(WebcastEvent.STREAM_END, () => { if (connected) status('Yayın sona erdi.'); });
conn.on(ControlEvent.DISCONNECTED, () => { if (connected) { connected = false; status('TikTok bağlantısı koptu, 10 sn sonra yeniden denenecek.'); retry(10000); } });
conn.on(ControlEvent.ERROR, (e) => console.error('[hata]', e?.info || e?.exception?.message || e?.message || e));

let connected = false, timer = null;
function retry(ms) { clearTimeout(timer); timer = setTimeout(connect, ms); }
async function connect() {
  try {
    const state = await conn.connect();
    connected = true;
    status(`@${username} yayınına bağlandı (oda ${state.roomId}).`);
  } catch (e) {
    const msg = String(e?.message || e).replace(/\.+$/, '');
    if (/secret key|sign|401|403|429/i.test(msg)) {
      status(process.env.SIGN_API_KEY
        ? `TikTok bağlantı imzasını reddetti (${msg}). SIGN_API_KEY doğru mu? 30 sn sonra tekrar.`
        : 'TikTok bağlantı imzasını reddetti. Euler Stream API anahtarını SIGN_API_KEY olarak ekle. 30 sn sonra tekrar.');
      return retry(30000);
    }
    if (/offline|not live|room id/i.test(msg)) {
      status(`@${username} şu an yayında değil gibi. Yayın açılınca kendiliğinden bağlanacak (20 sn'de bir kontrol).`);
      return retry(20000);
    }
    status(`Bağlanamadı: ${msg}. 20 sn sonra tekrar denenecek.`);
    retry(20000);
  }
}

server.listen(port, () => {
  console.log(`Oyun: http://localhost:${port}/?live`);
  console.log(`LIVE Studio tarayıcı kaynağı: http://localhost:${port}/?live&overlay  (1080x1920)`);
  console.log(`Tur klipleri: http://localhost:${port}/klipler`);
  const ips = Object.values(os.networkInterfaces()).flat().filter((n) => n && n.family === 'IPv4' && !n.internal).map((n) => n.address);
  for (const ip of ips) console.log(`Telefondan (aynı Wi-Fi'da): http://${ip}:${port}/?live&overlay`);
  connect();
});
