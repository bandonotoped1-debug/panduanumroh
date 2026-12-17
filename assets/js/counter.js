/* Penghitung Tawaf & Sa'i — tersimpan di localStorage ("counter:tawaf" / "counter:sai").
   Sa'i dimulai di Shafa: perjalanan ganjil Shafa→Marwah, genap Marwah→Shafa,
   perjalanan ke-7 berakhir di Marwah. Tidak ada bacaan khusus per putaran. */
import { esc, toast, store, confirmSheet, pageHead, doaCard } from "./utils.js";
import { CONTENT } from "./content-default.js";

const TOTAL = 7;
const R = 54, CIRC = 2 * Math.PI * R;
const load = (k) => store.get("counter:" + k, { count: 0 });
const save = (k, v) => store.set("counter:" + k, v);

/** Arah perjalanan sa'i ke-n (1..7) */
export const saiLeg = (n) => (n % 2 === 1 ? ["Shafa", "Marwah"] : ["Marwah", "Shafa"]);

function counter(app, sub) {
  const mode = sub === "sai" ? "sai" : "tawaf";
  const st = load(mode);
  if (!Number.isInteger(st.count) || st.count < 0 || st.count > TOTAL) st.count = 0;
  const unit = mode === "tawaf" ? "putaran" : "perjalanan";
  const ids = mode === "tawaf" ? ["hajar-aswad", "rukun-yamani", "maqam", "zamzam"] : ["mendekati-shafa", "shafa-marwah", "lampu-hijau"];
  const doas = CONTENT.doaUmroh.filter((d) => ids.includes(d.id));

  app.innerHTML = `${pageHead(mode === "tawaf" ? "Counter Tawaf" : "Counter Sa'i", "Hitungan tersimpan otomatis di HP ini")}
    <div class="seg" role="tablist">
      <a class="seg-btn ${mode === "tawaf" ? "active" : ""}" role="tab" aria-selected="${mode === "tawaf"}" href="#/counter/tawaf">🔄 Tawaf</a>
      <a class="seg-btn ${mode === "sai" ? "active" : ""}" role="tab" aria-selected="${mode === "sai"}" href="#/counter/sai">⛰️ Sa'i</a>
    </div>
    <div class="grid-lg-2">
    <div class="card counter-wrap">
      <div id="dirBox"></div>
      <div class="ring" aria-hidden="true">
        <svg viewBox="0 0 120 120"><circle class="track" cx="60" cy="60" r="${R}" fill="none" stroke-width="10"/>
        <circle class="bar" id="ringBar" cx="60" cy="60" r="${R}" fill="none" stroke-width="10" stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC}"/></svg>
        <div class="ring-center"><div class="ring-num" id="ringNum">0</div><div class="ring-sub">dari ${TOTAL} ${unit}</div></div>
      </div>
      <div class="dots" id="dots"></div>
      <p class="sr-only" aria-live="assertive" id="liveCount"></p>
      <div id="doneMsg"></div>
      <button class="big-btn" id="plusBtn"></button>
      <div class="btn-row center-x">
        <button class="btn outline" id="undoBtn">↶ Kurangi 1</button>
        <button class="btn danger" id="resetBtn">⟲ Reset</button>
      </div>
    </div>
    <div>
      <div class="notice">Tidak ada bacaan khusus untuk setiap putaran tawaf maupun perjalanan sa'i. Selain bacaan di tempat yang dicontohkan Nabi ﷺ di bawah ini, perbanyak zikir, doa, dan bacaan Al-Qur'an yang Anda hafal.</div>
      <h3>📿 Bacaan yang dicontohkan ${mode === "tawaf" ? "saat tawaf" : "saat sa'i"}</h3>
      ${doas.map(doaCard).join("")}
    </div>
    </div>`;

  const $ = (s) => app.querySelector(s);
  const render = (announce) => {
    const c = st.count;
    $("#ringNum").textContent = c;
    $("#ringBar").style.strokeDashoffset = CIRC * (1 - c / TOTAL);
    $("#dots").innerHTML = Array.from({ length: TOTAL }, (_, i) => `<span class="${i < c ? "done" : ""}">${i + 1}</span>`).join("");
    const plus = $("#plusBtn");
    plus.disabled = c >= TOTAL;
    plus.textContent = c >= TOTAL ? "✓ Selesai" : `+1 ${mode === "tawaf" ? "Putaran" : "Perjalanan"} (ke-${c + 1})`;
    $("#undoBtn").disabled = c === 0;
    if (mode === "sai") {
      if (c >= TOTAL) $("#dirBox").innerHTML = `<div class="direction">🏁 Sa'i selesai di <b>Marwah</b></div>`;
      else { const [a, b] = saiLeg(c + 1); $("#dirBox").innerHTML = `<div class="direction">Perjalanan ke-${c + 1}: <b>${a} → ${b}</b></div>`; }
    } else {
      $("#dirBox").innerHTML = c >= TOTAL ? "" : `<div class="direction">Putaran ke-${c + 1} • mulai &amp; akhiri di garis Hajar Aswad${c < 3 ? "<br><small>Putaran 1–3: laki-laki dianjurkan raml (berjalan cepat)</small>" : ""}</div>`;
    }
    $("#doneMsg").innerHTML = c >= TOTAL
      ? `<div class="done-msg">Alhamdulillah, ${mode === "tawaf" ? "tawaf 7 putaran selesai. Lanjutkan shalat 2 rakaat di belakang Maqam Ibrahim (bila memungkinkan), lalu minum Zamzam." : "sa'i 7 perjalanan selesai di Marwah. Lanjutkan tahallul (mencukur/memendekkan rambut)."}</div>`
      : "";
    if (announce) $("#liveCount").textContent = `${mode === "tawaf" ? "Putaran" : "Perjalanan"} ${c} dari ${TOTAL}`;
  };
  render(false);

  $("#plusBtn").onclick = () => {
    if (st.count >= TOTAL) return;
    st.count++; st.updatedAt = Date.now(); save(mode, st);
    if (navigator.vibrate) navigator.vibrate(st.count >= TOTAL ? [60, 60, 120] : 40);
    render(true);
    if (st.count >= TOTAL) toast(`Alhamdulillah, selesai 7 ${unit}`, "ok");
  };
  $("#undoBtn").onclick = () => { if (st.count <= 0) return; st.count--; save(mode, st); render(true); toast("Hitungan dikurangi 1"); };
  $("#resetBtn").onclick = () =>
    confirmSheet(`Reset hitungan ${mode === "tawaf" ? "tawaf" : "sa'i"}?`, `Hitungan saat ini (${st.count}) akan kembali ke 0.`, "Ya, Reset", () => {
      st.count = 0; save(mode, st); render(true); toast("Hitungan direset ke 0", "ok");
    });
}

export const pages = { counter };
