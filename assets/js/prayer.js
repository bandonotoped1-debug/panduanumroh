/* =====================================================================
   WAKTU SHOLAT SAUDI — dihitung langsung di HP (tanpa internet)
   Metode Umm al-Qura (resmi Arab Saudi):
     Subuh : matahari 18,5° di bawah ufuk
     Ashar : bayangan = 1× panjang benda (+ bayangan zawal)
     Isya  : 90 menit setelah Maghrib (120 menit di bulan Ramadhan)
   Zona waktu Arab Saudi: UTC+3 (tanpa daylight saving).
   Pengaturan selisih jam disimpan di localStorage ("prayerCfg").
   ===================================================================== */
import { esc, toast, store, pageHead } from "./utils.js";
import { onLeave } from "./data.js";

export const CITIES = {
  makkah: { name: "Makkah", lat: 21.4225, lng: 39.8262 },
  madinah: { name: "Madinah", lat: 24.4672, lng: 39.6111 },
  jeddah: { name: "Jeddah", lat: 21.4858, lng: 39.1925 }
};
const SAUDI_TZ = 3;
export const PRAYERS = [["fajr", "Subuh"], ["sunrise", "Syuruq (terbit)"], ["dhuhr", "Dzuhur"], ["asr", "Ashar"], ["maghrib", "Maghrib"], ["isha", "Isya"]];

const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };

function julian(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}
function sun(jd) {
  const D = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360);
  const q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g)), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = fix(deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15, 24);
  return { decl: deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))), eqt: q / 15 - RA };
}
function hijri(dateUTC) {
  try {
    const f = new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric", timeZone: "UTC" }).formatToParts(dateUTC);
    return { text: f.format(dateUTC), month: Number((parts.find((p) => p.type === "month") || {}).value) };
  } catch { return null; }
}

/** Waktu sholat (jam desimal, waktu Saudi) untuk tanggal y-m-d */
export function compute(cityKey, y, m, d) {
  const c = CITIES[cityKey] || CITIES.makkah;
  const jd = julian(y, m, d) - c.lng / 360;
  const s = sun(jd + 0.5);
  const dhuhr = fix(12 - s.eqt, 24) + SAUDI_TZ - c.lng / 15;
  const T = (angle) => deg(Math.acos((-Math.sin(rad(angle)) - Math.sin(rad(s.decl)) * Math.sin(rad(c.lat))) / (Math.cos(rad(s.decl)) * Math.cos(rad(c.lat))))) / 15;
  const asrAlt = -deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(c.lat - s.decl))))));
  const h = hijri(new Date(Date.UTC(y, m - 1, d, 12)));
  const ramadan = !!h && h.month === 9;
  const maghrib = dhuhr + T(0.833);
  return {
    city: c.name, hijri: h ? h.text : "", ramadan,
    times: { fajr: dhuhr - T(18.5), sunrise: dhuhr - T(0.833), dhuhr, asr: dhuhr + T(asrAlt), maghrib, isha: maghrib + (ramadan ? 120 : 90) / 60 }
  };
}
export function saudiNow() {
  const n = new Date(Date.now() + SAUDI_TZ * 3600000);
  return { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate(), hours: n.getUTCHours() + n.getUTCMinutes() / 60 + n.getUTCSeconds() / 3600 };
}
export function fmt(t) {
  if (!isFinite(t)) return "--:--";
  let mins = Math.ceil(fix(t, 24) * 60 - 1e-6);
  mins = ((mins % 1440) + 1440) % 1440;
  return String(Math.floor(mins / 60)).padStart(2, "0") + ":" + String(mins % 60).padStart(2, "0");
}

/* ---------- Pengaturan pengguna ---------- */
const OFFSET_PRESETS = [["WIB", 4], ["WITA", 5], ["WIT", 6]];
export function prayerCfg() {
  const c = store.get("prayerCfg", {}) || {};
  return { city: CITIES[c.city] ? c.city : "makkah", offset: typeof c.offset === "number" ? c.offset : 4, label: c.label || "WIB", adj: c.adj || {} };
}
const saveCfg = (c) => store.set("prayerCfg", c);
const adjTimes = (res, cfg) => Object.fromEntries(Object.entries(res.times).map(([k, v]) => [k, v + (Number(cfg.adj[k]) || 0) / 60]));
const durText = (h) => { const m = Math.max(0, Math.round(h * 60)); return (m >= 60 ? Math.floor(m / 60) + " jam " : "") + (m % 60) + " menit"; };
const ymd = (n) => `${n.y}-${String(n.m).padStart(2, "0")}-${String(n.d).padStart(2, "0")}`;

export function nextPrayer(cfg = prayerCfg()) {
  const now = saudiNow();
  const res = compute(cfg.city, now.y, now.m, now.d);
  const t = adjTimes(res, cfg);
  let key = ["fajr", "dhuhr", "asr", "maghrib", "isha"].find((k) => t[k] > now.hours), val, wait;
  if (key) { val = t[key]; wait = val - now.hours; }
  else {
    const tm = new Date(Date.UTC(now.y, now.m - 1, now.d + 1));
    const r2 = compute(cfg.city, tm.getUTCFullYear(), tm.getUTCMonth() + 1, tm.getUTCDate());
    key = "fajr"; val = r2.times.fajr + (Number(cfg.adj.fajr) || 0) / 60; wait = val + 24 - now.hours;
  }
  return { key, name: PRAYERS.find((p) => p[0] === key)[1], city: res.city, saudi: fmt(val), local: fmt(val + cfg.offset), left: durText(wait) };
}

/** Kartu ringkas "sholat berikutnya" di beranda */
export function mountNextPrayer(el) {
  const tick = () => {
    if (!el.isConnected) return;
    const cfg = prayerCfg(), np = nextPrayer(cfg);
    el.innerHTML = `<span class="np-ico" aria-hidden="true">🕰️</span>
      <span class="np-txt"><small>Sholat berikutnya • ${esc(np.city)}</small>
      <b>${esc(np.name)} ${esc(np.saudi)} <em>waktu Saudi</em></b>
      <small>= ${esc(np.local)} ${esc(cfg.label)} • ${esc(np.left)} lagi</small></span><span class="chev" aria-hidden="true">›</span>`;
  };
  tick();
  const t = setInterval(tick, 15000);
  onLeave(() => clearInterval(t));
}

/* ---------- Halaman Waktu Sholat ---------- */
function sholat(app) {
  const cfg = prayerCfg();
  let dateStr = ymd(saudiNow());
  app.innerHTML = `${pageHead("Waktu Sholat Saudi", "Metode Umm al-Qura, dihitung di HP tanpa internet")}
    <div class="chips">${Object.entries(CITIES).map(([k, c]) => `<button class="chip ${k === cfg.city ? "active" : ""}" data-city="${k}">${k === "madinah" ? "🕌" : "🕋"} ${c.name}</button>`).join("")}</div>
    <div class="grid-lg-2">
    <div>
      <div class="card clock-card">
        <div class="grid-2 center">
          <div><div class="small muted">Jam Saudi sekarang</div><div class="clock" id="clkSaudi">--:--:--</div></div>
          <div><div class="small muted">Jam ${esc(cfg.label)} (${cfg.offset >= 0 ? "+" : ""}${cfg.offset} jam)</div><div class="clock" id="clkLocal">--:--:--</div></div>
        </div>
        <div class="center small muted" id="hijriTxt"></div>
        <div class="direction" id="nextBox"></div>
      </div>
      <div class="card">
        <div class="row-between"><h3>📅 Jadwal</h3><input type="date" id="pDate" value="${dateStr}" class="input-inline" aria-label="Pilih tanggal"></div>
        <table class="ptable"><thead><tr><th>Sholat</th><th>Saudi</th><th>${esc(cfg.label)}</th></tr></thead><tbody id="pBody"></tbody></table>
        <p class="small muted">Bila berbeda 1–2 menit dengan jadwal masjid setempat, sesuaikan koreksi menit di bawah.</p>
      </div>
    </div>
    <details class="card more-box">
      <summary>⚙️ Atur selisih jam &amp; koreksi menit</summary>
      <h3>Selisih Waktu Indonesia – Saudi</h3>
      <p class="small muted">Saudi = UTC+3. WIB lebih maju 4 jam, WITA 5 jam, WIT 6 jam.</p>
      <div class="btn-row">${OFFSET_PRESETS.map(([l, o]) => `<button class="btn sm ${cfg.label === l && cfg.offset === o ? "" : "outline"}" data-preset="${l}|${o}">${l} (+${o})</button>`).join("")}</div>
      <div class="center" style="margin-top:.8rem"><div class="qty"><button data-off="-0.5" aria-label="Kurangi setengah jam">−</button><span style="min-width:90px">${cfg.offset >= 0 ? "+" : ""}${cfg.offset} jam</span><button data-off="0.5" aria-label="Tambah setengah jam">+</button></div></div>
      <h3 style="margin-top:1.1rem">⏱️ Koreksi per Waktu Sholat (menit)</h3>
      <div id="adjList"></div>
      <button class="btn outline block" id="adjReset">↺ Kembalikan ke Default</button>
    </details>
    </div>`;

  const draw = () => {
    const c = prayerCfg();
    const [y, m, d] = dateStr.split("-").map(Number);
    const res = compute(c.city, y, m, d);
    const t = adjTimes(res, c);
    const np = nextPrayer(c);
    const isToday = dateStr === ymd(saudiNow());
    app.querySelector("#pBody").innerHTML = PRAYERS.map(([k, n]) => {
      const shift = t[k] + c.offset >= 24 ? " <small>(+1 hari)</small>" : t[k] + c.offset < 0 ? " <small>(−1 hari)</small>" : "";
      return `<tr class="${isToday && np.key === k ? "now" : ""} ${k === "sunrise" ? "muted" : ""}"><td>${n}</td><td><b>${fmt(t[k])}</b></td><td>${fmt(t[k] + c.offset)}${shift}</td></tr>`;
    }).join("");
    app.querySelector("#hijriTxt").textContent = (res.hijri || "") + (res.ramadan ? " • Ramadhan: Isya 120 menit setelah Maghrib" : "");
    app.querySelector("#nextBox").innerHTML = `Berikutnya: <b>${esc(np.name)} ${esc(np.saudi)}</b> (${esc(np.left)} lagi)`;
    app.querySelector("#adjList").innerHTML = PRAYERS.filter(([k]) => k !== "sunrise").map(([k, n]) => `
      <div class="list-item center-y"><div class="grow"><b>${n}</b></div>
      <div class="qty"><button data-adj="${k}|-1" aria-label="Kurangi 1 menit ${n}">−</button><span>${(c.adj[k] || 0) > 0 ? "+" : ""}${c.adj[k] || 0}</span><button data-adj="${k}|1" aria-label="Tambah 1 menit ${n}">+</button></div></div>`).join("");
    app.querySelectorAll("[data-adj]").forEach((b) => (b.onclick = () => {
      const [k, v] = b.dataset.adj.split("|"); const cc = prayerCfg();
      cc.adj[k] = Math.max(-30, Math.min(30, (Number(cc.adj[k]) || 0) + Number(v))); saveCfg(cc); draw();
    }));
  };
  const tick = () => {
    const c = prayerCfg();
    const ms = Date.now() + 3 * 3600000;
    const f = (x) => new Date(x).toISOString().slice(11, 19);
    const a = app.querySelector("#clkSaudi"), b = app.querySelector("#clkLocal");
    if (a) a.textContent = f(ms);
    if (b) b.textContent = f(ms + c.offset * 3600000);
  };
  const setOffset = (label, offset) => {
    const c = prayerCfg(); c.offset = Math.max(-12, Math.min(12, offset)); c.label = label; saveCfg(c);
    toast(`Selisih waktu: ${c.offset >= 0 ? "+" : ""}${c.offset} jam (${label})`, "ok"); sholat(app);
  };
  app.querySelectorAll("[data-city]").forEach((b) => (b.onclick = () => { const c = prayerCfg(); c.city = b.dataset.city; saveCfg(c); sholat(app); }));
  app.querySelectorAll("[data-preset]").forEach((b) => (b.onclick = () => { const [l, o] = b.dataset.preset.split("|"); setOffset(l, Number(o)); }));
  app.querySelectorAll("[data-off]").forEach((b) => (b.onclick = () => {
    const o = prayerCfg().offset + Number(b.dataset.off);
    const p = OFFSET_PRESETS.find((x) => x[1] === o);
    setOffset(p ? p[0] : "Lokal", o);
  }));
  app.querySelector("#pDate").onchange = (e) => { if (e.target.value) { dateStr = e.target.value; draw(); } };
  app.querySelector("#adjReset").onclick = () => { const c = prayerCfg(); c.adj = {}; saveCfg(c); draw(); toast("Koreksi menit dikembalikan ke default", "ok"); };
  draw(); tick();
  const t = setInterval(() => { tick(); if (new Date().getSeconds() === 0) draw(); }, 1000);
  onLeave(() => clearInterval(t));
}

export const pages = { sholat };
