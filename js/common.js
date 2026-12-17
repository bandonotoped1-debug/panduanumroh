/* =====================================================================
   Fungsi bersama: koneksi Supabase, identitas travel, toast, format.
   Dipakai oleh halaman jamaah (app.js) dan panel admin (admin.js).
   ===================================================================== */
(function () {
  const CFG = window.APP_CONFIG || {};
  const configured =
    CFG.SUPABASE_URL && !CFG.SUPABASE_URL.includes("YOUR-PROJECT") &&
    CFG.SUPABASE_ANON_KEY && !CFG.SUPABASE_ANON_KEY.includes("YOUR-");

  let client = null;
  if (configured && window.supabase && window.supabase.createClient) {
    client = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true }
    });
  }

  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const rupiah = (n) =>
    n == null || n === "" ? "" : "Rp " + Number(n).toLocaleString("id-ID", { maximumFractionDigits: 0 });

  const tanggal = (d, opt) => {
    if (!d) return "";
    const dt = new Date(d + (String(d).length === 10 ? "T00:00:00" : ""));
    if (isNaN(dt)) return d;
    return dt.toLocaleDateString("id-ID", opt || { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  };

  /** Hanya izinkan URL http(s) agar data dari DB tidak bisa menyisipkan javascript: */
  const safeUrl = (u) => {
    if (!u) return "";
    try { const x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : ""; } catch { return ""; }
  };

  /** Normalisasi nomor WA ke format internasional tanpa + (62xxx) */
  const waNumber = (n) => {
    let d = String(n || "").replace(/\D/g, "");
    if (d.startsWith("0")) d = "62" + d.slice(1);
    return d;
  };

  // ---------- Toast ----------
  function toast(msg, type) {
    let wrap = document.querySelector(".toast-wrap");
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; wrap.setAttribute("aria-live", "polite"); document.body.appendChild(wrap); }
    const t = document.createElement("div");
    t.className = "toast " + (type || "");
    t.textContent = msg;
    wrap.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }

  // ---------- Cache ringan localStorage ----------
  const cache = {
    get(key) { try { return JSON.parse(localStorage.getItem("cache:" + key)); } catch { return null; } },
    set(key, val) { try { localStorage.setItem("cache:" + key, JSON.stringify({ t: Date.now(), v: val })); } catch {} }
  };

  // ---------- Identitas travel ----------
  function initials(name) {
    return (name || "PU").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  }

  function applyBrand(s) {
    const name = (s && s.travel_name) || CFG.DEFAULT_TRAVEL_NAME || "Panduan Umroh";
    const tagline = (s && s.tagline) || CFG.DEFAULT_TAGLINE || "";
    const logo = safeUrl(s && s.logo_url);

    document.querySelectorAll("[data-brand-name]").forEach((el) => (el.textContent = name));
    document.querySelectorAll("[data-brand-tagline]").forEach((el) => (el.textContent = tagline));
    document.querySelectorAll("[data-brand-logo]").forEach((el) => {
      el.innerHTML = "";
      const fb = document.createElement("span");
      fb.className = "fallback"; fb.textContent = initials(name);
      if (logo) {
        const img = new Image();
        img.alt = "Logo " + name; img.decoding = "async";
        img.onload = () => { el.innerHTML = ""; el.appendChild(img); };
        img.onerror = () => { el.innerHTML = ""; el.appendChild(fb); };
        el.appendChild(fb); // tampil dulu sambil memuat
        img.src = logo;
      } else el.appendChild(fb);
    });

    const isAdmin = document.body.dataset.page === "admin";
    document.title = isAdmin ? "Admin • " + name : name;
    setMeta("apple-mobile-web-app-title", name);
    setMeta("application-name", name);
    if (logo) setLink("apple-touch-icon", logo);
    if (!isAdmin) updateManifest(name, tagline, logo);
  }

  function setMeta(name, content) {
    let m = document.querySelector(`meta[name="${name}"]`);
    if (!m) { m = document.createElement("meta"); m.name = name; document.head.appendChild(m); }
    m.content = content;
  }
  function setLink(rel, href) {
    let l = document.querySelector(`link[rel="${rel}"]`);
    if (!l) { l = document.createElement("link"); l.rel = rel; document.head.appendChild(l); }
    l.href = href;
  }

  /** Membuat manifest dinamis agar nama & logo travel menjadi identitas PWA.
      (Browser yang tidak mendukung tetap memakai manifest.webmanifest statis.) */
  function updateManifest(name, tagline, logo) {
    try {
      const base = new URL("./", location.href).href;
      const icons = [
        { src: base + "icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: base + "icons/icon-512.png", sizes: "512x512", type: "image/png" },
        { src: base + "icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
      ];
      if (logo) icons.unshift({ src: logo, sizes: "any", purpose: "any" });
      const manifest = {
        name, short_name: name.length > 12 ? name.split(" ")[0] : name, description: tagline,
        start_url: base + "index.html", scope: base, display: "standalone",
        background_color: "#f6f8f6", theme_color: "#0b5d3b", lang: "id", icons
      };
      const blob = new Blob([JSON.stringify(manifest)], { type: "application/manifest+json" });
      setLink("manifest", URL.createObjectURL(blob));
    } catch (e) { /* abaikan */ }
  }

  async function loadSettings() {
    const cached = cache.get("settings");
    if (cached) applyBrand(cached.v);
    if (!client) { if (!cached) applyBrand(null); return cached ? cached.v : null; }
    try {
      const { data, error } = await client.from("travel_settings").select("*").eq("id", 1).maybeSingle();
      if (error) throw error;
      cache.set("settings", data);
      applyBrand(data);
      return data;
    } catch (e) {
      console.warn("Gagal memuat travel_settings:", e.message);
      if (!cached) applyBrand(null);
      return cached ? cached.v : null;
    }
  }

  window.UMROH = { CFG, client, configured: !!client, esc, rupiah, tanggal, safeUrl, waNumber, toast, cache, applyBrand, loadSettings };
})();
