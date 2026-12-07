/* ===== Data bersama RakKu =====
   Satu sumber data untuk Dashboard, Koleksi, Peminjaman, Riwayat, dan Kategori,
   supaya angka & daftar di semua halaman selalu sama.
   Disimpan di localStorage browser; ganti bagian SEED di bawah dengan data dari API / database Anda. */
window.RakKuData = (() => {
  const KEY = { buku: 'rakku.buku.baru', pinjam: 'rakku.peminjaman.v1', riwayat: 'rakku.riwayat.v1', ubah: 'rakku.buku.ubah', denda: 'rakku.denda.v1', siswa: 'rakku.siswa.v1', anggota: 'rakku.anggota.v1' };
  const read = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const clone = x => JSON.parse(JSON.stringify(x));
  const norm = s => String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g, ' ');
  const hueFrom = str => { let h = 0; for (const ch of String(str)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
  const toISO = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = new Date(2025, 10, 19);   // tanggal contoh; ganti ke `new Date()` untuk tanggal sebenarnya

  /* ---------- SEED: buku (s: 'Tersedia' | 'Dipinjam' | 'Dibaca', h: warna sampul, fav: 1 = favorit) ---------- */
  const BOOKS = [
  {t:'The Midnight Library',a:'Matt Haig',c:'Fiksi',s:'Dipinjam',h:225},
  {t:'Atomic Habits',a:'James Clear',c:'Pengembangan Diri',s:'Tersedia',h:28,fav:1},
  {t:'Laut Bercerita',a:'Leila S. Chudori',c:'Fiksi',s:'Tersedia',h:200},
  {t:'Filosofi Teras',a:'Henry Manampiring',c:'Pengembangan Diri',s:'Dipinjam',h:48},
  {t:'Dilan 1990',a:'Pidi Baiq',c:'Fiksi',s:'Tersedia',h:205},
  {t:'Bumi yang Tak Pernah Diam',a:'Tere Liye',c:'Fiksi',s:'Tersedia',h:195},
  {t:'Rindu',a:'Tere Liye',c:'Fiksi',s:'Tersedia',h:35},
  {t:'Negeri 5 Menara',a:'Ahmad Fuadi',c:'Fiksi',s:'Tersedia',h:42},
  {t:'Sapiens',a:'Yuval Noah Harari',c:'Sejarah',s:'Tersedia',h:15,fav:1},
  {t:'Clean Code',a:'Robert C. Martin',c:'Teknologi',s:'Tersedia',h:215},
  {t:'Deep Work',a:'Cal Newport',c:'Pengembangan Diri',s:'Tersedia',h:52,fav:1},
  {t:'Atomic Love',a:'Risa Saraswati',c:'Fiksi',s:'Tersedia',h:18},
  {t:'Pulang',a:'Tere Liye',c:'Fiksi',s:'Tersedia',h:5},
  {t:'Laskar Pelangi',a:'Andrea Hirata',c:'Fiksi',s:'Dipinjam',h:160},
  {t:'Homo Deus',a:'Yuval Noah Harari',c:'Sejarah',s:'Tersedia',h:100},
  {t:'Thinking, Fast and Slow',a:'Daniel Kahneman',c:'Non Fiksi',s:'Dibaca',h:240},
  {t:'The Pragmatic Programmer',a:'Andrew Hunt',c:'Teknologi',s:'Tersedia',h:180},
  {t:'Sebuah Seni Bersikap Bodo Amat',a:'Mark Manson',c:'Pengembangan Diri',s:'Tersedia',h:20},
  {t:'Bumi Manusia',a:'Pramoedya A. Toer',c:'Fiksi',s:'Dipinjam',h:350},
  {t:'Guns, Germs, and Steel',a:'Jared Diamond',c:'Sejarah',s:'Tersedia',h:130},
  {t:'Refactoring',a:'Martin Fowler',c:'Teknologi',s:'Dibaca',h:260},
  {t:'Cantik Itu Luka',a:'Eka Kurniawan',c:'Fiksi',s:'Dipinjam',h:330},
  {t:'Educated',a:'Tara Westover',c:'Non Fiksi',s:'Dibaca',h:75},
  {t:"Man's Search for Meaning",a:'Viktor E. Frankl',c:'Non Fiksi',s:'Tersedia',h:290}
  ];

  /* ---------- SEED: peminjaman yang sedang berjalan ---------- */
  const LOANS = [
    { id: 1, judul: 'The Midnight Library', penulis: 'Matt Haig',         peminjam: 'Aunida',        kelas: 'XII IPS 1',  cover: 'navy',   pinjam: '2025-11-10', tenggat: '2025-11-24', diperpanjang: false },
    { id: 2, judul: 'Filosofi Teras',       penulis: 'Henry Manampiring', peminjam: 'Rizky Pratama', kelas: 'XI IPA 1',  cover: 'yellow', pinjam: '2025-11-12', tenggat: '2025-11-16', diperpanjang: false },
    { id: 3, judul: 'Laskar Pelangi',       penulis: 'Andrea Hirata',     peminjam: 'Siti Rahma',    kelas: 'X IPA 1',   cover: 'green',  pinjam: '2025-11-15', tenggat: '2025-11-29', diperpanjang: false },
    { id: 4, judul: 'Bumi Manusia',         penulis: 'Pramoedya A. Toer', peminjam: 'Dimas Saputra', kelas: 'XII IPA 1', cover: 'red',    pinjam: '2025-11-16', tenggat: '2025-11-30', diperpanjang: false },
    { id: 5, judul: 'Cantik Itu Luka',      penulis: 'Eka Kurniawan',     peminjam: 'Rani Wulandari', kelas: 'X IPS 1',   cover: 'purple', pinjam: '2025-11-17', tenggat: '2025-12-01', diperpanjang: false },
  ];

  /* ---------- SEED: riwayat (kembali: tanggal dikembalikan; cover: [hue, saturasi, terang]) ---------- */
  const RIWAYAT = [
  { judul: 'The Midnight Library',       penulis: 'Matt Haig',         pinjam: '2025-11-10', kembali: '2025-11-24', cover: [225, 55, 24] },
  { judul: 'Filosofi Teras',             penulis: 'Henry Manampiring', pinjam: '2025-11-12', kembali: '2025-11-26', cover: [47, 95, 50] },
  { judul: 'Laut Bercerita',             penulis: 'Leila S. Chudori',  pinjam: '2025-11-14', kembali: '2025-11-28', cover: [195, 90, 45] },
  { judul: 'Bumi yang Tak Pernah Diam',  penulis: 'Tere Liye',         pinjam: '2025-10-20', kembali: '2025-11-03', cover: [30, 8, 14] },
  { judul: 'Atomic Habits',              penulis: 'James Clear',       pinjam: '2025-09-15', kembali: '2025-09-29', cover: [22, 45, 32] },
  { judul: 'Laskar Pelangi',             penulis: 'Andrea Hirata',     pinjam: '2025-11-02', kembali: '2025-11-19', cover: [160, 55, 32] },
  { judul: 'Dilan 1990',                 penulis: 'Pidi Baiq',         pinjam: '2025-09-01', kembali: '2025-09-12', cover: [205, 60, 40] },
  { judul: 'Rindu',                      penulis: 'Tere Liye',         pinjam: '2025-08-18', kembali: '2025-08-30', cover: [35, 70, 40] },
  { judul: 'Negeri 5 Menara',            penulis: 'Ahmad Fuadi',       pinjam: '2025-08-04', kembali: '2025-08-17', cover: [42, 65, 38] },
  { judul: 'Sapiens',                    penulis: 'Yuval Noah Harari', pinjam: '2025-07-21', kembali: '2025-08-02', cover: [15, 75, 40] },
  { judul: 'Clean Code',                 penulis: 'Robert C. Martin',  pinjam: '2025-07-07', kembali: '2025-07-20', cover: [215, 60, 35] },
  { judul: 'Deep Work',                  penulis: 'Cal Newport',       pinjam: '2025-06-23', kembali: '2025-07-05', cover: [52, 60, 35] },
  { judul: 'Pulang',                     penulis: 'Tere Liye',         pinjam: '2025-06-09', kembali: '2025-06-20', cover: [5, 55, 32] },
  { judul: 'Homo Deus',                  penulis: 'Yuval Noah Harari', pinjam: '2025-05-26', kembali: '2025-06-08', cover: [100, 40, 30] },
  { judul: 'Educated',                   penulis: 'Tara Westover',     pinjam: '2025-05-12', kembali: '2025-05-24', cover: [75, 45, 36] },
  { judul: 'Refactoring',                penulis: 'Martin Fowler',     pinjam: '2025-04-28', kembali: '2025-05-10', cover: [260, 40, 34] },
  ];

  /* ---------- Tarif denda (diatur di halaman Peminjaman) ---------- */
  const DENDA_DEFAULT = 500, DENDA_MAKS = 1000000;
  const dendaPerHari = () => { const n = Number(read(KEY.denda, DENDA_DEFAULT)); return Number.isInteger(n) && n >= 0 && n <= DENDA_MAKS ? n : DENDA_DEFAULT; };
  const setDendaPerHari = n => { n = Math.round(Number(n)); if (!(n >= 0 && n <= DENDA_MAKS)) return false; write(KEY.denda, n); return true; };

  /* ---------- Fungsi ---------- */
  /* Qty = jumlah eksemplar (stok total) satu judul buku. Kosong / tidak valid = 1. */
  const MAX_QTY = 100000;
  const toQty = v => { const n = Math.floor(Number(v)); return n >= 1 ? Math.min(n, MAX_QTY) : 1; };

  const fromForm = d => ({ t: d.judul, a: d.penulis, c: d.kategori, s: d.status || 'Tersedia', h: hueFrom(d.judul), img: d.cover || '', fav: d.favorit ? 1 : 0, added: d.ditambahkan || '', qty: toQty(d.qty) });

  // Data lama yang masih memakai field "divisi" otomatis dibaca sebagai "kelas"
  const loans = () => { const v = read(KEY.pinjam, null); return (Array.isArray(v) ? v : clone(LOANS)).map(l => { l = (l.kelas === undefined && l.divisi !== undefined) ? { ...l, kelas: l.divisi } : l; return { ...l, qty: toQty(l.qty) }; }); };
  const saveLoans = list => write(KEY.pinjam, list);
  const riwayat = () => { const v = read(KEY.riwayat, null); return Array.isArray(v) ? v : clone(RIWAYAT); };
  const addRiwayat = r => { const list = riwayat(); list.unshift(r); write(KEY.riwayat, list); };
  const added = () => read(KEY.buku, []);
  /* Perubahan pada buku bawaan (SEED): { [judul asli, huruf kecil]: data form | { hapus: 1 } } */
  const ubah = () => { const v = read(KEY.ubah, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };

  /* Semua buku (terbaru di depan).
     Stok dihitung dari Qty dikurangi buku yang sedang dipinjam (Peminjaman):
       qty = jumlah eksemplar, out = sedang dipinjam, stok = sisa di perpustakaan.
     Status \"Dipinjam\" hanya muncul bila stok habis; selama masih ada sisa, buku \"Tersedia\". */
  function borrowedMap() {
    const m = new Map();
    loans().forEach(l => m.set(norm(l.judul), (m.get(norm(l.judul)) || 0) + l.qty));
    return m;
  }
  function allBooks() {
    const used = borrowedMap();
    const o = ubah();
    const fin = b => {
      const qty = toQty(b.qty), out = Math.min(qty, used.get(norm(b.t)) || 0), stok = qty - out;
      return { ...b, qty, out, stok, s: stok === 0 ? 'Dipinjam' : (b.s === 'Dibaca' ? 'Dibaca' : 'Tersedia') };
    };
    const base = clone(BOOKS).filter(b => !(o[norm(b.t)] && o[norm(b.t)].hapus)).map(b => {
      const x = o[norm(b.t)];
      if (x) b = { ...b, t: x.judul, a: x.penulis, c: x.kategori, s: x.status || b.s, img: x.cover || '', fav: x.favorit ? 1 : 0, qty: x.qty };
      return fin(b);
    });
    const extra = added().map(fromForm).map(fin).reverse();
    return [...extra, ...base];
  }

  /* Ringkasan stok: total = tersedia + dipinjam (dalam eksemplar), judul = jumlah judul */
  function stats() {
    const bs = allBooks();
    const sum = k => bs.reduce((n, b) => n + b[k], 0);
    return { judul: bs.length, total: sum('qty'), tersedia: sum('stok'), dipinjam: sum('out') };
  }
  const bookStock = title => { const b = allBooks().find(x => norm(x.t) === norm(title)); return b ? { qty: b.qty, out: b.out, stok: b.stok, book: b } : null; };

  /* ---------- Ubah / hapus buku (menu titik tiga di Koleksi) ---------- */
  // Cari buku berdasarkan judul yang tampil: { where: 'added' | 'seed', i, key }
  function locate(title) {
    const n = norm(title);
    const i = added().findIndex(x => x && norm(x.judul) === n);
    if (i >= 0) return { where: 'added', i };
    const o = ubah();
    let key = Object.keys(o).find(k => !o[k].hapus && norm(o[k].judul) === n);
    if (!key && BOOKS.some(b => norm(b.t) === n) && !(o[n] && o[n].hapus)) key = n;
    return key ? { where: 'seed', key } : null;
  }

  // Data buku dalam bentuk isian form (judul, penulis, kategori, status, penerbit, tahun, isbn, halaman, catatan, favorit, cover)
  function getBook(title) {
    const loc = locate(title); if (!loc) return null;
    if (loc.where === 'added') return { ...clone(added()[loc.i]), qty: toQty(added()[loc.i].qty) };
    const o = ubah()[loc.key];
    if (o) return { ...clone(o), qty: toQty(o.qty) };
    const b = BOOKS.find(x => norm(x.t) === loc.key);
    return { judul: b.t, penulis: b.a, kategori: b.c, status: b.s, penerbit: '', tahun: null, isbn: '', halaman: null, catatan: '', favorit: !!b.fav, cover: '', qty: 1 };
  }

  // Simpan perubahan; kembali true bila berhasil
  function updateBook(title, data) {
    const loc = locate(title); if (!loc) return false;
    if (loc.where === 'added') {
      const list = added(); list[loc.i] = { ...list[loc.i], ...data }; write(KEY.buku, list);
    } else {
      const o = ubah(); o[loc.key] = { ...getBook(title), ...data }; write(KEY.ubah, o);
    }
    return true;
  }

  function removeBook(title) {
    const loc = locate(title); if (!loc) return false;
    if (loc.where === 'added') { const list = added(); list.splice(loc.i, 1); write(KEY.buku, list); }
    else { const o = ubah(); o[loc.key] = { hapus: 1 }; write(KEY.ubah, o); }
    return true;
  }

  // Tambah banyak buku sekaligus (import). list = data berbentuk isian form.
  function addBooks(list) {
    const cur = added(), t = Date.now();
    list.forEach((d, i) => cur.push({ id: t + i, ...d, qty: toQty(d.qty), kategoriSlug: String(d.kategori).toLowerCase().replace(/\s+/g, '-'), ditambahkan: d.ditambahkan || new Date().toISOString() }));
    write(KEY.buku, cur);
    return list.length;
  }

  // Tambah stok judul yang sudah ada (import Excel / edit): qty lama + n
  function addStock(title, n) {
    const b = getBook(title); if (!b) return false;
    return updateBook(title, { qty: Math.min(MAX_QTY, toQty(b.qty) + toQty(n)) });
  }

  /* ---------- Master data: siswa (NISN + kelas) dan anggota (guru, dll. + NIK) ---------- */
  const listOf = k => { const v = read(k, []); return Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []; };
  const siswa = () => listOf(KEY.siswa), saveSiswa = l => write(KEY.siswa, l);
  const anggota = () => listOf(KEY.anggota), saveAnggota = l => write(KEY.anggota, l);

  // Urutan kelas: X < XI < XII, lalu abjad/angka (X IPA 2 sebelum X IPA 10)
  const ROMAN = { VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 };
  const kelasKey = k => { const t = String(k).trim().toUpperCase().split(/\s+/); return [ROMAN[t[0]] || 99, t.slice(1).join(' ')]; };
  const kelasCompare = (a, b) => { const x = kelasKey(a), y = kelasKey(b); return x[0] - y[0] || x[1].localeCompare(y[1], 'id', { numeric: true }); };
  const kelasList = () => [...new Set(siswa().map(x => x.kelas).filter(Boolean))].sort(kelasCompare);

  const setFavorit = (title, on) => updateBook(title, { favorit: !!on });
  const titleExists = (title, except) => allBooks().some(b => norm(b.t) === norm(title) && norm(b.t) !== norm(except || ''));

  return { DENDA_DEFAULT, DENDA_MAKS, MAX_QTY, dendaPerHari, setDendaPerHari, today, toISO, hueFrom, norm, toQty, fromForm, loans, saveLoans, riwayat, addRiwayat, added, allBooks, stats, bookStock, getBook, addBooks, addStock, updateBook, removeBook, setFavorit, titleExists, siswa, saveSiswa, anggota, saveAnggota, kelasList, kelasCompare };
})();