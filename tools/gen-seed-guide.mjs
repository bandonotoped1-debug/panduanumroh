// Membuat supabase/seed-guide.sql dari assets/js/content-default.js
// Jalankan: node tools/gen-seed-guide.mjs
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { CONTENT } from "../assets/js/content-default.js";

const uuid = (s) => { const h = createHash("sha1").update("umroh:" + s).digest("hex"); return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const q = (v) => (v == null || v === "" ? "null" : "$t$" + String(v).replace(/\$t\$/g, "") + "$t$");

const cats = [
  ["doa-umroh", "Doa Umroh", "doa", "📿", "Bacaan sesuai urutan ibadah umroh", CONTENT.doaUmroh],
  ["zikir", "Zikir", "doa", "🤲", "Zikir yang dianjurkan Nabi ﷺ", CONTENT.zikir],
  ["doa-pilihan", "Doa Pilihan", "doa", "🌙", "Doa shahih dari Al-Qur'an & hadits", CONTENT.doaPilihan],
  ["amalan", "Amalan Sesuai Hadits", "amalan", "✨", "Amalan umroh beserta dalilnya", CONTENT.amalan],
  ["larangan-ihram", "Larangan Ihram", "larangan", "⛔", "Larangan selama ihram", CONTENT.larangan.flatMap((g) => g.items.map((i) => ({ ...i, section: g.group })))]
];

let sql = `-- =====================================================================
-- KONTEN PANDUAN GLOBAL (travel_id = NULL) — dibuat otomatis oleh
-- tools/gen-seed-guide.mjs dari assets/js/content-default.js.
-- Aman dijalankan ulang. Mohon ditashih ustadz/pembimbing sebelum dipakai.
-- =====================================================================
begin;
`;
cats.forEach(([slug, name, kind, icon, desc, items], ci) => {
  const cid = uuid("cat:" + slug);
  sql += `\ninsert into public.guide_categories (id, travel_id, slug, name, kind, icon, description, sort_order, is_published)
values ('${cid}', null, '${slug}', ${q(name)}, '${kind}', ${q(icon)}, ${q(desc)}, ${ci + 1}, true)
on conflict (id) do update set name = excluded.name, kind = excluded.kind, icon = excluded.icon, description = excluded.description, sort_order = excluded.sort_order;\n`;
  items.forEach((it, i) => {
    const id = uuid(`item:${slug}:${it.id || it.title}`);
    const body = kind === "doa" ? it.note : it.desc;
    sql += `insert into public.guide_contents (id, travel_id, category_id, title, arabic, latin, translation, body, reference, section, when_text, repeat_text, sort_order, is_published)
values ('${id}', null, '${cid}', ${q(it.title)}, ${q(it.ar)}, ${q(it.latin)}, ${q(it.arti)}, ${q(body)}, ${q(it.source)}, ${q(it.section)}, ${q(it.when)}, ${q(it.repeat)}, ${i + 1}, true)
on conflict (id) do update set title = excluded.title, arabic = excluded.arabic, latin = excluded.latin, translation = excluded.translation, body = excluded.body, reference = excluded.reference, section = excluded.section, when_text = excluded.when_text, repeat_text = excluded.repeat_text, sort_order = excluded.sort_order;\n`;
  });
});
sql += "\ncommit;\n";
writeFileSync(new URL("../supabase/seed-guide.sql", import.meta.url), sql);
console.log("seed-guide.sql:", cats.reduce((n, c) => n + c[5].length, 0), "isi,", cats.length, "kategori");
