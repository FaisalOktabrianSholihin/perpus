<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
@include('partials.head')
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Laporan - RakKu</title>
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
  <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <link rel="stylesheet" href="css/sidebar.css" />
  <link rel="stylesheet" href="css/topbar.css" />
  <link rel="stylesheet" href="css/datepicker.css" />
  <link rel="stylesheet" href="css/laporan.css" />
</head>
<body>
  <div id="sidebar"></div>
  <div id="topbar" data-title="Laporan Stok Buku" data-subtitle="Informasi stok buku perpustakaan berdasarkan kategori."
       data-icon="fa-solid fa-chart-column" data-user="{{ auth()->user()->name }}"></div>

  <main class="lp">
    <!-- Rentang tanggal + Export -->
    <section class="lp-bar" aria-label="Filter dan export">
      <i class="fa-regular fa-calendar-days lp-bar-i"></i>
      <label for="lpFrom">Rentang Tanggal:</label>
      <button type="button" class="dp-trigger" id="lpFrom" data-placeholder="Dari tanggal" aria-label="Dari tanggal"></button>
      <span>-</span>
      <button type="button" class="dp-trigger" id="lpTo" data-placeholder="Sampai tanggal" aria-label="Sampai tanggal"></button>
      <button type="button" class="lp-reset" id="lpReset" title="Hapus rentang tanggal"><i class="fa-solid fa-rotate-left"></i>Reset</button>
      <button type="button" class="lp-btn" id="lpSave"><i class="fa-solid fa-floppy-disk"></i>Simpan</button>

      <div class="lp-exp">
        <button type="button" class="lp-btn" id="lpExpBtn" aria-haspopup="true" aria-expanded="false">
          <i class="fa-solid fa-download"></i>Export Laporan<i class="fa-solid fa-chevron-down"></i>
        </button>
        <div class="lp-menu" id="lpMenu" hidden>
          <button type="button" data-exp="pdf"><i class="fa-solid fa-file-pdf" style="color:#e0392d"></i>Export PDF</button>
          <button type="button" data-exp="xlsx"><i class="fa-solid fa-file-excel"></i>Export Excel</button>
          <button type="button" data-exp="csv"><i class="fa-solid fa-file-csv"></i>Export CSV</button>
        </div>
      </div>
    </section>

    <!-- Daftar per kategori (dibuat oleh laporan.js) -->
    <div id="lpList"></div>

    <div class="lp-grand"><span>Total Seluruh Buku</span><b id="lpTotal">0</b></div>
  </main>

  <div class="lp-toast" id="lpToast" role="status" aria-live="polite"></div>

  <script src="js/sidebar.js"></script>
  <script src="js/topbar.js"></script>
  <script src="js/rakku-data.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"></script>
  <script src="js/datepicker.js"></script>
  <script src="js/laporan.js"></script>
</body>
</html>