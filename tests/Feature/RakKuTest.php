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

    public function test_login_with_email_or_username(): void
    {
        $this->postJson('/login', ['user' => 'admin@gmail.test', 'pass' => 'salah123'])->assertStatus(422);

        $this->postJson('/login', ['user' => 'Admin@gmail.test', 'pass' => 'admin123'])
            ->assertOk()->assertJson(['redirect' => route('dashboard')]);
        $this->assertAuthenticated();

        $this->get('/logout')->assertRedirect('/login');
        $this->assertGuest();

        $this->postJson('/login', ['user' => 'Admin', 'pass' => 'admin123'])->assertOk();
        $this->assertAuthenticated();
    }

    public function test_all_pages_render_with_state(): void
    {
        $user = User::first();
        AppData::create(['key' => 'rakku.denda.v1', 'value' => '1000']);

        foreach (['dashboard', 'koleksi', 'peminjaman', 'riwayat-peminjaman', 'kategori-buku', 'laporan', 'pengaturan'] as $page) {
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
}
