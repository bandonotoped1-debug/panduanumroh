-- =====================================================================
-- PETA GOOGLE ASLI UNTUK HOTEL (kode sematan dari Pak Ghozi)
-- Halaman hotel jamaah akan menampilkan peta Google Maps ini langsung,
-- dan tombol "Google Maps" membuka tempat yang sama persis.
-- Aman dijalankan berulang.
-- =====================================================================
update public.hotels set
  maps_url = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d907.8922986058764!2d39.604059811681495!3d24.465727658528113!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x15bdbf9d21226381%3A0xa5dec76c44eeab6f!2z2YHZhtiv2YIg2KfZhNmF2K7Yqtin2LHYqSDYp9mE2LDZh9io2Yo!5e0!3m2!1sid!2sid!4v1797594956416!5m2!1sid!2sid',
  latitude = 24.465728, longitude = 39.604060
where travel_id = (select id from public.travels where slug = 'haramainku')
  and name ilike '%mokhtara golden%';

update public.hotels set
  maps_url = 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d464.2263806926235!2d39.8050523!3d21.4366708!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x15c21b004337c8b7%3A0x4ac4c7631bf7022c!2sWefaq%20Alsaha%20Hotel!5e0!3m2!1sid!2sid!4v1797595002612!5m2!1sid!2sid',
  latitude = 21.436671, longitude = 39.805052
where travel_id = (select id from public.travels where slug = 'haramainku')
  and name ilike '%wefaq%';

select name, city, left(maps_url, 45) as peta from public.hotels
where travel_id = (select id from public.travels where slug = 'haramainku') order by city;
