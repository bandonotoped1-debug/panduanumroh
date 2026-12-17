-- =====================================================================
-- STORAGE: bucket & policy (jalankan SETELAH schema.sql)
-- Struktur path file: <travel_id>/<nama-file>
--   • Bucket publik → file dapat dibaca siapa saja lewat URL publik
--     (logo, foto paket/perlengkapan, PDF panduan untuk jamaah).
--   • Tidak ada policy SELECT untuk anon → isi bucket tidak bisa di-list.
--   • Upload / ganti / hapus hanya oleh admin travel pemilik folder.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('travel-logos',     'travel-logos',     true,  3145728, array['image/png', 'image/jpeg', 'image/webp']),
  ('package-images',   'package-images',   true,  3145728, array['image/png', 'image/jpeg', 'image/webp']),
  ('equipment-images', 'equipment-images', true,  3145728, array['image/png', 'image/jpeg', 'image/webp']),
  ('guide-books',      'guide-books',      true, 20971520, array['application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "umroh admin baca file travel"  on storage.objects;
drop policy if exists "umroh admin unggah file travel" on storage.objects;
drop policy if exists "umroh admin ubah file travel"  on storage.objects;
drop policy if exists "umroh admin hapus file travel" on storage.objects;

create policy "umroh admin baca file travel" on storage.objects
  for select to authenticated
  using (bucket_id in ('travel-logos', 'package-images', 'equipment-images', 'guide-books')
         and public.storage_travel_admin((storage.foldername(name))[1]));

create policy "umroh admin unggah file travel" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('travel-logos', 'package-images', 'equipment-images', 'guide-books')
              and public.storage_travel_admin((storage.foldername(name))[1]));

create policy "umroh admin ubah file travel" on storage.objects
  for update to authenticated
  using (bucket_id in ('travel-logos', 'package-images', 'equipment-images', 'guide-books')
         and public.storage_travel_admin((storage.foldername(name))[1]))
  with check (bucket_id in ('travel-logos', 'package-images', 'equipment-images', 'guide-books')
              and public.storage_travel_admin((storage.foldername(name))[1]));

create policy "umroh admin hapus file travel" on storage.objects
  for delete to authenticated
  using (bucket_id in ('travel-logos', 'package-images', 'equipment-images', 'guide-books')
         and public.storage_travel_admin((storage.foldername(name))[1]));
