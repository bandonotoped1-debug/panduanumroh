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
