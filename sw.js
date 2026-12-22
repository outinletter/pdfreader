const V = 'pdfreader-v53';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'lib/pdf.min.mjs', 'lib/pdf.worker.min.mjs', 'lib/pdf-lib.min.js', 'lib/pdf_viewer.css'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pdfreader-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// 네트워크 우선, 실패(오프라인) 시 캐시 사용
// 캐시 키는 쿼리(?v=) 없는 URL로 통일: 쿼리마다 새 항목이 쌓이면 오프라인에서 옛 app.js가 먼저 잡혀 최신 HTML과 어긋남
const keyOf = url => { const k = new URL(url); k.search = ''; return k.href; };
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // 서버의 10분 HTTP 캐시 때문에 새 화면과 옛 코드가 섞이지 않게 항상 서버에 확인
  e.respondWith(fetch(r.url, { cache: 'no-cache' }).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(keyOf(r.url), cp)); return res; })
    .catch(() => caches.match(keyOf(r.url)).then(m => m || caches.match('index.html'))));
});
