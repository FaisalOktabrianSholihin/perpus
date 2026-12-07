<?php

use Illuminate\Foundation\Inspiring;
use App\Models\User;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/*
 | Reset kata sandi darurat (dipakai bila kode pemulihan hilang).
 |   php artisan rakku:reset-password admin --password=sandibaru123
 |   php artisan rakku:reset-password --file=reset-password.txt   (baris 1 = username, baris 2 = kata sandi baru; file dihapus setelah dipakai)
 */
Artisan::command('rakku:reset-password {username?} {--password=} {--file=}', function () {
    $username = $this->argument('username');
    $password = $this->option('password');

    if ($file = $this->option('file')) {
        if (! File::exists($file)) {
            $this->error('File tidak ditemukan.');

            return 1;
        }
        $lines = preg_split('/\r\n|\r|\n/', trim(File::get($file)));
        File::delete($file);   // kata sandi tidak boleh tertinggal di disk
        [$username, $password] = [trim($lines[0] ?? ''), $lines[1] ?? ''];
    }

    if (! $username || ! $password || mb_strlen($password) < 8) {
        $this->error('Username wajib diisi dan kata sandi minimal 8 karakter.');

        return 1;
    }

    $user = User::query()->where('username', mb_strtolower($username))->first();
    if (! $user) {
        $this->error('Username tidak ditemukan.');

        return 1;
    }

    $user->forceFill(['password' => $password])->save();
    DB::table('sessions')->where('user_id', $user->id)->delete();
    $this->info('Kata sandi untuk "'.$user->username.'" berhasil direset.');

    return 0;
})->purpose('Reset kata sandi pengguna (darurat)');
