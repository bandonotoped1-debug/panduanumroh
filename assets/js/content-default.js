/* =====================================================================
   KONTEN STATIS PANDUAN UMROH (Al-Qur'an & Hadits Nabi Muhammad ﷺ)
   ---------------------------------------------------------------------
   Sumber penyusunan:
   - "Manasik Umroh" (HaramainKU)
   - "29 Doa Nabi yang Shahih" – Syaikh 'Abdul Muhsin al-'Abbad
     (terj. Abu Salma, Al-Wasathiyah wal I'tidal)
   - "Doa-doa Pilihan" – Ust. Firanda Andirja
   Teks Arab ditulis ulang lengkap dengan harakat dari kitab hadits
   induk. Sebelum dipublikasikan, mohon ditashih oleh ustadz/
   pembimbing travel Anda.
   ===================================================================== */

export const CONTENT = {
  /* ---------- KEUTAMAAN UMROH ---------- */
  keutamaan: [
    {
      title: "Menghapus dosa di antara dua umroh",
      ar: "الْعُمْرَةُ إِلَى الْعُمْرَةِ كَفَّارَةٌ لِمَا بَيْنَهُمَا، وَالْحَجُّ الْمَبْرُورُ لَيْسَ لَهُ جَزَاءٌ إِلَّا الْجَنَّةُ",
      latin: "Al-‘umratu ilal-‘umrati kaffāratun limā bainahumā, wal-ḥajjul-mabrūru laisa lahū jazā’un illal-jannah.",
      arti: "Antara umroh yang satu dengan umroh berikutnya adalah penghapus dosa di antara keduanya, dan haji yang mabrur tidak ada balasan baginya kecuali surga.",
      source: "HR. Al-Bukhari no. 1773 & Muslim no. 1349, dari Abu Hurairah"
    },
    {
      title: "Menghilangkan kefakiran & dosa",
      ar: "تَابِعُوا بَيْنَ الْحَجِّ وَالْعُمْرَةِ، فَإِنَّهُمَا يَنْفِيَانِ الْفَقْرَ وَالذُّنُوبَ، كَمَا يَنْفِي الْكِيرُ خَبَثَ الْحَدِيدِ وَالذَّهَبِ وَالْفِضَّةِ",
      latin: "Tābi‘ū bainal-ḥajji wal-‘umrah, fa innahumā yanfiyānil-faqra wadz-dzunūb, kamā yanfil-kīru khabatsal-ḥadīdi wadz-dzahabi wal-fiḍḍah.",
      arti: "Iringilah antara haji dan umroh, karena keduanya menghilangkan kefakiran dan dosa-dosa sebagaimana alat pandai besi menghilangkan karat besi, emas, dan perak.",
      source: "HR. At-Tirmidzi no. 810 & An-Nasa'i no. 2631, dari Ibnu Mas'ud (hasan shahih)"
    },
    {
      title: "Jihad tanpa peperangan bagi wanita",
      ar: "عَلَيْهِنَّ جِهَادٌ لَا قِتَالَ فِيهِ: الْحَجُّ وَالْعُمْرَةُ",
      latin: "‘Alaihinna jihādun lā qitāla fīh: al-ḥajju wal-‘umrah.",
      arti: "(Aisyah bertanya: apakah wanita wajib berjihad?) Beliau menjawab: “Ya, mereka wajib berjihad tanpa peperangan, yaitu haji dan umroh.”",
      source: "HR. Ibnu Majah no. 2901, dari Aisyah (shahih)"
    }
  ],

  /* ---------- TATA CARA (STEPPER) ---------- */
  tataCara: [
    {
      step: "Ihram di Miqat",
      img: "/assets/images/ilustrasi/ihram.svg",
      icon: "🕋",
      points: [
        "Sebelum miqat: mandi seperti mandi junub, merapikan kuku, kumis, bulu ketiak & kemaluan, memakai wewangian di badan (bukan di kain ihram, khusus laki-laki).",
        "Laki-laki memakai 2 helai kain ihram (izar & rida') tanpa jahitan yang membentuk tubuh; wanita memakai pakaian yang menutup aurat, tanpa cadar dan sarung tangan.",
        "Miqat jamaah Indonesia: Yalamlam (dari arah Yaman/udara) atau Dzulhulaifah/Bir Ali bila dari Madinah.",
        "Berniat di miqat dengan mengucapkan: «Labbaikallāhumma ‘umratan». Bagi yang khawatir terhalang (sakit/lansia) boleh menambah isytirath.",
        "Perbanyak talbiyah sejak ihram hingga mulai tawaf; laki-laki mengeraskan suara, wanita cukup terdengar dirinya."
      ]
    },
    {
      step: "Tawaf 7 Putaran",
      img: "/assets/images/ilustrasi/tawaf.svg",
      icon: "🔄",
      points: [
        "Harus suci dari hadats (berwudhu) dan menutup aurat.",
        "Laki-laki melakukan idhthiba' (bahu kanan terbuka) selama tawaf umroh.",
        "Mulai dari Hajar Aswad (garis/lampu hijau), Ka'bah di sisi kiri badan, berputar 7 kali.",
        "Setiap melewati Hajar Aswad: istilam/isyarat dengan tangan kanan sambil bertakbir.",
        "Laki-laki berlari kecil (raml) pada 3 putaran pertama bila memungkinkan.",
        "Antara Rukun Yamani dan Hajar Aswad membaca «Rabbanā ātinā…». Di luar itu tidak ada doa khusus per putaran: bacalah zikir, doa, atau Al-Qur'an.",
        "Selesai tawaf: tutup kembali bahu kanan, shalat 2 rakaat di belakang Maqam Ibrahim (bila memungkinkan), lalu minum air Zamzam."
      ]
    },
    {
      step: "Sa'i Shafa – Marwah",
      img: "/assets/images/ilustrasi/sai.svg",
      icon: "⛰️",
      points: [
        "Mendekati Shafa membaca ayat «Innaṣ-ṣafā wal-marwata…» dan «Abda'u bimā bada'allāhu bih» (hanya sekali di awal).",
        "Naik ke Shafa, menghadap kiblat, membaca zikir tauhid 3 kali dan berdoa di antaranya sambil mengangkat tangan.",
        "Berjalan ke Marwah; laki-laki berlari kecil di antara dua lampu hijau.",
        "Shafa → Marwah dihitung 1, Marwah → Shafa dihitung 2, dst. Perjalanan ke-7 berakhir di Marwah.",
        "Di Marwah melakukan seperti di Shafa (kecuali setelah perjalanan ketujuh)."
      ]
    },
    {
      step: "Tahallul",
      img: "/assets/images/ilustrasi/tahallul.svg",
      icon: "✂️",
      points: [
        "Laki-laki: mencukur gundul (lebih utama, didoakan Nabi ﷺ 3 kali) atau memendekkan rambut secara merata.",
        "Wanita: memotong ujung rambut sepanjang satu ruas jari.",
        "Setelah tahallul, semua larangan ihram kembali halal. Selesai rangkaian ibadah umroh. Alhamdulillah."
      ]
    }
  ],

  /* ---------- ZIKIR & DOA UMROH (urut sesuai rangkaian) ---------- */
  doaUmroh: [
    {
      id: "safar",
      title: "Doa Safar (naik kendaraan)",
      when: "Saat kendaraan mulai berangkat",
      ar: "اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ. اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى. اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ. اللَّهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ، وَالْخَلِيفَةُ فِي الْأَهْلِ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ وَعْثَاءِ السَّفَرِ، وَكَآبَةِ الْمَنْظَرِ، وَسُوءِ الْمُنْقَلَبِ فِي الْمَالِ وَالْأَهْلِ",
      latin: "Allāhu akbar, Allāhu akbar, Allāhu akbar. Subḥānal-ladzī sakhkhara lanā hādzā wa mā kunnā lahū muqrinīn, wa innā ilā rabbinā lamunqalibūn. Allāhumma innā nas’aluka fī safarinā hādzal-birra wat-taqwā, wa minal-‘amali mā tarḍā. Allāhumma hawwin ‘alainā safaranā hādzā waṭwi ‘annā bu‘dah. Allāhumma antaṣ-ṣāḥibu fis-safar, wal-khalīfatu fil-ahl. Allāhumma innī a‘ūdzu bika min wa‘tsā’is-safar, wa ka’ābatil-manẓar, wa sū’il-munqalabi fil-māli wal-ahl.",
      arti: "Allah Maha Besar (3x). Maha Suci Allah yang telah menundukkan kendaraan ini untuk kami, padahal sebelumnya kami tidak mampu menguasainya, dan sesungguhnya kami akan kembali kepada Rabb kami. Ya Allah, kami memohon kepada-Mu dalam perjalanan ini kebaikan dan ketakwaan, serta amal yang Engkau ridhai. Ya Allah, mudahkanlah perjalanan kami ini dan dekatkanlah jaraknya. Ya Allah, Engkaulah teman dalam perjalanan dan pengganti (penjaga) bagi keluarga. Ya Allah, aku berlindung kepada-Mu dari kelelahan perjalanan, pemandangan yang menyedihkan, dan kepulangan yang buruk pada harta dan keluarga.",
      source: "HR. Muslim no. 1342, dari Ibnu Umar"
    },
    {
      id: "singgah",
      title: "Doa Singgah di Suatu Tempat / Hotel",
      when: "Saat tiba dan menempati hotel/tempat baru",
      ar: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
      latin: "A‘ūdzu bikalimātillāhit-tāmmāti min syarri mā khalaq.",
      arti: "Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari kejahatan makhluk yang Dia ciptakan.",
      source: "HR. Muslim no. 2708, dari Khaulah binti Hakim"
    },
    {
      id: "niat",
      title: "Niat Umroh (Ihram)",
      when: "Di miqat, setelah memakai pakaian ihram",
      ar: "لَبَّيْكَ اللَّهُمَّ عُمْرَةً",
      latin: "Labbaikallāhumma ‘umratan.",
      arti: "Aku penuhi panggilan-Mu ya Allah, untuk melaksanakan umroh.",
      source: "Berdasarkan talbiyah Nabi ﷺ: «Labbaika ‘umratan wa ḥajjan» – HR. Muslim no. 1251, dari Anas",
      note: "Niat tempatnya di hati; lafaz ini adalah talbiyah pembuka ihram yang diajarkan, bukan lafaz niat yang dikarang."
    },
    {
      id: "isytirath",
      title: "Isytirath (Persyaratan) bagi yang Khawatir Terhalang",
      when: "Diucapkan setelah niat, bagi yang sakit/lansia/khawatir tidak bisa menyelesaikan",
      ar: "اللَّهُمَّ مَحِلِّي حَيْثُ حَبَسْتَنِي",
      latin: "Allāhumma maḥillī ḥaitsu ḥabastanī.",
      arti: "Ya Allah, tempat tahallulku adalah di mana Engkau menahanku.",
      source: "HR. Al-Bukhari no. 5089 & Muslim no. 1207, dari Aisyah (kisah Dhuba'ah binti Az-Zubair)",
      note: "Bila benar-benar terhalang, ia boleh bertahallul tanpa membayar dam."
    },
    {
      id: "talbiyah",
      title: "Talbiyah",
      when: "Diperbanyak sejak ihram hingga akan memulai tawaf",
      ar: "لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ",
      latin: "Labbaikallāhumma labbaik, labbaika lā syarīka laka labbaik, innal-ḥamda wan-ni‘mata laka wal-mulk, lā syarīka lak.",
      arti: "Aku penuhi panggilan-Mu ya Allah, aku penuhi panggilan-Mu. Aku penuhi panggilan-Mu, tiada sekutu bagi-Mu, aku penuhi panggilan-Mu. Sesungguhnya segala puji, nikmat, dan kerajaan adalah milik-Mu. Tiada sekutu bagi-Mu.",
      source: "HR. Al-Bukhari no. 1549 & Muslim no. 1184, dari Ibnu Umar",
      repeat: "Diperbanyak"
    },
    {
      id: "masuk-masjid",
      title: "Doa Masuk Masjid (Masjidil Haram / Nabawi)",
      when: "Masuk dengan kaki kanan",
      ar: "أَعُوذُ بِاللَّهِ الْعَظِيمِ، وَبِوَجْهِهِ الْكَرِيمِ، وَسُلْطَانِهِ الْقَدِيمِ، مِنَ الشَّيْطَانِ الرَّجِيمِ. بِسْمِ اللَّهِ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ",
      latin: "A‘ūdzu billāhil-‘aẓīm, wa biwajhihil-karīm, wa sulṭānihil-qadīm, minasy-syaiṭānir-rajīm. Bismillāh, waṣ-ṣalātu was-salāmu ‘alā rasūlillāh. Allāhummaftaḥ lī abwāba raḥmatik.",
      arti: "Aku berlindung kepada Allah Yang Maha Agung, dengan wajah-Nya yang mulia dan kekuasaan-Nya yang abadi, dari setan yang terkutuk. Dengan nama Allah, shalawat dan salam semoga tercurah kepada Rasulullah. Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.",
      source: "HR. Abu Dawud no. 466 (shahih); HR. Muslim no. 713; HR. Ibnu Majah no. 771"
    },
    {
      id: "lihat-kabah",
      title: "Ketika Melihat Ka'bah",
      when: "Saat pertama kali melihat Ka'bah, boleh mengangkat tangan",
      ar: "اللَّهُمَّ أَنْتَ السَّلَامُ، وَمِنْكَ السَّلَامُ، فَحَيِّنَا رَبَّنَا بِالسَّلَامِ",
      latin: "Allāhumma antas-salām, wa minkas-salām, fa ḥayyinā rabbanā bis-salām.",
      arti: "Ya Allah, Engkaulah As-Salam (Maha Sejahtera), dari-Mu kesejahteraan, maka hidupkanlah kami wahai Rabb kami dengan kesejahteraan.",
      source: "Atsar Umar bin Al-Khaththab – HR. Al-Baihaqi 5/73, sanad hasan (Al-Albani, Manasik al-Hajj wal 'Umrah)",
      note: "Tidak ada doa khusus yang shahih dari Nabi ﷺ saat melihat Ka'bah; ini adalah doa sahabat. Boleh berdoa dengan doa kebaikan apa saja."
    },
    {
      id: "hajar-aswad",
      title: "Saat Melewati Hajar Aswad",
      when: "Setiap putaran tawaf, sambil istilam/isyarat dengan tangan kanan",
      ar: "بِسْمِ اللَّهِ، وَاللَّهُ أَكْبَرُ",
      latin: "Bismillāhi wallāhu akbar.",
      arti: "Dengan nama Allah, dan Allah Maha Besar.",
      source: "HR. Al-Baihaqi 5/79 dari Ibnu Umar (shahih); takbir saja: HR. Al-Bukhari no. 1613 dari Ibnu Abbas",
      note: "Bila tidak bisa mencium/mengusap, cukup berisyarat dengan tangan kanan tanpa mencium tangan. Jangan berdesakan dan menyakiti jamaah lain."
    },
    {
      id: "rukun-yamani",
      title: "Antara Rukun Yamani & Hajar Aswad",
      when: "Setiap putaran tawaf",
      ar: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً، وَفِي الْآخِرَةِ حَسَنَةً، وَقِنَا عَذَابَ النَّارِ",
      latin: "Rabbanā ātinā fid-dunyā ḥasanah, wa fil-ākhirati ḥasanah, wa qinā ‘adzāban-nār.",
      arti: "Wahai Rabb kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari siksa neraka.",
      source: "QS. Al-Baqarah: 201; HR. Abu Dawud no. 1892, dari Abdullah bin As-Sa'ib (hasan)",
      note: "Rukun Yamani cukup diusap dengan tangan kanan bila mudah, tanpa dicium dan tanpa isyarat bila tidak bisa."
    },
    {
      id: "maqam",
      title: "Menuju Maqam Ibrahim",
      when: "Setelah tawaf, sebelum shalat 2 rakaat",
      ar: "وَاتَّخِذُوا مِنْ مَقَامِ إِبْرَاهِيمَ مُصَلًّى",
      latin: "Wattakhidzū min maqāmi Ibrāhīma muṣallā.",
      arti: "Dan jadikanlah sebagian Maqam Ibrahim sebagai tempat shalat.",
      source: "QS. Al-Baqarah: 125; HR. Muslim no. 1218, dari Jabir",
      note: "Rakaat pertama membaca Al-Fatihah & Al-Kafirun, rakaat kedua Al-Fatihah & Al-Ikhlas. Boleh shalat di mana saja di Masjidil Haram bila padat."
    },
    {
      id: "zamzam",
      title: "Minum Air Zamzam",
      when: "Setelah shalat 2 rakaat tawaf",
      ar: "مَاءُ زَمْزَمَ لِمَا شُرِبَ لَهُ",
      latin: "Mā’u zamzama limā syuriba lah.",
      arti: "Air Zamzam itu sesuai dengan niat orang yang meminumnya.",
      source: "HR. Ibnu Majah no. 3062 & Ahmad 3/357, dari Jabir (shahih menurut Al-Albani)",
      note: "Ini bukan lafaz doa, melainkan keutamaan Zamzam: minumlah dengan niat kebaikan dan berdoalah dengan doa apa saja. Lihat juga kartu «Doa Ibnu Abbas saat Minum Zamzam» dan «Adab Minum» di bawah."
    },
    {
      id: "mendekati-shafa",
      title: "Mendekati Bukit Shafa (awal Sa'i)",
      when: "Hanya sekali, sebelum naik Shafa pada awal sa'i",
      ar: "إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ. أَبْدَأُ بِمَا بَدَأَ اللَّهُ بِهِ",
      latin: "Innaṣ-ṣafā wal-marwata min sya‘ā’irillāh. Abda’u bimā bada’allāhu bih.",
      arti: "Sesungguhnya Shafa dan Marwah termasuk syiar-syiar Allah. Aku memulai dengan apa yang Allah mulai.",
      source: "QS. Al-Baqarah: 158; HR. Muslim no. 1218, dari Jabir"
    },
    {
      id: "shafa-marwah",
      title: "Zikir di Atas Shafa & Marwah",
      when: "Menghadap kiblat, dibaca 3 kali, berdoa bebas di antara bacaan",
      ar: "اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ. لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ",
      latin: "Allāhu akbar, Allāhu akbar, Allāhu akbar. Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamd, wa huwa ‘alā kulli syai’in qadīr. Lā ilāha illallāhu waḥdah, anjaza wa‘dah, wa naṣara ‘abdah, wa hazamal-aḥzāba waḥdah.",
      arti: "Allah Maha Besar (3x). Tiada sesembahan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu. Tiada sesembahan yang berhak disembah selain Allah semata, yang menepati janji-Nya, menolong hamba-Nya, dan mengalahkan golongan-golongan (musuh) sendirian.",
      source: "HR. Muslim no. 1218, dari Jabir",
      repeat: "3 kali, diselingi doa"
    },
    {
      id: "lampu-hijau",
      title: "Di Antara Dua Lampu Hijau (Sa'i)",
      when: "Laki-laki berlari kecil; boleh membaca doa ini",
      ar: "رَبِّ اغْفِرْ وَارْحَمْ، إِنَّكَ أَنْتَ الْأَعَزُّ الْأَكْرَمُ",
      latin: "Rabbighfir warḥam, innaka antal-a‘azzul-akram.",
      arti: "Wahai Rabbku, ampunilah dan rahmatilah, sesungguhnya Engkau Maha Perkasa lagi Maha Mulia.",
      source: "Atsar Ibnu Mas'ud & Ibnu Umar – HR. Ibnu Abi Syaibah no. 15790, shahih (Al-Albani, Manasik al-Hajj wal 'Umrah)",
      note: "Ini doa sahabat. Selain itu boleh membaca zikir, doa, atau Al-Qur'an apa saja selama sa'i."
    },
    {
      id: "keluar-masjid",
      title: "Doa Keluar Masjid",
      when: "Keluar dengan kaki kiri",
      ar: "بِسْمِ اللَّهِ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ",
      latin: "Bismillāh, waṣ-ṣalātu was-salāmu ‘alā rasūlillāh. Allāhumma innī as’aluka min faḍlik.",
      arti: "Dengan nama Allah, shalawat dan salam semoga tercurah kepada Rasulullah. Ya Allah, aku memohon karunia-Mu.",
      source: "HR. Muslim no. 713; HR. Ibnu Majah no. 773"
    }
  ],

  /* ---------- ZIKIR UMUM (cocok saat tawaf, sa'i & menunggu) ---------- */
  zikir: [
    {
      id: "baqiyat",
      title: "Kalimat yang Paling Dicintai Allah",
      ar: "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ",
      latin: "Subḥānallāh, wal-ḥamdu lillāh, wa lā ilāha illallāh, wallāhu akbar.",
      arti: "Maha Suci Allah, segala puji bagi Allah, tiada sesembahan yang berhak disembah selain Allah, dan Allah Maha Besar.",
      source: "HR. Muslim no. 2137, dari Samurah bin Jundub"
    },
    {
      id: "tasbih-tahmid",
      title: "Ringan di Lisan, Berat di Timbangan",
      ar: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ",
      latin: "Subḥānallāhi wa biḥamdih, subḥānallāhil-‘aẓīm.",
      arti: "Maha Suci Allah dan segala puji bagi-Nya, Maha Suci Allah Yang Maha Agung.",
      source: "HR. Al-Bukhari no. 6406 & Muslim no. 2694, dari Abu Hurairah"
    },
    {
      id: "tahlil",
      title: "Tahlil",
      ar: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
      latin: "Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamd, wa huwa ‘alā kulli syai’in qadīr.",
      arti: "Tiada sesembahan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu.",
      source: "HR. Al-Bukhari no. 6403 & Muslim no. 2691, dari Abu Hurairah",
      repeat: "Keutamaan besar bila dibaca 100x sehari"
    },
    {
      id: "hauqalah",
      title: "Simpanan Surga",
      ar: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
      latin: "Lā ḥaula wa lā quwwata illā billāh.",
      arti: "Tiada daya dan kekuatan kecuali dengan pertolongan Allah.",
      source: "HR. Al-Bukhari no. 4205 & Muslim no. 2704, dari Abu Musa Al-Asy'ari"
    },
    {
      id: "istighfar",
      title: "Istighfar",
      ar: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
      latin: "Astaghfirullāha wa atūbu ilaih.",
      arti: "Aku memohon ampun kepada Allah dan bertaubat kepada-Nya.",
      source: "HR. Al-Bukhari no. 6307, dari Abu Hurairah (Nabi ﷺ beristighfar lebih dari 70x sehari)"
    },
    {
      id: "shalawat",
      title: "Shalawat Ibrahimiyah",
      ar: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ. اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ",
      latin: "Allāhumma ṣalli ‘alā Muḥammadin wa ‘alā āli Muḥammad, kamā ṣallaita ‘alā Ibrāhīma wa ‘alā āli Ibrāhīm, innaka ḥamīdum majīd. Allāhumma bārik ‘alā Muḥammadin wa ‘alā āli Muḥammad, kamā bārakta ‘alā Ibrāhīma wa ‘alā āli Ibrāhīm, innaka ḥamīdum majīd.",
      arti: "Ya Allah, limpahkanlah shalawat kepada Muhammad dan keluarga Muhammad, sebagaimana Engkau limpahkan shalawat kepada Ibrahim dan keluarga Ibrahim, sesungguhnya Engkau Maha Terpuji lagi Maha Mulia. Ya Allah, berkahilah Muhammad dan keluarga Muhammad, sebagaimana Engkau memberkahi Ibrahim dan keluarga Ibrahim, sesungguhnya Engkau Maha Terpuji lagi Maha Mulia.",
      source: "HR. Al-Bukhari no. 3370, dari Ka'ab bin 'Ujrah"
    }
  ],

  /* ---------- DOA PILIHAN DARI AL-QUR'AN & HADITS NABI ﷺ ---------- */
  doaPilihan: [
    {
      id: "sayyidul-istighfar",
      title: "Sayyidul Istighfar (Penghulu Istighfar)",
      ar: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
      latin: "Allāhumma anta rabbī lā ilāha illā ant, khalaqtanī wa ana ‘abduk, wa ana ‘alā ‘ahdika wa wa‘dika mastaṭa‘t, a‘ūdzu bika min syarri mā ṣana‘t, abū’u laka bini‘matika ‘alayya, wa abū’u bidzanbī, faghfir lī, fa innahū lā yaghfirudz-dzunūba illā ant.",
      arti: "Ya Allah, Engkau Rabbku, tiada sesembahan yang berhak disembah selain Engkau. Engkau menciptakanku dan aku hamba-Mu. Aku berada di atas perjanjian dan janji-Mu semampuku. Aku berlindung kepada-Mu dari keburukan yang aku perbuat. Aku mengakui nikmat-Mu kepadaku dan aku mengakui dosaku, maka ampunilah aku, sesungguhnya tidak ada yang mengampuni dosa selain Engkau.",
      source: "HR. Al-Bukhari no. 6306, dari Syaddad bin Aus"
    },
    {
      id: "zhalamtu",
      title: "Mohon Ampunan atas Kezhaliman Diri",
      ar: "اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا، وَلَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ، وَارْحَمْنِي، إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ",
      latin: "Allāhumma innī ẓalamtu nafsī ẓulman katsīrā, wa lā yaghfirudz-dzunūba illā ant, faghfir lī maghfiratan min ‘indik, warḥamnī, innaka antal-ghafūrur-raḥīm.",
      arti: "Ya Allah, sesungguhnya aku telah banyak menzhalimi diriku sendiri, dan tidak ada yang mengampuni dosa-dosa kecuali Engkau. Maka ampunilah aku dengan ampunan dari sisi-Mu dan rahmatilah aku, sesungguhnya Engkau Maha Pengampun lagi Maha Penyayang.",
      source: "HR. Al-Bukhari no. 834 & Muslim no. 2705, dari Abu Bakar Ash-Shiddiq"
    },
    {
      id: "dzanbi-kullahu",
      title: "Ampunan Seluruh Dosa",
      ar: "اللَّهُمَّ اغْفِرْ لِي ذَنْبِي كُلَّهُ، دِقَّهُ وَجِلَّهُ، وَأَوَّلَهُ وَآخِرَهُ، وَعَلَانِيَتَهُ وَسِرَّهُ",
      latin: "Allāhummaghfir lī dzanbī kullah, diqqahū wa jillah, wa awwalahū wa ākhirah, wa ‘alāniyatahū wa sirrah.",
      arti: "Ya Allah, ampunilah seluruh dosaku, yang kecil maupun yang besar, yang awal maupun yang akhir, yang terang-terangan maupun yang tersembunyi.",
      source: "HR. Muslim no. 483, dari Abu Hurairah"
    },
    {
      id: "hamm-hazan",
      title: "Berlindung dari Gelisah, Sedih & Lilitan Utang",
      ar: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْجُبْنِ وَالْبُخْلِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ",
      latin: "Allāhumma innī a‘ūdzu bika minal-hammi wal-ḥazan, wal-‘ajzi wal-kasal, wal-jubni wal-bukhl, wa ḍala‘id-dain, wa ghalabatir-rijāl.",
      arti: "Ya Allah, aku berlindung kepada-Mu dari rasa gelisah dan sedih, dari lemah dan malas, dari sifat pengecut dan kikir, dari lilitan utang dan penindasan orang.",
      source: "HR. Al-Bukhari no. 6369, dari Anas bin Malik"
    },
    {
      id: "ashlih",
      title: "Perbaikan Agama, Dunia & Akhirat",
      ar: "اللَّهُمَّ أَصْلِحْ لِي دِينِيَ الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِي الَّتِي فِيهَا مَعَادِي، وَاجْعَلِ الْحَيَاةَ زِيَادَةً لِي فِي كُلِّ خَيْرٍ، وَاجْعَلِ الْمَوْتَ رَاحَةً لِي مِنْ كُلِّ شَرٍّ",
      latin: "Allāhumma aṣliḥ lī dīniyal-ladzī huwa ‘iṣmatu amrī, wa aṣliḥ lī dunyāyal-latī fīhā ma‘āsyī, wa aṣliḥ lī ākhiratil-latī fīhā ma‘ādī, waj‘alil-ḥayāta ziyādatan lī fī kulli khair, waj‘alil-mauta rāḥatan lī min kulli syarr.",
      arti: "Ya Allah, perbaikilah agamaku yang merupakan penjaga urusanku, perbaikilah duniaku yang menjadi tempat hidupku, perbaikilah akhiratku yang menjadi tempat kembaliku. Jadikanlah hidup ini sebagai tambahan bagiku dalam setiap kebaikan, dan jadikanlah kematian sebagai istirahat bagiku dari segala keburukan.",
      source: "HR. Muslim no. 2720, dari Abu Hurairah"
    },
    {
      id: "huda",
      title: "Petunjuk, Takwa, Kesucian & Kecukupan",
      ar: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى، وَالتُّقَى، وَالْعَفَافَ، وَالْغِنَى",
      latin: "Allāhumma innī as’alukal-hudā, wat-tuqā, wal-‘afāfa, wal-ghinā.",
      arti: "Ya Allah, aku memohon kepada-Mu petunjuk, ketakwaan, kesucian diri, dan kecukupan.",
      source: "HR. Muslim no. 2721, dari Ibnu Mas'ud"
    },
    {
      id: "ilmin-la-yanfa",
      title: "Kesucian Jiwa & Berlindung dari Ilmu Tak Bermanfaat",
      ar: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْعَجْزِ وَالْكَسَلِ، وَالْجُبْنِ وَالْبُخْلِ، وَالْهَرَمِ وَعَذَابِ الْقَبْرِ. اللَّهُمَّ آتِ نَفْسِي تَقْوَاهَا، وَزَكِّهَا أَنْتَ خَيْرُ مَنْ زَكَّاهَا، أَنْتَ وَلِيُّهَا وَمَوْلَاهَا. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عِلْمٍ لَا يَنْفَعُ، وَمِنْ قَلْبٍ لَا يَخْشَعُ، وَمِنْ نَفْسٍ لَا تَشْبَعُ، وَمِنْ دَعْوَةٍ لَا يُسْتَجَابُ لَهَا",
      latin: "Allāhumma innī a‘ūdzu bika minal-‘ajzi wal-kasal, wal-jubni wal-bukhl, wal-harami wa ‘adzābil-qabr. Allāhumma āti nafsī taqwāhā, wa zakkihā anta khairu man zakkāhā, anta waliyyuhā wa maulāhā. Allāhumma innī a‘ūdzu bika min ‘ilmin lā yanfa‘, wa min qalbin lā yakhsya‘, wa min nafsin lā tasyba‘, wa min da‘watin lā yustajābu lahā.",
      arti: "Ya Allah, aku berlindung kepada-Mu dari lemah dan malas, pengecut dan kikir, pikun dan siksa kubur. Ya Allah, berikanlah ketakwaan pada jiwaku dan sucikanlah ia, Engkaulah sebaik-baik yang menyucikannya, Engkaulah Pelindung dan Penguasanya. Ya Allah, aku berlindung kepada-Mu dari ilmu yang tidak bermanfaat, hati yang tidak khusyuk, jiwa yang tidak pernah puas, dan doa yang tidak dikabulkan.",
      source: "HR. Muslim no. 2722, dari Zaid bin Arqam"
    },
    {
      id: "qunut",
      title: "Doa Petunjuk & Penjagaan",
      ar: "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ، وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ، وَلَا يَعِزُّ مَنْ عَادَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ",
      latin: "Allāhummahdinī fīman hadait, wa ‘āfinī fīman ‘āfait, wa tawallanī fīman tawallait, wa bārik lī fīmā a‘ṭait, wa qinī syarra mā qaḍait, fa innaka taqḍī wa lā yuqḍā ‘alaik, wa innahū lā yadzillu man wālait, wa lā ya‘izzu man ‘ādait, tabārakta rabbanā wa ta‘ālait.",
      arti: "Ya Allah, berilah aku petunjuk bersama orang-orang yang Engkau beri petunjuk, berilah aku keselamatan bersama orang-orang yang Engkau beri keselamatan, uruslah aku bersama orang-orang yang Engkau urus, berkahilah apa yang Engkau berikan kepadaku, lindungilah aku dari keburukan takdir-Mu. Sesungguhnya Engkau yang memutuskan dan tidak ada yang memutuskan atas-Mu. Tidak akan hina orang yang Engkau bela, dan tidak akan mulia orang yang Engkau musuhi. Maha Suci Engkau wahai Rabb kami dan Maha Tinggi.",
      source: "HR. Abu Dawud no. 1425, At-Tirmidzi no. 464 & Ahmad no. 1718, dari Al-Hasan bin Ali"
    },
    {
      id: "afiyah",
      title: "Memohon Maaf & Keselamatan",
      ar: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ. اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي. اللَّهُمَّ اسْتُرْ عَوْرَاتِي، وَآمِنْ رَوْعَاتِي. اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ، وَمِنْ خَلْفِي، وَعَنْ يَمِينِي، وَعَنْ شِمَالِي، وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي",
      latin: "Allāhumma innī as’alukal-‘afwa wal-‘āfiyata fid-dunyā wal-ākhirah. Allāhumma innī as’alukal-‘afwa wal-‘āfiyata fī dīnī wa dunyāya wa ahlī wa mālī. Allāhummastur ‘aurātī, wa āmin rau‘ātī. Allāhummaḥfaẓnī min baini yadayya, wa min khalfī, wa ‘an yamīnī, wa ‘an syimālī, wa min fauqī, wa a‘ūdzu bi‘aẓamatika an ughtāla min taḥtī.",
      arti: "Ya Allah, aku memohon kepada-Mu maaf dan keselamatan di dunia dan akhirat. Ya Allah, aku memohon maaf dan keselamatan dalam agamaku, duniaku, keluargaku, dan hartaku. Ya Allah, tutupilah auratku (aib-aibku) dan tenteramkanlah rasa takutku. Ya Allah, jagalah aku dari depan, belakang, kanan, kiri, dan atasku. Aku berlindung dengan keagungan-Mu agar tidak dibinasakan dari bawahku.",
      source: "HR. Abu Dawud no. 5074 & Ibnu Majah no. 3871, dari Ibnu Umar (shahih)"
    },
    {
      id: "musharrif",
      title: "Keteguhan Hati",
      ar: "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ. اللَّهُمَّ مُصَرِّفَ الْقُلُوبِ صَرِّفْ قُلُوبَنَا عَلَى طَاعَتِكَ",
      latin: "Yā muqallibal-qulūb tsabbit qalbī ‘alā dīnik. Allāhumma muṣarrifal-qulūb ṣarrif qulūbanā ‘alā ṭā‘atik.",
      arti: "Wahai Dzat yang membolak-balikkan hati, teguhkanlah hatiku di atas agama-Mu. Ya Allah, Dzat yang mengarahkan hati, arahkanlah hati kami untuk taat kepada-Mu.",
      source: "HR. At-Tirmidzi no. 2140 dari Anas (shahih); HR. Muslim no. 2654 dari Abdullah bin Amr"
    },
    {
      id: "zawal",
      title: "Berlindung dari Hilangnya Nikmat",
      ar: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ زَوَالِ نِعْمَتِكَ، وَتَحَوُّلِ عَافِيَتِكَ، وَفُجَاءَةِ نِقْمَتِكَ، وَجَمِيعِ سَخَطِكَ",
      latin: "Allāhumma innī a‘ūdzu bika min zawāli ni‘matik, wa taḥawwuli ‘āfiyatik, wa fujā’ati niqmatik, wa jamī‘i sakhaṭik.",
      arti: "Ya Allah, aku berlindung kepada-Mu dari hilangnya nikmat-Mu, berubahnya keselamatan dari-Mu, datangnya siksa-Mu secara tiba-tiba, dan dari segala kemurkaan-Mu.",
      source: "HR. Muslim no. 2739, dari Abdullah bin Umar"
    },
    {
      id: "syarri-ma-amiltu",
      title: "Berlindung dari Keburukan Amal",
      ar: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ شَرِّ مَا عَمِلْتُ، وَمِنْ شَرِّ مَا لَمْ أَعْمَلْ",
      latin: "Allāhumma innī a‘ūdzu bika min syarri mā ‘amiltu, wa min syarri mā lam a‘mal.",
      arti: "Ya Allah, aku berlindung kepada-Mu dari keburukan apa yang telah aku kerjakan dan dari keburukan apa yang belum aku kerjakan.",
      source: "HR. Muslim no. 2716, dari Aisyah"
    },
    {
      id: "jahdil-bala",
      title: "Berlindung dari Musibah Berat",
      ar: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ جَهْدِ الْبَلَاءِ، وَدَرَكِ الشَّقَاءِ، وَسُوءِ الْقَضَاءِ، وَشَمَاتَةِ الْأَعْدَاءِ",
      latin: "Allāhumma innī a‘ūdzu bika min jahdil-balā’, wa darakisy-syaqā’, wa sū’il-qaḍā’, wa syamātatil-a‘dā’.",
      arti: "Ya Allah, aku berlindung kepada-Mu dari beratnya musibah, datangnya kesengsaraan, buruknya takdir, dan kegembiraan musuh atas penderitaan (kami).",
      source: "HR. Al-Bukhari no. 6347 & Muslim no. 2707, dari Abu Hurairah"
    },
    {
      id: "kifayah",
      title: "Kecukupan Rezeki yang Halal",
      ar: "اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ",
      latin: "Allāhummakfinī biḥalālika ‘an ḥarāmik, wa aghninī bifaḍlika ‘amman siwāk.",
      arti: "Ya Allah, cukupkanlah aku dengan yang halal dari-Mu sehingga tidak butuh yang haram, dan cukupkanlah aku dengan karunia-Mu sehingga tidak butuh kepada selain-Mu.",
      source: "HR. At-Tirmidzi no. 3563, dari Ali bin Abi Thalib (hasan)"
    },
    {
      id: "afini",
      title: "Kesehatan Badan, Pendengaran & Penglihatan",
      ar: "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ",
      latin: "Allāhumma ‘āfinī fī badanī, Allāhumma ‘āfinī fī sam‘ī, Allāhumma ‘āfinī fī baṣarī, lā ilāha illā ant. Allāhumma innī a‘ūdzu bika minal-kufri wal-faqr, Allāhumma innī a‘ūdzu bika min ‘adzābil-qabr, lā ilāha illā ant.",
      arti: "Ya Allah, sehatkanlah badanku. Ya Allah, sehatkanlah pendengaranku. Ya Allah, sehatkanlah penglihatanku. Tiada sesembahan yang berhak disembah selain Engkau. Ya Allah, aku berlindung kepada-Mu dari kekufuran dan kefakiran. Ya Allah, aku berlindung kepada-Mu dari siksa kubur. Tiada sesembahan yang berhak disembah selain Engkau.",
      source: "HR. Abu Dawud no. 5090, dari Abu Bakrah (hasan)"
    },
    {
      id: "la-tuzigh",
      title: "Doa Al-Qur'an: Jangan Sesatkan Hati Kami",
      ar: "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً ۚ إِنَّكَ أَنْتَ الْوَهَّابُ",
      latin: "Rabbanā lā tuzigh qulūbanā ba‘da idz hadaitanā wa hab lanā min ladunka raḥmah, innaka antal-wahhāb.",
      arti: "Wahai Rabb kami, janganlah Engkau condongkan hati kami kepada kesesatan setelah Engkau beri kami petunjuk, dan karuniakanlah kepada kami rahmat dari sisi-Mu. Sesungguhnya Engkaulah Maha Pemberi.",
      source: "QS. Ali 'Imran: 8"
    },
    {
      id: "jannah",
      title: "Memohon Surga, Berlindung dari Neraka",
      ar: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْجَنَّةَ، وَأَعُوذُ بِكَ مِنَ النَّارِ",
      latin: "Allāhumma innī as’alukal-jannah, wa a‘ūdzu bika minan-nār.",
      arti: "Ya Allah, aku memohon surga kepada-Mu dan aku berlindung kepada-Mu dari neraka.",
      source: "HR. Abu Dawud no. 792, dari sebagian sahabat Nabi ﷺ (shahih)"
    }
  ],

  /* ---------- AMALAN SESUAI HADITS NABI ---------- */
  amalan: [
    { title: "Mandi sebelum ihram", desc: "Mandi seperti mandi junub sebelum berihram, termasuk bagi wanita haid/nifas.", source: "HR. At-Tirmidzi no. 830 (Zaid bin Tsabit); HR. Muslim no. 1209 (Asma' binti 'Umais)" },
    { title: "Merapikan diri sebelum ihram", desc: "Memotong kuku, mencukur bulu kemaluan, mencabut bulu ketiak, merapikan kumis (laki-laki membiarkan jenggot).", source: "HR. Al-Bukhari no. 5889 & Muslim no. 257 (perkara fitrah)" },
    { title: "Memakai wewangian di badan", desc: "Khusus laki-laki, di badan sebelum niat ihram — bukan pada kain ihram.", source: "HR. Al-Bukhari no. 1539 & Muslim no. 1189, dari Aisyah" },
    { title: "Ihram dengan kain putih & sandal", desc: "Laki-laki memakai izar dan rida' (sebaiknya putih bersih) serta sandal.", source: "HR. Ahmad no. 4899 dari Ibnu Umar; HR. Abu Dawud no. 4061 (anjuran pakaian putih)" },
    { title: "Memperbanyak talbiyah", desc: "Laki-laki mengeraskan suara talbiyah sejak ihram hingga mulai tawaf; wanita cukup lirih.", source: "HR. Abu Dawud no. 1814 & At-Tirmidzi no. 829, dari As-Sa'ib bin Khallad" },
    { title: "Idhthiba' saat tawaf (laki-laki)", desc: "Membuka bahu kanan dengan meletakkan kain di bawah ketiak kanan, hanya selama tawaf umroh. Ditutup kembali saat shalat.", source: "HR. Abu Dawud no. 1883 & 1884, dari Ibnu Abbas dan Ya'la bin Umayyah" },
    { title: "Raml (berlari kecil) 3 putaran pertama", desc: "Laki-laki berjalan cepat dengan langkah pendek pada putaran 1–3 tawaf, bila memungkinkan tanpa menyakiti orang lain.", source: "HR. Al-Bukhari no. 1604 & Muslim no. 1262, dari Ibnu Umar" },
    { title: "Istilam Hajar Aswad & Rukun Yamani", desc: "Mencium/mengusap Hajar Aswad atau berisyarat bila sulit; mengusap Rukun Yamani bila mudah.", source: "HR. Al-Bukhari no. 1597, 1606 & Muslim no. 1267, 1270" },
    { title: "Shalat 2 rakaat di belakang Maqam Ibrahim", desc: "Rakaat pertama Al-Kafirun, kedua Al-Ikhlas. Boleh di bagian mana saja dari masjid bila padat.", source: "HR. Muslim no. 1218, dari Jabir" },
    { title: "Minum air Zamzam", desc: "Minum sepuasnya dan berdoa dengan kebaikan dunia & akhirat.", source: "HR. Muslim no. 1218; HR. Ibnu Majah no. 3062" },
    { title: "Kembali ke Hajar Aswad sebelum sa'i", desc: "Beristilam ke Hajar Aswad (bila mudah) sebelum menuju Shafa.", source: "HR. Muslim no. 1218, dari Jabir" },
    { title: "Berdoa di Shafa & Marwah", desc: "Naik ke bukit, menghadap kiblat, mengangkat tangan, berzikir dan berdoa 3 kali.", source: "HR. Muslim no. 1218, dari Jabir" },
    { title: "Berlari kecil di antara lampu hijau", desc: "Khusus laki-laki, di antara dua tanda hijau ketika sa'i.", source: "HR. Muslim no. 1218; HR. An-Nasa'i no. 2980" },
    { title: "Mencukur gundul bagi laki-laki", desc: "Lebih utama daripada memendekkan; Nabi ﷺ mendoakan rahmat untuk yang menggundul 3 kali.", source: "HR. Al-Bukhari no. 1727 & Muslim no. 1301, dari Ibnu Umar" },
    { title: "Memperbanyak shalat di Masjidil Haram", desc: "Shalat di Masjidil Haram lebih utama dari 100.000 shalat di masjid lainnya.", source: "HR. Ibnu Majah no. 1406 & Ahmad no. 14694, dari Jabir (shahih)" },
    { title: "Shalat di Masjid Nabawi & Raudhah", desc: "Shalat di Masjid Nabawi lebih baik dari 1.000 shalat di masjid lain, kecuali Masjidil Haram. Antara rumah dan mimbar beliau adalah taman surga.", source: "HR. Al-Bukhari no. 1190 & 1196, dari Abu Hurairah" },
    { title: "Shalat di Masjid Quba", desc: "Berwudhu di rumah/hotel lalu shalat di Masjid Quba pahalanya seperti umroh.", source: "HR. Ibnu Majah no. 1412 & An-Nasa'i no. 699, dari Sahl bin Hunaif (shahih)" },
    { title: "Menjaga lisan & akhlak", desc: "Tidak berkata kotor, berbuat fasik, atau berbantah-bantahan; bersabar dan saling membantu sesama jamaah.", source: "QS. Al-Baqarah: 197" }
  ],

  /* ---------- LARANGAN ---------- */
  larangan: [
    {
      group: "Larangan bagi laki-laki saat ihram",
      items: [
        { title: "Memakai pakaian berjahit yang membentuk tubuh", desc: "Seperti baju, kaos, celana, jubah, peci, sorban, kaos kaki dan khuff (sepatu yang menutup mata kaki). Bila tidak mendapat kain ihram atau sandal, boleh memakai celana/khuff.", source: "HR. Al-Bukhari no. 1542 & Muslim no. 1177, dari Ibnu Umar" },
        { title: "Menutup kepala dengan sesuatu yang menempel", desc: "Seperti peci, topi, sorban, atau kain ihram. Berteduh dengan payung, tenda, atau atap kendaraan dibolehkan.", source: "HR. Al-Bukhari no. 1542; HR. Muslim no. 1298 (berteduh)" }
      ]
    },
    {
      group: "Larangan bagi wanita saat ihram",
      items: [
        { title: "Memakai niqab/cadar dan sarung tangan", desc: "Wajah dan telapak tangan dibiarkan terbuka. Namun bila berpapasan dengan laki-laki asing, wanita boleh menjulurkan kerudung untuk menutup wajahnya.", source: "HR. Al-Bukhari no. 1838 dari Ibnu Umar; HR. Abu Dawud no. 1833 dari Aisyah" }
      ]
    },
    {
      group: "Larangan bagi laki-laki & wanita saat ihram",
      items: [
        { title: "Mencukur/mencabut rambut", desc: "Termasuk rambut di seluruh badan. Rambut yang rontok tanpa sengaja (misal saat mandi/menggaruk) tidak mengapa.", source: "QS. Al-Baqarah: 196" },
        { title: "Memotong kuku", desc: "Diqiyaskan dengan mencukur rambut menurut kesepakatan ulama. Kuku yang patah dan mengganggu boleh dibuang.", source: "Ijma' ulama (Ibnul Mundzir, Al-Ijma')" },
        { title: "Memakai wewangian setelah niat ihram", desc: "Pada badan, pakaian, makanan, atau minuman. Bekas wewangian di badan sebelum ihram tidak mengapa.", source: "HR. Al-Bukhari no. 1542 & Muslim no. 1206" },
        { title: "Berburu hewan darat", desc: "Termasuk membantu atau menunjukkan hewan buruan. Hewan laut dan hewan ternak tidak termasuk.", source: "QS. Al-Ma'idah: 95–96" },
        { title: "Akad nikah dan melamar", desc: "Orang yang berihram tidak boleh menikah, menikahkan, atau melamar.", source: "HR. Muslim no. 1409, dari Utsman bin Affan" },
        { title: "Jima' dan pendahuluannya", desc: "Berhubungan suami istri, bercumbu dengan syahwat. Jima' sebelum tahallul membatalkan umroh.", source: "QS. Al-Baqarah: 197" },
        { title: "Rafats, fusuq & jidal", desc: "Berkata kotor/porno, berbuat maksiat, dan berbantah-bantahan yang tidak bermanfaat.", source: "QS. Al-Baqarah: 197" }
      ]
    },
    {
      group: "Larangan di Tanah Haram (berihram maupun tidak)",
      items: [
        { title: "Memotong pohon & mencabut tumbuhan liar", desc: "Tumbuhan yang tumbuh sendiri di Tanah Haram Makkah tidak boleh dipotong (kecuali idzkhir).", source: "HR. Al-Bukhari no. 1587 & Muslim no. 1353, dari Ibnu Abbas" },
        { title: "Berburu & mengusir hewan buruan", desc: "Dilarang membunuh maupun mengusir hewan buruan di Tanah Haram.", source: "HR. Al-Bukhari no. 1587 & Muslim no. 1353" },
        { title: "Mengambil barang temuan (luqathah)", desc: "Tidak boleh dipungut kecuali untuk diumumkan/diserahkan kepada petugas.", source: "HR. Al-Bukhari no. 112 & Muslim no. 1355, dari Abu Hurairah" },
        { title: "Menyakiti jamaah lain", desc: "Berdesakan, mendorong, atau menyakiti orang lain demi mengejar amalan yang dianjurkan (seperti mencium Hajar Aswad) bertentangan dengan tujuan ibadah.", source: "QS. Al-Ahzab: 58; HR. Ahmad no. 190 (nasihat Nabi ﷺ kepada Umar)" }
      ]
    }
  ],

  /* ---------- YANG DIBOLEHKAN ---------- */
  boleh: [
    "Memakai jam tangan, kacamata, cincin, ikat pinggang/tas pinggang, dan sandal.",
    "Berteduh di bawah payung, tenda, atau atap kendaraan; membawa barang di atas kepala.",
    "Mandi, membasahi kepala, dan mengganti/mencuci kain ihram.",
    "Membalut luka dengan perban dan memakai obat yang tidak mengandung wewangian.",
    "Orang yang melanggar karena lupa atau tidak tahu hukumnya tidak terkena denda; segera hentikan begitu ingat/tahu."
  ]
};

/* ---------- TEMPAT PENTING & SEJARAHNYA (Makkah & Madinah) ---------- */
CONTENT.tempat = {
  Makkah: [
    {
      name: "Masjidil Haram & Ka'bah", icon: "🕋", lat: 21.4225, lng: 39.8262,
      history: "Ka'bah adalah rumah ibadah pertama yang dibangun untuk manusia. Pondasinya ditinggikan oleh Nabi Ibrahim dan putranya Nabi Ismail 'alaihimas salam atas perintah Allah. Ka'bah pernah direnovasi kaum Quraisy ketika Nabi ﷺ berusia 35 tahun, dan beliau sendiri yang meletakkan Hajar Aswad ke tempatnya sehingga perselisihan antar kabilah terhindarkan. Setelah Fathu Makkah (8 H), Nabi ﷺ membersihkan Ka'bah dari 360 berhala.",
      virtue: "Shalat di Masjidil Haram lebih utama dari 100.000 shalat di masjid lainnya.",
      dalil: "QS. Ali 'Imran: 96; QS. Al-Baqarah: 127; HR. Ibnu Majah no. 1406"
    },
    {
      name: "Hajar Aswad", icon: "⚫", lat: 21.42245, lng: 39.82625,
      history: "Batu hitam di sudut tenggara Ka'bah, titik awal dan akhir setiap putaran tawaf. Umar bin Al-Khaththab berkata ketika menciumnya: «Aku tahu engkau hanyalah batu yang tidak memberi mudarat dan manfaat. Seandainya aku tidak melihat Nabi ﷺ menciummu, aku tidak akan menciummu.»",
      virtue: "Disyariatkan mencium, mengusap, atau berisyarat kepadanya saat tawaf — tanpa berdesakan dan menyakiti orang lain.",
      dalil: "HR. Al-Bukhari no. 1597 & Muslim no. 1270"
    },
    {
      name: "Maqam Ibrahim", icon: "👣", lat: 21.42263, lng: 39.82633,
      history: "Batu tempat Nabi Ibrahim berpijak ketika meninggikan dinding Ka'bah; bekas telapak kakinya masih terlihat. Kini berada dalam kubah kaca berlapis emas di depan pintu Ka'bah.",
      virtue: "Dianjurkan shalat dua rakaat di belakangnya setelah tawaf, sebagaimana perintah Allah.",
      dalil: "QS. Al-Baqarah: 125; HR. Muslim no. 1218"
    },
    {
      name: "Hijr Ismail (Hathim)", icon: "🌙", lat: 21.42275, lng: 39.82610,
      history: "Area setengah lingkaran berpagar rendah di sisi utara Ka'bah. Sebagiannya termasuk bagian Ka'bah yang tidak ikut dibangun kembali oleh Quraisy karena kekurangan dana yang halal.",
      virtue: "Shalat di dalamnya sama dengan shalat di dalam Ka'bah. Tawaf harus di luarnya.",
      dalil: "HR. Al-Bukhari no. 1584 & Muslim no. 1333; HR. Abu Dawud no. 2028 (shahih)"
    },
    {
      name: "Multazam", icon: "🤲", lat: 21.42240, lng: 39.82640,
      history: "Bagian dinding Ka'bah antara Hajar Aswad dan pintu Ka'bah, sekitar dua meter.",
      virtue: "Sebagian sahabat menempelkan dada, wajah, dan tangan di sana sambil berdoa. Lakukan bila longgar, tanpa berdesakan.",
      dalil: "HR. Abu Dawud no. 1899 & Ibnu Majah no. 2962 (dinilai hasan oleh sebagian ulama)"
    },
    {
      name: "Sumur Zamzam", icon: "💧", lat: 21.42215, lng: 39.82665,
      history: "Mata air yang Allah pancarkan untuk Nabi Ismail kecil dan ibunya, Hajar, ketika kehausan di lembah tandus Makkah. Kini sumurnya berada di bawah area tawaf, airnya disalurkan ke seluruh masjid.",
      virtue: "Air terbaik di muka bumi; makanan yang mengenyangkan dan obat bagi penyakit.",
      dalil: "HR. Al-Bukhari no. 3364; HR. Muslim no. 2473; HR. Ath-Thabarani (Shahih al-Jami' 3322)"
    },
    {
      name: "Bukit Shafa & Marwah", icon: "⛰️", lat: 21.42350, lng: 39.82750,
      history: "Dua bukit kecil tempat Hajar berlari bolak-balik tujuh kali mencari air dan pertolongan untuk Ismail. Allah menjadikan perjalanan itu syiar ibadah sa'i. Jaraknya sekitar 400 meter, kini berada di dalam bangunan masjid bertingkat.",
      virtue: "Termasuk syiar-syiar Allah; sa'i di antara keduanya adalah rukun umroh.",
      dalil: "QS. Al-Baqarah: 158; HR. Al-Bukhari no. 3364"
    },
    {
      name: "Jabal Nur & Gua Hira", icon: "🏔️", lat: 21.4576, lng: 39.8590,
      history: "Gunung sekitar 4 km dari Masjidil Haram. Di Gua Hira Nabi ﷺ menyendiri beribadah sebelum kenabian, dan di sanalah wahyu pertama turun: «Iqra' bismi rabbikal-ladzī khalaq».",
      virtue: "Tempat bersejarah, bukan tempat ibadah khusus. Tidak ada tuntunan shalat atau berdoa khusus di sana; mendakinya hanya sebatas ziarah sejarah.",
      dalil: "QS. Al-'Alaq: 1–5; HR. Al-Bukhari no. 3"
    },
    {
      name: "Jabal Tsur", icon: "🪨", lat: 21.3778, lng: 39.8497,
      history: "Gunung di selatan Makkah. Nabi ﷺ dan Abu Bakar bersembunyi tiga malam di guanya ketika hijrah ke Madinah. Saat kaum musyrikin berada di mulut gua, Nabi ﷺ menenangkan Abu Bakar: «Jangan bersedih, sesungguhnya Allah bersama kita.»",
      virtue: "Tempat bersejarah, tidak ada ibadah khusus di sana.",
      dalil: "QS. At-Taubah: 40; HR. Al-Bukhari no. 3653"
    },
    {
      name: "Padang Arafah & Jabal Rahmah", icon: "🏜️", lat: 21.3549, lng: 39.9841,
      history: "Tempat wukuf, puncak ibadah haji pada 9 Dzulhijjah. Di sini Nabi ﷺ menyampaikan khutbah haji wada' dan turun ayat penyempurnaan agama.",
      virtue: "Bagi jamaah umroh hanya ziarah sejarah. Tidak ada tuntunan memanjat Jabal Rahmah atau berdoa khusus di atasnya.",
      dalil: "QS. Al-Ma'idah: 3; HR. Muslim no. 1218; HR. At-Tirmidzi no. 889 (Al-hajju 'Arafah)"
    },
    {
      name: "Mina & Muzdalifah", icon: "⛺", lat: 21.4133, lng: 39.8933,
      history: "Lembah antara Makkah dan Arafah, tempat bermalam dan melempar jumrah saat haji. Di Mina Nabi Ibrahim diuji dengan perintah menyembelih Ismail. Muzdalifah adalah tempat bermalam setelah wukuf.",
      virtue: "Syiar haji; bagi jamaah umroh dikunjungi sebagai ziarah sejarah (city tour).",
      dalil: "QS. Al-Baqarah: 198 & 203; QS. Ash-Shaffat: 102–107"
    },
    {
      name: "Masjid Aisyah (Tan'im)", icon: "🕌", lat: 21.4672, lng: 39.7820,
      history: "Batas Tanah Haram terdekat dari Masjidil Haram (± 7,5 km). Nabi ﷺ memerintahkan Abdurrahman bin Abi Bakr mengantar Aisyah ke Tan'im untuk berihram umroh setelah haji.",
      virtue: "Miqat bagi penduduk atau orang yang sudah berada di Makkah dan ingin berumroh. Para ulama berbeda pendapat tentang anjuran mengulang-ulang umroh dari sini.",
      dalil: "HR. Al-Bukhari no. 1556 & Muslim no. 1211"
    }
  ],
  Madinah: [
    {
      name: "Masjid Nabawi", icon: "🕌", lat: 24.4672, lng: 39.6111,
      history: "Dibangun Nabi ﷺ bersama para sahabat setibanya hijrah di Madinah (1 H) di atas tanah milik dua anak yatim yang dibeli beliau. Awalnya berdinding bata tanah, bertiang batang kurma, dan beratap pelepah kurma. Kini menjadi salah satu masjid terbesar di dunia.",
      virtue: "Shalat di dalamnya lebih baik dari 1.000 shalat di masjid lain kecuali Masjidil Haram. Salah satu dari tiga masjid yang boleh dituju dengan safar ibadah.",
      dalil: "HR. Al-Bukhari no. 1190 & 1189; HR. Muslim no. 1394 & 1397"
    },
    {
      name: "Raudhah", icon: "🟩", lat: 24.46713, lng: 39.61125,
      history: "Area antara rumah (kini makam) Nabi ﷺ dan mimbar beliau, ditandai karpet hijau. Masuknya kini diatur dengan izin/jadwal melalui aplikasi resmi Nusuk.",
      virtue: "«Antara rumahku dan mimbarku adalah salah satu taman dari taman-taman surga.» Perbanyak shalat dan doa di sana dengan tertib.",
      dalil: "HR. Al-Bukhari no. 1196 & Muslim no. 1391"
    },
    {
      name: "Makam Nabi ﷺ, Abu Bakar & Umar", icon: "🤍", lat: 24.46726, lng: 39.61147,
      history: "Nabi ﷺ wafat pada Rabi'ul Awwal 11 H dan dimakamkan di kamar Aisyah, tempat beliau wafat. Kemudian Abu Bakar dan Umar dimakamkan di sisi beliau.",
      virtue: "Tuntunan: ucapkan salam «Assalāmu ‘alaika yā Rasūlallāh», lalu salam kepada Abu Bakar dan Umar, dengan suara pelan dan sopan. Berdoa menghadap kiblat, bukan menghadap kubur; tidak mengusap dinding/pagar.",
      dalil: "HR. Abu Dawud no. 2041 (shalawat & salam sampai kepada beliau); praktik Ibnu Umar – Muwaththa' Malik"
    },
    {
      name: "Pemakaman Baqi' (Baqi'ul Gharqad)", icon: "🪦", lat: 24.4673, lng: 39.6164,
      history: "Pemakaman utama Madinah sejak masa Nabi ﷺ, di sisi timur Masjid Nabawi. Di sini dimakamkan ribuan sahabat, di antaranya Utsman bin Affan, istri-istri Nabi ﷺ (kecuali Khadijah dan Maimunah), putri beliau Fathimah, dan putra beliau Ibrahim.",
      virtue: "Nabi ﷺ sering menziarahinya dan mendoakan penghuninya. Bacalah doa ziarah kubur: «Assalāmu ‘alaikum dāra qaumin mu’minīn…».",
      dalil: "HR. Muslim no. 974 & 975"
    },
    {
      name: "Masjid Quba", icon: "🕌", lat: 24.4393, lng: 39.6173,
      history: "Masjid pertama dalam Islam, dibangun Nabi ﷺ saat singgah di Quba dalam perjalanan hijrah sebelum memasuki Madinah. Nabi ﷺ biasa mendatanginya setiap hari Sabtu, berjalan kaki atau berkendara.",
      virtue: "Siapa berwudhu di rumahnya lalu shalat di Masjid Quba, pahalanya seperti umroh.",
      dalil: "QS. At-Taubah: 108; HR. Al-Bukhari no. 1193; HR. Ibnu Majah no. 1412 (shahih)"
    },
    {
      name: "Jabal Uhud & Makam Syuhada", icon: "⛰️", lat: 24.5016, lng: 39.6122,
      history: "Lokasi Perang Uhud (3 H). Kaum muslimin semula unggul, namun pasukan pemanah meninggalkan pos di Jabal Rumat sehingga keadaan berbalik. 70 sahabat gugur syahid, di antaranya paman Nabi ﷺ, Hamzah bin Abdil Muthalib, yang dimakamkan di kaki bukit ini.",
      virtue: "«Uhud adalah gunung yang mencintai kita dan kita mencintainya.» Dianjurkan menziarahi dan mendoakan para syuhada.",
      dalil: "QS. Ali 'Imran: 121–175; HR. Al-Bukhari no. 4083 & Muslim no. 1365"
    },
    {
      name: "Masjid Qiblatain", icon: "🧭", lat: 24.4842, lng: 39.5791,
      history: "Masjid dua kiblat. Di sinilah, menurut riwayat sejarah, sebagian sahabat sedang shalat menghadap Baitul Maqdis lalu berpindah menghadap Ka'bah di tengah shalat ketika turun perintah perubahan kiblat (2 H).",
      virtue: "Tempat bersejarah; tidak ada keutamaan shalat khusus selain sebagai masjid pada umumnya.",
      dalil: "QS. Al-Baqarah: 144; HR. Al-Bukhari no. 403 & Muslim no. 526 (kisah perpindahan kiblat)"
    },
    {
      name: "Khandaq & Masjid Sab'ah", icon: "🛡️", lat: 24.4802, lng: 39.5965,
      history: "Lokasi Perang Khandaq/Ahzab (5 H). Atas usulan Salman Al-Farisi, kaum muslimin menggali parit di utara Madinah untuk menahan pasukan sekutu yang berjumlah sekitar 10.000 orang. Allah mengirim angin kencang hingga mereka mundur.",
      virtue: "Tempat bersejarah; masjid-masjid kecil di sana tidak memiliki keutamaan khusus.",
      dalil: "QS. Al-Ahzab: 9–27; HR. Al-Bukhari no. 4101"
    },
    {
      name: "Miqat Dzulhulaifah (Bir Ali)", icon: "🧳", lat: 24.4136, lng: 39.5431,
      history: "Miqat penduduk Madinah dan jamaah yang berangkat umroh dari Madinah, sekitar 10 km dari Masjid Nabawi. Nabi ﷺ berihram dari sini pada haji wada'.",
      virtue: "Tempat memulai ihram (niat umroh) bagi yang datang dari arah Madinah.",
      dalil: "HR. Al-Bukhari no. 1524 & Muslim no. 1181"
    }
  ]
};

/* ---------- PERLENGKAPAN YANG PERLU DIBAWA (checklist) ---------- */
CONTENT.bawaan = {
  "Laki-laki": {
    note: "Baju dan sejenisnya, bila kurang, bisa di-laundry di sana.",
    items: [
      ["Celana panjang berbahan kain", "6–8 buah"], ["Baju koko", "5–6 buah"], ["Peci (dipakai di luar ihram)", "3 buah"],
      ["Masker", "1 lusin"], ["Kain ihram + sabuknya", "1 paket"], ["Kaos yang nyaman", "5–6 buah"],
      ["Pakaian dalam", "Secukupnya"], ["Kacamata hitam", "1 buah"], ["Jaket", "1 buah"], ["Sandal", "1 buah"],
      ["Kaos kaki", "2–3 buah"], ["Obat-obatan (vitamin C, minyak angin, obat radang)", "Secukupnya"],
      ["HP & charger", "1 buah"], ["Colokan steker kaki 3", "1 buah"], ["Powerbank", "1 buah"],
      ["Baterai alkaline A2", "4–6 buah"], ["Al-Qur'an saku", "1 buah"], ["Sajadah", "1 buah"],
      ["Tumbler / botol termos", "1 buah"], ["Buku catatan / alat tulis", "1 buah"], ["Alat mandi lengkap", "1 paket"],
      ["Alat cukur, gunting kuku", "1 buah"], ["Hand sanitizer", "1 botol"], ["Payung lipat", "1 buah"]
    ]
  },
  "Wanita": {
    note: "Gamis atau abaya, kaos, dan sejenisnya, bila kurang, bisa dicuci di sana.",
    items: [
      ["Gamis atau abaya", "6–8 buah"], ["Jilbab lebar", "6–8 buah"], ["Pakaian dalam", "Secukupnya"],
      ["Pakaian tidur", "2 buah"], ["Masker", "1 lusin"], ["Kacamata hitam", "1 buah"], ["Jaket", "1 buah"],
      ["Sandal", "1 buah"], ["Kaos kaki", "2–3 buah"], ["Obat-obatan (vitamin C, minyak angin, obat radang)", "Secukupnya"],
      ["HP & charger", "1 buah"], ["Colokan steker kaki 3", "1 buah"], ["Powerbank", "1 buah"],
      ["Baterai alkaline A2", "4–6 buah"], ["Al-Qur'an saku", "1 buah"], ["Sajadah", "1 buah"],
      ["Tumbler / botol termos", "1 buah"], ["Buku catatan / alat tulis", "1 buah"], ["Alat mandi lengkap", "1 paket"],
      ["Gunting kuku / gunting", "1 buah"], ["Pantyliner", "1 bungkus"], ["Hand sanitizer", "1 botol"], ["Payung lipat", "1 buah"]
    ]
  }
};

/* =====================================================================
   DOA PER TAHAP PERJALANAN UMROH (urut dari rumah sampai pulang)
   Hanya doa yang shahih/hasan beserta rujukannya. Tidak ada doa khusus
   per putaran tawaf/sa'i. Atsar sahabat diberi keterangan jelas.
   ===================================================================== */
const DOA_TAMBAHAN = {
  "keluar-rumah": {
    title: "Doa Keluar Rumah",
    when: "Saat melangkah keluar rumah untuk berangkat",
    ar: "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
    latin: "Bismillāh, tawakkaltu ‘alallāh, wa lā ḥaula wa lā quwwata illā billāh.",
    arti: "Dengan nama Allah, aku bertawakal kepada Allah. Tidak ada daya dan kekuatan kecuali dengan pertolongan Allah.",
    source: "HR. Abu Dawud no. 5095 & At-Tirmidzi no. 3426, dari Anas bin Malik (shahih)"
  },
  "pamit": {
    title: "Pamit kepada Keluarga (diucapkan yang berangkat)",
    when: "Saat berpamitan kepada keluarga/kerabat yang ditinggal",
    ar: "أَسْتَوْدِعُكُمُ اللَّهَ الَّذِي لَا تَضِيعُ وَدَائِعُهُ",
    latin: "Astaudi‘ukumullāhal-ladzī lā taḍī‘u wadā’i‘uh.",
    arti: "Aku titipkan kalian kepada Allah, yang tidak akan menyia-nyiakan titipan-Nya.",
    source: "HR. Ibnu Majah no. 2825 & Ahmad 2/403, dari Abu Hurairah (shahih menurut Al-Albani)"
  },
  "doa-keluarga": {
    title: "Doa Keluarga untuk Jamaah yang Berangkat",
    when: "Diucapkan keluarga/kerabat yang mengantar",
    ar: "أَسْتَوْدِعُ اللَّهَ دِينَكَ، وَأَمَانَتَكَ، وَخَوَاتِيمَ عَمَلِكَ. زَوَّدَكَ اللَّهُ التَّقْوَى، وَغَفَرَ ذَنْبَكَ، وَيَسَّرَ لَكَ الْخَيْرَ حَيْثُمَا كُنْتَ",
    latin: "Astaudi‘ullāha dīnaka, wa amānataka, wa khawātīma ‘amalik. Zawwadakallāhut-taqwā, wa ghafara dzanbaka, wa yassara lakal-khaira ḥaitsumā kunta.",
    arti: "Aku titipkan kepada Allah agamamu, amanahmu, dan penutup amalmu. Semoga Allah membekalimu dengan takwa, mengampuni dosamu, dan memudahkan kebaikan bagimu di mana pun engkau berada.",
    source: "HR. Abu Dawud no. 2600 & At-Tirmidzi no. 3443, dari Ibnu Umar (shahih); HR. At-Tirmidzi no. 3444, dari Anas (hasan)"
  },
  "naik-turun": {
    title: "Takbir Saat Menanjak, Tasbih Saat Menurun",
    when: "Sepanjang perjalanan: jalan naik/pesawat naik → takbir; jalan turun/pesawat turun → tasbih",
    ar: "اللَّهُ أَكْبَرُ ... سُبْحَانَ اللَّهِ",
    latin: "Allāhu akbar (saat naik) ... Subḥānallāh (saat turun).",
    arti: "Allah Maha Besar ... Maha Suci Allah.",
    note: "Jabir berkata: «Kami bila menanjak bertakbir, dan bila menurun bertasbih.»",
    source: "HR. Al-Bukhari no. 2993, dari Jabir bin Abdillah"
  },
  "masuk-kota": {
    title: "Doa Memasuki Kota (Madinah, Makkah, dll.)",
    when: "Saat melihat/akan memasuki kota atau kampung tujuan",
    ar: "اللَّهُمَّ رَبَّ السَّمَاوَاتِ السَّبْعِ وَمَا أَظْلَلْنَ، وَرَبَّ الْأَرَضِينَ السَّبْعِ وَمَا أَقْلَلْنَ، وَرَبَّ الشَّيَاطِينِ وَمَا أَضْلَلْنَ، وَرَبَّ الرِّيَاحِ وَمَا ذَرَيْنَ، أَسْأَلُكَ خَيْرَ هَذِهِ الْقَرْيَةِ وَخَيْرَ أَهْلِهَا وَخَيْرَ مَا فِيهَا، وَأَعُوذُ بِكَ مِنْ شَرِّهَا وَشَرِّ أَهْلِهَا وَشَرِّ مَا فِيهَا",
    latin: "Allāhumma rabbas-samāwātis-sab‘i wa mā aẓlalna, wa rabbal-araḍīnas-sab‘i wa mā aqlalna, wa rabbasy-syayāṭīni wa mā aḍlalna, wa rabbar-riyāḥi wa mā dzaraina. As’aluka khaira hādzihil-qaryati wa khaira ahlihā wa khaira mā fīhā, wa a‘ūdzu bika min syarrihā wa syarri ahlihā wa syarri mā fīhā.",
    arti: "Ya Allah, Rabb tujuh langit dan apa yang dinaunginya, Rabb tujuh bumi dan apa yang dipikulnya, Rabb para setan dan siapa yang mereka sesatkan, Rabb angin dan apa yang diterbangkannya. Aku memohon kepada-Mu kebaikan kota ini, kebaikan penduduknya, dan kebaikan apa yang ada di dalamnya. Aku berlindung kepada-Mu dari keburukannya, keburukan penduduknya, dan keburukan apa yang ada di dalamnya.",
    source: "HR. An-Nasa'i dalam 'Amalul Yaum wal Lailah no. 544 & Ibnu Hibban no. 2709, dari Shuhaib (dinilai hasan oleh Ibnu Hajar & Al-Albani)"
  },
  "shalat-tawaf": {
    title: "Shalat 2 Rakaat Setelah Tawaf",
    when: "Setelah tawaf, di belakang Maqam Ibrahim bila mudah (atau di mana saja di Masjidil Haram)",
    ar: "قُلْ يَا أَيُّهَا الْكَافِرُونَ ... — قُلْ هُوَ اللَّهُ أَحَدٌ ...",
    latin: "Rakaat 1: Al-Fātiḥah + Qul yā ayyuhal-kāfirūn. Rakaat 2: Al-Fātiḥah + Qul huwallāhu aḥad.",
    arti: "Membaca surat Al-Kafirun pada rakaat pertama dan surat Al-Ikhlas pada rakaat kedua.",
    note: "Tidak ada doa khusus yang shahih setelah shalat ini. Boleh berdoa dengan doa kebaikan apa saja, lalu menuju Zamzam.",
    source: "HR. Muslim no. 1218, dari Jabir bin Abdillah (sifat umroh/haji Nabi ﷺ)"
  },
  "tahallul": {
    title: "Tahallul: Mencukur atau Memendekkan Rambut",
    when: "Setelah sa'i selesai di Marwah. Laki-laki mencukur gundul (lebih utama) atau memendekkan; wanita memotong ujung rambut kira-kira seruas jari",
    ar: "اللَّهُمَّ اغْفِرْ لِلْمُحَلِّقِينَ ... وَلِلْمُقَصِّرِينَ",
    latin: "Allāhummaghfir lil-muḥalliqīn ... wa lil-muqaṣṣirīn.",
    arti: "Ya Allah, ampunilah orang-orang yang mencukur rambutnya ... dan juga orang-orang yang memendekkannya.",
    note: "Ini doa Nabi ﷺ untuk jamaah (beliau mengulang untuk yang mencukur 3 kali, lalu untuk yang memendekkan). Tidak ada lafaz doa khusus yang wajib dibaca saat mencukur. Dengan tahallul, selesailah umroh dan larangan ihram pun berakhir.",
    source: "HR. Al-Bukhari no. 1728 & Muslim no. 1302, dari Abu Hurairah"
  },
  "salam-nabi": {
    title: "Salam kepada Nabi ﷺ, Abu Bakar & Umar",
    when: "Di Masjid Nabawi, saat melewati makam Nabi ﷺ dengan tenang dan suara pelan",
    ar: "السَّلَامُ عَلَيْكَ يَا رَسُولَ اللَّهِ، السَّلَامُ عَلَيْكَ يَا أَبَا بَكْرٍ، السَّلَامُ عَلَيْكَ يَا عُمَرُ",
    latin: "Assalāmu ‘alaika yā Rasūlallāh. Assalāmu ‘alaika yā Abā Bakr. Assalāmu ‘alaika yā ‘Umar.",
    arti: "Semoga keselamatan tercurah kepadamu wahai Rasulullah. Semoga keselamatan tercurah kepadamu wahai Abu Bakar. Semoga keselamatan tercurah kepadamu wahai Umar.",
    note: "Ini adalah amalan sahabat Ibnu Umar (beliau mengucapkan «yā abatāh», wahai ayahku, untuk Umar). Berdoa tetap menghadap kiblat, bukan menghadap makam. Perbanyak shalawat kepada Nabi ﷺ.",
    source: "Atsar Ibnu Umar – HR. Malik dalam Al-Muwaththa' no. 456 & Al-Baihaqi 5/245 (shahih)"
  },
  "ziarah-kubur": {
    title: "Doa Ziarah Kubur (Baqi' & Syuhada Uhud)",
    when: "Saat memasuki/melewati pemakaman Baqi', makam syuhada Uhud, atau Ma'la",
    ar: "السَّلَامُ عَلَيْكُمْ أَهْلَ الدِّيَارِ مِنَ الْمُؤْمِنِينَ وَالْمُسْلِمِينَ، وَإِنَّا إِنْ شَاءَ اللَّهُ بِكُمْ لَلَاحِقُونَ، أَسْأَلُ اللَّهَ لَنَا وَلَكُمُ الْعَافِيَةَ",
    latin: "Assalāmu ‘alaikum ahlad-diyāri minal-mu’minīna wal-muslimīn, wa innā in syā’allāhu bikum lalāḥiqūn, as’alullāha lanā wa lakumul-‘āfiyah.",
    arti: "Semoga keselamatan tercurah kepada kalian, wahai penghuni kubur dari kalangan mukminin dan muslimin. Sesungguhnya kami, insya Allah, akan menyusul kalian. Aku memohon kepada Allah keselamatan bagi kami dan bagi kalian.",
    note: "Ziarah kubur untuk mendoakan mayit dan mengingat akhirat. Tidak meminta kepada penghuni kubur, tidak mengusap atau mengambil tanahnya.",
    source: "HR. Muslim no. 975, dari Buraidah; lafaz semisal dari Aisyah untuk Baqi': HR. Muslim no. 974"
  },
  "pulang": {
    title: "Doa Pulang dari Safar",
    when: "Saat perjalanan pulang (setelah doa safar) dan ketika mendekati kampung halaman",
    ar: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، آيِبُونَ تَائِبُونَ عَابِدُونَ سَاجِدُونَ لِرَبِّنَا حَامِدُونَ، صَدَقَ اللَّهُ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ",
    latin: "Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamd, wa huwa ‘alā kulli syai’in qadīr. Āyibūna tā’ibūna ‘ābidūna sājidūna lirabbinā ḥāmidūn. Ṣadaqallāhu wa‘dah, wa naṣara ‘abdah, wa hazamal-aḥzāba waḥdah.",
    arti: "Tidak ada sesembahan yang benar selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu. Kami kembali, bertaubat, beribadah, bersujud, dan memuji Rabb kami. Allah telah menepati janji-Nya, menolong hamba-Nya, dan mengalahkan golongan-golongan musuh sendirian.",
    note: "Nabi ﷺ bertakbir 3 kali di setiap tanjakan, lalu membaca zikir ini. Sesampai di kota, beliau memulai dengan shalat 2 rakaat di masjid (HR. Al-Bukhari no. 3088).",
    source: "HR. Al-Bukhari no. 1797 & Muslim no. 1344, dari Ibnu Umar"
  }
};

/* Urutan tampil & nama tahap */

/* ---------- Doa tambahan v3 (sumber dapat diperiksa) ---------- */
Object.assign(DOA_TAMBAHAN, {
  "pakaian": {
    title: "Saat Memakai Kain Ihram / Pakaian",
    when: "Ketika mengenakan kain ihram atau pakaian baru",
    ar: "الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَذَا الثَّوْبَ وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ",
    latin: "Al-ḥamdu lillāhil-ladzī kasānī hādzats-tsauba wa razaqanīhi min ghairi ḥaulin minnī wa lā quwwah.",
    arti: "Segala puji bagi Allah yang telah memberiku pakaian ini dan menganugerahkannya kepadaku tanpa daya dan kekuatan dariku.",
    source: "HR. Abu Dawud no. 4023, dari Mu'adz bin Anas (hasan)",
    note: "Ini doa umum memakai pakaian, bukan doa khusus ihram. Niat ihram tetap dengan talbiyah di miqat."
  },
  "setelah-adzan": {
    title: "Doa Setelah Adzan",
    when: "Setelah menjawab adzan di Masjidil Haram / Nabawi",
    ar: "اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ",
    latin: "Allāhumma rabba hādzihid-da‘watit-tāmmah, waṣ-ṣalātil-qā’imah, āti Muḥammadanil-wasīlata wal-faḍīlah, wab‘atshu maqāmam maḥmūdanil-ladzī wa‘adtah.",
    arti: "Ya Allah, Rabb pemilik seruan yang sempurna ini dan shalat yang akan didirikan, berilah Muhammad wasilah dan keutamaan, dan bangkitkanlah beliau di kedudukan terpuji yang telah Engkau janjikan.",
    source: "HR. Al-Bukhari no. 614, dari Jabir bin Abdillah",
    note: "Sebelumnya jawablah adzan dengan menirukan ucapan muadzin (HR. Al-Bukhari no. 611 & Muslim no. 385)."
  },
  "zamzam-ibnu-abbas": {
    title: "Doa Ibnu Abbas saat Minum Zamzam",
    when: "Boleh dibaca ketika minum air Zamzam",
    ar: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا وَاسِعًا، وَشِفَاءً مِنْ كُلِّ دَاءٍ",
    latin: "Allāhumma innī as’aluka ‘ilman nāfi‘ā, wa rizqan wāsi‘ā, wa syifā’an min kulli dā’.",
    arti: "Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang luas, dan kesembuhan dari segala penyakit.",
    source: "Atsar Ibnu Abbas – HR. Ad-Daruquthni 2/288 & Al-Hakim 1/473",
    note: "Ini doa sahabat, bukan dari Nabi ﷺ, dan sanadnya diperselisihkan ulama (sebagian melemahkannya). Isinya doa kebaikan umum, jadi boleh dibaca; boleh juga berdoa dengan doa apa saja."
  },
  "adab-minum": {
    title: "Adab Minum (termasuk Air Zamzam)",
    when: "Awal minum membaca basmalah, selesai memuji Allah",
    ar: "بِسْمِ اللَّهِ ... الْحَمْدُ لِلَّهِ",
    latin: "Bismillāh … Al-ḥamdu lillāh.",
    arti: "Dengan nama Allah … Segala puji bagi Allah.",
    source: "Basmalah: HR. Al-Bukhari no. 5376 & Muslim no. 2022; memuji Allah setelah makan/minum: HR. Muslim no. 2734, dari Anas",
    note: "Nabi ﷺ pernah minum Zamzam sambil berdiri (HR. Al-Bukhari no. 1637 & Muslim no. 2027) dan biasa minum dengan tiga kali tarikan napas (HR. Muslim no. 2028)."
  },
  "makan": {
    title: "Doa Sebelum Makan (dan bila lupa)",
    when: "Sebelum makan; bila lupa di awal, baca yang kedua",
    ar: "بِسْمِ اللَّهِ. بِسْمِ اللَّهِ أَوَّلَهُ وَآخِرَهُ",
    latin: "Bismillāh. (Bila lupa:) Bismillāhi awwalahū wa ākhirah.",
    arti: "Dengan nama Allah. (Bila lupa:) Dengan nama Allah di awal dan di akhirnya.",
    source: "HR. Al-Bukhari no. 5376 & Muslim no. 2022; bila lupa: HR. Abu Dawud no. 3767 & At-Tirmidzi no. 1858, dari Aisyah (shahih)"
  },
  "setelah-makan": {
    title: "Doa Setelah Makan",
    when: "Selesai makan",
    ar: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ",
    latin: "Al-ḥamdu lillāhil-ladzī aṭ‘amanī hādzā wa razaqanīhi min ghairi ḥaulin minnī wa lā quwwah.",
    arti: "Segala puji bagi Allah yang telah memberiku makanan ini dan menganugerahkannya kepadaku tanpa daya dan kekuatan dariku.",
    source: "HR. Abu Dawud no. 4023 & At-Tirmidzi no. 3458, dari Mu'adz bin Anas (hasan)"
  },
  "tidur": {
    title: "Doa Sebelum Tidur",
    when: "Saat berbaring hendak tidur",
    ar: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
    latin: "Bismikallāhumma amūtu wa aḥyā.",
    arti: "Dengan nama-Mu ya Allah, aku mati dan aku hidup.",
    source: "HR. Al-Bukhari no. 6324, dari Hudzaifah"
  },
  "bangun": {
    title: "Doa Bangun Tidur",
    when: "Saat bangun tidur",
    ar: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
    latin: "Al-ḥamdu lillāhil-ladzī aḥyānā ba‘da mā amātanā wa ilaihin-nusyūr.",
    arti: "Segala puji bagi Allah yang menghidupkan kami setelah mematikan kami, dan kepada-Nya kami dibangkitkan.",
    source: "HR. Al-Bukhari no. 6312, dari Hudzaifah"
  },
  "masuk-wc": {
    title: "Doa Masuk Kamar Mandi / WC",
    when: "Sebelum masuk, dengan kaki kiri",
    ar: "بِسْمِ اللَّهِ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ",
    latin: "Bismillāh. Allāhumma innī a‘ūdzu bika minal-khubutsi wal-khabā’its.",
    arti: "Dengan nama Allah. Ya Allah, aku berlindung kepada-Mu dari setan laki-laki dan setan perempuan.",
    source: "HR. Al-Bukhari no. 142 & Muslim no. 375, dari Anas; basmalah: HR. At-Tirmidzi no. 606, dari Ali"
  },
  "keluar-wc": {
    title: "Doa Keluar Kamar Mandi / WC",
    when: "Setelah keluar, dengan kaki kanan",
    ar: "غُفْرَانَكَ",
    latin: "Ghufrānak.",
    arti: "Aku memohon ampunan-Mu.",
    source: "HR. Abu Dawud no. 30 & At-Tirmidzi no. 7, dari Aisyah (shahih)"
  },
  "hujan": {
    title: "Ketika Turun Hujan",
    when: "Saat hujan turun",
    ar: "اللَّهُمَّ صَيِّبًا نَافِعًا",
    latin: "Allāhumma ṣayyiban nāfi‘ā.",
    arti: "Ya Allah, jadikanlah hujan ini hujan yang bermanfaat.",
    source: "HR. Al-Bukhari no. 1032, dari Aisyah"
  },
  "sakit-sendiri": {
    title: "Saat Merasa Sakit di Badan",
    when: "Letakkan tangan di bagian yang sakit",
    ar: "بِسْمِ اللَّهِ (٣×) أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ (٧×)",
    latin: "Bismillāh (3x). A‘ūdzu billāhi wa qudratihī min syarri mā ajidu wa uḥādzir (7x).",
    arti: "Dengan nama Allah (3x). Aku berlindung kepada Allah dan kekuasaan-Nya dari keburukan yang aku rasakan dan aku khawatirkan (7x).",
    source: "HR. Muslim no. 2202, dari Utsman bin Abil 'Ash",
    repeat: "Basmalah 3x, doa 7x"
  },
  "doakan-sakit": {
    title: "Mendoakan Teman yang Sakit",
    when: "Saat menjenguk jamaah yang sakit",
    ar: "اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَأْسَ، اشْفِ أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا",
    latin: "Allāhumma rabban-nās, adzhibil-ba’s, isyfi antasy-syāfī, lā syifā’a illā syifā’uk, syifā’an lā yughādiru saqamā.",
    arti: "Ya Allah, Rabb manusia, hilangkanlah penyakit ini. Sembuhkanlah, Engkaulah Yang Maha Menyembuhkan. Tidak ada kesembuhan kecuali kesembuhan dari-Mu, kesembuhan yang tidak menyisakan penyakit.",
    source: "HR. Al-Bukhari no. 5743 & Muslim no. 2191, dari Aisyah"
  },
  "kesulitan": {
    title: "Saat Lelah atau Menghadapi Kesulitan",
    when: "Ketika merasa berat, tersesat, atau kesulitan",
    ar: "يَا حَيُّ يَا قَيُّومُ، بِرَحْمَتِكَ أَسْتَغِيثُ",
    latin: "Yā Ḥayyu yā Qayyūm, biraḥmatika astaghīts.",
    arti: "Wahai Yang Maha Hidup, wahai Yang terus-menerus mengurus makhluk-Nya, dengan rahmat-Mu aku memohon pertolongan.",
    source: "HR. At-Tirmidzi no. 3524, dari Anas (hasan)"
  },
  "hasbunallah": {
    title: "Saat Khawatir atau Takut",
    when: "Ketika cemas, misalnya terpisah dari rombongan",
    ar: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
    latin: "Ḥasbunallāhu wa ni‘mal-wakīl.",
    arti: "Cukuplah Allah bagi kami, dan Dia sebaik-baik pelindung.",
    source: "QS. Ali 'Imran: 173; HR. Al-Bukhari no. 4563, dari Ibnu Abbas",
    note: "Bila terpisah dari rombongan: tetap tenang, buka menu Hotel & Peta untuk titik kumpul, dan hubungi pembimbing/travel."
  }
});

const TAHAP_DOA = [
  ["1. Berangkat dari Rumah", ["keluar-rumah", "pamit", "doa-keluarga", "safar", "naik-turun", "singgah", "masuk-kota"]],
  ["2. Miqat & Ihram", ["pakaian", "niat", "isytirath", "talbiyah"]],
  ["3. Masuk Masjidil Haram", ["masuk-masjid", "lihat-kabah", "setelah-adzan"]],
  ["4. Tawaf", ["hajar-aswad", "rukun-yamani"]],
  ["5. Setelah Tawaf", ["maqam", "shalat-tawaf", "zamzam", "zamzam-ibnu-abbas", "adab-minum"]],
  ["6. Sa'i", ["mendekati-shafa", "shafa-marwah", "lampu-hijau"]],
  ["7. Tahallul (Selesai Umroh)", ["tahallul", "keluar-masjid"]],
  ["8. Di Madinah", ["salam-nabi", "ziarah-kubur"]],
  ["9. Pulang ke Tanah Air", ["pulang"]],
  ["10. Doa Harian Selama Perjalanan", ["makan", "setelah-makan", "tidur", "bangun", "masuk-wc", "keluar-wc", "hujan", "sakit-sendiri", "doakan-sakit", "kesulitan", "hasbunallah"]]
];
{
  const byId = new Map(CONTENT.doaUmroh.map((d) => [d.id, d]));
  Object.entries(DOA_TAMBAHAN).forEach(([id, d]) => byId.set(id, { id, ...d }));
  const ordered = [];
  TAHAP_DOA.forEach(([section, ids]) => ids.forEach((id) => { const d = byId.get(id); if (d) { ordered.push({ ...d, section }); byId.delete(id); } }));
  byId.forEach((d) => ordered.push({ ...d, section: "Lainnya" }));
  CONTENT.doaUmroh = ordered;
}

/* =====================================================================
   DESTINASI TAMBAHAN (Makkah, Madinah, Jeddah, Thaif)
   ===================================================================== */
CONTENT.tempat.Makkah.push(
  {
    name: "Masjid Ji'ranah", icon: "🕌", lat: 21.567, lng: 39.950,
    history: "Terletak sekitar 25 km di timur laut Masjidil Haram. Setelah Perang Hunain (8 H), Nabi ﷺ membagikan harta rampasan perang di Ji'ranah, lalu berihram umroh dari sini pada malam hari dan kembali sebelum subuh.",
    virtue: "Menjadi tempat ihram bagi yang sudah berada di Makkah dan ingin umroh lagi (keluar ke tanah halal), selain Tan'im.",
    dalil: "HR. Al-Bukhari no. 1778 & Muslim no. 1253, dari Anas (empat umroh Nabi ﷺ, salah satunya dari Ji'ranah)"
  },
  {
    name: "Pemakaman Ma'la (Jannatul Mu'alla)", icon: "🪦", lat: 21.4349, lng: 39.8303,
    history: "Pemakaman tertua di Makkah, sekitar 1 km di utara Masjidil Haram. Di sini dimakamkan istri tercinta Nabi ﷺ, Khadijah binti Khuwailid, yang wafat sebelum hijrah pada tahun duka cita.",
    virtue: "Boleh diziarahi untuk mendoakan kaum muslimin yang dimakamkan dan mengingat akhirat. Khadijah adalah wanita yang mendapat salam dari Allah melalui Jibril.",
    dalil: "HR. Al-Bukhari no. 3820 & Muslim no. 2432 (keutamaan Khadijah); doa ziarah kubur: HR. Muslim no. 975"
  },
  {
    name: "Masjid Jin", icon: "🕌", lat: 21.4334, lng: 39.8289,
    history: "Berdekatan dengan pemakaman Ma'la. Menurut sejarah, di sekitar lokasi ini serombongan jin mendengarkan bacaan Al-Qur'an Nabi ﷺ lalu beriman. Peristiwanya diabadikan dalam Al-Qur'an.",
    virtue: "Ziarah sejarah. Tidak ada shalat atau doa khusus di masjid ini selain amalan masjid pada umumnya.",
    dalil: "QS. Al-Jinn: 1–2; QS. Al-Ahqaf: 29–31; HR. Muslim no. 450, dari Ibnu Mas'ud"
  },
  {
    name: "Masjid Al-Bai'ah (Aqabah)", icon: "🤝", lat: 21.4247, lng: 39.8675,
    history: "Dibangun pada masa Khalifah Abu Ja'far Al-Manshur (144 H) di dekat Jumrah Aqabah, Mina, untuk menandai tempat Bai'at Aqabah pertama dan kedua, ketika kaum Anshar dari Yatsrib (Madinah) berjanji setia kepada Nabi ﷺ. Peristiwa ini membuka jalan hijrah ke Madinah.",
    virtue: "Ziarah sejarah. Pelajaran tentang kesetiaan kaum Anshar membela Islam.",
    dalil: "HR. Al-Bukhari no. 3892 & Muslim no. 1709, dari Ubadah bin Ash-Shamit (bai'at Anshar)"
  },
  {
    name: "Masjid Al-Khaif (Mina)", icon: "🕌", lat: 21.4151, lng: 39.8760,
    history: "Masjid utama di Mina, di kaki bukit selatan lembah Mina. Jamaah haji shalat di sini pada hari-hari tasyriq, mengikuti Nabi ﷺ yang bermalam dan shalat di Mina saat haji wada'.",
    virtue: "Bagi jamaah umroh hanya ziarah sejarah; di luar musim haji masjid ini sering ditutup.",
    dalil: "HR. Al-Bukhari no. 1082 & Muslim no. 694 (Nabi ﷺ shalat di Mina); QS. Al-Baqarah: 203"
  },
  {
    name: "Masjid Al-Masy'aril Haram (Muzdalifah)", icon: "🌙", lat: 21.3861, lng: 39.9122,
    history: "Berdiri di Muzdalifah, di tempat Nabi ﷺ berdzikir dan berdoa menghadap kiblat setelah shalat subuh pada pagi hari Nahr saat haji wada'.",
    virtue: "Bagian dari manasik haji. Bagi jamaah umroh hanya ziarah sejarah.",
    dalil: "QS. Al-Baqarah: 198; HR. Muslim no. 1218, dari Jabir"
  },
  {
    name: "Masjid Namirah (Arafah)", icon: "🕌", lat: 21.3530, lng: 39.9666,
    history: "Terletak di batas Padang Arafah. Saat haji wada', Nabi ﷺ singgah di Namirah, lalu berkhutbah di lembah 'Uranah dan menjamak shalat Zhuhur dan Ashar sebelum wukuf.",
    virtue: "Tempat khutbah Arafah setiap musim haji. Bagi jamaah umroh hanya ziarah sejarah.",
    dalil: "HR. Muslim no. 1218, dari Jabir bin Abdillah"
  }
);

CONTENT.tempat.Madinah.push(
  {
    name: "Masjid Al-Ghamamah", icon: "☁️", lat: 24.4658, lng: 39.6070,
    history: "Sekitar 500 m di barat daya Masjid Nabawi. Dahulu merupakan mushalla (lapangan) tempat Nabi ﷺ melaksanakan shalat Id dan shalat istisqa' (minta hujan). Nama Ghamamah (awan) dikaitkan dengan riwayat sejarah tentang awan yang menaungi, namun tidak bersumber dari hadits yang shahih.",
    virtue: "Ziarah sejarah. Tidak ada shalat atau doa khusus di masjid ini.",
    dalil: "HR. Al-Bukhari no. 956, dari Abu Sa'id (Nabi ﷺ shalat Id di mushalla); HR. Al-Bukhari no. 1012 (shalat istisqa')"
  },
  {
    name: "Masjid Al-Ijabah (Bani Mu'awiyah)", icon: "🤲", lat: 24.4720, lng: 39.6184,
    history: "Terletak sekitar 1 km di timur laut Masjid Nabawi, di perkampungan Bani Mu'awiyah. Nabi ﷺ pernah shalat 2 rakaat di sini dan berdoa lama. Beliau memohon tiga hal: dua dikabulkan (umatnya tidak dibinasakan dengan paceklik dan tenggelam) dan satu tidak (agar tidak terjadi perselisihan di antara mereka).",
    virtue: "Ziarah sejarah dan pelajaran tentang bahaya perpecahan umat. Tidak ada tuntunan doa khusus di masjid ini.",
    dalil: "HR. Muslim no. 2890, dari Sa'ad bin Abi Waqqash"
  },
  {
    name: "Masjid Jum'ah", icon: "🕌", lat: 24.4455, lng: 39.6153,
    history: "Terletak sekitar 1 km di utara Masjid Quba, di lembah Ranuna perkampungan Bani Salim bin 'Auf. Dalam perjalanan hijrah dari Quba ke Madinah, Nabi ﷺ melaksanakan shalat Jum'at pertama beliau di tempat ini bersama sekitar 100 orang.",
    virtue: "Ziarah sejarah: shalat Jum'at pertama yang dipimpin Nabi ﷺ.",
    dalil: "Sirah Ibnu Hisyam 1/494 (riwayat Ibnu Ishaq); Zadul Ma'ad 1/361"
  },
  {
    name: "Sumur Utsman (Bi'r Rumah)", icon: "💧", lat: 24.4929, lng: 39.5775,
    history: "Sumur di lembah Al-Aqiq, sekitar 6 km di barat laut Masjid Nabawi. Dahulu milik seorang Yahudi yang menjual airnya. Utsman bin Affan membelinya lalu mewakafkannya untuk kaum muslimin. Hingga kini kebun di sekitarnya masih dikelola sebagai wakaf atas nama Utsman.",
    virtue: "Pelajaran tentang wakaf dan sedekah jariyah. Nabi ﷺ menjanjikan surga bagi yang membeli sumur Rumah.",
    dalil: "HR. Al-Bukhari (mu'allaq, Kitab Al-Musaqat & no. 2778); HR. At-Tirmidzi no. 3703, dari Utsman (hasan)"
  },
  {
    name: "Kebun & Pasar Kurma", icon: "🌴", lat: 24.4436, lng: 39.6167,
    history: "Madinah sejak dahulu terkenal dengan kebun kurmanya. Di sekitar Quba dan di dekat Masjid Nabawi terdapat kebun dan pasar kurma tempat jamaah membeli oleh-oleh, termasuk kurma 'ajwah khas Madinah.",
    virtue: "Bukan tempat ibadah. Nabi ﷺ bersabda tentang keutamaan kurma 'ajwah Madinah yang dimakan pagi hari.",
    dalil: "HR. Al-Bukhari no. 5445 & Muslim no. 2047, dari Sa'ad bin Abi Waqqash (7 butir kurma 'ajwah)"
  }
);

CONTENT.tempat.Jeddah = [
  {
    name: "Bandara King Abdulaziz (KAIA)", icon: "✈️", lat: 21.6796, lng: 39.1565,
    history: "Gerbang utama jamaah umroh dari Indonesia. Terminal Haji & Umroh melayani kedatangan khusus jamaah sebelum melanjutkan perjalanan ke Makkah (±80 km) atau Madinah (±420 km, juga dengan kereta cepat Haramain).",
    virtue: "Penting: pesawat dari Indonesia melewati miqat (Yalamlam/Qarnul Manazil) sebelum mendarat di Jeddah. Siapkan pakaian ihram sejak di pesawat dan ikuti arahan pembimbing tentang waktu niat.",
    dalil: "Ketentuan miqat: HR. Al-Bukhari no. 1524 & Muslim no. 1181, dari Ibnu Abbas"
  },
  {
    name: "Masjid Ar-Rahmah (Masjid Terapung)", icon: "🌊", lat: 21.6486, lng: 39.1008,
    history: "Dibangun tahun 1985 di tepi Laut Merah (Corniche Jeddah) dengan tiang-tiang di atas air, sehingga saat air pasang tampak seperti terapung. Menjadi salah satu tujuan city tour jamaah.",
    virtue: "Ziarah wisata. Tidak ada keutamaan atau ibadah khusus di masjid ini selain amalan masjid pada umumnya.",
    dalil: "—"
  },
  {
    name: "Kota Tua Jeddah (Al-Balad)", icon: "🏘️", lat: 21.4830, lng: 39.1830,
    history: "Kawasan bersejarah Jeddah yang dibangun sejak abad ke-7 sebagai pelabuhan jamaah menuju Makkah. Pada masa Khalifah Utsman bin Affan (26 H), Jeddah dijadikan pelabuhan resmi Makkah. Rumah-rumah batu karang dengan jendela kayu (rawasyin) menjadi ciri khasnya. Ditetapkan UNESCO sebagai Warisan Dunia pada 2014.",
    virtue: "Ziarah wisata dan sejarah perjalanan jamaah haji dari masa ke masa.",
    dalil: "Sejarah: Tarikh Jeddah; UNESCO World Heritage no. 1361"
  },
  {
    name: "Corniche Jeddah", icon: "🌅", lat: 21.5800, lng: 39.1050,
    history: "Kawasan pantai sepanjang ±30 km di tepi Laut Merah dengan taman, tempat duduk, dan air mancur raja Fahd. Sering menjadi tempat singgah sore jamaah sebelum kembali ke tanah air.",
    virtue: "Tempat rekreasi. Tetap jaga adab berpakaian dan waktu shalat.",
    dalil: "—"
  }
];

CONTENT.tempat.Thaif = [
  {
    name: "Miqat Qarnul Manazil (As-Sail Al-Kabir)", icon: "🕌", lat: 21.6264, lng: 40.4153,
    history: "Miqat penduduk Najd dan yang melewatinya, ditetapkan langsung oleh Nabi ﷺ. Kini terdapat masjid miqat besar di As-Sail Al-Kabir, sekitar 50 km di utara Thaif dan 80 km dari Makkah. Jamaah yang menginap di Thaif lalu umroh berihram dari sini.",
    virtue: "Wajib berihram dari miqat ini bagi yang melewatinya dengan niat umroh.",
    dalil: "HR. Al-Bukhari no. 1524 & Muslim no. 1181, dari Ibnu Abbas"
  },
  {
    name: "Masjid Abdullah bin Abbas", icon: "🕌", lat: 21.2667, lng: 40.4167,
    history: "Masjid utama di pusat kota lama Thaif. Di sampingnya dimakamkan sahabat dan sepupu Nabi ﷺ, Abdullah bin Abbas, ahli tafsir umat ini, yang wafat di Thaif tahun 68 H.",
    virtue: "Ziarah sejarah. Ibnu Abbas didoakan Nabi ﷺ agar dipahamkan agama dan diajarkan tafsir.",
    dalil: "HR. Al-Bukhari no. 143 & Muslim no. 2477 (doa Nabi ﷺ untuk Ibnu Abbas)"
  },
  {
    name: "Masjid Addas", icon: "🍇", lat: 21.2577, lng: 40.3909,
    history: "Terletak di Al-Mathnah, di lokasi kebun milik 'Utbah dan Syaibah bin Rabi'ah. Setelah ditolak dan dilempari penduduk Thaif (10 kenabian), Nabi ﷺ berteduh di kebun ini. Pelayan mereka, Addas, seorang Nasrani dari Ninawa, memberi beliau anggur lalu masuk Islam.",
    virtue: "Pelajaran kesabaran dakwah. Ketika malaikat penjaga gunung menawarkan untuk menimpakan dua gunung kepada penduduk Thaif, Nabi ﷺ justru berharap keturunan mereka kelak menyembah Allah.",
    dalil: "HR. Al-Bukhari no. 3231 & Muslim no. 1795, dari Aisyah; kisah Addas: Sirah Ibnu Hisyam 1/421"
  },
  {
    name: "Bukit & Kebun Thaif", icon: "⛰️", lat: 21.2703, lng: 40.4158,
    history: "Thaif berada di dataran tinggi Pegunungan Sarawat (±1.800 m), berhawa sejuk, terkenal dengan kebun mawar, anggur, dan buah-buahan. Pada tahun 8 H, Nabi ﷺ mengepung benteng Thaif setelah Perang Hunain; setahun kemudian penduduknya (Bani Tsaqif) datang ke Madinah dan masuk Islam.",
    virtue: "Ziarah wisata dan sejarah. Tidak ada ibadah khusus.",
    dalil: "HR. Al-Bukhari no. 4325 & Muslim no. 1778 (pengepungan Thaif)"
  }
];

/* ---------- Detail per tahap Tata Cara (menu terpisah & berurutan) ---------- */
const TAHAP_DETAIL = [
  {
    slug: "ihram", short: "Niat masuk ibadah umroh dari miqat",
    hukum: "Rukun umroh (niat ihram) • berihram dari miqat hukumnya wajib",
    ringkas: "Ihram adalah niat memulai umroh. Sejak berniat, berlaku larangan-larangan ihram sampai tahallul.",
    doa: ["pakaian", "niat", "isytirath", "talbiyah"],
    dalil: [
      "“Sesungguhnya setiap amal tergantung niatnya.” — HR. Al-Bukhari no. 1 & Muslim no. 1907",
      "Nabi ﷺ menetapkan miqat Dzulhulaifah bagi penduduk Madinah dan Yalamlam bagi penduduk Yaman serta yang melewatinya. — HR. Al-Bukhari no. 1524 & Muslim no. 1181 (Ibnu Abbas)",
      "Isytirath bagi yang khawatir terhalang (Dhuba'ah binti Az-Zubair). — HR. Al-Bukhari no. 5089 & Muslim no. 1207"
    ],
    tips: [
      "Di pesawat: pakai kain ihram sebelum naik atau di bandara, lalu berniat ketika awak pesawat/pembimbing mengumumkan melintasi miqat.",
      "Lansia atau yang sedang sakit dianjurkan membaca isytirath saat berniat.",
      "Pakai sandal yang nyaman dan tidak menutup mata kaki."
    ],
    links: [["#/larangan", "🚫 Lihat Larangan Ihram"]]
  },
  {
    slug: "tawaf", short: "Mengelilingi Ka'bah 7 putaran",
    hukum: "Rukun umroh — tidak sah umroh tanpa tawaf",
    ringkas: "Tawaf dimulai dan diakhiri di garis Hajar Aswad, dengan Ka'bah berada di sisi kiri badan, sebanyak 7 putaran.",
    doa: ["masuk-masjid", "lihat-kabah", "hajar-aswad", "rukun-yamani", "maqam", "shalat-tawaf", "zamzam"],
    dalil: [
      "“…dan hendaklah mereka melakukan tawaf di sekeliling rumah tua (Baitullah).” — QS. Al-Hajj: 29",
      "“Tawaf di Baitullah itu seperti shalat, hanya saja Allah membolehkan berbicara di dalamnya.” — HR. At-Tirmidzi no. 960 (dishahihkan Al-Albani)",
      "Nabi ﷺ berlari kecil (raml) pada 3 putaran pertama dan berjalan biasa pada 4 putaran berikutnya. — HR. Al-Bukhari no. 1604 & Muslim no. 1262 (Ibnu Umar)"
    ],
    tips: [
      "Gunakan Counter Tawaf di aplikasi ini agar tidak lupa jumlah putaran. Bila ragu, ambil jumlah yang paling sedikit.",
      "Jangan memaksakan diri mencium Hajar Aswad saat berdesakan; cukup berisyarat dengan tangan kanan sambil bertakbir.",
      "Lansia/pengguna kursi roda bisa tawaf di lantai atas (lebih longgar). Bila wudhu batal, berwudhu lalu lanjutkan putaran."
    ],
    links: [["#/counter/tawaf", "🔄 Buka Counter Tawaf"]]
  },
  {
    slug: "sai", short: "Berjalan 7 kali antara Shafa dan Marwah",
    hukum: "Rukun umroh — dikerjakan setelah tawaf",
    ringkas: "Sa'i dimulai dari Bukit Shafa dan berakhir di Bukit Marwah. Shafa ke Marwah dihitung 1, Marwah ke Shafa dihitung 2, dan seterusnya sampai 7.",
    doa: ["mendekati-shafa", "shafa-marwah", "lampu-hijau"],
    dalil: [
      "“Sesungguhnya Shafa dan Marwah termasuk syi'ar-syi'ar Allah…” — QS. Al-Baqarah: 158",
      "Tata cara sa'i Nabi ﷺ: memulai dari Shafa, menghadap kiblat, bertauhid dan bertakbir, lalu berjalan ke Marwah dan berlari kecil di lembah. — HR. Muslim no. 1218 (Jabir bin Abdillah)"
    ],
    tips: [
      "Gunakan Counter Sa'i agar hitungan tidak terlewat.",
      "Tidak disyaratkan berwudhu untuk sa'i, namun dianjurkan dalam keadaan suci.",
      "Boleh beristirahat sejenak bila lelah, lalu lanjutkan. Tersedia kursi roda dan skuter listrik di area Mas'a."
    ],
    links: [["#/counter/sai", "⛰️ Buka Counter Sa'i"]]
  },
  {
    slug: "tahallul", short: "Mencukur atau memendekkan rambut",
    hukum: "Wajib umroh (menurut madzhab Syafi'i termasuk rukun)",
    ringkas: "Tahallul menandai selesainya umroh. Setelah tahallul, semua larangan ihram kembali halal.",
    doa: ["tahallul", "keluar-masjid"],
    dalil: [
      "“…dalam keadaan aman, dengan mencukur rambut kepala dan memendekkannya…” — QS. Al-Fath: 27",
      "Nabi ﷺ mendoakan rahmat bagi yang mencukur gundul tiga kali, lalu bagi yang memendekkan. — HR. Al-Bukhari no. 1727 & Muslim no. 1301"
    ],
    tips: [
      "Laki-laki lebih utama mencukur gundul; memendekkan harus merata di seluruh kepala.",
      "Wanita cukup memotong ujung rambut kira-kira satu ruas jari, sebaiknya oleh mahram atau sesama wanita.",
      "Setelah tahallul, ucapkan hamdalah dan perbanyak doa. Umroh telah selesai."
    ],
    links: [["#/doa", "📿 Lihat Semua Doa"]]
  }
];
CONTENT.tataCara.forEach((t, i) => Object.assign(t, TAHAP_DETAIL[i] || {}));
