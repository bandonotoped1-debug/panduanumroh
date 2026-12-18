/* Panduan ibadah: zikir & doa, amalan sesuai hadits, larangan ihram, tata cara,
   kategori tambahan dari travel, buku panduan PDF, dan checklist barang bawaan.
   Sumber: tabel guide_categories + guide_contents (global & milik travel).
   Bila database belum terhubung / belum berisi, memakai konten bawaan aplikasi. */
import { esc, cache, store, toast, safeUrl, tglPendek, confirmSheet, openSheet, closeSheet, skeletonCards, emptyBox, errorBox, pageHead, doaCard } from "./utils.js";
import { ctx, loadInto } from "./data.js";
import { CONTENT } from "./content-default.js";
import { LABELS } from "./labels.js";
import { iluAmalan, iluLarangan } from "./ilustrasi.js";

/* ---------- Konten dari database (sekali per sesi, cache ringan untuk offline) ---------- */
let guidePromise = null;
export function loadGuideDb() {
  if (guidePromise) return guidePromise;
  guidePromise = (async () => {
    if (ctx.demo || !ctx.travel) return null;
    const key = "guide:" + ctx.slug;
    const c = cache.get(key);
    if (!ctx.client) return c ? c.v : null;
    try {
      const f = `travel_id.is.null,travel_id.eq.${ctx.travel.id}`;
      const [cats, items] = await Promise.all([
        ctx.client.from("guide_categories").select("*").or(f).eq("is_published", true).order("sort_order"),
        ctx.client.from("guide_contents").select("*").or(f).eq("is_published", true).order("sort_order")
      ]);
      if (cats.error) throw cats.error;
      if (items.error) throw items.error;
      const v = { cats: cats.data || [], items: items.data || [] };
      cache.set(key, v);
      return v;
    } catch (e) {
      console.warn("Konten panduan dari database gagal dimuat:", e.message);
      guidePromise = null;
      return c ? c.v : null;
    }
  })();
  return guidePromise;
}

const toDoa = (r) => ({ id: r.id, title: r.title, ar: r.arabic, latin: r.latin, arti: r.translation, source: r.reference, note: r.body || r.note, when: r.when_text, repeat: r.repeat_text, section: r.section });

/** Kategori (dengan isinya) dari DB untuk satu jenis; null bila tidak ada → pakai bawaan */
async function dbKind(kind) {
  const g = await loadGuideDb();
  if (!g) return null;
  // Kategori milik travel menimpa kategori global dengan slug yang sama
  const bySlug = new Map();
  g.cats.filter((c) => c.kind === kind).forEach((c) => { if (!bySlug.has(c.slug) || c.travel_id) bySlug.set(c.slug, c); });
  const cats = [...bySlug.values()].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
    .map((c) => ({ ...c, items: g.items.filter((i) => i.category_id === c.id) }))
    .filter((c) => c.items.length);
  return cats.length ? cats : null;
}

/* ---------- Hub panduan ---------- */
function panduan(app) {
  const tiles = [
    ["#/doa", "📿", "Zikir & Doa", "Arab • latin • arti"],
    ["#/amalan", "✨", LABELS.amalan, "Berdasarkan dalil"],
    ["#/larangan", "⛔", "Larangan Ihram", "& yang dibolehkan"],
    ["#/tatacara", "🕋", "Tata Cara Umroh", "Langkah demi langkah"],
    ["#/sholat", "🕰️", "Waktu Sholat Saudi", "Makkah & Madinah"],
    ["#/tempat", "🏛️", "Tempat Bersejarah", "Makkah & Madinah"],
    ["#/peta", "🧭", "Peta Interaktif", "Penanda & rute"],
    ["#/bawaan", "✅", "Barang Bawaan", "Checklist laki-laki & wanita"],
    ["#/buku", "📘", "Buku Panduan", "Baca / unduh PDF"]
  ];
  app.innerHTML = `${pageHead("Panduan Ibadah", LABELS.tagline)}
    <a class="ilu-banner" href="#/tatacara" aria-label="Lihat tata cara umroh bergambar"><img src="/assets/images/ilustrasi/alur.svg" alt="Alur umroh: 1 Ihram, 2 Tawaf, 3 Sa'i, 4 Tahallul" loading="lazy" width="600" height="230"><span>Lihat tata cara bergambar ›</span></a>
    <div class="list-cards" id="hub">${tiles.map(hubCard).join("")}</div>
    <div id="extraCats"></div>`;
  loadGuideDb().then((g) => {
    if (!g || !app.isConnected) return;
    const extra = g.cats.filter((c) => !["doa", "amalan", "larangan"].includes(c.kind));
    if (!extra.length) return;
    const el = app.querySelector("#extraCats");
    if (el) el.innerHTML = `<h3 class="section-title">Materi dari Travel</h3><div class="list-cards">${extra.map((c) => hubCard([`#/kategori/${encodeURIComponent(c.id)}`, c.icon || "📄", c.name, c.description || "Materi tambahan"])).join("")}</div>`;
  });
}
const hubCard = ([h, i, t, s]) => `<a class="link-card" href="${h}"><span class="lc-ico">${esc(i)}</span><span class="lc-txt"><b>${esc(t)}</b><small>${esc(s)}</small></span><span class="chev">›</span></a>`;

/* ---------- Zikir & Doa ---------- */
async function doa(app, sub) {
  app.innerHTML = `${pageHead("Zikir & Doa Umroh", "Teks Arab berharakat, latin, terjemahan & rujukan")}<div id="doaWrap">${skeletonCards(3)}</div>`;
  const token = ctx.routeToken;
  const db = await dbKind("doa");
  if (token !== ctx.routeToken) return;
  const tabs = db
    ? db.map((c) => ({ key: c.slug, name: c.name, items: c.items.map(toDoa) }))
    : [
        { key: "umroh", name: "Doa Umroh", items: CONTENT.doaUmroh },
        { key: "zikir", name: "Zikir", items: CONTENT.zikir },
        { key: "pilihan", name: "Doa Pilihan", items: CONTENT.doaPilihan }
      ];
  const active = tabs.find((t) => t.key === sub) || tabs[0];
  const all = tabs.flatMap((t) => t.items);
  app.querySelector("#doaWrap").innerHTML = `
    <div class="chips" role="tablist">${tabs.map((t) => `<a class="chip ${t === active ? "active" : ""}" role="tab" aria-selected="${t === active}" href="#/doa/${encodeURIComponent(t.key)}">${esc(t.name)}</a>`).join("")}</div>
    <div class="notice">Tidak ada doa khusus untuk setiap putaran tawaf maupun sa'i. Selain bacaan di tempat yang dicontohkan Nabi ﷺ, perbanyak zikir, doa, dan bacaan Al-Qur'an yang Anda hafal, dengan bahasa apa pun.</div>
    <button class="btn gold block big-btn-soft" id="readerBtn">📖 Baca Satu per Satu (huruf besar)</button>
    <input type="search" class="search" id="doaSearch" placeholder="🔎 Cari doa, mis. talbiyah, zamzam" aria-label="Cari doa">
    <div id="doaList">${byStage(active.items)}</div>`;
  const list = app.querySelector("#doaList");
  let shown = active.items;
  app.querySelector("#doaSearch").addEventListener("input", (e) => {
    const q = e.target.value.toLowerCase().trim();
    shown = (q ? all : active.items).filter((d) => !q || [d.title, d.latin, d.arti, d.when].join(" ").toLowerCase().includes(q));
    list.innerHTML = shown.length ? (q ? `<div class="masonry">${shown.map(doaCard).join("")}</div>` : byStage(shown)) : emptyBox("🔎", "Doa tidak ditemukan.");
  });
  app.querySelector("#readerBtn").onclick = () => shown.length ? openReader(shown, 0) : toast("Tidak ada doa untuk dibaca", "err");
}

/** Kelompokkan doa per tahap (bila punya section) */
function byStage(items) {
  if (!items.some((d) => d.section)) return `<div class="masonry">${items.map(doaCard).join("")}</div>`;
  const groups = [];
  items.forEach((d) => { const g = groups[groups.length - 1]; if (g && g.name === (d.section || "")) g.items.push(d); else groups.push({ name: d.section || "", items: [d] }); });
  return groups.map((g) => `${g.name ? `<h3 class="stage-title">${esc(g.name)}</h3>` : ""}<div class="masonry">${g.items.map(doaCard).join("")}</div>`).join("");
}

/* ---------- Mode baca satu per satu (ramah lansia) ---------- */
function openReader(items, start) {
  let i = start;
  const sheet = openSheet("Baca Doa", `<div id="rdBody" class="reader" aria-live="polite"></div>
    <div class="reader-nav">
      <button class="btn outline" id="rdPrev">‹ Sebelumnya</button>
      <span id="rdPos" class="rd-pos"></span>
      <button class="btn" id="rdNext">Berikutnya ›</button>
    </div>`, { wide: true });
  sheet.classList.add("reader-sheet");
  const draw = () => {
    const d = items[i];
    sheet.querySelector("#rdBody").innerHTML = `<h3 class="rd-title">${esc(d.title)}</h3>
      ${d.when ? `<p class="doa-when">🕘 ${esc(d.when)}</p>` : ""}${d.repeat ? `<span class="badge gold">${esc(d.repeat)}</span>` : ""}
      ${d.ar ? `<p class="arab rd-arab" lang="ar" dir="rtl">${esc(d.ar)}</p>` : ""}
      ${d.latin ? `<p class="latin">${esc(d.latin)}</p>` : ""}
      ${d.arti ? `<p class="arti"><b>Artinya:</b> ${esc(d.arti)}</p>` : ""}
      ${d.note ? `<div class="catatan">💡 ${esc(d.note)}</div>` : ""}
      ${d.source ? `<div class="sumber">📚 ${esc(d.source)}</div>` : ""}`;
    sheet.querySelector("#rdPos").textContent = `${i + 1} / ${items.length}`;
    sheet.querySelector("#rdPrev").disabled = i === 0;
    sheet.querySelector("#rdNext").textContent = i === items.length - 1 ? "Selesai ✓" : "Berikutnya ›";
    sheet.scrollTop = 0;
  };
  sheet.querySelector("#rdPrev").onclick = () => { if (i > 0) { i--; draw(); } };
  sheet.querySelector("#rdNext").onclick = () => { if (i < items.length - 1) { i++; draw(); } else closeSheet(); };
  let x0 = null;
  sheet.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  sheet.addEventListener("touchend", (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 70) sheet.querySelector(dx < 0 ? "#rdNext" : "#rdPrev").click();
  });
  draw();
}

/* ---------- Amalan sesuai hadits ---------- */
async function amalan(app) {
  app.innerHTML = `${pageHead(LABELS.amalanFull, "Setiap amalan disertai rujukan dalilnya")}<div id="amWrap">${skeletonCards(3)}</div>`;
  const token = ctx.routeToken;
  const db = await dbKind("amalan");
  if (token !== ctx.routeToken) return;
  const items = db ? db.flatMap((c) => c.items).map((r) => ({ title: r.title, desc: r.body || r.translation, source: r.reference, ar: r.arabic })) : CONTENT.amalan;
  app.querySelector("#amWrap").innerHTML = `<div class="ilu ilu-top"><img src="/assets/images/ilustrasi/amalan.svg" alt="Ilustrasi amalan umroh: jamaah ihram bertalbiyah di depan Ka'bah" loading="lazy"></div><div class="card">${items.map((s, i) => `
    <div class="list-item ilu-item">${iluAmalan(s.title)}<div class="list-num">${i + 1}</div>
      <div><h4>${esc(s.title)}</h4>${s.ar ? `<p class="arab sm" lang="ar" dir="rtl">${esc(s.ar)}</p>` : ""}<p>${esc(s.desc)}</p>${s.source ? `<p class="sumber flat">📚 ${esc(s.source)}</p>` : ""}</div>
    </div>`).join("")}</div>`;
}

/* ---------- Larangan ihram ---------- */
async function larangan(app) {
  app.innerHTML = `${pageHead("Larangan Saat Umroh", "Berlaku sejak niat ihram di miqat sampai tahallul")}<div id="lgWrap">${skeletonCards(3)}</div>`;
  const token = ctx.routeToken;
  const db = await dbKind("larangan");
  if (token !== ctx.routeToken) return;
  let groups = CONTENT.larangan;
  if (db) {
    const m = new Map();
    db.flatMap((c) => c.items).forEach((r) => {
      const g = r.section || "Larangan ihram";
      if (!m.has(g)) m.set(g, []);
      m.get(g).push({ title: r.title, desc: r.body || r.translation, source: r.reference });
    });
    groups = [...m].map(([group, items]) => ({ group, items }));
  }
  let n = 0;
  app.querySelector("#lgWrap").innerHTML = `
    <div class="ilu ilu-top"><img src="/assets/images/ilustrasi/larangan.svg" alt="Ilustrasi rambu larangan ihram" loading="lazy"></div>
    <div class="notice">Yang melanggar karena <b>lupa atau tidak tahu</b> tidak terkena denda, namun wajib segera menghentikannya begitu ingat/tahu.</div>
    ${groups.map((g) => `<div class="card"><h3>${esc(g.group)}</h3>${g.items.map((it) => `
      <div class="list-item ilu-item">${iluLarangan(it.title)}<div class="list-num danger">${++n}</div>
        <div><h4>${esc(it.title)}</h4><p>${esc(it.desc)}</p>${it.source ? `<p class="sumber flat">📚 ${esc(it.source)}</p>` : ""}</div></div>`).join("")}</div>`).join("")}
    <div class="card"><h3>✅ Yang Dibolehkan Saat Ihram</h3>
      <ul class="plain-list">${CONTENT.boleh.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`;
}

/* ---------- Tata cara ---------- */
function tatacara(app, sub) {
  const steps = CONTENT.tataCara;
  const idx = steps.findIndex((t) => t.slug === sub);
  if (idx >= 0) return tahap(app, idx);
  app.innerHTML = `${pageHead("Tata Cara Umroh", "Pilih tahap secara berurutan: 1 Ihram → 2 Tawaf → 3 Sa'i → 4 Tahallul")}
    <figure class="ilu ilu-top"><img src="/assets/images/ilustrasi/alur.svg" alt="Alur umroh: 1 Ihram, 2 Tawaf, 3 Sa'i, 4 Tahallul" width="600" height="230"></figure>
    <nav class="tahap-list" aria-label="Tahap umroh">${steps.map((s, i) => `
      <a class="tahap-tile" href="#/tatacara/${esc(s.slug)}">
        <span class="tahap-no">${i + 1}</span>
        <img src="${esc(s.img)}" alt="" loading="lazy" width="600" height="300">
        <span class="tahap-txt"><b>${s.icon} ${esc(s.step)}</b><small>${esc(s.short || "")}</small></span>
        <span class="tahap-go" aria-hidden="true">›</span>
      </a>`).join("")}
    </nav>
    <a class="btn big-start" href="#/tatacara/${esc(steps[0].slug)}">▶️ Mulai dari Tahap 1: ${esc(steps[0].step)}</a>
    <h3 class="section-title">🌟 Keutamaan Umroh</h3>
    <div class="masonry">${CONTENT.keutamaan.map((k) => doaCard(k)).join("")}</div>`;
}

/* Satu tahap: penjelasan, langkah, doa, dalil, tips, navigasi berurutan */
function tahap(app, i) {
  const steps = CONTENT.tataCara;
  const s = steps[i], prev = steps[i - 1], next = steps[i + 1];
  const doas = (s.doa || []).map((id) => CONTENT.doaUmroh.find((d) => d.id === id)).filter(Boolean);
  app.innerHTML = `${pageHead(`${i + 1}. ${esc(s.step)}`, `Tahap ${i + 1} dari ${steps.length}`)}
    <ol class="tahap-progress" aria-label="Urutan tahap">${steps.map((t, j) => `<li class="${j < i ? "done" : j === i ? "now" : ""}"><a href="#/tatacara/${esc(t.slug)}"${j === i ? ' aria-current="step"' : ""}><span>${j < i ? "✓" : j + 1}</span>${esc(t.slug === "sai" ? "Sa'i" : t.step.split(" ")[0])}</a></li>`).join("")}</ol>
    <figure class="ilu ilu-top"><img src="${esc(s.img)}" alt="Ilustrasi ${esc(s.step)}" width="600" height="300"></figure>
    <div class="card tahap-intro"><span class="badge gold">⚖️ ${esc(s.hukum || "")}</span><p>${esc(s.ringkas || "")}</p></div>
    <div class="card"><h3>📝 Langkah-langkah</h3><ol class="tahap-steps">${s.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ol></div>
    ${doas.length ? `<h3 class="section-title">📿 Bacaan & Doa pada Tahap Ini</h3><div class="masonry">${doas.map(doaCard).join("")}</div>` : ""}
    ${s.dalil ? `<div class="card"><h3>📚 Dalil</h3><ul class="plain-list dalil-list">${s.dalil.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div>` : ""}
    ${s.tips ? `<div class="notice info"><b>💡 Tips (terutama untuk lansia)</b><ul>${s.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}
    ${s.links ? `<div class="btn-row">${s.links.map(([h, l]) => `<a class="btn outline" href="${esc(h)}">${esc(l)}</a>`).join("")}</div>` : ""}
    <div class="tahap-nav">
      ${prev ? `<a class="btn outline" href="#/tatacara/${esc(prev.slug)}">‹ ${esc(prev.step.split(" ")[0])}</a>` : `<a class="btn outline" href="#/tatacara">‹ Daftar Tahap</a>`}
      ${next ? `<a class="btn" href="#/tatacara/${esc(next.slug)}">Lanjut: ${i + 2}. ${esc(next.slug === "sai" ? "Sa'i" : next.step.split(" ")[0])} ›</a>` : `<a class="btn" href="#/tatacara">✅ Selesai • Daftar Tahap</a>`}
    </div>`;
}

/* ---------- Kategori tambahan dari travel ---------- */
async function kategori(app, id) {
  app.innerHTML = `${pageHead("Materi Panduan")}<div id="ktWrap">${skeletonCards(2)}</div>`;
  const token = ctx.routeToken;
  const g = await loadGuideDb();
  if (token !== ctx.routeToken) return;
  const cat = g && g.cats.find((c) => String(c.id) === id);
  const el = app.querySelector("#ktWrap");
  if (!cat) { el.innerHTML = emptyBox("📄", "Materi tidak ditemukan atau belum dipublikasikan."); return; }
  app.querySelector(".page-title h2").textContent = cat.name;
  const items = g.items.filter((i) => i.category_id === cat.id).map(toDoa);
  el.innerHTML = items.length ? `<div class="masonry">${items.map(doaCard).join("")}</div>` : emptyBox("📄", "Belum ada isi pada materi ini.");
}

/* ---------- Buku panduan PDF ---------- */
function buku(app) {
  app.innerHTML = `${pageHead("Buku Panduan", "Baca langsung, buka di tab baru, atau unduh PDF")}<div id="list" class="grid-cards">${skeletonCards(2)}</div>`;
  const list = app.querySelector("#list");
  loadInto("guide_books", { active: true, order: [["sort_order", true], ["created_at", false]] }, (rows) => {
    if (rows === null) { list.innerHTML = errorBox(); return; }
    if (!rows.length) { list.innerHTML = emptyBox("📘", "Belum ada buku panduan yang diunggah travel."); return; }
    list.innerHTML = rows.map((b, i) => {
      const url = safeUrl(b.file_url);
      const size = b.file_size ? ` • ${(b.file_size / 1048576).toFixed(1)} MB` : "";
      const dl = url ? url + (url.includes("?") ? "&" : "?") + "download=" + encodeURIComponent((b.title || "buku-panduan").replace(/[^\w\- ]+/g, "") + ".pdf") : "";
      return `<article class="card"><div class="card-row">
        <div class="book-cover" aria-hidden="true">📘<small>PDF</small></div>
        <div class="grow"><h3>${esc(b.title)}</h3>
          ${b.description ? `<p class="muted small">${esc(b.description)}</p>` : ""}
          <p class="small muted">Diunggah ${esc(tglPendek(b.created_at))}${size}</p>
          ${url ? `<div class="btn-row"><button class="btn sm" data-read="${i}">📖 Baca</button><a class="btn sm outline" href="${esc(url)}" target="_blank" rel="noopener">↗ Buka</a><a class="btn sm outline" href="${esc(dl)}" download>⬇️ Unduh</a></div>` : `<p class="small muted">File belum tersedia.</p>`}
        </div></div></article>`;
    }).join("");
    list.querySelectorAll("[data-read]").forEach((btn) => (btn.onclick = () => {
      const b = rows[Number(btn.dataset.read)];
      const url = safeUrl(b.file_url);
      openSheet(b.title, `<div class="pdf-frame"><iframe src="${esc(url)}#view=FitH" title="${esc(b.title)}" loading="lazy"></iframe></div>
        <p class="small muted">PDF tidak tampil di HP Anda? Gunakan tombol <b>Buka</b> atau <b>Unduh</b>.</p>
        <div class="btn-row"><a class="btn outline" href="${esc(url)}" target="_blank" rel="noopener">↗ Buka di Tab Baru</a></div>`, { wide: true });
    }));
  });
}

/* ---------- Checklist barang bawaan (localStorage "bawaan:<kelompok>") ---------- */
function bawaan(app, sub) {
  const groups = Object.keys(CONTENT.bawaan);
  const g = groups.includes(sub) ? sub : store.get("bawaanGroup", groups[0]);
  const grp = groups.includes(g) ? g : groups[0];
  store.set("bawaanGroup", grp);
  const key = "bawaan:" + grp;
  const data = CONTENT.bawaan[grp];
  app.innerHTML = `${pageHead("Barang Bawaan", "Centang yang sudah disiapkan • tersimpan di HP ini")}
    <div class="seg">${groups.map((x) => `<a class="seg-btn ${x === grp ? "active" : ""}" href="#/bawaan/${x}">${x === "Wanita" ? "🧕" : "👳"} ${x}</a>`).join("")}</div>
    <div class="card"><div class="row-between"><b>Sudah disiapkan</b><b id="bwCount"></b></div><div class="progress"><div id="bwBar"></div></div></div>
    <div class="card" id="bwList"></div>
    <div class="notice info">🧺 ${esc(data.note)}</div>
    <div class="btn-row"><a class="btn outline" href="#/perlengkapan">🎒 Beli perlengkapan di travel</a><button class="btn danger" id="bwReset">⟲ Hapus semua centang</button></div>`;
  const draw = () => {
    const st = store.get(key, {});
    const done = data.items.filter((_, i) => st[i]).length;
    app.querySelector("#bwCount").textContent = `${done} / ${data.items.length}`;
    app.querySelector("#bwBar").style.width = (done / data.items.length) * 100 + "%";
    app.querySelector("#bwList").innerHTML = data.items.map(([n, q], i) => `
      <label class="check-item ${st[i] ? "done" : ""}"><input type="checkbox" data-i="${i}" ${st[i] ? "checked" : ""}>
        <span class="ci-name">${esc(n)}</span><span class="ci-qty">${esc(q)}</span></label>`).join("");
    app.querySelectorAll("#bwList input").forEach((c) => (c.onchange = () => {
      const s2 = store.get(key, {}); s2[c.dataset.i] = c.checked; store.set(key, s2);
      if (navigator.vibrate) navigator.vibrate(20);
      draw();
      if (data.items.every((_, i) => s2[i])) toast("Alhamdulillah, semua barang sudah siap!", "ok");
    }));
  };
  draw();
  app.querySelector("#bwReset").onclick = () => confirmSheet("Hapus semua centang?", `Checklist ${grp} akan dikosongkan kembali.`, "Ya, Hapus", () => { localStorage.removeItem(key); draw(); toast("Checklist dikosongkan", "ok"); });
}

export const pages = { panduan, doa, amalan, larangan, tatacara, kategori, buku, bawaan };
