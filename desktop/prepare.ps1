# Menyiapkan folder src-tauri/laravel (kode Laravel siap rilis) dan src-tauri/php (runtime PHP)
# Dijalankan otomatis oleh "tauri build" (lewat: npm run desktop:prepare)
$ErrorActionPreference = "Stop"

$root  = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$tauri = Join-Path $root "src-tauri"
$stage = Join-Path $tauri "laravel"
$php   = Join-Path $tauri "php"

# Arsitektur target: x64 (default) atau x86. Diatur lewat env RAKKU_ARCH (lihat package.json)
$arch = if ($env:RAKKU_ARCH) { $env:RAKKU_ARCH } else { "x64" }
if ($arch -notin "x64", "x86") { throw "RAKKU_ARCH harus x64 atau x86 (sekarang: $arch)" }

$phpSrc = Join-Path $tauri "php-$arch"
if (-not (Test-Path (Join-Path $phpSrc "php.exe"))) {
  throw "PHP $arch belum ada. Ekstrak PHP 8.3 Windows $arch NTS (zip) ke: $phpSrc"
}

# Pilih PHP sesuai arsitektur -> src-tauri/php (folder yang dibundel installer)
if (Test-Path $php) { Remove-Item $php -Recurse -Force }
New-Item -ItemType Directory -Path $php | Out-Null
& robocopy $phpSrc $php /E /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy gagal menyalin PHP $arch" }
Copy-Item (Join-Path $PSScriptRoot "php.ini") (Join-Path $php "php.ini") -Force

# Salin DLL Visual C++ (app-local) supaya PHP jalan di PC client yang belum punya VC++ Redistributable.
# x86 diambil dari SysWOW64, x64 dari System32 (pada PC build 64-bit).
$sysDir = if ($arch -eq "x86") { "SysWOW64" } else { "System32" }
foreach ($dll in "vcruntime140.dll", "vcruntime140_1.dll", "msvcp140.dll") {
  $src = Join-Path $env:SystemRoot "$sysDir\$dll"
  if ((Test-Path $src) -and -not (Test-Path (Join-Path $php $dll))) { Copy-Item $src $php }
}
Write-Host "Target: $arch"

if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Path $stage | Out-Null

function Sync-Dir($from, $to, [string[]]$excludeDirs = @()) {
  $a = @($from, $to, "/E", "/NFL", "/NDL", "/NJH", "/NJS", "/NP")
  if ($excludeDirs.Count) { $a += "/XD"; $a += $excludeDirs }
  & robocopy @a | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "robocopy gagal menyalin $from" }
}

Sync-Dir (Join-Path $root "app")                 (Join-Path $stage "app")
Sync-Dir (Join-Path $root "config")              (Join-Path $stage "config")
Sync-Dir (Join-Path $root "resources")           (Join-Path $stage "resources")
Sync-Dir (Join-Path $root "routes")              (Join-Path $stage "routes")
Sync-Dir (Join-Path $root "public")              (Join-Path $stage "public") @("build")
Sync-Dir (Join-Path $root "database\migrations") (Join-Path $stage "database\migrations")
Sync-Dir (Join-Path $root "database\seeders")    (Join-Path $stage "database\seeders")

New-Item -ItemType Directory -Path (Join-Path $stage "bootstrap\cache") -Force | Out-Null
Copy-Item (Join-Path $root "bootstrap\app.php")       (Join-Path $stage "bootstrap\app.php")
Copy-Item (Join-Path $root "bootstrap\providers.php") (Join-Path $stage "bootstrap\providers.php")
Set-Content (Join-Path $stage "bootstrap\cache\keep.txt") "keep"   # agar folder ikut terbundel

Copy-Item (Join-Path $root "artisan")       $stage
Copy-Item (Join-Path $root "composer.json") $stage
Copy-Item (Join-Path $root "composer.lock") $stage
Copy-Item (Join-Path $PSScriptRoot "server.php") $stage

# Dependensi produksi saja (tanpa phpunit, pail, dll). .env TIDAK ikut disalin.
Push-Location $stage
try {
  composer install --no-dev --optimize-autoloader --no-interaction --no-scripts
  if ($LASTEXITCODE -ne 0) { throw "composer install gagal" }
} finally { Pop-Location }

Write-Host "Siap: $stage"
