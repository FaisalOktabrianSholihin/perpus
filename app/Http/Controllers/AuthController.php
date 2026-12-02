<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\View\View;

class AuthController extends Controller
{
    public function showLogin(): View
    {
        return view('pages.login');
    }

    /** Login dengan email ATAU username (kolom "name"). Dipanggil lewat fetch() dari js/login.js. */
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user' => ['required', 'string', 'max:255'],
            'pass' => ['required', 'string'],
            'remember' => ['sometimes', 'boolean'],
        ], [
            'user.required' => 'Email atau username wajib diisi.',
            'pass.required' => 'Kata sandi wajib diisi.',
        ]);

        $login = trim($data['user']);
        $field = filter_var($login, FILTER_VALIDATE_EMAIL) ? 'email' : 'name';
        if ($field === 'email') {
            $login = mb_strtolower($login);
        }

        if (! Auth::attempt([$field => $login, 'password' => $data['pass']], $request->boolean('remember'))) {
            return response()->json(['message' => 'Email/username atau kata sandi salah.'], 422);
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
}
