/* Info vaksin wajib umroh: meningitis (ACWY) & polio.
   Sumber: Kemenkes Saudi "Health Requirements and Recommendations for Travelers
   to Saudi Arabia for Umrah 1447H"; Kemenkes RI (kemkes.go.id). */
import { esc, pageHead, toast, waLink, waNumber } from "./utils.js";
import { ctx, travelName } from "./data.js";
import { getToken } from "./profile.js";

const SUMBER = [
  ["Kemenkes Arab Saudi — Syarat Kesehatan Umrah 1447 H", "https://www.moh.gov.sa/en/HealthAwareness/Pilgrims-Health/Documents/Health-Regulations-Umrah-EN.pdf"],
  ["Kemenkes RI — Cara Akses Layanan Vaksin Meningitis", "https://www.kemkes.go.id/id/cara-akses-layanan-vaksin-meningitis"],
  ["Kemenkes RI — Sertifikat Vaksin di SATUSEHAT Mobile", "https://www.kemkes.go.id/eng/hore-sertifikat-vaksin-meningitis-bisa-diunduh-di-satusehat-mobile"]
];

const fmt = (d) => d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

function vaksin(app) {
  app.innerHTML = `${pageHead("Vaksin Umroh", "Meningitis & Polio — wajib dari Arab Saudi")}
    <div class="notice">💉 Jamaah dari Indonesia <b>wajib</b> vaksin <b>Meningitis</b> dan <b>Polio</b> sebelum berangkat umroh. Bawa sertifikatnya (Kartu Kuning / ICV).</div>
    <a class="btn primary block vk-cta" href="#/vaksin" id="vkKeDaftar">📝 Daftar Vaksin lewat Travel</a>

    <div class="card vk-card">
      <h3>🛡️ 1. Vaksin Meningitis (ACWY)</h3>
      <ul class="plain-list vk-list">
        <li>✅ <b>Wajib</b> untuk semua jamaah umroh.</li>
        <li>⏰ Disuntik <b>paling lambat 10 hari</b> sebelum tiba di Arab Saudi.</li>
        <li>📅 Masa berlaku: jenis <b>konjugasi</b> 5 tahun, jenis <b>polisakarida</b> 3 tahun.</li>
        <li>📝 Bila jenis vaksin tidak tertulis di sertifikat, dianggap berlaku <b>3 tahun</b> saja.</li>
        <li>👴 Untuk usia di atas 55 tahun, jenis konjugasi aman dan efektif.</li>
      </ul>
    </div>

    <div class="card vk-card">
      <h3>🛡️ 2. Vaksin Polio</h3>
      <ul class="plain-list vk-list">
        <li>✅ <b>Wajib</b> bagi semua jamaah dari Indonesia, berapa pun usianya dan walau pernah divaksin polio.</li>
        <li>💉 Minimal <b>1 dosis IPV</b> (polio suntik). Bila IPV tidak tersedia, boleh 1 dosis polio tetes (OPV tipe 2 / nOPV2).</li>
        <li>⏰ Usahakan <b>paling lambat 4 minggu</b> sebelum berangkat.</li>
      </ul>
    </div>


    <div class="card vk-card vk-daftar" id="daftar">
      <h3>📝 Daftar Vaksin lewat Travel</h3>
      <p class="small muted">Isi formulir ini, admin ${esc(travelName())} akan menghubungi Bapak/Ibu untuk jadwal & tempat vaksin.</p>
      <form id="vkForm" novalidate>
        <label class="vk-lbl">Nama lengkap (sesuai paspor)
          <input id="vfNama" maxlength="120" autocomplete="name" required></label>
        <label class="vk-lbl">No. HP / WhatsApp
          <input id="vfHp" type="tel" inputmode="tel" maxlength="20" autocomplete="tel" placeholder="08xxxxxxxxxx" required></label>
        <label class="vk-lbl">Vaksin yang diperlukan
          <select id="vfJenis">
            <option>Meningitis & Polio</option><option>Meningitis</option><option>Polio</option>
          </select></label>
        <label class="vk-lbl">Rencana tanggal vaksin (opsional)
          <input id="vfTgl" type="date"></label>
        <label class="vk-lbl">Kota domisili (opsional)
          <input id="vfKota" maxlength="80" placeholder="Contoh: Blitar"></label>
        <label class="vk-lbl">Catatan (opsional)
          <textarea id="vfCatatan" maxlength="500" rows="2" placeholder="Contoh: perlu didampingi, pakai kursi roda"></textarea></label>
        <button class="btn primary block" type="submit" id="vfKirim">📨 Kirim Pendaftaran</button>
      </form>
      <div id="vfHasil" aria-live="polite"></div>
    </div>

    <div class="card vk-card">
      <h3>🏥 Di Mana Vaksin?</h3>
      <ul class="plain-list vk-list">
        <li>🏢 Balai/UPT <b>Kekarantinaan Kesehatan</b> (dulu KKP) di kota Bapak/Ibu.</li>
        <li>🏥 Rumah sakit atau klinik yang melayani <b>vaksinasi internasional</b>.</li>
        <li>🪪 Bawa <b>paspor</b> (atau fotokopinya) dan KTP, karena nama di sertifikat harus sama dengan paspor.</li>
        <li>📞 Info Kemenkes: <a href="tel:1500567">1500-567</a></li>
      </ul>
    </div>

    <div class="card vk-card">
      <h3>📱 Sertifikat di HP (SATUSEHAT Mobile)</h3>
      <ol class="vk-steps">
        <li>Buka aplikasi <b>SATUSEHAT Mobile</b> versi terbaru.</li>
        <li>Pilih menu <b>Vaksin dan Imunisasi</b>.</li>
        <li>Pilih <b>Sertifikat Vaksin & Imunisasi</b>.</li>
        <li>Pilih nama, lalu <b>Non-COVID-19</b>.</li>
        <li>Pilih sertifikat, tekan <b>Unduh Sertifikat</b>.</li>
      </ol>
      <p class="small muted">Tetap bawa Kartu Kuning (ICV) fisik saat berangkat.</p>
    </div>

    <div class="card vk-card">
      <h3>🧮 Cek Masa Berlaku Vaksin Meningitis</h3>
      <label class="vk-lbl">Tanggal disuntik
        <input type="date" id="vkTgl" class="input"></label>
      <label class="vk-lbl">Jenis vaksin
        <select id="vkJenis" class="input">
          <option value="5">Konjugasi (berlaku 5 tahun)</option>
          <option value="3">Polisakarida / tidak tertulis (3 tahun)</option>
        </select></label>
      <label class="vk-lbl">Tanggal tiba di Saudi (opsional)
        <input type="date" id="vkTiba" class="input"></label>
      <div id="vkHasil" class="vk-hasil" aria-live="polite"></div>
    </div>

    <div class="card vk-card">
      <h3>ℹ️ Vaksin Lain yang Dianjurkan</h3>
      <ul class="plain-list vk-list">
        <li>🤧 <b>Influenza</b> musiman — dianjurkan.</li>
        <li>🦠 <b>COVID-19</b> — diminta untuk kelompok berisiko (usia di atas 65 tahun, hamil, penyakit kronis).</li>
        <li>💊 Konsultasikan dengan dokter bila Bapak/Ibu punya penyakit atau sedang hamil.</li>
      </ul>
    </div>

    <div class="card">
      <h3>📚 Sumber Resmi</h3>
      <ul class="plain-list dalil-list">${SUMBER.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul>
      <p class="small muted">Aturan bisa berubah. Pastikan kembali ke travel atau petugas kesehatan sebelum berangkat.</p>
    </div>`;

  const tgl = app.querySelector("#vkTgl"), jenis = app.querySelector("#vkJenis"), tiba = app.querySelector("#vkTiba"), out = app.querySelector("#vkHasil");
  const hitung = () => {
    if (!tgl.value) { out.innerHTML = `<p class="small muted">Isi tanggal disuntik untuk melihat masa berlaku.</p>`; return; }
    const t = new Date(tgl.value + "T00:00:00");
    const sampai = new Date(t); sampai.setFullYear(sampai.getFullYear() + Number(jenis.value));
    const minTiba = new Date(t); minTiba.setDate(minTiba.getDate() + 10);
    let html = `<p>📅 Berlaku sampai <b>${fmt(sampai)}</b></p><p>🛬 Paling cepat tiba di Saudi <b>${fmt(minTiba)}</b></p>`;
    if (tiba.value) {
      const a = new Date(tiba.value + "T00:00:00");
      if (a < minTiba) html += `<p class="vk-bad">❌ Terlalu dekat: vaksin harus minimal 10 hari sebelum tiba.</p>`;
      else if (a > sampai) html += `<p class="vk-bad">❌ Sudah kedaluwarsa saat tiba. Perlu vaksin ulang.</p>`;
      else html += `<p class="vk-ok">✅ Vaksin berlaku saat tiba di Saudi.</p>`;
    }
    out.innerHTML = html;
  };
  [tgl, jenis, tiba].forEach((el) => el.addEventListener("input", hitung));
  hitung();
  app.querySelector("#vkKeDaftar").addEventListener("click", (e) => { e.preventDefault(); app.querySelector("#daftar").scrollIntoView({ behavior: "smooth", block: "start" }); });
  setupDaftar(app);
}

function waText(d) {
  return `Assalamu'alaikum ${travelName()}, saya ingin daftar vaksin ${d.vaccine}.\nNama: ${d.name}\nNo. HP: ${d.phone}` +
    (d.date ? `\nRencana tanggal: ${fmt(new Date(d.date + "T00:00:00"))}` : "") + (d.city ? `\nKota: ${d.city}` : "") + (d.notes ? `\nCatatan: ${d.notes}` : "");
}

function setupDaftar(app) {
  const f = app.querySelector("#vkForm"), out = app.querySelector("#vfHasil"), btn = app.querySelector("#vfKirim");
  const tglIn = app.querySelector("#vfTgl");
  tglIn.min = new Date().toISOString().slice(0, 10);
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = {
      name: app.querySelector("#vfNama").value.trim(), phone: app.querySelector("#vfHp").value.trim(),
      vaccine: app.querySelector("#vfJenis").value, date: tglIn.value || null,
      city: app.querySelector("#vfKota").value.trim(), notes: app.querySelector("#vfCatatan").value.trim()
    };
    if (d.name.length < 3) { toast("Mohon isi nama lengkap.", "err"); app.querySelector("#vfNama").focus(); return; }
    if (!/^\+?[0-9][0-9 \-]{7,19}$/.test(d.phone) || d.phone.replace(/\D/g, "").length < 9) { toast("Nomor HP belum benar.", "err"); app.querySelector("#vfHp").focus(); return; }
    btn.disabled = true; btn.textContent = "⏳ Mengirim…";
    const wa = waNumber(ctx.settings && ctx.settings.whatsapp_number);
    const waBtn = wa ? `<a class="btn wa block" href="${esc(waLink(wa, waText(d)))}" target="_blank" rel="noopener">💬 Kabari Admin lewat WhatsApp</a>` : "";
    let ok = false, msg = "";
    if (ctx.demo) ok = true;
    else if (ctx.client) {
      try {
        const { error } = await ctx.client.rpc("vaksin_daftar", { p_slug: ctx.slug, p_name: d.name, p_phone: d.phone, p_vaccine: d.vaccine, p_date: d.date, p_city: d.city || null, p_notes: d.notes || null, p_token: getToken() });
        if (error) msg = error.message || ""; else ok = true;
      } catch (err) { msg = String(err && err.message || ""); }
    }
    btn.disabled = false; btn.textContent = "📨 Kirim Pendaftaran";
    if (ok) {
      f.reset();
      out.innerHTML = `<div class="notice ok">✅ Pendaftaran vaksin <b>${esc(d.vaccine)}</b> atas nama <b>${esc(d.name)}</b> sudah diterima admin. Admin akan menghubungi lewat nomor ${esc(d.phone)}.${ctx.demo ? " (mode demo)" : ""}</div>${waBtn}`;
    } else {
      const known = /Nama|Nomor|Tanggal|Terlalu|Travel|Jenis/.test(msg);
      out.innerHTML = `<div class="notice">⚠️ ${known ? esc(msg) : "Pendaftaran belum bisa dikirim lewat aplikasi."} ${wa ? "Silakan daftar lewat WhatsApp admin:" : ""}</div>${waBtn}`;
    }
    out.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}

export const pages = { vaksin };
