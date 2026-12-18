-- Itinerary Umroh I'tikaf Ramadhan 1448 H (24 Feb – 11 Mar 2027). Aman dijalankan ulang.
insert into public.itinerary (travel_id, activity_date, start_time, day_number, title, description, location, notes, sort_order)
select t.id, v.d::date, v.tm::time, v.dn, v.title, v.descr, v.loc, v.notes, v.ord
from public.travels t, (values
 ('2027-02-24', '12:30', 1, 'Berkumpul & persiapan keberangkatan', 'Persiapan keberangkatan dan check-in rombongan.', 'Bandara Soekarno-Hatta, Terminal 2F',
  E'Hadir tepat waktu membawa paspor dan buku kuning vaksin (meningitis & polio).\nBenda cair di atas 100 ml dan benda tajam (gunting dll.) wajib masuk koper bagasi.\nPowerbank wajib dibawa ke kabin, tidak boleh di koper bagasi.\nWajib mengenakan ID card Kemenag.\nRutin melihat grup WhatsApp untuk informasi penting.', 1),
 ('2027-02-24', '17:30', 1, 'Take off menuju Jeddah', 'Penerbangan Saudia Airlines.', 'Bandara Soekarno-Hatta', null, 2),
 ('2027-02-24', '23:25', 1, 'Landing di Jeddah', 'Waktu Saudi. Lanjut perjalanan darat menuju Madinah.', 'Bandara King Abdulaziz, Jeddah', null, 3),
 ('2027-02-25', null, 2, 'Tiba di Madinah & check-in hotel', 'Check-in hotel Madinah. Kunjungan Raudhah (tentatif, menyesuaikan jadwal izin).', 'Madinah', null, 1),
 ('2027-02-26', null, 3, 'City tour Madinah & Shalat Jumat', 'City tour Madinah, memperbanyak ibadah, dan Shalat Jumat di Masjid Nabawi.', 'Masjid Nabawi, Madinah', null, 1),
 ('2027-02-27', null, 4, 'Madinah – Makkah: Miqat Bir Ali & umroh', 'Check-out hotel Madinah, berihram di Miqat Bir Ali (Dzulhulaifah), lalu menuju Makkah dan melaksanakan umroh.', 'Bir Ali → Makkah', null, 1),
 ('2027-02-28', null, 5, 'I''tikaf 10 hari terakhir Ramadhan', 'Memperbanyak ibadah dan i''tikaf di Masjidil Haram hingga 9 Maret 2027.', 'Masjidil Haram, Makkah', 'Jadwal dapat berubah menyesuaikan awal Ramadhan dan kondisi lapangan.', 1),
 ('2027-03-10', null, 15, 'Shalat Idul Fitri di Masjidil Haram', 'Shalat Id berjamaah di Masjidil Haram.', 'Masjidil Haram, Makkah', null, 1),
 ('2027-03-10', '12:00', 15, 'Check-out hotel Makkah', 'Perjalanan menuju Jeddah.', 'Makkah → Jeddah', null, 2),
 ('2027-03-10', '18:55', 15, 'Take off dari Jeddah', 'Penerbangan pulang ke Jakarta.', 'Bandara King Abdulaziz, Jeddah', null, 3),
 ('2027-03-11', '09:15', 16, 'Tiba di Jakarta', 'Landing di Jakarta, pembagian air Zamzam, lalu kembali ke rumah masing-masing.', 'Bandara Soekarno-Hatta', null, 1)
) as v(d, tm, dn, title, descr, loc, notes, ord)
where t.slug = 'haramainku'
  and not exists (select 1 from public.itinerary i where i.travel_id = t.id and i.activity_date = v.d::date and i.title = v.title);
select count(*) as jumlah_itinerary from public.itinerary i join public.travels t on t.id = i.travel_id where t.slug = 'haramainku';
