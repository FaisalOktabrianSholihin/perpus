<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
@include('partials.head')
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Kategori Buku - RakKu</title>
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <link rel="stylesheet" href="css/sidebar.css" />
  <link rel="stylesheet" href="css/topbar.css" />
  <link rel="stylesheet" href="css/kategori-buku.css" />
  <link rel="stylesheet" href="css/stat-cards.css" />
</head>
<body>

  <!-- Sidebar & Topbar: dirender otomatis oleh sidebar.js dan topbar.js -->
  <div id="sidebar"></div>
  <div id="topbar" data-title="Kategori Buku" data-user="{{ auth()->user()->name }}"></div>

  <!-- Ikon (sprite SVG) -->
  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <symbol id="k-rak" viewBox="0 0 24 24"><rect x="3" y="6.5" width="4.2" height="12.5" rx="1.1" fill="currentColor" fill-opacity=".2"/><rect x="8.8" y="3.5" width="4.2" height="15.5" rx="1.1" fill="currentColor" fill-opacity=".34"/><rect x="14.6" y="5.2" width="4.2" height="13.8" rx="1.1" fill="currentColor" fill-opacity=".2" transform="rotate(13 14.6 19)"/><path d="M4.6 10.2h1M10.4 7.2h1M10.4 9.4h1"/><path d="M2 21.5h20"/></symbol>
    <symbol id="k-book" viewBox="0 0 24 24"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></symbol>
    <symbol id="k-layers" viewBox="0 0 24 24"><path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></symbol>
    <symbol id="k-laptop" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></symbol>
    <symbol id="k-cap" viewBox="0 0 24 24"><path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/><path d="M22 10v6"/></symbol>
    <symbol id="k-atom" viewBox="0 0 24 24"><circle cx="12" cy="12" r="1.4"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></symbol>
    <symbol id="k-tag" viewBox="0 0 24 24"><path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1"/></symbol>
    <symbol id="k-heart" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></symbol>
    <symbol id="k-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></symbol>
    <symbol id="k-eye" viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></symbol>
    <symbol id="k-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
    <symbol id="k-x" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></symbol>
    <symbol id="k-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>
    <symbol id="k-dots" viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="19" r="1.3"/></symbol>
    <symbol id="k-edit" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></symbol>
    <symbol id="k-trash" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></symbol>
  </svg>

  <main class="kt">

    <!-- Statistik -->
    <section class="kt-top">
      <div class="kt-stats">
        <article class="kt-stat green" data-stat="kategori" title="Lihat daftar kategori"><span class="ico"><svg class="i"><use href="#k-tag"/></svg></span>
          <div><b id="ktTotalKat">0</b><small>Total Kategori</small></div></article>
        <article class="kt-stat orange" data-stat="buku" title="Buka Koleksi Buku"><span class="ico"><svg class="i"><use href="#k-layers"/></svg></span>
          <div><b id="ktTotalBuku">0</b><small>Total Buku</small></div></article>
      </div>
    </section>

    <!-- Daftar kategori (dirender oleh kategori-buku.js) -->
    <section class="kt-grid" id="ktGrid" aria-live="polite"></section>

    <!-- Dialog tambah / ubah (gaya sama dengan modal Tambah Buku di Koleksi) -->
    <dialog class="kt-mb" id="ktDlg" aria-labelledby="ktDlgHead">
      <form id="ktForm" novalidate>

        <header class="kt-mb-head">
          <span class="kt-mb-ico"><svg class="i"><use href="#k-tag"/></svg></span>
          <div class="kt-mb-head-text">
            <h2 id="ktDlgHead">Tambah Kategori</h2>
            <p>Kelompokkan buku berdasarkan tema atau bidang.</p>
          </div>
          <button type="button" class="kt-mb-close" data-close aria-label="Tutup"><svg class="i"><use href="#k-x"/></svg></button>
        </header>

        <div class="kt-mb-body">
          <div class="kt-mb-field" id="ktNamaF">
            <label for="ktNama">Nama kategori <em>*</em></label>
            <input id="ktNama" type="text" maxlength="30" autocomplete="off" placeholder="Contoh: Sejarah">
            <small class="kt-mb-err" id="ktNamaE"></small>
          </div>

        </div>

        <footer class="kt-mb-foot">
          <button type="button" class="kt-mb-btn ghost" data-close>Batal</button>
          <button type="submit" class="kt-mb-btn primary"><svg class="i"><use href="#k-check"/></svg><span id="ktSubmit">Simpan Kategori</span></button>
        </footer>

      </form>
    </dialog>

    <!-- Dialog hapus -->
    <dialog class="kt-dlg" id="ktDel" aria-labelledby="ktDelHead">
      <form method="dialog" class="kt-dlg-body">
        <span class="kt-dlg-ico danger"><svg class="i"><use href="#k-trash"/></svg></span>
        <h3 id="ktDelHead">Hapus kategori?</h3>
        <p class="kt-dlg-sub" id="ktDelText"></p>
        <div class="kt-dlg-actions">
          <button class="kt-btn ghost" value="cancel">Batal</button>
          <button class="kt-btn danger" value="ok" autofocus>Hapus</button>
        </div>
      </form>
    </dialog>

    <!-- Dialog: kategori tidak dapat dihapus (masih ada buku) -->
    <dialog class="kt-dlg" id="ktBlock" aria-labelledby="ktBlockHead">
      <form method="dialog" class="kt-dlg-body">
        <span class="kt-dlg-ico warn"><svg class="i" viewBox="0 0 24 24"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg></span>
        <h3 id="ktBlockHead">Kategori tidak dapat dihapus</h3>
        <p class="kt-dlg-sub" id="ktBlockText"></p>
        <div class="kt-dlg-actions">
          <a class="kt-btn ghost" id="ktBlockLink" href="koleksi">Lihat Koleksi</a>
          <button class="kt-btn solid" value="ok" autofocus>Mengerti</button>
        </div>
      </form>
    </dialog>

    <div id="ktToast" class="kt-toast" role="status"></div>
  </main>

  <!-- Tombol Tambah Kategori (melayang di pojok kanan bawah) -->
  <button class="fab" id="ktAdd" type="button" aria-label="Tambah Kategori" title="Tambah Kategori">
    <i class="fa-solid fa-plus"></i>
  </button>

  <script src="js/sidebar.js"></script>
  <script src="js/topbar.js"></script>
  <script src="js/rakku-data.js"></script>
  <script src="js/stat-cards.js"></script>
  <script src="js/kategori-buku.js"></script>
</body>
</html>