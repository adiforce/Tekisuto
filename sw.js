/* 背書小幫手｜離線用的 Service Worker
   網頁和題庫：先抓網路上最新的，2.5 秒沒回應或沒網路才用存下來的那份 → 有網路時永遠是新版，不會卡在舊版。
   字型、three.js：網址固定不變，存過就直接用。題庫附圖：先給存下來的，背景再更新。
   雲端紀錄（Google）和天氣不經過這裡。要整個停用：把這個檔案內容換成 self.registration.unregister() 再 push。 */
const PAGE = 'beishu-page-1', LIB = 'beishu-lib-1', KEEP = [PAGE, LIB];
const LIBS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'];
const root = new URL('./', self.location).href;
const usable = r => r && r.ok;            // 只存確定成功的，壞掉的回應不能存進去
// 存檔用的網址：拿掉 ?t=時間 這類參數；開首頁不管帶什麼參數都算同一頁
const keyOf = req => { const u = new URL(req.url); return req.mode === 'navigate' ? root : u.origin + u.pathname; };

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(PAGE).then(c => fetch(root, { cache: 'no-store' }).then(r => { if (r.ok) return c.put(root, r); })).catch(() => {}));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('beishu-') && !KEEP.includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));

async function netFirst(e, key) {
  const c = await caches.open(PAGE);
  const net = fetch(e.request).then(async r => { if (r.ok) await c.put(key, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  const old = await c.match(key);
  if (!old) return net;
  return Promise.race([net.then(r => r.status >= 500 ? old : r, () => old), new Promise(ok => setTimeout(() => ok(old), 2500))]);
}
async function cacheFirst(e, key, name, renew) {
  const c = await caches.open(name), old = await c.match(key);
  const net = () => fetch(e.request).then(async r => { if (usable(r)) await c.put(key, r.clone()); return r; });
  if (!old) return net();
  if (renew) e.waitUntil(net().catch(() => {}));
  return old;
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (LIBS.includes(u.hostname)) { e.respondWith(cacheFirst(e, req.url, LIB)); return; }
  if (!req.url.startsWith(root)) return;
  const key = keyOf(req);
  if (/\.(png|jpe?g|webp|gif|svg|ico)$/i.test(u.pathname)) e.respondWith(cacheFirst(e, key, PAGE, true));
  else e.respondWith(netFirst(e, key));
});
// 網頁開好後送來清單：第一次開啟時已經載過的字型、three.js，還有題庫附圖，補存起來
self.addEventListener('message', e => {
  const list = e.data && e.data.warm; if (!Array.isArray(list)) return;
  e.waitUntil((async () => {
    for (const url of list) {
      try {
        const u = new URL(url, root), lib = LIBS.includes(u.hostname);
        if (!lib && !u.href.startsWith(root)) continue;
        const c = await caches.open(lib ? LIB : PAGE), key = lib ? u.href : u.origin + u.pathname;
        if (await c.match(key)) continue;
        const r = await fetch(u.href, lib ? { mode: 'cors', credentials: 'omit' } : {});
        if (usable(r)) await c.put(key, r);
      } catch (err) {}
    }
  })());
});
