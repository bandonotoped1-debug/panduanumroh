/* =====================================================================
   WAKTU SHOLAT SAUDI — dihitung langsung di HP (tanpa internet)
   Metode Umm al-Qura (resmi Arab Saudi):
     Subuh  : matahari 18,5° di bawah ufuk
     Ashar  : bayangan = 1× panjang benda (+ bayangan zawal)
     Isya   : 90 menit setelah Maghrib (120 menit di bulan Ramadhan)
   Zona waktu Arab Saudi: UTC+3 (tanpa daylight saving).
   ===================================================================== */
(function () {
  const CITIES = {
    makkah: { name: "Makkah", lat: 21.4225, lng: 39.8262 },
    madinah: { name: "Madinah", lat: 24.4672, lng: 39.6111 },
    jeddah: { name: "Jeddah", lat: 21.4858, lng: 39.1925 }
  };
  const SAUDI_TZ = 3;
  const PRAYERS = [
    ["fajr", "Subuh"], ["sunrise", "Syuruq (terbit)"], ["dhuhr", "Dzuhur"],
    ["asr", "Ashar"], ["maghrib", "Maghrib"], ["isha", "Isya"]
  ];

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

  /** Bulan Hijriah (Umm al-Qura) via Intl, null bila tidak didukung */
  function hijri(dateUTC) {
    try {
      const f = new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
      const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric", timeZone: "UTC" }).formatToParts(dateUTC);
      const month = Number((parts.find((p) => p.type === "month") || {}).value);
      return { text: f.format(dateUTC), month };
    } catch { return null; }
  }

  /** Hitung waktu sholat (jam desimal, waktu Saudi) untuk tanggal y-m-d */
  function compute(cityKey, y, m, d) {
    const c = CITIES[cityKey] || CITIES.makkah;
    const jd = julian(y, m, d) - c.lng / 360;
    const s = sun(jd + 0.5);
    const noon = fix(12 - s.eqt, 24);
    const dhuhr = noon + SAUDI_TZ - c.lng / 15;
    const T = (angle) =>
      deg(Math.acos((-Math.sin(rad(angle)) - Math.sin(rad(s.decl)) * Math.sin(rad(c.lat))) / (Math.cos(rad(s.decl)) * Math.cos(rad(c.lat))))) / 15;
    const asrAlt = -deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(c.lat - s.decl))))));
    const h = hijri(new Date(Date.UTC(y, m - 1, d, 12)));
    const ramadan = h && h.month === 9;
    const maghrib = dhuhr + T(0.833);
    return {
      city: c.name, hijri: h ? h.text : "", ramadan,
      times: {
        fajr: dhuhr - T(18.5),
        sunrise: dhuhr - T(0.833),
        dhuhr,
        asr: dhuhr + T(asrAlt),
        maghrib,
        isha: maghrib + (ramadan ? 120 : 90) / 60
      }
    };
  }

  /** Waktu "sekarang" di Arab Saudi, apa pun zona waktu HP */
  function saudiNow() {
    const n = new Date(Date.now() + SAUDI_TZ * 3600000);
    return { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate(), hours: n.getUTCHours() + n.getUTCMinutes() / 60 + n.getUTCSeconds() / 3600 };
  }

  /** Format jam desimal → "HH:MM" (dibulatkan ke menit atas, seperti jadwal resmi) */
  function fmt(t) {
    if (!isFinite(t)) return "--:--";
    let mins = Math.ceil(fix(t, 24) * 60 - 1e-6);
    mins = ((mins % 1440) + 1440) % 1440;
    return String(Math.floor(mins / 60)).padStart(2, "0") + ":" + String(mins % 60).padStart(2, "0");
  }

  window.PRAYER = { CITIES, PRAYERS, compute, saudiNow, fmt, fix };
})();
