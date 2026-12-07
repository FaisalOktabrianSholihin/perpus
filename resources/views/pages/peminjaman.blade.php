<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
@include('partials.head')
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Peminjaman - RakKu</title>
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <link rel="stylesheet" href="css/sidebar.css" />
  <link rel="stylesheet" href="css/topbar.css" />
  <link rel="stylesheet" href="css/datepicker.css" />
  <link rel="stylesheet" href="css/peminjaman.css" />
  <link rel="stylesheet" href="css/stat-cards.css" />
</head>
<body>

  <!-- Sidebar: dirender otomatis oleh sidebar.js (menu aktif dari nama file: peminjaman) -->
  <div id="sidebar"></div>

  <!-- Topbar: dirender otomatis oleh topbar.js -->
  <div id="topbar" data-title="Peminjaman" data-user="{{ auth()->user()->name }}"></div>

  <!-- Ikon (sprite SVG) -->
  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <symbol id="i-swap" viewBox="0 0 24 24"><path d="M4 8h15"/><path d="m15 4 4 4-4 4"/><path d="M20 16H5"/><path d="m9 12-4 4 4 4"/></symbol>
    <symbol id="i-book" viewBox="0 0 24 24"><path d="M12 7c-1.5-1.8-4-2.5-8-2.5V18c4 0 6.5.7 8 2.5 1.5-1.8 4-2.5 8-2.5V4.5c-4 0-6.5.7-8 2.5Z"/><path d="M12 7v13.5"/></symbol>
    <symbol id="i-cal" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></symbol>
    <symbol id="i-warn" viewBox="0 0 24 24"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/></symbol>
    <symbol id="i-history" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></symbol>
    <symbol id="i-wallet" viewBox="0 0 24 24"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></symbol>
    <symbol id="i-bang" viewBox="0 0 24 24"><path d="M12 5v9M12 19h.01"/></symbol>
    <symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></symbol>
    <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>
    <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M5 3 2 6M19 3l3 3"/></symbol>
  </svg>

  <main class="pm">

    <section class="pm-stats">
      <article class="pm-stat green" data-stat="semua" title="Tampilkan semua peminjaman"><span class="ico"><svg class="i"><use href="#i-book"/></svg></span>
        <div><b id="pmDipinjam">0</b><small>Buku Dipinjam</small></div></article>
      <article class="pm-stat purple" data-stat="terlambat" title="Tampilkan yang terlambat"><span class="ico"><svg class="i"><use href="#i-history"/></svg></span>
        <div><b id="pmTerlambat">0</b><small>Terlambat</small></div></article>
      <article class="pm-stat orange" data-stat="denda" title="Tampilkan yang terkena denda"><span class="ico"><svg class="i"><use href="#i-warn"/></svg></span>
        <div><b id="pmDenda">Rp 0,00</b><small>Total Denda</small></div></article>
    </section>

    <section class="pm-card">
      <div class="pm-card-head">
        <h2><svg class="i"><use href="#i-book"/></svg> Daftar Peminjaman</h2>
      </div>
      <div class="pm-table-wrap">
        <table>
          <thead>
            <tr><th>No</th><th>Judul Buku</th><th>Peminjam</th><th>Tanggal Pinjam</th><th>Tenggat Waktu</th><th>Status</th><th>Denda</th><th>Aksi</th></tr>
          </thead>
          <tbody id="pmBody"></tbody>
        </table>
      </div>
    </section>

    <section class="pm-info">
      <span class="ico"><svg class="i"><use href="#i-bang"/></svg></span>
      <div>
        <h3>Informasi Denda</h3>
        <p>Jika pengembalian buku melewati tenggat waktu, akan dikenakan denda<br>sebesar <strong id="pmInfoDenda">Rp. 500,00 per hari.</strong></p>
      </div>
      <svg class="i pm-art" aria-hidden="true"><use href="#i-clock"/></svg>
    </section>

    <dialog class="pm-dlg" id="pmDlg" aria-labelledby="pmDlgHead">
      <div class="pm-dlg-body">
        <span class="pm-dlg-ico"><svg class="i"><use href="#i-wallet"/></svg></span>
        <h3 id="pmDlgHead">Bayar denda keterlambatan?</h3>
        <p class="pm-dlg-sub">Setelah denda dibayar, buku tercatat sudah dikembalikan.</p>

        <div class="pm-dlg-box">
          <div class="pm-book">
            <div class="pm-cover" id="pmDlgCover"></div>
            <div><strong id="pmDlgBook"></strong><small id="pmDlgAuthor"></small></div>
          </div>
          <dl>
            <div><dt>Peminjam</dt><dd id="pmDlgWho"></dd></div>
            <div><dt>Terlambat</dt><dd id="pmDlgDays"></dd></div>
            <div><dt>Denda per hari</dt><dd id="pmDlgRate"></dd></div>
            <div class="total"><dt>Total denda</dt><dd id="pmDlgTotal"></dd></div>
          </dl>
        </div>

        <form method="dialog" class="pm-dlg-actions">
          <button class="pm-btn ghost" value="cancel">Batal</button>
          <button class="pm-btn solid" value="ok" autofocus>Bayar Sekarang</button>
        </form>
      </div>
    </dialog>

    <!-- Dialog tambah peminjaman (gaya sama dengan modal Tambah Buku di Koleksi) -->
    <dialog class="pm-mb" id="pmAddDlg" aria-labelledby="pmAddHead">
      <form id="pmAddForm" novalidate>
        <header class="pm-mb-head">
          <span class="pm-mb-ico"><svg class="i"><use href="#i-book"/></svg></span>
          <div class="pm-mb-head-text">
            <h2 id="pmAddHead">Tambah Peminjaman</h2>
            <p>Catat buku yang sedang kamu pinjam.</p>
          </div>
          <button type="button" class="pm-mb-close" data-close aria-label="Tutup"><svg class="i"><use href="#i-x"/></svg></button>
        </header>

        <div class="pm-mb-body">
          <div class="pm-mb-field" id="pmAddJudulF">
            <label for="pmAddJudul">Judul buku <em>*</em></label>
            <input id="pmAddJudul" type="text" maxlength="120" autocomplete="off" list="pmBukuList" placeholder="Ketik untuk mencari buku di koleksi">
            <datalist id="pmBukuList"></datalist>
            <small class="pm-mb-hint" id="pmAddStok"></small>
            <small class="pm-mb-err" id="pmAddJudulE"></small>
          </div>

          <div class="pm-mb-row">
            <div class="pm-mb-field">
              <label for="pmAddPenulis">Penulis</label>
              <input id="pmAddPenulis" type="text" readonly tabindex="-1" placeholder="Terisi otomatis">
            </div>
            <div class="pm-mb-field" id="pmAddQtyF">
              <label for="pmAddQty">Jumlah buku <em>*</em></label>
              <input id="pmAddQty" type="number" min="1" step="1" value="1" inputmode="numeric">
              <small class="pm-mb-err" id="pmAddQtyE"></small>
            </div>
          </div>

          <div class="pm-mb-field">
            <label for="pmAddTipe">Peminjam <em>*</em></label>
            <select id="pmAddTipe">
              <option value="siswa">Siswa</option>
              <option value="anggota">Guru / Anggota</option>
            </select>
          </div>

          <div class="pm-mb-row" id="pmAddSiswaBox">
            <div class="pm-mb-field" id="pmAddKelasF">
              <label for="pmAddKelas">Kelas <em>*</em></label>
              <select id="pmAddKelas"></select>
              <small class="pm-mb-err" id="pmAddKelasE"></small>
            </div>
            <div class="pm-mb-field" id="pmAddNamaF">
              <label for="pmAddNama">Nama siswa <em>*</em></label>
              <select id="pmAddNama" disabled></select>
              <small class="pm-mb-err" id="pmAddNamaE"></small>
            </div>
          </div>

          <div class="pm-mb-field" id="pmAddAnggotaF" hidden>
            <label for="pmAddAnggota">Nama guru / anggota <em>*</em></label>
            <select id="pmAddAnggota"></select>
            <small class="pm-mb-err" id="pmAddAnggotaE"></small>
          </div>
          <small class="pm-mb-hint" id="pmAddMasterHint"></small>

          <div class="pm-mb-row">
            <div class="pm-mb-field" id="pmAddPinjamF">
              <label for="pmAddPinjam">Tanggal pinjam <em>*</em></label>
              <button type="button" class="dp-trigger" id="pmAddPinjam" data-placeholder="Pilih tanggal"></button>
            </div>
            <div class="pm-mb-field" id="pmAddTenggatF">
              <label for="pmAddTenggat">Tenggat waktu <em>*</em></label>
              <button type="button" class="dp-trigger" id="pmAddTenggat" data-placeholder="Pilih tanggal"></button>
            </div>
          </div>
          <small class="pm-mb-err pm-mb-err-block" id="pmAddTglE"></small>
        </div>

        <footer class="pm-mb-foot">
          <button type="button" class="pm-mb-btn ghost" data-close>Batal</button>
          <button type="submit" class="pm-mb-btn primary"><svg class="i"><use href="#i-check"/></svg>Simpan Peminjaman</button>
        </footer>
      </form>
    </dialog>

    <div id="pmToast" class="pm-toast" role="status"></div>
  </main>

  <!-- Tombol Tambah Peminjaman (melayang di pojok kanan bawah) -->
  <button class="fab" id="pmAdd" type="button" aria-label="Tambah Peminjaman" title="Tambah Peminjaman">
    <i class="fa-solid fa-plus"></i>
  </button>

  <script src="js/sidebar.js"></script>
  <script src="js/topbar.js"></script>
  <script src="js/rakku-data.js"></script>
  <script src="js/stat-cards.js"></script>
  <script src="js/datepicker.js"></script>
  <script src="js/peminjaman.js"></script>
</body>
</html>