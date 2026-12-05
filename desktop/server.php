<?php
/**
 * Router untuk server bawaan PHP (php -S). File statis (css/js/gambar) dilayani langsung,
 * selain itu diteruskan ke Laravel.
 */
$uri = urldecode(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');

if ($uri !== '/' && is_file(__DIR__.'/public'.$uri) && ! str_ends_with($uri, '.php')) {
    return false;
}

$_SERVER['SCRIPT_FILENAME'] = __DIR__.'/public/index.php';
require __DIR__.'/public/index.php';
