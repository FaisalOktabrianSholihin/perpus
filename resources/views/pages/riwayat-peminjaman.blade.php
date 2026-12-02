<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
@include('partials.head')
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Riwayat Peminjaman - RakKu</title>
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="css/sidebar.css" />
  <link rel="stylesheet" href="css/topbar.css" />
  <link rel="stylesheet" href="css/riwayat-peminjaman.css" />
  <link rel="stylesheet" href="css/stat-cards.css" />
</head>
<body>

  <!-- Sidebar & Topbar: dirender otomatis oleh sidebar.js dan topbar.js
       (menu aktif ditentukan dari nama file: riwayat-peminjaman) -->
  <div id="sidebar"></div>
  <div id="topbar" data-title="Riwayat Peminjaman" data-user="{{ auth()->user()->name }}"></div>

  <!-- Ikon (sprite SVG) -->
  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <symbol id="r-history" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></symbol>
    <symbol id="r-book" viewBox="0 0 24 24"><path d="M12 7c-1.5-1.8-4-2.5-8-2.5V18c4 0 6.5.7 8 2.5 1.5-1.8 4-2.5 8-2.5V4.5c-4 0-6.5.7-8 2.5Z"/><path d="M12 7v13.5"/></symbol>
    <symbol id="r-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>
    <symbol id="r-bang" viewBox="0 0 24 24"><path d="M12 6v8M12 18.5h.01"/></symbol>
    <symbol id="r-prev" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></symbol>
    <symbol id="r-next" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></symbol>
  </svg>

  <main class="rw">

    <!-- Statistik -->
    <section class="rw-stats">
      <article class="rw-stat green" data-stat="total" title="Tampilkan semua riwayat"><span class="ico"><svg class="i"><use href="#r-book"/></svg></span>
        <div><small>Total Peminjaman</small><b id="rwTotal">0</b></div></article>
      <article class="rw-stat blue" data-stat="selesai" title="Tampilkan yang sudah dikembalikan"><span class="ico"><svg class="i"><use href="#r-check"/></svg></span>
        <div><small>Selesai Dikembalikan</small><b id="rwSelesai">0</b></div></article>
      <article class="rw-stat purple" data-stat="terlambat" title="Tampilkan yang terlambat"><span class="ico"><svg class="i"><use href="#r-bang"/></svg></span>
        <div><small>Terlambat</small><b id="rwTerlambat">0</b></div></article>
    </section>

    <!-- Tabel riwayat -->
    <section class="rw-card">
      <div class="rw-table-wrap">
        <table>
          <thead>
            <tr><th>No</th><th>Judul Buku</th><th>Penulis</th><th>Tanggal Pinjam</th><th>Tanggal Kembali</th><th class="c">Status</th><th class="c">Denda</th></tr>
          </thead>
          <tbody id="rwBody"></tbody>
        </table>
      </div>
    </section>

    <!-- Info halaman + pagination -->
    <footer class="rw-pager">
      <span id="rwInfo"></span>
      <nav id="rwPages" aria-label="Halaman riwayat"></nav>
    </footer>

  </main>

  <script src="js/sidebar.js"></script>
  <script src="js/topbar.js"></script>
  <script src="js/rakku-data.js"></script>
  <script src="js/stat-cards.js"></script>
  <script src="js/riwayat-peminjaman.js"></script>
</body>
</html>