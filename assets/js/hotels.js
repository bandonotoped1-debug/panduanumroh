/* Hotel & lokasi (dipisah Makkah / Madinah), pin darurat/titik kumpul (localStorage "pins"),
   peta interaktif Leaflet (dimuat hanya saat dibuka), dan tempat bersejarah. */
import { esc, safeUrl, routeUrl, toast, store, openSheet, closeSheet, confirmSheet, skeletonCards, emptyBox, errorBox, pageHead } from "./utils.js";
import { ctx, loadInto, fetchPublic, cachedRows, onLeave } from "./data.js";
import { CONTENT } from "./content-default.js";

const CITIES = ["Makkah", "Madinah"];
const CITY_VIEW = { Makkah: [21.4225, 39.8262], Madinah: [24.4672, 39.6111], Jeddah: [21.55, 39.15], Thaif: [21.35, 40.41] };
/* Tab kota untuk tempat & peta (hotel tetap Makkah/Madinah) */
const PLACE_CITIES = ["Makkah", "Madinah", "Jeddah", "Thaif"];
const CITY_ICON = { Makkah: "🕋", Madinah: "🕌", Jeddah: "🌊", Thaif: "⛰️" };
/* Kode sematan Google Maps (https://www.google.com/maps/embed?pb=…) → tampilkan peta Google aslinya */
function embedInfo(u) {
  const src = safeUrl(u);
  if (!src || !/^https:\/\/www\.google\.com\/maps\/embed\?pb=/.test(src)) return null;
  const ftid = (src.match(/!1s(0x[0-9a-f]+(?:%3A|:)0x[0-9a-f]+)/i) || [])[1];
  let name = "";
  const nm = src.match(/!1s0x[^!]+!2([sz])([^!&]+)/);
  const n1 = nm && nm[1] === "s" ? nm.slice(1) : null, n2 = nm && nm[1] === "z" ? nm.slice(1) : null;
  try {
    if (n1) name = decodeURIComponent(n1[1]);
    else if (n2) name = new TextDecoder().decode(Uint8Array.from(atob(n2[1].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
  } catch { name = ""; }
  const open = ftid ? `https://www.google.com/maps?ftid=${decodeURIComponent(ftid)}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;
  return { src, name, open };
}
const hasCoord = (h) => h.latitude != null && h.longitude != null && h.latitude !== "" && h.longitude !== "";
const distKm = (a, b) => {
  const R = 6371, dLat = ((b[0] - a[0]) * Math.PI) / 180, dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};
const cityOf = (h) => {
  const c = String(h.city || "").toLowerCase();
  if (c.includes("madin")) return "Madinah";
  if (c.includes("makk") || c.includes("mekk")) return "Makkah";
  if (hasCoord(h)) return distKm(CITY_VIEW.Madinah, [Number(h.latitude), Number(h.longitude)]) < 60 ? "Madinah" : "Makkah";
  return "Makkah";
};

/* ---------- Pin darurat / titik kumpul ---------- */
const loadPins = () => store.get("pins", []);
const savePins = (p) => store.set("pins", p);
const fmtTime = (t) => new Date(t).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

function renderPins(el) {
  const pins = loadPins();
  el.innerHTML = pins.length
    ? pins.map((p) => `<div class="list-item center-y">
        <div class="grow"><h4>📍 ${esc(p.name)}</h4><p class="muted small">${esc(fmtTime(p.time))} • akurasi ±${Math.round(p.acc || 0)} m</p></div>
        <a class="btn sm" href="${esc(routeUrl(p.lat, p.lng))}" target="_blank" rel="noopener">🧭 Rute</a>
        <button class="btn sm danger" data-delpin="${esc(p.id)}" aria-label="Hapus pin ${esc(p.name)}">🗑</button></div>`).join("")
    : `<p class="small muted">Belum ada pin tersimpan.</p>`;
  el.querySelectorAll("[data-delpin]").forEach((b) => (b.onclick = () =>
    confirmSheet("Hapus pin ini?", "Lokasi yang tersimpan akan dihapus dari HP ini.", "Hapus", () => {
      savePins(loadPins().filter((p) => String(p.id) !== b.dataset.delpin)); renderPins(el); toast("Pin dihapus", "ok");
    })));
}

function savePinNow(btn, onSaved) {
  if (!navigator.geolocation) return toast("HP tidak mendukung GPS", "err");
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = "⏳ Mengambil lokasi…";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      btn.disabled = false; btn.textContent = label;
      const sheet = openSheet("Beri nama pin", `
        <div class="field"><label for="pinName">Nama lokasi</label><input id="pinName" maxlength="60" placeholder="mis. Titik kumpul Gate 79" value="Titik kumpul"></div>
        <button class="btn block" id="pinOk">💾 Simpan Pin</button>`);
      sheet.querySelector("#pinOk").onclick = () => {
        const pins = loadPins();
        pins.unshift({ id: Date.now(), name: sheet.querySelector("#pinName").value.trim() || "Pin", lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy, time: Date.now() });
        savePins(pins.slice(0, 20)); closeSheet(); onSaved(); toast("Lokasi tersimpan di HP ini", "ok");
      };
    },
    (err) => { btn.disabled = false; btn.textContent = label; toast(err.code === 1 ? "Izin lokasi ditolak. Aktifkan di pengaturan HP." : "Gagal mengambil lokasi, coba lagi.", "err"); },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
  );
}

/* ---------- Halaman Hotel ---------- */
function hotel(app, sub) {
  const city = CITIES.includes(sub) ? sub : store.get("hotelCity", "Makkah");
  store.set("hotelCity", city);
  app.innerHTML = `${pageHead("Hotel & Peta Lokasi", "Alamat, patokan, rute, dan titik kumpul")}
    <div class="seg">${CITIES.map((c) => `<a class="seg-btn ${c === city ? "active" : ""}" href="#/hotel/${c}">${c === "Madinah" ? "🕌" : "🕋"} ${c}</a>`).join("")}</div>
    <div class="grid-lg-2">
      <div id="list">${skeletonCards(2)}</div>
      <div>
        <div class="card pin-card">
          <h3>📌 Pin Darurat / Titik Kumpul</h3>
          <p class="small muted">Simpan lokasi Anda (mis. pintu masjid, titik kumpul rombongan) agar mudah kembali. Hanya tersimpan di HP ini.</p>
          <button class="btn gold block" id="savePin">📍 Simpan Lokasi Saya Sekarang</button>
          <div id="pinList"></div>
        </div>
        <a class="link-card" href="#/peta/${city}"><span class="lc-ico">🧭</span><span class="lc-txt"><b>Peta Interaktif ${city}</b><small>Hotel, tempat penting & pin Anda</small></span><span class="chev">›</span></a>
      </div>
    </div>`;
  const pinEl = app.querySelector("#pinList");
  renderPins(pinEl);
  app.querySelector("#savePin").onclick = (e) => savePinNow(e.currentTarget, () => renderPins(pinEl));
  const list = app.querySelector("#list");
  loadInto("hotels", { order: [["sort_order", true], ["name", true]] }, (rows) => {
    if (rows === null) { list.innerHTML = errorBox(); return; }
    const shown = rows.filter((h) => cityOf(h) === city);
    if (!shown.length) { list.innerHTML = emptyBox("🏨", `Data hotel di ${city} belum tersedia.`); return; }
    list.innerHTML = shown.map((h) => {
      const emb = embedInfo(h.maps_url);
      const maps = emb ? emb.open : safeUrl(h.maps_url) || (hasCoord(h) ? `https://www.google.com/maps/search/?api=1&query=${h.latitude},${h.longitude}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.name + " " + (h.address || city))}`);
      const dest = emb && emb.name ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(emb.name + ", " + city)}` : hasCoord(h) ? routeUrl(h.latitude, h.longitude) : routeUrl(null, null, h.name + " " + (h.address || city));
      return `<article class="card hotel">
        <div class="row-between top"><h3>🏨 ${esc(h.name)}</h3><span class="badge">${esc(city)}</span></div>
        ${h.address ? `<p class="muted small">📮 ${esc(h.address)}</p>` : ""}
        ${h.landmark ? `<p><b>Patokan:</b> ${esc(h.landmark)}</p>` : ""}
        ${h.notes ? `<p class="small">📝 ${esc(h.notes)}</p>` : ""}
        ${emb ? `<div class="gmap-embed"><iframe src="${esc(emb.src)}" title="Peta Google ${esc(h.name)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>` : ""}
        <div class="btn-row">
          <a class="btn" href="${esc(maps)}" target="_blank" rel="noopener">🗺️ Google Maps</a>
          <a class="btn outline" href="${esc(dest)}" target="_blank" rel="noopener">🧭 Rute</a>
          ${hasCoord(h) ? `<a class="btn outline" href="#/peta/${city}">📍 Di Peta</a>` : ""}
        </div></article>`;
    }).join("");
  });
}

/* ---------- Peta interaktif (Leaflet lokal di /vendor/leaflet) ---------- */
let leafletPromise = null;
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (leafletPromise) return leafletPromise;
  leafletPromise = new Promise((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "/vendor/leaflet/leaflet.css";
    document.head.appendChild(css);
    const js = document.createElement("script");
    js.src = "/vendor/leaflet/leaflet.js";
    js.onload = () => resolve(window.L);
    js.onerror = () => { leafletPromise = null; reject(new Error("Gagal memuat peta")); };
    document.head.appendChild(js);
  });
  return leafletPromise;
}

function peta(app, sub) {
  const city = PLACE_CITIES.includes(sub) ? sub : "Makkah";
  const layersOn = { tempat: true, hotel: true, pin: true };
  app.innerHTML = `${pageHead("Peta Interaktif", "Ketuk penanda untuk keterangan & rute")}
    <div class="seg seg-4">${PLACE_CITIES.map((c) => `<a class="seg-btn ${c === city ? "active" : ""}" href="#/peta/${c}">${CITY_ICON[c]} ${c}</a>`).join("")}</div>
    <div class="grid-lg-map">
      <div>
        <div class="map-wrap">
          <div id="map" class="map-big" role="application" aria-label="Peta ${city}">${emptyBox("🧭", "Memuat peta…")}</div>
          <button class="map-fab" id="locBtn" aria-label="Tampilkan lokasi saya">📍</button>
        </div>
        <div class="chips">
          <button class="chip active" data-layer="tempat">🏛️ Tempat penting</button>
          <button class="chip active" data-layer="hotel">🏨 Hotel</button>
          <button class="chip active" data-layer="pin">📌 Pin saya</button>
        </div>
      </div>
      <div class="card map-list" id="mapList"></div>
    </div>`;
  const listEl = app.querySelector("#mapList");
  let map = null;
  onLeave(() => { if (map) { try { map.remove(); } catch {} map = null; } });

  loadLeaflet().then((L) => {
    const mapEl = app.querySelector("#map");
    if (!mapEl || !mapEl.isConnected) return;
    mapEl.innerHTML = "";
    map = L.map(mapEl, { zoomControl: true }).setView(CITY_VIEW[city], 14);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, subdomains: "abc", attribution: "&copy; OpenStreetMap" }).addTo(map);
    const icon = (emo, cls) => L.divIcon({ className: "emoji-pin " + (cls || ""), html: `<span><i>${emo}</i></span>`, iconSize: [38, 38], iconAnchor: [19, 36], popupAnchor: [0, -32] });
    const groups = { tempat: L.layerGroup().addTo(map), hotel: L.layerGroup().addTo(map), pin: L.layerGroup().addTo(map) };
    const rows = [];
    const popup = (title, body, lat, lng, extra) => `<div class="map-pop"><b>${esc(title)}</b>${body ? `<p>${esc(body)}</p>` : ""}
      <div class="map-pop-btns"><a class="btn sm" href="${esc(routeUrl(lat, lng))}" target="_blank" rel="noopener">🧭 Rute</a>${extra || ""}</div></div>`;
    const add = (group, lat, lng, emo, cls, title, body, extra, label) => {
      const m = L.marker([lat, lng], { icon: icon(emo, cls), title }).bindPopup(popup(title, body, lat, lng, extra), { maxWidth: 260 });
      m.addTo(groups[group]);
      rows.push({ group, m, emo, title, label });
    };
    CONTENT.tempat[city].forEach((t, i) =>
      add("tempat", t.lat, t.lng, t.icon, "", t.name, t.history.length > 140 ? t.history.slice(0, 140).replace(/\s\S*$/, "") + "…" : t.history,
        `<a class="btn sm outline" href="#/tempat/${city}" data-scroll="tempat-${i}">📖 Sejarah</a>`, "Tempat penting"));
    const center = CITY_VIEW[city];
    loadPins().filter((p) => distKm(center, [p.lat, p.lng]) < 40)
      .forEach((p) => add("pin", p.lat, p.lng, "📌", "pin", p.name, "Disimpan " + fmtTime(p.time), "", "Pin saya"));

    const drawList = () => {
      const order = ["hotel", "pin", "tempat"];
      const vis = rows.filter((r) => layersOn[r.group]).sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
      listEl.innerHTML = vis.length ? vis.map((r) => `<button class="map-row" data-row="${rows.indexOf(r)}"><span class="mr-ico">${r.emo}</span><span class="mr-txt"><b>${esc(r.title)}</b><small>${esc(r.label)}</small></span><span class="chev">›</span></button>`).join("")
        : `<p class="muted center">Tidak ada penanda.</p>`;
      listEl.querySelectorAll("[data-row]").forEach((b) => (b.onclick = () => {
        const r = rows[Number(b.dataset.row)];
        map.setView(r.m.getLatLng(), Math.max(map.getZoom(), 16)); r.m.openPopup();
        app.querySelector("#map").scrollIntoView({ behavior: "smooth", block: "center" });
      }));
    };
    const drawHotels = (list) => {
      groups.hotel.clearLayers();
      for (let i = rows.length - 1; i >= 0; i--) if (rows[i].group === "hotel") rows.splice(i, 1);
      (list || []).filter((h) => hasCoord(h) && cityOf(h) === city)
        .forEach((h) => add("hotel", Number(h.latitude), Number(h.longitude), "🏨", "hotel", h.name, h.landmark || h.address || "", "", "Hotel rombongan"));
      drawList();
    };
    drawHotels(cachedRows("hotels"));
    fetchPublic("hotels").then((res) => { if (map && res.rows) drawHotels(res.rows); });

    app.querySelectorAll("[data-layer]").forEach((b) => (b.onclick = () => {
      const k = b.dataset.layer; layersOn[k] = !layersOn[k];
      b.classList.toggle("active", layersOn[k]);
      layersOn[k] ? groups[k].addTo(map) : map.removeLayer(groups[k]);
      drawList();
    }));
    map.on("popupopen", (e) => {
      const a = e.popup.getElement().querySelector("[data-scroll]");
      if (a) a.onclick = () => sessionStorage.setItem("scrollTo", a.dataset.scroll);
    });
    let me = null;
    app.querySelector("#locBtn").onclick = () => {
      if (!navigator.geolocation) return toast("HP tidak mendukung GPS", "err");
      toast("Mencari lokasi Anda…");
      navigator.geolocation.getCurrentPosition((pos) => {
        if (!map) return;
        const ll = [pos.coords.latitude, pos.coords.longitude];
        if (me) map.removeLayer(me);
        me = L.layerGroup([
          L.circle(ll, { radius: pos.coords.accuracy, color: "#087A4B", weight: 1, fillOpacity: 0.12 }),
          L.circleMarker(ll, { radius: 9, color: "#fff", weight: 3, fillColor: "#1a73e8", fillOpacity: 1 }).bindPopup("<b>Lokasi Anda</b>")
        ]).addTo(map);
        map.setView(ll, 17);
      }, (err) => toast(err.code === 1 ? "Izin lokasi ditolak. Aktifkan di pengaturan HP." : "Gagal mengambil lokasi", "err"), { enableHighAccuracy: true, timeout: 15000 });
    };
    const pts = rows.map((r) => r.m.getLatLng());
    if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [30, 30], maxZoom: 15 });
    setTimeout(() => map && map.invalidateSize(), 200);
  }).catch(() => {
    const m = app.querySelector("#map");
    if (m) m.innerHTML = errorBox("Peta belum dapat dimuat. Periksa koneksi internet.");
  });
}

/* ---------- Tempat bersejarah ---------- */
function tempat(app, sub) {
  const city = PLACE_CITIES.includes(sub) ? sub : "Makkah";
  app.innerHTML = `${pageHead("Tempat Bersejarah", "Sejarah singkat & dalilnya")}
    <div class="seg seg-4">${PLACE_CITIES.map((c) => `<a class="seg-btn ${c === city ? "active" : ""}" href="#/tempat/${c}">${CITY_ICON[c]} ${c}</a>`).join("")}</div>
    <a class="btn block" href="#/peta/${city}">🧭 Buka Peta Interaktif ${city}</a>
    <div class="notice info">Ziarah ke tempat bersejarah untuk mengambil pelajaran. Ibadah khusus hanya dilakukan di tempat yang dituntunkan Al-Qur'an dan hadits Nabi ﷺ.</div>
    <div class="masonry">${CONTENT.tempat[city].map((t, i) => `
      <article class="card" id="tempat-${i}">
        <div class="row-start"><span class="big-emo" aria-hidden="true">${t.icon}</span><h3>${esc(t.name)}</h3></div>
        <p>${esc(t.history)}</p>
        <div class="catatan">✨ ${esc(t.virtue)}</div>
        <div class="sumber">📚 ${esc(t.dalil)}</div>
        <div class="btn-row"><a class="btn outline sm" href="https://www.google.com/maps/search/?api=1&query=${t.lat},${t.lng}" target="_blank" rel="noopener">🗺️ Google Maps</a>
        <a class="btn outline sm" href="${esc(routeUrl(t.lat, t.lng))}" target="_blank" rel="noopener">🧭 Rute</a></div>
      </article>`).join("")}</div>`;
  const target = sessionStorage.getItem("scrollTo");
  if (target) {
    sessionStorage.removeItem("scrollTo");
    setTimeout(() => { const el = document.getElementById(target); if (el) { el.scrollIntoView({ block: "start" }); el.classList.add("flash"); } }, 60);
  }
}

export const pages = { hotel, peta, tempat };
