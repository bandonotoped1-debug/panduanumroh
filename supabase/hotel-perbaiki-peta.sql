-- =====================================================================
-- PERBAIKI TITIK PETA HOTEL (dari link Google Maps yang dikirim Pak Ghozi)
-- Aman dijalankan berulang.
-- =====================================================================
update public.hotels set
  latitude = 24.465728, longitude = 39.604060,
  maps_url = 'https://www.google.com/maps/search/?api=1&query=24.465728,39.604060',
  landmark = 'Jl. As-Salam, ± 700 m (garis lurus) dari Masjid Nabawi'
where travel_id = (select id from public.travels where slug = 'haramainku')
  and name ilike '%mokhtara golden%';

update public.hotels set
  latitude = 21.436671, longitude = 39.805052,
  maps_url = 'https://www.google.com/maps/search/?api=1&query=21.436671,39.805052',
  landmark = 'Kawasan Sahat Al-Islam, ± 2,7 km (garis lurus) dari Masjidil Haram'
where travel_id = (select id from public.travels where slug = 'haramainku')
  and name ilike '%wefaq%';

-- Cek hasil
select name, city, latitude, longitude, landmark from public.hotels
where travel_id = (select id from public.travels where slug = 'haramainku') order by city;
