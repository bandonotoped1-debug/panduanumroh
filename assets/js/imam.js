/* Jadwal imam & sholat tarawih di Masjidil Haram (Makkah) dan Masjid Nabawi (Madinah).
   Isi jadwal diatur admin (tabel imam_schedule), karena jadwal resmi diumumkan
   pengelola Dua Masjid Suci menjelang/selama Ramadhan. */
import { esc, pageHead, tglPendek, emptyBox, errorBox, skeletonCards } from "./utils.js";
import { loadInto } from "./data.js";
import { saudiNow } from "./prayer.js";

const ORDER = ["Subuh", "Dzuhur", "Ashar", "Maghrib", "Isya", "Tarawih", "Qiyamul Lail", "Jumat"];
const ICO = { Subuh: "🌅", Dzuhur: "☀️", Ashar: "🌤️", Maghrib: "🌇", Isya: "🌙", Tarawih: "🕌", "Qiyamul Lail": "✨", Jumat: "📿" };
const MASJID = { Makkah: "Masjidil Haram", Madinah: "Masjid Nabawi" };

const today = () => { const n = saudiNow(); return `${n.y}-${String(n.m).padStart(2, "0")}-${String(n.d).padStart(2, "0")}`; };
const hari = (d) => { try { return new Date(d + "T00:00:00").toLocaleDateString("id-ID", { weekday: "long" }); } catch { return ""; } };

function imam(app, sub) {
  const city = sub === "Madinah" ? "Madinah" : "Makkah";
  app.innerHTML = `${pageHead("Jadwal Imam & Tarawih", "Masjidil Haram & Masjid Nabawi")}
    <div class="seg" role="tablist">${["Makkah", "Madinah"].map((k) => `<a class="seg-btn ${k === city ? "active" : ""}" role="tab" aria-selected="${k === city}" href="#/imam/${k}">${k === "Makkah" ? "🕋" : "🕌"} ${k}</a>`).join("")}</div>
    <div id="imWrap">${skeletonCards(2)}</div>
    <div class="card">
      <h3>🌙 Tentang Sholat Tarawih</h3>
      <ul class="plain-list dalil-list">
        <li>“Barangsiapa sholat malam di bulan Ramadhan karena iman dan mengharap pahala, diampuni dosa-dosanya yang telah lalu.” — HR. Al-Bukhari no. 37 & Muslim no. 759</li>
        <li>“Barangsiapa sholat (malam) bersama imam sampai imam selesai, ditulis baginya pahala sholat semalam penuh.” — HR. Abu Dawud no. 1375, At-Tirmidzi no. 806 & An-Nasa'i no. 1364</li>
      </ul>
      <p class="small muted">Di ${MASJID[city]}, tarawih dimulai setelah sholat Isya. Pada 10 malam terakhir Ramadhan biasanya ditambah Qiyamul Lail di sepertiga malam terakhir. Datanglah lebih awal karena masjid sangat penuh.</p>
    </div>`;
  const el = app.querySelector("#imWrap");
  loadInto("imam_schedule", { active: true, order: [["pray_date", true], ["sort_order", true]] }, (rows) => {
    if (rows === null) { el.innerHTML = errorBox(); return; }
    const list = rows.filter((r) => r.city === city);
    if (!list.length) {
      el.innerHTML = emptyBox("🕌", `Jadwal imam di ${MASJID[city]} belum diisi travel. Jadwal resmi biasanya diumumkan menjelang Ramadhan; travel akan memperbaruinya di sini.`);
      return;
    }
    const byDate = new Map();
    list.forEach((r) => { const k = r.pray_date || "-"; if (!byDate.has(k)) byDate.set(k, []); byDate.get(k).push(r); });
    const t = today();
    const card = ([d, items]) => {
      items.sort((a, b) => ORDER.indexOf(a.prayer) - ORDER.indexOf(b.prayer) || (a.sort_order || 0) - (b.sort_order || 0));
      const isToday = d === t, past = d !== "-" && d < t;
      const night = items.find((x) => x.night_no)?.night_no;
      return `<article class="card imam-day${isToday ? " today" : ""}${past ? " past" : ""}" data-d="${esc(d)}">
        <div class="imam-date"><b>${d === "-" ? "Tanpa tanggal" : `${esc(hari(d))}, ${esc(tglPendek(d))}`}</b>${night ? `<span class="badge gold">Malam ke-${esc(night)} Ramadhan</span>` : ""}${isToday ? `<span class="badge ok">Hari ini</span>` : ""}</div>
        <ul class="imam-list">${items.map((r) => `
          <li><span class="im-ico" aria-hidden="true">${ICO[r.prayer] || "🕌"}</span>
            <span class="im-txt"><small>${esc(r.prayer)}</small><b>${esc(r.imam_name)}</b>${r.notes ? `<em>${esc(r.notes)}</em>` : ""}</span></li>`).join("")}
        </ul></article>`;
    };
    const all = [...byDate];
    const past = all.filter(([d]) => d !== "-" && d < t), next = all.filter(([d]) => !(d !== "-" && d < t));
    el.innerHTML = (next.length ? next.map(card).join("") : emptyBox("✅", "Semua jadwal yang diisi sudah lewat."))
      + (past.length ? `<details class="more-box"><summary>Lihat jadwal yang sudah lewat (${past.length} hari)</summary>${past.map(card).join("")}</details>` : "");
  });
}

export const pages = { imam };
