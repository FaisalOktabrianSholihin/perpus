<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Penyimpanan data aplikasi RakKu (buku, peminjaman, riwayat, kategori, pengaturan, dll).
     * Setiap baris = satu kunci localStorage frontend ("rakku.buku.baru", "rakku:pengaturan", ...)
     * dengan nilai JSON-nya.
     */
    public function up(): void
    {
        Schema::create('app_data', function (Blueprint $table) {
            $table->string('key', 191)->primary();
            $table->longText('value');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('app_data');
    }
};
