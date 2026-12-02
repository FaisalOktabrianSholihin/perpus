<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
@include('partials.head')
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Dashboard - RakKu</title>
<link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
<link rel="stylesheet" href="css/dashboard.css">
<link rel="stylesheet" href="css/book-detail.css">
<link rel="stylesheet" href="css/sidebar.css">
<link rel="stylesheet" href="css/topbar.css">
</head>
<body>

  <!-- Sidebar dan topbar dibuat otomatis oleh js/sidebar.js dan js/topbar.js -->
  <div id="sidebar"></div>
  <div id="topbar" data-title="Dashboard" data-user="{{ auth()->user()->name }}"></div>

  <div class="app">
    <main class="main">
      <div class="content">

        <section class="hero">
          <div class="hero-top">
            <h2 id="heroGreeting" data-name="{{ auth()->user()->name }}">Halooo, {{ auth()->user()->name }}!</h2>
            <form class="hero-search" data-search role="search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
              <input name="q" type="search" placeholder="Cari judul, penulis, atau kategori..." aria-label="Cari buku" />
            </form>
          </div>
          <p>Di perpustakaan ini, kamu tidak pernah sendiri. Ada jutaan pekerjaan yang siap menemanimu✨</p>
        </section>

        <section class="stats" id="stats"></section>

        <section class="row two">
          <article class="card">
            <div class="card-head">
              <div>
                <h3><span class="h-ic">▮▮</span>Aktivitas Peminjaman</h3>
                <p id="chart-sub">Jumlah peminjaman buku dalam 6 bulan terakhir</p>
              </div>
              <select id="range" aria-label="Rentang waktu">
                <option value="3">3 Bulan</option>
                <option value="6" selected>6 Bulan</option>
                <option value="12">12 Bulan</option>
              </select>
            </div>
            <div id="chart"></div>
          </article>

          <article class="card">
            <div class="card-head">
              <div>
                <h3><span class="h-ic">◔</span>Komposisi Kategori</h3>
                <p>Persentase koleksi buku berdasarkan kategori</p>
              </div>
            </div>
            <div class="bars" id="bars"></div>
          </article>
        </section>

        <section class="row two">
          <article class="card" id="koleksi">
            <div class="card-head">
              <h3><span class="h-ic">📖</span>Koleksi Buku Terbaru</h3>
              <a href="koleksi" class="link">Lihat Semua →</a>
            </div>
            <div class="carousel">
              <button class="arrow" id="prev" aria-label="Sebelumnya">‹</button>
              <div class="books" id="books"></div>
              <button class="arrow" id="next" aria-label="Berikutnya">›</button>
            </div>
          </article>

          <article class="card">
            <div class="card-head">
              <h3><span class="h-ic">↺</span>Aktivitas Terbaru</h3>
              <a href="riwayat-peminjaman" class="link">Lihat Semua →</a>
            </div>
            <ul class="acts" id="acts"></ul>
          </article>
        </section>

      </div>
    </main>
  </div>

  <script src="js/rakku-data.js"></script>
  <script src="js/book-detail.js"></script>
  <script src="js/dashboard.js"></script>
  <script src="js/sidebar.js"></script>
  <script src="js/topbar.js"></script>
  <script>
    (function () {
      var h = document.getElementById('heroGreeting'); if (!h) return;
      var n = ''; try { n = (localStorage.getItem('rakku:username') || '').trim(); } catch (e) {}
      h.textContent = 'Halooo, ' + (n || h.dataset.name) + '!';
    })();
  </script>
</body>
</html>