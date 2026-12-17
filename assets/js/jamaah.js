/* =====================================================================
   PORTAL JAMAAH — shell, router hash (#/...), beranda, kontak travel
   Tidak perlu login. Identitas travel diambil dari database berdasarkan
   slug (/travel/<slug>/ atau ?travel=<slug>).
   ===================================================================== */
import { esc, toast, store, closeSheet, waLink, waNumber, renderLogo, pageHead } from "./utils.js";
import { ctx, loadTravel, runLeave, travelName } from "./data.js";
import { LABELS } from "./labels.js";
import { ic } from "./icons.js";
import { mountNextPrayer, pages as prayerPages } from "./prayer.js";
import { pages as guidePages } from "./guide.js";
import { pages as counterPages } from "./counter.js";
import { pages as packagePages } from "./packages.js";
import { pages as equipmentPages, updateCartBar, openCart } from "./equipment.js";
import { pages as hotelPages } from "./hotels.js";
import { pages as itineraryPages } from "./itinerary.js";
import { pages as profilePages, getToken, currentJamaah } from "./profile.js";

const app = document.getElementById("app");

/* ---------- Ukuran teks: A− / A Normal / A+ / A++ (localStorage "fontSize") ---------- */
const FONT = { sm: [0.92, "Kecil"], md: [1, "Normal"], lg: [1.15, "Besar"], xl: [1.3, "Sangat besar"] };
let fontKey = FONT[store.get("fontSize", "md")] ? store.get("fontSize", "md") : "md";
function applyFont(k, announce) {
  fontKey = FONT[k] ? k : "md";
  document.documentElement.style.setProperty("--fs", FONT[fontKey][0]);
  store.set("fontSize", fontKey);
  document.querySelectorAll("[data-font]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.font === fontKey)));
  if (announce) toast("Ukuran teks: " + FONT[fontKey][1]);
}
applyFont(fontKey, false);
const fontControl = () => `<div class="font-ctl" role="group" aria-label="Ukuran teks">
  <span class="fc-label">Ukuran<br>Huruf</span>
  <button data-font="sm" aria-label="Perkecil teks">A−</button>
  <button data-font="md" aria-label="Ukuran teks normal">A Normal</button>
  <button data-font="lg" aria-label="Perbesar teks">A+</button>
  <button data-font="xl" aria-label="Teks sangat besar">A++</button></div>`;

/* ---------- Menu ---------- */
const MAIN_MENU = [
  ["#/doa", "doa", "Zikir & Doa Umroh"],
  ["#/amalan", "amalan", LABELS.amalan],
  ["#/larangan", "larangan", "Larangan Saat Umroh"],
  ["#/paket", "paket", "Paket Umroh"],
  ["#/perlengkapan", "bag", "Perlengkapan Umroh"],
  ["#/hotel", "hotel", "Hotel & Peta Lokasi"],
  ["#/buku", "book", "Buku Panduan"],
  ["#/counter/tawaf", "tawaf", "Counter Tawaf"],
  ["#/counter/sai", "sai", "Counter Sa'i"],
  ["#/itinerary", "calendar", "Itinerary Perjalanan"],
  ["#/profil", "idcard", "Masuk Jamaah / Profil"],
  ["#/kontak", "phone", "Hubungi Travel"]
];
const MORE_MENU = [
  ["#/sholat", "clock", "Waktu Sholat Saudi"],
  ["#/tatacara", "steps", "Tata Cara Umroh"],
  ["#/tempat", "landmark", "Tempat Bersejarah"],
  ["#/peta", "map", "Peta Interaktif"],
  ["#/bawaan", "check", "Barang Bawaan"]
];
const NAV = [["#/", "home", "Beranda", "home"], ["#/panduan", "book", "Panduan", "panduan"], ["#/counter", "tawaf", "Counter", "counter"], ["#/itinerary", "calendar", "Itinerary", "itinerary"], ["#/profil", "user", "Profil", "profil"]];
const NAV_OF = { home: "home", panduan: "panduan", doa: "panduan", amalan: "panduan", larangan: "panduan", tatacara: "panduan", kategori: "panduan", buku: "panduan", sholat: "panduan", tempat: "panduan", bawaan: "panduan", peta: "panduan", counter: "counter", itinerary: "itinerary", profil: "profil" };

function buildNav() {
  document.getElementById("bottomNav").innerHTML = NAV.map(([h, i, t, k]) => `<a href="${h}" data-nav="${k}">${ic(i)}<span>${t}</span></a>`).join("");
  document.getElementById("sideLinks").innerHTML = `
    ${NAV.map(([h, i, t, k]) => `<a href="${h}" data-nav="${k}">${ic(i)}<span>${t}</span></a>`).join("")}
    <p class="side-sep">Layanan</p>${MAIN_MENU.slice(3).filter(([h]) => !["#/itinerary", "#/profil"].includes(h)).map(([h, i, t]) => `<a href="${h}">${ic(i)}<span>${esc(t)}</span></a>`).join("")}
    <p class="side-sep">Fitur Lainnya</p>${MORE_MENU.map(([h, i, t]) => `<a href="${h}">${ic(i)}<span>${esc(t)}</span></a>`).join("")}`;
}

/* ---------- Drawer (mobile) / sidebar (desktop) ---------- */
const side = document.getElementById("sideNav");
const scrim = document.getElementById("scrim");
const openDrawer = () => { side.classList.add("open"); scrim.classList.remove("hidden"); document.body.classList.add("no-scroll"); side.querySelector("a")?.focus(); };
const closeDrawer = () => { side.classList.remove("open"); scrim.classList.add("hidden"); document.body.classList.remove("no-scroll"); };
document.getElementById("menuBtn").onclick = openDrawer;
document.getElementById("sideClose").onclick = closeDrawer;
scrim.onclick = closeDrawer;
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });

/* ---------- Identitas travel ---------- */
function applyBrand() {
  const name = ctx.travel ? ctx.travel.name : LABELS.appName;
  const tagline = ctx.settings.tagline || LABELS.tagline;
  document.querySelectorAll("[data-brand-name]").forEach((el) => (el.textContent = name));
  document.querySelectorAll("[data-brand-tagline]").forEach((el) => (el.textContent = tagline));
  document.querySelectorAll("[data-brand-logo]").forEach((el) => renderLogo(el, ctx.settings.logo_url, name));
  document.title = `${LABELS.appName} • ${name}`;
  document.getElementById("demoBar").classList.toggle("hidden", !ctx.demo);
  if (ctx.offline && !ctx.demo) toast("Tidak dapat terhubung ke server. Menampilkan data tersimpan.", "err");
}

/* ---------- Beranda ---------- */
function home() {
  const wa = waNumber(ctx.settings.whatsapp_number);
  const QUICK = [
    ["#/doa", "doa", "Doa & Zikir", "Bacaan umroh", "q-green"],
    ["#/counter/tawaf", "tawaf", "Hitung Tawaf", "7 putaran", "q-gold"],
    ["#/counter/sai", "sai", "Hitung Sa'i", "Shafa ↔ Marwah", "q-gold"],
    ["#/hotel", "hotel", "Hotel & Rute", "Jalan pulang", "q-green"]
  ];
  const quickHref = QUICK.map((q) => q[0]);
  const rest = MAIN_MENU.filter(([h]) => !quickHref.includes(h) && h !== "#/kontak");
  app.innerHTML = `
    ${ctx.notFound ? `<div class="notice">Travel “${esc(ctx.slug)}” tidak ditemukan atau tidak aktif. Konten panduan tetap dapat dibaca.</div>` : ""}
    ${ctx.offline && !ctx.travel ? `<div class="notice">⚠️ Server belum dapat dihubungi. Panduan, doa, counter, dan waktu sholat tetap bisa digunakan.</div>` : ""}
    <section class="hero" aria-label="Panduan Umroh">
      <div class="hero-txt">
        <span class="hero-badge">${esc(LABELS.heroBadge)}</span>
        <h1>${esc(LABELS.heroTitle)}</h1>
        <p>${esc(LABELS.heroSub)}</p>
      </div>
    </section>
    <a class="card me-greet" href="#/profil" id="meGreet"><span class="lc-ico">🪪</span><span class="lc-txt"><b>Masuk Jamaah</b><small>Lihat data paket, kamar & status Anda</small></span><span class="chev">›</span></a>
    ${fontControl()}
    <a class="card next-prayer" href="#/sholat" id="nextPrayer" aria-label="Waktu sholat berikutnya"></a>
    <h2 class="section-title">Yang Sering Dipakai</h2>
    <nav class="quick-grid" aria-label="Menu cepat">${QUICK.map(([h, i, t, sub, cls]) => `<a class="quick ${cls}" href="${h}"><span class="q-ico">${ic(i)}</span><b>${esc(t)}</b><small>${esc(sub)}</small></a>`).join("")}</nav>
    ${wa ? `<a class="btn wa block big-wa" href="${esc(waLink(wa, `Assalamu'alaikum ${travelName()}, saya ingin bertanya.`))}" target="_blank" rel="noopener">💬 Hubungi Travel lewat WhatsApp</a>` : `<a class="btn outline block big-wa" href="#/kontak">☎️ Hubungi Travel</a>`}
    <h2 class="section-title">Menu Lainnya</h2>
    <nav class="menu-grid" aria-label="Menu lainnya">${rest.map(([h, i, t]) => `<a class="menu-item" href="${h}"><span class="mi-ico">${ic(i)}</span><span class="mi-txt">${esc(t)}</span></a>`).join("")}</nav>
    <details class="more-box">
      <summary>➕ Fitur tambahan (waktu sholat, tata cara, peta, dll.)</summary>
      <nav class="menu-grid" aria-label="Fitur lainnya">${MORE_MENU.map(([h, i, t]) => `<a class="menu-item" href="${h}"><span class="mi-ico gold">${ic(i)}</span><span class="mi-txt">${esc(t)}</span></a>`).join("")}</nav>
    </details>
    <div id="installCard"></div>`;
  applyFont(fontKey, false);
  app.querySelectorAll("[data-font]").forEach((b) => (b.onclick = () => applyFont(b.dataset.font, true)));
  mountNextPrayer(app.querySelector("#nextPrayer"));
  renderInstallCard();
  if (getToken()) {
    const routeTok = ctx.routeToken;
    currentJamaah().then((me) => {
      const el = app.querySelector("#meGreet");
      if (!me || !el || routeTok !== ctx.routeToken) return;
      el.innerHTML = `<span class="lc-ico">👤</span><span class="lc-txt"><small>Assalamu'alaikum,</small><b>${esc(me.full_name)}</b><small>${esc(me.room_number ? "Kamar " + me.room_number + " • " : "")}Lihat profil saya</small></span><span class="chev">›</span>`;
    });
  }
}

/* ---------- Hubungi travel ---------- */
function kontak(app) {
  const s = ctx.settings;
  const wa = waNumber(s.whatsapp_number);
  const tel = String(s.phone || "").replace(/[^\d+]/g, "");
  const email = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.email || "") ? s.email : "";
  app.innerHTML = `${pageHead("Hubungi Travel")}
    <div class="grid-lg-2">
    <div class="card contact-card">
      <div class="row-start"><span class="logo-box lg" data-logo-k></span><div><h3>${esc(travelName())}</h3><p class="small muted">${esc(s.tagline || "")}</p></div></div>
      ${s.description ? `<p>${esc(s.description)}</p>` : ""}
      ${!wa && !tel && !email && !s.address ? `<div class="notice">Kontak travel belum diatur oleh admin.</div>` : ""}
      <div class="btn-col">
        ${wa ? `<a class="btn wa block" href="${esc(waLink(wa, `Assalamu'alaikum ${travelName()}, saya ingin bertanya tentang umroh.`))}" target="_blank" rel="noopener">💬 Chat WhatsApp</a>` : ""}
        ${tel ? `<a class="btn outline block" href="tel:${esc(tel)}">📞 Telepon ${esc(s.phone)}</a>` : ""}
        ${email ? `<a class="btn outline block" href="mailto:${esc(email)}">✉️ ${esc(email)}</a>` : ""}
      </div>
    </div>
    ${s.address ? `<div class="card"><h3>📍 Alamat Kantor</h3><p>${esc(s.address)}</p><a class="btn outline" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}" target="_blank" rel="noopener">🗺️ Buka di Google Maps</a></div>` : ""}
    </div>`;
  renderLogo(app.querySelector("[data-logo-k]"), s.logo_url, travelName());
}

/* ---------- Pasang aplikasi (PWA) ---------- */
let deferredPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredPrompt = e; renderInstallCard(); });
function renderInstallCard() {
  const el = document.getElementById("installCard");
  if (!el) return;
  if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone) { el.innerHTML = ""; return; }
  if (deferredPrompt) {
    el.innerHTML = `<div class="card install"><div><h3>📲 Pasang di Layar HP</h3><p class="small muted">Buka lebih cepat tanpa browser, tetap bisa dibaca saat sinyal lemah.</p></div><button class="btn" id="installBtn">Pasang</button></div>`;
    el.querySelector("#installBtn").onclick = async () => {
      deferredPrompt.prompt();
      const r = await deferredPrompt.userChoice;
      if (r.outcome === "accepted") toast("Aplikasi dipasang", "ok");
      deferredPrompt = null; renderInstallCard();
    };
  } else if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
    el.innerHTML = `<div class="card install"><div><h3>📲 Pasang di iPhone</h3><p class="small">Ketuk <b>Bagikan</b> di Safari, lalu pilih <b>“Tambah ke Layar Utama”</b>.</p></div></div>`;
  } else el.innerHTML = "";
}

/* ---------- Router ---------- */
const pages = { home, kontak, ...prayerPages, ...guidePages, ...counterPages, ...packagePages, ...equipmentPages, ...hotelPages, ...itineraryPages, ...profilePages };
let routeSeq = 0;
function route() {
  const [, name = "", ...rest] = (location.hash || "#/").split("/");
  const key = pages[name] ? name : "home";
  const sub = decodeURIComponent(rest.join("/"));
  runLeave();
  closeSheet();
  closeDrawer();
  ctx.routeToken = ++routeSeq;
  app.innerHTML = "";
  try { pages[key](app, sub); }
  catch (e) { console.error(e); app.innerHTML = `<div class="empty"><div class="ico">⚠️</div><p>Halaman gagal dimuat. Muat ulang aplikasi.</p></div>`; }
  app.classList.remove("page"); void app.offsetWidth; app.classList.add("page");
  document.querySelectorAll("[data-nav]").forEach((a) => {
    const on = a.dataset.nav === NAV_OF[key];
    a.classList.toggle("active", on);
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  document.querySelectorAll("#sideLinks a:not([data-nav])").forEach((a) => a.classList.toggle("active", location.hash.startsWith(a.getAttribute("href"))));
  window.scrollTo(0, 0);
  updateCartBar();
}
let inAppNav = -1;
window.addEventListener("hashchange", () => { if (inAppNav < 0) return; inAppNav++; route(); });
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-back]");
  if (!b) return;
  e.preventDefault();
  if (inAppNav > 0) history.back(); else location.hash = "#/";
});
const cartBar = document.getElementById("cartBar");
cartBar.addEventListener("click", openCart);

/* ---------- Status online/offline ---------- */
const offlineBar = document.getElementById("offlineBar");
const netState = () => offlineBar.classList.toggle("hidden", navigator.onLine);
window.addEventListener("online", netState);
window.addEventListener("offline", netState);
netState();

/* ---------- Mulai ---------- */
buildNav();
loadTravel().then(() => { applyBrand(); inAppNav = 0; route(); });
app.innerHTML = `<div class="boot"><div class="spinner" aria-hidden="true"></div><p class="muted">Memuat…</p></div>`;

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/service-worker.js").catch((e) => console.warn("SW gagal:", e)));
}
