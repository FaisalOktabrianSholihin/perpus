{{-- Dimuat paling awal di <head> setiap halaman (setelah login).
     Mengisi localStorage dari database SQLite, lalu setiap perubahan data "rakku.*" / "rakku:*"
     otomatis dikirim balik ke server (lihat public/js/rakku-sync.js). --}}
<meta name="csrf-token" content="{{ csrf_token() }}">
<script>window.__RAKKU_STATE__ = @json((object) ($rakkuState ?? []));</script>
<script src="{{ asset('js/rakku-sync.js') }}"></script>
