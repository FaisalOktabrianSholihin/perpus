<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Akun admin bawaan aplikasi RakKu.
     * Login: admin@gmail.test (atau username "Admin") / admin123
     * Kata sandi bisa diganti di menu Pengaturan > Keamanan.
     */
    public function run(): void
    {
        User::query()->firstOrCreate(
            ['email' => 'admin@gmail.test'],
            ['name' => 'Admin', 'password' => 'admin123'],
        );
    }
}
