-- =====================================================================
-- QUOTES BERJALAN (slide otomatis di Beranda), dikelola di Admin → Quotes Berjalan
-- + kolom link YouTube Live Makkah/Madinah di Pengaturan Travel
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

-- Link YouTube Live Makkah & Madinah (opsional, diatur di Admin → Pengaturan Travel)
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
