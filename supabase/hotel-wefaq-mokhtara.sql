-- =====================================================================
-- HOTEL PAKET RAMADHAN 1448 H — Alliya Khair Haramainku Blitar
-- Makkah: Wefaq As Sahah • Madinah: Mokhtara Golden
-- Aman dijalankan berulang (tidak membuat data ganda).
-- Koordinat dari peta Hotels.com — bila titik kurang tepat, ubah di
-- Admin → Hotel & Lokasi dengan menempel link Google Maps hotel.
-- =====================================================================
with t as (select id from public.travels where slug = 'haramainku')
insert into public.hotels (travel_id, name, city, address, landmark, latitude, longitude, maps_url, notes, sort_order)
select t.id, v.name, v.city, v.address, v.landmark, v.lat, v.lng, v.maps, v.notes, v.ord
from t, (values
  ('Hotel Wefaq As Sahah (Wefaq Al Saha)', 'Makkah',
   'Distrik Al-Biban, Sahat Al-Islam (Islam Square), Makkah 24221, Arab Saudi',
   'Kawasan Sahat Al-Islam, ± 2,7 km (garis lurus) dari Masjidil Haram',
   21.436860, 39.805000,
   'https://www.google.com/maps/search/?api=1&query=21.43686,39.80500',
   E'Hotel Makkah paket Umroh I''tikaf Ramadhan 1448 H.\nMenurut brosur ± 5 menit ke Masjidil Haram (berkendara).\nTitik kumpul & jadwal bus/shuttle ke Masjidil Haram diumumkan muthawif.\nSimpan kartu hotel agar mudah kembali bila terpisah dari rombongan.',
   1),
  ('Hotel Mokhtara Golden (Al Mukhtara Golden)', 'Madinah',
   'Jl. As-Salam (Al Salam Street) 3065, Madinah 42133, Arab Saudi',
   'Jl. As-Salam, ± 4 km (garis lurus) dari Masjid Nabawi',
   24.467850, 39.571460,
   'https://www.google.com/maps/search/?api=1&query=24.46785,39.57146',
   E'Hotel Madinah paket Umroh Ramadhan 1448 H.\nMenurut brosur ± 5 menit ke Masjid Nabawi (berkendara).\nTitik kumpul & jadwal bus/shuttle ke Masjid Nabawi diumumkan muthawif.\nSimpan kartu hotel agar mudah kembali bila terpisah dari rombongan.',
   1)
) as v(name, city, address, landmark, lat, lng, maps, notes, ord)
where not exists (
  select 1 from public.hotels h where h.travel_id = t.id and h.name = v.name
);

-- Cek hasil
select name, city, latitude, longitude from public.hotels
where travel_id = (select id from public.travels where slug = 'haramainku') order by city, sort_order;
