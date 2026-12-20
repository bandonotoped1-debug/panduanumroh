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

-- Muat ulang cache API agar tabel & fungsi baru langsung terbaca
notify pgrst, 'reload schema';
