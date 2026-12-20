/* =====================================================================
   PORTAL ADMIN TRAVEL (/admin/) — login Supabase, cek hak admin travel,
   dashboard, pengaturan travel, dan CRUD semua modul.
   Setiap operasi database memanggil ensureAdmin() (lihat auth.js) dan
   tetap dibatasi RLS di database. Halaman ini tidak di-cache service worker.
   ===================================================================== */
import { esc, rupiah, tglPendek, toast, openSheet, closeSheet, confirmSheet, safeUrl, debounce, emptyBox, skeletonCards, renderLogo } from "./utils.js";
import { auth, initAuth, signIn, signOut, loadMemberships, onAuthChange } from "./auth.js";
import { makeDb } from "./admin-db.js";
import { DEMO } from "./demo-data.js";
import { ic } from "./icons.js";
import { icp } from "./icons-color.js";

const $ = (s, el = document) => el.querySelector(s);
const state = { db: null, travel: null, client: null, seq: 0 };

/* ---------- Pilihan status ---------- */
const PAY = ["Belum Bayar", "DP", "Cicilan", "Lunas"];
const DOCS = ["Belum Lengkap", "Sebagian", "Lengkap"];
const VISA = ["Belum Diajukan", "Diproses", "Terbit", "Ditolak"];
/* Peringatan bila paspor habis < 6 bulan dari tanggal berangkat (atau dari hari ini) */
function paspor6(r, ctx) {
  if (!r.passport_expiry) return "";
  const dep = (ctx.packages.find((p) => p.id === r.package_id) || {}).departure_date;
  const base = new Date(dep || Date.now()); base.setMonth(base.getMonth() + 6);
  return new Date(r.passport_expiry) < base ? "⚠️ Paspor < 6 bln" : "";
}
const DEPART = ["Terdaftar", "Siap Berangkat", "Berangkat", "Selesai", "Batal"];
const KINDS = [["doa", "Zikir & Doa"], ["amalan", "Amalan"], ["larangan", "Larangan"], ["artikel", "Materi lain"]];

const genCode = () => {
  const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const r = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(r, (x) => A[x % A.length]).join("");
};
const statusCls = (v) => /lunas|lengkap|siap|berangkat|selesai|terbit/i.test(v || "") && !/belum/i.test(v || "") ? "ok" : /belum|batal|ditolak/i.test(v || "") ? "danger" : "warn";

/* ---------- Definisi modul CRUD ---------- */
const MODULES = [
  {
    key: "paket", table: "umrah_packages", title: "Paket Umroh", icon: "paket", desc: "Tambah, edit, hapus paket umroh",
    order: [["sort_order", true], ["departure_date", true]], search: ["name", "description"],
    fields: [
      { k: "name", label: "Nama paket", type: "text", required: true, max: 120 },
      { k: "image_url", label: "Foto paket", type: "image", bucket: "packages" },
      { k: "price", label: "Harga (Rp)", type: "money" },
      { k: "duration_days", label: "Durasi (hari)", type: "number", min: 1, max: 60 },
      { k: "departure_date", label: "Tanggal keberangkatan", type: "date" },
      { k: "facilities", label: "Fasilitas (satu per baris)", type: "textarea", full: true },
      { k: "description", label: "Deskripsi", type: "textarea", full: true },
      { k: "sort_order", label: "Urutan tampil", type: "number", def: 0 },
      { k: "is_active", label: "Tampilkan ke jamaah (aktif)", type: "checkbox", def: true }
    ],
    card: (r) => ({ title: r.name, img: r.image_url, ico: "🕋", sub: [r.duration_days && r.duration_days + " hari", r.departure_date && "✈️ " + tglPendek(r.departure_date)].filter(Boolean).join(" • "), right: r.price ? rupiah(r.price) : "", badges: [r.is_active === false ? ["Nonaktif", "muted"] : ["Aktif", "ok"]] })
  },
  {
    key: "perlengkapan", table: "equipment_items", title: "Perlengkapan Umroh", icon: "bag", desc: "Kelola produk perlengkapan & stok",
    order: [["sort_order", true], ["name", true]], search: ["name", "description"],
    fields: [
      { k: "name", label: "Nama barang", type: "text", required: true, max: 120 },
      { k: "image_url", label: "Foto barang", type: "image", bucket: "equipment" },
      { k: "icon", label: "Ikon emoji (bila tanpa foto)", type: "text", max: 8, def: "🎒" },
      { k: "price", label: "Harga (Rp)", type: "money" },
      { k: "stock", label: "Stok", type: "number", min: 0, def: 0 },
      { k: "stock_status", label: "Status stok", type: "select", options: [["tersedia", "Tersedia"], ["habis", "Habis"]], def: "tersedia", hint: "Otomatis menjadi Habis bila stok 0." },
      { k: "description", label: "Deskripsi", type: "textarea", full: true },
      { k: "sort_order", label: "Urutan tampil", type: "number", def: 0 },
      { k: "is_active", label: "Tampilkan ke jamaah (aktif)", type: "checkbox", def: true }
    ],
    beforeSave: (v) => { if (Number(v.stock) <= 0) v.stock_status = "habis"; return v; },
    card: (r) => ({ title: r.name, img: r.image_url, ico: r.icon || "🎒", sub: `Stok ${r.stock ?? "-"}`, right: r.price ? rupiah(r.price) : "", badges: [r.stock_status === "habis" || Number(r.stock) <= 0 ? ["Habis", "danger"] : ["Tersedia", "ok"], ...(r.is_active === false ? [["Nonaktif", "muted"]] : [])] })
  },
  {
    key: "hotel", table: "hotels", title: "Hotel & Lokasi", icon: "hotel", desc: "Kelola data hotel Makkah & Madinah",
    order: [["city", true], ["sort_order", true]], search: ["name", "address", "landmark", "city"],
    filters: [{ k: "city", label: "Kota", options: ["Makkah", "Madinah"] }],
    fields: [
      { k: "name", label: "Nama hotel", type: "text", required: true, max: 120 },
      { k: "city", label: "Kota", type: "select", options: [["Makkah", "Makkah"], ["Madinah", "Madinah"]], required: true, def: "Makkah" },
      { k: "address", label: "Alamat", type: "text", full: true },
      { k: "landmark", label: "Patokan / landmark", type: "text", full: true },
      { k: "maps_url", label: "Link Google Maps", type: "url", full: true, hint: "Tempel link Google Maps atau kode sematan peta (<iframe …>); koordinat terisi otomatis." },
      { k: "latitude", label: "Latitude", type: "number", step: "any", min: -90, max: 90 },
      { k: "longitude", label: "Longitude", type: "number", step: "any", min: -180, max: 180 },
      { k: "notes", label: "Catatan (titik kumpul, dll.)", type: "textarea", full: true },
      { k: "sort_order", label: "Urutan tampil", type: "number", def: 0 }
    ],
    afterRender: (form) => {
      const m = form.querySelector('[name="maps_url"]');
      m.addEventListener("input", () => {
        let s = m.value;
        const src = s.match(/<iframe[^>]*\ssrc="([^"]+)"/i);
        if (src) { s = src[1].replace(/&amp;/g, "&"); m.value = s; }
        const e = s.match(/!2d(-?\d+\.\d+)!3d(-?\d+\.\d+)/);
        if (e) { form.querySelector('[name="latitude"]').value = (+e[2]).toFixed(6); form.querySelector('[name="longitude"]').value = (+e[1]).toFixed(6); toast("Peta Google disimpan & koordinat diisi", "ok"); return; }
        const r = s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || s.match(/[?&](?:q|query|destination)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/) || s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
        if (r) { form.querySelector('[name="latitude"]').value = r[1]; form.querySelector('[name="longitude"]').value = r[2]; toast("Koordinat diisi dari link", "ok"); }
      });
    },
    card: (r) => ({ title: r.name, ico: r.city === "Madinah" ? "🕌" : "🕋", sub: [r.landmark || r.address].filter(Boolean).join(""), badges: [[r.city || "-", ""], ...(r.latitude != null && r.latitude !== "" ? [] : [["Tanpa koordinat", "warn"]])] })
  },
  {
    key: "itinerary", table: "itinerary", title: "Itinerary Perjalanan", icon: "calendar", desc: "Atur tanggal dan rincian kegiatan",
    order: [["activity_date", true], ["start_time", true], ["sort_order", true]], search: ["title", "location", "description"],
    fields: [
      { k: "activity_date", label: "Tanggal", type: "date" },
      { k: "start_time", label: "Jam", type: "time" },
      { k: "day_number", label: "Hari ke-", type: "number", min: 1, max: 60 },
      { k: "title", label: "Kegiatan", type: "text", required: true, full: true, max: 160 },
      { k: "location", label: "Lokasi", type: "text" },
      { k: "sort_order", label: "Urutan dalam hari", type: "number", def: 0 },
      { k: "description", label: "Deskripsi", type: "textarea", full: true },
      { k: "notes", label: "Catatan untuk jamaah", type: "textarea", full: true }
    ],
    card: (r) => ({ title: r.title, ico: "🗓️", sub: [r.activity_date && tglPendek(r.activity_date), r.start_time && String(r.start_time).slice(0, 5), r.location].filter(Boolean).join(" • "), badges: r.day_number ? [["Hari " + r.day_number, ""]] : [] })
  },
  {
    key: "buku", table: "guide_books", title: "Buku Panduan", icon: "book", desc: "Upload & kelola file panduan (PDF)",
    order: [["sort_order", true], ["created_at", false]], search: ["title", "description"],
    fields: [
      { k: "title", label: "Judul buku", type: "text", required: true, max: 160, full: true },
      { k: "file_url", label: "File PDF (maks. 20 MB)", type: "pdf", bucket: "books", required: true, full: true },
      { k: "description", label: "Deskripsi", type: "textarea", full: true },
      { k: "sort_order", label: "Urutan tampil", type: "number", def: 0 },
      { k: "is_active", label: "Tampilkan ke jamaah (aktif)", type: "checkbox", def: true }
    ],
    card: (r) => ({ title: r.title, ico: "📘", sub: `Diunggah ${tglPendek(r.created_at)}${r.file_size ? " • " + (r.file_size / 1048576).toFixed(1) + " MB" : ""}`, link: r.file_url, badges: [r.is_active === false ? ["Nonaktif", "muted"] : ["Aktif", "ok"]] })
  },
  {
    key: "jamaah", table: "jamaah", title: "Data Jamaah", icon: "users", desc: "Kelola data jamaah & status keberangkatan",
    order: [["full_name", true]], search: ["full_name", "phone", "identity_number", "passport_number", "access_code"],
    filters: [{ k: "payment_status", label: "Pembayaran", options: PAY }, { k: "visa_status", label: "Visa", options: VISA }, { k: "departure_status", label: "Keberangkatan", options: DEPART }, { k: "package_id", label: "Paket", options: "packages" }, { k: "affiliate_id", label: "Affiliate", options: "affiliates" }],
    fields: [
      { k: "full_name", label: "Nama lengkap", type: "text", required: true, max: 120 },
      { k: "phone", label: "No. HP / WhatsApp", type: "tel", required: true, pattern: "^[0-9+ \\-]{8,20}$", hint: "4 digit terakhir dipakai jamaah untuk melihat datanya." },
      { k: "identity_number", label: "NIK (No. KTP)", type: "text", max: 40 },
      { k: "gender", label: "Jenis kelamin", type: "select", options: [["", "-"], ["L", "Laki-laki"], ["P", "Perempuan"]] },
      { k: "birth_place", label: "Tempat lahir", type: "text", max: 60 },
      { k: "birth_date", label: "Tanggal lahir", type: "date" },
      { k: "address", label: "Alamat", type: "textarea", max: 300 },
      { type: "heading", label: "🛂 Paspor" },
      { k: "passport_name", label: "Nama sesuai paspor", type: "text", max: 120, hint: "Tulis persis seperti di paspor, dipakai untuk visa & tiket." },
      { k: "passport_number", label: "No. paspor", type: "passport" },
      { k: "passport_issue_place", label: "Kantor imigrasi penerbit", type: "text", max: 60 },
      { k: "passport_issue_date", label: "Tanggal terbit paspor", type: "date" },
      { k: "passport_expiry", label: "Paspor berlaku sampai", type: "date", hint: "Paspor harus masih berlaku minimal 6 bulan dari tanggal berangkat." },
      { type: "heading", label: "📑 Visa & Kesehatan" },
      { k: "visa_status", label: "Status visa", type: "select", options: VISA.map((x) => [x, x]), def: "Belum Diajukan" },
      { k: "visa_number", label: "No. visa", type: "text", max: 30 },
      { k: "visa_issue_date", label: "Tanggal terbit visa", type: "date" },
      { k: "meningitis_vaccine_date", label: "Tanggal vaksin meningitis", type: "date", hint: "Vaksin meningitis disyaratkan untuk jamaah umroh." },
      { k: "health_notes", label: "Catatan kesehatan (penyakit, alergi, perlu kursi roda) — hanya admin", type: "textarea", max: 500 },
      { k: "uniform_size", label: "Ukuran seragam / baju", type: "select", options: [["", "-"], ...["S", "M", "L", "XL", "XXL", "XXXL"].map((x) => [x, x])] },
      { type: "heading", label: "☎️ Kontak Darurat (keluarga di Indonesia)" },
      { k: "emergency_name", label: "Nama kontak darurat", type: "text", max: 120 },
      { k: "emergency_relation", label: "Hubungan", type: "text", max: 40, hint: "Contoh: anak, suami, istri, saudara." },
      { k: "emergency_phone", label: "No. HP kontak darurat", type: "tel", pattern: "^[0-9+ \\-]{8,20}$" },
      { type: "heading", label: "✈️ Paket & Status" },
      { k: "package_id", label: "Paket", type: "select", options: "packages" },
      { k: "affiliate_id", label: "Dirujuk oleh (affiliate)", type: "select", options: "affiliates", hint: "Isi bila jamaah mendaftar lewat kode referensi affiliate." },
      { k: "room_number", label: "No. kamar", type: "text", max: 20 },
      { k: "payment_status", label: "Status pembayaran", type: "select", options: PAY.map((x) => [x, x]), def: "Belum Bayar" },
      { k: "document_status", label: "Status dokumen", type: "select", options: DOCS.map((x) => [x, x]), def: "Belum Lengkap" },
      { k: "departure_status", label: "Status keberangkatan", type: "select", options: DEPART.map((x) => [x, x]), def: "Terdaftar" },
      { k: "access_code", label: "Kode akses jamaah", type: "code", required: true, hint: "Berikan ke jamaah untuk Masuk Jamaah (bersama 4 angka terakhir nomor HP-nya). Mengganti kode akan mengeluarkan jamaah dari semua HP." },
      { k: "notes", label: "Catatan internal (tidak tampil ke jamaah)", type: "textarea", full: true }
    ],
    card: (r, ctx) => ({ title: r.full_name, ico: r.gender === "P" ? "🧕" : "👳", sub: [r.phone, ctx.pkgName(r.package_id), r.affiliate_id && "🤝 " + ctx.affName(r.affiliate_id)].filter(Boolean).join(" • "), right: r.access_code ? `<code>${esc(r.access_code)}</code>` : "", badges: [[r.payment_status || "-", statusCls(r.payment_status)], [r.document_status || "-", statusCls(r.document_status)], ["Visa: " + (r.visa_status || "Belum Diajukan"), statusCls(r.visa_status)], [r.departure_status || "-", statusCls(r.departure_status)], ...(paspor6(r, ctx) ? [[paspor6(r, ctx), "warn"]] : [])] })
  },
  {
    key: "quotes", table: "travel_quotes", title: "Quotes Berjalan", icon: "quote", desc: "Kutipan Al-Qur'an & hadits yang bergeser otomatis di Beranda",
    order: [["sort_order", true], ["created_at", true]], search: ["text", "source"],
    fields: [
      { k: "text", label: "Isi kutipan", type: "textarea", required: true, max: 400, full: true, hint: "Tulis kutipan ayat/hadits/nasihat. Maks. 400 huruf." },
      { k: "source", label: "Sumber (QS./HR. dan nomornya)", type: "text", max: 120, full: true, hint: "Contoh: HR. Al-Bukhari no. 1773 & Muslim no. 1349" },
      { k: "sort_order", label: "Urutan tampil", type: "number", def: 0 },
      { k: "is_active", label: "Tampilkan di Beranda (aktif)", type: "checkbox", def: true }
    ],
    card: (r) => ({ title: r.text.length > 90 ? r.text.slice(0, 90) + "…" : r.text, ico: "💬", sub: r.source || "Tanpa sumber", badges: [r.is_active === false ? ["Nonaktif", "muted"] : ["Aktif", "ok"]] })
  },
  {
    key: "imam", table: "imam_schedule", title: "Jadwal Imam & Tarawih", icon: "doa", desc: "Imam sholat & tarawih Masjidil Haram / Nabawi",
    order: [["pray_date", true], ["sort_order", true]], search: ["imam_name", "notes", "prayer"],
    filters: [{ k: "city", label: "Kota", options: ["Makkah", "Madinah"] }, { k: "prayer", label: "Sholat", options: ["Subuh", "Dzuhur", "Ashar", "Maghrib", "Isya", "Tarawih", "Qiyamul Lail", "Jumat"] }],
    fields: [
      { k: "city", label: "Kota / masjid", type: "select", options: [["Makkah", "Makkah – Masjidil Haram"], ["Madinah", "Madinah – Masjid Nabawi"]], required: true, def: "Makkah" },
      { k: "pray_date", label: "Tanggal (waktu Saudi)", type: "date", required: true },
      { k: "night_no", label: "Malam ke- (Ramadhan, opsional)", type: "number", min: 1, max: 30 },
      { k: "prayer", label: "Sholat", type: "select", options: ["Tarawih", "Qiyamul Lail", "Isya", "Subuh", "Dzuhur", "Ashar", "Maghrib", "Jumat"].map((x) => [x, x]), required: true, def: "Tarawih" },
      { k: "imam_name", label: "Nama imam", type: "text", required: true, max: 120, full: true, hint: "Contoh: Syaikh Abdurrahman As-Sudais. Bila 2 imam bergantian, tulis keduanya." },
      { k: "notes", label: "Keterangan (opsional)", type: "text", max: 300, full: true, hint: "Contoh: rakaat 1–6, khatam Al-Qur'an, dsb." },
      { k: "sort_order", label: "Urutan (bila sholat sama di hari sama)", type: "number", def: 0 },
      { k: "is_active", label: "Tampilkan ke jamaah (aktif)", type: "checkbox", def: true }
    ],
    card: (r) => ({ title: `${r.prayer} • ${r.imam_name}`, ico: r.city === "Madinah" ? "🕌" : "🕋", sub: [tglPendek(r.pray_date), r.night_no && `Malam ke-${r.night_no}`, r.notes].filter(Boolean).join(" • "), badges: [[r.city, ""], ...(r.is_active === false ? [["Nonaktif", "muted"]] : [])] })
  },
  {
    key: "vaksin", table: "vaccine_registrations", title: "Pendaftaran Vaksin", icon: "vaksin", desc: "Jamaah yang daftar vaksin meningitis & polio",
    order: [["created_at", false]], search: ["full_name", "phone", "city", "notes"],
    filters: [{ k: "status", label: "Status", options: ["Baru", "Dihubungi", "Terjadwal", "Selesai", "Batal"] }, { k: "vaccine", label: "Vaksin", options: ["Meningitis & Polio", "Meningitis", "Polio"] }],
    fields: [
      { type: "heading", label: "👤 Data Pendaftar" },
      { k: "full_name", label: "Nama lengkap", type: "text", required: true, max: 120 },
      { k: "phone", label: "No. HP / WhatsApp", type: "tel", required: true, pattern: "^[0-9+ \\-]{8,20}$" },
      { k: "vaccine", label: "Vaksin", type: "select", options: ["Meningitis & Polio", "Meningitis", "Polio"].map((x) => [x, x]), required: true, def: "Meningitis & Polio" },
      { k: "preferred_date", label: "Rencana tanggal (dari jamaah)", type: "date" },
      { k: "city", label: "Kota domisili", type: "text", max: 80 },
      { k: "notes", label: "Catatan dari jamaah", type: "textarea", max: 500, full: true },
      { type: "heading", label: "📅 Jadwal dari Admin" },
      { k: "status", label: "Status", type: "select", options: ["Baru", "Dihubungi", "Terjadwal", "Selesai", "Batal"].map((x) => [x, x]), def: "Baru" },
      { k: "schedule_date", label: "Tanggal vaksin", type: "date" },
      { k: "schedule_place", label: "Tempat vaksin", type: "text", max: 200, full: true, hint: "Contoh: Balai Kekarantinaan Kesehatan Surabaya, Wilker Blitar" },
      { k: "admin_notes", label: "Catatan admin (tidak tampil ke jamaah)", type: "textarea", max: 1000, full: true }
    ],
    card: (r) => ({ title: r.full_name, ico: "💉", sub: [r.phone, r.vaccine, r.city, r.schedule_date ? "Jadwal " + tglPendek(r.schedule_date) : r.preferred_date && "Ingin " + tglPendek(r.preferred_date)].filter(Boolean).join(" • "), badges: [[r.status || "Baru", r.status === "Selesai" ? "ok" : r.status === "Batal" ? "danger" : r.status === "Baru" ? "warn" : ""], ...(r.jamaah_id ? [["Jamaah terdaftar", "ok"]] : [])] })
  },
  {
    key: "affiliate", table: "affiliates", title: "Affiliate", icon: "affiliate", desc: "Kelola agen, kode referensi & komisi",
    order: [["full_name", true]], search: ["full_name", "phone", "code"],
    fields: [
      { k: "full_name", label: "Nama affiliate", type: "text", required: true, max: 120 },
      { k: "phone", label: "No. HP / WhatsApp", type: "tel", required: true, pattern: "^[0-9+ \\-]{8,20}$", hint: "4 digit terakhir dipakai affiliate untuk cek komisinya sendiri." },
      { k: "code", label: "Kode referensi", type: "code", required: true, hint: "Dibagikan ke affiliate. Link rujukannya: alamat aplikasi + ?ref=KODE" },
      { k: "commission", label: "Komisi per jamaah lunas (Rp)", type: "money" },
      { k: "bank_info", label: "Rekening pembayaran komisi", type: "text", max: 200 },
      { k: "notes", label: "Catatan internal", type: "textarea", full: true },
      { k: "is_active", label: "Aktif", type: "checkbox", def: true }
    ],
    card: (r, ctx) => {
      const refs = ctx.jamaah.filter((j) => j.affiliate_id === r.id && j.departure_status !== "Batal");
      const lunas = refs.filter((j) => j.payment_status === "Lunas").length;
      return { title: r.full_name, ico: "🤝", sub: `${refs.length} rujukan • ${lunas} lunas • komisi ${rupiah((r.commission || 0) * lunas)}`, right: `<code>${esc(r.code)}</code>`, badges: [r.is_active === false ? ["Nonaktif", "muted"] : ["Aktif", "ok"], [rupiah(r.commission || 0) + "/jamaah", ""]] };
    }
  },
  {
    key: "kategori", table: "guide_categories", title: "Kategori Panduan", icon: "steps", desc: "Kategori materi panduan milik travel", group: "konten",
    order: [["sort_order", true]], search: ["name", "slug"],
    fields: [
      { k: "name", label: "Nama kategori", type: "text", required: true, max: 80 },
      { k: "slug", label: "Slug (huruf kecil & tanda -)", type: "text", required: true, pattern: "^[a-z0-9-]{2,40}$" },
      { k: "kind", label: "Jenis", type: "select", options: KINDS, def: "artikel", hint: "Jenis doa/amalan/larangan tampil di menu bawaan; slug sama dengan kategori global akan menggantikannya." },
      { k: "icon", label: "Ikon emoji", type: "text", max: 8, def: "📄" },
      { k: "description", label: "Deskripsi singkat", type: "text", full: true },
      { k: "sort_order", label: "Urutan", type: "number", def: 0 },
      { k: "is_published", label: "Terbitkan", type: "checkbox", def: true }
    ],
    card: (r) => ({ title: r.name, ico: r.icon || "📄", sub: `${(KINDS.find((k) => k[0] === r.kind) || [, r.kind])[1]} • ${r.slug}`, badges: [r.is_published ? ["Terbit", "ok"] : ["Draf", "muted"]] })
  },
  {
    key: "konten", table: "guide_contents", title: "Isi Panduan", icon: "doa", desc: "Doa, amalan & materi (dengan rujukan dalil)", group: "konten",
    order: [["sort_order", true]], search: ["title", "latin", "translation", "reference"],
    filters: [{ k: "category_id", label: "Kategori", options: "categories" }],
    fields: [
      { k: "category_id", label: "Kategori", type: "select", options: "categories", required: true },
      { k: "title", label: "Judul", type: "text", required: true, max: 160 },
      { k: "arabic", label: "Teks Arab (berharakat)", type: "textarea", full: true, dir: "rtl" },
      { k: "latin", label: "Latin", type: "textarea", full: true },
      { k: "translation", label: "Terjemahan Indonesia", type: "textarea", full: true },
      { k: "body", label: "Penjelasan / catatan", type: "textarea", full: true },
      { k: "reference", label: "Rujukan dalil (wajib untuk doa & amalan)", type: "text", full: true, hint: "Contoh: HR. Muslim no. 1218. Jangan menambahkan lafaz tanpa dalil yang sahih." },
      { k: "section", label: "Sub-judul (untuk larangan)", type: "text" },
      { k: "when_text", label: "Waktu dibaca", type: "text" },
      { k: "repeat_text", label: "Jumlah bacaan", type: "text", max: 30 },
      { k: "sort_order", label: "Urutan", type: "number", def: 0 },
      { k: "is_published", label: "Terbitkan", type: "checkbox", def: true }
    ],
    validate: (v, ctx) => {
      const cat = ctx.categories.find((c) => c.id === v.category_id);
      if (cat && ["doa", "amalan"].includes(cat.kind) && !v.reference) return "Rujukan dalil wajib diisi untuk doa & amalan.";
      return null;
    },
    card: (r, ctx) => ({ title: r.title, ico: "📿", sub: [ctx.catName(r.category_id), r.reference].filter(Boolean).join(" • "), badges: [r.is_published ? ["Terbit", "ok"] : ["Draf", "muted"]] })
  }
];
const MOD = Object.fromEntries(MODULES.map((m) => [m.key, m]));

/* ---------- Pesan galat yang ramah ---------- */
function errMsg(e) {
  const m = String((e && (e.message || e.error_description)) || e || "");
  if (e && e.code === "SESSION") { setTimeout(() => showLogin(), 300); return m; }
  if (e && e.code === "FORBIDDEN") return m;
  if (/row-level security|42501|permission denied/i.test(m) || (e && e.code === "42501")) return "Akses ditolak: akun ini tidak memiliki hak admin untuk travel ini.";
  if ((e && e.code === "23505") || /duplicate key/i.test(m)) return "Data sudah ada (duplikat). Periksa kode akses / slug.";
  if (/Failed to fetch|NetworkError|network/i.test(m)) return "Koneksi ke server gagal. Periksa internet Anda.";
  if (/Invalid login credentials/i.test(m)) return "Email atau kata sandi salah.";
  if (/Email not confirmed/i.test(m)) return "Email belum dikonfirmasi. Cek kotak masuk Anda.";
  return m || "Terjadi kesalahan.";
}

/* =====================================================================
   LOGIN
   ===================================================================== */
const views = { boot: $("#bootView"), login: $("#loginView"), app: $("#adminView") };
const show = (k) => Object.entries(views).forEach(([n, el]) => el.classList.toggle("hidden", n !== k));

function showLogin(msg) {
  show("login");
  $("#demoBar").classList.toggle("hidden", !auth.demo);
  const box = $("#loginBox");
  if (auth.demo) {
    box.innerHTML = `<div class="notice">Supabase belum dikonfigurasi (<b>config.js</b> masih berisi placeholder). Anda dapat mencoba panel admin dalam <b>Mode Demo</b>: data contoh di memori, perubahan <b>tidak disimpan</b>.</div>
      <button class="btn block" id="demoBtn">Masuk Mode Demo</button>`;
    $("#demoBtn").onclick = () => startApp([{ role: "owner", travel: DEMO.travel }]);
    return;
  }
  box.innerHTML = `<form id="loginForm" novalidate>
      ${msg ? `<div class="notice err">${esc(msg)}</div>` : ""}
      <div class="field"><label for="lgEmail">Email</label><input id="lgEmail" type="email" autocomplete="username" required></div>
      <div class="field"><label for="lgPass">Kata sandi</label><input id="lgPass" type="password" autocomplete="current-password" required minlength="6"></div>
      <button class="btn block" type="submit" id="lgBtn">Masuk</button>
      <p class="small muted center">Akun admin dibuat oleh pengelola sistem. Pendaftaran publik tidak tersedia.</p>
    </form>`;
  $("#loginForm").onsubmit = async (e) => {
    e.preventDefault();
    const email = $("#lgEmail").value.trim(), pass = $("#lgPass").value;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return toast("Format email tidak valid", "err");
    if (pass.length < 6) return toast("Kata sandi minimal 6 karakter", "err");
    const btn = $("#lgBtn"); btn.disabled = true; btn.textContent = "⏳ Memeriksa…";
    try { await signIn(email, pass); await afterLogin(); }
    catch (err) { toast(errMsg(err), "err"); btn.disabled = false; btn.textContent = "Masuk"; }
  };
}

async function afterLogin() {
  let ms;
  try { ms = await loadMemberships(); }
  catch (e) { showLogin(errMsg(e)); return; }
  if (!ms.length) {
    await signOut();
    showLogin("Akun ini belum terdaftar sebagai admin travel mana pun. Hubungi pengelola sistem untuk diberi akses.");
    return;
  }
  startApp(ms);
}

/* =====================================================================
   APLIKASI ADMIN
   ===================================================================== */
function startApp(memberships) {
  auth.memberships = memberships;
  const saved = localStorage.getItem("adminTravel");
  const m = memberships.find((x) => x.travel.id === saved) || memberships[0];
  selectTravel(m.travel);
  show("app");
  $("#demoBar").classList.toggle("hidden", !auth.demo);
  buildSide();
  route();
}

function selectTravel(t) {
  state.travel = t;
  localStorage.setItem("adminTravel", t.id);
  state.db = makeDb({ client: state.client, demo: auth.demo, travelId: t.id });
  document.querySelectorAll("[data-travel-name]").forEach((el) => (el.textContent = t.name));
}

function buildSide() {
  const sw = auth.memberships.length > 1
    ? `<label class="sr-only" for="travelSel">Pilih travel</label><select id="travelSel" class="select">${auth.memberships.map((m) => `<option value="${esc(m.travel.id)}" ${m.travel.id === state.travel.id ? "selected" : ""}>${esc(m.travel.name)}</option>`).join("")}</select>` : "";
  $("#travelSwitch").innerHTML = sw;
  if (sw) $("#travelSel").onchange = (e) => { selectTravel(auth.memberships.find((m) => m.travel.id === e.target.value).travel); location.hash = "#/"; route(); };
  $("#sideLinks").innerHTML = `
    <a href="#/" data-r="">${ic("grid")}<span>Dashboard</span></a>
    <a href="#/pengaturan" data-r="pengaturan">${ic("gear")}<span>Pengaturan Travel</span></a>
    ${MODULES.filter((m) => !m.group).map((m) => `<a href="#/m/${m.key}" data-r="m/${m.key}">${ic(m.icon)}<span>${esc(m.title)}</span></a>`).join("")}
    <p class="side-sep">Konten Panduan</p>
    ${MODULES.filter((m) => m.group).map((m) => `<a href="#/m/${m.key}" data-r="m/${m.key}">${ic(m.icon)}<span>${esc(m.title)}</span></a>`).join("")}
    <p class="side-sep">Lainnya</p>
    <a href="/${auth.demo ? "" : "travel/" + encodeURIComponent(state.travel.slug) + "/"}" target="_blank" rel="noopener">${ic("home")}<span>Lihat Portal Jamaah ↗</span></a>`;
}

/* Drawer */
const side = $("#sideNav"), scrim = $("#scrim");
const openDrawer = () => { side.classList.add("open"); scrim.classList.remove("hidden"); };
const closeDrawer = () => { side.classList.remove("open"); scrim.classList.add("hidden"); };
$("#menuBtn").onclick = openDrawer;
$("#sideClose").onclick = closeDrawer;
scrim.onclick = closeDrawer;
const doLogout = () => confirmSheet("Keluar dari admin?", "Anda perlu masuk kembali untuk mengelola data.", "Keluar", async () => {
  await signOut(); localStorage.removeItem("adminTravel"); toast("Anda telah keluar", "ok"); location.hash = "#/"; showLogin();
}, false);
$("#logoutBtn").onclick = doLogout;
$("#logoutSide").onclick = doLogout;

/* Router */
function route() {
  if (views.app.classList.contains("hidden")) return;
  closeSheet(); closeDrawer();
  state.seq++;
  const h = (location.hash || "#/").slice(2);
  const view = $("#view");
  document.querySelectorAll("#sideLinks [data-r]").forEach((a) => a.classList.toggle("active", a.dataset.r === h));
  if (h === "pengaturan") return settingsView(view);
  const m = h.match(/^m\/([a-z]+)/);
  if (m && MOD[m[1]]) return crudView(view, MOD[m[1]]);
  dashboard(view);
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

/* ---------- Dashboard ---------- */
async function dashboard(view) {
  const seq = state.seq;
  const MENU = [
    ["#/pengaturan", "gear", "Pengaturan Travel", "Nama travel, logo, kontak, dll"],
    ...MODULES.filter((m) => !m.group).map((m) => [`#/m/${m.key}`, m.icon, m.title, m.desc]),
    ["#/m/konten", "doa", "Konten Panduan", "Kategori & isi materi (opsional)"]
  ];
  view.innerHTML = `
    <section class="welcome">
      <span class="welcome-logo" id="welLogo"></span>
      <div class="grow"><h2>Selamat Datang, Admin</h2><p>Kelola data travel, paket, hotel, itinerary, dan jamaah <b>${esc(state.travel.name)}</b> di sini.</p></div>
      <span class="welcome-ico" aria-hidden="true">${icp("chart")}</span>
    </section>
    <h3 class="section-title">Menu Manajemen</h3>
    <div class="mgmt">${MENU.map(([h, i, t, d]) => `<a class="mgmt-card" href="${h}"><span class="mg-ico">${icp(i)}</span><span class="mg-txt"><b>${esc(t)}</b><small>${esc(d)}</small></span>${ic("chev", "chev")}</a>`).join("")}</div>
    <div class="stats">
      ${[["jamaah", "users", "Jamaah", "#/m/jamaah"], ["umrah_packages", "paket", "Paket Umroh", "#/m/paket"], ["hotels", "hotel", "Hotel", "#/m/hotel"]].map(([t, i, l, h]) =>
        `<a class="stat" href="${h}"><span class="st-ico">${icp(i)}</span><b data-count="${t}"><span class="skeleton" style="display:inline-block;width:2.2rem;height:1.4rem"></span></b><small>${l}</small></a>`).join("")}
    </div>`;
  const welLogo = view.querySelector("#welLogo");
  renderLogo(welLogo, null, state.travel.name);
  state.db.getSettings().then((st) => { if (seq === state.seq && st?.logo_url) renderLogo(welLogo, st.logo_url, state.travel.name); }).catch(() => {});
  for (const t of ["jamaah", "umrah_packages", "hotels"]) {
    state.db.count(t).then((n) => { if (seq === state.seq) { const el = view.querySelector(`[data-count="${t}"]`); if (el) el.textContent = n; } })
      .catch((e) => { if (seq === state.seq) { const el = view.querySelector(`[data-count="${t}"]`); if (el) el.textContent = "–"; toast(errMsg(e), "err"); } });
  }
}

/* ---------- Pengaturan travel ---------- */
async function settingsView(view) {
  const seq = state.seq;
  view.innerHTML = `${head("Pengaturan Travel", "Identitas travel yang tampil di portal jamaah")}<div class="card">${skeletonCards(2)}</div>`;
  let s;
  try { s = await state.db.getSettings(); }
  catch (e) { if (seq === state.seq) view.innerHTML = `${head("Pengaturan Travel")}<div class="notice err">${esc(errMsg(e))}</div><button class="btn" onclick="location.reload()">Coba lagi</button>`; return; }
  if (seq !== state.seq) return;
  const link = auth.demo ? `${location.origin}/` : `${location.origin}/travel/${state.travel.slug}/`;
  const fields = [
    { k: "name", label: "Nama travel", type: "text", required: true, max: 120 },
    { k: "logo_url", label: "Logo travel", type: "image", bucket: "logos" },
    { k: "tagline", label: "Tagline", type: "text", max: 120 },
    { k: "whatsapp_number", label: "Nomor WhatsApp", type: "tel", pattern: "^[0-9+ \\-]{8,20}$", hint: "Contoh: 081234567890 (dipakai tombol pesan & hubungi)." },
    { k: "phone", label: "Telepon kantor", type: "tel", pattern: "^[0-9+ \\-()]{6,20}$" },
    { k: "email", label: "Email", type: "email" },
    { k: "address", label: "Alamat kantor", type: "textarea", full: true },
    { k: "description", label: "Deskripsi singkat", type: "textarea", full: true },
    { k: "live_makkah_url", label: "Link YouTube Live Makkah (opsional)", type: "url", full: true, hint: "Tempel link video live dari YouTube (mis. https://www.youtube.com/watch?v=…). Kosongkan untuk membuka saluran resmi di aplikasi YouTube." },
    { k: "live_madinah_url", label: "Link YouTube Live Madinah (opsional)", type: "url", full: true },
    { k: "affiliate_info", label: "Info Program Affiliate (tampil di menu Program Affiliate)", type: "textarea", full: true, hint: "Contoh: komisi, syarat, dan cara pembayaran komisi. Kosongkan untuk teks bawaan." }
  ];
  view.innerHTML = `${head("Pengaturan Travel", "Identitas travel yang tampil di portal jamaah")}
    <div class="card"><h3>🔗 Link Portal Jamaah</h3><div class="copy-row"><input readonly value="${esc(link)}" aria-label="Link portal jamaah"><button class="btn outline" id="copyLink">Salin</button></div>
    <p class="small muted">Bagikan link ini ke jamaah. Setiap travel memiliki link sendiri.</p></div>
    <form class="card" id="setForm" novalidate><div class="form-grid">${fields.map((f) => fieldHtml(f, s[f.k])).join("")}</div>
    <div class="form-actions"><button class="btn" type="submit" id="setSave">💾 Simpan Pengaturan</button></div></form>`;
  $("#copyLink").onclick = () => navigator.clipboard.writeText(link).then(() => toast("Link disalin", "ok"), () => toast("Gagal menyalin", "err"));
  const form = $("#setForm");
  const files = bindUploads(form, fields);
  form.onsubmit = async (e) => {
    e.preventDefault();
    const { values, error } = readForm(form, fields);
    if (error) return toast(error, "err");
    const btn = $("#setSave"); btn.disabled = true; btn.textContent = "⏳ Menyimpan…";
    try {
      const old = s.logo_url;
      await applyUploads(files, values, fields);
      if (files.removed.logo_url) values.logo_url = null;
      const { name, ...rest } = values;
      await state.db.saveSettings(name, rest);
      if (old && old !== values.logo_url) state.db.removeFile("logos", old);
      state.travel.name = name;
      document.querySelectorAll("[data-travel-name]").forEach((el) => (el.textContent = name));
      buildSide();
      toast("Pengaturan tersimpan", "ok");
      settingsView(view);
    } catch (err) { toast(errMsg(err), "err"); btn.disabled = false; btn.textContent = "💾 Simpan Pengaturan"; }
  };
}

const head = (t, sub, actions = "") => `<div class="ad-title"><div><h2>${esc(t)}</h2>${sub ? `<p class="muted small">${esc(sub)}</p>` : ""}</div>${actions}</div>`;

/* =====================================================================
   CRUD GENERIK
   ===================================================================== */
async function loadOptions(mod) {
  const ctx = { packages: [], categories: [], affiliates: [], jamaah: [] };
  const needs = JSON.stringify([...mod.fields, ...(mod.filters || [])].map((f) => f.options));
  if (needs.includes('"packages"')) ctx.packages = await state.db.list("umrah_packages", { order: [["name", true]] });
  if (needs.includes('"categories"')) ctx.categories = await state.db.listGuideCategories();
  if (needs.includes('"affiliates"')) ctx.affiliates = await state.db.list("affiliates", { order: [["full_name", true]] }).catch(() => []);
  if (mod.key === "affiliate") ctx.jamaah = await state.db.list("jamaah", { order: [["full_name", true]] });
  ctx.affName = (id) => (ctx.affiliates.find((a) => a.id === id) || {}).full_name || "";
  ctx.pkgName = (id) => (ctx.packages.find((p) => p.id === id) || {}).name || "";
  ctx.catName = (id) => { const c = ctx.categories.find((x) => x.id === id); return c ? (c.travel_id ? "" : "(Global) ") + c.name : ""; };
  ctx.opt = (o) => o === "packages" ? [["", "- Pilih paket -"], ...ctx.packages.map((p) => [p.id, p.name])]
    : o === "affiliates" ? [["", "- Tanpa affiliate -"], ...ctx.affiliates.map((a) => [a.id, `${a.full_name} (${a.code})`])]
    : o === "categories" ? [["", "- Pilih kategori -"], ...ctx.categories.map((c) => [c.id, (c.travel_id ? "" : "(Global) ") + c.name])] : o;
  return ctx;
}

async function crudView(view, mod) {
  const seq = state.seq;
  const tabs = mod.group ? `<div class="seg">${MODULES.filter((m) => m.group === mod.group).map((m) => `<a class="seg-btn ${m === mod ? "active" : ""}" href="#/m/${m.key}">${esc(m.title)}</a>`).join("")}</div>` : "";
  view.innerHTML = `${head(mod.title, mod.desc, `<button class="btn" id="addBtn">${ic("plus")} Tambah</button>`)}${tabs}<div id="crudBody"><div class="rec-grid">${skeletonCards(4)}</div></div>`;
  let rows, ctx;
  try { [rows, ctx] = await Promise.all([state.db.list(mod.table, { order: mod.order }), loadOptions(mod)]); }
  catch (e) { if (seq === state.seq) $("#crudBody").innerHTML = `<div class="notice err">${esc(errMsg(e))}</div><button class="btn outline" id="retry">↻ Coba lagi</button>`; const r = $("#retry"); if (r) r.onclick = () => crudView(view, mod); return; }
  if (seq !== state.seq) return;
  const filt = {};
  $("#addBtn").onclick = () => openForm(mod, null, ctx, () => crudView(view, mod));
  const body = $("#crudBody");
  body.innerHTML = `
    ${mod.key === "jamaah" ? `<div class="recap" id="recap"></div>` : ""}
    <div class="toolbar">
      <input type="search" class="search" id="q" placeholder="🔎 Cari ${esc(mod.title.toLowerCase())}…" aria-label="Cari">
      ${(mod.filters || []).map((f) => `<select class="select" data-filter="${f.k}" aria-label="Filter ${esc(f.label)}"><option value="">Semua ${esc(f.label.toLowerCase())}</option>${(Array.isArray(f.options) ? f.options.map((o) => [o, o]) : ctx.opt(f.options).slice(1)).map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select>`).join("")}
      ${mod.key === "jamaah" ? `<button class="btn outline" id="csvBtn">${ic("download")} Ekspor CSV</button>` : ""}
    </div>
    <p class="small muted" id="countTxt"></p>
    <div class="rec-grid" id="recs"></div>`;
  const draw = () => {
    const q = $("#q").value.toLowerCase().trim();
    const shown = rows.filter((r) => (!q || mod.search.some((k) => String(r[k] || "").toLowerCase().includes(q))) && Object.entries(filt).every(([k, v]) => !v || String(r[k] || "") === v));
    $("#countTxt").textContent = `${shown.length} dari ${rows.length} data`;
    if (mod.key === "jamaah") {
      const cnt = (k, v) => rows.filter((r) => r[k] === v).length;
      $("#recap").innerHTML = `<div class="rc"><b>${rows.length}</b><small>Total jamaah</small></div>` +
        PAY.map((p) => `<div class="rc"><b>${cnt("payment_status", p)}</b><small>${p}</small></div>`).join("") +
        `<div class="rc"><b>${cnt("document_status", "Lengkap")}</b><small>Dokumen lengkap</small></div><div class="rc"><b>${cnt("departure_status", "Siap Berangkat")}</b><small>Siap berangkat</small></div>`;
    }
    $("#recs").innerHTML = shown.length ? shown.map((r) => {
      const c = mod.card(r, ctx);
      const img = safeUrl(c.img);
      return `<article class="rec">
        <div class="rec-thumb">${img ? `<img src="${esc(img)}" alt="" loading="lazy" onerror="this.remove()">` : ""}<span>${esc(c.ico || "•")}</span></div>
        <div class="rec-body"><b>${esc(c.title || "(tanpa judul)")}</b>${c.sub ? `<small>${esc(c.sub)}</small>` : ""}
          <div class="badges">${(c.badges || []).map(([t, k]) => `<span class="badge ${k}">${esc(t)}</span>`).join("")}${c.right ? `<span class="rec-right">${c.right.startsWith("<code>") ? c.right : esc(c.right)}</span>` : ""}</div>
          ${c.link && safeUrl(c.link) ? `<a class="small" href="${esc(safeUrl(c.link))}" target="_blank" rel="noopener">Buka file ↗</a>` : ""}
        </div>
        <div class="rec-act"><button class="icon-btn" data-edit="${esc(r.id)}" aria-label="Ubah ${esc(c.title)}">${ic("edit")}</button><button class="icon-btn danger" data-del="${esc(r.id)}" aria-label="Hapus ${esc(c.title)}">${ic("trash")}</button></div>
      </article>`;
    }).join("") : emptyBox("📭", rows.length ? "Tidak ada data yang cocok dengan pencarian/filter." : `Belum ada data. Klik “Tambah” untuk menambahkan ${esc(mod.title.toLowerCase())}.`);
    const byId = (id) => rows.find((r) => String(r.id) === id);
    $("#recs").querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => openForm(mod, byId(b.dataset.edit), ctx, () => crudView(view, mod))));
    $("#recs").querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => {
      const r = byId(b.dataset.del);
      confirmSheet("Hapus data ini?", `“${mod.card(r, ctx).title}” akan dihapus permanen${mod.fields.some((f) => f.bucket) ? " beserta filenya" : ""}. Tindakan ini tidak dapat dibatalkan.`, "Ya, Hapus", async () => {
        try {
          await state.db.remove(mod.table, r.id);
          for (const f of mod.fields.filter((x) => x.bucket)) await state.db.removeFile(f.bucket, f.type === "pdf" ? r.file_path || r[f.k] : r[f.k]);
          rows = rows.filter((x) => x.id !== r.id);
          toast("Data dihapus", "ok"); draw();
        } catch (e) { toast(errMsg(e), "err"); }
      });
    }));
  };
  $("#q").addEventListener("input", debounce(draw, 150));
  body.querySelectorAll("[data-filter]").forEach((s) => (s.onchange = () => { filt[s.dataset.filter] = s.value; draw(); }));
  const csv = $("#csvBtn");
  if (csv) csv.onclick = () => exportCsv(rows, ctx);
  draw();
}

/* ---------- Form tambah/ubah ---------- */
function fieldHtml(f, v) {
  if (f.type === "heading") return `<h4 class="form-sec">${esc(f.label)}</h4>`;
  const id = "f_" + f.k;
  const val = v == null ? (f.def ?? "") : v;
  const req = f.required ? " required" : "";
  const lab = `<label for="${id}">${esc(f.label)}${f.required ? ' <span class="req">*</span>' : ""}</label>`;
  const hint = f.hint ? `<div class="hint">${esc(f.hint)}</div>` : "";
  const wrap = (inner, cls = "") => `<div class="field ${f.full || f.type === "textarea" || f.type === "image" || f.type === "pdf" ? "full" : ""} ${cls}">${inner}</div>`;
  switch (f.type) {
    case "textarea": return wrap(`${lab}<textarea id="${id}" name="${f.k}"${req} ${f.dir ? `dir="${f.dir}" class="arab-input"` : ""}>${esc(val)}</textarea>${hint}`);
    case "select": return wrap(`${lab}<select id="${id}" name="${f.k}"${req}>${(f._opts || f.options).map(([o, l]) => `<option value="${esc(o)}" ${String(o) === String(val ?? "") ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>${hint}`);
    case "checkbox": return wrap(`<label class="switch"><input type="checkbox" id="${id}" name="${f.k}" ${val === true || val === "true" ? "checked" : ""}> ${esc(f.label)}</label>`);
    case "money": return wrap(`${lab}<input id="${id}" name="${f.k}" inputmode="numeric" value="${val === "" || val == null ? "" : esc(Number(val).toLocaleString("id-ID"))}" placeholder="0"${req} data-money>${hint}`);
    case "passport": return wrap(`${lab}<input id="${id}" name="${f.k}" value="${esc(val)}" maxlength="20" autocapitalize="characters" autocomplete="off" placeholder="Contoh: C1234567">${hint}`);
    case "code": return wrap(`${lab}<div class="copy-row"><input id="${id}" name="${f.k}" value="${esc(val || genCode())}" maxlength="16" autocapitalize="characters"${req}><button type="button" class="btn outline" data-gen>Buat baru</button></div>${hint}`);
    case "image": case "pdf": {
      const u = safeUrl(val);
      return wrap(`${lab}<div class="upload" data-up="${f.k}">
        <div class="up-prev">${u ? (f.type === "image" ? `<img src="${esc(u)}" alt="Pratinjau">` : `<a href="${esc(u)}" target="_blank" rel="noopener">📄 File saat ini ↗</a>`) : `<span class="muted small">${f.type === "image" ? "Belum ada gambar" : "Belum ada file"}</span>`}</div>
        <input type="file" id="${id}" accept="${f.type === "image" ? "image/png,image/jpeg,image/webp" : "application/pdf"}">
        <input type="hidden" name="${f.k}" value="${esc(val || "")}">
        ${u && !f.required ? `<label class="switch small"><input type="checkbox" data-remove="${f.k}"> Hapus ${f.type === "image" ? "gambar" : "file"}</label>` : ""}
        </div>${hint || `<div class="hint">${f.type === "image" ? "JPG/PNG/WebP, maks. 3 MB." : "PDF, maks. 20 MB."}</div>`}`);
    }
    default: {
      const type = { number: "number", date: "date", time: "time", email: "email", tel: "tel", url: "url" }[f.type] || "text";
      const v2 = f.type === "time" && val ? String(val).slice(0, 5) : val;
      return wrap(`${lab}<input id="${id}" name="${f.k}" type="${type}" value="${esc(v2)}"${req}${f.max ? ` maxlength="${f.max}"` : ""}${f.min != null ? ` min="${f.min}"` : ""}${f.type === "number" && f.max ? ` max="${f.max}"` : ""}${f.step ? ` step="${f.step}"` : ""}>${hint}`);
    }
  }
}

function bindUploads(form, fields) {
  const files = { pending: {}, removed: {} };
  form.querySelectorAll("[data-up]").forEach((box) => {
    const k = box.dataset.up;
    const f = fields.find((x) => x.k === k);
    box.querySelector("input[type=file]").onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const max = f.type === "image" ? 3 : 20;
      if (file.size > max * 1048576) { e.target.value = ""; return toast(`Ukuran file maksimal ${max} MB`, "err"); }
      if (f.type === "pdf" && file.type !== "application/pdf") { e.target.value = ""; return toast("File harus PDF", "err"); }
      if (f.type === "image" && !/^image\/(png|jpeg|webp)$/.test(file.type)) { e.target.value = ""; return toast("Gambar harus JPG/PNG/WebP", "err"); }
      files.pending[k] = file;
      box.querySelector(".up-prev").innerHTML = f.type === "image" ? `<img src="${URL.createObjectURL(file)}" alt="Pratinjau">` : `📄 ${esc(file.name)} (${(file.size / 1048576).toFixed(1)} MB)`;
    };
    const rm = box.querySelector("[data-remove]");
    if (rm) rm.onchange = () => (files.removed[k] = rm.checked);
  });
  form.querySelectorAll("[data-money]").forEach((i) => i.addEventListener("input", () => {
    const d = i.value.replace(/\D/g, "");
    i.value = d ? Number(d).toLocaleString("id-ID") : "";
  }));
  form.querySelectorAll("[data-gen]").forEach((b) => (b.onclick = () => { b.previousElementSibling.value = genCode(); }));
  return files;
}

function readForm(form, fields) {
  const values = {};
  for (const f of fields) {
    const el = form.querySelector(`[name="${f.k}"]`);
    if (!el) continue;
    let v;
    if (f.type === "checkbox") v = el.checked;
    else if (f.type === "money") v = el.value.replace(/\D/g, "") === "" ? null : Number(el.value.replace(/\D/g, ""));
    else if (f.type === "number") v = el.value === "" ? null : Number(el.value);
    else if (f.type === "code") v = el.value.trim().toUpperCase();
    else if (f.type === "passport") v = el.value.replace(/\s/g, "").toUpperCase() || null;
    else v = el.value.trim() === "" ? null : el.value.trim();
    values[f.k] = v;
  }
  for (const f of fields) {
    const el = form.querySelector(`[name="${f.k}"]`);
    const v = values[f.k];
    const pending = form.querySelector(`[data-up="${f.k}"] input[type=file]`);
    const hasFile = pending && pending.files && pending.files[0];
    if (f.required && (v == null || v === "") && !hasFile) { focusErr(form, f); return { error: `“${f.label}” wajib diisi` }; }
    if (v == null || v === "" || f.type === "checkbox") continue;
    if (f.type === "number" && (Number.isNaN(v) || (f.min != null && v < f.min) || (f.max != null && v > f.max))) { focusErr(form, f); return { error: `“${f.label}” tidak valid` }; }
    if (f.pattern && !new RegExp(f.pattern).test(String(v))) { focusErr(form, f); return { error: `Format “${f.label}” tidak valid` }; }
    if (f.type === "passport" && !/^[A-Z0-9]{5,20}$/.test(v)) { focusErr(form, f); return { error: `“${f.label}” hanya huruf/angka (5–20)` }; }
    if (f.type === "tel" && f.pattern && !new RegExp(f.pattern).test(v)) { focusErr(form, f); return { error: `“${f.label}” tidak valid` }; }
    if (f.type === "code" && !/^[A-Z0-9]{6,16}$/.test(v)) { focusErr(form, f); return { error: `“${f.label}” harus 6–16 huruf/angka` }; }
    if (f.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { focusErr(form, f); return { error: "Format email tidak valid" }; }
    if (f.type === "url" && !safeUrl(v)) { focusErr(form, f); return { error: `“${f.label}” harus diawali https://` }; }
    if (f.max && (f.type === "text" || f.type === "textarea") && String(v).length > f.max) { focusErr(form, f); return { error: `“${f.label}” terlalu panjang` }; }
    if (el) el.classList.remove("invalid");
  }
  return { values };
}
function focusErr(form, f) {
  const el = form.querySelector(`#f_${f.k}`) || form.querySelector(`[name="${f.k}"]`);
  if (el) { el.classList.add("invalid"); el.focus(); }
}

async function applyUploads(files, values, fields) {
  for (const [k, file] of Object.entries(files.pending)) {
    const f = fields.find((x) => x.k === k);
    const { url, path } = await state.db.upload(f.bucket, file);
    values[k] = url;
    if (f.type === "pdf") { values.file_path = path; values.file_size = file.size; }
  }
}

function openForm(mod, row, ctx, done) {
  const fields = mod.fields.map((f) => (typeof f.options === "string" ? { ...f, _opts: ctx.opt(f.options) } : f));
  const sheet = openSheet((row ? "Ubah " : "Tambah ") + mod.title, `<form id="crudForm" novalidate><div class="form-grid">${fields.map((f) => fieldHtml(f, row ? row[f.k] : undefined)).join("")}</div>
    <div class="form-actions"><button type="button" class="btn outline" data-cancel>Batal</button><button class="btn" type="submit" id="saveBtn">💾 Simpan</button></div></form>`, { wide: true });
  const form = sheet.querySelector("#crudForm");
  const files = bindUploads(form, fields);
  if (mod.afterRender) mod.afterRender(form);
  sheet.querySelector("[data-cancel]").onclick = closeSheet;
  form.onsubmit = async (e) => {
    e.preventDefault();
    let { values, error } = readForm(form, fields);
    if (error) return toast(error, "err");
    if (mod.validate) { const msg = mod.validate(values, ctx); if (msg) return toast(msg, "err"); }
    if (mod.beforeSave) values = mod.beforeSave(values);
    const btn = sheet.querySelector("#saveBtn"); btn.disabled = true; btn.textContent = "⏳ Menyimpan…";
    const uploadedNow = [];
    try {
      const before = { ...values };
      await applyUploads(files, values, fields);
      fields.filter((f) => f.bucket).forEach((f) => { if (values[f.k] !== before[f.k]) uploadedNow.push([f.bucket, f.type === "pdf" ? values.file_path : values[f.k]]); });
      for (const [k, on] of Object.entries(files.removed)) if (on && !files.pending[k]) { values[k] = null; if (k === "file_url") { values.file_path = null; values.file_size = null; } }
      if (row) await state.db.update(mod.table, row.id, values);
      else await state.db.insert(mod.table, values);
      // Hapus file lama yang diganti/dihapus (setelah data tersimpan)
      if (row) for (const f of fields.filter((x) => x.bucket)) {
        if (row[f.k] && row[f.k] !== values[f.k]) await state.db.removeFile(f.bucket, f.type === "pdf" ? row.file_path || row[f.k] : row[f.k]);
      }
      closeSheet();
      toast(row ? "Perubahan tersimpan" : "Data ditambahkan", "ok");
      done();
    } catch (err) {
      // Bersihkan file yang sempat terunggah bila penyimpanan gagal
      for (const [b, p] of uploadedNow) state.db.removeFile(b, p).catch(() => {});
      toast(errMsg(err), "err");
      btn.disabled = false; btn.textContent = "💾 Simpan";
    }
  };
}

/* ---------- Ekspor CSV jamaah ---------- */
function exportCsv(rows, ctx) {
  const cols = [["full_name", "Nama"], ["phone", "No HP"], ["identity_number", "NIK"], ["gender", "JK"], ["birth_place", "Tempat Lahir"], ["birth_date", "Tgl Lahir"], ["passport_name", "Nama di Paspor"], ["passport_number", "No Paspor"], ["passport_issue_place", "Kantor Imigrasi"], ["passport_issue_date", "Paspor Terbit"], ["passport_expiry", "Paspor Habis"], ["visa_status", "Status Visa"], ["visa_number", "No Visa"], ["meningitis_vaccine_date", "Vaksin Meningitis"], ["uniform_size", "Ukuran Baju"], ["emergency_name", "Kontak Darurat"], ["emergency_relation", "Hubungan"], ["emergency_phone", "HP Darurat"], ["package_id", "Paket"], ["room_number", "Kamar"], ["payment_status", "Pembayaran"], ["document_status", "Dokumen"], ["departure_status", "Keberangkatan"], ["access_code", "Kode Akses"]];
  const cell = (v) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // cegah formula injection di Excel
    return `"${s.replace(/"/g, '""')}"`;
  };
  const lines = [cols.map((c) => cell(c[1])).join(","), ...rows.map((r) => cols.map(([k]) => cell(k === "package_id" ? ctx.pkgName(r[k]) : r[k])).join(","))];
  const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `jamaah-${state.travel.slug}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast("File CSV diunduh", "ok");
}

/* =====================================================================
   MULAI
   ===================================================================== */
(async () => {
  const r = await initAuth();
  if (r.demo) return showLogin();
  if (r.error) { show("login"); $("#loginBox").innerHTML = `<div class="notice err">${esc(r.error)}</div><button class="btn block" onclick="location.reload()">↻ Muat ulang</button>`; return; }
  state.client = r.client;
  onAuthChange((evt) => { if (evt === "SIGNED_OUT" && !views.app.classList.contains("hidden")) showLogin("Sesi berakhir. Silakan masuk kembali."); });
  if (r.user) await afterLogin(); else showLogin();
})();

