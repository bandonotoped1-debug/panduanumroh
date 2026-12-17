/* Service Worker — Panduan Umroh
   - App shell di-precache agar bisa dibuka offline
   - Navigasi & file app: network-first (selalu versi terbaru bila online)
   - Font & library CDN: cache-first
   - Gambar dari Supabase Storage: stale-while-revalidate (hemat kuota)
   - Permintaan API Supabase (REST/Auth) TIDAK di-cache di sini (aplikasi
     sudah punya cache ringan di localStorage). */
const VERSION = "v1.1.0";
const SHELL = `shell-${VERSION}`;
const RUNTIME = `runtime-${VERSION}`;
const IMAGES = `images-${VERSION}`;

const SHELL_FILES = [
  "./", "./index.html", "./manifest.webmanifest",
  "./css/style.css", "./js/config.js", "./js/common.js", "./js/content.js", "./js/prayer.js", "./js/app.js",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => ![SHELL, RUNTIME, IMAGES].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trim(cacheName, max) {
  const c = await caches.open(cacheName);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Jangan sentuh API Supabase & panel admin
  if (url.pathname.startsWith("/rest/") || url.pathname.startsWith("/auth/") || url.pathname.includes("/kelola/")) return;

  // Gambar publik Supabase Storage (bukan PDF)
  if (url.pathname.includes("/storage/v1/object/public/") && req.destination === "image") {
    e.respondWith(
      caches.open(IMAGES).then(async (c) => {
        const hit = await c.match(req);
        const net = fetch(req).then((res) => { if (res.ok || res.type === "opaque") { c.put(req, res.clone()); trim(IMAGES, 80); } return res; }).catch(() => hit);
        return hit || net;
      })
    );
    return;
  }

  // Font Google & library CDN: cache-first
  if (/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(url.host)) {
    e.respondWith(
      caches.open(RUNTIME).then(async (c) => {
        const hit = await c.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok || res.type === "opaque") c.put(req, res.clone());
        return res;
      })
    );
    return;
  }

  // File aplikasi sendiri: network-first, jatuh ke cache saat offline
  if (url.origin === self.location.origin) {
    e.respondWith(
      fetch(req)
        .then((res) => { if (res.ok) caches.open(SHELL).then((c) => c.put(req, res.clone())); return res; })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || (req.mode === "navigate" ? caches.match("./index.html") : undefined)))
    );
  }
});
