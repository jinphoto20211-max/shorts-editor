/* 숏츠 편집기 — 설치형(standalone) 실행을 위한 최소 서비스 워커
   네트워크 우선: 항상 최신 index.html을 받고, 오프라인일 때만 캐시로 대체합니다. */
const CACHE = 'shorts-studio-shell-v2';

self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // 이전 버전 캐시 정리(새 배포가 묵은 화면으로 보이지 않게)
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res && res.ok && (req.mode === 'navigate' || /\.(html|js|css|webmanifest|png|svg)$/.test(url.pathname))) {
        const copy = res.clone();
        const cache = await caches.open(CACHE);
        cache.put(req, copy).catch(() => {});
      }
      return res;
    } catch (err) {
      const cached = await caches.match(req);
      return cached || Response.error();
    }
  })());
});
