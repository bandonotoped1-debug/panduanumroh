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
