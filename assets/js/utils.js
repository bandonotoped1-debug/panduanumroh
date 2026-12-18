/* Utilitas bersama: format, keamanan URL, toast, sheet/dialog, cache ringan */

export const esc = (s) =>
  String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const rupiah = (n) =>
  n == null || n === "" ? "" : "Rp " + Number(n).toLocaleString("id-ID", { maximumFractionDigits: 0 });

export const tanggal = (d, opt) => {
  if (!d) return "";
  const dt = new Date(String(d).length === 10 ? d + "T00:00:00" : d);
  if (isNaN(dt)) return String(d);
  return dt.toLocaleDateString("id-ID", opt || { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};
export const tglPendek = (d) => tanggal(d, { day: "numeric", month: "short", year: "numeric" });

/** Hanya izinkan URL http(s) dari data DB (cegah javascript:) */
export const safeUrl = (u) => {
  if (!u) return "";
  try { const x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : ""; } catch { return ""; }
};

/** Nomor WA → format internasional tanpa + (62xxx) */
export const waNumber = (n) => {
  let d = String(n || "").replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  return d;
};
export const waLink = (num, text) => `https://wa.me/${waNumber(num)}${text ? "?text=" + encodeURIComponent(text) : ""}`;
export const routeUrl = (lat, lng, q) =>
  lat != null && lng != null && lat !== "" && lng !== ""
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(lat + "," + lng)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q || "")}`;

/* ---------- Toast ---------- */
export function toast(msg, type) {
  let wrap = document.querySelector(".toast-wrap");
  if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; wrap.setAttribute("aria-live", "polite"); document.body.appendChild(wrap); }
  const t = document.createElement("div");
  t.className = "toast " + (type || "");
  t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(() => t.remove(), 2800);
}

/* ---------- Cache ringan (hanya data publik, tidak sensitif) ---------- */
export const cache = {
  get(key) { try { return JSON.parse(localStorage.getItem("cache:" + key)); } catch { return null; } },
  set(key, val) { try { localStorage.setItem("cache:" + key, JSON.stringify({ t: Date.now(), v: val })); } catch {} },
  del(key) { localStorage.removeItem("cache:" + key); }
};
export const store = {
  get(key, def) { try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? def : v; } catch { return def; } },
  set(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
};

/* ---------- Sheet / dialog ---------- */
export function openSheet(title, html, opts = {}) {
  closeSheet();
  const bg = document.createElement("div");
  bg.className = "sheet-bg"; bg.id = "sheetBg";
  bg.innerHTML = `<div class="sheet ${opts.wide ? "wide" : ""}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="sheet-head"><h3>${esc(title)}</h3><button type="button" class="x-btn" aria-label="Tutup">✕</button></div>${html}</div>`;
  bg.addEventListener("click", (e) => { if (e.target === bg) closeSheet(); });
  bg.querySelector(".x-btn").onclick = closeSheet;
  document.body.appendChild(bg);
  document.body.classList.add("no-scroll");
  return bg.querySelector(".sheet");
}
export function closeSheet() {
  const s = document.getElementById("sheetBg");
  if (s) s.remove();
  document.body.classList.remove("no-scroll");
}
export function confirmSheet(title, msg, okText, onOk, danger = true) {
  const s = openSheet(title, `<p>${esc(msg)}</p><div class="btn-row"><button class="btn outline" data-no>Batal</button><button class="btn ${danger ? "danger-solid" : ""}" data-yes>${esc(okText)}</button></div>`);
  s.querySelector("[data-no]").onclick = closeSheet;
  s.querySelector("[data-yes]").onclick = () => { closeSheet(); onOk(); };
}
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

/* ---------- Status kosong / error / skeleton ---------- */
export const skeletonCards = (n = 3) =>
  Array.from({ length: n }, () => `<div class="card"><div class="skeleton" style="height:18px;width:60%"></div><div class="skeleton" style="height:14px;width:90%;margin-top:10px"></div><div class="skeleton" style="height:14px;width:75%;margin-top:8px"></div></div>`).join("");
export const emptyBox = (ico, text) => `<div class="empty"><div class="ico">${ico}</div><p>${text}</p></div>`;
export const errorBox = (msg) => emptyBox("📶", msg || "Data belum dapat dimuat. Periksa koneksi internet lalu coba lagi.");

export const initials = (name) =>
  (name || "PU").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

/** Isi elemen logo dengan gambar, fallback inisial bila kosong/gagal */
export function renderLogo(el, url, name) {
  if (!el) return;
  const u = safeUrl(url);
  el.innerHTML = `<img src="/assets/images/logo-default.svg" alt="" class="logo-def">`;
  if (!u) return;
  const img = new Image();
  img.alt = "Logo " + (name || ""); img.decoding = "async";
  img.onload = () => { el.innerHTML = ""; el.appendChild(img); };
  img.src = u;
}

export const debounce = (fn, ms = 200) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

/* ---------- Komponen halaman jamaah ---------- */
export const pageHead = (title, sub) =>
  `<button class="back-btn" data-back aria-label="Kembali ke halaman sebelumnya"><span aria-hidden="true">←</span> Kembali</button><div class="page-title"><h2>${title}</h2>${sub ? `<p class="muted">${sub}</p>` : ""}</div>`;

export const doaCard = (d) => `
  <article class="card doa">
    <div class="doa-head">
      <div>
        <h3 class="doa-title">${esc(d.title)}</h3>
        ${d.when ? `<div class="doa-when">🕘 ${esc(d.when)}</div>` : ""}
      </div>
      ${d.repeat ? `<span class="badge gold">${esc(d.repeat)}</span>` : ""}
    </div>
    ${d.ar ? `<p class="arab" lang="ar" dir="rtl">${esc(d.ar)}</p>` : ""}
    ${d.latin ? `<p class="latin">${esc(d.latin)}</p>` : ""}
    ${d.arti ? `<p class="arti"><b>Artinya:</b> ${esc(d.arti)}</p>` : ""}
    ${d.note ? `<div class="catatan">💡 ${esc(d.note)}</div>` : ""}
    ${d.source ? `<div class="sumber">📚 ${esc(d.source)}</div>` : ""}
  </article>`;
