-- =====================================================================
--  PANDUAN UMROH — Skema Database Supabase
--  Tempel SELURUH isi file ini ke Supabase Dashboard → SQL Editor → Run.
--  Aman dijalankan ulang (idempotent).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. DAFTAR ADMIN
--    Hanya user Auth yang terdaftar di tabel ini yang dianggap admin.
--    (Mencegah orang yang sekadar mendaftar akun ikut mendapat akses.)
-- ---------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Trigger umum untuk kolom updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- 1. IDENTITAS TRAVEL (satu baris, id = 1)
-- ---------------------------------------------------------------------
create table if not exists public.travel_settings (
  id              int primary key default 1 check (id = 1),
  travel_name     text not null default 'Panduan Umroh',
  tagline         text,
  logo_url        text,
  whatsapp_number text,
  contact_phone   text,
  email           text,
  address         text,
  updated_at      timestamptz not null default now()
);
insert into public.travel_settings (id, travel_name, tagline)
values (1, 'Nama Travel Anda', 'Umroh Sesuai Al-Qur''an & Hadits Nabi Muhammad ﷺ')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 2. PAKET UMROH
-- ---------------------------------------------------------------------
create table if not exists public.umrah_packages (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  description    text,
  duration_days  int check (duration_days is null or duration_days > 0),
  departure_date date,
  facilities     text,               -- satu fasilitas per baris
  price          numeric(14,0) check (price is null or price >= 0),
  seats_left     int,
  image_url      text,
  is_active      boolean not null default true,
  sort_order     int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. PERLENGKAPAN UMROH
-- ---------------------------------------------------------------------
create table if not exists public.equipment_items (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  description  text,
  price        numeric(14,0) check (price is null or price >= 0),
  icon         text default '🎒',
  image_url    text,
  stock_status text not null default 'tersedia' check (stock_status in ('tersedia','terbatas','habis')),
  is_active    boolean not null default true,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 4. HOTEL & PETA
-- ---------------------------------------------------------------------
create table if not exists public.hotels (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  city       text not null default 'Makkah',   -- Makkah / Madinah / Jeddah / Lainnya
  phase      text,                              -- mis. "Hari 1–4"
  landmark   text,
  address    text,
  latitude   double precision check (latitude is null or latitude between -90 and 90),
  longitude  double precision check (longitude is null or longitude between -180 and 180),
  maps_url   text,
  phone      text,
  notes      text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 5. JADWAL / ITINERARY
-- ---------------------------------------------------------------------
create table if not exists public.itinerary (
  id            uuid primary key default gen_random_uuid(),
  day_number    int,
  activity_date date,
  start_time    time,
  title         text not null,
  location      text,
  description   text,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 6. BUKU PANDUAN (PDF di Storage)
-- ---------------------------------------------------------------------
create table if not exists public.guide_books (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  file_url    text not null,
  file_path   text,
  file_size   bigint,
  is_active   boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 7. DATA JAMAAH (PRIVAT — hanya admin)
-- ---------------------------------------------------------------------
create table if not exists public.jamaah (
  id                uuid primary key default gen_random_uuid(),
  full_name         text not null,
  gender            text check (gender is null or gender in ('L','P')),
  birth_date        date,
  phone             text,
  email             text,
  address           text,
  package_id        uuid references public.umrah_packages(id) on delete set null,
  passport_number   text,
  passport_expiry   date,
  departure_status  text not null default 'Terdaftar'
                    check (departure_status in ('Terdaftar','DP','Lunas','Siap Berangkat','Berangkat','Selesai','Batal')),
  document_status   text not null default 'Belum Lengkap'
                    check (document_status in ('Belum Lengkap','Sebagian','Lengkap')),
  room_number       text,
  emergency_contact text,
  notes             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists jamaah_package_idx on public.jamaah(package_id);

-- Pasang trigger updated_at di semua tabel
do $$
declare t text;
begin
  foreach t in array array['travel_settings','umrah_packages','equipment_items','hotels','itinerary','guide_books','jamaah']
  loop
    execute format('drop trigger if exists trg_%1$s_updated on public.%1$s', t);
    execute format('create trigger trg_%1$s_updated before update on public.%1$s for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- =====================================================================
-- 8. ROW LEVEL SECURITY
--    - Data publik  : SELECT untuk semua (anon & authenticated)
--    - Tulis (INSERT/UPDATE/DELETE) : hanya admin login (is_admin())
--    - Data jamaah  : SELECT/INSERT/UPDATE/DELETE hanya admin
-- =====================================================================
alter table public.admin_users     enable row level security;
alter table public.travel_settings enable row level security;
alter table public.umrah_packages  enable row level security;
alter table public.equipment_items enable row level security;
alter table public.hotels          enable row level security;
alter table public.itinerary       enable row level security;
alter table public.guide_books     enable row level security;
alter table public.jamaah          enable row level security;

-- admin_users: admin hanya boleh melihat daftar admin (pengelolaan via SQL Editor)
drop policy if exists "admin_users read by admin" on public.admin_users;
create policy "admin_users read by admin" on public.admin_users
  for select to authenticated using (public.is_admin());

-- Tabel publik: baca untuk semua, tulis untuk admin
do $$
declare t text;
begin
  foreach t in array array['travel_settings','umrah_packages','equipment_items','hotels','itinerary','guide_books']
  loop
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('drop policy if exists "admin insert" on public.%I', t);
    execute format('drop policy if exists "admin update" on public.%I', t);
    execute format('drop policy if exists "admin delete" on public.%I', t);

    execute format('create policy "public read" on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy "admin insert" on public.%I for insert to authenticated with check (public.is_admin())', t);
    execute format('create policy "admin update" on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('create policy "admin delete" on public.%I for delete to authenticated using (public.is_admin())', t);
  end loop;
end $$;

-- Paket/perlengkapan/buku yang dinonaktifkan tidak terlihat oleh jamaah (anon)
drop policy if exists "public read" on public.umrah_packages;
create policy "public read" on public.umrah_packages for select to anon, authenticated
  using (is_active or public.is_admin());
drop policy if exists "public read" on public.equipment_items;
create policy "public read" on public.equipment_items for select to anon, authenticated
  using (is_active or public.is_admin());
drop policy if exists "public read" on public.guide_books;
create policy "public read" on public.guide_books for select to anon, authenticated
  using (is_active or public.is_admin());

-- Jamaah: akses penuh hanya admin. Tidak ada policy untuk anon = tertutup.
drop policy if exists "admin all" on public.jamaah;
create policy "admin all" on public.jamaah for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Hak dasar tabel (RLS tetap menjadi penyaring utama)
grant usage on schema public to anon, authenticated;
grant select on public.travel_settings, public.umrah_packages, public.equipment_items,
                public.hotels, public.itinerary, public.guide_books to anon;
grant select, insert, update, delete on public.travel_settings, public.umrah_packages,
                public.equipment_items, public.hotels, public.itinerary, public.guide_books,
                public.jamaah to authenticated;
grant select on public.admin_users to authenticated;
revoke all on public.jamaah from anon;

-- =====================================================================
-- 9. STORAGE BUCKETS + KEBIJAKAN AKSES
--    travel-assets  : logo travel           (publik baca, maks 2 MB)
--    product-images : foto paket & barang   (publik baca, maks 2 MB)
--    guide-books    : buku panduan PDF      (publik baca, maks 50 MB)
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('travel-assets',  'travel-assets',  true, 2097152,  array['image/png','image/jpeg','image/webp','image/svg+xml']),
  ('product-images', 'product-images', true, 2097152,  array['image/png','image/jpeg','image/webp']),
  ('guide-books',    'guide-books',    true, 52428800, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "umroh public read"  on storage.objects;
drop policy if exists "umroh admin insert" on storage.objects;
drop policy if exists "umroh admin update" on storage.objects;
drop policy if exists "umroh admin delete" on storage.objects;

create policy "umroh public read" on storage.objects for select to anon, authenticated
  using (bucket_id in ('travel-assets','product-images','guide-books'));

create policy "umroh admin insert" on storage.objects for insert to authenticated
  with check (bucket_id in ('travel-assets','product-images','guide-books') and public.is_admin());

create policy "umroh admin update" on storage.objects for update to authenticated
  using (bucket_id in ('travel-assets','product-images','guide-books') and public.is_admin())
  with check (bucket_id in ('travel-assets','product-images','guide-books') and public.is_admin());

create policy "umroh admin delete" on storage.objects for delete to authenticated
  using (bucket_id in ('travel-assets','product-images','guide-books') and public.is_admin());

-- =====================================================================
-- 10. DAFTARKAN ADMIN PERTAMA
--     1) Buat user di Authentication → Users → "Add user" (email+password,
--        centang "Auto Confirm User").
--     2) Ganti email di bawah, lalu jalankan baris ini (hapus tanda --):
-- =====================================================================
-- insert into public.admin_users (user_id, email)
-- select id, email from auth.users where email = 'admin@travelanda.com'
-- on conflict (user_id) do nothing;
