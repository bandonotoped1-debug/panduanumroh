/* Autentikasi admin (Supabase Auth email/password) + pemeriksaan hak admin travel.
   Login saja TIDAK cukup: akun harus tercatat di tabel travel_members dengan peran
   owner/admin untuk travel tersebut. Semua tabel juga dilindungi RLS di database. */
import { getClient, isConfigured } from "./supabase-client.js";

let client = null;
export const auth = { user: null, memberships: [], demo: !isConfigured };

export async function initAuth() {
  if (!isConfigured) return { demo: true };
  client = await getClient();
  if (!client) return { error: "Tidak dapat memuat pustaka Supabase. Periksa koneksi internet." };
  const { data } = await client.auth.getSession();
  auth.user = data.session ? data.session.user : null;
  return { client, user: auth.user };
}
export const getAuthClient = () => client;

export async function signIn(email, password) {
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  auth.user = data.user;
  return data.user;
}

export async function signOut() {
  adminCache.clear();
  auth.user = null;
  auth.memberships = [];
  if (client) await client.auth.signOut().catch(() => {});
}

/** Daftar travel yang dikelola akun ini (owner/admin) */
export async function loadMemberships() {
  const { data, error } = await client
    .from("travel_members")
    .select("role, travel:travels(id, slug, name, is_active)")
    .eq("user_id", auth.user.id)
    .in("role", ["owner", "admin"]);
  if (error) throw error;
  auth.memberships = (data || []).filter((m) => m.travel);
  return auth.memberships;
}

/** Pemeriksaan hak admin sebelum setiap operasi database (cache singkat 60 detik).
    Sumber kebenaran tetap RLS + fungsi is_travel_admin() di database. */
const adminCache = new Map();
export async function ensureAdmin(travelId) {
  if (auth.demo) return true;
  const { data: s } = await client.auth.getSession();
  if (!s.session) { const e = new Error("Sesi login berakhir. Silakan masuk kembali."); e.code = "SESSION"; throw e; }
  const hit = adminCache.get(travelId);
  if (hit && Date.now() - hit < 60000) return true;
  const { data, error } = await client.rpc("is_travel_admin", { p_travel_id: travelId });
  if (error) throw error;
  if (data !== true) { const e = new Error("Akun Anda tidak memiliki hak admin untuk travel ini."); e.code = "FORBIDDEN"; throw e; }
  adminCache.set(travelId, Date.now());
  return true;
}

export function onAuthChange(fn) {
  if (client) client.auth.onAuthStateChange((evt, session) => fn(evt, session));
}
