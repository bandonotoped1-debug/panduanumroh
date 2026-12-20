/* Siaran langsung Makkah & Madinah dari YouTube.
   - Admin bisa menempel link video live YouTube (Pengaturan Travel) → diputar di dalam aplikasi.
   - Tanpa link admin, atau bila pemilik video melarang diputar di situs lain,
     tombol besar membuka siaran resmi langsung di aplikasi YouTube. */
import { esc, pageHead, safeUrl } from "./utils.js";
import { ctx } from "./data.js";

const CHANNELS = {
  Makkah: { id: "UCos52azQNBgW63_9uDJoPDA", title: "Live Masjidil Haram, Makkah", desc: "Siaran langsung dari Masjidil Haram (saluran TV Al-Qur'an Al-Karim, Arab Saudi).", ico: "🕋" },
  Madinah: { id: "UCROKYPep-UuODNwyipe6JMw", title: "Live Masjid Nabawi, Madinah", desc: "Siaran langsung dari Masjid Nabawi (saluran TV resmi Arab Saudi dari Madinah).", ico: "🕌" }
};

/* Ambil ID video dari link YouTube (watch?v=, youtu.be/, /live/, /embed/, /shorts/) */
export function ytId(u) {
  const url = safeUrl(u);
  if (!url) return "";
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : "";
}

function live(app, sub) {
  const city = sub === "Madinah" ? "Madinah" : "Makkah";
  const c = CHANNELS[city];
  const s = ctx.settings || {};
  const custom = city === "Makkah" ? s.live_makkah_url : s.live_madinah_url;
  const vid = ytId(custom);
  const yt = vid ? `https://www.youtube.com/watch?v=${vid}` : (safeUrl(custom) || `https://www.youtube.com/channel/${c.id}/live`);
  app.innerHTML = `${pageHead("Live Makkah & Madinah", "Siaran langsung 24 jam dari YouTube")}
    <div class="seg" role="tablist">${Object.keys(CHANNELS).map((k) => `<a class="seg-btn ${k === city ? "active" : ""}" role="tab" aria-selected="${k === city}" href="#/live/${k}">${CHANNELS[k].ico} ${k}</a>`).join("")}</div>
    <div class="card live-card">
      <div class="live-head"><span class="live-dot" aria-hidden="true"></span><h3>${esc(c.title)}</h3></div>
      <div class="live-frame" id="liveFrame">
        ${vid ? `<button class="live-play" id="livePlay" type="button" aria-label="Putar siaran langsung ${esc(city)}">` : `<a class="live-play" href="${esc(yt)}" target="_blank" rel="noopener" aria-label="Tonton siaran langsung ${esc(city)} di YouTube">`}
          ${vid ? `<img src="https://i.ytimg.com/vi/${esc(vid)}/hqdefault.jpg" alt="" width="480" height="360" onerror="this.remove()">` : city === "Makkah" ? `<img src="/assets/images/hero-light.svg" alt="" width="600" height="300">` : `<span class="live-big" aria-hidden="true">🕌</span>`}
          <span class="live-btn">▶ ${vid ? "Putar" : "Tonton"} Live ${esc(city)}</span>
        ${vid ? `</button>` : `</a>`}
      </div>
      <p class="small muted">${esc(c.desc)} ${vid ? "" : "Ketuk gambar di atas: siaran dibuka di aplikasi YouTube."} Memakai kuota internet; disarankan menggunakan Wi-Fi.</p>
      <a class="btn wide-btn" href="${esc(yt)}" target="_blank" rel="noopener">📺 Buka di Aplikasi YouTube</a>
      ${vid ? `<p class="small muted">Bila muncul “Video tidak tersedia”, pemilik siaran melarang diputar di luar YouTube. Gunakan tombol “Buka di Aplikasi YouTube”.</p>` : ""}
    </div>`;
  const play = app.querySelector("#livePlay");
  if (play) play.onclick = () => {
    app.querySelector("#liveFrame").innerHTML = `<iframe src="https://www.youtube.com/embed/${esc(vid)}?autoplay=1&playsinline=1&rel=0" title="${esc(c.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  };
}

export const pages = { live };
