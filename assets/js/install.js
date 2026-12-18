/* Jendela mengambang "Pasang Aplikasi" (PWA) — dibuat besar & jelas untuk lansia.
   - Chrome Android: tombol memicu dialog pasang bawaan Chrome.
   - Bila dialog bawaan belum tersedia / iPhone / browser di dalam WhatsApp-Facebook:
     tampil panduan langkah demi langkah bergambar.
   - "Nanti saja" menyembunyikan jendela 3 hari; tombol kecil "Pasang" tetap ada di Beranda. */
import { esc, toast } from "./utils.js";

const LATER_KEY = "installLater";
const LATER_MS = 3 * 24 * 3600 * 1000;
let deferred = window.__bip || null;
let shownThisVisit = false;
let installedNow = false;
let waiting = null;
/* Buka halaman ini di aplikasi Chrome (keluar dari browser WhatsApp/Facebook/tab kustom) */
const chromeIntent = () => `intent://${location.host}${location.pathname}${location.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(location.href)};end`;

const ua = navigator.userAgent || "";
const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isInApp = /FBAN|FBAV|Instagram|Line\/|WhatsApp|; wv\)/i.test(ua);
const isAndroid = /android/i.test(ua);
const isMobile = /android|iphone|ipad|ipod|mobile/i.test(ua) || isIOS;

export const isInstalled = () => installedNow || window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const snoozed = () => { try { return Date.now() - Number(localStorage.getItem(LATER_KEY) || 0) < LATER_MS; } catch { return false; } };
const snooze = () => { try { localStorage.setItem(LATER_KEY, String(Date.now())); } catch {} };

const listeners = new Set();
export const onInstallChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const notify = () => listeners.forEach((fn) => { try { fn(); } catch {} });

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault(); deferred = e; notify();
  if (waiting) { waiting(); return; }
  maybeShow();
});
window.addEventListener("appinstalled", () => {
  deferred = null; installedNow = true; closeFloat(); notify();
  toast("Alhamdulillah, aplikasi sudah terpasang di HP", "ok");
});

const STEP_ANDROID = [
  ["⋮", "Ketuk tombol <b>titik tiga ⋮</b> di pojok <b>kanan atas</b> Chrome."],
  ["📲", "Pilih <b>“Tambahkan ke layar utama”</b> atau <b>“Instal aplikasi”</b>."],
  ["✅", "Ketuk <b>“Instal”</b> / <b>“Tambahkan”</b>. Ikon aplikasi muncul di layar HP."]
];
const STEP_IOS = [
  ["⬆️", "Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas) di bawah layar Safari."],
  ["➕", "Geser ke bawah, pilih <b>“Tambah ke Layar Utama”</b>."],
  ["✅", "Ketuk <b>“Tambah”</b> di pojok kanan atas."]
];
const STEP_INAPP = [
  ["⋮", "Ketuk tombol <b>titik tiga ⋮</b> di pojok kanan atas."],
  ["🌐", "Pilih <b>“Buka di Chrome”</b> (atau “Buka di browser”)."],
  ["📲", "Setelah terbuka di Chrome, ketuk tombol <b>Pasang</b> yang muncul."]
];

function stepsHtml() {
  const [title, steps] = isInApp ? ["Buka dulu di Chrome", STEP_INAPP] : isIOS ? ["Cara pasang di iPhone", STEP_IOS] : ["Cara pasang di HP Android", STEP_ANDROID];
  return `<h3 class="if-steps-t">${title}</h3><ol class="if-steps">${steps.map(([ico, t], i) => `<li><span class="if-num">${i + 1}</span><span class="if-ico" aria-hidden="true">${ico}</span><span>${t}</span></li>`).join("")}</ol>`;
}

/* Tekan tombol Pasang: pakai dialog bawaan bila ada, kalau tidak tampilkan panduan */
export async function doInstall() {
  if (!deferred && isAndroid && !isInApp) {
    /* Chrome kadang baru memberi izin pasang beberapa detik setelah halaman dibuka: tunggu sebentar */
    const btns = document.querySelectorAll(".if-go, [data-install]");
    btns.forEach((b) => { b.disabled = true; b.dataset.t = b.textContent; b.textContent = "⏳ Menyiapkan…"; });
    await new Promise((res) => { waiting = res; setTimeout(res, 4000); });
    waiting = null;
    btns.forEach((b) => { b.disabled = false; b.textContent = b.dataset.t; });
  }
  if (deferred) {
    const ev = deferred;
    deferred = null;
    ev.prompt();
    const r = await ev.userChoice.catch(() => ({}));
    if (r.outcome === "accepted") installedNow = true; else snooze();
    closeFloat(); notify();
    return;
  }
  showFloat(true);
}

function closeFloat() {
  const el = document.getElementById("installFloat");
  if (!el) return;
  el.classList.remove("show");
  setTimeout(() => el.remove(), 250);
}

function showFloat(guide = false) {
  if (isInstalled()) return;
  document.getElementById("installFloat")?.remove();
  const logo = document.querySelector(".brand img, .logo img")?.getAttribute("src") || "/icons/icon-192.png";
  const el = document.createElement("div");
  el.id = "installFloat";
  el.className = "install-float";
  if (deferred && !guide) {} else el.classList.add("guide");
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "false");
  el.setAttribute("aria-labelledby", "ifTitle");
  const canPrompt = !!deferred && !guide;
  el.innerHTML = `<div class="if-card">
      <button class="if-x" type="button" aria-label="Tutup">✕</button>
      <div class="if-head"><img src="${esc(logo)}" alt="" width="56" height="56"><div>
        <h2 id="ifTitle">Pasang Aplikasi di HP</h2>
        <p>Cukup ketuk ikon di layar HP, tanpa perlu buka Chrome. Tetap bisa dibaca saat sinyal lemah.</p></div></div>
      ${canPrompt ? "" : stepsHtml()}
      <div class="if-btns">
        ${canPrompt ? `<button class="btn if-go" type="button">📲 Pasang Sekarang</button>` : isAndroid ? `<a class="btn if-chrome" href="${esc(chromeIntent())}">🌐 Buka di Aplikasi Chrome</a><button class="btn outline if-ok" type="button">Baik, saya mengerti</button>` : `<button class="btn if-ok" type="button">Baik, saya mengerti</button>`}
        <button class="if-later" type="button">Nanti saja</button>
      </div></div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add("show"));
  el.querySelector(".if-x").onclick = () => { snooze(); closeFloat(); notify(); };
  el.querySelector(".if-later").onclick = () => { snooze(); closeFloat(); notify(); };
  el.querySelector(".if-go")?.addEventListener("click", doInstall);
  el.querySelector(".if-ok")?.addEventListener("click", () => { closeFloat(); });
  (el.querySelector(".if-go") || el.querySelector(".if-ok")).focus({ preventScroll: true });
}

/* Tampilkan otomatis sekali per kunjungan, bila belum terpasang & tidak sedang ditunda */
export function maybeShow() {
  if (shownThisVisit || isInstalled() || snoozed() || !isMobile) return;
  if (!deferred && !isIOS && !isInApp) return; // Android: tunggu Chrome siap (beforeinstallprompt)
  if (location.hash.startsWith("#/counter")) return; // jangan ganggu saat menghitung tawaf/sa'i
  shownThisVisit = true;
  setTimeout(() => { if (!isInstalled()) showFloat(); }, 2500);
}

/* Kartu kecil di Beranda (tetap ada walau jendela mengambang ditutup) */
export function installCardHtml() {
  if (isInstalled()) return "";
  if (!deferred && !isIOS && !isInApp && !isMobile) return "";
  return `<div class="card install"><div><h3>📲 Pasang di Layar HP</h3><p class="small muted">Buka lebih cepat tanpa browser, tetap bisa dibaca saat sinyal lemah.</p></div><button class="btn" type="button" data-install>Pasang</button></div>`;
}
