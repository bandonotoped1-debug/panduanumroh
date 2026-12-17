/* Profil / Data Jamaah (Saya).
   Data jamaah TIDAK pernah dibaca langsung oleh pengunjung anonim. Jamaah memasukkan
   kode akses pribadi (dari travel) + 4 digit terakhir nomor HP, lalu fungsi RPC
   `jamaah_lookup` di database mengembalikan data milik dirinya saja.
   Hasil hanya disimpan di memori halaman (tidak di localStorage / cache). */
import { esc, tglPendek, toast, waLink, waNumber, pageHead } from "./utils.js";
import { ctx, travelName } from "./data.js";
import { DEMO } from "./demo-data.js";

let me = null; // hanya di memori

async function lookup(code, last4) {
  if (ctx.demo) {
    const j = DEMO.jamaah.find((x) => x.access_code === code && String(x.phone).slice(-4) === last4);
    if (!j) return null;
    const p = DEMO.umrah_packages.find((x) => x.id === j.package_id) || {};
    return { full_name: j.full_name, package_name: p.name, departure_date: p.departure_date, payment_status: j.payment_status, document_status: j.document_status, departure_status: j.departure_status, room_number: j.room_number || null };
  }
  if (!ctx.client) throw new Error("offline");
  const { data, error } = await ctx.client.rpc("jamaah_lookup", { p_slug: ctx.slug, p_code: code, p_phone_last4: last4 });
  if (error) throw error;
  return Array.isArray(data) ? data[0] || null : data;
}

const statusBadge = (v) => {
  const s = String(v || "-").toLowerCase();
  const cls = /lunas|lengkap|siap|berangkat|selesai/.test(s) && !/belum/.test(s) ? "ok" : /belum|batal/.test(s) ? "danger" : "warn";
  return `<span class="badge ${cls}">${esc(v || "-")}</span>`;
};

function profil(app) {
  const wa = waNumber(ctx.settings.whatsapp_number);
  app.innerHTML = `${pageHead("Data Jamaah (Saya)", "Hanya menampilkan data milik Anda sendiri")}<div class="grid-lg-2"><div id="meBox"></div>
    <div>
      <div class="card"><h3>🔒 Privasi</h3><p class="small muted">Data hanya ditampilkan setelah kode akses dan 4 digit terakhir nomor HP cocok. Data tidak disimpan di HP ini; tutup halaman atau tekan <b>Keluar</b> untuk menghapusnya dari layar.</p></div>
      <a class="link-card" href="#/kontak"><span class="lc-ico">☎️</span><span class="lc-txt"><b>Hubungi ${esc(travelName())}</b><small>Lupa kode akses? Tanyakan ke travel</small></span><span class="chev">›</span></a>
      <a class="link-card" href="#/sholat"><span class="lc-ico">⚙️</span><span class="lc-txt"><b>Atur Selisih Waktu Sholat</b><small>WIB / WITA / WIT</small></span><span class="chev">›</span></a>
    </div></div>`;
  const box = app.querySelector("#meBox");
  const drawForm = () => {
    box.innerHTML = `<form class="card" id="meForm" novalidate>
      <h3>🪪 Lihat Data Saya</h3>
      ${ctx.demo ? `<div class="notice info">Mode demo: coba kode <b>DEMO1234</b> dan 4 digit <b>1111</b>.</div>` : ""}
      <div class="field"><label for="meCode">Kode akses jamaah</label><input id="meCode" autocomplete="off" autocapitalize="characters" maxlength="16" placeholder="mis. A7K2Q9XM" required></div>
      <div class="field"><label for="mePhone">4 digit terakhir nomor HP terdaftar</label><input id="mePhone" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="mis. 1234" required></div>
      <button class="btn block" type="submit" id="meBtn">Tampilkan Data Saya</button>
    </form>`;
    box.querySelector("#meForm").onsubmit = async (e) => {
      e.preventDefault();
      const code = box.querySelector("#meCode").value.trim().toUpperCase();
      const last4 = box.querySelector("#mePhone").value.trim();
      if (code.length < 6) return toast("Kode akses minimal 6 karakter", "err");
      if (!/^\d{4}$/.test(last4)) return toast("Masukkan tepat 4 digit angka", "err");
      const btn = box.querySelector("#meBtn");
      btn.disabled = true; btn.textContent = "⏳ Memeriksa…";
      try {
        me = await lookup(code, last4);
        if (!me) toast("Data tidak ditemukan. Periksa kode akses & nomor HP.", "err");
        draw();
      } catch (err) {
        console.warn(err);
        toast(err.message === "offline" ? "Tidak dapat terhubung ke server. Periksa internet." : "Gagal memeriksa data. Coba lagi.", "err");
        btn.disabled = false; btn.textContent = "Tampilkan Data Saya";
      }
    };
  };
  const draw = () => {
    if (!me) return drawForm();
    box.innerHTML = `<div class="card me-card">
      <div class="row-start"><span class="avatar">${esc((me.full_name || "?").trim().charAt(0).toUpperCase())}</span>
        <div><h3>${esc(me.full_name)}</h3><p class="small muted">${esc(me.package_name || "Paket belum ditentukan")}${me.departure_date ? " • berangkat " + esc(tglPendek(me.departure_date)) : ""}</p></div></div>
      <dl class="kv">
        <dt>Pembayaran</dt><dd>${statusBadge(me.payment_status)}</dd>
        <dt>Dokumen</dt><dd>${statusBadge(me.document_status)}</dd>
        <dt>Keberangkatan</dt><dd>${statusBadge(me.departure_status)}</dd>
        ${me.room_number ? `<dt>No. kamar</dt><dd><b>${esc(me.room_number)}</b></dd>` : ""}
      </dl>
      <div class="btn-row">
        ${wa ? `<a class="btn wa" href="${esc(waLink(wa, `Assalamu'alaikum ${travelName()}, saya ${me.full_name}. Saya ingin bertanya tentang data keberangkatan saya.`))}" target="_blank" rel="noopener">💬 Tanya Travel</a>` : ""}
        <button class="btn outline" id="meOut">Keluar</button>
      </div></div>`;
    box.querySelector("#meOut").onclick = () => { me = null; draw(); toast("Data dihapus dari layar", "ok"); };
  };
  draw();
}

export const pages = { profil };
