# RakKu Desktop (Tauri) - Petunjuk Build

Hasil akhir: satu installer `RakKu_1.0.0_x64-setup.exe`. Client tinggal klik install
(tanpa admin, terpasang di %LOCALAPPDATA%\Programs\RakKu), tidak perlu install PHP.

## Cara kerja
1. Installer membawa PHP portable + kode Laravel + vendor.
2. Saat RakKu dibuka, Tauri menjalankan `php -S 127.0.0.1:38421` secara tersembunyi,
   lalu jendela memuat http://127.0.0.1:38421.
3. Data client TIDAK ada di folder instalasi, tapi di `%APPDATA%\com.rakku.app\`:
   - database.sqlite  (semua data + akun)
   - app.key          (kunci enkripsi, dibuat otomatis per PC)
   - storage\         (session, cache, log)
4. Setiap start: `migrate --force` otomatis (update aplikasi aman).
   Akun Admin bawaan dibuat SEKALI saja (admin@gmail.test / admin123).
5. Menutup jendela otomatis mematikan server PHP.

## Persiapan di PC developer (Windows 10/11)
- Node.js 20+
- Rust: https://rustup.rs (pilih toolchain MSVC) + Visual Studio Build Tools
  (workload "Desktop development with C++")
- Composer + PHP 8.3 di PATH (untuk `composer install --no-dev`)
- PHP portable untuk client (PHP 8.3, **Non Thread Safe**, zip, dari https://windows.php.net/download):
  - x64 -> ekstrak ISINYA ke `src-tauri/php-x64/`  (php.exe langsung di folder itu, `ext/` di sebelahnya)
  - x86 -> ekstrak ISINYA ke `src-tauri/php-x86/`
  (cukup yang arsitekturnya akan Anda rilis)
- Target Rust: `rustup target add x86_64-pc-windows-msvc i686-pc-windows-msvc`

## Langkah
```
npm install
npx tauri icon public/assets/logo.png     (sekali saja; logo harus persegi, min. 512x512 px)
npm run desktop:build:x64
npm run desktop:build:x86
```
Hasil:
- `src-tauri/target/x86_64-pc-windows-msvc/release/bundle/nsis/RakKu_1.0.0_x64-setup.exe`
- `src-tauri/target/i686-pc-windows-msvc/release/bundle/nsis/RakKu_1.0.0_x86-setup.exe`

Installer x86 bisa dipasang di Windows 10/11 32-bit MAUPUN 64-bit. Jadi kalau ingin satu
installer saja untuk semua client, bagikan yang x86. Installer x64 hanya untuk Windows 64-bit.

Uji cepat tanpa installer: `npm run desktop:prepare` lalu `npm run desktop:dev` (x64).

## Catatan
- Ganti versi di `src-tauri/tauri.conf.json` (+ Cargo.toml) tiap rilis.
- Port 38421 dibuat tetap agar pengaturan tampilan (localStorage) tidak hilang.
- Font Google di halaman memerlukan internet; offline otomatis memakai font cadangan.
- Backup data client = salin `%APPDATA%\com.rakku.app\database.sqlite`.
- Bila gagal start, jendela menampilkan pesan error; log ada di
  `%APPDATA%\com.rakku.app\storage\logs\`.
