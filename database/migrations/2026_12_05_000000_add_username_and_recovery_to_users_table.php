<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Login memakai username (bukan email). Kolom recovery_codes menyimpan hash kode pemulihan
     * untuk reset kata sandi tanpa email/internet.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('username')->nullable()->unique();
            $table->text('recovery_codes')->nullable();
        });

        // Akun yang sudah ada: username diambil dari nama (huruf kecil, tanpa spasi)
        $taken = [];
        DB::table('users')->orderBy('id')->get()->each(function ($u) use (&$taken) {
            $base = strtolower(preg_replace('/[^A-Za-z0-9._-]+/', '', (string) $u->name)) ?: 'admin';
            $name = $base;
            for ($i = 2; in_array($name, $taken, true); $i++) {
                $name = $base.$i;
            }
            $taken[] = $name;
            DB::table('users')->where('id', $u->id)->update(['username' => $name]);
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['username']);
            $table->dropColumn(['username', 'recovery_codes']);
        });
    }
};
