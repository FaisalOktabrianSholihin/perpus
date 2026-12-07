<?php

namespace Tests\Feature;

use App\Models\AppData;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RakKuTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get('/dashboard')->assertRedirect('/login');
        $this->get('/login')->assertOk()->assertSee('loginForm', false)->assertSee('csrf-token', false);
    }

    public function test_login_with_username(): void
    {
        $this->postJson('/login', ['user' => 'admin', 'pass' => 'salah123'])->assertStatus(422);

        // Email tidak lagi dipakai untuk login
        $this->postJson('/login', ['user' => 'admin@gmail.test', 'pass' => 'admin123'])->assertStatus(422);

        // Username tidak membedakan huruf besar/kecil
        $this->postJson('/login', ['user' => 'Admin', 'pass' => 'admin123'])
            ->assertOk()->assertJson(['redirect' => route('dashboard')]);
        $this->assertAuthenticated();

        $this->get('/logout')->assertRedirect('/login');
        $this->assertGuest();
    }

    public function test_all_pages_render_with_state(): void
    {
        $user = User::first();
        AppData::create(['key' => 'rakku.denda.v1', 'value' => '1000']);

        foreach (['dashboard', 'koleksi', 'peminjaman', 'riwayat-peminjaman', 'kategori-buku', 'laporan', 'pengaturan', 'master-siswa', 'master-anggota'] as $page) {
            $this->actingAs($user)->get('/'.$page)
                ->assertOk()
                ->assertSee('js/rakku-sync.js', false)
                ->assertSee('rakku.denda.v1', false)
                ->assertSee('data-user="Admin"', false);
        }
        $this->actingAs($user)->get('/koleksi.html')->assertRedirect('/koleksi');
    }

    public function test_storage_api_saves_and_deletes(): void
    {
        $user = User::first();
        $json = json_encode([['judul' => 'Buku </script> Uji', 'penulis' => 'X']]);

        $this->actingAs($user)->postJson('/api/storage', ['key' => 'rakku.buku.baru', 'value' => $json])->assertOk();
        $this->assertSame($json, AppData::find('rakku.buku.baru')->value);

        // Nilai yang mengandung </script> tidak merusak halaman
        $this->actingAs($user)->get('/dashboard')->assertOk()->assertDontSee('Buku </script> Uji', false);

        $this->actingAs($user)->postJson('/api/storage', ['key' => 'rakku.buku.baru', 'value' => null])->assertOk();
        $this->assertNull(AppData::find('rakku.buku.baru'));

        $this->actingAs($user)->postJson('/api/storage', ['key' => 'lain', 'value' => 'x'])->assertStatus(422);
    }

    public function test_change_password(): void
    {
        $user = User::first();
        $this->actingAs($user)->putJson('/api/password', ['current_password' => 'salah', 'password' => 'rahasia123'])
            ->assertStatus(422)->assertJsonValidationErrors('current_password');
        $this->actingAs($user)->putJson('/api/password', ['current_password' => 'admin123', 'password' => 'rahasia123'])
            ->assertOk();
        $this->assertTrue(\Hash::check('rahasia123', $user->fresh()->password));
    }

    public function test_change_email(): void
    {
        $user = User::first();
        $this->actingAs($user)->putJson('/api/email', ['email' => 'bukan-email'])
            ->assertStatus(422)->assertJsonValidationErrors('email');
        $this->actingAs($user)->putJson('/api/email', ['email' => 'Baru@Gmail.test'])
            ->assertOk()->assertJson(['email' => 'baru@gmail.test']);
        $this->assertSame('baru@gmail.test', $user->fresh()->email);
    }

    public function test_change_username(): void
    {
        $user = User::first();
        $this->actingAs($user)->putJson('/api/username', ['username' => 'a b'])
            ->assertStatus(422)->assertJsonValidationErrors('username');
        $this->actingAs($user)->putJson('/api/username', ['username' => 'ab'])
            ->assertStatus(422)->assertJsonValidationErrors('username');
        $this->actingAs($user)->putJson('/api/username', ['username' => 'Pustakawan.1'])
            ->assertOk()->assertJson(['username' => 'Pustakawan.1']);

        $fresh = $user->fresh();
        $this->assertSame('pustakawan.1', $fresh->username);   // login: huruf kecil
        $this->assertSame('Pustakawan.1', $fresh->name);       // tampilan: tulisan asli

        $this->get('/logout')->assertRedirect('/login');
        $this->postJson('/login', ['user' => 'admin', 'pass' => 'admin123'])->assertStatus(422);
        $this->postJson('/login', ['user' => 'PUSTAKAWAN.1', 'pass' => 'admin123'])->assertOk();
    }

    public function test_username_must_be_unique(): void
    {
        $user = User::first();
        User::create(['name' => 'Budi', 'username' => 'budi', 'email' => 'budi@gmail.test', 'password' => 'rahasia123']);
        $this->actingAs($user)->putJson('/api/username', ['username' => 'BUDI'])
            ->assertStatus(422)->assertJsonValidationErrors('username');
    }

    public function test_recovery_codes_reset_password(): void
    {
        $user = User::first();

        // Harus memasukkan kata sandi yang benar
        $this->actingAs($user)->postJson('/api/recovery-codes', ['current_password' => 'salah'])
            ->assertStatus(422)->assertJsonValidationErrors('current_password');

        $codes = $this->actingAs($user)->postJson('/api/recovery-codes', ['current_password' => 'admin123'])
            ->assertOk()->json('codes');
        $this->assertCount(8, $codes);
        $this->assertCount(8, $user->fresh()->recovery_codes);
        $this->assertStringNotContainsString($codes[0], json_encode($user->fresh()->recovery_codes));   // hanya hash yang tersimpan

        $this->get('/logout')->assertRedirect('/login');

        // Kode salah / username salah: pesan sama
        $this->postJson('/lupa-sandi', ['username' => 'admin', 'code' => 'AAAAA-AAAAA', 'password' => 'sandibaru123'])->assertStatus(422);
        $this->postJson('/lupa-sandi', ['username' => 'tidakada', 'code' => $codes[0], 'password' => 'sandibaru123'])->assertStatus(422);

        // Kode benar (huruf kecil & tanpa strip pun diterima)
        $this->postJson('/lupa-sandi', ['username' => 'Admin', 'code' => strtolower(str_replace('-', '', $codes[0])), 'password' => 'sandibaru123'])
            ->assertOk()->assertJson(['sisa' => 7]);
        $this->assertTrue(\Hash::check('sandibaru123', $user->fresh()->password));

        // Kode sekali pakai
        $this->postJson('/lupa-sandi', ['username' => 'admin', 'code' => $codes[0], 'password' => 'lagi12345'])->assertStatus(422);
        $this->postJson('/login', ['user' => 'admin', 'pass' => 'sandibaru123'])->assertOk();
    }

    public function test_reset_password_command(): void
    {
        $this->artisan('rakku:reset-password', ['username' => 'admin', '--password' => 'darurat123'])->assertExitCode(0);
        $this->assertTrue(\Hash::check('darurat123', User::first()->password));
        $this->artisan('rakku:reset-password', ['username' => 'admin', '--password' => 'pendek'])->assertExitCode(1);
    }
}
