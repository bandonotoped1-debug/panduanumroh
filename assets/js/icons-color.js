/* Ikon berwarna untuk menu utama portal jamaah (SVG inline, 48×48).
   Warna mengikuti tema: hijau emerald, emas, merah (larangan/PDF), hijau WA. */
const G = "#087A4B", GD = "#065c39", Y = "#D5A43B", YD = "#a87b1e", YL = "#f3d58a", R = "#d93a2f", K = "#1d1d1f";
const S = {
  doa: `<path d="M5 12c6-2 13-1 19 3v25c-6-4-13-5-19-3z" fill="${G}"/><path d="M43 12c-6-2-13-1-19 3v25c6-4 13-5 19-3z" fill="${GD}"/>
    <path d="M8 14c5-1 10 0 14 2.5V36c-4-2.4-9-3.2-14-2.4z" fill="${YL}"/><path d="M40 14c-5-1-10 0-14 2.5V36c4-2.4 9-3.2 14-2.4z" fill="#fbe7b0"/>
    <path d="M11 20h8M11 24h8M11 28h6M29 20h8M29 24h8M29 28h6" stroke="${YD}" stroke-width="1.6" stroke-linecap="round"/>`,
  amalan: `<path d="M24 4v5" stroke="${Y}" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="4" r="2" fill="${Y}"/>
    <path d="M9 30c0-10 7-17 15-19 8 2 15 9 15 19z" fill="${G}"/><path d="M15 24c2-5 5-8 9-10" stroke="#3fae7e" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <rect x="6" y="30" width="36" height="5" rx="1.5" fill="${Y}"/><rect x="8" y="35" width="32" height="8" rx="1" fill="${GD}"/>`,
  larangan: `<circle cx="24" cy="24" r="19" fill="#fff" stroke="${R}" stroke-width="4"/>
    <path d="M19 33V19a2 2 0 0 1 4 0v-4a2 2 0 0 1 4 0v3a2 2 0 0 1 4 0v3a2 2 0 0 1 4 0v8c0 5-3 8-8 8h-2c-3 0-5-1-7-4l-3-5a2 2 0 0 1 3.4-2z" fill="#8a1f17"/>
    <path d="M11 11l26 26" stroke="${R}" stroke-width="4" stroke-linecap="round"/>`,
  paket: `<path d="M24 26 4 17l20-9 20 9z" fill="${Y}"/><path d="M4 24l20 9 20-9" fill="none" stroke="${YD}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M4 31l20 9 20-9" fill="none" stroke="${Y}" stroke-width="4" stroke-linejoin="round"/>`,
  bag: `<path d="M17 15v-3a7 7 0 0 1 14 0v3" fill="none" stroke="${YD}" stroke-width="3" stroke-linecap="round"/>
    <path d="M9 15h30l2 26a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3z" fill="${Y}"/><path d="M9 15h30l.5 6H8.5z" fill="${YD}" opacity=".35"/>
    <circle cx="18" cy="22" r="1.8" fill="${GD}"/><circle cx="30" cy="22" r="1.8" fill="${GD}"/>`,
  hotel: `<rect x="13" y="4" width="22" height="7" rx="1.5" fill="${YD}"/><text x="24" y="9.6" font-size="5" font-weight="800" fill="#fff" text-anchor="middle" font-family="Arial,sans-serif">HOTEL</text>
    <rect x="7" y="12" width="34" height="32" rx="2" fill="${Y}"/>
    <g fill="#fff"><rect x="12" y="17" width="6" height="5"/><rect x="21" y="17" width="6" height="5"/><rect x="30" y="17" width="6" height="5"/><rect x="12" y="26" width="6" height="5"/><rect x="30" y="26" width="6" height="5"/></g>
    <rect x="20" y="30" width="8" height="14" fill="${GD}"/>`,
  book: `<path d="M10 4h20l10 10v28a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="#fff" stroke="#c9ccd1" stroke-width="1.5"/>
    <path d="M30 4v10h10" fill="#e8e9ec"/><rect x="4" y="22" width="30" height="14" rx="2.5" fill="${R}"/>
    <text x="19" y="32.6" font-size="10" font-weight="800" fill="#fff" text-anchor="middle" font-family="Arial,sans-serif">PDF</text>`,
  tawaf: `<path d="M8 19A17 17 0 0 1 38 13" fill="none" stroke="${Y}" stroke-width="3.2" stroke-linecap="round"/><path d="M39 7l-1 7-7-1.5" fill="none" stroke="${Y}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M40 29A17 17 0 0 1 10 35" fill="none" stroke="${Y}" stroke-width="3.2" stroke-linecap="round"/><path d="M9 41l1-7 7 1.5" fill="none" stroke="${Y}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M14 18l10-4 10 4v16l-10 4-10-4z" fill="${K}"/><path d="M14 18l10 4 10-4" fill="none" stroke="#3a3a3d" stroke-width="1"/><path d="M24 22v16" stroke="#3a3a3d" stroke-width="1"/>
    <path d="M14 22.5l10 4 10-4" fill="none" stroke="${Y}" stroke-width="2.4"/>`,
  sai: `<path d="M2 40l12-16 8 9 6-7 18 14z" fill="${Y}"/><path d="M14 24l4 4.5-3 1.5z" fill="#fff4d6"/><path d="M28 26l3.5 3-3 1z" fill="#fff4d6"/>
    <path d="M10 15c6-6 22-7 28 1" fill="none" stroke="${YD}" stroke-width="3" stroke-linecap="round"/><path d="M39 10l-.5 7-6.5-1" fill="none" stroke="${YD}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  calendar: `<rect x="5" y="8" width="38" height="35" rx="4" fill="#fff" stroke="${Y}" stroke-width="3"/><path d="M5 12a4 4 0 0 1 4-4h30a4 4 0 0 1 4 4v6H5z" fill="${Y}"/>
    <path d="M15 4v8M33 4v8" stroke="${YD}" stroke-width="3.2" stroke-linecap="round"/>
    <g fill="${Y}"><rect x="11" y="23" width="6" height="5" rx="1"/><rect x="21" y="23" width="6" height="5" rx="1"/><rect x="31" y="23" width="6" height="5" rx="1"/><rect x="11" y="32" width="6" height="5" rx="1"/><rect x="21" y="32" width="6" height="5" rx="1"/><rect x="31" y="32" width="6" height="5" rx="1"/></g>`,
  idcard: `<circle cx="12" cy="15" r="5" fill="${YD}"/><circle cx="36" cy="15" r="5" fill="${YD}"/><path d="M2 34a10 10 0 0 1 20 0z" fill="${YD}"/><path d="M26 34a10 10 0 0 1 20 0z" fill="${YD}"/>
    <circle cx="24" cy="14" r="6.5" fill="${Y}"/><path d="M11 40a13 13 0 0 1 26 0z" fill="${Y}"/>`,
  phone: `<path d="M24 4a20 20 0 0 0-17.3 30L4 44l10.3-2.7A20 20 0 1 0 24 4z" fill="#25D366"/>
    <path d="M17.5 14.5c.6-.6 1.6-.6 2 .2l2 4.2c.3.6.1 1.3-.4 1.7l-1.3 1.1a14 14 0 0 0 6.6 6.6l1.1-1.3c.4-.5 1.1-.7 1.7-.4l4.2 2c.8.4.8 1.4.2 2l-1.6 1.7c-1 1-2.5 1.3-3.9.8A20 20 0 0 1 15.9 22c-.5-1.4-.2-2.9.8-3.9z" fill="#fff"/>`,
  clock: `<circle cx="24" cy="24" r="19" fill="${G}"/><circle cx="24" cy="24" r="14.5" fill="#fff"/><path d="M24 15v10l7 4" stroke="${GD}" stroke-width="3.2" stroke-linecap="round" fill="none"/><circle cx="24" cy="24" r="2.2" fill="${Y}"/>`,
  steps: `<rect x="5" y="6" width="38" height="36" rx="5" fill="${G}"/><g fill="${Y}"><circle cx="13" cy="15" r="3"/><circle cx="13" cy="24" r="3"/><circle cx="13" cy="33" r="3"/></g>
    <path d="M20 15h16M20 24h16M20 33h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  landmark: `<path d="M24 4 5 14h38z" fill="${Y}"/><rect x="5" y="14" width="38" height="3" fill="${YD}"/><g fill="${G}"><rect x="9" y="19" width="5" height="17"/><rect x="18" y="19" width="5" height="17"/><rect x="27" y="19" width="5" height="17"/><rect x="36" y="19" width="5" height="17"/></g><rect x="4" y="37" width="40" height="6" rx="1.5" fill="${YD}"/>`,
  map: `<path d="M4 10l13-5 14 5 13-5v33l-13 5-14-5-13 5z" fill="#e7f4ed"/><path d="M17 5v33M31 10v33" stroke="#9bd0b5" stroke-width="2"/>
    <path d="M24 40s-9-8-9-15a9 9 0 0 1 18 0c0 7-9 15-9 15z" fill="${R}"/><circle cx="24" cy="25" r="3.4" fill="#fff"/>`,
  affiliate: `<circle cx="14" cy="13" r="6" fill="${G}"/><path d="M3 33a11 11 0 0 1 22 0z" fill="${G}"/><circle cx="34" cy="13" r="6" fill="${GD}"/><path d="M23 33a11 11 0 0 1 22 0z" fill="${GD}"/>
    <circle cx="24" cy="36" r="10" fill="${Y}" stroke="#fff" stroke-width="2"/><text x="24" y="40.5" font-size="12" font-weight="800" fill="#fff" text-anchor="middle" font-family="Arial,sans-serif">Rp</text>`,
  live: `<rect x="3" y="9" width="42" height="30" rx="6" fill="${R}"/><path d="M20 17v14l12-7z" fill="#fff"/><circle cx="38" cy="15" r="3" fill="#fff"/><rect x="15" y="41" width="18" height="3" rx="1.5" fill="${K}"/>`,
  vaksin: `<rect x="19" y="4" width="10" height="5" rx="1.5" fill="${K}"/><rect x="22" y="9" width="4" height="4" fill="${K}"/><rect x="15" y="13" width="18" height="24" rx="3" fill="#fff" stroke="${G}" stroke-width="2.6"/><rect x="18" y="22" width="12" height="12" rx="1.5" fill="${G}"/><path d="M22 28h4M24 26v4" stroke="#fff" stroke-width="2"/><path d="M24 37v8" stroke="${K}" stroke-width="2"/><circle cx="38" cy="36" r="8" fill="${Y}"/><path d="M34.5 36l2.5 2.5 4.5-5" stroke="#fff" stroke-width="2.2" fill="none"/>`,
  imam: `<path d="M24 3v5" stroke="${Y}" stroke-width="2"/><circle cx="24" cy="3" r="2" fill="${Y}"/><path d="M12 22a12 12 0 0 1 24 0z" fill="${G}"/><rect x="10" y="22" width="28" height="20" rx="1.5" fill="#fff" stroke="${G}" stroke-width="2.4"/><path d="M20 42V33a4 4 0 0 1 8 0v9z" fill="${G}"/><rect x="3" y="14" width="5" height="28" rx="1" fill="${GD}"/><rect x="40" y="14" width="5" height="28" rx="1" fill="${GD}"/><path d="M33 11a6 6 0 1 0 6 8 5 5 0 1 1-6-8z" fill="${Y}"/>`,
  check: `<rect x="7" y="6" width="34" height="38" rx="4" fill="${Y}"/><rect x="16" y="3" width="16" height="7" rx="2" fill="${YD}"/><rect x="11" y="13" width="26" height="27" rx="2" fill="#fff"/>
    <path d="M15 21l3 3 5-6M15 32l3 3 5-6" stroke="${G}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 21h6M27 32h6" stroke="#c9ccd1" stroke-width="2.6" stroke-linecap="round"/>`
};
export const icc = (name) => `<svg class="icc" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${S[name] || S.doa}</svg>`;

/* Ikon solid (warna mengikuti currentColor) untuk dashboard admin */
const P = {
  gear: `<path fill-rule="evenodd" d="M27.6 4l1.1 5.1a15 15 0 0 1 3.9 2.3l5-1.6 3.6 6.2-3.9 3.5a15 15 0 0 1 0 4.5l3.9 3.5-3.6 6.2-5-1.6a15 15 0 0 1-3.9 2.3L27.6 44h-7.2l-1.1-5.1a15 15 0 0 1-3.9-2.3l-5 1.6-3.6-6.2 3.9-3.5a15 15 0 0 1 0-4.5l-3.9-3.5 3.6-6.2 5 1.6a15 15 0 0 1 3.9-2.3L20.4 4zM24 17a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"/>`,
  paket: `<path d="M24 3 6 12.5l18 9.5 18-9.5z"/><path d="M4.5 15.5 22 25v20L4.5 35.5z" opacity=".8"/><path d="M43.5 15.5 26 25v20l17.5-9.5z" opacity=".55"/>`,
  bag: `<path d="M17 14v-3a7 7 0 0 1 14 0v3h-3v-3a4 4 0 0 0-8 0v3z"/><path d="M8 15h32l2 25a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4zm10 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm12 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>`,
  hotel: `<path d="M4 10h4v14h32a4 4 0 0 1 4 4v12h-4v-4H8v4H4z"/><path d="M10 14h11a4 4 0 0 1 4 4v4H10z" opacity=".8"/><path d="M27 16h9a4 4 0 0 1 4 4v2H27z" opacity=".8"/>`,
  calendar: `<path d="M14 3h4v5h12V3h4v5h5a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4h5zM9 18v22h30V18z"/><path d="M13 22h6v5h-6zM21 22h6v5h-6zM29 22h6v5h-6zM13 31h6v5h-6zM21 31h6v5h-6z"/>`,
  book: `<path d="M3 9c7-2 14-1 19 3v29c-5-3-12-4-19-2z"/><path d="M45 9c-7-2-14-1-19 3v29c5-3 12-4 19-2z" opacity=".8"/><path d="M1 13v29c8-2 16-1 23 3 7-4 15-5 23-3V13h-2v26c-7-1.5-14-.5-21 3-7-3.5-14-4.5-21-3V13z" opacity=".6"/>`,
  users: `<circle cx="24" cy="13" r="7"/><path d="M10 42a14 14 0 0 1 28 0z"/><circle cx="10" cy="17" r="5" opacity=".75"/><circle cx="38" cy="17" r="5" opacity=".75"/><path d="M0 38a10 10 0 0 1 13-9.5A17 17 0 0 0 8 38zM48 38a10 10 0 0 0-13-9.5A17 17 0 0 1 40 38z" opacity=".75"/>`,
  doa: `<path d="M24 5 5 15h38z"/><path d="M8 18h5v18H8zM17 18h5v18h-5zM26 18h5v18h-5zM35 18h5v18h-5z" opacity=".8"/><path d="M4 39h40v5H4z"/>`,
  affiliate: `<circle cx="13" cy="12" r="6"/><path d="M2 32a11 11 0 0 1 22 0z"/><circle cx="35" cy="12" r="6" opacity=".75"/><path d="M24 32a11 11 0 0 1 22 0z" opacity=".75"/><circle cx="24" cy="36" r="10"/><path d="M20 36h8M24 32v8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`,
  vaksin: `<rect x="18" y="3" width="12" height="5" rx="1.5"/><rect x="14" y="10" width="20" height="26" rx="3"/><path d="M22 36h4v9h-4z"/><path fill="#fff" d="M22 17h4v5h5v4h-5v5h-4v-5h-5v-4h5z"/>`,
  quote: `<path d="M4 8h40a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H20l-10 8v-8H4a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z"/><path d="M12 27c0-6 3-9 7-10l1 2c-2 1-3 2-3 4h3v6h-8zM26 27c0-6 3-9 7-10l1 2c-2 1-3 2-3 4h3v6h-8z" fill="#fff"/>`,
  chart: `<rect x="6" y="26" width="8" height="16" rx="1.5"/><rect x="19" y="18" width="8" height="24" rx="1.5"/><rect x="32" y="9" width="8" height="33" rx="1.5"/>`
};
export const icp = (name) => `<svg class="icp" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" focusable="false">${P[name] || P.doa}</svg>`;
