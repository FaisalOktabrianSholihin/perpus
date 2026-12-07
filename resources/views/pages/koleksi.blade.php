<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
@include('partials.head')
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Koleksi Buku - RakKu</title>
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <link rel="stylesheet" href="css/koleksi.css">
  <link rel="stylesheet" href="css/book-detail.css">
  <link rel="stylesheet" href="css/sidebar.css">
  <link rel="stylesheet" href="css/topbar.css">
  <link rel="stylesheet" href="css/stat-cards.css">
</head>
<body>

  <!-- Sidebar dan topbar dibuat otomatis oleh js/sidebar.js dan js/topbar.js -->
  <div id="sidebar"></div>
  <div id="topbar" data-title="Koleksi Buku" data-subtitle="Kelola koleksi buku pribadimu dengan mudah."
       data-icon="fa-solid fa-book-open" data-user="{{ auth()->user()->name }}"></div>

  <div class="main">
    <main class="koleksi">

      <section class="stats">
        <article class="stat s-green" data-stat="total" title="Tampilkan semua buku">
          <span class="ico"><i class="fa-solid fa-book-open"></i></span>
          <div><b id="statTotal">0</b><small>Total Buku</small></div>
          <svg class="wave" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50C30 46 50 30 80 38S130 46 160 26 190 16 200 10V60H0Z"/></svg>
        </article>
        <article class="stat s-blue" data-stat="tersedia" title="Tampilkan buku yang tersedia">
          <span class="ico"><i class="fa-solid fa-check"></i></span>
          <div><b id="statTersedia">0</b><small>Buku Tersedia</small></div>
          <svg class="wave" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50C30 46 50 30 80 38S130 46 160 26 190 16 200 10V60H0Z"/></svg>
        </article>
        <article class="stat s-orange" data-stat="dipinjam" title="Tampilkan buku yang sedang dipinjam">
          <span class="ico"><i class="fa-regular fa-clock"></i></span>
          <div><b id="statDipinjam">0</b><small>Sedang Dipinjam</small></div>
          <svg class="wave" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50C30 46 50 30 80 38S130 46 160 26 190 16 200 10V60H0Z"/></svg>
        </article>
      </section>

      <section class="toolbar">
        <div class="filters" id="filters"></div>
        <div class="toolbar-right">
        <button type="button" class="tb-btn" id="btnImport" title="Impor data buku dari file Excel"><i class="fa-solid fa-file-import"></i><span>Import</span></button>
        <input type="file" id="fImport" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden>
        <div class="view-toggle">
          <button class="active" data-view="grid" aria-label="Tampilan grid"><i class="fa-solid fa-table-cells-large"></i></button>
          <button data-view="list" aria-label="Tampilan daftar"><i class="fa-solid fa-list"></i></button>
        </div>
        </div>
      </section>

      <section class="book-grid" id="bookGrid" aria-live="polite"></section>

      <footer class="pager">
        <span id="pageInfo"></span>
        <nav id="pagination" aria-label="Halaman"></nav>
      </footer>

    </main>
  </div>

  <!-- Form Tambah Buku (modal) -->
  <dialog class="mb" id="modalBuku" aria-labelledby="mbTitle">
    <form id="formBuku" novalidate>

      <header class="mb-head">
        <span class="mb-ico"><i class="fa-solid fa-book-open"></i></span>
        <div class="mb-head-text">
          <h2 id="mbTitle">Tambah Buku</h2>
          <p>Isi detail buku yang ingin kamu tambahkan ke koleksi.</p>
        </div>
        <button type="button" class="mb-close" id="mbClose" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button>
      </header>

      <div class="mb-body">

        <div class="mb-cover">
          <label class="mb-drop" for="fCover">
            <img id="mbPreview" alt="Pratinjau sampul" hidden>
            <span class="mb-drop-ph" id="mbPlaceholder">
              <i class="fa-regular fa-image"></i>
              <b>Unggah sampul</b>
              <small>JPG / PNG, maks. 2 MB</small>
            </span>
          </label>
          <input type="file" id="fCover" accept="image/*" hidden>
          <button type="button" class="mb-remove" id="mbRemove" hidden><i class="fa-regular fa-trash-can"></i> Hapus sampul</button>
          <small class="mb-err" id="err-cover"></small>
        </div>

        <div class="mb-fields">

          <div class="mb-field span-2">
            <label for="fJudul">Judul buku <em>*</em></label>
            <input id="fJudul" name="judul" type="text" maxlength="120" placeholder="Contoh: Atomic Habits" autocomplete="off">
            <small class="mb-err" id="err-judul"></small>
          </div>

          <div class="mb-field span-2">
            <label for="fPenulis">Penulis <em>*</em></label>
            <input id="fPenulis" name="penulis" type="text" maxlength="80" placeholder="Contoh: James Clear" autocomplete="off">
            <small class="mb-err" id="err-penulis"></small>
          </div>

          <div class="mb-field">
            <label for="fKategori">Kategori <em>*</em></label>
            <select id="fKategori" name="kategori">
              <option value="">Pilih kategori</option>
              <option>Fiksi</option>
              <option>Non Fiksi</option>
              <option>Teknologi</option>
              <option>Pengembangan Diri</option>
              <option>Sejarah</option>
            </select>
            <small class="mb-err" id="err-kategori"></small>
          </div>

          <div class="mb-field">
            <label for="fQty">Jumlah stok (Qty) <em>*</em></label>
            <input id="fQty" name="qty" type="number" min="1" max="100000" step="1" value="1" inputmode="numeric" placeholder="Contoh: 100">
            <small class="mb-hint" id="hint-qty">Jumlah eksemplar buku ini.</small>
            <small class="mb-err" id="err-qty"></small>
          </div>

          <div class="mb-field">
            <label for="fStatus">Status</label>
            <select id="fStatus" name="status">
              <option value="Tersedia" selected>Tersedia</option>
              <option value="Dibaca">Sedang dibaca</option>
            </select>
            <small class="mb-hint">"Dipinjam" diatur otomatis dari menu Peminjaman.</small>
            <small class="mb-err" id="err-status"></small>
          </div>

          <div class="mb-field">
            <label for="fPenerbit">Penerbit</label>
            <input id="fPenerbit" name="penerbit" type="text" maxlength="80" placeholder="Opsional" autocomplete="off">
            <small class="mb-err" id="err-penerbit"></small>
          </div>

          <div class="mb-field">
            <label for="fTahun">Tahun terbit</label>
            <input id="fTahun" name="tahun" type="number" min="1000" step="1" inputmode="numeric" placeholder="Contoh: 2018">
            <small class="mb-err" id="err-tahun"></small>
          </div>

          <div class="mb-field">
            <label for="fIsbn">ISBN</label>
            <input id="fIsbn" name="isbn" type="text" maxlength="17" placeholder="Opsional" autocomplete="off">
            <small class="mb-err" id="err-isbn"></small>
          </div>

          <div class="mb-field">
            <label for="fHalaman">Jumlah halaman</label>
            <input id="fHalaman" name="halaman" type="number" min="1" step="1" inputmode="numeric" placeholder="Contoh: 320">
            <small class="mb-err" id="err-halaman"></small>
          </div>

          <div class="mb-field span-2">
            <label for="fCatatan">Catatan</label>
            <textarea id="fCatatan" name="catatan" rows="2" maxlength="300" placeholder="Opsional, misalnya kesan atau alasan membeli buku ini"></textarea>
            <small class="mb-err" id="err-catatan"></small>
          </div>

          <label class="mb-switch span-2" for="fFavorit">
            <input type="checkbox" id="fFavorit" name="favorit">
            <span class="mb-track" aria-hidden="true"></span>
            <span><i class="fa-solid fa-star"></i> Tandai sebagai favorit</span>
          </label>

        </div>
      </div>

      <footer class="mb-foot">
        <button type="button" class="mb-btn ghost" id="mbCancel">Batal</button>
        <button type="submit" class="mb-btn primary"><i class="fa-solid fa-check"></i> Simpan Buku</button>
      </footer>

    </form>
  </dialog>

  <!-- Tombol Tambah Buku (melayang di pojok kanan bawah) -->
  <button class="fab" id="btnAdd" type="button" aria-label="Tambah Buku" title="Tambah Buku">
    <i class="fa-solid fa-plus"></i>
  </button>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js" defer></script>
  <script src="js/rakku-data.js"></script>
  <script src="js/stat-cards.js"></script>
  <script src="js/book-detail.js"></script>
  <script src="js/koleksi.js"></script>
  <script src="js/tambah-buku.js"></script>
  <script src="js/sidebar.js"></script>
  <script src="js/topbar.js"></script>
</body>
</html>