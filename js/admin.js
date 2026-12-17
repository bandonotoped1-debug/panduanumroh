/* =====================================================================
   PANEL ADMIN — dilindungi Supabase Auth + daftar admin (tabel admin_users)
   ===================================================================== */
(function () {
  const { client, CFG, esc, rupiah, tanggal, safeUrl, toast, loadSettings, applyBrand } = window.UMROH;
  const $ = (id) => document.getElementById(id);
  const main = $("adminMain");
  const B = CFG.BUCKETS || { assets: "travel-assets", products: "product-images", books: "guide-books" };

  if (!client) { $("setupView").classList.remove("hidden"); applyBrand(null); return; }
  loadSettings();

  /* ------------------------------------------------------------------
     DEFINISI TABEL (CRUD generik)
     ------------------------------------------------------------------ */
  const STATUS_BERANGKAT = ["Terdaftar", "DP", "Lunas", "Siap Berangkat", "Berangkat", "Selesai", "Batal"];
  const STATUS_DOKUMEN = ["Belum Lengkap", "Sebagian", "Lengkap"];

  const TABLES = {
    paket: {
      table: "umrah_packages", label: "Paket Umroh", icon: "🧳",
      order: [["sort_order", true], ["departure_date", true]],
      fields: [
        { name: "name", label: "Nama paket", type: "text", required: true },
        { name: "description", label: "Deskripsi singkat", type: "textarea" },
        { name: "duration_days", label: "Durasi (hari)", type: "number", half: true },
        { name: "departure_date", label: "Jadwal keberangkatan", type: "date", half: true },
        { name: "price", label: "Harga (Rp)", type: "number", half: true },
        { name: "seats_left", label: "Sisa kursi (kosongkan bila tidak ditampilkan)", type: "number", half: true },
        { name: "facilities", label: "Fasilitas", type: "textarea", hint: "Satu fasilitas per baris, mis. Hotel bintang 5 dekat Masjidil Haram" },
        { name: "image_url", label: "Foto paket", type: "image", bucket: B.products, folder: "paket" },
        { name: "is_active", label: "Tampilkan di halaman jamaah", type: "checkbox", default: true },
        { name: "sort_order", label: "Urutan tampil", type: "number", default: 0 }
      ],
      row: (r) => ({ title: r.name, sub: [rupiah(r.price), r.departure_date && tanggal(r.departure_date, { day: "numeric", month: "short", year: "numeric" }), r.is_active ? "" : "⛔ disembunyikan"].filter(Boolean).join(" • "), img: r.image_url, icon: "🧳" })
    },
    alat: {
      table: "equipment_items", label: "Perlengkapan", icon: "🎒",
      fields: [
        { name: "name", label: "Nama barang", type: "text", required: true },
        { name: "description", label: "Deskripsi", type: "textarea" },
        { name: "price", label: "Harga (Rp)", type: "number", half: true },
        { name: "stock_status", label: "Status stok", type: "select", options: [["tersedia", "Tersedia"], ["terbatas", "Stok terbatas"], ["habis", "Habis"]], default: "tersedia", half: true },
        { name: "icon", label: "Ikon (emoji, dipakai bila tanpa foto)", type: "text", default: "🎒", half: true },
        { name: "sort_order", label: "Urutan tampil", type: "number", default: 0, half: true },
        { name: "image_url", label: "Foto barang", type: "image", bucket: B.products, folder: "perlengkapan" },
        { name: "is_active", label: "Tampilkan di halaman jamaah", type: "checkbox", default: true }
      ],
      row: (r) => ({ title: r.name, sub: [rupiah(r.price), r.stock_status, r.is_active ? "" : "⛔ disembunyikan"].filter(Boolean).join(" • "), img: r.image_url, icon: r.icon || "🎒" })
    },
    hotel: {
      table: "hotels", label: "Hotel & Peta", icon: "🏨",
      order: [["sort_order", true], ["city", true]],
      fields: [
        { name: "name", label: "Nama hotel", type: "text", required: true },
        { name: "city", label: "Kota", type: "select", options: [["Makkah", "Makkah"], ["Madinah", "Madinah"], ["Jeddah", "Jeddah"], ["Lainnya", "Lainnya"]], default: "Makkah", half: true },
        { name: "phase", label: "Fase / tanggal menginap", type: "text", hint: "mis. Hari 1–4", half: true },
        { name: "landmark", label: "Patokan / landmark", type: "text", hint: "mis. Dekat Gate 1 King Abdul Aziz, depan Zamzam Tower" },
        { name: "address", label: "Alamat", type: "textarea" },
        { name: "maps_url", label: "Link Google Maps", type: "url", hint: "Tempel link Google Maps; koordinat akan diisi otomatis bila terbaca" },
        { name: "latitude", label: "Latitude", type: "number", step: "any", half: true },
        { name: "longitude", label: "Longitude", type: "number", step: "any", half: true },
        { name: "phone", label: "Telepon hotel", type: "text", half: true },
        { name: "sort_order", label: "Urutan tampil", type: "number", default: 0, half: true },
        { name: "notes", label: "Catatan untuk jamaah", type: "textarea" }
      ],
      row: (r) => ({ title: r.name, sub: [r.city, r.phase, r.landmark].filter(Boolean).join(" • "), icon: r.city === "Madinah" ? "🕌" : "🕋" })
    },
    jadwal: {
      table: "itinerary", label: "Jadwal / Itinerary", icon: "🗓️",
      order: [["activity_date", true], ["day_number", true], ["start_time", true], ["sort_order", true]],
      fields: [
        { name: "day_number", label: "Hari ke-", type: "number", half: true },
        { name: "activity_date", label: "Tanggal", type: "date", half: true },
        { name: "start_time", label: "Jam mulai", type: "time", half: true },
        { name: "sort_order", label: "Urutan (dalam hari yang sama)", type: "number", default: 0, half: true },
        { name: "title", label: "Kegiatan", type: "text", required: true },
        { name: "location", label: "Lokasi", type: "text" },
        { name: "description", label: "Rincian kegiatan", type: "textarea" }
      ],
      row: (r) => ({ title: r.title, sub: [r.day_number && "Hari " + r.day_number, r.activity_date && tanggal(r.activity_date, { day: "numeric", month: "short" }), r.start_time && String(r.start_time).slice(0, 5), r.location].filter(Boolean).join(" • "), icon: "🗓️" })
    },
    buku: {
      table: "guide_books", label: "Buku Panduan", icon: "📘",
      fields: [
        { name: "title", label: "Judul buku", type: "text", required: true },
        { name: "description", label: "Keterangan", type: "textarea" },
        { name: "file_url", label: "File PDF", type: "file", accept: "application/pdf", bucket: B.books, folder: "buku", required: true },
        { name: "is_active", label: "Tampilkan di halaman jamaah", type: "checkbox", default: true },
        { name: "sort_order", label: "Urutan tampil", type: "number", default: 0 }
      ],
      row: (r) => ({ title: r.title, sub: [r.file_size ? (r.file_size / 1048576).toFixed(1) + " MB" : "", r.is_active ? "" : "⛔ disembunyikan"].filter(Boolean).join(" • "), icon: "📘" })
    },
    jamaah: {
      table: "jamaah", label: "Data Jamaah", icon: "👥",
      order: [["created_at", false]],
      fields: [
        { name: "full_name", label: "Nama lengkap (sesuai paspor)", type: "text", required: true },
        { name: "gender", label: "Jenis kelamin", type: "select", options: [["L", "Laki-laki"], ["P", "Perempuan"]], half: true },
        { name: "birth_date", label: "Tanggal lahir", type: "date", half: true },
        { name: "phone", label: "No. HP / WhatsApp", type: "text", half: true },
        { name: "email", label: "Email", type: "email", half: true },
        { name: "package_id", label: "Paket", type: "select", options: "packages" },
        { name: "passport_number", label: "No. paspor", type: "text", half: true },
        { name: "passport_expiry", label: "Masa berlaku paspor", type: "date", half: true },
        { name: "departure_status", label: "Status keberangkatan", type: "select", options: STATUS_BERANGKAT.map((s) => [s, s]), default: "Terdaftar", half: true },
        { name: "document_status", label: "Kelengkapan dokumen", type: "select", options: STATUS_DOKUMEN.map((s) => [s, s]), default: "Belum Lengkap", half: true },
        { name: "room_number", label: "No. kamar", type: "text", half: true },
        { name: "emergency_contact", label: "Kontak darurat keluarga", type: "text", half: true },
        { name: "address", label: "Alamat", type: "textarea" },
        { name: "notes", label: "Catatan (kesehatan, kebutuhan khusus, dll.)", type: "textarea" }
      ],
      row: (r) => ({ title: r.full_name, sub: [r.phone, r.departure_status, "Dokumen: " + (r.document_status || "-")].filter(Boolean).join(" • "), icon: r.gender === "P" ? "🧕" : "👳" })
    }
  };

  const TABS = [
    ["ringkasan", "📊 Ringkasan"],
    ["identitas", "🏷️ Identitas Travel"],
    ["paket", "🧳 Paket"],
    ["alat", "🎒 Perlengkapan"],
    ["hotel", "🏨 Hotel"],
    ["jadwal", "🗓️ Jadwal"],
    ["buku", "📘 Buku Panduan"],
    ["jamaah", "👥 Jamaah"]
  ];
  let activeTab = sessionStorage.getItem("adminTab") || "ringkasan";
  let packagesCache = [];

  /* ------------------------------------------------------------------
     AUTENTIKASI
     ------------------------------------------------------------------ */
  async function checkSession() {
    const { data } = await client.auth.getSession();
    const session = data.session;
    if (!session) return showLogin();
    const { data: isAdmin, error } = await client.rpc("is_admin");
    if (error || !isAdmin) {
      await client.auth.signOut();
      showLogin(error ? "Gagal memeriksa hak akses: " + error.message : "Akun ini belum terdaftar sebagai admin (tabel admin_users).");
      return;
    }
    showPanel(session.user);
  }

  function showLogin(msg) {
    $("loginView").classList.remove("hidden");
    $("panelView").classList.add("hidden");
    $("logoutBtn").classList.add("hidden");
    $("loginMsg").textContent = msg || "";
  }

  $("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("loginBtn");
    btn.disabled = true; btn.textContent = "Memeriksa…"; $("loginMsg").textContent = "";
    const { error } = await client.auth.signInWithPassword({ email: $("email").value.trim(), password: $("password").value });
    btn.disabled = false; btn.textContent = "Masuk";
    if (error) { $("loginMsg").textContent = error.message === "Invalid login credentials" ? "Email atau password salah." : error.message; return; }
    $("password").value = "";
    checkSession();
  });

  $("logoutBtn").onclick = async () => { await client.auth.signOut(); toast("Anda telah keluar", "ok"); showLogin(); };

  function showPanel(user) {
    $("loginView").classList.add("hidden");
    $("panelView").classList.remove("hidden");
    $("logoutBtn").classList.remove("hidden");
    $("adminTabs").innerHTML = TABS.map(([k, l]) => `<button data-tab="${k}">${l}</button>`).join("");
    $("adminTabs").querySelectorAll("button").forEach((b) => (b.onclick = () => openTab(b.dataset.tab)));
    openTab(activeTab);
  }

  function openTab(k) {
    activeTab = k; sessionStorage.setItem("adminTab", k);
    $("adminTabs").querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.tab === k));
    if (k === "ringkasan") return renderSummary();
    if (k === "identitas") return renderSettings();
    renderCrud(k);
  }

  /* ------------------------------------------------------------------
     STORAGE HELPERS
     ------------------------------------------------------------------ */
  const safeName = (n) => n.toLowerCase().replace(/[^a-z0-9.\-_]+/g, "-").replace(/-+/g, "-").slice(-80);

  async function uploadFile(bucket, folder, file) {
    const path = `${folder}/${Date.now()}-${safeName(file.name)}`;
    const { error } = await client.storage.from(bucket).upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type || undefined });
    if (error) throw error;
    const { data } = client.storage.from(bucket).getPublicUrl(path);
    return { url: data.publicUrl, path };
  }

  /** Ambil path objek dari public URL Supabase (untuk menghapus file lama) */
  function pathFromUrl(bucket, url) {
    if (!url) return null;
    const marker = `/storage/v1/object/public/${bucket}/`;
    const i = url.indexOf(marker);
    return i >= 0 ? decodeURIComponent(url.slice(i + marker.length).split("?")[0]) : null;
  }
  async function removeFile(bucket, url) {
    const p = pathFromUrl(bucket, url);
    if (p) await client.storage.from(bucket).remove([p]).catch(() => {});
  }

  /* ------------------------------------------------------------------
     RINGKASAN
     ------------------------------------------------------------------ */
  async function renderSummary() {
    main.innerHTML = `<h2>📊 Ringkasan</h2><div class="stats" id="stats">${'<div class="stat skeleton" style="height:72px"></div>'.repeat(6)}</div><div id="recap"></div>`;
    const counts = await Promise.all(
      ["umrah_packages", "equipment_items", "hotels", "itinerary", "guide_books", "jamaah"].map((t) =>
        client.from(t).select("*", { count: "exact", head: true }).then((r) => (r.error ? "!" : r.count))
      )
    );
    const labels = ["Paket", "Perlengkapan", "Hotel", "Kegiatan jadwal", "Buku panduan", "Jamaah"];
    $("stats").innerHTML = counts.map((c, i) => `<div class="stat"><b>${c}</b><span>${labels[i]}</span></div>`).join("");
    if (counts.includes("!")) $("recap").innerHTML = `<div class="notice">Sebagian tabel belum bisa dibaca. Pastikan skrip <b>sql/schema.sql</b> sudah dijalankan di Supabase SQL Editor.</div>`;
    else renderJamaahRecap($("recap"));
  }

  async function renderJamaahRecap(el) {
    const { data, error } = await client.from("jamaah").select("departure_status, document_status, gender");
    if (error || !data) return;
    const tally = (k) => data.reduce((m, r) => ((m[r[k] || "-"] = (m[r[k] || "-"] || 0) + 1), m), {});
    const block = (title, obj) => `<div class="card"><h3>${title}</h3><div class="stats" style="margin:0">${Object.entries(obj).map(([k, v]) => `<div class="stat"><b>${v}</b><span>${esc(k === "L" ? "Laki-laki" : k === "P" ? "Perempuan" : k)}</span></div>`).join("") || '<p class="muted">Belum ada data.</p>'}</div></div>`;
    el.innerHTML = block("👥 Rekap Status Keberangkatan", tally("departure_status")) + block("📄 Rekap Kelengkapan Dokumen", tally("document_status")) + block("⚧ Jenis Kelamin", tally("gender"));
  }

  /* ------------------------------------------------------------------
     IDENTITAS TRAVEL
     ------------------------------------------------------------------ */
  async function renderSettings() {
    main.innerHTML = `<h2>🏷️ Identitas Travel</h2><div class="card">${'<div class="skeleton" style="height:20px;margin:10px 0"></div>'.repeat(4)}</div>`;
    const { data: s, error } = await client.from("travel_settings").select("*").eq("id", 1).maybeSingle();
    if (error) { main.innerHTML += `<div class="notice">Gagal memuat: ${esc(error.message)}</div>`; return; }
    const v = s || {};
    main.innerHTML = `<h2>🏷️ Identitas Travel</h2>
      <p class="muted">Nama &amp; logo otomatis tampil di header halaman jamaah, panel admin, dan menjadi identitas aplikasi saat dipasang di HP.</p>
      <form class="card" id="setForm">
        <div class="field"><label>Logo travel</label>
          <div class="upload-preview">${safeUrl(v.logo_url) ? `<img src="${esc(safeUrl(v.logo_url))}" alt="Logo saat ini" id="logoPrev">` : `<div class="row-thumb" id="logoPrev">🕋</div>`}
            <input type="file" id="logoFile" accept="image/png,image/jpeg,image/webp,image/svg+xml"></div>
          <div class="hint">Disarankan PNG persegi (min. 512×512 px), latar transparan/putih, maks. 1 MB.</div>
          ${v.logo_url ? `<label class="field-check small"><input type="checkbox" id="logoRemove"> Hapus logo (pakai inisial nama)</label>` : ""}
        </div>
        <div class="field"><label for="travel_name">Nama travel *</label><input id="travel_name" required maxlength="60" value="${esc(v.travel_name || "")}"></div>
        <div class="field"><label for="tagline">Tagline / slogan singkat</label><input id="tagline" maxlength="80" value="${esc(v.tagline || "")}" placeholder="mis. Umroh Nyaman Sesuai Hadits Nabi ﷺ"></div>
        <div class="grid-2">
          <div class="field"><label for="whatsapp_number">Nomor WhatsApp pemesanan *</label><input id="whatsapp_number" inputmode="tel" value="${esc(v.whatsapp_number || "")}" placeholder="08123456789 atau 628123456789"><div class="hint">Tujuan tombol "Pesan via WhatsApp".</div></div>
          <div class="field"><label for="contact_phone">Telepon kantor</label><input id="contact_phone" inputmode="tel" value="${esc(v.contact_phone || "")}"></div>
        </div>
        <div class="field"><label for="email_s">Email</label><input id="email_s" type="email" value="${esc(v.email || "")}"></div>
        <div class="field"><label for="address_s">Alamat kantor</label><textarea id="address_s">${esc(v.address || "")}</textarea></div>
        <button class="btn block" type="submit" id="setSave">💾 Simpan Identitas</button>
      </form>`;

    $("logoFile").onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      if (f.size > 1024 * 1024 * 2) { toast("Ukuran logo maksimal 2 MB", "err"); e.target.value = ""; return; }
      const url = URL.createObjectURL(f);
      $("logoPrev").outerHTML = `<img src="${url}" alt="Pratinjau logo" id="logoPrev">`;
    };

    $("setForm").onsubmit = async (e) => {
      e.preventDefault();
      const btn = $("setSave"); btn.disabled = true; btn.textContent = "Menyimpan…";
      try {
        const payload = {
          id: 1,
          travel_name: $("travel_name").value.trim(),
          tagline: $("tagline").value.trim() || null,
          whatsapp_number: $("whatsapp_number").value.trim() || null,
          contact_phone: $("contact_phone").value.trim() || null,
          email: $("email_s").value.trim() || null,
          address: $("address_s").value.trim() || null
        };
        const file = $("logoFile").files[0];
        if (file) {
          const up = await uploadFile(B.assets, "logo", file);
          payload.logo_url = up.url;
          if (v.logo_url) await removeFile(B.assets, v.logo_url);
        } else if ($("logoRemove") && $("logoRemove").checked) {
          payload.logo_url = null;
          await removeFile(B.assets, v.logo_url);
        }
        const { data, error } = await client.from("travel_settings").upsert(payload).select().single();
        if (error) throw error;
        window.UMROH.cache.set("settings", data);
        applyBrand(data);
        toast("Identitas travel tersimpan", "ok");
        renderSettings();
      } catch (err) {
        toast("Gagal menyimpan: " + err.message, "err");
        btn.disabled = false; btn.textContent = "💾 Simpan Identitas";
      }
    };
  }

  /* ------------------------------------------------------------------
     CRUD GENERIK
     ------------------------------------------------------------------ */
  async function loadPackages() {
    const { data } = await client.from("umrah_packages").select("id,name,departure_date").order("departure_date", { ascending: true, nullsFirst: false });
    packagesCache = data || [];
  }

  async function renderCrud(k) {
    const def = TABLES[k];
    const isJamaah = k === "jamaah";
    main.innerHTML = `
      <h2>${def.icon} ${def.label}</h2>
      ${isJamaah ? `<div class="notice info">🔒 Data pribadi jamaah hanya bisa dibaca oleh admin yang login (dilindungi RLS).</div><div id="jamaahStats"></div>` : ""}
      <div class="toolbar">
        <input type="search" class="search" id="q" placeholder="🔎 Cari…">
        ${isJamaah ? `<select id="fStatus" aria-label="Filter status"><option value="">Semua status</option>${STATUS_BERANGKAT.map((s) => `<option>${s}</option>`).join("")}</select>
                     <select id="fDoc" aria-label="Filter dokumen"><option value="">Semua dokumen</option>${STATUS_DOKUMEN.map((s) => `<option>${s}</option>`).join("")}</select>
                     <button class="btn outline sm" id="csvBtn">⬇️ Export CSV</button>` : ""}
        <button class="btn sm" id="addBtn">＋ Tambah</button>
      </div>
      <div class="card" id="rows">${'<div class="skeleton" style="height:54px;margin:8px 0"></div>'.repeat(4)}</div>`;

    if (isJamaah || k === "paket") await loadPackages();
    let q = client.from(def.table).select("*");
    (def.order || [["sort_order", true], ["created_at", true]]).forEach(([c, a]) => (q = q.order(c, { ascending: a, nullsFirst: false })));
    const { data, error } = await q;
    if (error) { $("rows").innerHTML = `<div class="notice">Gagal memuat data: ${esc(error.message)}</div>`; return; }
    let rows = data || [];

    const filtered = () => {
      const term = $("q").value.toLowerCase().trim();
      const st = isJamaah ? $("fStatus").value : "", dc = isJamaah ? $("fDoc").value : "";
      return rows.filter((r) =>
        (!term || Object.values(r).join(" ").toLowerCase().includes(term)) &&
        (!st || r.departure_status === st) && (!dc || r.document_status === dc));
    };

    const draw = () => {
      const list = filtered();
      if (isJamaah) {
        const lengkap = rows.filter((r) => r.document_status === "Lengkap").length;
        const lunas = rows.filter((r) => ["Lunas", "Siap Berangkat", "Berangkat", "Selesai"].includes(r.departure_status)).length;
        $("jamaahStats").innerHTML = `<div class="stats"><div class="stat"><b>${rows.length}</b><span>Total jamaah</span></div><div class="stat"><b>${lunas}</b><span>Lunas / berangkat</span></div><div class="stat"><b>${lengkap}</b><span>Dokumen lengkap</span></div><div class="stat"><b>${rows.length - lengkap}</b><span>Dokumen belum lengkap</span></div></div>`;
      }
      $("rows").innerHTML = list.length
        ? list.map((r) => {
            const v = def.row(r);
            const img = safeUrl(v.img);
            const pkg = isJamaah && r.package_id ? (packagesCache.find((p) => p.id === r.package_id) || {}).name : "";
            return `<div class="row-item">
              <div class="row-thumb">${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : esc(v.icon)}</div>
              <div class="row-main"><b>${esc(v.title)}</b><span class="small muted">${esc(v.sub)}${pkg ? " • " + esc(pkg) : ""}</span></div>
              <div class="row-actions">
                <button class="btn outline" data-edit="${esc(r.id)}" aria-label="Edit">✏️</button>
                <button class="btn danger" data-del="${esc(r.id)}" aria-label="Hapus">🗑</button>
              </div></div>`;
          }).join("")
        : `<div class="empty"><div class="ico">${def.icon}</div><p>Belum ada data. Klik <b>＋ Tambah</b>.</p></div>`;
      $("rows").querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => openForm(k, rows.find((r) => String(r.id) === b.dataset.edit), reload)));
      $("rows").querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => del(k, rows.find((r) => String(r.id) === b.dataset.del), reload)));
    };
    const reload = async () => {
      let q2 = client.from(def.table).select("*");
      (def.order || [["sort_order", true], ["created_at", true]]).forEach(([c, a]) => (q2 = q2.order(c, { ascending: a, nullsFirst: false })));
      const r = await q2; rows = r.data || []; draw();
    };

    $("q").oninput = draw;
    if (isJamaah) { $("fStatus").onchange = draw; $("fDoc").onchange = draw; $("csvBtn").onclick = () => exportCsv(filtered()); }
    $("addBtn").onclick = () => openForm(k, null, reload);
    draw();
  }

  function fieldHtml(f, val) {
    const id = "f_" + f.name;
    const v = val == null ? (f.default != null ? f.default : "") : val;
    const req = f.required ? "required" : "";
    const hint = f.hint ? `<div class="hint">${esc(f.hint)}</div>` : "";
    switch (f.type) {
      case "textarea":
        return `<div class="field"><label for="${id}">${esc(f.label)}${f.required ? " *" : ""}</label><textarea id="${id}" ${req}>${esc(v)}</textarea>${hint}</div>`;
      case "checkbox":
        return `<label class="field-check"><input type="checkbox" id="${id}" ${v ? "checked" : ""}> ${esc(f.label)}</label>`;
      case "select": {
        const opts = f.options === "packages"
          ? [["", "— Pilih paket —"], ...packagesCache.map((p) => [p.id, p.name + (p.departure_date ? " (" + tanggal(p.departure_date, { day: "numeric", month: "short", year: "numeric" }) + ")" : "")])]
          : [["", "— Pilih —"], ...f.options];
        return `<div class="field"><label for="${id}">${esc(f.label)}${f.required ? " *" : ""}</label><select id="${id}" ${req}>${opts.map(([o, l]) => `<option value="${esc(o)}" ${String(o) === String(v) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>${hint}</div>`;
      }
      case "image":
      case "file": {
        const cur = safeUrl(v);
        const prev = f.type === "image"
          ? (cur ? `<img src="${esc(cur)}" alt="" id="${id}_prev">` : `<div class="row-thumb" id="${id}_prev">🖼️</div>`)
          : (cur ? `<a href="${esc(cur)}" target="_blank" rel="noopener" id="${id}_prev">📄 Lihat file saat ini</a>` : `<span class="muted small" id="${id}_prev">Belum ada file</span>`);
        return `<div class="field"><label for="${id}">${esc(f.label)}${f.required ? " *" : ""}</label>
          <div class="upload-preview">${prev}<input type="file" id="${id}" accept="${f.accept || "image/png,image/jpeg,image/webp"}"></div>
          <div class="hint">${f.type === "image" ? "JPG/PNG/WebP, maks. 2 MB." : "PDF, maks. 50 MB."}${cur ? " Kosongkan bila tidak ingin mengganti." : ""}</div></div>`;
      }
      default:
        return `<div class="field"><label for="${id}">${esc(f.label)}${f.required ? " *" : ""}</label><input id="${id}" type="${f.type}" ${f.step ? `step="${f.step}"` : ""} ${req} value="${esc(f.type === "time" && v ? String(v).slice(0, 5) : v)}">${hint}</div>`;
    }
  }

  function openForm(k, rec, onSaved) {
    const def = TABLES[k];
    const halves = [];
    let html = "";
    def.fields.forEach((f) => {
      const h = fieldHtml(f, rec ? rec[f.name] : null);
      if (f.half) { halves.push(h); if (halves.length === 2) { html += `<div class="grid-2">${halves.join("")}</div>`; halves.length = 0; } }
      else { if (halves.length) { html += `<div class="grid-2">${halves.join("")}</div>`; halves.length = 0; } html += h; }
    });
    if (halves.length) html += `<div class="grid-2">${halves.join("")}</div>`;

    const bg = document.createElement("div");
    bg.className = "sheet-bg"; bg.id = "formSheet";
    bg.innerHTML = `<form class="sheet" role="dialog" aria-modal="true" novalidate>
      <div class="sheet-head"><h3>${rec ? "Edit" : "Tambah"} ${esc(def.label)}</h3><button type="button" class="x-btn" aria-label="Tutup">✕</button></div>
      ${html}
      <div class="btn-row"><button type="button" class="btn outline" data-cancel>Batal</button><button type="submit" class="btn" data-save>💾 Simpan</button></div>
    </form>`;
    document.body.appendChild(bg);
    const form = bg.querySelector("form");
    const close = () => bg.remove();
    bg.querySelector(".x-btn").onclick = close;
    bg.querySelector("[data-cancel]").onclick = close;

    // Pratinjau gambar
    def.fields.filter((f) => f.type === "image").forEach((f) => {
      const inp = form.querySelector("#f_" + f.name);
      inp.onchange = () => { const file = inp.files[0]; if (file) form.querySelector("#f_" + f.name + "_prev").outerHTML = `<img src="${URL.createObjectURL(file)}" alt="" id="f_${f.name}_prev">`; };
    });
    // Ambil koordinat otomatis dari link Google Maps
    const mapsInp = form.querySelector("#f_maps_url");
    if (mapsInp) mapsInp.addEventListener("change", () => {
      const m = mapsInp.value.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || mapsInp.value.match(/[?&](?:q|query|destination|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/) || mapsInp.value.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
      if (m) { form.querySelector("#f_latitude").value = m[1]; form.querySelector("#f_longitude").value = m[2]; toast("Koordinat terisi otomatis", "ok"); }
    });

    form.onsubmit = async (e) => {
      e.preventDefault();
      const saveBtn = form.querySelector("[data-save]");
      const payload = {};
      const oldFiles = [];
      try {
        for (const f of def.fields) {
          const el = form.querySelector("#f_" + f.name);
          if (f.type === "checkbox") { payload[f.name] = el.checked; continue; }
          if (f.type === "image" || f.type === "file") {
            const file = el.files[0];
            if (file) {
              const max = f.type === "image" ? 2 : 50;
              if (file.size > max * 1048576) throw new Error(`File terlalu besar (maks. ${max} MB)`);
              saveBtn.disabled = true; saveBtn.textContent = "Mengunggah…";
              const up = await uploadFile(f.bucket, f.folder, file);
              payload[f.name] = up.url;
              if (f.type === "file") { payload.file_path = up.path; payload.file_size = file.size; }
              if (rec && rec[f.name]) oldFiles.push([f.bucket, rec[f.name]]);
            } else if (f.required && !(rec && rec[f.name])) throw new Error(`${f.label} wajib diunggah`);
            continue;
          }
          let v = el.value.trim();
          if (f.required && !v) { el.focus(); throw new Error(`${f.label} wajib diisi`); }
          if (v === "") v = null;
          else if (f.type === "number") v = Number(v);
          payload[f.name] = v;
        }
        saveBtn.disabled = true; saveBtn.textContent = "Menyimpan…";
        const res = rec
          ? await client.from(def.table).update(payload).eq("id", rec.id)
          : await client.from(def.table).insert(payload);
        if (res.error) throw res.error;
        for (const [b, u] of oldFiles) await removeFile(b, u);
        close();
        toast(rec ? "Perubahan tersimpan" : "Data ditambahkan", "ok");
        onSaved();
      } catch (err) {
        toast(err.message || "Gagal menyimpan", "err");
        saveBtn.disabled = false; saveBtn.textContent = "💾 Simpan";
      }
    };
  }

  function del(k, rec, onDone) {
    const def = TABLES[k];
    const v = def.row(rec);
    const bg = document.createElement("div");
    bg.className = "sheet-bg";
    bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="sheet-head"><h3>Hapus data?</h3></div>
      <p><b>${esc(v.title)}</b> akan dihapus permanen${def.fields.some((f) => f.type === "image" || f.type === "file") ? " beserta file yang diunggah" : ""}.</p>
      <div class="btn-row"><button class="btn outline" data-no>Batal</button><button class="btn danger" data-yes>🗑 Hapus</button></div></div>`;
    document.body.appendChild(bg);
    bg.querySelector("[data-no]").onclick = () => bg.remove();
    bg.querySelector("[data-yes]").onclick = async () => {
      const { error } = await client.from(def.table).delete().eq("id", rec.id);
      bg.remove();
      if (error) return toast("Gagal menghapus: " + error.message, "err");
      for (const f of def.fields.filter((x) => x.type === "image" || x.type === "file")) if (rec[f.name]) await removeFile(f.bucket, rec[f.name]);
      toast("Data dihapus", "ok");
      onDone();
    };
  }

  function exportCsv(rows) {
    const cols = ["full_name", "gender", "birth_date", "phone", "email", "package", "passport_number", "passport_expiry", "departure_status", "document_status", "room_number", "emergency_contact", "address", "notes"];
    const head = ["Nama", "JK", "Tgl Lahir", "HP", "Email", "Paket", "No Paspor", "Exp Paspor", "Status Keberangkatan", "Dokumen", "Kamar", "Kontak Darurat", "Alamat", "Catatan"];
    const cell = (x) => { let s = String(x == null ? "" : x); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const lines = [head.map(cell).join(",")].concat(rows.map((r) => cols.map((c) => cell(c === "package" ? (packagesCache.find((p) => p.id === r.package_id) || {}).name : r[c])).join(",")));
    const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `rekap-jamaah-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast(`${rows.length} data jamaah diekspor`, "ok");
  }

  client.auth.onAuthStateChange((evt) => { if (evt === "SIGNED_OUT") showLogin(); });
  checkSession();
})();
