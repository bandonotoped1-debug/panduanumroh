/* =====================================================================
   HALAMAN JAMAAH — router sederhana berbasis hash (#/...)
   ===================================================================== */
(function () {
  const { client, esc, rupiah, tanggal, safeUrl, waNumber, toast, cache, loadSettings } = window.UMROH;
  const C = window.UMROH_CONTENT;
  const app = document.getElementById("app");
  let settings = null;

  /* ------------------------------------------------------------------
     UKURAN TEKS (disimpan di localStorage)
     ------------------------------------------------------------------ */
  const FONT_STEPS = [0.9, 1, 1.15, 1.3, 1.5, 1.7];
  const FONT_LABEL = ["Kecil", "Normal", "Besar", "Sangat Besar", "Ekstra Besar", "Maksimal"];
  const storedFont = localStorage.getItem("fontIdx");
  let fontIdx = storedFont === null ? 1 : Number(storedFont);
  if (!Number.isInteger(fontIdx) || fontIdx < 0 || fontIdx >= FONT_STEPS.length) fontIdx = 1;
  const applyFont = (announce) => {
    document.documentElement.style.setProperty("--fs", FONT_STEPS[fontIdx]);
    localStorage.setItem("fontIdx", fontIdx);
    if (announce) toast("Ukuran teks: " + FONT_LABEL[fontIdx]);
  };
  applyFont(false);
  document.querySelectorAll("[data-font]").forEach((b) =>
    b.addEventListener("click", () => {
      const v = b.dataset.font;
      if (v === "+") fontIdx = Math.min(FONT_STEPS.length - 1, fontIdx + 1);
      else if (v === "-") fontIdx = Math.max(0, fontIdx - 1);
      else fontIdx = 1;
      applyFont(true);
    })
  );

  /* ------------------------------------------------------------------
     DATA DARI SUPABASE (dengan cache lokal agar hemat kuota & offline)
     ------------------------------------------------------------------ */
  async function fetchTable(table, opts = {}) {
    const key = "t:" + table;
    const cached = cache.get(key);
    if (!client) return cached ? cached.v : [];
    try {
      let q = client.from(table).select(opts.select || "*");
      if (opts.active) q = q.eq("is_active", true);
      (opts.order || [["sort_order", true]]).forEach(([col, asc]) => (q = q.order(col, { ascending: asc, nullsFirst: false })));
      const { data, error } = await q;
      if (error) throw error;
      cache.set(key, data);
      return data;
    } catch (e) {
      console.warn("Gagal memuat " + table, e.message);
      if (cached) { toast("Menampilkan data tersimpan", ""); return cached.v; }
      return null;
    }
  }

  /** Render dua tahap: tampilkan cache dulu (cepat), lalu perbarui dari server */
  async function withData(table, opts, render) {
    const myRoute = currentRoute;
    const cached = cache.get("t:" + table);
    if (cached) render(cached.v);
    else render(undefined); // tampilkan skeleton
    const fresh = await fetchTable(table, opts);
    if (currentRoute !== myRoute) return;
    if (!cached || JSON.stringify(cached.v) !== JSON.stringify(fresh)) render(fresh);
  }
  let currentRoute = "";

  const skeletonCards = (n = 3) =>
    Array.from({ length: n }, () => `<div class="card"><div class="skeleton" style="height:18px;width:60%"></div><div class="skeleton" style="height:14px;width:90%;margin-top:10px"></div><div class="skeleton" style="height:14px;width:75%;margin-top:8px"></div></div>`).join("");

  const notConfigured = () =>
    !client ? `<div class="notice">⚙️ Aplikasi belum terhubung ke database. Admin perlu mengisi <b>js/config.js</b> (SUPABASE_URL &amp; SUPABASE_ANON_KEY).</div>` : "";

  const emptyBox = (ico, text) => `<div class="empty"><div class="ico">${ico}</div><p>${text}</p></div>`;
  const errorBox = () => emptyBox("📶", "Data belum dapat dimuat. Periksa koneksi internet lalu coba lagi.");

  const pageHead = (title, back = true) =>
    `<div class="page-title">${back ? `<button class="back-btn" aria-label="Kembali" onclick="history.length>1?history.back():location.hash='#/'">←</button>` : ""}<h2>${title}</h2></div>`;

  /* ------------------------------------------------------------------
     KOMPONEN DOA
     ------------------------------------------------------------------ */
  const doaCard = (d) => `
    <article class="card doa" id="doa-${esc(d.id || "")}">
      <div class="doa-head">
        <div>
          <div class="doa-title">${esc(d.title)}</div>
          ${d.when ? `<div class="doa-when">🕘 ${esc(d.when)}</div>` : ""}
        </div>
        ${d.repeat ? `<span class="badge warn repeat">${esc(d.repeat)}</span>` : ""}
      </div>
      <p class="arab" lang="ar" dir="rtl">${esc(d.ar)}</p>
      <p class="latin">${esc(d.latin)}</p>
      <p class="arti"><b>Artinya:</b> ${esc(d.arti)}</p>
      ${d.note ? `<div class="catatan">💡 ${esc(d.note)}</div>` : ""}
      <div class="sumber">📚 ${esc(d.source)}</div>
    </article>`;

  /* ------------------------------------------------------------------
     HALAMAN
     ------------------------------------------------------------------ */
  const pages = {};

  pages.home = () => {
    const menu = [
      ["#/sholat", "🕰️", "Waktu Sholat Saudi", "Makkah & Madinah"],
      ["#/tatacara", "🕋", "Tata Cara Umroh", "Langkah demi langkah"],
      ["#/doa", "📿", "Zikir & Doa", "Arab • latin • arti"],
      ["#/amalan", "✨", "Amalan Umroh", "Sesuai hadits Nabi ﷺ"],
      ["#/larangan", "⛔", "Larangan Ihram", "& penjelasannya"],
      ["#/counter", "🔄", "Hitung Tawaf & Sa'i", "Tombol besar"],
      ["#/jadwal", "🗓️", "Jadwal Perjalanan", "Itinerary harian"],
      ["#/hotel", "📍", "Hotel & Peta", "Rute & pin darurat"],
      ["#/paket", "🧳", "Paket Umroh", "Pesan via WhatsApp"],
      ["#/bawaan", "✅", "Barang Bawaan", "Checklist laki-laki & wanita"],
      ["#/perlengkapan", "🎒", "Toko Perlengkapan", "Ihram, mukena, dll."],
      ["#/peta", "🧭", "Peta Interaktif", "Makkah & Madinah"],
      ["#/tempat", "🗺️", "Tempat Bersejarah", "Makkah & Madinah"],
      ["#/buku", "📘", "Buku Panduan", "Baca / unduh PDF"]
    ];
    app.innerHTML = `
      ${notConfigured()}
      <section class="hero">
        <div class="ar" lang="ar" dir="rtl">لَبَّيْكَ اللَّهُمَّ عُمْرَةً</div>
        <h1 style="font-size:1.3rem;margin:.2rem 0 0">Panduan Umroh Anda</h1>
        <p>Sesuai tuntunan Al-Qur'an &amp; hadits Nabi Muhammad ﷺ — ringkas, jelas, dan mudah dibaca di HP.</p>
      </section>
      <a class="card next-prayer" href="#/sholat" id="nextPrayerCard"></a>
      <div class="menu-grid">
        ${menu.map(([h, i, t, s]) => `<a class="menu-item" href="${h}"><span class="ico">${i}</span>${t}<small>${s}</small></a>`).join("")}
      </div>
      <div class="card" style="margin-top:1rem">
        <h3>🔤 Ukuran Teks</h3>
        <p class="muted small" style="margin:0 0 .6rem">Gunakan tombol <b>A−</b> / <b>A</b> / <b>A+</b> di pojok kanan atas. Pengaturan tersimpan otomatis di HP ini.</p>
        <div class="btn-row" style="margin-top:0">
          <button class="btn outline sm" data-fontquick="1">Normal</button>
          <button class="btn outline sm" data-fontquick="2">Besar</button>
          <button class="btn outline sm" data-fontquick="3">Sangat Besar</button>
        </div>
      </div>
      <div id="contactCard"></div>
      <div id="installCard"></div>`;
    app.querySelectorAll("[data-fontquick]").forEach((b) =>
      b.addEventListener("click", () => { fontIdx = Number(b.dataset.fontquick); applyFont(true); })
    );
    renderContact();
    renderInstallCard();
    const tick = () => {
      const el = document.getElementById("nextPrayerCard");
      if (!el) return stopTimer();
      const cfg = prayerCfg(), np = nextPrayer(cfg);
      el.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:.6rem">
        <div><div class="small muted">Sholat berikutnya • ${esc(np.city)}</div><div style="font-size:1.25rem;font-weight:800;color:var(--green)">${esc(np.name)} ${esc(np.saudi)} <span class="small muted" style="font-weight:600">waktu Saudi</span></div>
        <div class="small">= ${esc(np.local)} ${esc(cfg.label)} • ${esc(np.left)} lagi</div></div><span style="font-size:1.8rem">🕰️</span></div>`;
    };
    tick(); startTimer(tick, 15000);
  };

  /* ---------------- WAKTU SHOLAT SAUDI ---------------- */
  const P = window.PRAYER;
  let timer = null;
  const startTimer = (fn, ms) => { stopTimer(); timer = setInterval(fn, ms); };
  const stopTimer = () => { if (timer) clearInterval(timer); timer = null; };
  const OFFSET_PRESETS = [["WIB", 4], ["WITA", 5], ["WIT", 6]];
  function prayerCfg() {
    let c = {};
    try { c = JSON.parse(localStorage.getItem("prayerCfg")) || {}; } catch {}
    return { city: c.city || "makkah", offset: typeof c.offset === "number" ? c.offset : 4, label: c.label || "WIB", adj: c.adj || {} };
  }
  const savePrayerCfg = (c) => localStorage.setItem("prayerCfg", JSON.stringify(c));
  const adjTimes = (res, cfg) => Object.fromEntries(Object.entries(res.times).map(([k, v]) => [k, v + (Number(cfg.adj[k]) || 0) / 60]));
  const durText = (h) => { const m = Math.max(0, Math.round(h * 60)); return (m >= 60 ? Math.floor(m / 60) + " jam " : "") + (m % 60) + " menit"; };
  function nextPrayer(cfg) {
    const now = P.saudiNow();
    const res = P.compute(cfg.city, now.y, now.m, now.d);
    const t = adjTimes(res, cfg);
    const order = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
    let key = order.find((k) => t[k] > now.hours), val, wait;
    if (key) { val = t[key]; wait = val - now.hours; }
    else {
      const tm = new Date(Date.UTC(now.y, now.m - 1, now.d + 1));
      const r2 = P.compute(cfg.city, tm.getUTCFullYear(), tm.getUTCMonth() + 1, tm.getUTCDate());
      key = "fajr"; val = r2.times.fajr + (Number(cfg.adj.fajr) || 0) / 60; wait = val + 24 - now.hours;
    }
    const name = P.PRAYERS.find((p) => p[0] === key)[1];
    return { key, name, city: res.city, saudi: P.fmt(val), local: P.fmt(val + cfg.offset), left: durText(wait) };
  }

  pages.sholat = () => {
    const cfg = prayerCfg();
    const now = P.saudiNow();
    let dateStr = `${now.y}-${String(now.m).padStart(2, "0")}-${String(now.d).padStart(2, "0")}`;
    app.innerHTML = `${pageHead("Waktu Sholat Saudi")}
      <div class="chips">${Object.entries(P.CITIES).map(([k, c]) => `<button class="chip ${k === cfg.city ? "active" : ""}" data-city="${k}">${k === "madinah" ? "🕌" : "🕋"} ${c.name}</button>`).join("")}</div>
      <div class="card clock-card">
        <div class="grid-2" style="text-align:center">
          <div><div class="small muted">Jam Saudi sekarang</div><div class="clock" id="clkSaudi">--:--:--</div></div>
          <div><div class="small muted">Jam <span id="lblLocal">${esc(cfg.label)}</span> (${cfg.offset >= 0 ? "+" : ""}${cfg.offset} jam)</div><div class="clock" id="clkLocal">--:--:--</div></div>
        </div>
        <div class="center small muted" id="hijriTxt" style="margin-top:.4rem"></div>
        <div class="direction" id="nextBox" style="margin:.7rem 0 0;text-align:center"></div>
      </div>
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem;flex-wrap:wrap;margin-bottom:.4rem">
          <h3 style="margin:0">📅 Jadwal</h3>
          <input type="date" id="pDate" value="${dateStr}" class="search" style="width:auto;margin:0;min-height:44px">
        </div>
        <table class="ptable"><thead><tr><th>Sholat</th><th>Waktu Saudi</th><th>Waktu <span class="lblL">${esc(cfg.label)}</span></th></tr></thead><tbody id="pBody"></tbody></table>
        <p class="small muted" style="margin:.6rem 0 0">Metode Umm al-Qura (resmi Arab Saudi), dihitung langsung di HP tanpa internet. Bila berbeda 1–2 menit dengan jadwal masjid, sesuaikan di bawah.</p>
      </div>
      <div class="card">
        <h3>⚙️ Selisih Waktu Indonesia – Saudi</h3>
        <p class="small muted" style="margin:0 0 .6rem">Saudi = UTC+3. WIB lebih maju 4 jam, WITA 5 jam, WIT 6 jam. Atur sesuai kebutuhan Anda.</p>
        <div class="btn-row" style="margin-top:0">${OFFSET_PRESETS.map(([l, o]) => `<button class="btn sm ${cfg.label === l && cfg.offset === o ? "" : "outline"}" data-preset="${l}|${o}">${l} (+${o})</button>`).join("")}</div>
        <div style="display:flex;align-items:center;justify-content:center;gap:.8rem;margin-top:.8rem">
          <div class="qty"><button data-off="-0.5" aria-label="Kurangi setengah jam">−</button><span id="offVal" style="min-width:90px">${cfg.offset >= 0 ? "+" : ""}${cfg.offset} jam</span><button data-off="0.5" aria-label="Tambah setengah jam">+</button></div>
        </div>
        <h3 style="margin-top:1.1rem">⏱️ Koreksi per Waktu Sholat (menit)</h3>
        <div id="adjList"></div>
        <button class="btn outline block" id="adjReset" style="margin-top:.6rem">↺ Kembalikan ke Default</button>
      </div>`;

    const draw = () => {
      const c = prayerCfg();
      const [y, m, d] = dateStr.split("-").map(Number);
      const res = P.compute(c.city, y, m, d);
      const t = adjTimes(res, c);
      const np = nextPrayer(c);
      const isToday = dateStr === (() => { const n = P.saudiNow(); return `${n.y}-${String(n.m).padStart(2, "0")}-${String(n.d).padStart(2, "0")}`; })();
      document.getElementById("pBody").innerHTML = P.PRAYERS.map(([k, n]) => {
        const dayShift = t[k] + c.offset >= 24 ? " <small>(+1 hari)</small>" : t[k] + c.offset < 0 ? " <small>(−1 hari)</small>" : "";
        return `<tr class="${isToday && np.key === k ? "now" : ""} ${k === "sunrise" ? "muted" : ""}"><td>${n}</td><td><b>${P.fmt(t[k])}</b></td><td>${P.fmt(t[k] + c.offset)}${dayShift}</td></tr>`;
      }).join("");
      document.getElementById("hijriTxt").textContent = (res.hijri || "") + (res.ramadan ? " • Ramadhan: Isya 120 menit setelah Maghrib" : "");
      document.getElementById("nextBox").innerHTML = `Berikutnya: <b>${esc(np.name)} ${esc(np.saudi)}</b> (${esc(np.left)} lagi)`;
      document.getElementById("adjList").innerHTML = P.PRAYERS.filter(([k]) => k !== "sunrise").map(([k, n]) => `
        <div class="list-item" style="align-items:center;padding:.5rem 0"><div style="flex:1;font-weight:700">${n}</div>
        <div class="qty"><button data-adj="${k}|-1" aria-label="Kurangi 1 menit">−</button><span>${(c.adj[k] || 0) > 0 ? "+" : ""}${c.adj[k] || 0}</span><button data-adj="${k}|1" aria-label="Tambah 1 menit">+</button></div></div>`).join("");
      document.querySelectorAll("[data-adj]").forEach((b) => (b.onclick = () => {
        const [k, v] = b.dataset.adj.split("|"); const cc = prayerCfg();
        cc.adj[k] = Math.max(-30, Math.min(30, (Number(cc.adj[k]) || 0) + Number(v))); savePrayerCfg(cc); draw();
      }));
    };
    const tick = () => {
      if (!document.getElementById("clkSaudi")) return stopTimer();
      const c = prayerCfg();
      const ms = Date.now() + 3 * 3600000;
      const f = (x) => new Date(x).toISOString().slice(11, 19);
      document.getElementById("clkSaudi").textContent = f(ms);
      document.getElementById("clkLocal").textContent = f(ms + c.offset * 3600000);
    };
    const setOffset = (label, offset) => {
      const c = prayerCfg(); c.offset = Math.max(-12, Math.min(12, offset)); c.label = label; savePrayerCfg(c);
      toast(`Selisih waktu: ${c.offset >= 0 ? "+" : ""}${c.offset} jam (${label})`, "ok"); pages.sholat();
    };
    app.querySelectorAll("[data-city]").forEach((b) => (b.onclick = () => { const c = prayerCfg(); c.city = b.dataset.city; savePrayerCfg(c); pages.sholat(); }));
    app.querySelectorAll("[data-preset]").forEach((b) => (b.onclick = () => { const [l, o] = b.dataset.preset.split("|"); setOffset(l, Number(o)); }));
    app.querySelectorAll("[data-off]").forEach((b) => (b.onclick = () => {
      const c = prayerCfg(), o = c.offset + Number(b.dataset.off);
      const preset = OFFSET_PRESETS.find((p) => p[1] === o);
      setOffset(preset ? preset[0] : "Lokal", o);
    }));
    document.getElementById("pDate").onchange = (e) => { if (e.target.value) { dateStr = e.target.value; draw(); } };
    document.getElementById("adjReset").onclick = () => { const c = prayerCfg(); c.adj = {}; savePrayerCfg(c); draw(); toast("Koreksi menit direset", "ok"); };
    draw(); tick(); startTimer(() => { tick(); if (new Date().getSeconds() === 0) draw(); }, 1000);
  };

  /* ---------------- CHECKLIST BARANG BAWAAN ---------------- */
  pages.bawaan = (sub) => {
    const groups = Object.keys(C.bawaan);
    const g = groups.includes(sub) ? sub : (localStorage.getItem("bawaanGroup") || groups[0]);
    localStorage.setItem("bawaanGroup", g);
    const key = "bawaan:" + g;
    const load = () => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
    const data = C.bawaan[g];
    app.innerHTML = `${pageHead("Perlengkapan yang Perlu Dibawa")}
      <div class="chips">${groups.map((x) => `<a class="chip ${x === g ? "active" : ""}" href="#/bawaan/${x}">${x === "Wanita" ? "🧕" : "👳"} ${x}</a>`).join("")}</div>
      <div class="card">
        <div style="display:flex;justify-content:space-between;font-weight:800"><span>Sudah disiapkan</span><span id="bwCount"></span></div>
        <div class="progress"><div id="bwBar"></div></div>
      </div>
      <div class="card" id="bwList"></div>
      <div class="notice info">🧺 ${esc(data.note)}</div>
      <div class="btn-row"><a class="btn outline" href="#/perlengkapan">🎒 Beli perlengkapan di travel</a><button class="btn danger" id="bwReset">⟲ Hapus semua centang</button></div>`;
    const draw = () => {
      const st = load();
      const done = data.items.filter((_, i) => st[i]).length;
      document.getElementById("bwCount").textContent = `${done} / ${data.items.length}`;
      document.getElementById("bwBar").style.width = (done / data.items.length) * 100 + "%";
      document.getElementById("bwList").innerHTML = data.items.map(([n, q], i) => `
        <label class="check-item ${st[i] ? "done" : ""}"><input type="checkbox" data-i="${i}" ${st[i] ? "checked" : ""}>
          <span class="ci-name">${esc(n)}</span><span class="ci-qty">${esc(q)}</span></label>`).join("");
      document.querySelectorAll("#bwList input").forEach((c) => (c.onchange = () => {
        const s2 = load(); s2[c.dataset.i] = c.checked; localStorage.setItem(key, JSON.stringify(s2));
        if (navigator.vibrate) navigator.vibrate(20);
        draw();
        if (data.items.every((_, i) => s2[i])) toast("Alhamdulillah, semua barang sudah siap!", "ok");
      }));
    };
    draw();
    document.getElementById("bwReset").onclick = () => confirmSheet("Hapus semua centang?", `Checklist ${g} akan dikosongkan kembali.`, "Ya, Hapus", () => { localStorage.removeItem(key); draw(); toast("Checklist dikosongkan", "ok"); });
  };

  /* ---------------- PETA INTERAKTIF (Leaflet, dimuat hanya saat dibuka) ---------------- */
  let leafletPromise = null;
  function loadLeaflet() {
    if (window.L) return Promise.resolve(window.L);
    if (leafletPromise) return leafletPromise;
    leafletPromise = new Promise((resolve, reject) => {
      const css = document.createElement("link");
      css.rel = "stylesheet"; css.href = "vendor/leaflet/leaflet.css";
      document.head.appendChild(css);
      const js = document.createElement("script");
      js.src = "vendor/leaflet/leaflet.js";
      js.onload = () => resolve(window.L);
      js.onerror = () => { leafletPromise = null; reject(new Error("Gagal memuat peta")); };
      document.head.appendChild(js);
    });
    return leafletPromise;
  }
  const CITY_VIEW = { Makkah: [[21.4225, 39.8262], 14], Madinah: [[24.4672, 39.6111], 14] };
  const CITY_RADIUS_KM = 40;
  const distKm = (a, b) => {
    const R = 6371, dLat = ((b[0] - a[0]) * Math.PI) / 180, dLng = ((b[1] - a[1]) * Math.PI) / 180;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  };
  let activeMap = null;

  pages.peta = (sub) => {
    const cities = Object.keys(CITY_VIEW);
    const city = cities.includes(sub) ? sub : cities[0];
    const layersOn = { tempat: true, hotel: true, pin: true };
    app.innerHTML = `${pageHead("Peta Interaktif")}
      <div class="chips">${cities.map((c) => `<a class="chip ${c === city ? "active" : ""}" href="#/peta/${c}">${c === "Madinah" ? "🕌" : "🕋"} ${c}</a>`).join("")}</div>
      <div class="map-wrap">
        <div id="map" class="map-big" role="application" aria-label="Peta ${city}"><div class="empty" style="padding-top:35%"><div class="ico">🧭</div><p>Memuat peta…</p></div></div>
        <button class="map-fab" id="locBtn" aria-label="Tampilkan lokasi saya">📍</button>
      </div>
      <div class="chips" style="margin-top:.7rem">
        <button class="chip active" data-layer="tempat">🏛️ Tempat penting</button>
        <button class="chip active" data-layer="hotel">🏨 Hotel</button>
        <button class="chip active" data-layer="pin">📌 Pin saya</button>
      </div>
      <p class="small muted" style="margin:0 0 .6rem">Ketuk penanda untuk melihat keterangan, rute, dan sejarahnya. Cubit/geser untuk memperbesar peta.</p>
      <div class="card" id="mapList"></div>`;

    const listEl = document.getElementById("mapList");
    loadLeaflet().then((L) => {
      if (!document.getElementById("map")) return;
      const mapEl = document.getElementById("map");
      mapEl.innerHTML = "";
      if (activeMap) { try { activeMap.remove(); } catch {} }
      const map = (activeMap = L.map(mapEl, { zoomControl: true, tap: true }).setView(CITY_VIEW[city][0], CITY_VIEW[city][1]));
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19, subdomains: "abc", attribution: "&copy; OpenStreetMap"
      }).addTo(map);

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

      C.tempat[city].forEach((t, i) =>
        add("tempat", t.lat, t.lng, t.icon, "", t.name, t.history.length > 140 ? t.history.slice(0, 140).replace(/\s\S*$/, "") + "…" : t.history,
          `<a class="btn sm outline" href="#/tempat/${city}" data-scroll="tempat-${i}">📖 Sejarah</a>`, "Tempat penting"));

      const center = CITY_VIEW[city][0];
      const hotels = (cache.get("t:hotels") || {}).v || [];
      const drawHotels = (list) => {
        groups.hotel.clearLayers();
        for (let i = rows.length - 1; i >= 0; i--) if (rows[i].group === "hotel") rows.splice(i, 1);
        (list || []).filter((h) => h.latitude != null && h.longitude != null && h.latitude !== "" && distKm(center, [Number(h.latitude), Number(h.longitude)]) < CITY_RADIUS_KM)
          .forEach((h) => add("hotel", Number(h.latitude), Number(h.longitude), "🏨", "hotel", h.name, h.landmark || h.address || "", "", "Hotel rombongan"));
        drawList();
      };
      loadPins().filter((p) => distKm(center, [p.lat, p.lng]) < CITY_RADIUS_KM)
        .forEach((p) => add("pin", p.lat, p.lng, "📌", "pin", p.name, "Disimpan " + new Date(p.time).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }), "", "Pin saya"));

      function drawList() {
        const order = ["hotel", "pin", "tempat"];
        const vis = rows.filter((r) => layersOn[r.group]).sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
        listEl.innerHTML = vis.length ? vis.map((r, i) => `<button class="map-row" data-row="${rows.indexOf(r)}"><span class="mr-ico">${r.emo}</span><span class="mr-txt"><b>${esc(r.title)}</b><small>${esc(r.label)}</small></span><span>›</span></button>`).join("")
          : `<p class="muted center">Tidak ada penanda.</p>`;
        listEl.querySelectorAll("[data-row]").forEach((b) => (b.onclick = () => {
          const r = rows[Number(b.dataset.row)];
          map.setView(r.m.getLatLng(), Math.max(map.getZoom(), 16)); r.m.openPopup();
          document.getElementById("map").scrollIntoView({ behavior: "smooth", block: "center" });
        }));
      }
      drawHotels(hotels);
      if (client) fetchTable("hotels").then((fresh) => { if (fresh && document.getElementById("map")) drawHotels(fresh); });

      document.querySelectorAll("[data-layer]").forEach((b) => (b.onclick = () => {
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
      document.getElementById("locBtn").onclick = () => {
        if (!navigator.geolocation) return toast("HP tidak mendukung GPS", "err");
        toast("Mencari lokasi Anda…");
        navigator.geolocation.getCurrentPosition((pos) => {
          const ll = [pos.coords.latitude, pos.coords.longitude];
          if (me) map.removeLayer(me);
          me = L.layerGroup([
            L.circle(ll, { radius: pos.coords.accuracy, color: "#0b5d3b", weight: 1, fillOpacity: 0.12 }),
            L.circleMarker(ll, { radius: 9, color: "#fff", weight: 3, fillColor: "#1a73e8", fillOpacity: 1 }).bindPopup("<b>Lokasi Anda</b>")
          ]).addTo(map);
          map.setView(ll, 17);
        }, (err) => toast(err.code === 1 ? "Izin lokasi ditolak. Aktifkan di pengaturan HP." : "Gagal mengambil lokasi", "err"), { enableHighAccuracy: true, timeout: 15000 });
      };
      const pts = rows.map((r) => r.m.getLatLng());
      if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [30, 30], maxZoom: 15 });
      setTimeout(() => map.invalidateSize(), 200);
    }).catch(() => {
      const m = document.getElementById("map");
      if (m) m.innerHTML = `<div class="empty"><div class="ico">📶</div><p>Peta belum dapat dimuat. Periksa koneksi internet.</p></div>`;
    });
  };

  /* ---------------- TEMPAT BERSEJARAH ---------------- */
  pages.tempat = (sub) => {
    const cities = Object.keys(C.tempat);
    const city = cities.includes(sub) ? sub : cities[0];
    app.innerHTML = `${pageHead("Tempat Penting & Sejarahnya")}
      <div class="chips">${cities.map((c) => `<a class="chip ${c === city ? "active" : ""}" href="#/tempat/${c}">${c === "Madinah" ? "🕌" : "🕋"} ${c}</a>`).join("")}</div>
      <a class="btn block" href="#/peta/${city}" style="margin-bottom:.8rem">🧭 Buka Peta Interaktif ${city}</a>
      <div class="notice info">Ziarah ke tempat bersejarah untuk mengambil pelajaran. Ibadah khusus hanya dilakukan di tempat yang dituntunkan Al-Qur'an dan hadits Nabi ﷺ.</div>
      ${C.tempat[city].map((t, i) => `
        <article class="card" id="tempat-${i}">
          <div style="display:flex;gap:.6rem;align-items:center"><span style="font-size:2rem">${t.icon}</span><h3 style="margin:0">${esc(t.name)}</h3></div>
          <p style="margin:.6rem 0">${esc(t.history)}</p>
          <div class="catatan">✨ ${esc(t.virtue)}</div>
          <div class="sumber">📚 ${esc(t.dalil)}</div>
          <div class="btn-row"><a class="btn outline sm" href="https://www.google.com/maps/search/?api=1&query=${t.lat},${t.lng}" target="_blank" rel="noopener">🗺️ Lihat di Peta</a>
          <a class="btn outline sm" href="${esc(routeUrl(t.lat, t.lng))}" target="_blank" rel="noopener">🧭 Rute</a></div>
        </article>`).join("")}`;
    const target = sessionStorage.getItem("scrollTo");
    if (target) { sessionStorage.removeItem("scrollTo"); setTimeout(() => { const el = document.getElementById(target); if (el) { el.scrollIntoView({ block: "start" }); el.style.outline = "3px solid var(--gold)"; } }, 50); }
  };

  function renderContact() {
    const el = document.getElementById("contactCard");
    if (!el || !settings) return;
    const wa = waNumber(settings.whatsapp_number);
    const tel = String(settings.contact_phone || "").replace(/[^\d+]/g, "");
    if (!wa && !tel && !settings.address) return;
    el.innerHTML = `<div class="card"><h3>📞 Kontak Travel</h3>
      ${settings.address ? `<p class="muted" style="margin:.2rem 0 .4rem">${esc(settings.address)}</p>` : ""}
      <div class="btn-row">
        ${wa ? `<a class="btn wa" href="https://wa.me/${wa}" target="_blank" rel="noopener">💬 WhatsApp</a>` : ""}
        ${tel ? `<a class="btn outline" href="tel:${esc(tel)}">📞 Telepon</a>` : ""}
      </div></div>`;
  }

  pages.tatacara = () => {
    app.innerHTML = `${pageHead("Tata Cara Umroh")}
      <div class="notice info">Rukun umroh: <b>Ihram, Tawaf, Sa'i</b>. Wajib umroh: <b>ihram dari miqat</b> dan <b>tahallul</b> (mencukur/memendekkan rambut).</div>
      <div class="card stepper">
        ${C.tataCara.map((s, i) => `
          <div class="step">
            <div class="step-dot">${i + 1}</div>
            <div class="step-body">
              <h3>${s.icon} ${esc(s.step)}</h3>
              <ul>${s.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
            </div>
          </div>`).join("")}
      </div>
      <div class="btn-row"><a class="btn" href="#/doa">📿 Lihat Doa-doanya</a><a class="btn outline" href="#/counter">🔄 Buka Penghitung</a></div>
      <h3 style="margin-top:1.4rem">🌟 Keutamaan Umroh</h3>
      ${C.keutamaan.map((k) => doaCard({ ...k, id: "", when: "" })).join("")}`;
  };

  pages.doa = (sub) => {
    const tabs = [
      ["umroh", "Doa Umroh", C.doaUmroh],
      ["zikir", "Zikir", C.zikir],
      ["pilihan", "Doa Pilihan", C.doaPilihan]
    ];
    const active = tabs.find((t) => t[0] === sub) || tabs[0];
    app.innerHTML = `${pageHead("Zikir & Doa")}
      <div class="chips" role="tablist">
        ${tabs.map((t) => `<a class="chip ${t === active ? "active" : ""}" role="tab" href="#/doa/${t[0]}">${t[1]}</a>`).join("")}
      </div>
      ${active[0] === "umroh" ? `<div class="notice">Tidak ada doa khusus untuk setiap putaran tawaf maupun sa'i. Selain bacaan di tempat yang dicontohkan, perbanyaklah zikir, doa, dan bacaan Al-Qur'an yang Anda hafal, dengan bahasa apa pun.</div>` : ""}
      ${active[0] === "pilihan" ? `<div class="notice info">Doa-doa shahih dari Al-Qur'an &amp; hadits Nabi Muhammad ﷺ yang bisa dipanjatkan saat tawaf, sa'i, di Multazam, atau waktu mustajab lainnya.</div>` : ""}
      <input type="search" class="search" id="doaSearch" placeholder="🔎 Cari doa (mis. talbiyah, zamzam, ampunan)…" aria-label="Cari doa">
      <div id="doaList">${active[2].map(doaCard).join("")}</div>`;
    const list = document.getElementById("doaList");
    document.getElementById("doaSearch").addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase().trim();
      const all = q ? [...C.doaUmroh, ...C.zikir, ...C.doaPilihan] : active[2];
      const res = all.filter((d) => !q || [d.title, d.latin, d.arti, d.when].join(" ").toLowerCase().includes(q));
      list.innerHTML = res.length ? res.map(doaCard).join("") : emptyBox("🔎", "Doa tidak ditemukan.");
    });
  };

  pages.amalan = () => {
    app.innerHTML = `${pageHead("Amalan Umroh Sesuai Hadits Nabi ﷺ")}
      <div class="card">
        ${C.amalan.map((s, i) => `
          <div class="list-item">
            <div class="list-num">${i + 1}</div>
            <div><h4>${esc(s.title)}</h4><p>${esc(s.desc)}</p><p class="sumber" style="border:0;padding:0;margin-top:.3rem">📚 ${esc(s.source)}</p></div>
          </div>`).join("")}
      </div>`;
  };

  pages.larangan = () => {
    let n = 0;
    app.innerHTML = `${pageHead("Larangan Selama Umroh")}
      <div class="notice">Larangan ihram berlaku sejak niat di miqat sampai tahallul. Yang melanggar karena <b>lupa atau tidak tahu</b> tidak terkena denda, namun wajib segera menghentikannya.</div>
      ${C.larangan.map((g) => `
        <div class="card">
          <h3>${esc(g.group)}</h3>
          ${g.items.map((it) => `
            <div class="list-item">
              <div class="list-num danger">${++n}</div>
              <div><h4>${esc(it.title)}</h4><p>${esc(it.desc)}</p><p class="sumber" style="border:0;padding:0;margin-top:.3rem">📚 ${esc(it.source)}</p></div>
            </div>`).join("")}
        </div>`).join("")}
      <div class="card">
        <h3>✅ Yang Dibolehkan Saat Ihram</h3>
        <ul style="margin:.3rem 0 0;padding-left:1.2rem">${C.boleh.map((b) => `<li style="margin-bottom:.4rem">${esc(b)}</li>`).join("")}</ul>
      </div>`;
  };

  /* ---------------- COUNTER TAWAF & SA'I ---------------- */
  const loadCounter = (k) => { try { return JSON.parse(localStorage.getItem("counter:" + k)) || { count: 0 }; } catch { return { count: 0 }; } };
  const saveCounter = (k, v) => localStorage.setItem("counter:" + k, JSON.stringify(v));

  pages.counter = (sub) => {
    const mode = sub === "sai" ? "sai" : "tawaf";
    const st = loadCounter(mode);
    const total = 7;
    const R = 54, CIRC = 2 * Math.PI * R;
    const doaIds = mode === "tawaf" ? ["hajar-aswad", "rukun-yamani", "maqam", "zamzam"] : ["mendekati-shafa", "shafa-marwah", "lampu-hijau"];
    const doas = C.doaUmroh.filter((d) => doaIds.includes(d.id));

    app.innerHTML = `${pageHead("Penghitung Tawaf & Sa'i")}
      <div class="chips">
        <a class="chip ${mode === "tawaf" ? "active" : ""}" href="#/counter/tawaf">🔄 Tawaf</a>
        <a class="chip ${mode === "sai" ? "active" : ""}" href="#/counter/sai">⛰️ Sa'i</a>
      </div>
      <div class="card counter-wrap">
        <div id="dirBox"></div>
        <div class="ring" aria-hidden="true">
          <svg viewBox="0 0 120 120"><circle class="track" cx="60" cy="60" r="${R}" fill="none" stroke-width="10"/>
          <circle class="bar" id="ringBar" cx="60" cy="60" r="${R}" fill="none" stroke-width="10" stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC}"/></svg>
          <div class="ring-center"><div class="ring-num" id="ringNum">0</div><div class="ring-sub">dari ${total} ${mode === "tawaf" ? "putaran" : "perjalanan"}</div></div>
        </div>
        <div class="dots" id="dots"></div>
        <p class="sr-only" aria-live="assertive" id="liveCount"></p>
        <div id="doneMsg"></div>
        <button class="big-btn" id="plusBtn">+1 ${mode === "tawaf" ? "Putaran" : "Perjalanan"}</button>
        <div class="btn-row">
          <button class="btn outline" id="undoBtn">↶ Batalkan 1</button>
          <button class="btn danger" id="resetBtn">⟲ Reset</button>
        </div>
        <p class="muted small" style="margin-top:.8rem">Hitungan tersimpan otomatis di HP, aman walau layar terkunci atau halaman dimuat ulang.</p>
      </div>
      <h3>📿 Bacaan ${mode === "tawaf" ? "Saat Tawaf" : "Saat Sa'i"}</h3>
      ${doas.map(doaCard).join("")}`;

    const render = (bump) => {
      const c = st.count;
      document.getElementById("ringNum").textContent = c;
      document.getElementById("ringBar").style.strokeDashoffset = CIRC * (1 - c / total);
      document.getElementById("dots").innerHTML = Array.from({ length: total }, (_, i) => `<span class="${i < c ? "done" : ""}">${i + 1}</span>`).join("");
      const plus = document.getElementById("plusBtn");
      plus.disabled = c >= total;
      plus.textContent = c >= total ? "✓ Selesai" : `+1 ${mode === "tawaf" ? "Putaran" : "Perjalanan"} (ke-${c + 1})`;
      document.getElementById("undoBtn").disabled = c === 0;
      const dir = document.getElementById("dirBox");
      if (mode === "sai") {
        if (c >= total) dir.innerHTML = `<div class="direction">🏁 Sa'i selesai di <b>Marwah</b></div>`;
        else {
          const from = c % 2 === 0 ? "Shafa" : "Marwah", to = c % 2 === 0 ? "Marwah" : "Shafa";
          dir.innerHTML = `<div class="direction">Perjalanan ke-${c + 1}: <b>${from} → ${to}</b></div>`;
        }
      } else {
        dir.innerHTML = c >= total ? "" : `<div class="direction">${c < 3 ? "Putaran 1–3: laki-laki dianjurkan <b>raml</b> (berlari kecil)" : "Putaran 4–7: berjalan biasa"}</div>`;
      }
      document.getElementById("doneMsg").innerHTML = c >= total
        ? `<div class="done-msg">Alhamdulillah, ${mode === "tawaf" ? "tawaf 7 putaran selesai! Lanjutkan shalat 2 rakaat di belakang Maqam Ibrahim lalu minum Zamzam." : "sa'i 7 perjalanan selesai! Lanjutkan tahallul (cukur/potong rambut)."}</div>`
        : "";
      if (bump) document.getElementById("liveCount").textContent = `${mode === "tawaf" ? "Putaran" : "Perjalanan"} ${c} dari ${total}`;
    };
    render(false);

    document.getElementById("plusBtn").onclick = () => {
      if (st.count >= total) return;
      st.count++; st.updatedAt = Date.now(); saveCounter(mode, st);
      if (navigator.vibrate) navigator.vibrate(st.count >= total ? [60, 60, 120] : 40);
      render(true);
      if (st.count >= total) toast("Alhamdulillah, selesai 7 " + (mode === "tawaf" ? "putaran" : "perjalanan"), "ok");
    };
    document.getElementById("undoBtn").onclick = () => {
      if (st.count <= 0) return;
      st.count--; saveCounter(mode, st); render(true); toast("Hitungan dikurangi 1");
    };
    document.getElementById("resetBtn").onclick = () =>
      confirmSheet(`Reset hitungan ${mode === "tawaf" ? "tawaf" : "sa'i"}?`, `Hitungan saat ini (${st.count}) akan kembali ke 0.`, "Ya, Reset", () => {
        st.count = 0; saveCounter(mode, st); render(true); toast("Hitungan direset ke 0", "ok");
      });
  };

  /* ---------------- PAKET & PERLENGKAPAN (+ keranjang WA) ---------------- */
  const CART_KEY = "cart";
  const loadCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch { return {}; } };
  let cart = loadCart();
  const saveCart = () => { localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartBar(); };
  const cartItems = () => Object.values(cart).filter((i) => i.qty > 0);

  function updateCartBar() {
    const bar = document.getElementById("cartBar");
    const items = cartItems();
    if (!items.length) { bar.classList.add("hidden"); return; }
    const total = items.reduce((s, i) => s + (Number(i.price) || 0) * i.qty, 0);
    const n = items.reduce((s, i) => s + i.qty, 0);
    document.getElementById("cartInfo").innerHTML = `${n} item • ${esc(rupiah(total))}`;
    bar.classList.remove("hidden");
  }
  const cartBar = document.getElementById("cartBar");
  cartBar.addEventListener("click", openCart);
  cartBar.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") openCart(); });

  function setQty(type, item, qty) {
    const key = type + ":" + item.id;
    if (qty <= 0) delete cart[key];
    else cart[key] = { type, id: item.id, name: item.name, price: item.price, qty, extra: type === "paket" ? (item.departure_date || "") : "" };
    saveCart();
  }

  const qtyControl = (type, id) => {
    const q = (cart[type + ":" + id] || {}).qty || 0;
    return q
      ? `<div class="qty" data-qty="${type}:${esc(id)}"><button data-d="-1" aria-label="Kurangi">−</button><span>${q}</span><button data-d="1" aria-label="Tambah">+</button></div>`
      : `<button class="btn sm" data-add="${type}:${esc(id)}">+ Pilih</button>`;
  };

  function bindQty(container, type, rows, rerender) {
    const byId = Object.fromEntries(rows.map((r) => [String(r.id), r]));
    container.querySelectorAll("[data-add]").forEach((b) =>
      b.addEventListener("click", () => { const id = b.dataset.add.split(":")[1]; setQty(type, byId[id], 1); toast("Ditambahkan ke pesanan", "ok"); rerender(); })
    );
    container.querySelectorAll("[data-qty]").forEach((w) => {
      const id = w.dataset.qty.split(":")[1];
      w.querySelectorAll("button").forEach((b) =>
        b.addEventListener("click", () => { const cur = (cart[type + ":" + id] || {}).qty || 0; setQty(type, byId[id], cur + Number(b.dataset.d)); rerender(); })
      );
    });
  }

  const imgBox = (url, icon) => {
    const u = safeUrl(url);
    return `<div class="card-img">${u ? `<img src="${esc(u)}" alt="" loading="lazy" decoding="async" onerror="this.replaceWith(document.createTextNode('${icon}'))">` : icon}</div>`;
  };

  pages.paket = () => {
    app.innerHTML = `${pageHead("Paket Umroh")}${notConfigured()}
      <div class="chips"><a class="chip active" href="#/paket">🧳 Paket Umroh</a><a class="chip" href="#/perlengkapan">🎒 Perlengkapan</a></div>
      <div id="list">${skeletonCards()}</div>`;
    const list = document.getElementById("list");
    withData("umrah_packages", { active: true, order: [["sort_order", true], ["departure_date", true]] }, function draw(rows) {
      if (rows === undefined) return;
      if (rows === null) { list.innerHTML = errorBox(); return; }
      if (!rows.length) { list.innerHTML = emptyBox("🧳", "Belum ada paket umroh yang ditawarkan."); return; }
      list.innerHTML = rows.map((p) => `
        <article class="card">
          ${safeUrl(p.image_url) ? `<img src="${esc(safeUrl(p.image_url))}" alt="" loading="lazy" decoding="async" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:12px;margin-bottom:.7rem;background:var(--green-soft)">` : ""}
          <h3>${esc(p.name)}</h3>
          <div style="display:flex;gap:.4rem;flex-wrap:wrap;margin-bottom:.4rem">
            ${p.duration_days ? `<span class="badge">⏱ ${esc(p.duration_days)} hari</span>` : ""}
            ${p.departure_date ? `<span class="badge warn">✈️ ${esc(tanggal(p.departure_date, { day: "numeric", month: "short", year: "numeric" }))}</span>` : ""}
            ${p.seats_left != null && p.seats_left !== "" ? `<span class="badge ${Number(p.seats_left) <= 0 ? "danger" : ""}">${Number(p.seats_left) <= 0 ? "Kuota penuh" : "Sisa " + esc(p.seats_left) + " kursi"}</span>` : ""}
          </div>
          ${p.description ? `<p class="muted" style="margin:.2rem 0 .5rem">${esc(p.description)}</p>` : ""}
          ${p.facilities ? `<div class="small"><b>Fasilitas:</b><ul style="margin:.2rem 0 .5rem;padding-left:1.2rem">${String(p.facilities).split(/\n|;/).filter((x) => x.trim()).map((f) => `<li>${esc(f.trim())}</li>`).join("")}</ul></div>` : ""}
          <div style="display:flex;justify-content:space-between;align-items:center;gap:.6rem;flex-wrap:wrap">
            <div class="price">${p.price ? esc(rupiah(p.price)) : "Hubungi kami"}</div>
            ${Number(p.seats_left) === 0 && p.seats_left !== null ? "" : qtyControl("paket", p.id)}
          </div>
        </article>`).join("");
      bindQty(list, "paket", rows, () => draw(rows));
    });
  };

  pages.perlengkapan = () => {
    const STOCK = { tersedia: ["Tersedia", ""], terbatas: ["Stok terbatas", "warn"], habis: ["Habis", "danger"] };
    app.innerHTML = `${pageHead("Perlengkapan Umroh")}${notConfigured()}
      <div class="chips"><a class="chip" href="#/paket">🧳 Paket Umroh</a><a class="chip active" href="#/perlengkapan">🎒 Perlengkapan</a></div>
      <div id="list">${skeletonCards()}</div>`;
    const list = document.getElementById("list");
    withData("equipment_items", { active: true }, function draw(rows) {
      if (rows === undefined) return;
      if (rows === null) { list.innerHTML = errorBox(); return; }
      if (!rows.length) { list.innerHTML = emptyBox("🎒", "Belum ada perlengkapan yang dijual."); return; }
      list.innerHTML = rows.map((it) => {
        const s = STOCK[it.stock_status] || STOCK.tersedia;
        return `<article class="card"><div class="card-row">
          ${imgBox(it.image_url, esc(it.icon || "🎒"))}
          <div style="flex:1;min-width:0">
            <h3 style="margin-bottom:.2rem">${esc(it.name)}</h3>
            <span class="badge ${s[1]}">${s[0]}</span>
            ${it.description ? `<p class="muted small" style="margin:.35rem 0">${esc(it.description)}</p>` : ""}
            <div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem;flex-wrap:wrap;margin-top:.3rem">
              <div class="price">${it.price ? esc(rupiah(it.price)) : "-"}</div>
              ${it.stock_status === "habis" ? "" : qtyControl("alat", it.id)}
            </div>
          </div></div></article>`;
      }).join("");
      bindQty(list, "alat", rows, () => draw(rows));
    });
  };

  function openCart() {
    const items = cartItems();
    const total = items.reduce((s, i) => s + (Number(i.price) || 0) * i.qty, 0);
    const savedName = localStorage.getItem("buyerName") || "";
    const wa = waNumber(settings && settings.whatsapp_number);
    const sheet = openSheet("🛒 Ringkasan Pesanan", `
      ${items.map((i) => `<div class="list-item" style="align-items:center">
          <div style="flex:1"><h4>${esc(i.name)}</h4><p class="muted small">${i.type === "paket" ? "Paket umroh" : "Perlengkapan"} • ${i.qty} × ${esc(rupiah(i.price) || "-")}</p></div>
          <div class="price" style="font-size:1rem">${esc(rupiah((Number(i.price) || 0) * i.qty))}</div>
        </div>`).join("")}
      <div style="display:flex;justify-content:space-between;font-weight:800;font-size:1.15rem;margin:.6rem 0 1rem"><span>Total perkiraan</span><span class="price">${esc(rupiah(total))}</span></div>
      <div class="field"><label for="buyerName">Nama pemesan</label><input id="buyerName" value="${esc(savedName)}" placeholder="Nama lengkap" autocomplete="name"></div>
      <div class="field"><label for="buyerNote">Catatan (opsional)</label><textarea id="buyerNote" placeholder="Mis. ukuran, jumlah jamaah, kota keberangkatan"></textarea></div>
      ${wa ? "" : `<div class="notice">Nomor WhatsApp travel belum diatur oleh admin.</div>`}
      <button class="btn wa block" id="sendWa" ${wa ? "" : "disabled"}>💬 Pesan via WhatsApp</button>
      <button class="btn danger block" id="clearCart" style="margin-top:.6rem">Kosongkan pesanan</button>`);
    sheet.querySelector("#sendWa").onclick = () => {
      const name = sheet.querySelector("#buyerName").value.trim();
      const note = sheet.querySelector("#buyerNote").value.trim();
      localStorage.setItem("buyerName", name);
      const travel = (settings && settings.travel_name) || "Travel";
      const lines = [
        `Assalamu'alaikum ${travel},`,
        `Saya ingin memesan:`,
        "",
        ...items.map((i, n) => `${n + 1}. ${i.name}${i.extra ? ` (berangkat ${tanggal(i.extra, { day: "numeric", month: "short", year: "numeric" })})` : ""} — ${i.qty} × ${rupiah(i.price) || "-"} = ${rupiah((Number(i.price) || 0) * i.qty)}`),
        "",
        `*Total perkiraan: ${rupiah(total)}*`,
        name ? `Nama: ${name}` : "",
        note ? `Catatan: ${note}` : "",
        "",
        "Mohon info ketersediaan & cara pembayarannya. Jazakumullahu khairan."
      ].filter((l, idx, arr) => !(l === "" && arr[idx - 1] === ""));
      window.open(`https://wa.me/${wa}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
    };
    sheet.querySelector("#clearCart").onclick = () => {
      cart = {}; saveCart(); closeSheet(); toast("Pesanan dikosongkan", "ok"); route();
    };
  }

  /* ---------------- HOTEL & PETA + PIN DARURAT ---------------- */
  const loadPins = () => { try { return JSON.parse(localStorage.getItem("pins")) || []; } catch { return []; } };
  const savePins = (p) => localStorage.setItem("pins", JSON.stringify(p));
  const routeUrl = (lat, lng, q) =>
    lat && lng ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(lat + "," + lng)}` : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q || "")}`;

  pages.hotel = () => {
    app.innerHTML = `${pageHead("Hotel & Peta")}${notConfigured()}
      <div class="card" style="border-color:#ecd9ae;background:var(--gold-soft)">
        <h3>📌 Pin Darurat / Titik Kumpul</h3>
        <p class="small muted" style="margin:0 0 .6rem">Simpan lokasi Anda saat ini (mis. pintu masjid, titik kumpul rombongan) agar mudah kembali. Tersimpan hanya di HP ini.</p>
        <button class="btn gold block" id="savePin">📍 Simpan Lokasi Saya Sekarang</button>
        <div id="pinList" style="margin-top:.6rem"></div>
      </div>
      <div class="chips" id="cityChips"></div>
      <div id="list">${skeletonCards(2)}</div>`;
    renderPins();
    document.getElementById("savePin").onclick = savePinNow;

    let city = "Semua";
    const list = document.getElementById("list");
    withData("hotels", { order: [["sort_order", true], ["city", true]] }, function draw(rows) {
      if (rows === undefined) return;
      if (rows === null) { list.innerHTML = errorBox(); return; }
      const cities = ["Semua", ...new Set(rows.map((h) => h.city).filter(Boolean))];
      document.getElementById("cityChips").innerHTML = cities.map((c) => `<button class="chip ${c === city ? "active" : ""}" data-city="${esc(c)}">${c === "Makkah" ? "🕋 " : c === "Madinah" ? "🕌 " : ""}${esc(c)}</button>`).join("");
      document.querySelectorAll("[data-city]").forEach((b) => (b.onclick = () => { city = b.dataset.city; draw(rows); }));
      const shown = rows.filter((h) => city === "Semua" || h.city === city);
      if (!shown.length) { list.innerHTML = emptyBox("🏨", "Data hotel belum tersedia."); return; }
      list.innerHTML = shown.map((h) => {
        const maps = safeUrl(h.maps_url);
        const hasCoord = h.latitude != null && h.longitude != null && h.latitude !== "" && h.longitude !== "";
        const dest = hasCoord ? routeUrl(h.latitude, h.longitude) : maps || routeUrl(null, null, h.name + " " + (h.address || h.city || ""));
        return `<article class="card">
          <div style="display:flex;justify-content:space-between;gap:.5rem;align-items:flex-start">
            <h3>🏨 ${esc(h.name)}</h3><span class="badge">${esc(h.city || "")}${h.phase ? " • " + esc(h.phase) : ""}</span>
          </div>
          ${h.landmark ? `<p style="margin:.2rem 0"><b>Patokan:</b> ${esc(h.landmark)}</p>` : ""}
          ${h.address ? `<p class="muted small" style="margin:.2rem 0">${esc(h.address)}</p>` : ""}
          ${h.notes ? `<p class="small" style="margin:.2rem 0">📝 ${esc(h.notes)}</p>` : ""}
          <div class="btn-row">
            <a class="btn" href="${esc(dest)}" target="_blank" rel="noopener">🧭 Rute ke Hotel</a>
            ${maps ? `<a class="btn outline" href="${esc(maps)}" target="_blank" rel="noopener">🗺️ Google Maps</a>` : ""}
            ${hasCoord ? `<button class="btn outline" data-map="${esc(h.latitude)},${esc(h.longitude)}">👁️ Lihat Peta</button>` : ""}
            ${h.phone ? `<a class="btn outline" href="tel:${esc(String(h.phone).replace(/[^\d+]/g, ""))}">📞 Telepon</a>` : ""}
          </div>
          <div class="map-slot"></div>
        </article>`;
      }).join("");
      list.querySelectorAll("[data-map]").forEach((b) => (b.onclick = () => {
        const slot = b.closest("article").querySelector(".map-slot");
        if (slot.innerHTML) { slot.innerHTML = ""; b.textContent = "👁️ Lihat Peta"; return; }
        slot.innerHTML = `<iframe class="map-frame" loading="lazy" referrerpolicy="no-referrer" title="Peta hotel" src="https://maps.google.com/maps?q=${encodeURIComponent(b.dataset.map)}&z=16&output=embed"></iframe>`;
        b.textContent = "🙈 Tutup Peta";
      }));
    });
  };

  function renderPins() {
    const el = document.getElementById("pinList");
    if (!el) return;
    const pins = loadPins();
    el.innerHTML = pins.length
      ? pins.map((p) => `<div class="list-item" style="align-items:center">
          <div style="flex:1;min-width:0"><h4>📍 ${esc(p.name)}</h4><p class="muted small">${new Date(p.time).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })} • ±${Math.round(p.acc || 0)} m</p></div>
          <a class="btn sm" href="${esc(routeUrl(p.lat, p.lng))}" target="_blank" rel="noopener">🧭 Rute</a>
          <button class="btn sm danger" data-delpin="${p.id}" aria-label="Hapus pin">🗑</button>
        </div>`).join("")
      : `<p class="small muted" style="margin:0">Belum ada pin tersimpan.</p>`;
    el.querySelectorAll("[data-delpin]").forEach((b) => (b.onclick = () =>
      confirmSheet("Hapus pin ini?", "Lokasi yang tersimpan akan dihapus dari HP ini.", "Hapus", () => {
        savePins(loadPins().filter((p) => String(p.id) !== b.dataset.delpin)); renderPins(); toast("Pin dihapus", "ok");
      })));
  }

  function savePinNow() {
    if (!navigator.geolocation) return toast("HP tidak mendukung GPS", "err");
    const btn = document.getElementById("savePin");
    btn.disabled = true; btn.textContent = "⏳ Mengambil lokasi…";
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        btn.disabled = false; btn.textContent = "📍 Simpan Lokasi Saya Sekarang";
        const sheet = openSheet("Beri nama pin", `
          <div class="field"><label for="pinName">Nama lokasi</label><input id="pinName" placeholder="mis. Titik kumpul Gate 79" value="Titik kumpul"></div>
          <button class="btn block" id="pinOk">💾 Simpan Pin</button>`);
        sheet.querySelector("#pinOk").onclick = () => {
          const pins = loadPins();
          pins.unshift({ id: Date.now(), name: sheet.querySelector("#pinName").value.trim() || "Pin", lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy, time: Date.now() });
          savePins(pins.slice(0, 20)); closeSheet(); renderPins(); toast("Lokasi tersimpan", "ok");
        };
      },
      (err) => {
        btn.disabled = false; btn.textContent = "📍 Simpan Lokasi Saya Sekarang";
        toast(err.code === 1 ? "Izin lokasi ditolak. Aktifkan di pengaturan HP." : "Gagal mengambil lokasi, coba lagi.", "err");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }

  /* ---------------- BUKU PANDUAN ---------------- */
  pages.buku = () => {
    app.innerHTML = `${pageHead("Buku Panduan Digital")}${notConfigured()}<div id="list">${skeletonCards(2)}</div>`;
    const list = document.getElementById("list");
    withData("guide_books", { active: true }, (rows) => {
      if (rows === undefined) return;
      if (rows === null) { list.innerHTML = errorBox(); return; }
      if (!rows.length) { list.innerHTML = emptyBox("📘", "Belum ada buku panduan yang diunggah."); return; }
      list.innerHTML = rows.map((b) => {
        const url = safeUrl(b.file_url);
        const size = b.file_size ? ` • ${(b.file_size / 1048576).toFixed(1)} MB` : "";
        return `<article class="card"><div class="card-row">
          <div class="card-img" style="width:64px;height:80px;font-size:2rem">📘</div>
          <div style="flex:1;min-width:0"><h3>${esc(b.title)}</h3>
            ${b.description ? `<p class="muted small" style="margin:.2rem 0">${esc(b.description)}</p>` : ""}
            <p class="small muted" style="margin:.2rem 0">PDF${size}</p>
            ${url ? `<div class="btn-row"><a class="btn" href="${esc(url)}" target="_blank" rel="noopener">📖 Baca</a><a class="btn outline" href="${esc(url)}" download>⬇️ Unduh</a></div>` : ""}
          </div></div></article>`;
      }).join("");
    });
  };

  /* ---------------- JADWAL / ITINERARY ---------------- */
  pages.jadwal = () => {
    app.innerHTML = `${pageHead("Jadwal Perjalanan")}${notConfigured()}<div id="list">${skeletonCards(3)}</div>`;
    const list = document.getElementById("list");
    withData("itinerary", { order: [["activity_date", true], ["day_number", true], ["start_time", true], ["sort_order", true]] }, (rows) => {
      if (rows === undefined) return;
      if (rows === null) { list.innerHTML = errorBox(); return; }
      if (!rows.length) { list.innerHTML = emptyBox("🗓️", "Jadwal perjalanan belum diumumkan."); return; }
      const groups = new Map();
      rows.forEach((r) => {
        const k = (r.activity_date || "") + "|" + (r.day_number || "");
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(r);
      });
      const today = new Date().toISOString().slice(0, 10);
      list.innerHTML = [...groups.values()].map((items) => {
        const f = items[0];
        const d = f.activity_date ? new Date(f.activity_date + "T00:00:00") : null;
        const isToday = f.activity_date === today;
        return `<article class="card" ${isToday ? 'style="border:2px solid var(--gold)"' : ""}>
          <div class="day">
            <div class="day-badge">${f.day_number ? `<small>Hari</small><b>${esc(f.day_number)}</b>` : `<b>${d ? d.getDate() : "•"}</b>`}${d ? `<small>${d.toLocaleDateString("id-ID", { month: "short" })}</small>` : ""}</div>
            <div style="flex:1;min-width:0">
              <h3 style="margin-bottom:.5rem">${f.activity_date ? esc(tanggal(f.activity_date)) : "Hari ke-" + esc(f.day_number)} ${isToday ? '<span class="badge warn">Hari ini</span>' : ""}</h3>
              ${items.map((it) => `<div class="timeline-item">
                ${it.start_time ? `<div class="time">🕘 ${esc(String(it.start_time).slice(0, 5))}</div>` : ""}
                <b>${esc(it.title)}</b>
                ${it.location ? `<div class="small muted">📍 ${esc(it.location)}</div>` : ""}
                ${it.description ? `<div class="small">${esc(it.description)}</div>` : ""}
              </div>`).join("")}
            </div>
          </div></article>`;
      }).join("");
    });
  };

  /* ------------------------------------------------------------------
     SHEET / DIALOG
     ------------------------------------------------------------------ */
  function openSheet(title, html) {
    closeSheet();
    const bg = document.createElement("div");
    bg.className = "sheet-bg"; bg.id = "sheetBg";
    bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="sheet-head"><h3>${esc(title)}</h3><button class="x-btn" aria-label="Tutup">✕</button></div>${html}</div>`;
    bg.addEventListener("click", (e) => { if (e.target === bg) closeSheet(); });
    bg.querySelector(".x-btn").onclick = closeSheet;
    document.body.appendChild(bg);
    return bg;
  }
  function closeSheet() { const s = document.getElementById("sheetBg"); if (s) s.remove(); }
  function confirmSheet(title, msg, okText, onOk) {
    const s = openSheet(title, `<p>${esc(msg)}</p><div class="btn-row"><button class="btn outline" id="cNo">Batal</button><button class="btn danger" id="cYes">${esc(okText)}</button></div>`);
    s.querySelector("#cNo").onclick = closeSheet;
    s.querySelector("#cYes").onclick = () => { closeSheet(); onOk(); };
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

  /* ------------------------------------------------------------------
     INSTALL PWA
     ------------------------------------------------------------------ */
  let deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredPrompt = e; renderInstallCard(); });
  function renderInstallCard() {
    const el = document.getElementById("installCard");
    if (!el) return;
    const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    if (standalone) { el.innerHTML = ""; return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (deferredPrompt) {
      el.innerHTML = `<div class="card"><h3>📲 Pasang di Layar HP</h3><p class="small muted" style="margin:0 0 .6rem">Buka aplikasi lebih cepat tanpa browser, tetap bisa dibaca saat sinyal lemah.</p><button class="btn block" id="installBtn">Pasang Aplikasi</button></div>`;
      document.getElementById("installBtn").onclick = async () => {
        deferredPrompt.prompt();
        const r = await deferredPrompt.userChoice;
        if (r.outcome === "accepted") toast("Aplikasi dipasang", "ok");
        deferredPrompt = null; renderInstallCard();
      };
    } else if (ios) {
      el.innerHTML = `<div class="card"><h3>📲 Pasang di Layar iPhone</h3><p class="small" style="margin:0">Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas) di Safari, lalu pilih <b>“Tambah ke Layar Utama”</b>.</p></div>`;
    } else el.innerHTML = "";
  }

  /* ------------------------------------------------------------------
     ROUTER
     ------------------------------------------------------------------ */
  const NAV_MAP = { home: "home", tatacara: "home", doa: "doa", amalan: "home", larangan: "home", counter: "counter", paket: "paket", perlengkapan: "paket", hotel: "hotel", buku: "home", jadwal: "home", sholat: "home", tempat: "home", bawaan: "home", peta: "home" };
  function route() {
    const [, name = "", sub = ""] = (location.hash || "#/").split("/");
    const key = pages[name] ? name : "home";
    currentRoute = location.hash + "#" + Date.now();
    closeSheet();
    stopTimer();
    if (activeMap) { try { activeMap.remove(); } catch {} activeMap = null; }
    app.innerHTML = "";
    pages[key](decodeURIComponent(sub));
    app.classList.remove("page"); void app.offsetWidth; app.classList.add("page");
    document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === NAV_MAP[key]));
    window.scrollTo(0, 0);
    updateCartBar();
  }
  window.addEventListener("hashchange", route);

  /* Status online/offline */
  const offlineBar = document.getElementById("offlineBar");
  const netState = () => offlineBar.classList.toggle("hidden", navigator.onLine);
  window.addEventListener("online", netState); window.addEventListener("offline", netState); netState();

  /* Mulai */
  route();
  loadSettings().then((s) => { settings = s; renderContact(); });

  /* Service worker (PWA) */
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch((e) => console.warn("SW gagal:", e)));
  }
})();
