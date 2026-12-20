-- =====================================================================
-- PANDUAN UMROH — SKEMA DATABASE MULTI-TRAVEL (Supabase / PostgreSQL)
-- Jalankan berurutan di Supabase SQL Editor:
--   1) supabase/schema.sql            (file ini)
--   2) supabase/storage-policies.sql
--   3) supabase/seed-guide.sql        (konten panduan global, opsional)
-- Aman dijalankan ulang (idempotent) untuk fungsi, trigger & policy.
--
-- Prinsip keamanan:
--   • RLS aktif di SEMUA tabel.
--   • Pengunjung anonim hanya membaca data publik travel yang aktif.
--   • Data jamaah TIDAK dapat dibaca anon. Jamaah melihat datanya sendiri
--     lewat fungsi jamaah_lookup (kode akses + 4 digit HP).
--   • Pengguna authenticated biasa BUKAN admin: hak admin hanya dari
--     tabel travel_members (peran owner/admin) via is_travel_admin().
--   • Admin hanya mengelola data travel miliknya sendiri.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Fungsi umum: updated_at otomatis
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- TABEL
-- ---------------------------------------------------------------------
create table if not exists public.travels (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]{2,50}$'),
  name        text not null check (char_length(name) between 2 and 120),
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.travel_members (
  id          uuid primary key default gen_random_uuid(),
  travel_id   uuid not null references public.travels(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  role        text not null default 'admin' check (role in ('owner', 'admin')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (travel_id, user_id)
);
create index if not exists travel_members_user_idx on public.travel_members (user_id);
create index if not exists travel_members_travel_idx on public.travel_members (travel_id);

create table if not exists public.travel_settings (
  id              uuid primary key default gen_random_uuid(),
  travel_id       uuid not null unique references public.travels(id) on delete cascade,
  logo_url        text,
  tagline         text check (char_length(tagline) <= 160),
  whatsapp_number text check (whatsapp_number ~ '^[0-9+ -]{8,20}$'),
  phone           text check (char_length(phone) <= 30),
  email           text check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  address         text,
  description     text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table if not exists public.umrah_packages (
  id              uuid primary key default gen_random_uuid(),
  travel_id       uuid not null references public.travels(id) on delete cascade,
  name            text not null check (char_length(name) between 2 and 160),
  image_url       text,
  price           numeric(14, 0) check (price >= 0),
  duration_days   integer check (duration_days between 1 and 90),
  departure_date  date,
  facilities      text,
  description     text,
  is_active       boolean not null default true,
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists umrah_packages_travel_idx on public.umrah_packages (travel_id, is_active, sort_order);

create table if not exists public.equipment_items (
  id            uuid primary key default gen_random_uuid(),
  travel_id     uuid not null references public.travels(id) on delete cascade,
  name          text not null check (char_length(name) between 2 and 160),
  image_url     text,
  icon          text check (char_length(icon) <= 16),
  description   text,
  price         numeric(14, 0) check (price >= 0),
  stock         integer not null default 0 check (stock >= 0),
  stock_status  text not null default 'tersedia' check (stock_status in ('tersedia', 'habis')),
  is_active     boolean not null default true,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists equipment_items_travel_idx on public.equipment_items (travel_id, is_active, sort_order);

create table if not exists public.hotels (
  id          uuid primary key default gen_random_uuid(),
  travel_id   uuid not null references public.travels(id) on delete cascade,
  name        text not null check (char_length(name) between 2 and 160),
  city        text not null default 'Makkah' check (city in ('Makkah', 'Madinah')),
  address     text,
  landmark    text,
  latitude    numeric(9, 6) check (latitude between -90 and 90),
  longitude   numeric(9, 6) check (longitude between -180 and 180),
  maps_url    text check (maps_url ~* '^https?://'),
  notes       text,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists hotels_travel_idx on public.hotels (travel_id, city, sort_order);

create table if not exists public.itinerary (
  id             uuid primary key default gen_random_uuid(),
  travel_id      uuid not null references public.travels(id) on delete cascade,
  activity_date  date,
  start_time     time,
  day_number     integer check (day_number between 1 and 90),
  title          text not null check (char_length(title) between 2 and 200),
  description    text,
  location       text,
  notes          text,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists itinerary_travel_idx on public.itinerary (travel_id, activity_date, start_time);

create table if not exists public.guide_books (
  id           uuid primary key default gen_random_uuid(),
  travel_id    uuid not null references public.travels(id) on delete cascade,
  title        text not null check (char_length(title) between 2 and 200),
  description  text,
  file_url     text not null check (file_url ~* '^https?://'),
  file_path    text,
  file_size    bigint check (file_size >= 0),
  is_active    boolean not null default true,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),   -- tanggal unggah
  updated_at   timestamptz not null default now()
);
create index if not exists guide_books_travel_idx on public.guide_books (travel_id, is_active, sort_order);

-- Kategori & isi panduan: travel_id NULL = konten global (bawaan, dikelola pengelola sistem)
create table if not exists public.guide_categories (
  id            uuid primary key default gen_random_uuid(),
  travel_id     uuid references public.travels(id) on delete cascade,
  slug          text not null check (slug ~ '^[a-z0-9-]{2,40}$'),
  name          text not null check (char_length(name) between 2 and 80),
  kind          text not null default 'artikel' check (kind in ('doa', 'amalan', 'larangan', 'artikel')),
  icon          text check (char_length(icon) <= 16),
  description   text,
  sort_order    integer not null default 0,
  is_published  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create unique index if not exists guide_categories_slug_uq
  on public.guide_categories (coalesce(travel_id, '00000000-0000-0000-0000-000000000000'::uuid), slug);
create index if not exists guide_categories_travel_idx on public.guide_categories (travel_id, sort_order);

create table if not exists public.guide_contents (
  id            uuid primary key default gen_random_uuid(),
  travel_id     uuid references public.travels(id) on delete cascade,
  category_id   uuid not null references public.guide_categories(id) on delete cascade,
  title         text not null check (char_length(title) between 2 and 200),
  arabic        text,
  latin         text,
  translation   text,
  body          text,
  reference     text,
  section       text,
  when_text     text,
  repeat_text   text,
  sort_order    integer not null default 0,
  is_published  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists guide_contents_travel_idx on public.guide_contents (travel_id, category_id, sort_order);
create index if not exists guide_contents_category_idx on public.guide_contents (category_id);

create table if not exists public.jamaah (
  id                uuid primary key default gen_random_uuid(),
  travel_id         uuid not null references public.travels(id) on delete cascade,
  full_name         text not null check (char_length(full_name) between 2 and 120),
  phone             text not null check (phone ~ '^[0-9+ -]{8,20}$'),
  identity_number   text check (char_length(identity_number) <= 40),
  gender            text check (gender in ('L', 'P')),
  package_id        uuid references public.umrah_packages(id) on delete set null,
  room_number       text check (char_length(room_number) <= 20),
  payment_status    text not null default 'Belum Bayar' check (payment_status in ('Belum Bayar', 'DP', 'Cicilan', 'Lunas')),
  document_status   text not null default 'Belum Lengkap' check (document_status in ('Belum Lengkap', 'Sebagian', 'Lengkap')),
  departure_status  text not null default 'Terdaftar' check (departure_status in ('Terdaftar', 'Siap Berangkat', 'Berangkat', 'Selesai', 'Batal')),
  access_code       text not null check (access_code ~ '^[A-Z0-9]{6,16}$'),
  notes             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (travel_id, access_code)
);
create index if not exists jamaah_travel_idx on public.jamaah (travel_id, full_name);
create index if not exists jamaah_package_idx on public.jamaah (package_id);

-- ---------------------------------------------------------------------
-- TRIGGER updated_at
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['travels','travel_members','travel_settings','umrah_packages','equipment_items','hotels','itinerary','guide_books','guide_categories','guide_contents','jamaah'] loop
    execute format('drop trigger if exists trg_%1$s_updated on public.%1$I', t);
    execute format('create trigger trg_%1$s_updated before update on public.%1$I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- FUNGSI KEAMANAN
-- ---------------------------------------------------------------------
-- Apakah pengguna login saat ini admin (owner/admin) dari travel tsb?
create or replace function public.is_travel_admin(p_travel_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.travel_members m
    where m.travel_id = p_travel_id and m.user_id = auth.uid() and m.role in ('owner', 'admin')
  );
$$;

-- Versi aman untuk Storage: nama folder pertama harus UUID travel
create or replace function public.storage_travel_admin(p_folder text) returns boolean
language plpgsql stable security definer set search_path = public as $$
begin
  if p_folder is null or p_folder !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;
  return public.is_travel_admin(p_folder::uuid);
end $$;

-- Apakah travel aktif (untuk akses baca publik)
create or replace function public.travel_is_active(p_travel_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.travels t where t.id = p_travel_id and t.is_active);
$$;

revoke all on function public.is_travel_admin(uuid) from public;
revoke all on function public.storage_travel_admin(text) from public;
revoke all on function public.travel_is_active(uuid) from public;
-- Supabase memberi EXECUTE langsung ke anon/authenticated secara default → cabut eksplisit
revoke execute on function public.is_travel_admin(uuid) from anon;
revoke execute on function public.storage_travel_admin(text) from anon;
grant execute on function public.is_travel_admin(uuid) to authenticated;
grant execute on function public.storage_travel_admin(text) to authenticated;
grant execute on function public.travel_is_active(uuid) to anon, authenticated;

-- Isi panduan milik travel hanya boleh di kategori global / kategori travel yg sama.
-- Paket jamaah harus milik travel yang sama.
create or replace function public.check_same_travel() returns trigger
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  if tg_table_name = 'guide_contents' then
    select travel_id into v from public.guide_categories where id = new.category_id;
    if not found then raise exception 'Kategori tidak ditemukan'; end if;
    if v is not null and v is distinct from new.travel_id then
      raise exception 'Kategori bukan milik travel ini';
    end if;
  elsif tg_table_name = 'jamaah' and new.package_id is not null then
    select travel_id into v from public.umrah_packages where id = new.package_id;
    if v is distinct from new.travel_id then raise exception 'Paket bukan milik travel ini'; end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_guide_contents_same_travel on public.guide_contents;
create trigger trg_guide_contents_same_travel before insert or update on public.guide_contents
  for each row execute function public.check_same_travel();
drop trigger if exists trg_jamaah_same_travel on public.jamaah;
create trigger trg_jamaah_same_travel before insert or update on public.jamaah
  for each row execute function public.check_same_travel();
-- Fungsi trigger tidak perlu bisa dipanggil lewat API
revoke execute on function public.check_same_travel() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- RPC: jamaah melihat datanya sendiri (tanpa login)
-- Butuh slug travel + kode akses + 4 digit terakhir nomor HP.
-- Hanya mengembalikan kolom terbatas, tidak pernah data jamaah lain.
-- ---------------------------------------------------------------------
create or replace function public.jamaah_lookup(p_slug text, p_code text, p_phone_last4 text)
returns table (full_name text, package_name text, departure_date date, payment_status text,
               document_status text, departure_status text, room_number text)
language plpgsql stable security definer set search_path = public as $$
begin
  if p_slug is null or p_code is null or char_length(p_code) < 6 or p_phone_last4 !~ '^[0-9]{4}$' then
    return;
  end if;
  return query
    select j.full_name, p.name, p.departure_date, j.payment_status, j.document_status, j.departure_status, j.room_number
    from public.jamaah j
    join public.travels t on t.id = j.travel_id and t.is_active and t.slug = lower(p_slug)
    left join public.umrah_packages p on p.id = j.package_id
    where j.access_code = upper(p_code)
      and right(regexp_replace(j.phone, '\D', '', 'g'), 4) = p_phone_last4
    limit 1;
end $$;
revoke all on function public.jamaah_lookup(text, text, text) from public;
grant execute on function public.jamaah_lookup(text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- FUNGSI PENGELOLA SISTEM (hanya dari SQL Editor, TIDAK bisa dipanggil dari aplikasi)
-- ---------------------------------------------------------------------
-- Membuat travel baru + pengaturan + owner (akun owner harus sudah dibuat di Authentication)
create or replace function public.create_travel(p_slug text, p_name text, p_owner_email text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_travel uuid; v_user uuid;
begin
  select id into v_user from auth.users where lower(email) = lower(p_owner_email);
  if v_user is null then raise exception 'Akun % belum ada. Buat dulu di Authentication > Users.', p_owner_email; end if;
  insert into public.travels (slug, name) values (lower(p_slug), p_name) returning id into v_travel;
  insert into public.travel_settings (travel_id, tagline) values (v_travel, 'Umroh Nyaman Sesuai Tuntunan');
  insert into public.travel_members (travel_id, user_id, role) values (v_travel, v_user, 'owner');
  return v_travel;
end $$;

-- Memberi / mengubah hak admin akun lain pada travel (berdasarkan slug)
create or replace function public.grant_travel_access(p_slug text, p_email text, p_role text default 'admin')
returns void language plpgsql security definer set search_path = public as $$
declare v_travel uuid; v_user uuid;
begin
  if p_role not in ('owner', 'admin') then raise exception 'Peran harus owner atau admin'; end if;
  select id into v_travel from public.travels where slug = lower(p_slug);
  if v_travel is null then raise exception 'Travel % tidak ditemukan', p_slug; end if;
  select id into v_user from auth.users where lower(email) = lower(p_email);
  if v_user is null then raise exception 'Akun % belum ada', p_email; end if;
  insert into public.travel_members (travel_id, user_id, role) values (v_travel, v_user, p_role)
  on conflict (travel_id, user_id) do update set role = excluded.role;
end $$;

-- Mencabut hak admin
create or replace function public.revoke_travel_access(p_slug text, p_email text)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.travel_members m
  using public.travels t, auth.users u
  where m.travel_id = t.id and m.user_id = u.id and t.slug = lower(p_slug) and lower(u.email) = lower(p_email);
end $$;

revoke all on function public.create_travel(text, text, text) from public, anon, authenticated;
revoke all on function public.grant_travel_access(text, text, text) from public, anon, authenticated;
revoke all on function public.revoke_travel_access(text, text) from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- HAK AKSES TABEL (lapisan tambahan di samping RLS)
-- ---------------------------------------------------------------------
-- Project Supabase baru tidak lagi otomatis memberi hak tabel ke anon/authenticated,
-- jadi hak dasar diberikan eksplisit di sini. Baris yang boleh dilihat/diubah
-- tetap dibatasi oleh RLS di bawah.
grant usage on schema public to anon, authenticated;
grant select on public.travels, public.travel_settings, public.umrah_packages, public.equipment_items,
  public.hotels, public.itinerary, public.guide_books, public.guide_categories, public.guide_contents
  to anon, authenticated;
grant select on public.travel_members to authenticated;
grant select, insert, update, delete on public.travel_settings, public.umrah_packages, public.equipment_items,
  public.hotels, public.itinerary, public.guide_books, public.guide_categories, public.guide_contents, public.jamaah
  to authenticated;

revoke all on public.jamaah from anon;
revoke insert, update, delete on public.travels from anon, authenticated;
grant update (name) on public.travels to authenticated;          -- admin hanya boleh ubah nama
revoke insert, update, delete on public.travel_members from anon, authenticated;
revoke insert, update, delete on public.travel_settings, public.umrah_packages, public.equipment_items,
  public.hotels, public.itinerary, public.guide_books, public.guide_categories, public.guide_contents from anon;

-- ---------------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table public.travels          enable row level security;
alter table public.travel_members   enable row level security;
alter table public.travel_settings  enable row level security;
alter table public.umrah_packages   enable row level security;
alter table public.equipment_items  enable row level security;
alter table public.hotels           enable row level security;
alter table public.itinerary        enable row level security;
alter table public.guide_books      enable row level security;
alter table public.guide_categories enable row level security;
alter table public.guide_contents   enable row level security;
alter table public.jamaah           enable row level security;

-- Hapus policy lama agar file ini bisa dijalankan ulang
do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public'
    and tablename in ('travels','travel_members','travel_settings','umrah_packages','equipment_items','hotels','itinerary','guide_books','guide_categories','guide_contents','jamaah')
  loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- travels
create policy "publik baca travel aktif" on public.travels
  for select to anon, authenticated using (is_active);
create policy "admin baca travel sendiri" on public.travels
  for select to authenticated using (public.is_travel_admin(id));
create policy "admin ubah nama travel sendiri" on public.travels
  for update to authenticated using (public.is_travel_admin(id)) with check (public.is_travel_admin(id));

-- travel_members (dikelola lewat SQL; pengguna hanya melihat keanggotaannya)
create policy "lihat keanggotaan sendiri" on public.travel_members
  for select to authenticated using (user_id = auth.uid() or public.is_travel_admin(travel_id));

-- travel_settings
create policy "publik baca pengaturan travel aktif" on public.travel_settings
  for select to anon, authenticated using (public.travel_is_active(travel_id));
create policy "admin kelola pengaturan" on public.travel_settings
  for all to authenticated using (public.is_travel_admin(travel_id)) with check (public.is_travel_admin(travel_id));

-- Paket, perlengkapan, buku: publik hanya yang aktif
create policy "publik baca paket aktif" on public.umrah_packages
  for select to anon, authenticated using (is_active and public.travel_is_active(travel_id));
create policy "admin kelola paket" on public.umrah_packages
  for all to authenticated using (public.is_travel_admin(travel_id)) with check (public.is_travel_admin(travel_id));

create policy "publik baca perlengkapan aktif" on public.equipment_items
  for select to anon, authenticated using (is_active and public.travel_is_active(travel_id));
create policy "admin kelola perlengkapan" on public.equipment_items
  for all to authenticated using (public.is_travel_admin(travel_id)) with check (public.is_travel_admin(travel_id));

create policy "publik baca buku aktif" on public.guide_books
  for select to anon, authenticated using (is_active and public.travel_is_active(travel_id));
create policy "admin kelola buku" on public.guide_books
  for all to authenticated using (public.is_travel_admin(travel_id)) with check (public.is_travel_admin(travel_id));

-- Hotel & itinerary
create policy "publik baca hotel" on public.hotels
  for select to anon, authenticated using (public.travel_is_active(travel_id));
create policy "admin kelola hotel" on public.hotels
  for all to authenticated using (public.is_travel_admin(travel_id)) with check (public.is_travel_admin(travel_id));

create policy "publik baca itinerary" on public.itinerary
  for select to anon, authenticated using (public.travel_is_active(travel_id));
create policy "admin kelola itinerary" on public.itinerary
  for all to authenticated using (public.is_travel_admin(travel_id)) with check (public.is_travel_admin(travel_id));

-- Konten panduan: global (travel_id NULL) hanya-baca dari aplikasi
create policy "publik baca kategori terbit" on public.guide_categories
  for select to anon, authenticated using (is_published and (travel_id is null or public.travel_is_active(travel_id)));
create policy "admin baca semua kategori travel" on public.guide_categories
  for select to authenticated using (travel_id is not null and public.is_travel_admin(travel_id));
create policy "admin kelola kategori travel" on public.guide_categories
  for all to authenticated using (travel_id is not null and public.is_travel_admin(travel_id))
  with check (travel_id is not null and public.is_travel_admin(travel_id));

create policy "publik baca isi terbit" on public.guide_contents
  for select to anon, authenticated using (is_published and (travel_id is null or public.travel_is_active(travel_id)));
create policy "admin baca semua isi travel" on public.guide_contents
  for select to authenticated using (travel_id is not null and public.is_travel_admin(travel_id));
create policy "admin kelola isi travel" on public.guide_contents
  for all to authenticated using (travel_id is not null and public.is_travel_admin(travel_id))
  with check (travel_id is not null and public.is_travel_admin(travel_id));

-- Jamaah: TIDAK ADA akses anon. Hanya admin travel yang bersangkutan.
create policy "admin kelola jamaah" on public.jamaah
  for all to authenticated using (public.is_travel_admin(travel_id)) with check (public.is_travel_admin(travel_id));

-- =====================================================================
-- MEMBUAT TRAVEL & ADMIN PERTAMA (jalankan setelah membuat akun di
-- Authentication > Users > Add user, centang "Auto Confirm User"):
--
--   select public.create_travel('haramainku', 'Haramainku Travel', 'admin@contoh.com');
--
-- Menambah admin lain untuk travel yang sama:
--   select public.grant_travel_access('haramainku', 'staf@contoh.com', 'admin');
-- Mencabut:
--   select public.revoke_travel_access('haramainku', 'staf@contoh.com');
-- =====================================================================

-- =====================================================================
-- LOGIN MANDIRI JAMAAH (sesi bertoken, tanpa akun email)
--   • Jamaah masuk dengan slug travel + kode akses + 4 digit akhir HP.
--   • Server membuat token acak; yang disimpan di DB hanya hash SHA-256-nya.
--   • HP jamaah hanya menyimpan token (bukan data pribadi).
--   • Salah 5 kali → kode akses dikunci 15 menit.
--   • Sesi berlaku 90 hari; otomatis dihapus bila admin mengganti kode
--     akses / nomor HP jamaah.
-- =====================================================================
create table if not exists public.jamaah_sessions (
  id          uuid primary key default gen_random_uuid(),
  jamaah_id   uuid not null references public.jamaah(id) on delete cascade,
  token_hash  text not null unique,
  created_at  timestamptz not null default now(),
  last_used   timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '90 days'
);
create index if not exists jamaah_sessions_jamaah_idx on public.jamaah_sessions (jamaah_id);

create table if not exists public.jamaah_login_attempts (
  attempt_key   text primary key,
  fails         integer not null default 0,
  locked_until  timestamptz,
  updated_at    timestamptz not null default now()
);

alter table public.jamaah_sessions enable row level security;
alter table public.jamaah_login_attempts enable row level security;
-- Tidak ada policy: tabel ini hanya diakses lewat fungsi di bawah.
revoke all on public.jamaah_sessions, public.jamaah_login_attempts from anon, authenticated;

create or replace function public.jamaah_login(p_slug text, p_code text, p_phone_last4 text)
returns table (token text, expires_at timestamptz)
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_key text := lower(coalesce(p_slug, '')) || ':' || upper(coalesce(p_code, ''));
  v_att public.jamaah_login_attempts%rowtype;
  v_jid uuid;
  v_tok text;
  v_exp timestamptz := now() + interval '90 days';
begin
  if p_slug is null or p_code is null or char_length(p_code) < 6 or char_length(p_code) > 16
     or p_phone_last4 is null or p_phone_last4 !~ '^[0-9]{4}$' then
    return;
  end if;
  select * into v_att from public.jamaah_login_attempts a where a.attempt_key = v_key;
  if found and v_att.locked_until is not null and v_att.locked_until > now() then
    raise exception 'TERKUNCI' using hint = 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.';
  end if;

  select j.id into v_jid
  from public.jamaah j
  join public.travels t on t.id = j.travel_id and t.is_active and t.slug = lower(p_slug)
  where j.access_code = upper(p_code)
    and right(regexp_replace(j.phone, '\D', '', 'g'), 4) = p_phone_last4
  limit 1;

  if v_jid is null then
    insert into public.jamaah_login_attempts as a (attempt_key, fails, updated_at) values (v_key, 1, now())
    on conflict (attempt_key) do update set
      fails = case when a.locked_until is not null and a.locked_until <= now() then 1 else a.fails + 1 end,
      locked_until = case when (case when a.locked_until is not null and a.locked_until <= now() then 1 else a.fails + 1 end) >= 5
                          then now() + interval '15 minutes' else null end,
      updated_at = now();
    return;
  end if;

  delete from public.jamaah_login_attempts a where a.attempt_key = v_key;
  delete from public.jamaah_sessions s where s.expires_at < now();
  v_tok := encode(gen_random_bytes(32), 'hex');
  insert into public.jamaah_sessions (jamaah_id, token_hash, expires_at)
  values (v_jid, encode(digest(v_tok, 'sha256'), 'hex'), v_exp);
  token := v_tok; expires_at := v_exp;
  return next;
end $$;

create or replace function public.jamaah_profile(p_token text)
returns table (travel_slug text, full_name text, phone_masked text, gender text,
               package_name text, departure_date date, duration_days integer, facilities text,
               room_number text, payment_status text, document_status text, departure_status text,
               updated_at timestamptz)
language plpgsql volatile security definer set search_path = public, extensions as $$
declare v_sid uuid; v_jid uuid;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then return; end if;
  select s.id, s.jamaah_id into v_sid, v_jid from public.jamaah_sessions s
  where s.token_hash = encode(digest(p_token, 'sha256'), 'hex') and s.expires_at > now();
  if v_sid is null then return; end if;
  update public.jamaah_sessions set last_used = now() where id = v_sid;
  return query
    select t.slug, j.full_name,
           repeat('•', greatest(char_length(regexp_replace(j.phone, '\D', '', 'g')) - 4, 0)) || right(regexp_replace(j.phone, '\D', '', 'g'), 4),
           j.gender, p.name, p.departure_date, p.duration_days, p.facilities,
           j.room_number, j.payment_status, j.document_status, j.departure_status, j.updated_at
    from public.jamaah j
    join public.travels t on t.id = j.travel_id and t.is_active
    left join public.umrah_packages p on p.id = j.package_id
    where j.id = v_jid;
end $$;

create or replace function public.jamaah_logout(p_token text)
returns void language plpgsql volatile security definer set search_path = public, extensions as $$
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then return; end if;
  delete from public.jamaah_sessions where token_hash = encode(digest(p_token, 'sha256'), 'hex');
end $$;

-- Ganti kode akses / nomor HP → semua sesi jamaah tsb berakhir
create or replace function public.jamaah_end_sessions() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.access_code is distinct from old.access_code or new.phone is distinct from old.phone then
    delete from public.jamaah_sessions where jamaah_id = new.id;
  end if;
  return new;
end $$;
drop trigger if exists trg_jamaah_end_sessions on public.jamaah;
create trigger trg_jamaah_end_sessions after update on public.jamaah
  for each row execute function public.jamaah_end_sessions();

revoke all on function public.jamaah_login(text, text, text) from public;
revoke all on function public.jamaah_profile(text) from public;
revoke all on function public.jamaah_logout(text) from public;
revoke execute on function public.jamaah_end_sessions() from public, anon, authenticated;
grant execute on function public.jamaah_login(text, text, text) to anon, authenticated;
grant execute on function public.jamaah_profile(text) to anon, authenticated;
grant execute on function public.jamaah_logout(text) to anon, authenticated;

-- =====================================================================
-- PROGRAM AFFILIATE (agen/perujuk jamaah)
--   • Admin mengelola daftar affiliate: nama, HP, kode, komisi per jamaah.
--   • Jamaah dicatat "dirujuk oleh" affiliate (jamaah.affiliate_id).
--   • Calon jamaah membuka link ?ref=KODE → kode ikut di pesan WhatsApp.
--   • Affiliate cek rujukan & komisinya sendiri dengan kode + 4 digit
--     akhir HP (RPC affiliate_stats). Nama jamaah disamarkan, tanpa HP.
--   • Data affiliate tidak bisa dibaca anon (RLS, tanpa policy anon).
--   Aman dijalankan ulang.
-- =====================================================================
create table if not exists public.affiliates (
  id          uuid primary key default gen_random_uuid(),
  travel_id   uuid not null references public.travels(id) on delete cascade,
  full_name   text not null check (char_length(full_name) between 2 and 120),
  phone       text not null check (phone ~ '^[0-9+ -]{8,20}$'),
  code        text not null check (code ~ '^[A-Z0-9]{4,16}$'),
  commission  numeric(14, 0) not null default 0 check (commission >= 0),
  bank_info   text check (char_length(bank_info) <= 200),
  notes       text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (travel_id, code)
);
create index if not exists affiliates_travel_idx on public.affiliates (travel_id, full_name);

alter table public.jamaah add column if not exists affiliate_id uuid references public.affiliates(id) on delete set null;
create index if not exists jamaah_affiliate_idx on public.jamaah (affiliate_id);
alter table public.travel_settings add column if not exists affiliate_info text;

drop trigger if exists trg_affiliates_updated on public.affiliates;
create trigger trg_affiliates_updated before update on public.affiliates
  for each row execute function public.set_updated_at();

alter table public.affiliates enable row level security;
drop policy if exists "admin kelola affiliate" on public.affiliates;
create policy "admin kelola affiliate" on public.affiliates
  for all to authenticated
  using (public.is_travel_admin(travel_id))
  with check (public.is_travel_admin(travel_id));
revoke all on public.affiliates from anon;
grant select, insert, update, delete on public.affiliates to authenticated;

-- Affiliate jamaah harus milik travel yang sama
create or replace function public.check_jamaah_affiliate() returns trigger
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  if new.affiliate_id is not null then
    select travel_id into v from public.affiliates where id = new.affiliate_id;
    if v is distinct from new.travel_id then raise exception 'Affiliate bukan milik travel ini'; end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_jamaah_affiliate on public.jamaah;
create trigger trg_jamaah_affiliate before insert or update on public.jamaah
  for each row execute function public.check_jamaah_affiliate();
revoke execute on function public.check_jamaah_affiliate() from public, anon, authenticated;

-- Nama affiliate dari kode (untuk tampilan "Direkomendasikan oleh …")
create or replace function public.affiliate_public(p_slug text, p_code text)
returns table (full_name text)
language sql stable security definer set search_path = public as $$
  select a.full_name from public.affiliates a
  join public.travels t on t.id = a.travel_id and t.is_active and t.slug = lower(p_slug)
  where a.is_active and a.code = upper(p_code) and p_code ~* '^[A-Z0-9]{4,16}$'
  limit 1;
$$;

-- Affiliate melihat rujukan & komisinya (kode + 4 digit akhir HP; salah 5x kunci 15 menit)
create or replace function public.affiliate_stats(p_slug text, p_code text, p_phone_last4 text)
returns table (full_name text, code text, commission numeric, total integer, lunas integer,
               est_commission numeric, referrals jsonb)
language plpgsql volatile security definer set search_path = public as $$
declare
  v_key text := 'aff:' || lower(coalesce(p_slug, '')) || ':' || upper(coalesce(p_code, ''));
  v_att public.jamaah_login_attempts%rowtype;
  v_aff public.affiliates%rowtype;
begin
  if p_slug is null or p_code is null or p_code !~* '^[A-Z0-9]{4,16}$'
     or p_phone_last4 is null or p_phone_last4 !~ '^[0-9]{4}$' then
    return;
  end if;
  select * into v_att from public.jamaah_login_attempts a where a.attempt_key = v_key;
  if found and v_att.locked_until is not null and v_att.locked_until > now() then
    raise exception 'TERKUNCI' using hint = 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.';
  end if;

  select a.* into v_aff from public.affiliates a
  join public.travels t on t.id = a.travel_id and t.is_active and t.slug = lower(p_slug)
  where a.is_active and a.code = upper(p_code)
    and right(regexp_replace(a.phone, '\D', '', 'g'), 4) = p_phone_last4
  limit 1;

  if v_aff.id is null then
    insert into public.jamaah_login_attempts as a (attempt_key, fails, updated_at) values (v_key, 1, now())
    on conflict (attempt_key) do update set
      fails = case when a.locked_until is not null and a.locked_until <= now() then 1 else a.fails + 1 end,
      locked_until = case when (case when a.locked_until is not null and a.locked_until <= now() then 1 else a.fails + 1 end) >= 5
                          then now() + interval '15 minutes' else null end,
      updated_at = now();
    return;
  end if;
  delete from public.jamaah_login_attempts a where a.attempt_key = v_key;

  return query
    with r as (
      select j.full_name, j.payment_status, j.departure_status, j.created_at, p.name as package_name
      from public.jamaah j left join public.umrah_packages p on p.id = j.package_id
      where j.affiliate_id = v_aff.id
    )
    select v_aff.full_name, v_aff.code, v_aff.commission,
           (select count(*) from r where r.departure_status <> 'Batal')::int,
           (select count(*) from r where r.payment_status = 'Lunas' and r.departure_status <> 'Batal')::int,
           v_aff.commission * (select count(*) from r where r.payment_status = 'Lunas' and r.departure_status <> 'Batal'),
           coalesce((select jsonb_agg(jsonb_build_object(
               'name', split_part(r.full_name, ' ', 1) || case when position(' ' in r.full_name) > 0 then ' ' || left(split_part(r.full_name, ' ', 2), 1) || '.' else '' end,
               'package', r.package_name, 'payment', r.payment_status, 'departure', r.departure_status,
               'date', to_char(r.created_at, 'YYYY-MM-DD')) order by r.created_at desc) from r), '[]'::jsonb);
end $$;

revoke all on function public.affiliate_public(text, text) from public;
revoke all on function public.affiliate_stats(text, text, text) from public;
grant execute on function public.affiliate_public(text, text) to anon, authenticated;
grant execute on function public.affiliate_stats(text, text, text) to anon, authenticated;


-- ===== Tambahan 18 Des 2026: data paspor & visa (lihat data-jamaah-paspor-visa.sql) =====
-- =====================================================================
-- DATA JAMAAH: PASPOR, VISA, DATA PRIBADI, KONTAK DARURAT & KESEHATAN
-- Aman dijalankan berulang (idempotent). Jalankan di Supabase SQL Editor.
-- Keamanan: kolom baru ikut RLS tabel jamaah (hanya admin travel).
-- Jamaah hanya melihat datanya sendiri lewat RPC jamaah_profile,
-- dengan nomor paspor & visa DISAMARKAN (4 digit terakhir saja).
-- Catatan kesehatan TIDAK dikirim ke jamaah (hanya admin).
-- =====================================================================
alter table public.jamaah
  add column if not exists birth_place            text,
  add column if not exists birth_date             date,
  add column if not exists address                text,
  add column if not exists passport_name          text,
  add column if not exists passport_number        text,
  add column if not exists passport_issue_place   text,
  add column if not exists passport_issue_date    date,
  add column if not exists passport_expiry        date,
  add column if not exists visa_number            text,
  add column if not exists visa_status            text not null default 'Belum Diajukan',
  add column if not exists visa_issue_date        date,
  add column if not exists meningitis_vaccine_date date,
  add column if not exists uniform_size           text,
  add column if not exists emergency_name         text,
  add column if not exists emergency_relation     text,
  add column if not exists emergency_phone        text,
  add column if not exists health_notes           text;

do $$ begin
  alter table public.jamaah drop constraint if exists jamaah_extra_chk;
  alter table public.jamaah add constraint jamaah_extra_chk check (
        coalesce(char_length(birth_place), 0) <= 60
    and coalesce(char_length(address), 0) <= 300
    and coalesce(char_length(passport_name), 0) <= 120
    and (passport_number is null or passport_number ~ '^[A-Z0-9]{5,20}$')
    and coalesce(char_length(passport_issue_place), 0) <= 60
    and (passport_expiry is null or passport_issue_date is null or passport_expiry > passport_issue_date)
    and coalesce(char_length(visa_number), 0) <= 30
    and visa_status in ('Belum Diajukan', 'Diproses', 'Terbit', 'Ditolak')
    and coalesce(char_length(uniform_size), 0) <= 10
    and coalesce(char_length(emergency_name), 0) <= 120
    and coalesce(char_length(emergency_relation), 0) <= 40
    and (emergency_phone is null or emergency_phone ~ '^[0-9+ -]{8,20}$')
    and coalesce(char_length(health_notes), 0) <= 500
  );
end $$;

-- Tipe hasil berubah → fungsi lama harus dihapus dulu
drop function if exists public.jamaah_profile(text);
create function public.jamaah_profile(p_token text)
returns table (travel_slug text, full_name text, phone_masked text, gender text,
               package_name text, departure_date date, duration_days integer, facilities text,
               room_number text, payment_status text, document_status text, departure_status text,
               updated_at timestamptz,
               passport_name text, passport_masked text, passport_expiry date,
               visa_status text, visa_masked text, meningitis_vaccine_date date, uniform_size text,
               emergency_name text, emergency_relation text)
language plpgsql volatile security definer set search_path = public, extensions as $$
declare v_sid uuid; v_jid uuid;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then return; end if;
  select s.id, s.jamaah_id into v_sid, v_jid from public.jamaah_sessions s
  where s.token_hash = encode(digest(p_token, 'sha256'), 'hex') and s.expires_at > now();
  if v_sid is null then return; end if;
  update public.jamaah_sessions set last_used = now() where id = v_sid;
  return query
    select t.slug, j.full_name,
           repeat('•', greatest(char_length(regexp_replace(j.phone, '\D', '', 'g')) - 4, 0)) || right(regexp_replace(j.phone, '\D', '', 'g'), 4),
           j.gender, p.name, p.departure_date, p.duration_days, p.facilities,
           j.room_number, j.payment_status, j.document_status, j.departure_status, j.updated_at,
           j.passport_name,
           case when j.passport_number is null then null else repeat('•', greatest(char_length(j.passport_number) - 4, 0)) || right(j.passport_number, 4) end,
           j.passport_expiry, j.visa_status,
           case when j.visa_number is null then null else repeat('•', greatest(char_length(j.visa_number) - 4, 0)) || right(j.visa_number, 4) end,
           j.meningitis_vaccine_date, j.uniform_size, j.emergency_name, j.emergency_relation
    from public.jamaah j
    join public.travels t on t.id = j.travel_id and t.is_active
    left join public.umrah_packages p on p.id = j.package_id
    where j.id = v_jid;
end $$;
revoke all on function public.jamaah_profile(text) from public;
grant execute on function public.jamaah_profile(text) to anon, authenticated;

-- ===== Tambahan 20 Des 2026: quotes berjalan (lihat quotes.sql) =====
-- =====================================================================
-- QUOTES BERJALAN (slide otomatis di Beranda), dikelola di Admin → Quotes Berjalan
-- Aman dijalankan berulang.
-- Publik hanya bisa MEMBACA quotes aktif; hanya admin travel yang bisa mengubah.
-- =====================================================================
create table if not exists public.travel_quotes (
  id          uuid primary key default gen_random_uuid(),
  travel_id   uuid not null references public.travels(id) on delete cascade,
  text        text not null check (char_length(text) between 5 and 400),
  source      text check (char_length(source) <= 120),
  is_active   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists travel_quotes_idx on public.travel_quotes (travel_id, is_active, sort_order);

drop trigger if exists trg_travel_quotes_updated on public.travel_quotes;
create trigger trg_travel_quotes_updated before update on public.travel_quotes
  for each row execute function public.set_updated_at();

grant select on public.travel_quotes to anon, authenticated;
grant insert, update, delete on public.travel_quotes to authenticated;
revoke insert, update, delete on public.travel_quotes from anon;

alter table public.travel_quotes enable row level security;
drop policy if exists "publik baca quotes aktif" on public.travel_quotes;
create policy "publik baca quotes aktif" on public.travel_quotes
  for select to anon, authenticated using (is_active and public.travel_is_active(travel_id));
drop policy if exists "admin kelola quotes" on public.travel_quotes;
create policy "admin kelola quotes" on public.travel_quotes
  for all to authenticated using (public.is_travel_admin(travel_id)) with check (public.is_travel_admin(travel_id));

alter table public.travel_settings add column if not exists live_makkah_url text check (live_makkah_url is null or live_makkah_url ~* '^https://');
alter table public.travel_settings add column if not exists live_madinah_url text check (live_madinah_url is null or live_madinah_url ~* '^https://');

-- Isi awal (bisa diubah/dihapus di Admin)
with t as (select id from public.travels where slug = 'haramainku')
insert into public.travel_quotes (travel_id, text, source, sort_order)
select t.id, v.text, v.source, v.ord from t, (values
  ('Dari umroh ke umroh berikutnya adalah penghapus dosa di antara keduanya, dan haji yang mabrur tidak ada balasan baginya selain surga.', 'HR. Al-Bukhari no. 1773 & Muslim no. 1349', 1),
  ('Dan sempurnakanlah ibadah haji dan umroh karena Allah.', 'QS. Al-Baqarah: 196', 2),
  ('Umroh di bulan Ramadhan setara dengan (pahala) haji.', 'HR. Al-Bukhari no. 1782 & Muslim no. 1256', 3),
  ('Shalat di masjidku ini lebih baik daripada seribu shalat di masjid lainnya, kecuali Masjidil Haram.', 'HR. Al-Bukhari no. 1190 & Muslim no. 1394', 4),
  ('Berbekallah, dan sesungguhnya sebaik-baik bekal adalah takwa.', 'QS. Al-Baqarah: 197', 5),
  ('Iringilah haji dengan umroh, karena keduanya menghilangkan kefakiran dan dosa sebagaimana alat peniup api menghilangkan karat besi.', 'HR. At-Tirmidzi no. 810 & An-Nasa''i no. 2631', 6)
) as v(text, source, ord)
where not exists (select 1 from public.travel_quotes q where q.travel_id = t.id and q.text = v.text);

select count(*) as jumlah_quotes from public.travel_quotes where travel_id = (select id from public.travels where slug = 'haramainku');

-- ===== Tambahan 20 Des 2026: jadwal imam (lihat jadwal-imam.sql) =====
-- =====================================================================
-- JADWAL IMAM & TARAWIH (Masjidil Haram & Masjid Nabawi)
-- Diisi di Admin → Jadwal Imam & Tarawih. Aman dijalankan berulang.
-- Publik hanya bisa MEMBACA jadwal aktif; hanya admin travel yang bisa mengubah.
-- =====================================================================
create table if not exists public.imam_schedule (
  id          uuid primary key default gen_random_uuid(),
  travel_id   uuid not null references public.travels(id) on delete cascade,
  city        text not null default 'Makkah' check (city in ('Makkah', 'Madinah')),
  pray_date   date not null,
  night_no    integer check (night_no between 1 and 30),
  prayer      text not null default 'Tarawih' check (prayer in ('Subuh','Dzuhur','Ashar','Maghrib','Isya','Tarawih','Qiyamul Lail','Jumat')),
  imam_name   text not null check (char_length(imam_name) between 2 and 120),
  notes       text check (char_length(notes) <= 300),
  is_active   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists imam_schedule_idx on public.imam_schedule (travel_id, city, pray_date);

drop trigger if exists trg_imam_schedule_updated on public.imam_schedule;
create trigger trg_imam_schedule_updated before update on public.imam_schedule
  for each row execute function public.set_updated_at();

grant select on public.imam_schedule to anon, authenticated;
grant insert, update, delete on public.imam_schedule to authenticated;
revoke insert, update, delete on public.imam_schedule from anon;

alter table public.imam_schedule enable row level security;
drop policy if exists "publik baca jadwal imam aktif" on public.imam_schedule;
create policy "publik baca jadwal imam aktif" on public.imam_schedule
  for select to anon, authenticated using (is_active and public.travel_is_active(travel_id));
drop policy if exists "admin kelola jadwal imam" on public.imam_schedule;
create policy "admin kelola jadwal imam" on public.imam_schedule
  for all to authenticated using (public.is_travel_admin(travel_id)) with check (public.is_travel_admin(travel_id));

select 'jadwal imam siap' as status;
-- =====================================================================
-- PENDAFTARAN VAKSIN (Meningitis & Polio) lewat travel
-- Jamaah mengisi formulir di menu Vaksin → masuk ke Admin → Pendaftaran Vaksin.
-- Keamanan: pengunjung (anon) TIDAK bisa membaca tabel ini sama sekali.
-- Pendaftaran hanya lewat fungsi vaksin_daftar() yang memvalidasi isian
-- dan membatasi jumlah kiriman (maks. 3 per nomor HP per hari).
-- Aman dijalankan berulang.
-- =====================================================================
create table if not exists public.vaccine_registrations (
  id             uuid primary key default gen_random_uuid(),
  travel_id      uuid not null references public.travels(id) on delete cascade,
  jamaah_id      uuid references public.jamaah(id) on delete set null,
  full_name      text not null check (char_length(full_name) between 3 and 120),
  phone          text not null check (phone ~ '^[0-9+ \-]{8,20}$'),
  vaccine        text not null default 'Meningitis & Polio'
                   check (vaccine in ('Meningitis', 'Polio', 'Meningitis & Polio')),
  preferred_date date,
  city           text check (char_length(city) <= 80),
  notes          text check (char_length(notes) <= 500),
  status         text not null default 'Baru'
                   check (status in ('Baru', 'Dihubungi', 'Terjadwal', 'Selesai', 'Batal')),
  schedule_date  date,
  schedule_place text check (char_length(schedule_place) <= 200),
  admin_notes    text check (char_length(admin_notes) <= 1000),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists vaccine_reg_idx on public.vaccine_registrations (travel_id, status, created_at desc);

drop trigger if exists trg_vaccine_reg_updated on public.vaccine_registrations;
create trigger trg_vaccine_reg_updated before update on public.vaccine_registrations
  for each row execute function public.set_updated_at();

revoke all on public.vaccine_registrations from anon;
grant select, insert, update, delete on public.vaccine_registrations to authenticated;

alter table public.vaccine_registrations enable row level security;
drop policy if exists "admin kelola pendaftaran vaksin" on public.vaccine_registrations;
create policy "admin kelola pendaftaran vaksin" on public.vaccine_registrations
  for all to authenticated using (public.is_travel_admin(travel_id)) with check (public.is_travel_admin(travel_id));

-- Fungsi pendaftaran untuk jamaah/pengunjung. Mengembalikan true bila tersimpan.
create or replace function public.vaksin_daftar(
  p_slug text, p_name text, p_phone text, p_vaccine text,
  p_date date default null, p_city text default null, p_notes text default null, p_token text default null)
returns boolean
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_tid uuid; v_jid uuid; v_phone text := regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g');
begin
  select t.id into v_tid from public.travels t where t.slug = lower(coalesce(p_slug, '')) and t.is_active;
  if v_tid is null then raise exception 'Travel tidak ditemukan'; end if;
  if char_length(trim(coalesce(p_name, ''))) not between 3 and 120 then raise exception 'Nama minimal 3 huruf'; end if;
  if v_phone !~ '^\+?[0-9]{9,16}$' then raise exception 'Nomor HP tidak valid'; end if;
  if coalesce(p_vaccine, '') not in ('Meningitis', 'Polio', 'Meningitis & Polio') then raise exception 'Jenis vaksin tidak valid'; end if;
  if p_date is not null and (p_date < current_date or p_date > current_date + 365) then raise exception 'Tanggal tidak valid'; end if;

  -- Batas kiriman: 3 per nomor HP per hari, 300 per travel per hari
  if (select count(*) from public.vaccine_registrations r
      where r.travel_id = v_tid and r.phone = v_phone and r.created_at > now() - interval '1 day') >= 3
     or (select count(*) from public.vaccine_registrations r
      where r.travel_id = v_tid and r.created_at > now() - interval '1 day') >= 300 then
    raise exception 'Terlalu banyak pendaftaran. Silakan hubungi travel lewat WhatsApp.';
  end if;

  -- Bila jamaah sedang masuk (punya token), tautkan ke data jamaahnya
  if p_token is not null and char_length(p_token) between 20 and 200 then
    select s.jamaah_id into v_jid from public.jamaah_sessions s
    join public.jamaah j on j.id = s.jamaah_id and j.travel_id = v_tid
    where s.token_hash = encode(digest(p_token, 'sha256'), 'hex') and s.expires_at > now();
  end if;

  insert into public.vaccine_registrations (travel_id, jamaah_id, full_name, phone, vaccine, preferred_date, city, notes)
  values (v_tid, v_jid, trim(p_name), v_phone, p_vaccine, p_date,
          nullif(left(trim(coalesce(p_city, '')), 80), ''), nullif(left(trim(coalesce(p_notes, '')), 500), ''));
  return true;
end $$;

revoke all on function public.vaksin_daftar(text, text, text, text, date, text, text, text) from public;
grant execute on function public.vaksin_daftar(text, text, text, text, date, text, text, text) to anon, authenticated;
