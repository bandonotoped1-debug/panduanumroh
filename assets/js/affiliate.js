/* Program Affiliate (perujuk jamaah).
   - Calon jamaah yang membuka link ?ref=KODE: kode disimpan di HP (bukan data pribadi)
     selama 60 hari dan ikut tertulis di pesan WhatsApp saat memesan paket.
   - Affiliate mengecek rujukan & komisinya dengan KODE + 4 digit terakhir HP
     (RPC affiliate_stats). Hasil hanya di memori halaman, tidak disimpan. */
import { esc, toast, waLink, waNumber, pageHead, rupiah, tglPendek } from "./utils.js";
import { ctx, travelName } from "./data.js";
import { DEMO } from "./demo-data.js";

const REF_KEY = () => "ref:" + ctx.slug;
const CODE_RE = /^[A-Z0-9]{4,16}$/;

/** Simpan ?ref=KODE dari URL (dipanggil saat aplikasi dibuka) */
export function captureRef() {
  try {
    const r = (new URLSearchParams(location.search).get("ref") || "").trim().toUpperCase();
    if (CODE_RE.test(r)) localStorage.setItem(REF_KEY(), JSON.stringify({ code: r, until: Date.now() + 60 * 864e5 }));
  } catch {}
}
/** Kode rujukan yang tersimpan (atau "") */
export function refCode() {
  try {
    const v = JSON.parse(localStorage.getItem(REF_KEY()) || "null");
    if (v && v.until > Date.now() && CODE_RE.test(v.code)) return v.code;
    localStorage.removeItem(REF_KEY());
  } catch {}
  return "";
}
/** Nama affiliate pemilik kode (untuk "Direkomendasikan oleh …") */
export async function refName(code) {
  if (!code) return "";
  if (ctx.demo) return ((DEMO.affiliates || []).find((a) => a.code === code) || {}).full_name || "";
  if (!ctx.client) return "";
  try {
    const { data } = await ctx.client.rpc("affiliate_public", { p_slug: ctx.slug, p_code: code });
    return (Array.isArray(data) ? data[0] : data)?.full_name || "";
  } catch { return ""; }
}

const shareLink = (code) => `${location.origin}${ctx.travel && !ctx.demo && location.pathname.startsWith("/travel/") ? "/travel/" + ctx.slug + "/" : "/"}?ref=${encodeURIComponent(code)}`;
const shareText = (code) => `Assalamu'alaikum. Yuk berangkat umroh bersama ${travelName()}. Lihat paket, panduan doa, dan tata cara umroh di aplikasi ini:\n${shareLink(code)}\nKode referensi saya: ${code}`;

/* ---------- Demo ---------- */
function demoStats(code, last4) {
  const a = (DEMO.affiliates || []).find((x) => x.code === code && String(x.phone).slice(-4) === last4);
  if (!a) return null;
  const refs = DEMO.jamaah.filter((j) => j.affiliate_id === a.id);
  const ok = refs.filter((j) => j.payment_status === "Lunas" && j.departure_status !== "Batal");
  return { full_name: a.full_name, code: a.code, commission: a.commission, total: refs.filter((j) => j.departure_status !== "Batal").length, lunas: ok.length,
    est_commission: a.commission * ok.length,
    referrals: refs.map((j) => ({ name: j.full_name.split(" ")[0], package: (DEMO.umrah_packages.find((p) => p.id === j.package_id) || {}).name, payment: j.payment_status, departure: j.departure_status })) };
}

async function fetchStats(code, last4) {
  if (ctx.demo) return demoStats(code, last4);
  if (!ctx.client) throw new Error("offline");
  const { data, error } = await ctx.client.rpc("affiliate_stats", { p_slug: ctx.slug, p_code: code, p_phone_last4: last4 });
  if (error) throw error;
  return (Array.isArray(data) ? data[0] : data) || null;
}

const DEFAULT_INFO = (name) => `Ajak keluarga, sahabat, dan jamaah pengajian berangkat umroh bersama ${name}. Setiap jamaah yang mendaftar dengan kode referensi Anda dan sudah lunas, Anda mendapat komisi sesuai ketentuan travel.`;

function affiliate(app) {
  const s = ctx.settings || {};
  const wa = waNumber(s.whatsapp_number);
  const myRef = refCode();
  app.innerHTML = `${pageHead("Program Affiliate", "Ajak orang berumroh, dapatkan komisi")}
    <section class="aff-hero">
      <div class="aff-hero-ico" aria-hidden="true">🤝</div>
      <div><h3>Jadi Affiliate ${esc(travelName())}</h3><p>${esc(s.affiliate_info || DEFAULT_INFO(travelName())).replace(/\n/g, "<br>")}</p></div>
    </section>
    <div id="refNote"></div>
    <h3 class="section-title">Cara Kerjanya</h3>
    <ol class="aff-steps">
      <li><b>Daftar</b><span>Hubungi travel lewat WhatsApp untuk mendaftar sebagai affiliate.</span></li>
      <li><b>Dapat kode & link</b><span>Travel memberi kode referensi khusus untuk Anda.</span></li>
      <li><b>Bagikan</b><span>Kirim link aplikasi ke calon jamaah. Kode Anda ikut tercatat saat mereka memesan.</span></li>
      <li><b>Terima komisi</b><span>Komisi dihitung dari jamaah rujukan yang sudah lunas.</span></li>
    </ol>
    ${wa ? `<a class="btn wa block big-btn-wa" href="${esc(waLink(wa, `Assalamu'alaikum ${travelName()}, saya ingin mendaftar sebagai affiliate umroh.\nNama: \nKota: `))}" target="_blank" rel="noopener">💬 Daftar jadi Affiliate</a>` : `<div class="notice">Nomor WhatsApp travel belum diatur admin.</div>`}

    <h3 class="section-title">Cek Rujukan & Komisi Saya</h3>
    <form class="card login-jamaah" id="affForm" novalidate>
      <div class="field"><label for="affCode">Kode affiliate</label><input class="big-input" id="affCode" maxlength="16" autocapitalize="characters" autocomplete="off" placeholder="Contoh: AGEN01" required></div>
      <div class="field"><label for="affLast4">4 angka terakhir No. HP Anda</label><input class="big-input" id="affLast4" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off" placeholder="••••" required></div>
      <button class="btn block big-btn" type="submit" id="affBtn">🔍 Lihat Komisi Saya</button>
      <p class="small muted">Hanya Anda yang tahu kode & nomor HP Anda. Nama jamaah rujukan ditampilkan singkat demi privasi.</p>
    </form>
    <div id="affResult"></div>`;

  if (myRef) refName(myRef).then((n) => {
    const el = app.querySelector("#refNote");
    if (el && n) el.innerHTML = `<div class="notice ok">Anda membuka aplikasi dari rekomendasi <b>${esc(n)}</b> (kode ${esc(myRef)}). Kode ini otomatis ikut saat Anda memesan paket.</div>`;
  });

  const form = app.querySelector("#affForm");
  form.onsubmit = async (e) => {
    e.preventDefault();
    const code = app.querySelector("#affCode").value.trim().toUpperCase();
    const last4 = app.querySelector("#affLast4").value.trim();
    if (!CODE_RE.test(code)) return toast("Kode affiliate 4–16 huruf/angka", "err");
    if (!/^\d{4}$/.test(last4)) return toast("Isi 4 angka terakhir nomor HP", "err");
    const btn = app.querySelector("#affBtn"); btn.disabled = true; btn.textContent = "⏳ Memeriksa…";
    try {
      const st = await fetchStats(code, last4);
      if (!st) { toast("Kode atau nomor HP tidak cocok", "err"); return; }
      renderStats(app.querySelector("#affResult"), st);
      form.reset();
    } catch (err) {
      toast(/TERKUNCI/.test(err.message || "") ? "Terlalu banyak percobaan. Coba lagi 15 menit lagi." : "Tidak dapat terhubung ke server.", "err");
    } finally { btn.disabled = false; btn.textContent = "🔍 Lihat Komisi Saya"; }
  };
}

function renderStats(el, st) {
  const link = shareLink(st.code);
  const refs = Array.isArray(st.referrals) ? st.referrals : [];
  el.innerHTML = `<div class="card aff-me">
      <p class="small muted">Assalamu'alaikum,</p><h3>${esc(st.full_name)}</h3>
      <p>Kode Anda: <code>${esc(st.code)}</code> • Komisi ${esc(rupiah(st.commission || 0))} per jamaah lunas</p>
      <div class="aff-stats">
        <div><b>${esc(st.total)}</b><small>Jamaah rujukan</small></div>
        <div><b>${esc(st.lunas)}</b><small>Sudah lunas</small></div>
        <div class="gold"><b>${esc(rupiah(st.est_commission || 0))}</b><small>Perkiraan komisi</small></div>
      </div>
      <h4>Link untuk dibagikan</h4>
      <div class="copy-row"><input readonly value="${esc(link)}" aria-label="Link affiliate"><button class="btn outline" type="button" id="affCopy">Salin</button></div>
      <a class="btn wa block" href="https://wa.me/?text=${encodeURIComponent(shareText(st.code))}" target="_blank" rel="noopener">📤 Bagikan lewat WhatsApp</a>
      <h4>Jamaah rujukan</h4>
      ${refs.length ? `<ul class="aff-list">${refs.map((r) => `<li><span><b>${esc(r.name)}</b><small>${esc(r.package || "Paket belum dipilih")}${r.date ? " • " + esc(tglPendek(r.date)) : ""}</small></span><span class="badge ${r.payment === "Lunas" ? "ok" : "warn"}">${esc(r.payment || "-")}</span></li>`).join("")}</ul>` : `<p class="muted small">Belum ada jamaah rujukan. Bagikan link Anda untuk mulai.</p>`}
      <p class="small muted">Komisi final dan cara pembayarannya mengikuti ketentuan travel. Data ini tidak disimpan di HP.</p>
    </div>`;
  el.querySelector("#affCopy").onclick = () => navigator.clipboard.writeText(link).then(() => toast("Link disalin", "ok"), () => toast("Gagal menyalin", "err"));
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export const pages = { affiliate };
