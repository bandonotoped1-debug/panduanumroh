-- Ganti nama & logo travel, lalu tambah 3 paket dari brosur
update public.travels set name = 'Alliya Khair Haramainku Blitar' where slug = 'haramainku';
update public.travel_settings set logo_url = 'https://panduanumroh-pi.vercel.app/assets/images/travel/logo-alliya.png', whatsapp_number = '085755591040'
  where travel_id = (select id from public.travels where slug = 'haramainku');
insert into public.umrah_packages (travel_id, name, image_url, price, duration_days, departure_date, facilities, description, is_active, sort_order)
select t.id, v.name, v.img, v.price, v.days, v.dep::date, v.fac, v.descr, true, v.ord
from public.travels t, (values
 ('Umroh Ramadhan Full 35 Hari', 'https://panduanumroh-pi.vercel.app/assets/images/travel/paket-ramadhan-35.jpg', 37900000, 35, '2027-02-08',
  E'Hotel Makkah: Wifaq As Shahii (±5 menit ke Masjidil Haram)\nHotel Madinah: Makhtara Golden (±5 menit ke Masjid Nabawi)\nTiket pesawat\nVisa umroh\nTransportasi bus AC eksekutif\nZiarah kota suci\nCity tour\nMuthawif & pembimbing ibadah\nAir Zamzam 5 liter',
  E'Paket spesial Ramadhan penuh 35 hari, berangkat dari Jakarta 8 Februari 2027. Harga Rp 37,9 juta per jamaah (kamar Quad). InsyaAllah dibimbing oleh Ustadz Sofyan Chalid Ruray, Lc.', 1),
 ('Umroh I''tikaf Ramadhan 1448 H – Paket Silver', 'https://panduanumroh-pi.vercel.app/assets/images/travel/paket-itikaf-ramadhan.jpg', 34900000, 16, '2027-02-24',
  E'Hotel Makkah: Wifaq As Sahah / setaraf (±5 menit ke Masjidil Haram)\nHotel Madinah: Mokhtara Golden / setaraf (±5 menit ke Masjid Nabawi)\nI''tikaf di Masjidil Haram 10 hari terakhir Ramadhan\nBimbingan sesuai Al-Qur''an dan Hadits Nabi ﷺ\nMuthawif berpengalaman\nPer orang 1 kasur\nTanpa makan di Makkah',
  E'Program Umroh I''tikaf Ramadhan 1448 H / 2027 selama 16 hari, berangkat dari Jakarta 24 Februari 2027. Ibadah lebih khusyuk, mengikuti tuntunan hadits Nabi ﷺ.', 2),
 ('Umroh I''tikaf Ramadhan 1448 H – Paket Reguler', 'https://panduanumroh-pi.vercel.app/assets/images/travel/paket-itikaf-ramadhan.jpg', 43500000, 16, '2027-02-24',
  E'Hotel Makkah: Luluat Al Tawheed / setaraf (±10–15 menit jalan kaki ke Masjidil Haram)\nHotel Madinah: Mokhtara Golden / setaraf (±5 menit ke Masjid Nabawi)\nI''tikaf di Masjidil Haram 10 hari terakhir Ramadhan\nBimbingan sesuai Al-Qur''an dan Hadits Nabi ﷺ\nMuthawif berpengalaman\nPer orang 1 kasur\nTanpa makan di Makkah',
  E'Program Umroh I''tikaf Ramadhan 1448 H / 2027 selama 16 hari, berangkat dari Jakarta 24 Februari 2027. Ibadah lebih khusyuk, mengikuti tuntunan hadits Nabi ﷺ.', 3)
) as v(name, img, price, days, dep, fac, descr, ord)
where t.slug = 'haramainku'
  and not exists (select 1 from public.umrah_packages p where p.travel_id = t.id and p.name = v.name);
select t.name, s.logo_url, s.whatsapp_number, (select count(*) from public.umrah_packages p where p.travel_id = t.id) as paket
from public.travels t join public.travel_settings s on s.travel_id = t.id where t.slug = 'haramainku';
