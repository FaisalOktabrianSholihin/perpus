<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\StorageController;
use Illuminate\Support\Facades\Route;

/* ---------- Tamu (belum login) ---------- */
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('/lupa-sandi', [AuthController::class, 'resetWithRecoveryCode'])->middleware('throttle:5,1');
});

/* ---------- Setelah login ---------- */
Route::middleware('auth')->group(function () {
    Route::redirect('/', '/dashboard');

    // Halaman frontend RakKu (resources/views/pages/*.blade.php)
    Route::view('/dashboard', 'pages.dashboard')->name('dashboard');
    Route::view('/koleksi', 'pages.koleksi')->name('koleksi');
    Route::view('/peminjaman', 'pages.peminjaman')->name('peminjaman');
    Route::view('/riwayat-peminjaman', 'pages.riwayat-peminjaman')->name('riwayat');
    Route::view('/kategori-buku', 'pages.kategori-buku')->name('kategori');
    Route::view('/laporan', 'pages.laporan')->name('laporan');
    Route::view('/pengaturan', 'pages.pengaturan')->name('pengaturan');

    // Master data
    Route::view('/master-anggota', 'pages.master', ['jenis' => 'anggota'])->name('master.anggota');
    Route::view('/master-siswa', 'pages.master', ['jenis' => 'siswa'])->name('master.siswa');

    Route::get('/logout', [AuthController::class, 'logout'])->name('logout');

    // API yang dipanggil JavaScript frontend
    Route::prefix('api')->group(function () {
        Route::get('/storage', [StorageController::class, 'index']);
        Route::post('/storage', [StorageController::class, 'store']);
        Route::put('/password', [AuthController::class, 'updatePassword']);
        Route::put('/email', [AuthController::class, 'updateEmail']);
        Route::put('/username', [AuthController::class, 'updateUsername']);
        Route::post('/recovery-codes', [AuthController::class, 'generateRecoveryCodes'])->middleware('throttle:5,1');
    });
});

// Tautan lama "*.html" (mis. dashboard.html) tetap berfungsi
Route::get('/{page}.html', fn (string $page) => redirect('/'.$page))
    ->where('page', 'dashboard|koleksi|peminjaman|riwayat-peminjaman|kategori-buku|laporan|pengaturan|master-anggota|master-siswa|login');
