<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
@include('partials.head-guest')
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Masuk – RakKu</title>
<link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
<link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Caveat:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/login.css">
</head>
<body>
<div class="login">

  <!-- Panel kiri -->
  <section class="hero">
    <div class="particles" id="particles"></div>
    <div class="brand2">
      <span class="logo-sq"><svg viewBox="0 0 48 48" fill="#fff" aria-hidden="true"><path d="M23.2 12.7C21.5 9.7 17.5 8.2 10.8 8.2V29.6C17 29.6 21 30.8 23.2 32.6Z"/><path d="M24.8 12.7C26.5 9.7 30.5 8.2 37.2 8.2V29.6C31 29.6 27 30.8 24.8 32.6Z"/><path d="M7.7 12.8Q7.7 12 8.5 12H9.2Q9.5 12 9.5 12.6V30.6C15.2 30.6 20.2 31.6 24 35.2C27.8 31.6 32.8 30.6 38.5 30.6V12.6Q38.5 12 38.8 12H39.5Q40.3 12 40.3 12.8V33Q40.3 33.8 39.5 33.8C33 33.8 28 34.8 24 37.4C20 34.8 15 33.8 8.5 33.8Q7.7 33.8 7.7 33Z"/></svg></span>
      RakKu
    </div>
    <div class="copy">
      <p class="eyebrow">Perpustakaan Pribadi</p>
      <h2>Kelola koleksi buku Anda dalam satu tempat.</h2>
      <p class="lead">Catat, kategorikan, dan pantau peminjaman buku dengan rapi.</p>
    </div>
    <div class="deco" aria-hidden="true">
      <div class="deco-in"><div class="flip"><i class="base"></i>
        <i class="pg pl aF"><span class="t h">BAB 1</span><span class="t" style="--i:1">&nbsp;</span><span class="t" style="--i:2">Selamat datang</span><span class="t" style="--i:3">di RakKu.</span><span class="t" style="--i:4">&nbsp;</span><span class="t" style="--i:5">Semua bukumu</span><span class="t" style="--i:6">tersimpan rapi.</span></i>
        <i class="pg pr aR"><span class="t" style="--i:0">Satu halaman</span><span class="t" style="--i:1">baru untuk</span><span class="t" style="--i:2">setiap hari</span><span class="t" style="--i:3">membaca.</span></i>
        <div class="leaf" style="--d:2.6s"><div class="face f">Catatan<br>peminjaman</div><div class="face b">Daftar<br>teman<br>peminjam</div></div>
        <div class="leaf" style="--d:2.9s"><div class="face f">Kategori<br>buku</div><div class="face b">Statistik<br>koleksi</div></div>
        <div class="leaf" style="--d:3.2s"><div class="face f aF"><span class="t" style="--i:0">Baca, simpan,</span><span class="t" style="--i:1">dan pinjamkan</span><span class="t" style="--i:2">buku dengan</span><span class="t" style="--i:3">mudah.</span></div><div class="face b aB"><span class="t h">BAB 2</span><span class="t" style="--i:1">&nbsp;</span><span class="t" style="--i:2">Koleksi rapi,</span><span class="t" style="--i:3">membaca pun</span><span class="t" style="--i:4">lebih tenang.</span></div></div>
      </div></div>
      <div class="mb b1"></div><div class="mb b2"></div><div class="mb b3"></div><div class="mb b4"></div><div class="mb b5"></div>
    </div>
    <div class="shelf" id="shelf" aria-hidden="true"></div>
    <p class="foot">© 2026 RakKu · Perpustakaan Pribadi</p>
  </section>

  <!-- Panel kanan -->
  <section class="panel">
    <div class="card">
      <span class="badge-ic"><svg viewBox="0 0 48 48" fill="#fff" aria-hidden="true"><path d="M23.2 12.7C21.5 9.7 17.5 8.2 10.8 8.2V29.6C17 29.6 21 30.8 23.2 32.6Z"/><path d="M24.8 12.7C26.5 9.7 30.5 8.2 37.2 8.2V29.6C31 29.6 27 30.8 24.8 32.6Z"/><path d="M7.7 12.8Q7.7 12 8.5 12H9.2Q9.5 12 9.5 12.6V30.6C15.2 30.6 20.2 31.6 24 35.2C27.8 31.6 32.8 30.6 38.5 30.6V12.6Q38.5 12 38.8 12H39.5Q40.3 12 40.3 12.8V33Q40.3 33.8 39.5 33.8C33 33.8 28 34.8 24 37.4C20 34.8 15 33.8 8.5 33.8Q7.7 33.8 7.7 33Z"/></svg></span>
      <h2 id="cardTitle">Selamat Datang Kembali!</h2>
      <p class="sub" id="cardSub">Masuk untuk melanjutkan ke perpustakaan Anda.</p>

      <form id="loginForm" novalidate>
        <label for="user">Username</label>
        <div class="field">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#5f6b64" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/></svg>
          <input id="user" name="user" type="text" placeholder="Masukkan username Anda" autocomplete="username" autocapitalize="none" spellcheck="false">
        </div>
        <small class="err" id="userErr"></small>

        <label for="pass">Kata Sandi</label>
        <div class="field">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#5f6b64" stroke-width="1.6" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>
          <input id="pass" name="pass" type="password" placeholder="Masukkan kata sandi Anda" autocomplete="current-password">
          <button type="button" class="eye" id="toggle" aria-label="Tampilkan kata sandi">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#3b4a42" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path id="slash" d="M3 3l18 18"/></svg>
          </button>
        </div>
        <small class="err" id="passErr"></small>

        <div class="opts">
          <label class="check"><input type="checkbox" id="remember"><span></span>Ingat saya</label>
          <a href="#" class="green" id="forgotLink">Lupa kata sandi?</a>
        </div>

        <button type="submit" class="btn-primary">Masuk</button>
      </form>

      <!-- Lupa kata sandi: reset dengan kode pemulihan (dibuat di Pengaturan > Keamanan) -->
      <form id="forgotForm" novalidate hidden>
        <label for="fUser">Username</label>
        <div class="field">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#5f6b64" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/></svg>
          <input id="fUser" type="text" placeholder="Username Anda" autocomplete="username" autocapitalize="none" spellcheck="false">
        </div>
        <small class="err" id="fUserErr"></small>

        <label for="fCode">Kode pemulihan</label>
        <div class="field">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#5f6b64" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3M14 9l2 2"/></svg>
          <input id="fCode" type="text" placeholder="Contoh: K7M2P-9XQ4T" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24">
        </div>
        <small class="err" id="fCodeErr"></small>

        <label for="fPass">Kata sandi baru</label>
        <div class="field">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#5f6b64" stroke-width="1.6" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>
          <input id="fPass" type="password" placeholder="Minimal 8 karakter" autocomplete="new-password">
        </div>
        <small class="err" id="fPassErr"></small>

        <label for="fPass2">Ulangi kata sandi baru</label>
        <div class="field">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#5f6b64" stroke-width="1.6" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>
          <input id="fPass2" type="password" autocomplete="new-password">
        </div>
        <small class="err" id="fPass2Err"></small>

        <button type="submit" class="btn-primary">Atur Ulang Kata Sandi</button>
        <p class="back"><a href="#" class="green" id="backLogin">Kembali ke halaman masuk</a></p>
        <p class="hint-recovery">Belum punya kode pemulihan? Kode dibuat dari menu Pengaturan &rsaquo; Keamanan setelah Anda masuk. Jika kode hilang, hubungi pengelola aplikasi.</p>
      </form>
    </div>
  </section>
</div>
<script src="js/login.js"></script>
</body>
</html>