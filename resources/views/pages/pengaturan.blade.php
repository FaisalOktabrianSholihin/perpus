<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
@include('partials.head')
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Pengaturan - RakKu</title>
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="css/sidebar.css" />
  <link rel="stylesheet" href="css/topbar.css" />
  <link rel="stylesheet" href="css/pengaturan.css" />
</head>
<body>

  <!-- Sidebar & Topbar: dirender otomatis oleh sidebar.js dan topbar.js -->
  <div id="sidebar"></div>
  <div id="topbar" data-title="Pengaturan" data-user="{{ auth()->user()->name }}"></div>

  <!-- Ikon (sprite SVG) -->
  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <symbol id="i-gear" viewBox="0 0 24 24"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></symbol>
    <symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></symbol>
    <symbol id="i-palette" viewBox="0 0 24 24"><circle cx="13.5" cy="6.5" r=".6"/><circle cx="17.5" cy="10.5" r=".6"/><circle cx="8.5" cy="7.5" r=".6"/><circle cx="6.5" cy="12.5" r=".6"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.83-.44-1.13-.29-.29-.44-.65-.44-1.12a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.55-2.5 5.55-5.55C21.97 6.01 17.46 2 12 2z"/></symbol>
    <symbol id="i-shield" viewBox="0 0 24 24"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></symbol>
    <symbol id="i-upload" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></symbol>
    <symbol id="i-save" viewBox="0 0 24 24"><path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7"/></symbol>
    <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></symbol>
    <symbol id="i-moon" viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></symbol>
    <symbol id="i-monitor" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></symbol>
    <symbol id="i-book" viewBox="0 0 24 24"><path d="M12 7c-1.5-1.8-4-2.5-8-2.5V18c4 0 6.5.7 8 2.5 1.5-1.8 4-2.5 8-2.5V4.5c-4 0-6.5.7-8 2.5Z"/><path d="M12 7v13.5"/></symbol>
    <symbol id="i-wallet" viewBox="0 0 24 24"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></symbol>
    <symbol id="i-lock" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></symbol>
  </svg>

  <main class="ps" id="ps">
    <div class="ps-layout">

      <!-- Menu kategori -->
      <aside class="ps-nav" role="tablist" aria-label="Kategori pengaturan" aria-orientation="vertical">
        <button class="ps-nav-item on" role="tab" aria-selected="true" data-tab="tampilan">
          <span class="ps-nav-ico"><svg class="i"><use href="#i-palette"/></svg></span>
          <span><b>Tampilan</b><small>Tema, warna &amp; ukuran</small></span></button>
        <button class="ps-nav-item" role="tab" aria-selected="false" data-tab="umum">
          <span class="ps-nav-ico"><svg class="i"><use href="#i-globe"/></svg></span>
          <span><b>Umum</b><small>Nama, deskripsi &amp; logo</small></span></button>
        <button class="ps-nav-item" role="tab" aria-selected="false" data-tab="denda">
          <span class="ps-nav-ico"><svg class="i"><use href="#i-wallet"/></svg></span>
          <span><b>Denda</b><small>Nominal denda keterlambatan</small></span></button>
        <button class="ps-nav-item" role="tab" aria-selected="false" data-tab="keamanan">
          <span class="ps-nav-ico"><svg class="i"><use href="#i-lock"/></svg></span>
          <span><b>Keamanan</b><small>Username, email, sandi &amp; pemulihan</small></span></button>
      </aside>

      <div class="ps-content">

        <!-- ===== TAMPILAN (termasuk font) ===== -->
        <section class="ps-panel on" id="tampilan" role="tabpanel">
          <article class="ps-card">
            <header class="ps-head"><h2>Tampilan</h2>
              <p>Atur tema, warna, font, ukuran, dan perilaku antarmuka. Perubahan langsung terlihat sebagai pratinjau sebelum disimpan.</p></header>

            <div class="ps-body">
              <div class="ps-sec">
                <span class="ps-lbl">Tema</span>
                <div class="ps-opts" data-group="mode" role="group" aria-label="Tema">
                  <button type="button" class="ps-opt" data-value="light"><svg class="i"><use href="#i-sun"/></svg>Terang</button>
                  <button type="button" class="ps-opt" data-value="dark"><svg class="i"><use href="#i-moon"/></svg>Gelap</button>
                  <button type="button" class="ps-opt" data-value="auto"><svg class="i"><use href="#i-monitor"/></svg>Ikuti perangkat</button>
                </div>
                <p class="ps-hint">Mode gelap memakai penyesuaian warna otomatis, jadi beberapa elemen (mis. grafik) mungkin tampak sedikit berbeda.</p>
              </div>

              <div class="ps-sec">
                <span class="ps-lbl">Warna Aksen</span>
                <div class="ps-opts" data-group="tema" role="group" aria-label="Warna aksen">
                  <button type="button" class="ps-opt" data-value="green"><span class="ps-dot" style="--dot:#13954f"></span>Hijau</button>
                  <button type="button" class="ps-opt" data-value="blue"><span class="ps-dot" style="--dot:#2f7bea"></span>Biru</button>
                  <button type="button" class="ps-opt" data-value="purple"><span class="ps-dot" style="--dot:#a366f0"></span>Ungu</button>
                  <button type="button" class="ps-opt" data-value="orange"><span class="ps-dot" style="--dot:#d9650f"></span>Oranye</button>
                  <button type="button" class="ps-opt" data-value="pink"><span class="ps-dot" style="--dot:#e8236f"></span>Merah muda</button>
                </div>
                <p class="ps-hint">Mengubah warna tombol, menu aktif, dan penanda di seluruh halaman admin. Grafik di Dashboard tetap berwarna bawaan.</p>
              </div>

              <div class="ps-sec">
                <span class="ps-lbl">Jenis Font</span>
                <div class="ps-opts" data-group="font" role="group" aria-label="Jenis font">
                  <button type="button" class="ps-opt" data-value="Nunito" style="font-family:'Nunito',sans-serif">Nunito</button>
                  <button type="button" class="ps-opt" data-value="Plus Jakarta Sans" style="font-family:'Plus Jakarta Sans',sans-serif">Plus Jakarta Sans</button>
                  <button type="button" class="ps-opt" data-value="Inter" style="font-family:'Inter',sans-serif">Inter</button>
                  <button type="button" class="ps-opt" data-value="Poppins" style="font-family:'Poppins',sans-serif">Poppins</button>
                  <button type="button" class="ps-opt" data-value="Georgia" style="font-family:Georgia,serif">Georgia</button>
                </div>
                <p class="ps-hint">Jenis huruf yang dipakai pada halaman ini dan sidebar.</p>
              </div>

              <div class="ps-sec">
                <span class="ps-lbl">Ukuran Tampilan</span>
                <div class="ps-opts" data-group="zoom" role="group" aria-label="Ukuran tampilan">
                  <button type="button" class="ps-opt" data-value="90">Kecil <em>90%</em></button>
                  <button type="button" class="ps-opt" data-value="100">Normal <em>100%</em></button>
                  <button type="button" class="ps-opt" data-value="110">Besar <em>110%</em></button>
                  <button type="button" class="ps-opt" data-value="125">Sangat besar <em>125%</em></button>
                </div>
                <p class="ps-hint">Memperbesar atau memperkecil isi halaman. Sidebar dan header tidak ikut berubah.</p>
              </div>

              <div class="ps-sec">
                <label class="ps-lbl" for="psSidebar">Sidebar Saat Halaman Dibuka</label>
                <select id="psSidebar" class="ps-select">
                  <option value="last">Ingat pilihan terakhir</option>
                  <option value="open">Selalu terbuka</option>
                  <option value="closed">Selalu diciutkan</option>
                </select>
                <p class="ps-hint">Berlaku setiap kali halaman dimuat ulang atau berpindah.</p>
              </div>

              <div class="ps-toggle">
                <div><b>Animasi &amp; transisi</b>
                  <small>Aktifkan efek gerak saat berpindah halaman dan membuka sidebar. Matikan agar terasa lebih ringan.</small></div>
                <label class="ps-sw"><input type="checkbox" id="psAnim" aria-label="Animasi dan transisi"><i></i></label>
              </div>
            </div>

            <footer class="ps-foot">
              <button type="button" class="ps-btn ghost" data-cancel>Batalkan</button>
              <button type="button" class="ps-btn solid" data-save><svg class="i"><use href="#i-save"/></svg>Simpan Perubahan</button>
            </footer>
          </article>
        </section>

        <!-- ===== UMUM ===== -->
        <section class="ps-panel" id="umum" role="tabpanel">
          <article class="ps-card">
            <header class="ps-head"><h2>Umum</h2><p>Atur informasi dasar tentang aplikasi RakKu.</p></header>
            <div class="ps-body">
              <div class="ps-field" id="psNamaF">
                <label for="psNama">Nama Web</label>
                <div class="ps-inwrap"><input id="psNama" type="text" maxlength="50" autocomplete="off"><span class="ps-count" data-count="psNama"></span></div>
                <span class="ps-err">Nama web tidak boleh kosong.</span>
              </div>
              <div class="ps-field">
                <label for="psDesk">Deskripsi Singkat</label>
                <textarea id="psDesk" rows="3" maxlength="160"></textarea>
                <span class="ps-count r" data-count="psDesk"></span>
              </div>
              <div class="ps-field">
                <span class="ps-lbl">Logo Aplikasi</span>
                <div class="ps-logo">
                  <div class="ps-logo-box" id="psLogoBox"></div>
                  <div>
                    <button type="button" class="ps-btn ghost" id="psLogoBtn"><svg class="i"><use href="#i-upload"/></svg>Ubah Logo</button>
                    <input type="file" id="psLogoFile" accept="image/png,image/jpeg" hidden>
                    <p class="ps-hint">Format: PNG, JPG. Maks. 2MB</p>
                  </div>
                </div>
              </div>
            </div>
            <footer class="ps-foot"><button type="button" class="ps-btn ghost" data-cancel>Batalkan</button><button type="button" class="ps-btn solid" data-save><svg class="i"><use href="#i-save"/></svg>Simpan Perubahan</button></footer>
          </article>
        </section>

        <!-- ===== DENDA ===== -->
        <section class="ps-panel" id="denda" role="tabpanel">
          <article class="ps-card">
            <header class="ps-head"><h2>Denda</h2>
              <p>Tentukan nominal denda per hari untuk buku yang dikembalikan melewati tenggat waktu.</p></header>
            <div class="ps-body">
              <div class="ps-field" id="psDendaF">
                <label for="psDenda">Nominal Denda per Hari</label>
                <div class="ps-rate">
                  <span>Rp</span>
                  <input id="psDenda" type="text" inputmode="numeric" autocomplete="off" maxlength="9" placeholder="500">
                  <span>/ hari</span>
                </div>
                <span class="ps-err" id="psDendaE"></span>
                <p class="ps-hint">Isi 0 bila tidak ingin mengenakan denda. Maksimal Rp 1.000.000 per hari.</p>
              </div>

              <div class="ps-sec">
                <span class="ps-lbl">Pilihan Cepat</span>
                <div class="ps-opts" id="psDendaPreset" role="group" aria-label="Pilihan cepat nominal denda">
                  <button type="button" class="ps-opt" data-rp="500">Rp 500</button>
                  <button type="button" class="ps-opt" data-rp="1000">Rp 1.000</button>
                  <button type="button" class="ps-opt" data-rp="2000">Rp 2.000</button>
                  <button type="button" class="ps-opt" data-rp="5000">Rp 5.000</button>
                </div>
              </div>

              <div class="ps-sim" aria-live="polite">
                <b>Simulasi</b>
                <dl>
                  <div><dt>Terlambat 1 hari</dt><dd id="psSim1">-</dd></div>
                  <div><dt>Terlambat 7 hari</dt><dd id="psSim7">-</dd></div>
                  <div><dt>Terlambat 14 hari</dt><dd id="psSim14">-</dd></div>
                </dl>
              </div>
              <p class="ps-hint">Berlaku untuk peminjaman yang sedang berjalan di halaman Peminjaman. Riwayat buku yang sudah dikembalikan tetap memakai tarif saat buku dikembalikan.</p>
            </div>
            <footer class="ps-foot">
              <button type="button" class="ps-btn ghost" id="psDendaReset">Batalkan</button>
              <button type="button" class="ps-btn solid" id="psDendaSave"><svg class="i"><use href="#i-save"/></svg>Simpan Denda</button>
            </footer>
          </article>
        </section>

        <!-- ===== KEAMANAN ===== -->
        <section class="ps-panel" id="keamanan" role="tabpanel">
          <article class="ps-card">
            <header class="ps-head"><h2>Username</h2><p>Dipakai untuk masuk ke aplikasi, dan tampil di pojok kanan atas semua halaman.</p></header>
            <div class="ps-body">
              <div class="ps-field" id="psUserF">
                <label for="psUser">Username</label>
                <div class="ps-inwrap"><input id="psUser" type="text" maxlength="30" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Masukkan username" value="{{ auth()->user()->name }}" data-current="{{ auth()->user()->name }}"><span class="ps-count" data-count="psUser"></span></div>
                <span class="ps-err" id="psUserE"></span>
              </div>
            </div>
            <footer class="ps-foot"><button type="button" class="ps-btn ghost" id="psUserReset">Batalkan</button><button type="button" class="ps-btn solid" id="psUserSave"><svg class="i"><use href="#i-save"/></svg>Simpan Username</button></footer>
          </article>

          <article class="ps-card ps-card-gap">
            <header class="ps-head"><h2>Email</h2><p>Email kontak akun Anda. Untuk masuk, gunakan username.</p></header>
            <div class="ps-body">
              <div class="ps-field" id="psEmailF">
                <label for="psEmail">Email</label>
                <input id="psEmail" type="email" maxlength="255" autocomplete="email" placeholder="nama@email.com" value="{{ auth()->user()->email }}" data-current="{{ auth()->user()->email }}">
                <span class="ps-err" id="psEmailE"></span>
              </div>
            </div>
            <footer class="ps-foot"><button type="button" class="ps-btn ghost" id="psEmailReset">Batalkan</button><button type="button" class="ps-btn solid" id="psEmailSave"><svg class="i"><use href="#i-save"/></svg>Simpan Email</button></footer>
          </article>

          <article class="ps-card ps-card-gap">
            <header class="ps-head"><h2>Kata Sandi</h2><p>Perbarui kata sandi untuk menjaga akun Anda.</p></header>
            <div class="ps-body">
              <div class="ps-field" id="psPwLamaF"><label for="psPwLama">Kata Sandi Saat Ini</label>
                <input id="psPwLama" type="password" autocomplete="current-password"><span class="ps-err" id="psPwLamaE"></span></div>
              <div class="ps-two">
                <div class="ps-field" id="psPwBaruF"><label for="psPwBaru">Kata Sandi Baru</label>
                  <input id="psPwBaru" type="password" autocomplete="new-password" placeholder="Minimal 8 karakter"><span class="ps-err" id="psPwBaruE"></span></div>
                <div class="ps-field" id="psPwKonfF"><label for="psPwKonf">Konfirmasi Kata Sandi</label>
                  <input id="psPwKonf" type="password" autocomplete="new-password"><span class="ps-err" id="psPwKonfE"></span></div>
              </div>
            </div>
            <footer class="ps-foot"><button type="button" class="ps-btn solid" id="psPwBtn"><svg class="i"><use href="#i-shield"/></svg>Perbarui Kata Sandi</button></footer>
          </article>

          <article class="ps-card ps-card-gap">
            <header class="ps-head"><h2>Kode Pemulihan</h2><p>Bila lupa kata sandi, kode ini dipakai di halaman masuk (&ldquo;Lupa kata sandi?&rdquo;) untuk membuat kata sandi baru. Tidak perlu email atau internet.</p></header>
            <div class="ps-body">
              @php($rcCount = count(auth()->user()->recovery_codes ?? []))
              <p class="ps-rc-status {{ $rcCount ? 'ok' : 'warn' }}" id="psRcStatus">
                @if ($rcCount)
                  {{ $rcCount }} dari 8 kode pemulihan masih berlaku.
                @else
                  Belum ada kode pemulihan. Sangat disarankan membuatnya sekarang.
                @endif
              </p>
              <div class="ps-field" id="psRcPwF"><label for="psRcPw">Kata sandi Anda (untuk konfirmasi)</label>
                <input id="psRcPw" type="password" autocomplete="current-password"><span class="ps-err" id="psRcPwE"></span></div>

              <div class="ps-rc-box" id="psRcBox" hidden>
                <p class="ps-rc-warn"><b>Simpan sekarang.</b> Kode ini hanya ditampilkan satu kali. Tiap kode hanya bisa dipakai sekali, dan membuat kode baru menghapus semua kode lama.</p>
                <ol class="ps-rc-grid" id="psRcGrid"></ol>
                <div class="ps-rc-act">
                  <button type="button" class="ps-btn ghost" id="psRcCopy">Salin</button>
                  <button type="button" class="ps-btn ghost" id="psRcSave">Unduh (.txt)</button>
                </div>
              </div>
              <p class="ps-hint" style="margin-top:12px">Simpan kode di tempat aman yang terpisah dari komputer ini (dicetak atau di buku catatan). Siapa pun yang memegang kode dapat mengganti kata sandi Anda.</p>
            </div>
            <footer class="ps-foot"><button type="button" class="ps-btn solid" id="psRcBtn"><svg class="i"><use href="#i-shield"/></svg>Buat Kode Pemulihan Baru</button></footer>
          </article>
        </section>

      </div>
    </div>
    <div class="ps-toast" id="psToast" role="status"></div>
  </main>

  <script src="js/sidebar.js"></script>
  <script src="js/topbar.js"></script>
  <script src="js/rakku-data.js"></script>
  <script src="js/pengaturan.js"></script>
</body>
</html>