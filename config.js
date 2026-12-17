/* =====================================================================
   KONFIGURASI APLIKASI — ISI BAGIAN INI
   ---------------------------------------------------------------------
   Supabase Dashboard → Project Settings → API:
   - SUPABASE_URL      : "Project URL"
   - SUPABASE_ANON_KEY : kunci "anon" / "publishable" (aman di browser,
                         karena semua akses dilindungi Row Level Security)
   JANGAN PERNAH menaruh SERVICE_ROLE_KEY di file ini atau di frontend.
   ===================================================================== */
export const CONFIG = {
  SUPABASE_URL: "https://fcpiajaaejkfvkcenovr.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_jOiXOmw6uUove7nbNQS7KA_FT6vElHJ",

  // Travel yang tampil di halaman utama "/" (slug dari tabel travels).
  // Travel lain dibuka lewat URL /travel/<slug>/ atau ?travel=<slug>
  DEFAULT_TRAVEL_SLUG: "haramainku",

  // Nama bucket Supabase Storage (samakan dengan supabase/storage-policies.sql)
  BUCKETS: {
    logos: "travel-logos",
    packages: "package-images",
    equipment: "equipment-images",
    books: "guide-books"
  }
};
