/* Masuk Jamaah & Profil Saya.
   - Jamaah masuk sendiri dengan KODE AKSES (dari travel) + 4 DIGIT TERAKHIR nomor HP.
   - Database (RPC jamaah_login) memberi token sesi acak. HP hanya menyimpan token itu
     (localStorage bila "tetap masuk", selain itu sessionStorage). Data pribadi TIDAK
     disimpan di HP / cache: selalu diambil ulang lewat RPC jamaah_profile(token).
   - Data jamaah lain tidak pernah dapat dibaca: tabel jamaah tertutup untuk anon (RLS). */
import { esc, tglPendek, toast, waLink, waNumber, pageHead, rupiah } from "./utils.js";
import { ctx, travelName } from "./data.js";
import { DEMO } from "./demo-data.js";

const KEY = () => "jamaahToken:" + ctx.slug;
let me = null; // data profil hanya di memori halaman

export function getToken() {
  try { return localStorage.getItem(KEY()) || sessionStorage.getItem(KEY()); } catch { return null; }
}
function saveToken(tok, remember) {
  try {
    localStorage.removeItem(KEY()); sessionStorage.removeItem(KEY());
    (remember ? localStorage : sessionStorage).setItem(KEY(), tok);
  } catch {}
}
function clearToken() { try { localStorage.removeItem(KEY()); sessionStorage.removeItem(KEY()); } catch {} }

/* ---------- Mode demo (tanpa server) ---------- */
function demoProfile(tok) {
  const [, code, last4] = String(tok).split(":");
  const j = DEMO.jamaah.find((x) => x.access_code === code && String(x.phone).slice(-4) === last4);
  if (!j) return null;
  const p = DEMO.umrah_packages.find((x) => x.id === j.package_id) || {};
  return { full_name: j.full_name, phone_masked: "•".repeat(String(j.phone).length - 4) + String(j.phone).slice(-4), gender: j.gender,
    package_name: p.name, departure_date: p.departure_date, duration_days: p.duration_days, facilities: p.facilities,
    room_number: j.room_number || null, payment_status: j.payment_status, document_status: j.document_status, departure_status: j.departure_status,
    passport_name: j.passport_name || null, passport_masked: mask(j.passport_number), passport_expiry: j.passport_expiry || null,
    visa_status: j.visa_status || "Belum Diajukan", visa_masked: mask(j.visa_number), meningitis_vaccine_date: j.meningitis_vaccine_date || null,
    uniform_size: j.uniform_size || null, emergency_name: j.emergency_name || null, emergency_relation: j.emergency_relation || null };
}
function mask(v) { return v ? "•".repeat(Math.max(String(v).length - 4, 0)) + String(v).slice(-4) : null; }
/* Paspor harus berlaku minimal 6 bulan dari tanggal berangkat */
function pasporKurang(me) {
  if (!me.passport_expiry) return false;
  const base = new Date(me.departure_date || Date.now()); base.setMonth(base.getMonth() + 6);
  return new Date(me.passport_expiry) < base;
}

async function login(code, last4) {
  if (ctx.demo) {
    const tok = `demo:${code}:${last4}`;
    return demoProfile(tok) ? tok : null;
  }
  if (!ctx.client) throw new Error("offline");
  const { data, error } = await ctx.client.rpc("jamaah_login", { p_slug: ctx.slug, p_code: code, p_phone_last4: last4 });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return row && row.token ? row.token : null;
}

async function fetchProfile(tok) {
  if (ctx.demo || String(tok).startsWith("demo:")) return ctx.demo ? demoProfile(tok) : null;
  if (!ctx.client) throw new Error("offline");
  const { data, error } = await ctx.client.rpc("jamaah_profile", { p_token: tok });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  if (row && row.travel_slug && row.travel_slug !== ctx.slug) return null;
  return row || null;
}

async function logout() {
  const tok = getToken();
  clearToken(); me = null;
  if (tok && !ctx.demo && ctx.client && !String(tok).startsWith("demo:")) {
    try { await ctx.client.rpc("jamaah_logout", { p_token: tok }); } catch {}
  }
}

/** Untuk beranda: nama jamaah yang sedang masuk (atau null) */
export async function currentJamaah() {
  if (me) return me;
  const tok = getToken();
  if (!tok) return null;
  try { me = await fetchProfile(tok); if (!me) clearToken(); } catch { return null; }
  return me;
}

const statusBadge = (v) => {
  const s = String(v || "-").toLowerCase();
  const cls = /lunas|lengkap|siap|berangkat|selesai|terbit/.test(s) && !/belum/.test(s) ? "ok" : /belum|batal|ditolak/.test(s) ? "danger" : "warn";
  return `<span class="badge ${cls}">${esc(v || "-")}</span>`;
};
const STATUS_TIP = {
  "Belum Bayar": "Silakan hubungi travel untuk pembayaran.", DP: "Uang muka sudah diterima.", Cicilan: "Pembayaran sedang dicicil.", Lunas: "Pembayaran sudah lunas. Alhamdulillah.",
  "Belum Lengkap": "Masih ada dokumen yang perlu diserahkan.", Sebagian: "Sebagian dokumen sudah diterima.", Lengkap: "Semua dokumen sudah lengkap.",
  Terdaftar: "Anda sudah terdaftar sebagai jamaah.", "Siap Berangkat": "Persiapan selesai, tinggal menunggu hari keberangkatan.", Berangkat: "Semoga perjalanan lancar dan umroh diterima.", Selesai: "Umroh telah selesai. Semoga mabrur.", Batal: "Hubungi travel untuk informasi lebih lanjut."
};

function profil(app) {
  const wa = waNumber(ctx.settings.whatsapp_number);
  app.innerHTML = `${pageHead("Profil Jamaah", "Masuk untuk melihat data Anda yang diisi oleh travel")}<div class="grid-lg-2"><div id="meBox"></div>
    <div>
      <div class="card"><h3>🔒 Aman & Pribadi</h3><p class="small muted">Hanya Anda yang bisa melihat data ini, dengan kode akses pribadi dan nomor HP Anda. Data jamaah lain tidak bisa dibuka. HP ini hanya menyimpan tanda masuk, bukan data pribadi Anda.</p></div>
      <a class="link-card" href="#/kontak"><span class="lc-ico">☎️</span><span class="lc-txt"><b>Lupa kode akses?</b><small>Tanyakan ke ${esc(travelName())}</small></span><span class="chev">›</span></a>
      <a class="link-card" href="#/sholat"><span class="lc-ico">⚙️</span><span class="lc-txt"><b>Atur Selisih Waktu Sholat</b><small>WIB / WITA / WIT</small></span><span class="chev">›</span></a>
    </div></div>`;
  const box = app.querySelector("#meBox");
  const token = ctx.routeToken;

  const drawForm = () => {
    box.innerHTML = `<form class="card login-jamaah" id="meForm" novalidate>
      <h3>🪪 Masuk Jamaah</h3>
      <p class="muted">Kode akses diberikan oleh travel saat pendaftaran.</p>
      ${ctx.demo ? `<div class="notice info">Mode demo: coba kode <b>DEMO1234</b> dan 4 digit <b>1111</b>.</div>` : ""}
      <div class="field"><label for="meCode">1. Kode akses jamaah</label><input id="meCode" class="big-input" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" placeholder="contoh: A7K2Q9XM" required></div>
      <div class="field"><label for="mePhone">2. 4 angka terakhir nomor HP Anda</label><input id="mePhone" class="big-input" inputmode="numeric" maxlength="4" placeholder="contoh: 1234" required></div>
      <label class="check-row"><input type="checkbox" id="meRemember" checked> <span>Tetap masuk di HP ini<br><small class="muted">Tidak perlu mengetik ulang setiap membuka aplikasi</small></span></label>
      <button class="btn block big-btn" type="submit" id="meBtn">Masuk</button>
    </form>`;
    const phone = box.querySelector("#mePhone");
    phone.addEventListener("input", () => { phone.value = phone.value.replace(/\D/g, "").slice(0, 4); });
    box.querySelector("#meForm").onsubmit = async (e) => {
      e.preventDefault();
      const code = box.querySelector("#meCode").value.replace(/\s/g, "").toUpperCase();
      const last4 = phone.value.trim();
      if (code.length < 6) return toast("Kode akses minimal 6 huruf/angka", "err");
      if (!/^\d{4}$/.test(last4)) return toast("Masukkan tepat 4 angka terakhir nomor HP", "err");
      const btn = box.querySelector("#meBtn");
      btn.disabled = true; btn.textContent = "⏳ Memeriksa…";
      try {
        const tok = await login(code, last4);
        if (!tok) { toast("Kode akses atau nomor HP tidak cocok. Periksa lagi.", "err"); btn.disabled = false; btn.textContent = "Masuk"; return; }
        saveToken(tok, box.querySelector("#meRemember").checked);
        me = await fetchProfile(tok);
        if (token !== ctx.routeToken) return;
        toast("Berhasil masuk. Assalamu'alaikum!", "ok");
        draw();
      } catch (err) {
        console.warn(err);
        const msg = /TERKUNCI/.test(err.message || "") ? "Terlalu banyak percobaan salah. Coba lagi 15 menit lagi."
          : err.message === "offline" ? "Tidak dapat terhubung ke server. Periksa internet." : "Gagal masuk. Coba lagi.";
        toast(msg, "err");
        btn.disabled = false; btn.textContent = "Masuk";
      }
    };
  };

  const draw = () => {
    if (!me) return drawForm();
    const row = (label, val) => `<dt>${label}</dt><dd>${val}</dd>`;
    box.innerHTML = `<div class="card me-card">
      <div class="row-start"><span class="avatar">${esc((me.full_name || "?").trim().charAt(0).toUpperCase())}</span>
        <div><p class="small muted">Assalamu'alaikum,</p><h3>${esc(me.full_name)}</h3></div></div>
      <h4 class="me-sub">🕋 Paket Umroh</h4>
      <dl class="kv">
        ${row("Paket", esc(me.package_name || "Belum ditentukan"))}
        ${me.departure_date ? row("Berangkat", `<b>${esc(tglPendek(me.departure_date))}</b>`) : ""}
        ${me.duration_days ? row("Lama", `${esc(me.duration_days)} hari`) : ""}
        ${me.room_number ? row("No. kamar", `<b class="big-num">${esc(me.room_number)}</b>`) : ""}
      </dl>
      ${me.facilities ? `<details class="more-box"><summary>Fasilitas paket</summary><p>${esc(me.facilities)}</p></details>` : ""}
      <h4 class="me-sub">📋 Status</h4>
      <ul class="status-list">
        ${[["💳 Pembayaran", me.payment_status], ["📄 Dokumen", me.document_status], ["✈️ Keberangkatan", me.departure_status]].map(([l, v]) => `
          <li><div class="st-head"><span>${l}</span>${statusBadge(v)}</div>${STATUS_TIP[v] ? `<small class="muted">${esc(STATUS_TIP[v])}</small>` : ""}</li>`).join("")}
      </ul>
      <h4 class="me-sub">🛂 Paspor & Visa</h4>
      <dl class="kv">
        ${row("Nama di paspor", esc(me.passport_name || "Belum diisi travel"))}
        ${row("No. paspor", me.passport_masked ? esc(me.passport_masked) : "Belum diisi")}
        ${me.passport_expiry ? row("Berlaku sampai", `<b>${esc(tglPendek(me.passport_expiry))}</b>`) : ""}
        ${row("Status visa", statusBadge(me.visa_status || "Belum Diajukan"))}
        ${me.visa_masked ? row("No. visa", esc(me.visa_masked)) : ""}
        ${row("Vaksin meningitis", me.meningitis_vaccine_date ? esc(tglPendek(me.meningitis_vaccine_date)) : "Belum tercatat")}
        ${me.uniform_size ? row("Ukuran seragam", esc(me.uniform_size)) : ""}
      </dl>
      ${pasporKurang(me) ? `<div class="notice err">⚠️ Masa berlaku paspor Anda kurang dari 6 bulan dari tanggal berangkat. Segera hubungi travel untuk perpanjangan.</div>` : ""}
      ${me.emergency_name ? `<h4 class="me-sub">☎️ Kontak Darurat</h4><dl class="kv">${row("Nama", esc(me.emergency_name))}${me.emergency_relation ? row("Hubungan", esc(me.emergency_relation)) : ""}</dl>` : ""}
      <dl class="kv">
        ${me.phone_masked ? row("No. HP", esc(me.phone_masked)) : ""}
        ${me.gender ? row("Jenis kelamin", me.gender === "L" ? "Laki-laki" : "Perempuan") : ""}
      </dl>
      <p class="small muted">Ada data yang salah? Hubungi travel untuk memperbaikinya.</p>
      <div class="btn-row">
        ${wa ? `<a class="btn wa" href="${esc(waLink(wa, `Assalamu'alaikum ${travelName()}, saya ${me.full_name}. Saya ingin bertanya tentang data keberangkatan saya.`))}" target="_blank" rel="noopener">💬 Tanya Travel</a>` : ""}
        <button class="btn outline" id="meRefresh">🔄 Perbarui</button>
        <button class="btn outline danger" id="meOut">Keluar</button>
      </div></div>`;
    box.querySelector("#meOut").onclick = async () => { await logout(); draw(); toast("Anda sudah keluar", "ok"); };
    box.querySelector("#meRefresh").onclick = () => load(true);
  };

  const load = async (manual) => {
    const tok = getToken();
    if (!tok) { me = null; return draw(); }
    box.innerHTML = `<div class="card"><p class="muted center">⏳ Memuat data Anda…</p></div>`;
    try {
      const p = await fetchProfile(tok);
      if (token !== ctx.routeToken) return;
      if (!p) { clearToken(); me = null; toast("Sesi berakhir. Silakan masuk lagi.", "err"); return draw(); }
      me = p; draw();
      if (manual) toast("Data sudah diperbarui", "ok");
    } catch (err) {
      console.warn(err);
      if (token !== ctx.routeToken) return;
      box.innerHTML = `<div class="card"><p>Tidak dapat memuat data. Periksa koneksi internet.</p><div class="btn-row"><button class="btn" id="meRetry">Coba Lagi</button><button class="btn outline" id="meOut2">Keluar</button></div></div>`;
      box.querySelector("#meRetry").onclick = () => load();
      box.querySelector("#meOut2").onclick = async () => { await logout(); draw(); };
    }
  };
  load();
}

export const pages = { profil };
