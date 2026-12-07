<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Akun admin bawaan aplikasi RakKu.
     * Login: username "admin" / admin123
     * Username, email, dan kata sandi bisa diganti di menu Pengaturan > Keamanan.
     */
    public function run(): void
    {
        User::query()->firstOrCreate(
            ['username' => 'admin'],
            ['name' => 'Admin', 'email' => 'admin@gmail.test', 'password' => 'admin123'],
        );
    }
}
