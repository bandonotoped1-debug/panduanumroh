# Panduan Umroh — PWA Multi-Travel

Aplikasi web (PWA) panduan umroh **sesuai tuntunan Al-Qur'an & hadits Nabi Muhammad ﷺ** dengan dua portal:

| Portal | Alamat | Tema | Login |
|---|---|---|---|
| **Jamaah** | `/` atau `/travel/<slug>/` | Emerald `#087A4B` + Gold `#D5A43B` | Tidak perlu |
| **Admin Travel** | `/admin/` | Deep Purple `#54218A` + `#F1EAFE` | Email & kata sandi (Supabase Auth) |

Teknologi: HTML5, CSS3, JavaScript ES Modules (tanpa build), Supabase JS v2 dari CDN, PWA (manifest + service worker), Leaflet (lokal di `vendor/`), hosting Vercel.

> **Status koneksi:** selama `config.js` masih berisi placeholder, aplikasi berjalan dalam **MODE DEMO** (pita kuning di atas layar, data contoh, perubahan admin tidak disimpan). Aplikasi baru benar-benar terhubung ke Supabase setelah langkah *Setup Supabase* di bawah selesai dan diuji.

---

## Fitur

**Portal jamaah**
- Beranda sesuai desain: header (logo, nama travel, tagline, menu), hero Ka'bah + badge “Panduan Lengkap”, ukuran teks **A− / A Normal / A+ / A++** (tersimpan di HP), 12 menu grid 3 kolom, “Fitur Lainnya”, bottom nav (Beranda, Panduan, Counter, Itinerary, Profil); sidebar permanen di desktop.
- Zikir & doa (Arab berharakat — font Amiri, latin, terjemahan, rujukan), amalan sesuai hadits, larangan ihram, tata cara, materi tambahan dari travel. Konten dari database (`guide_categories`, `guide_contents`) dengan cadangan konten bawaan.
- Counter tawaf & sa'i (tersimpan di HP). Sa'i mulai di Shafa: ganjil Shafa→Marwah, genap Marwah→Shafa, ke-7 berakhir di Marwah. Tidak ada bacaan khusus per putaran.
- Paket umroh (foto, durasi, tanggal, fasilitas, harga, detail, pesan WhatsApp).
- Perlengkapan (foto, deskripsi, harga, stok, tambah ke pesanan, ringkasan, kirim WhatsApp berisi item & jumlah).
- Hotel dipisah Makkah/Madinah (alamat, patokan, Google Maps, rute) + pin darurat/titik kumpul (tersimpan di HP) + peta interaktif + tempat bersejarah.
- Buku panduan PDF (baca, buka, unduh), itinerary timeline (tanggal, jam, kegiatan, lokasi, catatan).
- Data Jamaah (Saya): jamaah memasukkan **kode akses + 4 digit terakhir HP**, lalu fungsi `jamaah_lookup` mengembalikan data miliknya saja. Tidak disimpan di HP.
- Waktu sholat Saudi (Umm al-Qura, offline) dengan selisih jam WIB/WITA/WIT yang bisa diatur, checklist barang bawaan.

**Portal admin**
- Login/logout, cek sesi & hak admin (`is_travel_admin`) sebelum setiap operasi database, plus RLS di database.
- Dashboard: “Selamat Datang, Admin”, statistik Jamaah/Paket/Hotel, kartu Menu Manajemen.
- Pengaturan travel (nama, logo, tagline, WA, telepon, email, alamat, deskripsi) + link portal jamaah.
- CRUD: Paket, Perlengkapan, Hotel (koordinat otomatis dari link Google Maps), Itinerary, Buku Panduan (unggah/ganti/hapus PDF), Data Jamaah (cari, filter, rekap, ekspor CSV, kode akses otomatis), Kategori & Isi Panduan.
- Toast sukses/gagal, konfirmasi hapus, validasi form, skeleton, empty state, pesan galat bila server tidak tersedia.

---

## Struktur folder

```
index.html                 Portal jamaah (SPA, router hash #/...)
admin/index.html           Portal admin
config.js                  SUPABASE_URL, SUPABASE_ANON_KEY, slug default, nama bucket
manifest.webmanifest       Manifest PWA default
service-worker.js          Cache shell & aset, offline fallback (tanpa admin/data pribadi)
offline.html               Halaman offline
sw.js                      Pembersih service worker versi lama
api/manifest.js            Manifest per travel (fungsi Vercel)
vercel.json                Rewrite /travel/<slug>/, header keamanan & cache
assets/css/style.css       Gaya dasar bersama
assets/css/jamaah.css      Tata letak & komponen jamaah
assets/css/admin.css       Tata letak & komponen admin
assets/js/supabase-client.js  Inisialisasi Supabase + slug travel aktif
assets/js/data.js          Data publik per travel, cache ringan, mode demo
assets/js/jamaah.js        Shell jamaah, router, beranda, kontak
assets/js/guide.js         Panduan, doa, amalan, larangan, buku, barang bawaan
assets/js/counter.js       Counter tawaf & sa'i
assets/js/packages.js      Paket umroh
assets/js/equipment.js     Perlengkapan & keranjang WhatsApp
assets/js/hotels.js        Hotel, pin darurat, peta interaktif, tempat bersejarah
assets/js/itinerary.js     Itinerary timeline
assets/js/profile.js       Data Jamaah (Saya)
assets/js/prayer.js        Waktu sholat Saudi
assets/js/auth.js          Login admin & cek hak admin
assets/js/admin-db.js      Lapisan data admin (Supabase / demo memori)
assets/js/admin.js         Dashboard, pengaturan, CRUD
assets/js/content-default.js  Konten panduan bawaan
assets/js/demo-data.js     Data contoh MODE DEMO
assets/js/labels.js, icons.js, utils.js
assets/images/hero.svg     Ilustrasi hero
supabase/schema.sql        Tabel, indeks, trigger, fungsi, RLS
supabase/storage-policies.sql  Bucket & policy Storage
supabase/seed-guide.sql    Konten panduan global (dibuat dari content-default.js)
tools/gen-seed-guide.mjs   Generator seed-guide.sql
vendor/leaflet/            Pustaka peta (lokal)
```

---

## Setup Supabase

1. Buat project di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, jalankan berurutan:
   1. `supabase/schema.sql`
   2. `supabase/storage-policies.sql`
   3. `supabase/seed-guide.sql` (konten doa/amalan/larangan global, opsional tetapi disarankan)
3. **Authentication → Providers → Email**: aktifkan. Matikan *Allow new users to sign up* agar orang lain tidak bisa mendaftar sendiri (akun admin dibuat manual).
4. **Buat admin pertama**
   1. *Authentication → Users → Add user*: isi email & kata sandi, centang **Auto Confirm User**.
   2. Di SQL Editor buat travel dan jadikan akun tadi owner:
      ```sql
      select public.create_travel('haramainku', 'Haramainku Travel', 'admin@contoh.com');
      ```
   3. Menambah admin lain: buat akunnya dulu, lalu
      ```sql
      select public.grant_travel_access('haramainku', 'staf@contoh.com', 'admin');
      ```
      Mencabut: `select public.revoke_travel_access('haramainku', 'staf@contoh.com');`
   > Login saja **tidak** memberi hak admin. Hanya akun yang tercatat di `travel_members` (peran owner/admin) yang bisa mengelola data travel tersebut.
5. **Project Settings → API**: salin *Project URL* dan kunci **anon / publishable**, isi ke `config.js`:
   ```js
   SUPABASE_URL: "https://xxxx.supabase.co",
   SUPABASE_ANON_KEY: "eyJ...",
   DEFAULT_TRAVEL_SLUG: "haramainku",
   ```
   ⚠️ **Jangan pernah** memasukkan `service_role` key ke frontend atau repo.
6. (Opsional, untuk nama travel di manifest per travel) Vercel → Project → Settings → Environment Variables: `SUPABASE_URL` dan `SUPABASE_ANON_KEY` (kunci anon yang sama).
7. Commit & push → Vercel deploy otomatis. Uji: buka `/admin/`, login, isi Pengaturan Travel, tambah paket/hotel/jamaah, lalu cek di `/travel/haramainku/`.

### Keamanan yang diterapkan
- RLS aktif di semua tabel. Anon hanya membaca data publik travel yang aktif (paket/perlengkapan/buku yang aktif, hotel, itinerary, konten terbit, pengaturan).
- Tabel `jamaah` tidak punya policy anon dan hak SELECT anon dicabut. Jamaah melihat datanya lewat RPC `jamaah_lookup` (kode akses + 4 digit HP, kolom terbatas).
- Admin hanya bisa mengubah data `travel_id` miliknya; slug & status aktif travel hanya bisa diubah lewat SQL.
- Storage: file disimpan di folder `<travel_id>/...`; unggah/ubah/hapus hanya oleh admin travel pemilik folder; isi bucket tidak bisa di-list publik.
- Service worker tidak meng-cache halaman/skrip admin, `/api/`, REST/Auth/RPC Supabase, maupun data pribadi.
- Skema sudah diuji di PostgreSQL 16 dengan simulasi peran `anon`/`authenticated` (anon ditolak membaca jamaah, pengguna biasa bukan admin, admin A tidak bisa menyentuh data travel B, unggah ke folder travel lain ditolak).

---

## Multi-travel

- URL per travel: `https://domain-anda/travel/<slug>/` (contoh `/travel/haramainku/`).
- `https://domain-anda/` memakai `DEFAULT_TRAVEL_SLUG` dari `config.js`. Bisa juga `/?travel=<slug>` (berguna saat uji lokal).
- Admin yang mengelola lebih dari satu travel akan melihat pilihan travel di sidebar.

### Manifest per travel & batasannya
- `/travel/<slug>/manifest.webmanifest` dilayani `api/manifest.js` dengan `start_url`/`scope` travel tersebut dan nama travel (bila env Vercel diisi). Jadi aplikasi yang dipasang dari link travel akan terbuka di travel itu.
- Ikon PWA tetap ikon umum aplikasi (logo travel tidak dijadikan ikon karena harus PNG persegi 192/512 px). Nama di layar HP mengikuti nama travel.
- Satu service worker melayani semua travel. Data publik setiap travel di-cache terpisah per slug.

---

## Menjalankan lokal

```bash
cd umroh-app
python3 -m http.server 8080
# buka http://localhost:8080/            (portal jamaah)
#      http://localhost:8080/?travel=haramainku
#      http://localhost:8080/admin/      (portal admin)
```
Rewrite `/travel/<slug>/` hanya aktif di Vercel; secara lokal gunakan `?travel=<slug>`.

Setelah mengubah `assets/js/content-default.js`, buat ulang seed: `node tools/gen-seed-guide.mjs`.

---

## Catatan konten

- Istilah yang dipakai: **“sesuai hadits Nabi Muhammad ﷺ”** / “dianjurkan”.
- Teks Arab ditulis ulang lengkap dengan harakat dari kitab hadits induk, disertai rujukan. Mohon **ditashih** ustadz/pembimbing travel sebelum dipublikasikan.
- Tidak ada doa khusus per putaran tawaf/sa'i. Admin yang menambah konten wajib mencantumkan rujukan dalil untuk doa & amalan.
