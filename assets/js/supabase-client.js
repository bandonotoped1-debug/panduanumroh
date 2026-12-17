/* Inisialisasi koneksi Supabase (SDK v2 via CDN, ES Module).
   Bila config belum diisi atau CDN gagal dimuat, aplikasi berjalan
   dalam MODE DEMO (data contoh yang ditandai jelas). */
import { CONFIG } from "/config.js";

const SDK_URL = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

export const isConfigured =
  !!CONFIG.SUPABASE_URL && !CONFIG.SUPABASE_URL.includes("YOUR-PROJECT") &&
  !!CONFIG.SUPABASE_ANON_KEY && !CONFIG.SUPABASE_ANON_KEY.includes("YOUR-");

let clientPromise = null;

/** Mengembalikan client Supabase, atau null bila belum dikonfigurasi / gagal dimuat */
export function getClient() {
  if (!isConfigured) return Promise.resolve(null);
  if (!clientPromise) {
    clientPromise = import(SDK_URL)
      .then(({ createClient }) =>
        createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
        })
      )
      .catch((e) => { console.warn("Supabase SDK gagal dimuat:", e); clientPromise = null; return null; });
  }
  return clientPromise;
}

/** Slug travel aktif: /travel/<slug>/ → ?travel=<slug> → default config */
export function currentSlug() {
  const m = location.pathname.match(/\/travel\/([a-z0-9-]+)/i);
  if (m) return m[1].toLowerCase();
  const q = new URLSearchParams(location.search).get("travel");
  if (q && /^[a-z0-9-]+$/i.test(q)) return q.toLowerCase();
  return CONFIG.DEFAULT_TRAVEL_SLUG;
}

export { CONFIG };
