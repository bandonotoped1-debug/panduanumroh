# Aplikasi Panduan Umroh (PWA + Supabase)

Aplikasi web panduan umroh sesuai **Al-Qur'an dan hadits Nabi Muhammad ﷺ**. Tampilannya responsif dan nyaman dibuka di HP, bisa dipasang ke layar utama (PWA), dan terhubung ke **Supabase** untuk database, login admin, dan penyimpanan file. Satu kode bisa dipakai banyak travel: cukup ganti nama travel dan unggah logo lewat panel admin.

---

## 1. Fitur

### Halaman Jamaah (`/index.html`)
| Menu | Isi |
|---|---|
| Identitas travel | Logo & nama travel dari database. Bila logo belum ada atau gagal dimuat, tampil inisial nama |
| Waktu Sholat Saudi | Jadwal Makkah/Madinah/Jeddah metode Umm al-Qura, dihitung di HP (tanpa internet). Jam Saudi & jam Indonesia, selisih jam bisa diatur (WIB +4, WITA +5, WIT +6, atau kustom per ½ jam), koreksi menit per waktu sholat, hitung mundur sholat berikutnya |
| Tata Cara Umroh | Stepper Ihram, Tawaf, Sa'i, Tahallul + keutamaan umroh |
| Zikir & Doa | Doa umroh berurutan, zikir umum, doa pilihan. Arab berharakat lengkap, latin, arti, dan sumber hadits/ayat. Ada pencarian |
| Amalan Umroh | Amalan yang dianjurkan sesuai hadits Nabi ﷺ beserta dalilnya |
| Larangan Ihram | Larangan bagi laki-laki, wanita, keduanya, di Tanah Haram, beserta yang dibolehkan |
| Peta Interaktif | Peta Makkah & Madinah (Leaflet + OpenStreetMap, dimuat hanya saat dibuka): penanda tempat penting, hotel rombongan, pin darurat, tombol lokasi saya, rute Google Maps |
| Tempat Bersejarah | Tempat penting di Makkah & Madinah: sejarah, keutamaan, dalil, tombol peta & rute |
| Barang Bawaan | Checklist perlengkapan yang perlu dibawa (Laki-laki / Wanita) dengan jumlah, centang tersimpan di HP, dan progres |
| Hitung Tawaf & Sa'i | Tombol besar, cincin progres, arah Shafa ↔ Marwah, batal 1, reset dengan konfirmasi, getar, doa terkait. Tersimpan di localStorage |
| Jadwal Perjalanan | Itinerary per hari dari Supabase, hari ini disorot |
| Hotel & Peta | Hotel Makkah/Madinah, patokan, rute Google Maps, peta tertanam, **pin darurat/titik kumpul** dari GPS (disimpan di HP) |
| Paket & Perlengkapan | Data dari Supabase, keranjang, ringkasan, **pesan via WhatsApp** dengan pesan otomatis |
| Buku Panduan | Baca/unduh PDF dari Supabase Storage |
| Ukuran teks | Tombol A− / A / A+ di header (6 tingkat), tersimpan di localStorage |

### Panel Admin (`/kelola/`)
Tidak ada tautan ke panel ini dari halaman jamaah. Halaman ini dilindungi **Supabase Auth (email & password)** dan **daftar admin** (`admin_users`).
- Ringkasan & rekap jamaah
- Identitas travel: nama, tagline, nomor WhatsApp pemesanan, kontak, alamat, unggah/ganti/hapus logo
- CRUD Paket Umroh (dengan foto), Perlengkapan (dengan foto & status stok), Hotel (isi koordinat otomatis dari link Google Maps), Jadwal/Itinerary, Buku Panduan (unggah PDF)
- CRUD Data Jamaah: pencarian, filter status, rekap, **ekspor CSV**

---

## 2. Struktur File

```
umroh-app/
├── index.html              ← Halaman jamaah (PWA)
├── kelola/
│   └── index.html          ← Panel admin (tersembunyi, wajib login)
├── css/
│   ├── style.css           ← Gaya bersama (ramah lansia, kontras tinggi)
│   └── admin.css           ← Tambahan gaya panel admin
├── js/
│   ├── config.js           ← ⚠️ ISI SUPABASE_URL & SUPABASE_ANON_KEY DI SINI
│   ├── common.js           ← Koneksi Supabase, identitas travel, toast, cache
│   ├── content.js          ← Konten doa, zikir, amalan, larangan, tempat bersejarah
│   ├── prayer.js           ← Perhitungan waktu sholat Umm al-Qura (offline)
│   ├── app.js              ← Logika halaman jamaah
│   └── admin.js            ← Logika panel admin (CRUD)
├── sql/
│   └── schema.sql          ← Skrip lengkap: tabel, RLS, storage bucket & policy
├── icons/                  ← Ikon PWA 192/512/maskable
├── vendor/leaflet/         ← Pustaka peta Leaflet 1.9.4 (BSD-2)
├── manifest.webmanifest    ← Manifest PWA
├── sw.js                   ← Service worker (offline & cache ringan)
├── vercel.json             ← Header untuk hosting Vercel
└── README.md
```

---

## 3. Setup Supabase (± 10 menit)

1. **Buat proyek** di [supabase.com](https://supabase.com) → *New project*. Pilih region terdekat, misalnya Singapore.
2. **Jalankan skrip SQL**: buka *SQL Editor* → *New query*, tempel **seluruh** isi `sql/schema.sql`, lalu klik **Run**. Skrip ini membuat:
   - Tabel `travel_settings`, `umrah_packages`, `equipment_items`, `hotels`, `itinerary`, `guide_books`, `jamaah`, `admin_users`
   - **Row Level Security**: data publik bisa dibaca (SELECT) oleh siapa saja. Tambah/ubah/hapus dan semua akses ke `jamaah` hanya untuk admin yang login
   - **Storage bucket** `travel-assets` (logo), `product-images` (foto paket/barang), `guide-books` (PDF), semuanya bisa dibaca publik, dengan batas ukuran & tipe file. Hanya admin yang boleh mengunggah, mengganti, atau menghapus
3. **Buat akun admin**: *Authentication → Users → Add user → Create new user*. Isi email & password, lalu centang **Auto Confirm User**.
4. **Daftarkan akun itu sebagai admin**: di SQL Editor jalankan (ganti emailnya):
   ```sql
   insert into public.admin_users (user_id, email)
   select id, email from auth.users where email = 'admin@travelanda.com'
   on conflict (user_id) do nothing;
   ```
5. **Matikan pendaftaran umum** (disarankan): *Authentication → Sign In / Providers → Email* → nonaktifkan **Allow new users to sign up**. Admin baru cukup ditambahkan lewat langkah 3–4.
6. **Ambil kunci API**: *Project Settings → API*. Salin **Project URL** dan **anon public key**.
7. **Isi `js/config.js`**:
   ```js
   SUPABASE_URL: "https://abcdxyz.supabase.co",
   SUPABASE_ANON_KEY: "eyJhbGciOi...",
   ```
   > Anon key aman ditaruh di browser karena data dilindungi RLS. **Jangan pernah** memakai `service_role` key di aplikasi ini.

### Kenapa ada tabel `admin_users`?
Bila RLS hanya memeriksa "sudah login", siapa pun yang berhasil membuat akun di proyek Supabase Anda (pendaftaran terbuka secara default) bisa ikut mengubah data dan membaca data pribadi jamaah. Fungsi `is_admin()` memastikan hanya akun yang Anda daftarkan yang mendapat akses tulis dan akses data jamaah.

---

## 4. Menguji Secara Lokal

Service worker dan modul browser butuh server HTTP, jadi file tidak bisa dibuka langsung dengan klik ganda (`file://`). Pilih salah satu cara:

```bash
# Python (sudah ada di macOS/Linux)
cd umroh-app
python3 -m http.server 8080

# atau Node.js
npx serve .
```

Lalu buka:
- Halaman jamaah: <http://localhost:8080/>
- Panel admin: <http://localhost:8080/kelola/>

**Uji di HP** (satu jaringan Wi-Fi): buka `http://IP-KOMPUTER:8080`. Fitur PWA "Pasang aplikasi" dan GPS (pin darurat) di HP butuh **HTTPS**, jadi uji keduanya setelah deploy ke Vercel/Netlify.

Daftar periksa:
1. Login di `/kelola/` → isi **Identitas Travel** + unggah logo → buka `/` lalu cek header berganti
2. Tambah paket/perlengkapan/hotel/jadwal/buku → cek tampil di halaman jamaah
3. Pilih item → **Pesan via WhatsApp** → pesan terisi otomatis
4. Counter: tambah 3 putaran → muat ulang halaman → hitungan tetap 3
5. Ubah ukuran teks → tutup & buka lagi → ukuran tetap
6. Mode pesawat → halaman yang pernah dibuka tetap tampil (data dari cache)

---

## 5. Deploy

### Vercel
Proyek ini statis (tanpa build). Hubungkan repo GitHub di Vercel → *Framework Preset: Other* → *Build Command* kosong → *Output Directory* `.` → Deploy. Setiap `git push` akan otomatis memperbarui situs.

> `js/config.js` berisi anon key yang memang publik, jadi aman di-commit. Bila tetap ingin memisahkan per travel, gunakan satu branch/proyek Vercel per travel.

### Agar panel admin lebih tersembunyi
Ganti nama folder `kelola/` menjadi nama lain yang sulit ditebak, misalnya `panel-x7q2/`. Path relatif `../` di dalamnya tetap berfungsi. Lalu ganti juga teks `/kelola/` di `sw.js` dan `vercel.json`. Keamanan utama tetap dari login dan RLS.

### Identitas PWA per travel
Nama & logo travel diterapkan otomatis (judul tab, ikon iOS, dan manifest dinamis di Chrome/Android). Untuk hasil paling konsisten di semua perangkat, ubah juga `name`/`short_name` di `manifest.webmanifest` dan ganti file di `icons/` dengan logo travel (PNG 192×192 & 512×512).

### Memperbarui aplikasi
Setelah mengubah file, naikkan `VERSION` di `sw.js` (mis. `v1.0.1`) agar HP jamaah mengambil versi terbaru.

---

## 6. Tentang Konten

- Disusun dari *Manasik Umroh* (HaramainKU), *29 Doa Nabi yang Shahih* (Syaikh 'Abdul Muhsin al-'Abbad), dan *Doa-doa Pilihan* (Ust. Firanda Andirja), dengan rujukan kitab hadits induk.
- Setiap doa memuat **teks Arab berharakat, latin, arti, dan sumber**. Doa yang berasal dari sahabat (atsar) diberi keterangan.
- Ditegaskan bahwa **tidak ada doa khusus per putaran** tawaf/sa'i.
- Waktu sholat dihitung secara astronomis (Umm al-Qura). Selisih 1–2 menit dengan jadwal masjid bisa dikoreksi di menu Waktu Sholat.
- **Mohon konten ditashih oleh ustadz/pembimbing travel Anda** sebelum dipakai jamaah. Konten ada di `js/content.js` dan mudah diubah.

---

## 7. Teknologi
HTML, CSS, JavaScript murni · [Supabase JS v2](https://supabase.com/docs/reference/javascript) via CDN · Font Arab *Scheherazade New* (Google Fonts) · Service Worker & Web App Manifest · tanpa framework dan tanpa proses build.
