/* Info vaksin wajib umroh: meningitis (ACWY) & polio.
   Sumber: Kemenkes Saudi "Health Requirements and Recommendations for Travelers
   to Saudi Arabia for Umrah 1447H"; Kemenkes RI (kemkes.go.id). */
import { esc, pageHead } from "./utils.js";

const SUMBER = [
  ["Kemenkes Arab Saudi — Syarat Kesehatan Umrah 1447 H", "https://www.moh.gov.sa/en/HealthAwareness/Pilgrims-Health/Documents/Health-Regulations-Umrah-EN.pdf"],
  ["Kemenkes RI — Cara Akses Layanan Vaksin Meningitis", "https://www.kemkes.go.id/id/cara-akses-layanan-vaksin-meningitis"],
  ["Kemenkes RI — Sertifikat Vaksin di SATUSEHAT Mobile", "https://www.kemkes.go.id/eng/hore-sertifikat-vaksin-meningitis-bisa-diunduh-di-satusehat-mobile"]
];

const fmt = (d) => d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

function vaksin(app) {
  app.innerHTML = `${pageHead("Vaksin Umroh", "Meningitis & Polio — wajib dari Arab Saudi")}
    <div class="notice">💉 Jamaah dari Indonesia <b>wajib</b> vaksin <b>Meningitis</b> dan <b>Polio</b> sebelum berangkat umroh. Bawa sertifikatnya (Kartu Kuning / ICV).</div>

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
}

export const pages = { vaksin };
