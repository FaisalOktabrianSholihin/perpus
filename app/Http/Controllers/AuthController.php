<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\View\View;

class AuthController extends Controller
{
    /** Jumlah kode pemulihan yang dibuat sekali jalan. */
    private const RECOVERY_COUNT = 8;

    public function showLogin(): View
    {
        return view('pages.login');
    }

    /** Login dengan username. Dipanggil lewat fetch() dari js/login.js. */
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user' => ['required', 'string', 'max:255'],
            'pass' => ['required', 'string'],
            'remember' => ['sometimes', 'boolean'],
        ], [
            'user.required' => 'Username wajib diisi.',
            'pass.required' => 'Kata sandi wajib diisi.',
        ]);

        $username = mb_strtolower(trim($data['user']));

        if (! Auth::attempt(['username' => $username, 'password' => $data['pass']], $request->boolean('remember'))) {
            return response()->json(['message' => 'Username atau kata sandi salah.'], 422);
        }

        $request->session()->regenerate();

        return response()->json(['redirect' => route('dashboard')]);
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }

    /** Ganti kata sandi dari halaman Pengaturan > Keamanan. */
    public function updatePassword(Request $request): JsonResponse
    {
        $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'string', Password::min(8), 'different:current_password'],
        ], [
            'current_password.current_password' => 'Kata sandi saat ini salah.',
            'password.min' => 'Minimal 8 karakter.',
            'password.different' => 'Harus berbeda dari kata sandi lama.',
        ]);

        $request->user()->forceFill(['password' => $request->input('password')])->save();

        return response()->json(['message' => 'Kata sandi berhasil diperbarui']);
    }

    /** Ganti username (untuk login, juga tampil di pojok kanan atas) dari Pengaturan > Keamanan. */
    public function updateUsername(Request $request): JsonResponse
    {
        $raw = trim((string) $request->input('username'));
        $request->merge(['username' => mb_strtolower($raw)]);

        $request->validate([
            'username' => ['required', 'string', 'min:3', 'max:30', 'regex:/^[a-z0-9._-]+$/', Rule::unique('users', 'username')->ignore($request->user()->id)],
        ], [
            'username.required' => 'Username tidak boleh kosong.',
            'username.min' => 'Minimal 3 karakter.',
            'username.max' => 'Maksimal 30 karakter.',
            'username.regex' => 'Hanya huruf, angka, titik, garis bawah (_), dan strip (-). Tanpa spasi.',
            'username.unique' => 'Username ini sudah dipakai akun lain.',
        ]);

        // username disimpan huruf kecil (untuk login), name menyimpan tulisan aslinya (untuk tampilan)
        $request->user()->forceFill(['username' => mb_strtolower($raw), 'name' => $raw])->save();

        return response()->json(['message' => 'Username berhasil diperbarui', 'username' => $raw]);
    }

    /** Ganti email akun dari halaman Pengaturan > Keamanan. */
    public function updateEmail(Request $request): JsonResponse
    {
        $request->merge(['email' => mb_strtolower(trim((string) $request->input('email')))]);

        $data = $request->validate([
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($request->user()->id)],
        ], [
            'email.required' => 'Email tidak boleh kosong.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email ini sudah dipakai akun lain.',
        ]);

        $request->user()->forceFill(['email' => $data['email']])->save();

        return response()->json(['message' => 'Email berhasil diperbarui', 'email' => $data['email']]);
    }

    /* ------------------------------------------------------------------
     |  Lupa kata sandi: kode pemulihan (bekerja offline, tanpa email)
     | ------------------------------------------------------------------ */

    /** Buat 8 kode pemulihan baru. Kode lama tidak berlaku lagi. Kode asli hanya ditampilkan sekali. */
    public function generateRecoveryCodes(Request $request): JsonResponse
    {
        $request->validate([
            'current_password' => ['required', 'current_password'],
        ], [
            'current_password.required' => 'Masukkan kata sandi Anda.',
            'current_password.current_password' => 'Kata sandi salah.',
        ]);

        $codes = [];
        for ($i = 0; $i < self::RECOVERY_COUNT; $i++) {
            $codes[] = $this->newRecoveryCode();
        }

        $request->user()->forceFill([
            'recovery_codes' => array_map(fn (string $c) => $this->hashCode($c), $codes),
        ])->save();

        return response()->json(['codes' => $codes, 'count' => count($codes)]);
    }

    /** Reset kata sandi dengan username + salah satu kode pemulihan (sekali pakai). */
    public function resetWithRecoveryCode(Request $request): JsonResponse
    {
        $data = $request->validate([
            'username' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:64'],
            'password' => ['required', 'string', Password::min(8)],
        ], [
            'username.required' => 'Username wajib diisi.',
            'code.required' => 'Kode pemulihan wajib diisi.',
            'password.required' => 'Kata sandi baru wajib diisi.',
            'password.min' => 'Kata sandi baru minimal 8 karakter.',
        ]);

        // Pesan sama untuk semua kegagalan, agar username tidak bisa ditebak
        $gagal = fn () => response()->json(['message' => 'Username atau kode pemulihan tidak valid.'], 422);

        $user = User::query()->where('username', mb_strtolower(trim($data['username'])))->first();
        $hash = $this->hashCode($data['code']);
        $found = null;
        $codes = $user ? ($user->recovery_codes ?? []) : [];
        foreach ($codes as $i => $stored) {
            if (hash_equals((string) $stored, $hash)) {
                $found = $i;
            }
        }
        if (! $user || $found === null) {
            return $gagal();
        }

        unset($codes[$found]);   // sekali pakai
        $user->forceFill(['password' => $data['password'], 'recovery_codes' => array_values($codes)])->save();

        // Keluarkan semua sesi lain akun ini
        DB::table('sessions')->where('user_id', $user->id)->delete();

        return response()->json(['message' => 'Kata sandi berhasil diubah. Silakan masuk dengan kata sandi baru.', 'sisa' => count($codes)]);
    }

    /** 10 karakter acak (tanpa huruf/angka yang mirip), contoh: K7M2P-9XQ4T. */
    private function newRecoveryCode(): string
    {
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        $code = '';
        for ($i = 0; $i < 10; $i++) {
            $code .= $alphabet[random_int(0, strlen($alphabet) - 1)];
        }

        return substr($code, 0, 5).'-'.substr($code, 5);
    }

    /** Hash berkunci (APP_KEY) dari kode yang sudah dinormalkan (huruf besar, tanpa tanda baca). */
    private function hashCode(string $code): string
    {
        $norm = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $code));

        return hash_hmac('sha256', $norm, (string) config('app.key'));
    }
}
