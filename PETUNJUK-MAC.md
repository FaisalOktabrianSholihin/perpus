# RakKu untuk macOS - Petunjuk Build

Hasil akhir: file `RakKu_1.0.0_<arsitektur>.dmg`. Client membuka dmg lalu menyeret RakKu ke folder Applications.
Build macOS HARUS dikerjakan di sebuah Mac (atau mesin macOS di cloud, mis. GitHub Actions).

## Cara kerja (sama seperti Windows, bedanya di PHP)
- PHP yang dibundel adalah PHP STATIS satu file (dibuat dengan static-php-cli), dipasang sebagai "sidecar" Tauri
  sehingga ikut ditandatangani bersama aplikasi.
- Data client ada di `~/Library/Application Support/com.rakku.app/` (database.sqlite, app.key, storage/).
- Unduhan Excel/PDF (Laporan, template) disimpan ke folder **Downloads** (WebView Mac tidak menyimpannya sendiri).
- Reset kata sandi darurat: buat file `reset-password.txt` di folder data di atas
  (baris 1 username, baris 2 kata sandi baru), lalu buka aplikasi.

## A. Persiapan di Mac developer (sekali saja)
1. Xcode Command Line Tools:   `xcode-select --install`
2. Homebrew (brew.sh), lalu:   `brew install node php composer`
   (PHP + Composer di sini hanya untuk proses build, bukan yang dibundel)
3. Rust:   https://rustup.rs
   Bila Mac Anda Apple Silicon dan ingin juga membuat versi Intel:   `rustup target add x86_64-apple-darwin`

## B. Buat PHP statis (sekali per arsitektur)
Di folder kerja sembarang (bukan di dalam proyek):
```
# Apple Silicon (M1/M2/M3/M4):
curl -fsSL -o spc https://dl.static-php.dev/static-php-cli/spc-bin/nightly/spc-macos-aarch64
# Mac Intel:
# curl -fsSL -o spc https://dl.static-php.dev/static-php-cli/spc-bin/nightly/spc-macos-x86_64
chmod +x spc
cp /LOKASI/PROYEK/backend/desktop/craft.yml .
./spc doctor --auto-fix
./spc craft
```
Hasil: `buildroot/bin/php`. Cek:
```
./buildroot/bin/php -v        # harus 8.4.x (minimal 8.4.1)
./buildroot/bin/php -m        # harus memuat: pdo_sqlite, sqlite3, mbstring, openssl, curl, fileinfo, tokenizer, dom, xml
```
Salin ke proyek (nama folder penting):
- Apple Silicon -> `src-tauri/php-mac/aarch64/php`
- Mac Intel     -> `src-tauri/php-mac/x86_64/php`

(Alternatif tanpa kompilasi: unduh php-cli statis siap pakai "bulk" untuk macOS dari https://static-php.dev,
 pastikan versinya 8.4.x dan ekstensi di atas ada, lalu ganti namanya menjadi `php`.)

## C. Build
```
npm install
npx tauri icon public/assets/logo.png          # sekali saja (membuat icon.icns juga)
npm run desktop:build:mac                      # sesuai chip Mac yang dipakai build
npm run desktop:build:mac-intel                # (opsional) versi Intel dari Mac Apple Silicon; butuh php-mac/x86_64/php
```
Hasil: `src-tauri/target/release/bundle/dmg/RakKu_1.0.0_aarch64.dmg`
(atau `src-tauri/target/x86_64-apple-darwin/release/bundle/dmg/` untuk Intel).

Catatan arsitektur: build aarch64 hanya jalan di Mac Apple Silicon. Build x86_64 jalan di Mac Intel, dan
di Apple Silicon lewat Rosetta 2. Jadi bila clients campuran, bagikan x86_64 untuk semua, atau dua-duanya.

## D. Peringatan macOS ("developer tidak dikenal")
Aplikasi ini ditandatangani ad-hoc (tanpa Apple Developer ID), jadi saat pertama dibuka macOS menolak.
Cara client membukanya:
- macOS 15 (Sequoia) ke atas:  coba buka RakKu -> Pengaturan Sistem -> Privasi & Keamanan -> klik **Tetap Buka**.
- macOS 14 ke bawah:  klik kanan RakKu -> **Buka** -> **Buka**.
- Alternatif lewat Terminal:   `xattr -cr /Applications/RakKu.app`
Cukup sekali. Untuk menghilangkan peringatan sepenuhnya diperlukan Apple Developer Program (sekitar 99 USD/tahun)
+ notarization; itu bisa ditambahkan nanti.

## E. Syarat client
- macOS 12.3 (Monterey) atau lebih baru (halaman memakai elemen <dialog> yang butuh Safari 15.4+).
- Font Google & ikon (Font Awesome) memerlukan internet; offline otomatis memakai font cadangan.
