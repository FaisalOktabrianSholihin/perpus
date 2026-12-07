/* ===== Tema global (warna aksen, animasi, nama web) dari halaman Pengaturan =====
   Dipakai semua halaman karena sidebar.js dimuat di setiap halaman. */
(function () {
  const KEY = "rakku:pengaturan";
  const T = {
    green: null,
    blue:   { a: "#2b5f9e", d: "#1e4577" },
    purple: { a: "#6f4bc4", d: "#573a9c" },
    orange: { a: "#c9731a", d: "#9d560f" },
    pink:   { a: "#d6457f", d: "#a82f60" },
  };
  const mix = (c, other, p) => `color-mix(in srgb, ${c} ${p}%, ${other})`;
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  }
  function apply(s) {
    const r = document.documentElement, t = T[s.tema] || null;
    const set = (k, v) => (v ? r.style.setProperty(k, v) : r.style.removeProperty(k));
    set("--sb-bg-top", t && t.a);
    set("--sb-bg-bottom", t && mix(t.d, "#000", 70));
    set("--sb-active-from", t && mix(t.a, "#fff", 75));
    set("--sb-active-to", t && t.a);
    set("--tb-accent", t && t.a);
    set("--tb-accent-soft", t && mix(t.a, "#fff", 12));
    set("--sb-font", s.font && '"' + s.font + '", "Nunito", "Plus Jakarta Sans", Arial, sans-serif');
    r.classList.toggle("rk-no-anim", s.anim === false);
    applyName(s.nama);
    applyDesk(s.desk);
    applyLogo(s.logo);
  }

  // Nama Web (Pengaturan > Umum) tampil sebagai judul di sidebar, bukan di judul tab/alamat web.
  function applyName(nama) {
    nama = (nama || "").trim();
    if (!nama || nama === "RakKu - Perpustakaan Pribadi") nama = "RakKu";
    const t = document.querySelector("#sidebarPanel .sidebar__title");
    if (t) t.textContent = nama.toUpperCase();
    const b = document.querySelector("#sidebarPanel .sidebar__brand");
    if (b) b.title = nama;
  }

  // Deskripsi Singkat (Pengaturan > Umum) tampil di bawah judul sidebar, menggantikan "PERPUSTAKAAN PRIBADI".
  const DEFAULT_DESK = "Perpustakaan Pribadi";
  const OLD_DEFAULT_DESK = "Kelola koleksi buku pribadi Anda dengan mudah, kapan saja dan di mana saja.";   // bawaan lama
  function applyDesk(desk) {
    desk = (desk || "").replace(/\s+/g, " ").trim();
    if (!desk || desk === OLD_DEFAULT_DESK) desk = DEFAULT_DESK;
    const p = document.querySelector("#sidebarPanel .sidebar__subtitle");
    if (!p) return;
    p.textContent = desk;
    // Teks pendek tetap satu baris berhuruf kapital; teks panjang dibungkus dengan garis di atas & bawah.
    const long = desk.length > 22;
    p.classList.toggle("is-long", long);
    const tag = p.closest(".sidebar__tagline");
    if (tag) tag.classList.toggle("is-long", long);
  }

    // Logo bawaan: assets/logo.png. Logo yang diunggah di Pengaturan > Umum menggantikannya.
  const DEFAULT_LOGO = "assets/logo.png";
  function applyLogo(src) {
    const img = document.querySelector("#sidebarPanel .sidebar__logo");
    if (!img) return;
    img.src = src || DEFAULT_LOGO;
    img.classList.toggle("sidebar__logo-img", !!src);
  }

  const st = document.createElement("style");
  st.textContent = ".rk-no-anim *,.rk-no-anim *::before,.rk-no-anim *::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}";
  document.head.appendChild(st);
  window.RakkuTema = { load, apply };
  apply(load());
})();

/* ===== RakKu Sidebar =====
   Cukup tambahkan <div id="sidebar"></div> di halaman, lalu muat file ini.
   Menu aktif ditentukan otomatis dari nama file halaman (atau data-active di #sidebar). */

(function () {
  const ICONS = {
    dashboard: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v12h14V9"/><path d="M10 21v-6h4v6"/>',
    koleksi: '<path d="M12 7c-1.5-1.8-4-2.5-8-2.5V18c4 0 6.5.7 8 2.5 1.5-1.8 4-2.5 8-2.5V4.5c-4 0-6.5.7-8 2.5Z"/><path d="M12 7v13.5"/>',
    peminjaman: '<path d="M4 8h15"/><path d="m15 4 4 4-4 4"/><path d="M20 16H5"/><path d="m9 12-4 4 4 4"/>',
    riwayat: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    kategori: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" fill="currentColor"/><circle cx="7.5" cy="7.5" r="1" fill="#0f5a3c" stroke="none"/>',
    pengaturan: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" fill="currentColor"/><circle cx="12" cy="12" r="3" fill="#0f5a3c" stroke="none"/>',
    laporan: '<path d="M3 3v18h18"/><path d="M8 17v-6"/><path d="M13 17V7"/><path d="M18 17v-9"/>',
    master: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    anggota: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    siswa: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    keluar: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  };

  // Ubah href sesuai nama file halaman proyek Anda
  const MENU = [
    { key: "dashboard",  label: "Dashboard",           href: "dashboard" },
    { key: "koleksi",    label: "Koleksi Buku",        href: "koleksi" },
    { key: "peminjaman", label: "Peminjaman",          href: "peminjaman" },
    { key: "riwayat",    label: "Riwayat Peminjaman",  href: "riwayat-peminjaman" },
    { key: "kategori",   label: "Kategori Buku",       href: "kategori-buku" },
    { key: "master",     label: "Master Data",         children: [
      { key: "master-anggota", label: "Manajemen Anggota", href: "master-anggota", icon: "anggota" },
      { key: "master-siswa",  label: "Manajemen Siswa",   href: "master-siswa",  icon: "siswa" },
    ] },
    { key: "pengaturan", label: "Pengaturan",          href: "pengaturan" },
    { key: "laporan",    label: "Laporan",             href: "laporan" },
  ];
  const LOGOUT_HREF = "logout";
  const STORE_KEY = "rakku.sidebar.collapsed";

  const icon = (name) =>
    `<svg class="sidebar__icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

  function currentKey(host) {
    if (host.dataset.active) return host.dataset.active;
    let file = location.pathname.split("/").pop() || "dashboard";
    const found = MENU.flatMap((m) => m.children || [m]).find((m) => m.href === file);
    return found ? found.key : "";
  }

  // Sidebar sudah ditulis sebagai HTML statis (lihat sidebar.html):
  // cukup tandai menu aktif lewat data-page lalu pasang tombol.
  function useStatic() {
    const file = location.pathname.split("/").pop() || "dashboard";
    document.querySelectorAll("#sidebarPanel .sidebar__link[data-page]").forEach((a) => {
      const on = a.dataset.page === file;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    document.body.classList.add("has-sidebar");
    bindToggle();
    window.RakkuTema.apply(window.RakkuTema.load());   // tampilkan Nama Web di judul sidebar
  }

  function render() {
    if (document.getElementById("sidebarPanel")) return useStatic();
    const host = document.getElementById("sidebar");
    if (!host) return;
    const active = currentKey(host);

    const link = (m, cls) => `
        <a class="sidebar__link${cls || ""}${m.key === active ? " is-active" : ""}" href="${m.href}" title="${m.label}"
           ${m.key === active ? 'aria-current="page"' : ""}>
          ${icon(m.icon || m.key)}<span class="sidebar__text">${m.label}</span>
        </a>`;
    const items = MENU.map((m) => {
      if (!m.children) return `\n      <li>${link(m)}\n      </li>`;
      const open = m.children.some((c) => c.key === active);   // grup terbuka bila halaman anak sedang dibuka
      return `
      <li class="sidebar__group${open ? " is-open" : ""}">
        <button type="button" class="sidebar__link sidebar__group-btn${open ? " is-parent" : ""}" title="${m.label}"
                aria-expanded="${open}" aria-controls="sbSub-${m.key}">
          ${icon(m.key)}<span class="sidebar__text">${m.label}</span>
          <svg class="sidebar__caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        </button>
        <ul class="sidebar__sub" id="sbSub-${m.key}">${m.children.map((c) => `\n          <li>${link(c, " sidebar__sublink")}</li>`).join("")}
        </ul>
      </li>`;
    }).join("");

    host.outerHTML = `
      <button class="sidebar-toggle" id="sidebarToggle" aria-label="Buka menu" aria-controls="sidebarPanel" aria-expanded="false">
        <svg class="sidebar__icon" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
      <div class="sidebar-overlay" id="sidebarOverlay"></div>
      <aside class="sidebar" id="sidebarPanel" aria-label="Navigasi utama">
        <button class="sidebar__collapse" id="sidebarCollapse" type="button" aria-label="Ciutkan menu" aria-expanded="true">
          <svg class="sidebar__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/></svg>
        </button>
        <a class="sidebar__brand" href="dashboard" title="RakKu">
          <img class="sidebar__logo" src="assets/logo.png" alt="" aria-hidden="true">
          <h1 class="sidebar__title">RAKKU</h1>
          <div class="sidebar__tagline">
            <span class="sidebar__line"></span>
            <p class="sidebar__subtitle">PERPUSTAKAAN PRIBADI</p>
            <span class="sidebar__line"></span>
          </div>
        </a>
        <nav class="sidebar__nav"><ul class="sidebar__list">${items}</ul></nav>
        <div class="sidebar__footer">
          <a class="sidebar__link" href="${LOGOUT_HREF}" title="Keluar">${icon("keluar")}<span class="sidebar__text">Keluar</span></a>
        </div>
      </aside>`;

    document.body.classList.add("has-sidebar");
    bindToggle();
    bindGroups();
    window.RakkuTema.apply(window.RakkuTema.load());   // tampilkan Nama Web di judul sidebar
  }

  // Menu berkelompok (Master Data): klik untuk buka / tutup
  function bindGroups() {
    document.querySelectorAll("#sidebarPanel .sidebar__group-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const li = btn.closest(".sidebar__group");
        const open = !li.classList.contains("is-open");
        li.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
      });
    });
  }

  function bindToggle() {
    const panel = document.getElementById("sidebarPanel");
    const btn = document.getElementById("sidebarToggle");
    const overlay = document.getElementById("sidebarOverlay");
    const collapseBtn = document.getElementById("sidebarCollapse");
    const mobile = window.matchMedia("(max-width: 900px)");

    // Buka/tutup drawer (tampilan HP)
    const set = (open) => {
      panel.classList.toggle("is-open", open);
      overlay.classList.toggle("is-visible", open);
      btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", () => set(!panel.classList.contains("is-open")));
    overlay.addEventListener("click", () => set(false));
    document.addEventListener("keydown", (e) => e.key === "Escape" && set(false));

    // Ciutkan/lebarkan sidebar (tampilan desktop), pilihan diingat
    const setCollapsed = (collapsed, save) => {
      document.body.classList.toggle("sidebar-collapsed", collapsed);
      collapseBtn.setAttribute("aria-expanded", String(!collapsed));
      collapseBtn.setAttribute("aria-label", collapsed ? "Lebarkan menu" : "Ciutkan menu");
      if (save) {
        try { localStorage.setItem(STORE_KEY, collapsed ? "1" : "0"); } catch (e) {}
      }
    };
    // Pengaturan > Tampilan > "Sidebar saat halaman dibuka": last | open | closed
    const pref = (window.RakkuTema && window.RakkuTema.load().sidebar) || "last";
    let saved = false;
    if (pref === "closed") saved = true;
    else if (pref === "last") { try { saved = localStorage.getItem(STORE_KEY) === "1"; } catch (e) {} }
    setCollapsed(saved, false);

    collapseBtn.addEventListener("click", () => {
      // Di HP tombol ini menutup drawer, di desktop mengciutkan sidebar
      if (mobile.matches) return set(false);
      setCollapsed(!document.body.classList.contains("sidebar-collapsed"), true);
    });
  }

  document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", render)
    : render();
})();