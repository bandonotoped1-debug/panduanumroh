/* Lapisan data halaman jamaah: identitas travel aktif + data publik per travel.
   Urutan sumber: Supabase → cache ringan (offline) → data demo (belum dikonfigurasi). */
import { getClient, currentSlug, isConfigured } from "./supabase-client.js";
import { DEMO } from "./demo-data.js";
import { cache } from "./utils.js";

export const ctx = { slug: currentSlug(), travel: null, settings: {}, client: null, demo: false, offline: false, notFound: false };

export async function loadTravel() {
  ctx.client = await getClient();
  const key = "travel:" + ctx.slug;
  const cached = cache.get(key);

  if (!isConfigured) {
    Object.assign(ctx, { demo: true, travel: DEMO.travel, settings: DEMO.settings });
    return ctx;
  }
  if (!ctx.client) {
    if (cached) Object.assign(ctx, { offline: true, travel: cached.v.travel, settings: cached.v.settings || {} });
    else ctx.offline = true;
    return ctx;
  }
  try {
    const { data, error } = await ctx.client
      .from("travels").select("id, slug, name, is_active, travel_settings(*)")
      .eq("slug", ctx.slug).eq("is_active", true).maybeSingle();
    if (error) throw error;
    if (!data) { ctx.notFound = true; return ctx; }
    const settings = Array.isArray(data.travel_settings) ? data.travel_settings[0] || {} : data.travel_settings || {};
    delete data.travel_settings;
    Object.assign(ctx, { travel: data, settings });
    cache.set(key, { travel: data, settings });
  } catch (e) {
    console.warn("Gagal memuat travel:", e.message);
    if (cached) Object.assign(ctx, { offline: true, travel: cached.v.travel, settings: cached.v.settings || {} });
    else ctx.offline = true;
  }
  return ctx;
}

const sortBy = (rows, order) =>
  [...rows].sort((a, b) => {
    for (const [col, asc] of order) {
      const x = a[col], y = b[col];
      if (x == y) continue;
      if (x == null) return 1;
      if (y == null) return -1;
      return (x > y ? 1 : -1) * (asc ? 1 : -1);
    }
    return 0;
  });

/** Ambil data publik milik travel aktif. Mengembalikan { rows, cached, error } */
export async function fetchPublic(table, opts = {}) {
  const order = opts.order || [["sort_order", true]];
  if (ctx.demo) {
    let rows = DEMO[table] || [];
    if (opts.active) rows = rows.filter((r) => r.is_active !== false);
    return { rows: sortBy(rows, order), cached: false };
  }
  const key = `t:${ctx.slug}:${table}`;
  const cached = cache.get(key);
  if (!ctx.client || !ctx.travel) return { rows: cached ? cached.v : null, cached: !!cached, error: !cached };
  try {
    let q = ctx.client.from(table).select(opts.select || "*").eq("travel_id", ctx.travel.id);
    if (opts.active) q = q.eq("is_active", true);
    order.forEach(([c, a]) => (q = q.order(c, { ascending: a, nullsFirst: false })));
    const { data, error } = await q;
    if (error) throw error;
    cache.set(key, data);
    return { rows: data, cached: false };
  } catch (e) {
    console.warn("Gagal memuat " + table, e.message);
    return { rows: cached ? cached.v : null, cached: !!cached, error: !cached };
  }
}

/** Cache instan (untuk render cepat sebelum data segar tiba) */
export const cachedRows = (table) => {
  if (ctx.demo) return null;
  const c = cache.get(`t:${ctx.slug}:${table}`);
  return c ? c.v : null;
};

/** Render dua tahap: cache dulu (cepat), lalu data segar dari server.
    render(rows) dipanggil dengan: array, atau null bila gagal total. */
export async function loadInto(table, opts, render) {
  const token = ctx.routeToken;
  const c = cachedRows(table);
  if (c) render(c);
  const res = await fetchPublic(table, opts);
  if (token !== ctx.routeToken) return;
  if (res.rows === null) { if (!c) render(null); return; }
  if (!c || JSON.stringify(c) !== JSON.stringify(res.rows)) render(res.rows);
}

/* Pembersihan saat pindah halaman (timer, peta, dll.) */
const leaveFns = [];
export const onLeave = (fn) => leaveFns.push(fn);
export const runLeave = () => { while (leaveFns.length) { try { leaveFns.pop()(); } catch {} } };

/** Nama travel aktif untuk teks WA dsb. */
export const travelName = () => (ctx.travel && ctx.travel.name) || "Travel";
