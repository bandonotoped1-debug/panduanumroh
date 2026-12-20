/* Quotes berjalan di Beranda: slide otomatis, bisa digeser, isi diatur admin (tabel travel_quotes).
   Bila belum ada data dari admin / offline, tampil kutipan bawaan yang bersumber jelas. */
import { esc } from "./utils.js";
import { loadInto, onLeave } from "./data.js";

export const DEFAULT_QUOTES = [
  { text: "Dari umroh ke umroh berikutnya adalah penghapus dosa di antara keduanya, dan haji yang mabrur tidak ada balasan baginya selain surga.", source: "HR. Al-Bukhari no. 1773 & Muslim no. 1349" },
  { text: "Dan sempurnakanlah ibadah haji dan umroh karena Allah.", source: "QS. Al-Baqarah: 196" },
  { text: "Umroh di bulan Ramadhan setara dengan (pahala) haji.", source: "HR. Al-Bukhari no. 1782 & Muslim no. 1256" },
  { text: "Shalat di masjidku ini lebih baik daripada seribu shalat di masjid lainnya, kecuali Masjidil Haram.", source: "HR. Al-Bukhari no. 1190 & Muslim no. 1394" },
  { text: "Berbekallah, dan sesungguhnya sebaik-baik bekal adalah takwa.", source: "QS. Al-Baqarah: 197" },
  { text: "Iringilah haji dengan umroh, karena keduanya menghilangkan kefakiran dan dosa sebagaimana alat peniup api menghilangkan karat besi.", source: "HR. At-Tirmidzi no. 810 & An-Nasa'i no. 2631" }
];

const INTERVAL = 6000;

export function mountQuotes(el) {
  if (!el) return;
  let items = [], i = 0, timer = null, paused = false;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const go = (n) => {
    if (!items.length) return;
    i = (n + items.length) % items.length;
    el.querySelector(".q-track").style.transform = `translateX(${-i * 100}%)`;
    el.querySelectorAll(".q-dot").forEach((d, k) => { d.classList.toggle("on", k === i); d.setAttribute("aria-current", k === i ? "true" : "false"); });
    el.querySelectorAll(".q-slide").forEach((s, k) => s.setAttribute("aria-hidden", k === i ? "false" : "true"));
  };
  const stop = () => { clearInterval(timer); timer = null; };
  const start = () => { stop(); if (items.length > 1 && !paused) timer = setInterval(() => { if (!document.hidden) go(i + 1); }, INTERVAL); };

  const render = (rows) => {
    const list = (rows || []).filter((r) => r && r.text);
    items = list.length ? list : DEFAULT_QUOTES;
    i = Math.min(i, items.length - 1);
    el.innerHTML = `<div class="q-box" role="region" aria-roledescription="carousel" aria-label="Kutipan Al-Qur'an & hadits">
        <span class="q-mark" aria-hidden="true">“</span>
        <div class="q-view"><div class="q-track${reduce ? " no-anim" : ""}">${items.map((q, k) => `
          <figure class="q-slide" aria-roledescription="slide" aria-label="${k + 1} dari ${items.length}">
            <blockquote>${esc(q.text)}</blockquote>${q.source ? `<figcaption>— ${esc(q.source)}</figcaption>` : ""}
          </figure>`).join("")}</div></div>
        ${items.length > 1 ? `<div class="q-nav">
          <button class="q-arrow" type="button" data-q="-1" aria-label="Kutipan sebelumnya">‹</button>
          <div class="q-dots">${items.map((_, k) => `<button class="q-dot" type="button" data-qi="${k}" aria-label="Kutipan ${k + 1}"></button>`).join("")}</div>
          <button class="q-arrow" type="button" data-q="1" aria-label="Kutipan berikutnya">›</button>
        </div>` : ""}
      </div>`;
    el.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => { go(i + Number(b.dataset.q)); start(); }));
    el.querySelectorAll("[data-qi]").forEach((b) => (b.onclick = () => { go(Number(b.dataset.qi)); start(); }));
    let x0 = null;
    const view = el.querySelector(".q-view");
    view.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; paused = true; stop(); }, { passive: true });
    view.addEventListener("touchend", (e) => {
      if (x0 != null) { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); }
      x0 = null; paused = false; start();
    });
    el.onmouseenter = () => { paused = true; stop(); };
    el.onmouseleave = () => { paused = false; start(); };
    go(i); start();
  };

  render(null);
  loadInto("travel_quotes", { active: true, order: [["sort_order", true], ["created_at", true]] }, (rows) => { if (rows && rows.length) render(rows); });
  onLeave(stop);
}
