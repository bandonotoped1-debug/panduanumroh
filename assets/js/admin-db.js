/* Lapisan data admin: Supabase (dengan cek hak admin di setiap operasi) atau
   memori sementara (MODE DEMO — tidak disimpan ke mana pun). */
import { CONFIG } from "./supabase-client.js";
import { ensureAdmin } from "./auth.js";
import { DEMO } from "./demo-data.js";

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "id-" + Date.now() + Math.random().toString(16).slice(2));
const now = () => new Date().toISOString();

export function makeDb({ client, demo, travelId }) {
  const guard = () => ensureAdmin(travelId);

  if (demo) {
    const mem = JSON.parse(JSON.stringify(DEMO));
    mem.travels = [DEMO.travel];
    mem.travel_settings = [DEMO.settings];
    const t = (name) => (mem[name] = mem[name] || []);
    return {
      demo: true,
      async list(table, { order = [["sort_order", true]] } = {}) {
        const rows = t(table).filter((r) => !("travel_id" in r) || r.travel_id === travelId);
        return [...rows].sort((a, b) => {
          for (const [c, asc] of order) { if (a[c] == b[c]) continue; if (a[c] == null) return 1; if (b[c] == null) return -1; return (a[c] > b[c] ? 1 : -1) * (asc ? 1 : -1); }
          return 0;
        });
      },
      async listGuideCategories() { return t("guide_categories"); },
      async count(table) { return t(table).filter((r) => r.travel_id === travelId).length; },
      async insert(table, row) { const r = { id: uid(), travel_id: travelId, created_at: now(), updated_at: now(), ...row }; t(table).push(r); return r; },
      async update(table, id, patch) { const r = t(table).find((x) => x.id === id); Object.assign(r, patch, { updated_at: now() }); return r; },
      async remove(table, id) { mem[table] = t(table).filter((x) => x.id !== id); },
      async getSettings() { return { ...mem.travel_settings[0], name: mem.travel.name }; },
      async saveSettings(name, s) { mem.travel.name = name; Object.assign(mem.travel_settings[0], s); },
      async upload(bucketKey, file) { return { url: URL.createObjectURL(file), path: "demo/" + file.name }; },
      async removeFile() {}
    };
  }

  const bucket = (k) => CONFIG.BUCKETS[k];
  const fail = (error) => { if (error) throw error; };
  return {
    demo: false,
    async list(table, { order = [["sort_order", true]] } = {}) {
      await guard();
      let q = client.from(table).select("*").eq("travel_id", travelId);
      order.forEach(([c, a]) => (q = q.order(c, { ascending: a, nullsFirst: false })));
      const { data, error } = await q; fail(error); return data || [];
    },
    async listGuideCategories() {
      await guard();
      const { data, error } = await client.from("guide_categories").select("*").or(`travel_id.is.null,travel_id.eq.${travelId}`).order("sort_order");
      fail(error); return data || [];
    },
    async count(table) {
      await guard();
      const { count, error } = await client.from(table).select("id", { count: "exact", head: true }).eq("travel_id", travelId);
      fail(error); return count || 0;
    },
    async insert(table, row) {
      await guard();
      const { data, error } = await client.from(table).insert({ ...row, travel_id: travelId }).select().single();
      fail(error); return data;
    },
    async update(table, id, patch) {
      await guard();
      const { travel_id, id: _i, created_at, updated_at, ...rest } = patch;
      const { data, error } = await client.from(table).update(rest).eq("id", id).eq("travel_id", travelId).select().single();
      fail(error); return data;
    },
    async remove(table, id) {
      await guard();
      const { error } = await client.from(table).delete().eq("id", id).eq("travel_id", travelId);
      fail(error);
    },
    async getSettings() {
      await guard();
      const [t, s] = await Promise.all([
        client.from("travels").select("id, slug, name").eq("id", travelId).single(),
        client.from("travel_settings").select("*").eq("travel_id", travelId).maybeSingle()
      ]);
      fail(t.error); fail(s.error);
      return { ...(s.data || {}), name: t.data.name, slug: t.data.slug };
    },
    async saveSettings(name, s) {
      await guard();
      const r1 = await client.from("travels").update({ name }).eq("id", travelId); fail(r1.error);
      const r2 = await client.from("travel_settings").upsert({ ...s, travel_id: travelId }, { onConflict: "travel_id" }); fail(r2.error);
    },
    async upload(bucketKey, file) {
      await guard();
      const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
      const path = `${travelId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await client.storage.from(bucket(bucketKey)).upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type || undefined });
      fail(error);
      const { data } = client.storage.from(bucket(bucketKey)).getPublicUrl(path);
      return { url: data.publicUrl, path };
    },
    async removeFile(bucketKey, pathOrUrl) {
      if (!pathOrUrl) return;
      await guard();
      let path = pathOrUrl;
      const marker = `/storage/v1/object/public/${bucket(bucketKey)}/`;
      if (/^https?:/.test(pathOrUrl)) {
        const i = pathOrUrl.indexOf(marker);
        if (i < 0) return; // bukan file milik storage ini
        path = decodeURIComponent(pathOrUrl.slice(i + marker.length).split("?")[0]);
      }
      if (!path.startsWith(travelId + "/")) return; // hanya file folder travel sendiri
      const { error } = await client.storage.from(bucket(bucketKey)).remove([path]);
      if (error) console.warn("Gagal menghapus file lama:", error.message);
    }
  };
}
