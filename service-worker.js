/* =====================================================================
   SERVICE WORKER — Panduan Umroh (portal jamaah)
   • Precache app shell & aset statis agar bisa dibuka offline.
   • Navigasi & file aplikasi: network-first → cache → offline.html.
   • Font Google & tile peta: cache-first (dibatasi jumlahnya).
   • Gambar publik Supabase Storage: stale-while-revalidate.
   • TIDAK di-cache: halaman & skrip admin, /api/, REST/Auth Supabase,
     RPC data jamaah, dan semua permintaan non-GET.
   ===================================================================== */
const VERSION = "v3.8.0";
const SHELL = `shell-${VERSION}`;
const RUNTIME = `runtime-${VERSION}`;
const IMAGES = `images-${VERSION}`;
const TILES = `tiles-${VERSION}`;

const SHELL_FILES = [
  "/", "/index.html", "/offline.html", "/manifest.webmanifest", "/config.js",
  "/assets/css/style.css", "/assets/css/jamaah.css", "/assets/images/hero.svg", "/assets/images/hero-light.svg", "/assets/images/logo-default.svg", "/assets/images/ilustrasi/alur.svg", "/assets/images/ilustrasi/ihram.svg", "/assets/images/ilustrasi/tawaf.svg", "/assets/images/ilustrasi/sai.svg", "/assets/images/ilustrasi/tahallul.svg", "/assets/images/ilustrasi/amalan.svg", "/assets/images/ilustrasi/larangan.svg",
  "/assets/js/jamaah.js", "/assets/js/utils.js", "/assets/js/data.js", "/assets/js/supabase-client.js",
  "/assets/js/labels.js", "/assets/js/icons.js", "/assets/js/icons-color.js", "/assets/js/ilustrasi.js", "/assets/js/install.js", "/assets/js/live.js", "/assets/js/quotes.js", "/assets/js/imam.js", "/assets/js/vaksin.js", "/assets/js/affiliate.js", "/assets/js/content-default.js", "/assets/js/demo-data.js",
  "/assets/js/prayer.js", "/assets/js/guide.js", "/assets/js/counter.js", "/assets/js/packages.js",
  "/assets/js/equipment.js", "/assets/js/hotels.js", "/assets/js/itinerary.js", "/assets/js/profile.js",
  "/icons/icon-192.png", "/icons/icon-512.png", "/icons/maskable-512.png",
  "/vendor/leaflet/leaflet.js", "/vendor/leaflet/leaflet.css"
];

/* Jangan pernah di-cache */
const NEVER = [/^\/admin(\/|$)/, /^\/api\//, /^\/assets\/js\/(admin|admin-db|auth)\.js$/, /^\/assets\/css\/admin\.css$/];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => ![SHELL, RUNTIME, IMAGES, TILES].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trim(name, max) {
  const c = await caches.open(name);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

async function cacheFirst(req, name, max) {
  const c = await caches.open(name);
  const hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === "opaque") { c.put(req, res.clone()); if (max) trim(name, max); }
  return res;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Supabase: hanya gambar publik Storage yang di-cache; REST/Auth/RPC/PDF tidak
  if (/\.supabase\.(co|in)$/.test(url.hostname) || url.pathname.startsWith("/rest/") || url.pathname.startsWith("/auth/")) {
    if (url.pathname.includes("/storage/v1/object/public/") && req.destination === "image") {
      e.respondWith(caches.open(IMAGES).then(async (c) => {
        const hit = await c.match(req);
        const net = fetch(req).then((res) => { if (res.ok) { c.put(req, res.clone()); trim(IMAGES, 80); } return res; }).catch(() => hit);
        return hit || net;
      }));
    }
    return;
  }

  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) { e.respondWith(cacheFirst(req, RUNTIME, 40)); return; }
  if (/tile\.openstreetmap\.org$/.test(url.hostname)) { e.respondWith(cacheFirst(req, TILES, 400).catch(() => Response.error())); return; }
  if (url.origin !== self.location.origin) return;
  if (NEVER.some((r) => r.test(url.pathname))) return;

  if (req.mode === "navigate") {
    // Halaman jamaah (/, /index.html, /travel/<slug>/) memakai shell yang sama
    e.respondWith(
      fetch(req)
        .then((res) => { if (res.ok && (url.pathname === "/" || url.pathname === "/index.html")) caches.open(SHELL).then((c) => c.put("/index.html", res.clone())); return res; })
        .catch(async () => (url.pathname === "/" || url.pathname === "/index.html" || url.pathname.startsWith("/travel/")
          ? (await caches.match("/index.html")) || caches.match("/offline.html")
          : (await caches.match(req)) || caches.match("/offline.html")))
    );
    return;
  }

  // Aset aplikasi: network-first agar selalu terbaru, cache saat offline
  e.respondWith(
    fetch(req)
      .then((res) => { if (res.ok && !url.pathname.endsWith(".webmanifest") ) { const copy = res.clone(); caches.open(SHELL).then((c) => c.put(req, copy)); } return res; })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
