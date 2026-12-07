/* Data buku: lihat js/rakku-data.js (status ikut data Peminjaman) */
const books = RakKuData.allBooks();

const categories = ['Semua','Fiksi','Non Fiksi','Teknologi','Pengembangan Diri','Sejarah'];
const FAV = 'Favorit';                       // filter khusus: hanya buku favorit
const STORE_KEY = 'rakku.buku.baru';         // buku dari form Tambah Buku (js/tambah-buku.js)
const state = {cat:'Semua', status:'', q:'', page:1, perPage:12};   // status: '' | 'Tersedia' | 'Dipinjam'
const $ = id => document.getElementById(id);
const slug = s => s.toLowerCase().replace(/\s+/g,'-');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const statusLabel = {Tersedia:'Tersedia', Dipinjam:'Dipinjam', Dibaca:'Sedang Dibaca'};

/* ---------- Buku dari form Tambah Buku ---------- */
const fromForm = RakKuData.fromForm;

// kata kunci dari pencarian di Dashboard: koleksi?q=atomic
const qParam = new URLSearchParams(location.search).get('q');
if (qParam) state.q = qParam;
const kParam = new URLSearchParams(location.search).get('kategori');
if (kParam) { if (!categories.includes(kParam)) categories.push(kParam); state.cat = kParam; }
// filter status dari Dashboard: koleksi?status=Tersedia
const sParam = new URLSearchParams(location.search).get('status');
if (['Tersedia','Dipinjam'].includes(sParam)) state.status = sParam;

function filtered(){
  const q = state.q.toLowerCase();
  return books.filter(b =>
    (state.cat === 'Semua' || (state.cat === FAV ? b.fav : b.c === state.cat)) &&
    (!state.status || (state.status === 'Tersedia' ? b.stok > 0 : b.out > 0)) &&
    `${b.t} ${b.a} ${b.c}`.toLowerCase().includes(q));
}

/* Kotak statistik di atas: klik untuk memfilter daftar buku */
const statKey = () => state.cat === FAV ? ''
  : state.status === 'Tersedia' ? 'tersedia'
  : state.status === 'Dipinjam' ? 'dipinjam'
  : state.cat === 'Semua' ? 'total' : '';
const markStat = StatCards.bind('.stat', key => {
  state.page = 1;
  if (key === 'tersedia')      { state.cat = 'Semua'; state.status = 'Tersedia'; }
  else if (key === 'dipinjam') { state.cat = 'Semua'; state.status = 'Dipinjam'; }
  else                         { state.cat = 'Semua'; state.status = ''; }
  renderFilters(); renderBooks();
  document.querySelector('.toolbar').scrollIntoView({behavior:'smooth', block:'nearest'});
});

/* Angka dalam eksemplar: Total Buku = Buku Tersedia + Sedang Dipinjam (favorit tidak ikut dihitung) */
function renderStats(){
  const s = RakKuData.stats();
  const f = n => Number(n).toLocaleString('id-ID');
  $('statTotal').textContent    = f(s.total);
  $('statTersedia').textContent = f(s.tersedia);
  $('statDipinjam').textContent = f(s.dipinjam);
}

function renderFilters(){
  $('filters').innerHTML =
    categories.map(c => `<button class="chip ${c === state.cat ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('') +
    `<button class="chip chip-fav ${state.cat === FAV ? 'active' : ''}" data-cat="${FAV}" aria-label="Tampilkan buku favorit"><i class="fa-solid fa-star"></i>${FAV}</button>`;
}

function renderBooks(){
  markStat(statKey());
  const list  = filtered();
  const pages = Math.max(1, Math.ceil(list.length / state.perPage));
  state.page  = Math.min(state.page, pages);
  const start = (state.page - 1) * state.perPage;
  const slice = list.slice(start, start + state.perPage);

  $('bookGrid').innerHTML = slice.length ? slice.map(b => `
    <article class="card" tabindex="0" role="button" data-t="${esc(b.t)}" aria-label="Lihat detail ${esc(b.t)}">
      ${b.fav ? '<span class="fav-badge" title="Favorit"><i class="fa-solid fa-star"></i></span>' : ''}
      <button type="button" class="more" aria-label="Menu buku ${esc(b.t)}" aria-haspopup="menu" aria-expanded="false"><i class="fa-solid fa-ellipsis-vertical"></i></button>
      <div class="cover" style="--h:${b.h}">${b.img ? `<img src="${esc(b.img)}" alt="Sampul ${esc(b.t)}">` : `<span>${esc(b.t)}</span>`}</div>
      <h3 title="${esc(b.t)}">${esc(b.t)}</h3>
      <p>${esc(b.a)}</p>
      <span class="tag ${slug(b.c)}">${esc(b.c)}</span>
      <span class="status ${b.s}">${b.s === 'Tersedia' ? '<i class="fa-solid fa-circle-check"></i>' : ''}${statusLabel[b.s]}</span>
      <span class="stok ${b.stok === 0 ? 'habis' : b.out > 0 ? 'sebagian' : ''}" title="Stok tersedia dari total ${b.qty} buku${b.out ? ', ' + b.out + ' sedang dipinjam' : ''}">Stok <b>${b.stok}</b>/${b.qty}</span>
    </article>`).join('')
    : `<p class="empty">${state.cat === FAV ? 'Belum ada buku favorit.' : 'Tidak ada buku yang cocok. Coba kata kunci atau kategori lain.'}</p>`;

  $('pageInfo').textContent = list.length ? `Menampilkan ${start + 1}–${start + slice.length} dari ${list.length} buku` : '';
  fitTitles();

  let html = `<button data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''} aria-label="Sebelumnya"><i class="fa-solid fa-chevron-left"></i></button>`;
  for (let i = 1; i <= pages; i++)
    html += `<button data-page="${i}" class="${i === state.page ? 'active' : ''}">${i}</button>`;
  html += `<button data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''} aria-label="Berikutnya"><i class="fa-solid fa-chevron-right"></i></button>`;
  $('pagination').innerHTML = html;
}

/* Panggil ini dari search topbar-mu: setSearch('atomic') */
/* ---------- Ukuran font judul menyesuaikan panjang judul ----------
   Judul di kartu: maksimal 2 baris (tampilan kotak) atau 1 baris (tampilan daftar); jika kepanjangan,
   font diperkecil bertahap dari 13px sampai 10px. Teks di sampul (buku tanpa gambar) juga disesuaikan dengan ukuran sampulnya. */
function fitText(el, base, min, fits){
  let s = base;
  el.style.fontSize = s + 'px';
  while (s > min && !fits(s)) { s -= 0.5; el.style.fontSize = s + 'px'; }
}
function fitTitles(){
  const list = $('bookGrid').classList.contains('list');
  document.querySelectorAll('#bookGrid .card h3').forEach(h => {
    const lines = list ? 1 : 2;
    fitText(h, 13, 10, s => h.scrollHeight <= lines * s * 1.3 + 1 && h.scrollWidth <= h.clientWidth + 1);
  });
  document.querySelectorAll('#bookGrid .cover span').forEach(sp => {
    const c = sp.parentElement; if (!c.clientHeight || list) return;
    fitText(sp, 12.5, 8, s => sp.scrollHeight <= c.clientHeight - 14 && sp.scrollWidth <= c.clientWidth - 14);
  });
}
let fitRaf;
window.addEventListener('resize', () => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fitTitles); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTitles);

function setSearch(q){ state.q = q; state.page = 1; renderBooks(); }

$('filters').addEventListener('click', e => {
  const btn = e.target.closest('[data-cat]');
  if (!btn) return;
  state.cat = btn.dataset.cat; state.status = ''; state.page = 1;
  renderFilters(); renderBooks();
});

$('pagination').addEventListener('click', e => {
  const btn = e.target.closest('[data-page]');
  if (!btn || btn.disabled) return;
  state.page = +btn.dataset.page; renderBooks();
});

/* Klik kartu buku (atau Enter/Spasi) = tampilkan detail buku */
const openCard = card => { if (card) BookDetail.open(card.dataset.t); };
$('bookGrid').addEventListener('click', e => {
  const more = e.target.closest('.more');
  if (more) { e.stopPropagation(); toggleMenu(more); return; }
  openCard(e.target.closest('.card'));
});
$('bookGrid').addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('card')) { e.preventDefault(); openCard(e.target); }
});

/* ---------- Menu titik tiga di setiap buku ----------
   Lihat detail · Edit buku · Tandai / hapus favorit · Hapus buku.
   Perubahan disimpan lewat RakKuData (localStorage), jadi Dashboard, Kategori & Laporan ikut berubah. */
const toast = msg => window.TambahBuku && TambahBuku.toast(msg);
const reloadBooks = () => {
  books.splice(0, books.length, ...RakKuData.allBooks());
  renderStats(); renderFilters(); renderBooks();
};
let menuEl = null, menuBtn = null;

function closeMenu(refocus){
  if (!menuEl) return;
  menuEl.remove(); menuEl = null;
  if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'false'); if (refocus) menuBtn.focus(); menuBtn = null; }
}

function toggleMenu(btn){
  if (menuBtn === btn) { closeMenu(); return; }
  closeMenu();
  const card = btn.closest('.card');
  const title = card.dataset.t;
  const book = books.find(b => b.t === title);
  if (!book) return;
  const loaned = book.out > 0;

  menuEl = document.createElement('div');
  menuEl.className = 'book-menu';
  menuEl.setAttribute('role', 'menu');
  menuEl.setAttribute('aria-label', 'Menu ' + title);
  menuEl.innerHTML = `
    <button type="button" role="menuitem" data-act="detail"><i class="fa-regular fa-eye"></i>Lihat detail</button>
    <button type="button" role="menuitem" data-act="edit"><i class="fa-regular fa-pen-to-square"></i>Edit buku</button>
    <button type="button" role="menuitem" data-act="fav"><i class="fa-${book.fav ? 'solid' : 'regular'} fa-star"></i>${book.fav ? 'Hapus dari favorit' : 'Tandai favorit'}</button>
    <hr>
    <button type="button" role="menuitem" class="danger" data-act="hapus" ${loaned ? 'disabled title="Ada buku yang sedang dipinjam. Kembalikan dulu di halaman Peminjaman."' : ''}><i class="fa-regular fa-trash-can"></i>Hapus buku</button>`;
  document.body.appendChild(menuEl);

  // posisi: di bawah tombol, rata kanan; naik ke atas bila tidak muat
  const r = btn.getBoundingClientRect(), m = menuEl.getBoundingClientRect();
  let top = r.bottom + 6;
  if (top + m.height > innerHeight - 8) top = Math.max(8, r.top - m.height - 6);
  menuEl.style.top = top + 'px';
  menuEl.style.left = Math.max(8, Math.min(r.right - m.width, innerWidth - m.width - 8)) + 'px';

  menuBtn = btn;
  btn.setAttribute('aria-expanded', 'true');
  menuEl.querySelector('button:not(:disabled)').focus({preventScroll:true});

  menuEl.addEventListener('click', e => {
    const item = e.target.closest('[data-act]');
    if (!item || item.disabled) return;
    const act = item.dataset.act;
    closeMenu(act === 'fav');
    if (act === 'detail') BookDetail.open(title);
    else if (act === 'edit') TambahBuku.edit(title);
    else if (act === 'fav') {
      RakKuData.setFavorit(title, !book.fav);
      reloadBooks();
      toast(book.fav ? `“${title}” dihapus dari favorit.` : `“${title}” ditandai sebagai favorit.`);
    }
    else if (act === 'hapus') confirmDelete(title);
  });
  menuEl.addEventListener('keydown', e => {
    const items = [...menuEl.querySelectorAll('button:not(:disabled)')], i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    else if (e.key === 'Tab') closeMenu();
  });
}
document.addEventListener('click', e => { if (menuEl && !menuEl.contains(e.target) && !e.target.closest('.more')) closeMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(true); });
window.addEventListener('resize', () => closeMenu());
window.addEventListener('scroll', () => closeMenu(), true);

/* Konfirmasi hapus buku */
let cfDlg;
function confirmDelete(title){
  if (!cfDlg) {
    cfDlg = document.createElement('dialog');
    cfDlg.className = 'cf';
    cfDlg.addEventListener('click', e => { if (e.target === cfDlg) cfDlg.close(); });
    document.body.appendChild(cfDlg);
  }
  cfDlg.innerHTML = `
    <span class="cf-ico"><i class="fa-regular fa-trash-can"></i></span>
    <h2>Hapus buku ini?</h2>
    <p>“${esc(title)}” akan dihapus dari koleksi. Tindakan ini tidak dapat dibatalkan.</p>
    <div class="cf-act">
      <button type="button" class="mb-btn ghost" data-no>Batal</button>
      <button type="button" class="mb-btn danger" data-yes><i class="fa-regular fa-trash-can"></i> Hapus</button>
    </div>`;
  cfDlg.querySelector('[data-no]').addEventListener('click', () => cfDlg.close());
  cfDlg.querySelector('[data-yes]').addEventListener('click', () => {
    cfDlg.close();
    RakKuData.removeBook(title);
    reloadBooks();
    toast(`Buku “${title}” dihapus.`);
  });
  cfDlg.showModal();
  cfDlg.querySelector('[data-no]').focus();
}

/* Buku diedit lewat form: muat ulang daftar */
document.addEventListener('buku:ubah', reloadBooks);

document.querySelector('.view-toggle').addEventListener('click', e => {
  const btn = e.target.closest('[data-view]');
  if (!btn) return;
  document.querySelectorAll('.view-toggle button').forEach(b => b.classList.toggle('active', b === btn));
  $('bookGrid').classList.toggle('list', btn.dataset.view === 'list');
  fitTitles();
});

/* Buku baru dari form Tambah Buku langsung tampil di daftar */
document.addEventListener('buku:tambah', () => {
  books.splice(0, books.length, ...RakKuData.allBooks());
  state.cat = 'Semua'; state.status = ''; state.page = 1;
  renderStats(); renderFilters(); renderBooks();
});

renderStats(); renderFilters(); renderBooks();

/* ===== Import data buku (Excel) =====
   Tombol Import membuka pop up: unduh template dulu (format sama dengan Export Excel di halaman Laporan,
   yaitu buku dikelompokkan per kategori), lalu pilih file .xlsx yang sudah diisi.
   File hasil Export Excel dari halaman Laporan juga bisa langsung diimpor.
   Buku dengan judul yang sudah ada dilewati; baris tidak valid dilaporkan. Setelah selesai, event "buku:ubah" memuat ulang daftar. */
(() => {
  const CATS = ['Fiksi', 'Non Fiksi', 'Teknologi', 'Pengembangan Diri', 'Sejarah'];
  const HEAD = ['No', 'Judul Buku', 'Penulis', 'Penerbit', 'Tahun Terbit', 'ISBN', 'Halaman', 'Qty', 'Tanggal Masuk', 'Keterangan', 'Favorit'];
  let addToStock = true;     // pilihan di pop up Import: judul yang sudah ada -> Qty ditambahkan ke stok
  const NC = HEAD.length;
  const MAX_BYTES = 8 * 1024 * 1024;
  const norm = s => RakKuData.norm(s);
  const esc2 = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const note = m => window.TambahBuku && TambahBuku.toast(m);
  const needLib = () => { if (!window.ExcelJS) { note('Library Excel belum termuat. Periksa koneksi internet lalu muat ulang halaman.'); return false; } return true; };

  /* ---------- Template (.xlsx): gaya & susunan sama dengan Export Excel di Laporan ---------- */
  async function downloadTemplate() {
    if (!needLib()) return;
    const wb = new ExcelJS.Workbook(); wb.creator = 'RakKu';
    const ws = wb.addWorksheet('Template Import Koleksi', { views: [{ showGridLines: false }], pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    ws.columns = [6, 40, 28, 28, 13, 22, 10, 8, 15, 18, 10].map(width => ({ width }));
    const GREEN = 'FF0F6B43', SOFT = 'FFE6F4EC', INK = 'FF12385A';
    const fill = argb => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });
    const line = { style: 'thin', color: { argb: 'FFD5E3DA' } }, box = { top: line, left: line, bottom: line, right: line };
    const paint = (r, bg, color, bold) => { for (let c = 1; c <= NC; c++) { const x = ws.getCell(r, c); x.fill = fill(bg); x.border = box; x.font = { name: 'Calibri', size: 11, bold: !!bold, color: { argb: color } }; x.alignment = { vertical: 'middle', wrapText: true, horizontal: [1, 5, 7, 8, 9, 10, 11].includes(c) ? 'center' : 'left' }; } };

    ws.mergeCells(1, 1, 1, NC); ws.getCell('A1').value = 'Template Import Koleksi Buku';
    ws.getCell('A1').font = { name: 'Calibri', size: 16, bold: true, color: { argb: GREEN } };
    ws.mergeCells(2, 1, 2, NC); ws.getCell('A2').value = 'RakKu - Perpustakaan Pribadi';
    ws.getCell('A2').font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF6A7871' } };

    const tips = [
      ['Petunjuk', 'Isi buku di bawah judul kategori yang sesuai. Jangan mengubah judul kategori dan baris header (hijau).'],
      ['Wajib diisi', 'Judul Buku dan Penulis. Kolom lain boleh dikosongkan. Baris tanpa judul dan penulis diabaikan.'],
      ['Qty', 'Jumlah eksemplar buku yang sama, cukup isi angkanya (mis. 100). Kosong = 1. Judul yang sudah ada di koleksi: Qty ditambahkan ke stok.'],
      ['Format', 'Tahun Terbit, Halaman & Qty = angka. Favorit = Ya / Tidak. Tanggal Masuk = dd/mm/yyyy. Keterangan = Stok tersedia / Sedang dibaca. Kolom No tidak dibaca.'],
    ];
    tips.forEach(([k2, v], i) => {
      const rr = 3 + i, edge = i === 0 ? 'top' : i === tips.length - 1 ? 'bottom' : '';
      ws.mergeCells(rr, 1, rr, NC);
      const cell = ws.getCell(rr, 1);
      cell.value = { richText: [{ font: { name: 'Calibri', size: 10, bold: true, color: { argb: INK } }, text: k2 + ' : ' }, { font: { name: 'Calibri', size: 10, color: { argb: 'FF1F2D26' } }, text: v }] };
      cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1, wrapText: true };
      ws.getRow(rr).height = i === 2 ? 30 : 18;
      for (let x = 1; x <= NC; x++) {
        const y = ws.getCell(rr, x); y.fill = fill(SOFT);
        y.border = { ...(edge ? { [edge]: line } : {}), ...(x === 1 ? { left: line } : {}), ...(x === NC ? { right: line } : {}) };
      }
    });

    let r = 3 + tips.length + 1;
    CATS.forEach(nama => {
      ws.mergeCells(r, 1, r, NC); ws.getCell(r, 1).value = nama;
      paint(r, SOFT, INK, true); ws.getCell(r, 1).alignment = { horizontal: 'left', vertical: 'middle' }; r++;
      HEAD.forEach((h, i) => { ws.getCell(r, i + 1).value = h; }); paint(r, GREEN, 'FFFFFFFF', true); r++;
      for (let i = 0; i < 5; i++) {            // 5 baris kosong per kategori; tambah baris sendiri bila perlu
        ws.getCell(r, 1).value = i + 1; paint(r, 'FFFFFFFF', 'FF1F2D26');
        ws.getCell(r, 8).dataValidation = { type: 'whole', operator: 'greaterThanOrEqual', formulae: [1], allowBlank: true, showErrorMessage: true, errorTitle: 'Qty', error: 'Isi angka bulat minimal 1.' };
        ws.getCell(r, 10).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Stok tersedia,Sedang dibaca"'] };
        ws.getCell(r, 11).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Ya,Tidak"'] };
        r++;
      }
      r++;
    });

    const buf = await wb.xlsx.writeBuffer();
    const url = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'template-import-koleksi-buku.xlsx' });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    note('Template berhasil diunduh.');
  }

  /* ---------- Baca file .xlsx ---------- */
  const txt = v => {
    if (v == null) return '';
    if (v instanceof Date) return v;
    if (typeof v === 'object') {
      if (Array.isArray(v.richText)) return v.richText.map(t => t.text).join('').trim();
      if ('result' in v) return txt(v.result);
      if ('text' in v) return String(v.text).trim();
      return '';
    }
    const s = String(v).trim();
    return s === '-' ? '' : s;
  };
  const toISO = v => {                                          // Date / "dd/mm/yyyy" / "yyyy-mm-dd" -> ISO, atau ''
    let y, m, d;
    if (v instanceof Date) { if (isNaN(v)) return ''; y = v.getUTCFullYear(); m = v.getUTCMonth() + 1; d = v.getUTCDate(); }
    else {
      const a = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/.exec(v), b = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
      if (a) { d = +a[1]; m = +a[2]; y = +a[3]; } else if (b) { y = +b[1]; m = +b[2]; d = +b[3]; } else return '';
    }
    const dt = new Date(y, m - 1, d, 12);
    return dt.getMonth() === m - 1 && dt.getDate() === d ? dt.toISOString() : '';
  };
  const asStr = v => v instanceof Date ? '' : String(v);

  async function readXlsx(file) {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await file.arrayBuffer());
    const ws = wb.worksheets[0];
    const rows = [], errors = []; let cat = null, catName = '', ready = false, sections = 0;
    if (!ws) return { rows, errors, sections };
    for (let n = 1; n <= ws.rowCount; n++) {
      const row = ws.getRow(n), c = i => txt(row.getCell(i).value);
      const a = asStr(c(1));
      const secName = a.replace(/\s*\(\s*[\d.,]+\s*buku\s*\)\s*$/i, '').trim();
      const known = CATS.find(x => norm(x) === norm(secName));
      if (a && !/^\d+$/.test(a) && (known || /\(\s*[\d.,]+\s*buku\s*\)\s*$/i.test(a))) {   // baris judul kategori
        cat = known || null; catName = secName; ready = false; sections++; continue;
      }
      if (asStr(c(2)) === 'Judul Buku') { ready = true; continue; }
      if (!ready || /^(total|belum ada buku)/i.test(a)) continue;
      const judul = asStr(c(2)), penulis = asStr(c(3));
      if (!judul && !penulis) continue;                         // baris kosong
      if (!cat) { errors.push(`Baris ${n} (${judul || penulis}): kategori “${catName}” tidak dikenal.`); continue; }
      const ket = asStr(c(10));
      rows.push({ _n: n, judul, penulis, kategori: cat, status: /dibaca/i.test(ket) ? 'dibaca' : 'tersedia', penerbit: asStr(c(4)), tahun: asStr(c(5)),
        isbn: asStr(c(6)), halaman: asStr(c(7)), qty: asStr(c(8)), ditambahkan: toISO(c(9)), catatan: '', favorit: c(11) });
    }
    return { rows, errors, sections };
  }

  /* ---------- Validasi per baris ---------- */
  const STATUS = { tersedia: 'Tersedia', dibaca: 'Dibaca' };
  function clean(r) {
    const n = r._n, judul = r.judul.trim(), penulis = r.penulis.trim();
    if (!judul) return { err: `Baris ${n}: judul kosong.` };
    if (!penulis) return { err: `Baris ${n} (${judul}): penulis kosong.` };
    let tahun = null, halaman = null;
    if (r.tahun.trim() !== '') { tahun = Number(r.tahun); if (!Number.isInteger(tahun) || tahun < 1000 || tahun > new Date().getFullYear() + 1) return { err: `Baris ${n} (${judul}): tahun tidak valid.` }; }
    if (r.halaman.trim() !== '') { halaman = Number(r.halaman); if (!Number.isInteger(halaman) || halaman < 1 || halaman > 10000) return { err: `Baris ${n} (${judul}): jumlah halaman tidak valid.` }; }
    const isbn = r.isbn.trim();
    if (isbn && !/^[0-9Xx-]{10,17}$/.test(isbn)) return { err: `Baris ${n} (${judul}): ISBN tidak valid.` };
    let qty = 1;
    if (String(r.qty == null ? '' : r.qty).trim() !== '') { qty = Number(String(r.qty).trim().replace(',', '.')); if (!Number.isInteger(qty) || qty < 1 || qty > RakKuData.MAX_QTY) return { err: `Baris ${n} (${judul}): Qty harus angka bulat 1 - ${RakKuData.MAX_QTY.toLocaleString('id-ID')}.` }; }
    return { ok: { judul: judul.slice(0, 120), penulis: penulis.slice(0, 80), kategori: r.kategori, status: STATUS[r.status] || 'Tersedia',
      penerbit: r.penerbit.trim().slice(0, 80), tahun, isbn, halaman, qty, catatan: '', cover: '', ditambahkan: r.ditambahkan || undefined,
      favorit: /^(ya|y|1|true|yes)$/i.test(String(r.favorit == null ? '' : r.favorit).trim()) } };
  }

  /* Judul baru -> dibuat dengan stok = Qty. Judul yang sudah ada -> Qty ditambahkan ke stok (bila opsi dicentang) atau dilewati.
     Judul yang sama di beberapa baris file digabung: Qty dijumlahkan. */
  function importRows(rows, errors) {
    const have = new Set(RakKuData.allBooks().map(b => norm(b.t)));
    const fresh = new Map(), plus = new Map(); let dup = 0;
    rows.forEach(r => {
      const res = clean(r);
      if (res.err) { errors.push(res.err); return; }
      const k = norm(res.ok.judul);
      if (have.has(k)) {
        if (!addToStock) { dup++; return; }
        const p = plus.get(k); p ? (p.n += res.ok.qty) : plus.set(k, { judul: res.ok.judul, n: res.ok.qty });
      } else if (fresh.has(k)) {
        if (!addToStock) { dup++; return; }
        fresh.get(k).qty = Math.min(RakKuData.MAX_QTY, fresh.get(k).qty + res.ok.qty);
      } else fresh.set(k, res.ok);
    });
    const good = [...fresh.values()];
    try {
      if (good.length) RakKuData.addBooks(good);
      plus.forEach(p => RakKuData.addStock(p.judul, p.n));
    } catch (e) { return { added: 0, stock: 0, qty: 0, dup, errors: ['Penyimpanan browser penuh atau diblokir; data tidak tersimpan.'] }; }
    if (good.length || plus.size) document.dispatchEvent(new CustomEvent('buku:ubah'));
    const qty = good.reduce((n, b) => n + b.qty, 0) + [...plus.values()].reduce((n, p) => n + p.n, 0);
    return { added: good.length, stock: plus.size, qty, dup, errors };
  }

  /* ---------- Pop up ---------- */
  let dlg;
  function ensure() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.className = 'cf io';
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    document.body.appendChild(dlg);
    return dlg;
  }

  function showStart() {
    const d = ensure();
    d.innerHTML = `
      <span class="cf-ico ok"><i class="fa-solid fa-file-import"></i></span>
      <h2>Import Data Buku</h2>
      <p style="text-align:center">Gunakan template agar data terbaca dengan benar.</p>
      <ol class="io-steps">
        <li><b>Unduh template</b> Excel, lalu isi data buku di bawah kategori yang sesuai.</li>
        <li><b>Simpan file</b>, kemudian pilih file tersebut untuk diimpor.</li>
      </ol>
      <button type="button" class="io-dl" data-dl><i class="fa-solid fa-file-excel"></i> Unduh Template (.xlsx)</button>
      <label class="io-opt"><input type="checkbox" data-plus ${addToStock ? 'checked' : ''}><span>Judul yang sudah ada: tambahkan Qty ke stok<small>Hilangkan centang bila Anda mengimpor ulang file Export Laporan, agar stok tidak ganda.</small></span></label>
      <div class="cf-act">
        <button type="button" class="mb-btn ghost" data-no>Batal</button>
        <button type="button" class="mb-btn primary" data-pick><i class="fa-solid fa-folder-open"></i> Pilih File</button>
      </div>`;
    d.querySelector('[data-no]').addEventListener('click', () => d.close());
    d.querySelector('[data-dl]').addEventListener('click', downloadTemplate);
    d.querySelector('[data-plus]').addEventListener('change', e => { addToStock = e.target.checked; });
    d.querySelector('[data-pick]').addEventListener('click', () => { d.close(); fileIn.value = ''; fileIn.click(); });
    d.showModal();
    d.querySelector('[data-dl]').focus();
  }

  function showResult(res, fileName) {
    const d = ensure(), ok = res.added > 0 || res.stock > 0;
    d.innerHTML = `
      <span class="cf-ico ${ok ? 'ok' : ''}"><i class="fa-solid ${ok ? 'fa-circle-check' : 'fa-triangle-exclamation'}"></i></span>
      <h2>${ok ? 'Import selesai' : 'Tidak ada buku yang diimpor'}</h2>
      <p style="text-align:center">${esc2(fileName)}</p>
      <div class="io-sum">
        <div><b>${res.added}</b><small>Judul baru</small></div>
        <div><b>${res.stock}</b><small>Stok ditambah</small></div>
        <div><b>${res.dup}</b><small>Dilewati (sudah ada)</small></div>
        <div><b>${res.errors.length}</b><small>Baris bermasalah</small></div>
      </div>
      ${ok ? `<p class="io-hint" style="text-align:center">Total <b>${(res.qty || 0).toLocaleString('id-ID')}</b> eksemplar masuk ke stok.</p>` : ''}
      ${res.errors.length ? `<ul class="io-list">${res.errors.slice(0, 50).map(e => `<li>${esc2(e)}</li>`).join('')}${res.errors.length > 50 ? `<li>…dan ${res.errors.length - 50} lainnya</li>` : ''}</ul>` : ''}
      <div class="cf-act"><button type="button" class="mb-btn primary" data-ok><i class="fa-solid fa-check"></i> Tutup</button></div>`;
    d.querySelector('[data-ok]').addEventListener('click', () => d.close());
    if (!d.open) d.showModal();
    d.querySelector('[data-ok]').focus();
  }

  const fileIn = document.getElementById('fImport');
  document.getElementById('btnImport').addEventListener('click', showStart);
  fileIn.addEventListener('change', async () => {
    const file = fileIn.files && fileIn.files[0];
    if (!file) return;
    if (!/\.xlsx$/i.test(file.name)) { note('Gunakan file Excel (.xlsx) sesuai template.'); return; }
    if (file.size > MAX_BYTES) { note('File terlalu besar (maksimal 8 MB).'); return; }
    if (!needLib()) return;
    let data;
    try { data = await readXlsx(file); }
    catch (e) { note('File tidak bisa dibaca. Pastikan file Excel (.xlsx) yang valid.'); return; }
    if (!data.sections) { note('Format tidak sesuai template. Unduh template lalu isi sesuai petunjuk.'); return; }
    if (!data.rows.length && !data.errors.length) { note('Tidak ada data buku di file ini.'); return; }
    showResult(importRows(data.rows, data.errors), file.name);
  });
})();