/* Manifest PWA per travel: /travel/<slug>/manifest.webmanifest
   (di-rewrite ke /api/manifest?slug=<slug> oleh vercel.json).
   Nama travel dibaca dari Supabase bila env SUPABASE_URL & SUPABASE_ANON_KEY
   diisi di Vercel (hanya kunci anon publik; JANGAN service role key).
   Bila tidak tersedia, tetap mengembalikan manifest dengan start_url travel. */
const BASE = {
  name: "Panduan Umroh",
  short_name: "Umroh",
  description: "Panduan umroh sesuai tuntunan Al-Qur'an & hadits Nabi Muhammad ﷺ",
  lang: "id",
  display: "standalone",
  orientation: "portrait",
  background_color: "#f4f7f5",
  theme_color: "#087A4B",
  icons: [
    { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
  ]
};

module.exports = async (req, res) => {
  const slug = String((req.query && req.query.slug) || "").toLowerCase();
  const m = { ...BASE };
  if (/^[a-z0-9-]{2,50}$/.test(slug)) {
    const base = `/travel/${slug}/`;
    Object.assign(m, { id: base, start_url: base, scope: base });
    const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
    if (url && key) {
      try {
        const r = await fetch(`${url}/rest/v1/travels?slug=eq.${encodeURIComponent(slug)}&is_active=eq.true&select=name,travel_settings(tagline)`, {
          headers: { apikey: key, Authorization: `Bearer ${key}` }
        });
        const rows = r.ok ? await r.json() : [];
        if (rows[0] && rows[0].name) {
          m.name = `${rows[0].name} • Panduan Umroh`;
          m.short_name = rows[0].name.length <= 14 ? rows[0].name : rows[0].name.slice(0, 12) + "…";
          const s = Array.isArray(rows[0].travel_settings) ? rows[0].travel_settings[0] : rows[0].travel_settings;
          if (s && s.tagline) m.description = s.tagline;
        }
      } catch (e) { /* tetap kembalikan manifest dasar */ }
    }
  } else {
    Object.assign(m, { id: "/", start_url: "/", scope: "/" });
  }
  res.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300, s-maxage=3600");
  res.status(200).send(JSON.stringify(m));
};
