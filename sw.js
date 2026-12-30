/* القسطاس — عامل الخدمة: يحفظ ملفات البرنامج ليعمل بلا إنترنت بعد أول فتح.
   البيانات نفسها لا تمر من هنا أبداً: تبقى مشفّرة على جهاز المستخدم.
   كل طلب يذهب إلى الموقع مباشرة متجاوزاً ذاكرة المتصفح المؤقتة (no-store)، فيصل كل تحديث فور رفعه،
   والنسخة المحفوظة تُستعمل فقط عند انقطاع الإنترنت. */
const V = 'qistas-v38';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, {cache:'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const q = e.request.mode === 'navigate' ? new Request(e.request.url, {cache:'no-store', credentials:'same-origin'}) : new Request(e.request, {cache:'no-store'});
  e.respondWith(fetch(q).then(r => { if (r.ok){ const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
});
