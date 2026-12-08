#!/usr/bin/env bash
# Persiapan build macOS: menyalin kode Laravel siap rilis ke src-tauri/laravel dan
# menaruh PHP statis sebagai sidecar Tauri di src-tauri/binaries/php-<target-triple>.
# Dijalankan otomatis oleh "tauri build" (lewat: npm run desktop:prepare).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TAURI="$ROOT/src-tauri"
STAGE="$TAURI/laravel"
BIN="$TAURI/binaries"

# Target build: dari Tauri (--target ...) atau, jika tidak ada, arsitektur Mac ini
TRIPLE="${TAURI_ENV_TARGET_TRIPLE:-$(rustc -vV | sed -n 's/^host: //p')}"
case "$TRIPLE" in
  aarch64-apple-darwin) ARCH="aarch64" ;;
  x86_64-apple-darwin)  ARCH="x86_64" ;;
  *) echo "Target tidak didukung oleh prepare.sh: $TRIPLE (Windows memakai prepare.ps1)"; exit 1 ;;
esac

PHP_SRC="$TAURI/php-mac/$ARCH/php"
if [ ! -f "$PHP_SRC" ]; then
  echo "PHP statis untuk $ARCH belum ada."
  echo "Letakkan file 'php' hasil static-php-cli di: $PHP_SRC  (lihat PETUNJUK-MAC.md)"
  exit 1
fi

mkdir -p "$BIN"
cp "$PHP_SRC" "$BIN/php-$TRIPLE"
chmod +x "$BIN/php-$TRIPLE"

rm -rf "$STAGE"
mkdir -p "$STAGE/bootstrap/cache" "$STAGE/database"

rsync -a "$ROOT/app/"       "$STAGE/app/"
rsync -a "$ROOT/config/"    "$STAGE/config/"
rsync -a "$ROOT/resources/" "$STAGE/resources/"
rsync -a "$ROOT/routes/"    "$STAGE/routes/"
rsync -a --exclude 'hot' --exclude 'build' "$ROOT/public/" "$STAGE/public/"
rsync -a "$ROOT/database/migrations/" "$STAGE/database/migrations/"
rsync -a "$ROOT/database/seeders/"    "$STAGE/database/seeders/"

cp "$ROOT/bootstrap/app.php"       "$STAGE/bootstrap/app.php"
cp "$ROOT/bootstrap/providers.php" "$STAGE/bootstrap/providers.php"
echo "keep" > "$STAGE/bootstrap/cache/keep.txt"   # agar folder ikut terbundel

cp "$ROOT/artisan" "$ROOT/composer.json" "$ROOT/composer.lock" "$STAGE/"
cp "$ROOT/desktop/server.php"   "$STAGE/server.php"
cp "$ROOT/desktop/php-mac.ini"  "$STAGE/php.ini"

# Dependensi produksi saja (tanpa phpunit, pail, dll). File .env TIDAK ikut disalin.
( cd "$STAGE" && composer install --no-dev --optimize-autoloader --no-interaction --no-scripts )

echo "Siap: $STAGE  (PHP: $BIN/php-$TRIPLE)"
