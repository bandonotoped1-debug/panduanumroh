/* =====================================================================
   DATA DEMO — HANYA dipakai bila Supabase belum terhubung.
   Ditandai jelas di layar dengan pita "MODE DEMO". Perubahan di admin
   mode demo tidak disimpan ke mana pun (hilang saat halaman dimuat ulang).
   ===================================================================== */
const T = "00000000-0000-4000-8000-000000000001";
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

export const DEMO = {
  travel: { id: T, slug: "demo", name: "Haramainku Travel (Demo)", is_active: true },
  settings: {
    travel_id: T, tagline: "Umroh Nyaman Sesuai Tuntunan", logo_url: null,
    whatsapp_number: "081234567890", phone: "021-555-0100", email: "info@contoh-travel.id",
    address: "Jl. Contoh No. 1, Jakarta", description: "Contoh travel untuk pratinjau aplikasi."
  },
  umrah_packages: [
    { id: id(11), travel_id: T, name: "Umroh Reguler 9 Hari", duration_days: 9, departure_date: addDays(40), price: 29500000, facilities: "Tiket pesawat PP\nHotel Makkah bintang 4 (± 300 m)\nHotel Madinah bintang 4\nVisa & asuransi\nMuthawwif berpengalaman", description: "Paket hemat dengan pembimbing ibadah sesuai Al-Qur'an & hadits.", image_url: null, is_active: true, sort_order: 1 },
    { id: id(12), travel_id: T, name: "Umroh Plus Thaif 12 Hari", duration_days: 12, departure_date: addDays(75), price: 34900000, facilities: "Hotel bintang 5 dekat Masjidil Haram\nCity tour Thaif\nMakan 3x sehari menu Indonesia", description: "Ibadah lebih lapang dengan ziarah tambahan ke Thaif.", image_url: null, is_active: true, sort_order: 2 },
    { id: id(13), travel_id: T, name: "Umroh Ramadhan 15 Hari", duration_days: 15, departure_date: addDays(110), price: 42000000, facilities: "I'tikaf 10 hari terakhir\nHotel pelataran Masjidil Haram", description: "Merasakan Ramadhan di Tanah Suci.", image_url: null, is_active: true, sort_order: 3 }
  ],
  equipment_items: [
    { id: id(21), travel_id: T, name: "Kain Ihram Premium", description: "Handuk lembut, menyerap keringat, 2 helai + sabuk.", price: 250000, stock: 40, stock_status: "tersedia", icon: "🧣", image_url: null, is_active: true, sort_order: 1 },
    { id: id(22), travel_id: T, name: "Mukena Travel", description: "Bahan adem, ringan, mudah dilipat.", price: 185000, stock: 25, stock_status: "tersedia", icon: "🧕", image_url: null, is_active: true, sort_order: 2 },
    { id: id(23), travel_id: T, name: "Tas Paspor Selempang", description: "Muat paspor, HP, dan uang riyal.", price: 75000, stock: 5, stock_status: "tersedia", icon: "👜", image_url: null, is_active: true, sort_order: 3 },
    { id: id(24), travel_id: T, name: "Sandal Ihram", description: "Anti selip, nyaman untuk tawaf & sa'i.", price: 90000, stock: 0, stock_status: "habis", icon: "🩴", image_url: null, is_active: true, sort_order: 4 },
    { id: id(25), travel_id: T, name: "Botol Semprot Zamzam", description: "Menyegarkan wajah di cuaca panas.", price: 35000, stock: 60, stock_status: "tersedia", icon: "💧", image_url: null, is_active: true, sort_order: 5 }
  ],
  travel_quotes: [
    { id: id(71), travel_id: T, text: "Dari umroh ke umroh berikutnya adalah penghapus dosa di antara keduanya, dan haji yang mabrur tidak ada balasan baginya selain surga.", source: "HR. Al-Bukhari no. 1773 & Muslim no. 1349", sort_order: 1, is_active: true },
    { id: id(72), travel_id: T, text: "Dan sempurnakanlah ibadah haji dan umroh karena Allah.", source: "QS. Al-Baqarah: 196", sort_order: 2, is_active: true },
    { id: id(73), travel_id: T, text: "Berbekallah, dan sesungguhnya sebaik-baik bekal adalah takwa.", source: "QS. Al-Baqarah: 197", sort_order: 3, is_active: true }
  ],
  vaccine_registrations: [
    { id: id(91), travel_id: T, jamaah_id: null, full_name: "Siti Aminah", phone: "081234567001", vaccine: "Meningitis & Polio", preferred_date: "2027-01-10", city: "Blitar", notes: "Perlu didampingi anak", status: "Baru", created_at: "2026-12-20T03:00:00Z" },
    { id: id(92), travel_id: T, jamaah_id: id(51), full_name: "Ahmad Fauzi", phone: "081234567002", vaccine: "Polio", preferred_date: null, city: "Kediri", notes: "", status: "Terjadwal", schedule_date: "2027-01-12", schedule_place: "Balai Kekarantinaan Kesehatan Surabaya", created_at: "2026-12-19T03:00:00Z" }
  ],
  imam_schedule: [
    { id: id(81), travel_id: T, city: "Makkah", pray_date: "2027-03-01", night_no: 23, prayer: "Tarawih", imam_name: "Imam Contoh A & Imam Contoh B", notes: "Data contoh (mode demo)", sort_order: 0, is_active: true },
    { id: id(82), travel_id: T, city: "Makkah", pray_date: "2027-03-01", night_no: 23, prayer: "Qiyamul Lail", imam_name: "Imam Contoh C", notes: "", sort_order: 0, is_active: true },
    { id: id(83), travel_id: T, city: "Makkah", pray_date: "2027-03-01", night_no: 23, prayer: "Isya", imam_name: "Imam Contoh D", notes: "", sort_order: 0, is_active: true },
    { id: id(84), travel_id: T, city: "Madinah", pray_date: "2027-02-25", night_no: 19, prayer: "Tarawih", imam_name: "Imam Contoh E", notes: "Data contoh (mode demo)", sort_order: 0, is_active: true }
  ],
  hotels: [
    { id: id(31), travel_id: T, name: "Hotel Contoh Al-Haram", city: "Makkah", address: "Ajyad Street, Makkah", landmark: "Keluar Gate 1 King Abdul Aziz, belok kanan ± 250 m", latitude: 21.4199, longitude: 39.8268, maps_url: null, notes: "Titik kumpul rombongan di lobi setelah Subuh.", sort_order: 1 },
    { id: id(32), travel_id: T, name: "Hotel Contoh Misfalah", city: "Makkah", address: "Ibrahim Al Khalil St, Makkah", landmark: "Seberang Zamzam Tower", latitude: 21.4170, longitude: 39.8255, maps_url: null, notes: "", sort_order: 2 },
    { id: id(33), travel_id: T, name: "Hotel Contoh An-Nabawi", city: "Madinah", address: "King Faisal Rd, Madinah", landmark: "Dekat pintu 21–25 Masjid Nabawi", latitude: 24.4691, longitude: 39.6122, maps_url: null, notes: "Sarapan lantai 2.", sort_order: 3 }
  ],
  itinerary: [
    { id: id(41), travel_id: T, day_number: 1, activity_date: addDays(40), start_time: "08:00", title: "Berkumpul di Bandara Soekarno-Hatta", location: "Terminal 3", description: "Manasik singkat & pembagian perlengkapan.", notes: "Bawa paspor & buku panduan.", sort_order: 1 },
    { id: id(42), travel_id: T, day_number: 1, activity_date: addDays(40), start_time: "12:30", title: "Penerbangan menuju Madinah", location: "Pesawat", description: "", notes: "", sort_order: 2 },
    { id: id(43), travel_id: T, day_number: 2, activity_date: addDays(41), start_time: "05:00", title: "Shalat Subuh berjamaah di Masjid Nabawi", location: "Masjid Nabawi", description: "", notes: "", sort_order: 1 },
    { id: id(44), travel_id: T, day_number: 3, activity_date: addDays(42), start_time: "07:30", title: "Ziarah Masjid Quba & Jabal Uhud", location: "Madinah", description: "Berwudhu di hotel lalu shalat di Masjid Quba.", notes: "", sort_order: 1 },
    { id: id(45), travel_id: T, day_number: 5, activity_date: addDays(44), start_time: "09:00", title: "Miqat di Bir Ali, menuju Makkah", location: "Dzulhulaifah", description: "Mandi & memakai ihram di hotel, niat di miqat.", notes: "Perbanyak talbiyah selama perjalanan.", sort_order: 1 },
    { id: id(46), travel_id: T, day_number: 5, activity_date: addDays(44), start_time: "20:00", title: "Pelaksanaan umroh: tawaf, sa'i, tahallul", location: "Masjidil Haram", description: "Bersama muthawwif.", notes: "", sort_order: 2 }
  ],
  guide_books: [],
  jamaah: [
    { id: id(51), travel_id: T, full_name: "Siti Aminah", gender: "P", phone: "081200001111", package_id: id(11), payment_status: "Lunas", document_status: "Lengkap", departure_status: "Siap Berangkat", access_code: "DEMO1234", room_number: "512", affiliate_id: id(61), birth_place: "Blitar", birth_date: "1962-05-14", passport_name: "SITI AMINAH", passport_number: "C1234567", passport_issue_place: "Kanim Blitar", passport_issue_date: "2023-01-10", passport_expiry: "2028-01-10", visa_status: "Terbit", visa_number: "6012345678", meningitis_vaccine_date: "2026-12-01", uniform_size: "L", emergency_name: "Ahmad Rizki", emergency_relation: "Anak", emergency_phone: "081300001111", health_notes: "Darah tinggi, butuh kursi roda saat sa'i" },
    { id: id(52), travel_id: T, full_name: "Ahmad Fauzi", gender: "L", phone: "081200002222", package_id: id(11), payment_status: "DP", document_status: "Sebagian", departure_status: "Terdaftar", access_code: "DEMO5678", affiliate_id: id(61), passport_number: "B7654321", passport_expiry: "2027-05-01", visa_status: "Diproses" },
    { id: id(53), travel_id: T, full_name: "Hj. Maryam", gender: "P", phone: "081200003333", package_id: id(12), payment_status: "Belum Bayar", document_status: "Belum Lengkap", departure_status: "Terdaftar", access_code: "DEMO9012" }
  ],
  affiliates: [
    { id: id(61), travel_id: T, full_name: "Ustadzah Rahmah", phone: "081200004444", code: "AGEN01", commission: 1000000, bank_info: "BSI 123456 a.n. Rahmah", notes: "", is_active: true }
  ],
  guide_categories: [],
  guide_contents: []
};
