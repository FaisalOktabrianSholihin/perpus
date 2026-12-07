/* ===== RakKu Topbar =====
   Pakai: <div id="topbar" data-title="Dashboard" data-user="Admin"></div>
   - data-title : judul halaman (default: bagian depan <title> sebelum " - ")
   - data-user  : nama pengguna (default: "Pengguna")
   - data-subtitle : (opsional) teks kecil di bawah judul
   - data-icon     : (opsional) ikon Font Awesome, hanya dipakai bila halaman tidak punya ikon sidebar (ikon sidebar diutamakan)
   Form pencarian di halaman cukup diberi atribut data-search (lihat index.html). */

(function () {
  // Ubah sesuai nama file halaman proyek Anda
  const SEARCH_PAGE = "koleksi"; // hasil pencarian: koleksi?q=kata
  const LINKS = {
    profil: "pengaturan",
    pengaturan: "pengaturan",
    keluar: "logout",
  };

  // Ikon judul halaman: sama persis dengan ikon menu di sidebar (js/sidebar.js)
  const PAGE_ICONS = {
    "dashboard": { d: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v12h14V9"/><path d="M10 21v-6h4v6"/>' },
    "koleksi": { d: '<path d="M12 7c-1.5-1.8-4-2.5-8-2.5V18c4 0 6.5.7 8 2.5 1.5-1.8 4-2.5 8-2.5V4.5c-4 0-6.5.7-8 2.5Z"/><path d="M12 7v13.5"/>' },
    "peminjaman": { d: '<path d="M4 8h15"/><path d="m15 4 4 4-4 4"/><path d="M20 16H5"/><path d="m9 12-4 4 4 4"/>' },
    "riwayat-peminjaman": { d: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>' },
    "kategori-buku": { fill: true, d: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle class="topbar__hole" cx="7.5" cy="7.5" r="1"/>' },
    "pengaturan": { fill: true, d: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle class="topbar__hole" cx="12" cy="12" r="3"/>' },
    "master-anggota": { d: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
    "master-siswa": { d: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>' },
    "laporan": { d: '<path d="M3 3v18h18"/><path d="M8 17v-6"/><path d="M13 17V7"/><path d="M18 17v-9"/>' },
  };
  function pageIcon() {
    const file = location.pathname.split("/").pop() || "dashboard";
    const ic = PAGE_ICONS[file];
    if (!ic) return "";
    return `<svg class="topbar__icon topbar__icon--svg${ic.fill ? " is-fill" : ""}" viewBox="0 0 24 24" aria-hidden="true">${ic.d}</svg>`;
  }

  // Nama pengguna yang disimpan dari Pengaturan > Keamanan (mengganti data-user)
  const USER_KEY = "rakku:username";
  function storedUser() {
    try { return (localStorage.getItem(USER_KEY) || "").trim(); } catch (_) { return ""; }
  }

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function render() {
    bindSearch();

    const host = document.getElementById("topbar");
    if (!host) return;

    const title = host.dataset.title || document.title.split(" - ")[0] || "RakKu";
    const subtitle = host.dataset.subtitle || "";
    const icon = host.dataset.icon || "";
    const user = host.dataset.user || "Pengguna";   // nama dari database (Pengaturan > Keamanan)
    const initial = esc(user.trim().charAt(0).toUpperCase() || "P");

    host.outerHTML = `
      <header class="topbar" id="topbarEl">
        <div class="topbar__heading">
          ${pageIcon() || (icon ? `<i class="topbar__icon ${esc(icon)}" aria-hidden="true"></i>` : "")}
          <div>
            <h2 class="topbar__title">${esc(title)}</h2>
            ${subtitle ? `<p class="topbar__subtitle">${esc(subtitle)}</p>` : ""}
          </div>
        </div>

        <div class="topbar__actions">
          <div class="topbar__menu">
            <button class="topbar__profile" id="topbarProfile" aria-haspopup="true" aria-expanded="false">
              <span class="topbar__avatar" aria-hidden="true">${initial}</span>
              <span class="topbar__name">${esc(user)}</span>
            </button>
            <ul class="topbar__dropdown" id="topbarDropdown">
              <li><a href="${LINKS.profil}">Profil saya</a></li>
              <li><a href="${LINKS.pengaturan}">Pengaturan</a></li>
              <li><a href="${LINKS.keluar}">Keluar</a></li>
            </ul>
          </div>
        </div>
      </header>`;

    document.body.classList.add("has-topbar");
    bindProfile();
  }

  // Pencarian (form mana pun yang punya atribut data-search) -> halaman koleksi
  function bindSearch() {
    const q = new URLSearchParams(location.search).get("q") || "";
    document.querySelectorAll("form[data-search]").forEach((form) => {
      const input = form.querySelector('input[name="q"]');
      if (input && q && !input.value) input.value = q;
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const term = new FormData(form).get("q").trim();
        location.href = SEARCH_PAGE + (term ? "?q=" + encodeURIComponent(term) : "");
      });
    });
  }

  function bindProfile() {
    const btn = document.getElementById("topbarProfile");
    const menu = document.getElementById("topbarDropdown");
    const set = (open) => {
      menu.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      set(!menu.classList.contains("is-open"));
    });
    document.addEventListener("click", () => set(false));
    document.addEventListener("keydown", (e) => e.key === "Escape" && set(false));
  }

  document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", render)
    : render();
})();