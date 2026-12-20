/* Siaran langsung Makkah & Madinah dari YouTube (saluran resmi TV Saudi).
   Video baru dimuat setelah tombol Putar ditekan, agar hemat kuota. */
import { esc, pageHead } from "./utils.js";

const CHANNELS = {
  Makkah: { id: "UCos52azQNBgW63_9uDJoPDA", title: "Live Masjidil Haram, Makkah", desc: "Siaran langsung dari Masjidil Haram (saluran TV Al-Qur'an Al-Karim, Arab Saudi).", ico: "🕋" },
  Madinah: { id: "UCROKYPep-UuODNwyipe6JMw", title: "Live Masjid Nabawi, Madinah", desc: "Siaran langsung dari Masjid Nabawi (saluran TV resmi Arab Saudi dari Madinah).", ico: "🕌" }
};

function live(app, sub) {
  const city = sub === "Madinah" ? "Madinah" : "Makkah";
  const c = CHANNELS[city];
  const yt = `https://www.youtube.com/channel/${c.id}/live`;
  app.innerHTML = `${pageHead("Live Makkah & Madinah", "Siaran langsung 24 jam dari YouTube")}
    <div class="seg" role="tablist">${Object.keys(CHANNELS).map((k) => `<a class="seg-btn ${k === city ? "active" : ""}" role="tab" aria-selected="${k === city}" href="#/live/${k}">${CHANNELS[k].ico} ${k}</a>`).join("")}</div>
    <div class="card live-card">
      <div class="live-head"><span class="live-dot" aria-hidden="true"></span><h3>${esc(c.title)}</h3></div>
      <div class="live-frame" id="liveFrame">
        <button class="live-play" id="livePlay" type="button" aria-label="Putar siaran langsung ${esc(city)}">
          ${city === "Makkah" ? `<img src="/assets/images/hero-light.svg" alt="" width="600" height="300">` : `<span class="live-big" aria-hidden="true">🕌</span>`}
          <span class="live-btn">▶ Putar Live ${esc(city)}</span>
        </button>
      </div>
      <p class="small muted">${esc(c.desc)} Memakai kuota internet; disarankan menggunakan Wi-Fi.</p>
      <div class="btn-row">
        <a class="btn outline" href="${esc(yt)}" target="_blank" rel="noopener">📺 Buka di Aplikasi YouTube</a>
      </div>
      <p class="small muted">Bila video tidak tampil, siaran mungkin sedang jeda dari saluran. Tekan tombol “Buka di Aplikasi YouTube”.</p>
    </div>`;
  app.querySelector("#livePlay").onclick = () => {
    app.querySelector("#liveFrame").innerHTML = `<iframe src="https://www.youtube.com/embed/live_stream?channel=${esc(c.id)}&autoplay=1&playsinline=1" title="${esc(c.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  };
}

export const pages = { live };
