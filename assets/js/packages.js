/* Paket umroh: daftar, detail, dan pemesanan langsung via WhatsApp travel */
import { refCode } from "./affiliate.js";
import { esc, rupiah, tglPendek, safeUrl, waLink, waNumber, openSheet, skeletonCards, emptyBox, errorBox, pageHead, debounce } from "./utils.js";
import { ctx, loadInto, travelName } from "./data.js";

const facilities = (txt) => String(txt || "").split(/\n|;/).map((x) => x.trim()).filter(Boolean);
export const photo = (url, icon, cls = "card-photo") => {
  const u = safeUrl(url);
  return `<div class="${cls}">${u ? `<img src="${esc(u)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ""}<span aria-hidden="true">${icon}</span></div>`;
};

function orderText(p) {
  return [
    `Assalamu'alaikum ${travelName()},`,
    `Saya tertarik dengan paket *${p.name}*` + (p.departure_date ? ` (keberangkatan ${tglPendek(p.departure_date)})` : "") + (p.price ? `, harga ${rupiah(p.price)}` : "") + ".",
    "Mohon info ketersediaan kursi, persyaratan, dan cara pendaftarannya. Jazakumullahu khairan.",
    ...(refCode() ? [`Kode referensi: ${refCode()}`] : [])
  ].join("\n");
}

function detail(p) {
  const wa = waNumber(ctx.settings.whatsapp_number);
  openSheet(p.name, `
    ${photo(p.image_url, "🕋", "card-photo lg")}
    <div class="badges">
      ${p.duration_days ? `<span class="badge">⏱ ${esc(p.duration_days)} hari</span>` : ""}
      ${p.departure_date ? `<span class="badge gold">✈️ ${esc(tglPendek(p.departure_date))}</span>` : ""}
    </div>
    ${p.description ? `<p>${esc(p.description)}</p>` : ""}
    ${facilities(p.facilities).length ? `<h4>Fasilitas</h4><ul class="check-list">${facilities(p.facilities).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
    <div class="row-between total-row"><span>Harga</span><span class="price">${p.price ? esc(rupiah(p.price)) : "Hubungi kami"}</span></div>
    ${wa ? `<a class="btn wa block" href="${esc(waLink(wa, orderText(p)))}" target="_blank" rel="noopener">💬 Pesan via WhatsApp</a>` : `<div class="notice">Nomor WhatsApp travel belum diatur admin.</div>`}`, { wide: true });
}

function paket(app) {
  app.innerHTML = `${pageHead("Paket Umroh", "Pilih paket lalu pesan langsung via WhatsApp")}
    <div class="toolbar"><input type="search" class="search" id="pkSearch" placeholder="🔎 Cari paket…" aria-label="Cari paket">
      <select id="pkSort" class="select" aria-label="Urutkan"><option value="date">Keberangkatan terdekat</option><option value="price">Harga termurah</option><option value="price-desc">Harga tertinggi</option></select></div>
    <div id="list" class="grid-cards">${skeletonCards(3)}</div>`;
  const list = app.querySelector("#list");
  let all = [];
  const draw = () => {
    const q = app.querySelector("#pkSearch").value.toLowerCase().trim();
    const sort = app.querySelector("#pkSort").value;
    const rows = all.filter((p) => !q || [p.name, p.description, p.facilities].join(" ").toLowerCase().includes(q));
    rows.sort((a, b) => sort === "price" ? (a.price || 9e15) - (b.price || 9e15) : sort === "price-desc" ? (b.price || 0) - (a.price || 0) : String(a.departure_date || "9").localeCompare(String(b.departure_date || "9")));
    if (!rows.length) { list.innerHTML = emptyBox("🧳", all.length ? "Paket tidak ditemukan." : "Belum ada paket umroh yang ditawarkan."); return; }
    const wa = waNumber(ctx.settings.whatsapp_number);
    list.innerHTML = rows.map((p) => `
      <article class="card pkg">
        ${photo(p.image_url, "🕋")}
        <h3>${esc(p.name)}</h3>
        <div class="badges">
          ${p.duration_days ? `<span class="badge">⏱ ${esc(p.duration_days)} hari</span>` : ""}
          ${p.departure_date ? `<span class="badge gold">✈️ ${esc(tglPendek(p.departure_date))}</span>` : ""}
        </div>
        ${facilities(p.facilities).length ? `<ul class="check-list small">${facilities(p.facilities).slice(0, 3).map((f) => `<li>${esc(f)}</li>`).join("")}${facilities(p.facilities).length > 3 ? `<li class="muted">+${facilities(p.facilities).length - 3} fasilitas lain</li>` : ""}</ul>` : ""}
        <div class="price">${p.price ? esc(rupiah(p.price)) : "Hubungi kami"}</div>
        <div class="btn-row">
          <button class="btn outline" data-detail="${esc(p.id)}">Detail</button>
          ${wa ? `<a class="btn wa" href="${esc(waLink(wa, orderText(p)))}" target="_blank" rel="noopener">💬 Pesan</a>` : ""}
        </div>
      </article>`).join("");
    list.querySelectorAll("[data-detail]").forEach((b) => (b.onclick = () => detail(all.find((p) => String(p.id) === b.dataset.detail))));
  };
  app.querySelector("#pkSearch").addEventListener("input", debounce(draw, 150));
  app.querySelector("#pkSort").onchange = draw;
  loadInto("umrah_packages", { active: true, order: [["sort_order", true], ["departure_date", true]] }, (rows) => {
    if (rows === null) { list.innerHTML = errorBox(); return; }
    all = rows; draw();
  });
}

export const pages = { paket };
