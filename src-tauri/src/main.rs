// Sembunyikan jendela konsol di Windows (build release)
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs::{self, File, OpenOptions};
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::Mutex;
use std::thread;
use std::time::{Duration, Instant};

use tauri::{AppHandle, Manager, RunEvent};

const HOST: &str = "127.0.0.1";
/// Port TETAP: localStorage browser terikat ke origin (termasuk port),
/// jadi kalau port berubah-ubah, pengaturan tampilan akan hilang.
const PORT: u16 = 38421;

struct PhpServer(Mutex<Option<Child>>);

struct Paths {
    php_bin: PathBuf,         // Windows: <install>/php/php.exe | macOS: <App>/Contents/MacOS/php (sidecar, PHP statis)
    php_ini: PathBuf,         // file php.ini
    ext_dir: Option<PathBuf>, // folder ext/ (hanya Windows; PHP statis macOS sudah membawa semua ekstensi)
    laravel: PathBuf,         // <resources>/laravel (kode Laravel)
    data: PathBuf,            // Windows: %APPDATA%/com.rakku.app | macOS: ~/Library/Application Support/com.rakku.app
}

/// Windows kadang memberi path berawalan \\?\ yang tidak disukai PHP.
fn strip_verbatim(p: PathBuf) -> PathBuf {
    let s = p.to_string_lossy().into_owned();
    match s.strip_prefix(r"\\?\") {
        Some(rest) => PathBuf::from(rest),
        None => p,
    }
}

fn js_escape(s: &str) -> String {
    s.replace('\\', "\\\\")
        .replace('\'', "\\'")
        .replace('\r', "")
        .replace('\n', "\\n")
}

/// Perintah PHP lengkap dengan environment Laravel (tanpa file .env).
fn php_cmd(p: &Paths, key: &str) -> Command {
    let mut c = Command::new(&p.php_bin);
    c.current_dir(&p.laravel).arg("-c").arg(&p.php_ini);
    if let Some(ext) = &p.ext_dir {
        c.arg("-d").arg(format!("extension_dir={}", ext.display()));
    }
    c.env("APP_NAME", "RakKu")
        .env("APP_ENV", "production")
        .env("APP_DEBUG", "false")
        .env("APP_KEY", key)
        .env("APP_URL", format!("http://{HOST}:{PORT}"))
        .env("APP_LOCALE", "id")
        .env("DB_CONNECTION", "sqlite")
        .env("DB_DATABASE", p.data.join("database.sqlite"))
        .env("LARAVEL_STORAGE_PATH", p.data.join("storage"))
        .env("SESSION_DRIVER", "database")
        .env("SESSION_LIFETIME", "10080")
        .env("CACHE_STORE", "database")
        .env("QUEUE_CONNECTION", "sync")
        .env("LOG_CHANNEL", "single")
        .env("LOG_LEVEL", "warning")
        .stdin(Stdio::null());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        c.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    }
    c
}

fn artisan(p: &Paths, key: &str, args: &[&str]) -> Result<(), String> {
    let out = php_cmd(p, key)
        .arg("artisan")
        .args(args)
        .output()
        .map_err(|e| format!("Tidak bisa menjalankan PHP: {e}"))?;
    if out.status.success() {
        Ok(())
    } else {
        Err(format!(
            "php artisan {} gagal:\n{}{}",
            args.join(" "),
            String::from_utf8_lossy(&out.stdout),
            String::from_utf8_lossy(&out.stderr)
        ))
    }
}

/// APP_KEY dibuat sekali per instalasi dan disimpan di folder data.
fn app_key(p: &Paths) -> Result<String, String> {
    let f = p.data.join("app.key");
    if let Ok(k) = fs::read_to_string(&f) {
        let k = k.trim().to_string();
        if k.starts_with("base64:") {
            return Ok(k);
        }
    }
    let out = php_cmd(p, "")
        .args(["-r", "echo 'base64:'.base64_encode(random_bytes(32));"])
        .output()
        .map_err(|e| format!("Tidak bisa menjalankan PHP: {e}"))?;
    let key = String::from_utf8_lossy(&out.stdout).trim().to_string();
    if !key.starts_with("base64:") {
        return Err(format!(
            "Gagal membuat APP_KEY: {}",
            String::from_utf8_lossy(&out.stderr)
        ));
    }
    fs::write(&f, &key).map_err(|e| format!("Gagal menyimpan app.key: {e}"))?;
    Ok(key)
}

/// Cek apakah server RakKu sudah menjawab di port ini (route /up milik Laravel).
fn server_up() -> bool {
    let addr: SocketAddr = format!("{HOST}:{PORT}").parse().unwrap();
    let Ok(mut s) = TcpStream::connect_timeout(&addr, Duration::from_millis(500)) else {
        return false;
    };
    let _ = s.set_read_timeout(Some(Duration::from_secs(3)));
    if s
        .write_all(format!("GET /up HTTP/1.0\r\nHost: {HOST}\r\n\r\n").as_bytes())
        .is_err()
    {
        return false;
    }
    let mut buf = Vec::new();
    let _ = s.read_to_end(&mut buf);
    let head = String::from_utf8_lossy(&buf);
    head.starts_with("HTTP/1.0 200") || head.starts_with("HTTP/1.1 200")
}

/// Siapkan data, migrasi database, lalu jalankan server PHP.
/// Mengembalikan Some(child) bila kita yang menjalankan server.
fn boot(app: &AppHandle) -> Result<Option<Child>, String> {
    let res = strip_verbatim(app.path().resource_dir().map_err(|e| e.to_string())?);
    let data = strip_verbatim(app.path().app_data_dir().map_err(|e| e.to_string())?);
    // Windows: PHP portable dibundel sebagai resource. macOS: PHP statis dibundel sebagai sidecar
    // (ditandatangani Tauri bersama aplikasi) dan ada di sebelah file eksekusi aplikasi.
    #[cfg(windows)]
    let (php_bin, php_ini, ext_dir) = {
        let d = res.join("php");
        (d.join("php.exe"), d.join("php.ini"), Some(d.join("ext")))
    };
    #[cfg(not(windows))]
    let (php_bin, php_ini, ext_dir) = {
        let exe = std::env::current_exe().map_err(|e| format!("Gagal membaca lokasi aplikasi: {e}"))?;
        let dir = exe.parent().map(|d| d.to_path_buf()).unwrap_or_default();
        (dir.join("php"), res.join("laravel").join("php.ini"), None::<PathBuf>)
    };
    let p = Paths {
        php_bin,
        php_ini,
        ext_dir,
        laravel: res.join("laravel"),
        data,
    };

    if !p.php_bin.exists() {
        return Err(format!("PHP tidak ditemukan di {}", p.php_bin.display()));
    }
    #[cfg(unix)]
    {
        // pastikan file PHP bisa dieksekusi
        use std::os::unix::fs::PermissionsExt;
        if let Ok(m) = fs::metadata(&p.php_bin) {
            let mut perm = m.permissions();
            if perm.mode() & 0o111 == 0 {
                perm.set_mode(0o755);
                let _ = fs::set_permissions(&p.php_bin, perm);
            }
        }
    }
    if !p.laravel.join("artisan").exists() {
        return Err(format!("File aplikasi tidak ditemukan di {}", p.laravel.display()));
    }

    for d in [
        "storage/app/public",
        "storage/framework/cache/data",
        "storage/framework/sessions",
        "storage/framework/views",
        "storage/logs",
    ] {
        fs::create_dir_all(p.data.join(d)).map_err(|e| format!("Gagal membuat folder data: {e}"))?;
    }
    let _ = fs::create_dir_all(p.laravel.join("bootstrap").join("cache"));

    // Server dari sesi sebelumnya masih hidup? Pakai saja.
    if server_up() {
        return Ok(None);
    }

    let key = app_key(&p)?;

    let db = p.data.join("database.sqlite");
    if !db.exists() {
        File::create(&db).map_err(|e| format!("Gagal membuat database: {e}"))?;
    }

    // Migrasi setiap start (aman diulang) agar update aplikasi otomatis memperbarui tabel.
    artisan(&p, &key, &["migrate", "--force"])?;

    // Reset kata sandi darurat (kode pemulihan hilang): buat file reset-password.txt di folder data,
    // baris 1 = username, baris 2 = kata sandi baru (min. 8 karakter). Dipakai sekali lalu dihapus.
    let reset = p.data.join("reset-password.txt");
    if reset.exists() {
        let arg = format!("--file={}", reset.to_string_lossy());
        let _ = artisan(&p, &key, &["rakku:reset-password", arg.as_str()]);
        let _ = fs::remove_file(&reset);   // pastikan kata sandi tidak tertinggal di disk
    }

    // Akun bawaan (Admin) HANYA dibuat sekali, supaya tidak muncul lagi
    // setelah email/nama admin diganti di Pengaturan.
    let marker = p.data.join(".seeded");
    if !marker.exists() {
        artisan(&p, &key, &["db:seed", "--force"])?;
        fs::write(&marker, "1").map_err(|e| format!("Gagal menulis penanda seed: {e}"))?;
    }

    let log = OpenOptions::new()
        .create(true)
        .append(true)
        .open(p.data.join("storage/logs/php-server.log"))
        .map_err(|e| format!("Gagal membuka log: {e}"))?;
    let log_err = log.try_clone().map_err(|e| e.to_string())?;

    let addr = format!("{HOST}:{PORT}");
    let mut child = php_cmd(&p, &key)
        .args(["-S", addr.as_str(), "-t", "public", "server.php"])
        .stdout(Stdio::from(log))
        .stderr(Stdio::from(log_err))
        .spawn()
        .map_err(|e| format!("Gagal menjalankan server PHP: {e}"))?;

    let start = Instant::now();
    loop {
        if server_up() {
            return Ok(Some(child));
        }
        if let Ok(Some(status)) = child.try_wait() {
            return Err(format!(
                "Server PHP berhenti ({status}). Port {PORT} mungkin dipakai aplikasi lain. Log: {}",
                p.data.join("storage/logs/php-server.log").display()
            ));
        }
        if start.elapsed() > Duration::from_secs(30) {
            let _ = child.kill();
            return Err("Server tidak merespons dalam 30 detik.".into());
        }
        thread::sleep(Duration::from_millis(250));
    }
}

/// Nama file unduhan yang belum dipakai: laporan.xlsx, laporan (1).xlsx, ...
#[cfg(target_os = "macos")]
fn unique_path(dir: &Path, name: &std::ffi::OsStr) -> PathBuf {
    let first = dir.join(name);
    if !first.exists() {
        return first;
    }
    let p = Path::new(name);
    let stem = p
        .file_stem()
        .map(|s| s.to_string_lossy().into_owned())
        .unwrap_or_else(|| "unduhan".to_string());
    let ext = p
        .extension()
        .map(|e| format!(".{}", e.to_string_lossy()))
        .unwrap_or_default();
    for i in 1..1000 {
        let c = dir.join(format!("{stem} ({i}){ext}"));
        if !c.exists() {
            return c;
        }
    }
    first
}

fn main() {
    tauri::Builder::default()
        // Plugin ini harus yang pertama. Buka aplikasi kedua kali = fokus ke jendela yang ada.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.unminimize();
                let _ = w.set_focus();
            }
        }))
        .manage(PhpServer(Mutex::new(None)))
        .setup(|app| {
            // macOS: jendela dibuat lewat kode (config macOS mengosongkan daftar jendela) agar unduhan file
            // (Excel/PDF dari Laporan & Template) disimpan ke folder Downloads. WKWebView tidak menyimpannya sendiri.
            #[cfg(target_os = "macos")]
            {
                use tauri::{WebviewUrl, WebviewWindowBuilder};
                let dl_dir = app.path().download_dir().ok();
                WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
                    .title("RakKu - Perpustakaan Pribadi")
                    .inner_size(1280.0, 800.0)
                    .min_inner_size(1024.0, 640.0)
                    .center()
                    .on_download(move |_webview, event| {
                        if let tauri::webview::DownloadEvent::Requested { destination, .. } = event {
                            if let Some(dir) = &dl_dir {
                                let name = destination
                                    .file_name()
                                    .map(|n| n.to_os_string())
                                    .unwrap_or_else(|| "rakku-unduhan".into());
                                *destination = unique_path(dir, &name);
                            }
                        }
                        true
                    })
                    .build()?;
            }

            let handle = app.handle().clone();
            thread::spawn(move || {
                // beri waktu halaman pemuatan (desktop-ui) tampil dulu
                thread::sleep(Duration::from_millis(800));
                let win = handle.get_webview_window("main");
                match boot(&handle) {
                    Ok(child) => {
                        if let Some(c) = child {
                            *handle.state::<PhpServer>().0.lock().unwrap() = Some(c);
                        }
                        if let Some(w) = win {
                            let url: tauri::Url = format!("http://{HOST}:{PORT}/").parse().unwrap();
                            let _ = w.navigate(url);
                        }
                    }
                    Err(e) => {
                        if let Some(w) = win {
                            let _ = w.eval(&format!(
                                "window.__rakkuErrMsg='{}';window.__rakkuError&&window.__rakkuError();",
                                js_escape(&e)
                            ));
                        }
                    }
                }
            });
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("gagal membangun aplikasi RakKu")
        .run(|handle, event| {
            if let RunEvent::Exit = event {
                if let Some(mut c) = handle.state::<PhpServer>().0.lock().unwrap().take() {
                    let _ = c.kill();
                }
            }
        });
}
