/* =====================================================================
   KONFIGURASI APLIKASI — ISI BAGIAN INI SAJA
   ---------------------------------------------------------------------
   Ambil nilainya di Supabase Dashboard → Project Settings → API:
   - SUPABASE_URL      : "Project URL"
   - SUPABASE_ANON_KEY : "anon public" key (aman dipakai di browser,
                         karena data dilindungi Row Level Security)
   JANGAN PERNAH menaruh "service_role" key di file ini.
   ===================================================================== */
window.APP_CONFIG = {
  SUPABASE_URL: "https://YOUR-PROJECT-REF.supabase.co",
  SUPABASE_ANON_KEY: "YOUR-SUPABASE-ANON-KEY",

  // Nama bucket Supabase Storage (samakan dengan skrip SQL)
  BUCKETS: {
    assets: "travel-assets",   // logo travel
    products: "product-images", // foto paket & perlengkapan
    books: "guide-books"        // buku panduan PDF
  },

  // Dipakai bila data travel belum diisi di panel admin
  DEFAULT_TRAVEL_NAME: "Panduan Umroh",
  DEFAULT_TAGLINE: "Sesuai Al-Qur'an & Hadits Nabi ﷺ"
};
