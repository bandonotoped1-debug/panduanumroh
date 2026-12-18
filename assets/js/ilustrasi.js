/* Ilustrasi kecil (SVG inline 64×64) untuk daftar Amalan & Larangan.
   Dipilih otomatis dari kata kunci judul, jadi konten dari database admin
   juga mendapat gambar yang sesuai. Larangan diberi tanda silang merah. */
const G = "#087A4B", GD = "#065c39", GL = "#e7f4ed", Y = "#D5A43B", YD = "#a87b1e", YL = "#fbf3df", R = "#d93a2f", K = "#151516", S = "#e0b48a", B = "#3a8fd6", BL = "#dcefff";

const man = (x = 32, y = 18, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 14h18l2 28h-22z" fill="#fff" stroke="#cfd6d2" stroke-width="1.2"/><path d="M-10 6c4-3 16-3 20 0v12h-20z" fill="#fff" stroke="#cfd6d2" stroke-width="1.2"/><path d="M2 6c3 0 7 1 8 3v8l-8-2z" fill="${S}"/><circle cx="0" cy="-1" r="6.5" fill="${S}"/><path d="M-6.5-3a6.5 6.5 0 0 1 13 0c-3-2.4-10-2.4-13 0z" fill="#2b2118"/></g>`;
const kabah = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14-9 0-13 14-9V10L0 14-14 10z" fill="${K}"/><path d="M-14-9 0-5V14l-14-4z" fill="#2c2c2e"/><path d="M-14-4 0 0 14-4v3L0 3-14-1z" fill="${Y}"/></g>`;

const P = {
  mandi: `<path d="M18 10h20a4 4 0 0 1 4 4v4H14v-4a4 4 0 0 1 4-4z" fill="#9aa5ab"/><rect x="26" y="4" width="4" height="7" fill="#9aa5ab"/><g fill="${B}"><path d="M18 26l-2 6a2 2 0 0 0 4 0z"/><path d="M28 30l-2 6a2 2 0 0 0 4 0z"/><path d="M38 26l-2 6a2 2 0 0 0 4 0z"/><path d="M23 40l-2 6a2 2 0 0 0 4 0z"/><path d="M33 42l-2 6a2 2 0 0 0 4 0z"/></g><path d="M10 56h44" stroke="${BL}" stroke-width="5" stroke-linecap="round"/>`,
  rapikan: `<g transform="rotate(-30 32 32)"><circle cx="24" cy="46" r="6" fill="none" stroke="${G}" stroke-width="4"/><circle cx="40" cy="46" r="6" fill="none" stroke="${G}" stroke-width="4"/><path d="M27 41 38 10M37 41 26 10" stroke="#8a9a92" stroke-width="4.5" stroke-linecap="round"/></g><path d="M44 50h12" stroke="${Y}" stroke-width="3" stroke-linecap="round"/><path d="M47 44l6 12M53 44l-6 12" stroke="${Y}" stroke-width="2" opacity=".6"/>`,
  parfum: `<rect x="26" y="8" width="12" height="8" rx="2" fill="${YD}"/><rect x="29" y="14" width="6" height="6" fill="${Y}"/><path d="M16 26a8 8 0 0 1 8-8h16a8 8 0 0 1 8 8v20a10 10 0 0 1-10 10H26a10 10 0 0 1-10-10z" fill="${Y}" opacity=".85"/><path d="M22 30h20v14H22z" fill="#fff" opacity=".6"/><g fill="${Y}" opacity=".6"><circle cx="50" cy="12" r="2"/><circle cx="54" cy="20" r="1.6"/><circle cx="48" cy="22" r="1.3"/></g>`,
  ihram: `${man(32, 16, 1.05)}<rect x="20" y="58" width="9" height="4" rx="2" fill="#6b4f3a"/><rect x="35" y="58" width="9" height="4" rx="2" fill="#6b4f3a"/>`,
  talbiyah: `<path d="M8 12h40a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H24l-10 9v-9H8a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6z" fill="${G}"/><text x="28" y="33" font-size="13" font-weight="700" fill="#fff" text-anchor="middle" font-family="Amiri,serif">لَبَّيْكَ</text><path d="M56 20q4 7 0 14M60 16q6 11 0 22" stroke="${Y}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  idhthiba: `${man(32, 16, 1.05)}<circle cx="42" cy="24" r="9" fill="none" stroke="${Y}" stroke-width="2.5" stroke-dasharray="3 3"/>`,
  raml: `<g transform="translate(30 12)"><circle cx="2" cy="0" r="6" fill="${S}"/><path d="M-6 8h14l2 16H-4z" fill="#fff" stroke="#cfd6d2"/><path d="M-2 24l-8 14M6 24l8 12" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M-2 24l-8 14M6 24l8 12" stroke="#cfd6d2" stroke-width="1" fill="none"/><path d="M8 12l10 6M-6 12l-8 8" stroke="${S}" stroke-width="4" stroke-linecap="round"/></g><path d="M4 30h10M2 38h12M6 46h8" stroke="${Y}" stroke-width="3" stroke-linecap="round"/>`,
  istilam: `${kabah(26, 34, 1.5)}<g transform="translate(48 22) rotate(-20)"><path d="M-5 14v-12a2.5 2.5 0 0 1 5 0v-4a2.5 2.5 0 0 1 5 0v4a2.5 2.5 0 0 1 5 0v10c0 5-3 8-8 8h-1c-3 0-5-2-6-4z" fill="${S}"/></g><circle cx="44" cy="32" r="3" fill="#5a3b2a" stroke="${Y}" stroke-width="1.5"/>`,
  maqam: `<path d="M20 50V30a12 12 0 0 1 24 0v20z" fill="${Y}"/><path d="M24 50V32a8 8 0 0 1 16 0v18z" fill="#fff8e1"/><g stroke="${YD}" stroke-width="1.5"><path d="M28 28v22M32 26v24M36 28v22"/></g><path d="M32 12v6" stroke="${Y}" stroke-width="2.5"/><circle cx="32" cy="10" r="3" fill="${Y}"/><rect x="14" y="50" width="36" height="6" rx="2" fill="${YD}"/>`,
  zamzam: `<path d="M18 22h28l-3 34H21z" fill="${BL}" stroke="${B}" stroke-width="2"/><path d="M20 34h24l-2 22H22z" fill="${B}" opacity=".55"/><rect x="16" y="18" width="32" height="5" rx="2" fill="${G}"/><path d="M32 4c-5 7-7 10-7 13a7 7 0 0 0 14 0c0-3-2-6-7-13z" fill="${B}"/><text x="32" y="48" font-size="7" font-weight="800" fill="#fff" text-anchor="middle" font-family="Arial,sans-serif">ZAMZAM</text>`,
  kembali: `${kabah(24, 36, 1.4)}<path d="M54 20c-8-8-22-8-26 0" fill="none" stroke="${G}" stroke-width="3.5" stroke-linecap="round"/><path d="M26 14l2 7 7-2" fill="none" stroke="${G}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  shafa: `<path d="M2 56 16 26q8-8 16 0l12 30z" fill="#c9a86a"/><g transform="translate(24 8)"><circle cx="0" cy="4" r="4.5" fill="${S}"/><path d="M-6 10h12l1 14H-7z" fill="#fff" stroke="#cfd6d2"/><path d="M-6 12l-5-9M6 12l5-9" stroke="${S}" stroke-width="3" stroke-linecap="round"/></g><path d="M48 56l6-14q4-4 8 0v14z" fill="#d9bd85"/>`,
  lampu: `<rect x="12" y="10" width="7" height="46" rx="2" fill="#22a35a"/><rect x="45" y="10" width="7" height="46" rx="2" fill="#22a35a"/><rect x="9" y="6" width="13" height="7" rx="3" fill="#5ff09a"/><rect x="42" y="6" width="13" height="7" rx="3" fill="#5ff09a"/><path d="M22 40h18" stroke="${G}" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 5"/><path d="M36 34l6 6-6 6" fill="none" stroke="${G}" stroke-width="3" stroke-linecap="round"/>`,
  cukur: `<circle cx="28" cy="34" r="18" fill="${S}"/><path d="M10 30a18 18 0 0 1 36 0c-6-5-30-5-36 0z" fill="#2b2118" opacity=".2"/><g transform="translate(48 16) rotate(35)"><rect x="-4" y="-12" width="8" height="26" rx="3" fill="${G}"/><rect x="-7" y="-16" width="14" height="6" rx="1.5" fill="#9aa5ab"/></g><g fill="#2b2118"><path d="M30 56l2-6 2 6z"/><path d="M38 58l2-6 2 6z"/></g>`,
  haram: `${kabah(30, 40, 1.4)}<g fill="#f3ead6" stroke="#cbb88f"><rect x="50" y="18" width="7" height="40"/><path d="M50 18l3.5-12 3.5 12z"/></g><rect x="2" y="56" width="60" height="4" rx="2" fill="#e8dcc0"/>`,
  nabawi: `<path d="M12 50V36a20 20 0 0 1 40 0v14z" fill="#1f9d55"/><path d="M18 34a14 14 0 0 1 14-12" stroke="#5fd38f" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M32 6v10" stroke="${Y}" stroke-width="2.5"/><circle cx="32" cy="6" r="3" fill="${Y}"/><rect x="8" y="50" width="48" height="8" rx="2" fill="#f3ead6" stroke="#cbb88f"/>`,
  quba: `<rect x="10" y="30" width="44" height="26" rx="2" fill="#fff" stroke="#cfd6d2" stroke-width="1.5"/><path d="M20 30a8 8 0 0 1 16 0z" fill="#f4f1ea" stroke="#cfd6d2"/><path d="M34 30a8 8 0 0 1 16 0z" fill="#f4f1ea" stroke="#cfd6d2"/><rect x="4" y="12" width="6" height="44" fill="#fff" stroke="#cfd6d2" stroke-width="1.5"/><path d="M4 12l3-8 3 8z" fill="${Y}"/><path d="M26 56V44a6 6 0 0 1 12 0v12z" fill="${G}"/>`,
  akhlak: `<path d="M6 12h40a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H22l-10 9v-9H6a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6z" fill="${GL}" stroke="${G}" stroke-width="2"/><path d="M26 36s-10-6-10-12a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 6-10 12-10 12z" fill="${R}"/><circle cx="54" cy="50" r="8" fill="${Y}"/><path d="M50 50l3 3 5-6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  // ---- larangan ----
  baju: `<path d="M22 8l-14 8 5 12 6-3v31h26V25l6 3 5-12-14-8c-2 4-6 6-10 6s-8-2-10-6z" fill="#6aa2d8"/><path d="M26 8c2 4 4 6 6 6s4-2 6-6" fill="none" stroke="#3d75ad" stroke-width="2"/><path d="M32 18v34" stroke="#3d75ad" stroke-width="1.5" stroke-dasharray="3 3"/>`,
  topi: `<path d="M12 40a20 20 0 0 1 40 0z" fill="#3d75ad"/><path d="M8 40h48v6H8z" fill="#2c5a8a"/><circle cx="32" cy="20" r="3" fill="#2c5a8a"/>`,
  cadar: `<path d="M20 56V30c0-6 3-10 6-10V12a3 3 0 0 1 6 0v8h2v-10a3 3 0 0 1 6 0v10h2v-6a3 3 0 0 1 6 0v18c0 10-4 24-14 24z" fill="#8c6bb1"/><path d="M14 30l6 4v6l-8-4z" fill="#8c6bb1"/>`,
  rambut: `<g transform="rotate(-30 32 32)"><circle cx="24" cy="46" r="6" fill="none" stroke="#5b6670" stroke-width="4"/><circle cx="40" cy="46" r="6" fill="none" stroke="#5b6670" stroke-width="4"/><path d="M27 41 38 10M37 41 26 10" stroke="#8a9a92" stroke-width="4.5" stroke-linecap="round"/></g><path d="M44 14c4 4 4 10 0 14M50 12c4 5 4 12 0 18" stroke="#2b2118" stroke-width="2.5" fill="none"/>`,
  kuku: `<path d="M22 58V24a10 10 0 0 1 20 0v34z" fill="${S}"/><path d="M24 24a8 8 0 0 1 16 0v6H24z" fill="#f8d9d0" stroke="#d9a79a"/><path d="M44 12l10-6M44 18l12 0" stroke="#8a9a92" stroke-width="3" stroke-linecap="round"/>`,
  berburu: `<path d="M16 40c0-8 6-14 14-14h8l6-8 4 4-4 6c4 2 6 6 6 12v14h-6V44H24v10h-6V44z" fill="#b5835a"/><path d="M42 18l-2-8M46 20l4-8" stroke="#8a5f3c" stroke-width="2.5" stroke-linecap="round"/><circle cx="46" cy="26" r="1.8" fill="#222"/>`,
  burung: `<path d="M12 38c6-12 20-16 30-10l10-6-2 10c2 8-4 16-14 16H24z" fill="#9aa5ab"/><path d="M26 32c6-6 12-6 16-2" stroke="#6d777d" stroke-width="3" fill="none"/><circle cx="44" cy="28" r="1.8" fill="#222"/><path d="M52 22l6-2-5 5z" fill="${Y}"/>`,
  nikah: `<circle cx="24" cy="36" r="12" fill="none" stroke="${Y}" stroke-width="5"/><circle cx="40" cy="36" r="12" fill="none" stroke="${YD}" stroke-width="5"/><path d="M36 16l4-6 4 6-4 4z" fill="#9ad6f5"/>`,
  hati: `<path d="M32 54S8 40 8 24a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 16-24 30-24 30z" fill="#e57373"/>`,
  lisan: `<path d="M6 10h44a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H24l-12 10V42H6a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z" fill="#ffd8d4" stroke="${R}" stroke-width="2"/><path d="M12 26l6-6 6 8 6-8 6 8 6-8 6 6" stroke="${R}" stroke-width="3" fill="none" stroke-linejoin="round"/>`,
  pohon: `<rect x="28" y="38" width="8" height="20" rx="2" fill="#8a5f3c"/><circle cx="32" cy="24" r="16" fill="#3fae7e"/><circle cx="22" cy="30" r="10" fill="#2f9b6a"/><circle cx="42" cy="30" r="10" fill="#2f9b6a"/>`,
  dompet: `<rect x="8" y="18" width="48" height="32" rx="5" fill="#8a5f3c"/><rect x="36" y="28" width="20" height="12" rx="3" fill="#b5835a"/><circle cx="44" cy="34" r="2.5" fill="${Y}"/><path d="M14 18l26-10 4 10" fill="#b5835a"/>`,
  desak: `${man(20, 18, .9)}${man(44, 18, .9)}<path d="M28 30h8M32 26l4 4-4 4" stroke="${R}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  umum: `<circle cx="32" cy="32" r="22" fill="${GL}"/><path d="M32 16l4 10 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z" fill="${Y}"/>`
};

const RULES_AMALAN = [
  [/mandi/i, "mandi"], [/merapikan|kuku|kumis/i, "rapikan"], [/wewangian|wangi/i, "parfum"], [/kain putih|ihram dengan/i, "ihram"],
  [/talbiyah/i, "talbiyah"], [/idhthiba/i, "idhthiba"], [/raml|berlari kecil 3/i, "raml"], [/istilam|hajar aswad &/i, "istilam"],
  [/maqam/i, "maqam"], [/zamzam/i, "zamzam"], [/kembali ke hajar/i, "kembali"], [/shafa|marwah/i, "shafa"], [/lampu hijau/i, "lampu"],
  [/cukur|gundul/i, "cukur"], [/masjidil haram/i, "haram"], [/nabawi|raudhah/i, "nabawi"], [/quba/i, "quba"], [/lisan|akhlak/i, "akhlak"]
];
const RULES_LARANGAN = [
  [/pakaian|berjahit/i, "baju"], [/kepala/i, "topi"], [/niqab|cadar|sarung tangan/i, "cadar"], [/rambut/i, "rambut"], [/kuku/i, "kuku"],
  [/wewangian|wangi/i, "parfum"], [/mengusir|tanah haram.*buru/i, "burung"], [/berburu/i, "berburu"], [/nikah|melamar/i, "nikah"], [/jima/i, "hati"],
  [/rafats|fusuq|jidal|kotor/i, "lisan"], [/pohon|tumbuh/i, "pohon"], [/temuan|luqathah/i, "dompet"], [/menyakiti|desak/i, "desak"]
];

const pick = (rules, title) => (rules.find(([re]) => re.test(title || "")) || [, "umum"])[1];
const svg = (inner, cls) => `<span class="${cls}" aria-hidden="true"><svg viewBox="0 0 64 64" focusable="false">${inner}</svg></span>`;

export const iluAmalan = (title) => svg(P[pick(RULES_AMALAN, title)], "ilu-ico");
export const iluLarangan = (title) => svg(`${P[pick(RULES_LARANGAN, title)]}<circle cx="32" cy="32" r="29" fill="none" stroke="${R}" stroke-width="5"/><path d="M12 12l40 40" stroke="${R}" stroke-width="5" stroke-linecap="round"/>`, "ilu-ico no");
