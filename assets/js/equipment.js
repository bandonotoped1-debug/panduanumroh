/* Perlengkapan umroh: daftar, stok, keranjang (localStorage "cart"), ringkasan & pesan WA */
import { esc, rupiah, waLink, waNumber, toast, store, openSheet, closeSheet, confirmSheet, skeletonCards, emptyBox, errorBox, pageHead, debounce } from "./utils.js";
import { ctx, loadInto, travelName } from "./data.js";
import { photo } from "./packages.js";

const CART_KEY = "cart:" + ctx.slug;
let cart = store.get(CART_KEY, {});
const items = () => Object.values(cart).filter((i) => i.qty > 0);
const save = () => { store.set(CART_KEY, cart); updateCartBar(); };
const available = (it) => it.stock_status !== "habis" && !(it.stock != null && Number(it.stock) <= 0);
const maxQty = (it) => (it.stock != null && it.stock !== "" ? Math.max(0, Number(it.stock)) : 99);

export function updateCartBar() {
  const bar = document.getElementById("cartBar");
  if (!bar) return;
  const list = items();
  const show = list.length && /^#\/(perlengkapan|bawaan)/.test(location.hash);
  bar.classList.toggle("hidden", !show);
  if (!list.length) return;
  const total = list.reduce((s, i) => s + (Number(i.price) || 0) * i.qty, 0);
  const n = list.reduce((s, i) => s + i.qty, 0);
  document.getElementById("cartInfo").textContent = `${n} item • ${rupiah(total)}`;
}

function setQty(it, qty) {
  qty = Math.min(qty, maxQty(it));
  if (qty <= 0) delete cart[it.id];
  else cart[it.id] = { id: it.id, name: it.name, price: it.price, qty };
  save();
}

const STOCK = (it) => {
  if (!available(it)) return ["Stok habis", "danger"];
  if (it.stock != null && Number(it.stock) <= 5) return [`Sisa ${it.stock}`, "warn"];
  return [it.stock != null ? `Stok ${it.stock}` : "Tersedia", "ok"];
};

function perlengkapan(app) {
  app.innerHTML = `${pageHead("Perlengkapan Umroh", "Tambah ke pesanan lalu kirim via WhatsApp")}
    <div class="toolbar"><input type="search" class="search" id="eqSearch" placeholder="🔎 Cari perlengkapan…" aria-label="Cari perlengkapan">
      <label class="switch"><input type="checkbox" id="eqAvail"> Hanya yang tersedia</label></div>
    <div id="list" class="grid-cards">${skeletonCards(3)}</div>`;
  const list = app.querySelector("#list");
  let all = [];
  const draw = () => {
    const q = app.querySelector("#eqSearch").value.toLowerCase().trim();
    const onlyAvail = app.querySelector("#eqAvail").checked;
    const rows = all.filter((it) => (!q || [it.name, it.description].join(" ").toLowerCase().includes(q)) && (!onlyAvail || available(it)));
    if (!rows.length) { list.innerHTML = emptyBox("🎒", all.length ? "Perlengkapan tidak ditemukan." : "Belum ada perlengkapan yang dijual."); return; }
    list.innerHTML = rows.map((it) => {
      const [stTxt, stCls] = STOCK(it);
      const q2 = (cart[it.id] || {}).qty || 0;
      return `<article class="card eq">
        ${photo(it.image_url, esc(it.icon || "🎒"), "card-photo sq")}
        <div class="eq-body">
          <h3>${esc(it.name)}</h3>
          <span class="badge ${stCls}">${esc(stTxt)}</span>
          ${it.description ? `<p class="muted small">${esc(it.description)}</p>` : ""}
          <div class="row-between">
            <div class="price">${it.price ? esc(rupiah(it.price)) : "-"}</div>
            ${!available(it) ? "" : q2
              ? `<div class="qty" data-id="${esc(it.id)}"><button data-d="-1" aria-label="Kurangi ${esc(it.name)}">−</button><span>${q2}</span><button data-d="1" aria-label="Tambah ${esc(it.name)}" ${q2 >= maxQty(it) ? "disabled" : ""}>+</button></div>`
              : `<button class="btn sm" data-add="${esc(it.id)}">+ Tambah</button>`}
          </div>
        </div></article>`;
    }).join("");
    const byId = (id) => all.find((x) => String(x.id) === id);
    list.querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => { setQty(byId(b.dataset.add), 1); toast("Ditambahkan ke pesanan", "ok"); draw(); }));
    list.querySelectorAll(".qty[data-id]").forEach((w) => w.querySelectorAll("button").forEach((b) => (b.onclick = () => {
      const it = byId(w.dataset.id);
      const next = ((cart[it.id] || {}).qty || 0) + Number(b.dataset.d);
      if (next > maxQty(it)) return toast("Melebihi stok yang tersedia", "err");
      setQty(it, next); draw();
    })));
  };
  app.querySelector("#eqSearch").addEventListener("input", debounce(draw, 150));
  app.querySelector("#eqAvail").onchange = draw;
  loadInto("equipment_items", { active: true }, (rows) => {
    if (rows === null) { list.innerHTML = errorBox(); return; }
    all = rows;
    // Sesuaikan keranjang dengan stok terbaru
    let changed = false;
    Object.values(cart).forEach((c) => {
      const it = all.find((x) => String(x.id) === String(c.id));
      if (!it || !available(it)) { delete cart[c.id]; changed = true; }
      else { const m = Math.min(c.qty, maxQty(it)); if (m !== c.qty || it.price !== c.price || it.name !== c.name) { cart[c.id] = { ...c, qty: m, price: it.price, name: it.name }; changed = true; } }
    });
    if (changed) save();
    draw();
  });
}

export function openCart() {
  const list = items();
  if (!list.length) return toast("Pesanan masih kosong");
  const total = list.reduce((s, i) => s + (Number(i.price) || 0) * i.qty, 0);
  const wa = waNumber(ctx.settings.whatsapp_number);
  const sheet = openSheet("🛒 Ringkasan Pesanan", `
    ${list.map((i) => `<div class="list-item center-y"><div class="grow"><h4>${esc(i.name)}</h4><p class="muted small">${i.qty} × ${esc(rupiah(i.price) || "-")}</p></div>
      <b>${esc(rupiah((Number(i.price) || 0) * i.qty))}</b></div>`).join("")}
    <div class="row-between total-row"><span>Total perkiraan</span><span class="price">${esc(rupiah(total))}</span></div>
    <div class="field"><label for="buyerName">Nama pemesan</label><input id="buyerName" placeholder="Nama lengkap" autocomplete="name" required></div>
    <div class="field"><label for="buyerNote">Catatan (opsional)</label><textarea id="buyerNote" placeholder="Mis. ukuran, warna, kota keberangkatan"></textarea></div>
    ${wa ? "" : `<div class="notice">Nomor WhatsApp travel belum diatur oleh admin.</div>`}
    <button class="btn wa block" id="sendWa" ${wa ? "" : "disabled"}>💬 Kirim Pesanan via WhatsApp</button>
    <button class="btn danger block" id="clearCart">Kosongkan pesanan</button>`);
  sheet.querySelector("#sendWa").onclick = () => {
    const nameEl = sheet.querySelector("#buyerName");
    const name = nameEl.value.trim();
    if (!name) { nameEl.focus(); nameEl.classList.add("invalid"); return toast("Mohon isi nama pemesan", "err"); }
    const note = sheet.querySelector("#buyerNote").value.trim();
    const lines = [
      `Assalamu'alaikum ${travelName()},`, "Saya ingin memesan perlengkapan umroh:", "",
      ...list.map((i, n) => `${n + 1}. ${i.name} — ${i.qty} × ${rupiah(i.price) || "-"} = ${rupiah((Number(i.price) || 0) * i.qty)}`),
      "", `*Total perkiraan: ${rupiah(total)}*`, `Nama: ${name}`, note ? `Catatan: ${note}` : "", "",
      "Mohon info ketersediaan & cara pembayarannya. Jazakumullahu khairan."
    ].filter((l, idx, arr) => !(l === "" && arr[idx - 1] === ""));
    window.open(waLink(wa, lines.join("\n")), "_blank", "noopener");
  };
  sheet.querySelector("#clearCart").onclick = () => {
    closeSheet();
    confirmSheet("Kosongkan pesanan?", "Semua item di ringkasan pesanan akan dihapus.", "Ya, Kosongkan", () => {
      cart = {}; save(); toast("Pesanan dikosongkan", "ok");
      if (location.hash.startsWith("#/perlengkapan")) window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
  };
}

export const pages = { perlengkapan };
