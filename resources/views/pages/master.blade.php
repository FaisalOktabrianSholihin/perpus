@php
  $siswa = $jenis === 'siswa';
  $judul = $siswa ? 'Manajemen Siswa' : 'Manajemen Anggota';
  $sub = $siswa ? 'Data siswa per kelas (NISN) untuk dipilih saat peminjaman.' : 'Data guru dan anggota lain (NIK) untuk dipilih saat peminjaman.';
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
@include('partials.head')
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{{ $judul }} - RakKu</title>
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <link rel="stylesheet" href="css/koleksi.css">
  <link rel="stylesheet" href="css/sidebar.css">
  <link rel="stylesheet" href="css/topbar.css">
  <link rel="stylesheet" href="css/master.css">
</head>
<body>

  <!-- Sidebar dan topbar dibuat otomatis oleh js/sidebar.js dan js/topbar.js -->
  <div id="sidebar"></div>
  <div id="topbar" data-title="{{ $judul }}" data-subtitle="{{ $sub }}"
       data-icon="fa-solid {{ $siswa ? 'fa-graduation-cap' : 'fa-users' }}" data-user="{{ auth()->user()->name }}"></div>

  <div class="main">
    <main class="koleksi master" id="master" data-jenis="{{ $jenis }}">

      <section class="stats">
        <article class="stat s-green">
          <span class="ico"><i class="fa-solid {{ $siswa ? 'fa-graduation-cap' : 'fa-users' }}"></i></span>
          <div><b id="stA">0</b><small>{{ $siswa ? 'Total Siswa' : 'Total Anggota' }}</small></div>
          <svg class="wave" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50C30 46 50 30 80 38S130 46 160 26 190 16 200 10V60H0Z"/></svg>
        </article>
        <article class="stat s-blue">
          <span class="ico"><i class="fa-solid {{ $siswa ? 'fa-school' : 'fa-hand-holding' }}"></i></span>
          <div><b id="stB">0</b><small>{{ $siswa ? 'Jumlah Kelas' : 'Sedang Meminjam' }}</small></div>
          <svg class="wave" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50C30 46 50 30 80 38S130 46 160 26 190 16 200 10V60H0Z"/></svg>
        </article>
        <article class="stat s-orange">
          <span class="ico"><i class="fa-regular fa-clock"></i></span>
          <div><b id="stC">0</b><small>{{ $siswa ? 'Sedang Meminjam' : 'Buku Dipinjam' }}</small></div>
          <svg class="wave" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50C30 46 50 30 80 38S130 46 160 26 190 16 200 10V60H0Z"/></svg>
        </article>
      </section>

      <section class="toolbar">
        <div class="mt-filters">
          <label class="mt-search"><i class="fa-solid fa-magnifying-glass"></i>
            <input type="search" id="mtQ" placeholder="{{ $siswa ? 'Cari nama, NISN, atau kelas...' : 'Cari nama, NIK, atau keterangan...' }}" autocomplete="off"></label>
          @if ($siswa)
          <select id="mtKelas" class="mt-select" aria-label="Filter kelas"></select>
          @endif
        </div>
        <div class="toolbar-right">
          <button type="button" class="tb-btn" id="btnImport" title="Impor data dari file Excel"><i class="fa-solid fa-file-import"></i><span>Import Excel</span></button>
          <input type="file" id="fImport" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden>
        </div>
      </section>

      <section class="mt-card">
        <div class="mt-wrap">
          <table class="mt-table">
            <thead>
              <tr>
                <th class="no">No</th><th>Nama</th><th>{{ $siswa ? 'NISN' : 'NIK' }}</th><th>{{ $siswa ? 'Kelas' : 'Keterangan' }}</th><th>Peminjaman</th><th class="act">Aksi</th>
              </tr>
            </thead>
            <tbody id="mtBody"></tbody>
          </table>
        </div>
      </section>

      <footer class="pager">
        <span id="pageInfo"></span>
        <nav id="pagination" aria-label="Halaman"></nav>
      </footer>

    </main>
  </div>

  <!-- Form Tambah / Ubah (modal) -->
  <dialog class="mb mb-sm" id="mtDlg" aria-labelledby="mtTitle">
    <form id="mtForm" novalidate>
      <header class="mb-head">
        <span class="mb-ico"><i class="fa-solid {{ $siswa ? 'fa-graduation-cap' : 'fa-users' }}"></i></span>
        <div class="mb-head-text">
          <h2 id="mtTitle">{{ $siswa ? 'Tambah Siswa' : 'Tambah Anggota' }}</h2>
          <p id="mtSub">Isi data dengan lengkap.</p>
        </div>
        <button type="button" class="mb-close" data-close aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button>
      </header>

      <div class="mb-body single">
        <div class="mb-fields">
          <div class="mb-field span-2">
            <label for="mtNama">Nama lengkap <em>*</em></label>
            <input id="mtNama" type="text" maxlength="80" autocomplete="off" placeholder="{{ $siswa ? 'Contoh: Aunida Putri' : 'Contoh: Budi Santoso, S.Pd.' }}">
            <small class="mb-err" id="err-nama"></small>
          </div>

          <div class="mb-field span-2">
            <label for="mtNomor">{{ $siswa ? 'NISN' : 'NIK' }} <em>*</em></label>
            <input id="mtNomor" type="text" inputmode="numeric" maxlength="{{ $siswa ? 10 : 16 }}" autocomplete="off" placeholder="{{ $siswa ? '10 digit angka' : '16 digit angka' }}">
            <small class="mb-hint">{{ $siswa ? 'NISN terdiri dari 10 digit angka.' : 'NIK terdiri dari 16 digit angka.' }}</small>
            <small class="mb-err" id="err-nomor"></small>
          </div>

          @if ($siswa)
          <div class="mb-field span-2">
            <label for="mtKelasIn">Kelas <em>*</em></label>
            <input id="mtKelasIn" type="text" maxlength="30" autocomplete="off" list="mtKelasList" placeholder="Contoh: X IPA 4">
            <datalist id="mtKelasList"></datalist>
            <small class="mb-hint">Pilih kelas yang sudah ada, atau ketik kelas baru.</small>
            <small class="mb-err" id="err-kelas"></small>
          </div>
          @else
          <div class="mb-field span-2">
            <label for="mtKet">Keterangan</label>
            <input id="mtKet" type="text" maxlength="60" autocomplete="off" placeholder="Opsional, contoh: Guru Matematika">
            <small class="mb-err" id="err-ket"></small>
          </div>
          @endif
        </div>
      </div>

      <footer class="mb-foot">
        <button type="button" class="mb-btn ghost" data-close>Batal</button>
        <button type="submit" class="mb-btn primary" id="mtSubmit"><i class="fa-solid fa-check"></i> Simpan</button>
      </footer>
    </form>
  </dialog>

  <!-- Tombol Tambah (melayang di pojok kanan bawah) -->
  <button class="fab" id="btnAdd" type="button" aria-label="{{ $siswa ? 'Tambah Siswa' : 'Tambah Anggota' }}" title="{{ $siswa ? 'Tambah Siswa' : 'Tambah Anggota' }}">
    <i class="fa-solid fa-plus"></i>
  </button>

  <div class="mb-toast" id="mtToast" role="status"></div>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js" defer></script>
  <script src="js/rakku-data.js"></script>
  <script src="js/master-data.js"></script>
  <script src="js/sidebar.js"></script>
  <script src="js/topbar.js"></script>
</body>
</html>
