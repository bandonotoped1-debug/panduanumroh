/* Itinerary perjalanan: timeline per tanggal (tanggal, jam, kegiatan, lokasi, catatan) */
import { esc, tanggal, skeletonCards, emptyBox, errorBox, pageHead } from "./utils.js";
import { loadInto } from "./data.js";

function itinerary(app) {
  app.innerHTML = `${pageHead("Itinerary Perjalanan", "Jadwal kegiatan rombongan")}<div id="list">${skeletonCards(3)}</div>`;
  const list = app.querySelector("#list");
  loadInto("itinerary", { order: [["activity_date", true], ["day_number", true], ["start_time", true], ["sort_order", true]] }, (rows) => {
    if (rows === null) { list.innerHTML = errorBox(); return; }
    if (!rows.length) { list.innerHTML = emptyBox("🗓️", "Jadwal perjalanan belum diumumkan travel."); return; }
    const groups = new Map();
    rows.forEach((r) => {
      const k = (r.activity_date || "") + "|" + (r.day_number || "");
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(r);
    });
    const today = new Date().toLocaleDateString("en-CA");
    list.innerHTML = `<div class="timeline">${[...groups.values()].map((items) => {
      const f = items[0];
      const isToday = f.activity_date === today;
      return `<section class="tl-day ${isToday ? "today" : ""}">
        <header class="tl-head">
          <span class="tl-badge">${f.day_number ? `<small>Hari</small><b>${esc(f.day_number)}</b>` : "<b>•</b>"}</span>
          <div><h3>${f.activity_date ? esc(tanggal(f.activity_date)) : "Hari ke-" + esc(f.day_number)}</h3>${isToday ? '<span class="badge gold">Hari ini</span>' : ""}</div>
        </header>
        ${items.map((it) => `<div class="tl-item">
          <div class="tl-time">${it.start_time ? esc(String(it.start_time).slice(0, 5)) : "—"}</div>
          <div class="tl-body"><b>${esc(it.title)}</b>
            ${it.location ? `<div class="small muted">📍 ${esc(it.location)}</div>` : ""}
            ${it.description ? `<div class="small">${esc(it.description)}</div>` : ""}
            ${it.notes ? `<div class="tl-note">📝 ${esc(it.notes)}</div>` : ""}
          </div></div>`).join("")}
      </section>`;
    }).join("")}</div>`;
    const t = list.querySelector(".tl-day.today");
    if (t) t.scrollIntoView({ block: "start" });
  });
}

export const pages = { itinerary };
