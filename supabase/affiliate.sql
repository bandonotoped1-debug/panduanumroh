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

select 'Program affiliate siap' as status;
