(() => {
  const KEY = 'rakku.kategori.v2';       // daftar kategori (localStorage); v2 = kategori disamakan dengan Koleksi
  const BOOKS_KEY = 'rakku.buku.baru';    // buku dari form Tambah Buku (js/tambah-buku.js)
  const COLORS = 6;                       // jumlah warna kartu (lihat css: data-c="0".."5")

  // Data awal, samakan dengan daftar kategori & buku di js/koleksi.js. "jumlah" = jumlah buku dasar di koleksi; buku baru dari form Tambah Buku ditambahkan otomatis.
  // Ganti "jumlah" ke 0 bila ingin hanya menghitung buku yang ditambahkan lewat form.
  const SEED = [
    { id: 'fiksi',             nama: 'Fiksi',             icon: 'book',   c: 0, jumlah: 11 },
    { id: 'non-fiksi',         nama: 'Non Fiksi',         icon: 'layers', c: 1, jumlah: 3 },
    { id: 'teknologi',         nama: 'Teknologi',         icon: 'laptop', c: 2, jumlah: 3 },
    { id: 'pengembangan-diri', nama: 'Pengembangan Diri', icon: 'heart',  c: 3, jumlah: 4 },
    { id: 'sejarah',           nama: 'Sejarah',           icon: 'globe',  c: 4, jumlah: 3 },
  ];

  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const fmt = n => Number(n).toLocaleString('id-ID');
  const norm = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ');

  /* ---------- Data ---------- */
  function load() {
    try { const v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) return v; } catch (e) {}
    return SEED.map(x => ({ ...x }));
  }
  let list = load();
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(list)); }
    catch (e) { toast('Perubahan tidak bisa disimpan di browser'); }
  }
  // jumlah buku dihitung langsung dari data Koleksi (js/rakku-data.js), jadi selalu sama dengan halaman Koleksi
  const semuaBuku = RakKuData.allBooks();
  const jumlahBuku = k => semuaBuku.filter(b => norm(b.c || '') === norm(k.nama)).reduce((n, b) => n + b.qty, 0);   // dalam eksemplar (Qty)

  /* ---------- Toast ---------- */
  let tt;
  function toast(msg) {
    const t = $('ktToast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2400);
  }

  /* ---------- Tampilan ---------- */
  function render() {
    const grid = $('ktGrid');
    grid.innerHTML = list.length ? list.map((k, i) => `
      <article class="kt-card" data-id="${esc(k.id)}" data-c="${k.c % COLORS}" style="animation-delay:${i * 50}ms">
        <button type="button" class="kt-more" data-more aria-label="Menu kategori ${esc(k.nama)}" aria-haspopup="true" aria-expanded="false"><svg class="i"><use href="#k-dots"/></svg></button>
        <div class="kt-menu" hidden>
          <button type="button" data-act="edit"><svg class="i"><use href="#k-edit"/></svg>Ubah</button>
          <button type="button" data-act="del" class="del"><svg class="i"><use href="#k-trash"/></svg>Hapus</button>
        </div>
        <div class="kt-ico"><svg class="i"><use href="#k-rak"/></svg></div>
        <h3>${esc(k.nama)}</h3>
        <p class="kt-count">${fmt(jumlahBuku(k))} Buku</p>
        <a class="kt-link" href="koleksi?kategori=${encodeURIComponent(k.nama)}"><svg class="i"><use href="#k-eye"/></svg>Lihat Koleksi</a>
      </article>`).join('')
      : '<p class="kt-empty">Belum ada kategori. Klik <b>Tambah Kategori</b> untuk membuat yang pertama.</p>';

    $('ktTotalKat').textContent = fmt(list.length);
    $('ktTotalBuku').textContent = fmt(list.reduce((n, k) => n + jumlahBuku(k), 0));
  }

  /* ---------- Menu titik tiga ---------- */
  function closeMenus() {
    document.querySelectorAll('.kt-menu').forEach(m => { m.hidden = true; });
    document.querySelectorAll('.kt-more').forEach(b => b.setAttribute('aria-expanded', 'false'));
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('.kt-more, .kt-menu')) closeMenus();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenus(); });

  /* ---------- Dialog tambah / ubah ---------- */
  const dlg = $('ktDlg'), form = $('ktForm');
  let editing = null;                    // id kategori yang sedang diubah (null = tambah)

  function openForm(k) {
    editing = k ? k.id : null;
    $('ktDlgHead').textContent = k ? 'Ubah Kategori' : 'Tambah Kategori';
    $('ktSubmit').textContent = k ? 'Simpan Perubahan' : 'Simpan Kategori';
    $('ktNama').value = k ? k.nama : '';
    $('ktNamaF').classList.remove('is-invalid');
    dlg.showModal();
    $('ktNama').focus();
  }
  function slugId(nama) {
    let base = norm(nama).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'kategori', id = base, n = 2;
    while (list.some(k => k.id === id)) id = `${base}-${n++}`;
    return id;
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const nama = $('ktNama').value.trim().replace(/\s+/g, ' ');
    let err = '';
    if (!nama) err = 'Nama kategori tidak boleh kosong.';
    else if (list.some(k => k.id !== editing && norm(k.nama) === norm(nama))) err = 'Kategori dengan nama ini sudah ada.';
    $('ktNamaF').classList.toggle('is-invalid', !!err);
    $('ktNamaE').textContent = err;
    if (err) return $('ktNama').focus();

    if (editing) {
      const k = list.find(x => x.id === editing);
      k.nama = nama;
      toast('Kategori diperbarui');
    } else {
      list.push({ id: slugId(nama), nama, icon: 'rak', c: list.length % COLORS, jumlah: 0 });
      toast('Kategori ditambahkan');
    }
    persist(); render(); dlg.close();
  });
  $('ktNama').addEventListener('input', () => $('ktNamaF').classList.remove('is-invalid'));
  dlg.addEventListener('click', e => {                 // klik di luar kotak atau tombol Batal
    if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
  });

  /* ---------- Dialog hapus ---------- */
  const del = $('ktDel');
  let delId = null;
  del.addEventListener('close', () => {
    if (del.returnValue !== 'ok' || !delId) return;
    const k = list.find(x => x.id === delId);
    list = list.filter(x => x.id !== delId);
    persist(); render(); toast(`Kategori "${k ? k.nama : ''}" dihapus`);
  });

  /* ---------- Event ---------- */
  StatCards.bind('.kt-stat', key => {
    if (key === 'buku') { location.href = 'koleksi'; return; }      // Total Buku -> semua koleksi
    $('ktGrid').scrollIntoView({ behavior: 'smooth', block: 'start' });  // Total Kategori -> daftar kategori
  });

  $('ktAdd').addEventListener('click', () => openForm(null));

  $('ktGrid').addEventListener('click', e => {
    const card = e.target.closest('.kt-card'); if (!card) return;
    const more = e.target.closest('[data-more]');
    if (more) {
      const menu = card.querySelector('.kt-menu'), open = menu.hidden;
      closeMenus();
      menu.hidden = !open; more.setAttribute('aria-expanded', String(open));
      return;
    }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    closeMenus();
    const k = list.find(x => x.id === card.dataset.id); if (!k) return;
    if (act.dataset.act === 'edit') openForm(k);
    else if (jumlahBuku(k) > 0) {          // masih ada isinya: tidak boleh dihapus
      const n = jumlahBuku(k);
      $('ktBlockText').textContent = `Kategori "${k.nama}" tidak dapat dihapus karena stok buku masih ada (${fmt(n)} buku). Pindahkan atau hapus semua bukunya di Koleksi terlebih dahulu.`;
      $('ktBlockLink').href = 'koleksi?kategori=' + encodeURIComponent(k.nama);
      $('ktBlock').showModal();
    }
    else {
      delId = k.id;
      $('ktDelText').textContent = `Kategori "${k.nama}" akan dihapus dari daftar. Buku di Koleksi tidak ikut terhapus.`;
      del.returnValue = ''; del.showModal();
    }
  });

  /* ---------- Judul halaman -> topbar ---------- */
  function moveHeadingToTopbar() {
    const bar = $('topbarEl') || $('topbar'); if (!bar) return;   // topbar.js mengganti #topbar menjadi #topbarEl
    const box = document.createElement('div'); box.className = 'kt-top-title';
    /* ikon judul kini dibuat oleh topbar.js (sama dengan ikon sidebar) */
    const text = document.createElement('div');
    const sub = document.createElement('p'); sub.textContent = 'Kelola kategori buku berdasarkan tema atau bidang.';
    const title = [...bar.querySelectorAll('*')].find(el => !el.children.length && el.textContent.trim() === 'Kategori Buku');
    if (title) { title.parentNode.insertBefore(box, title); text.append(title, sub); }
    else {
      const h = document.createElement('h1'); h.className = 'kt-ft'; h.textContent = 'Kategori Buku';
      text.append(h, sub); (bar.firstElementChild || bar).prepend(box);
    }
    box.append(text);
  }
  window.addEventListener('load', moveHeadingToTopbar);

  render();
})();