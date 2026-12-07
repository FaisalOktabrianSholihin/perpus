/* ---------- Jendela detail buku ----------
   Dipakai di Koleksi dan Dashboard:  BookDetail.open('Judul Buku', { link: true })
   Data diambil dari RakKuData: buku (semua buku), isian form Tambah Buku (penerbit, tahun, ISBN, halaman, catatan),
   dan peminjaman (bila buku sedang dipinjam). Isian yang kosong tampil sebagai "-". */
(() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g, ' ');
  const STATUS = { Tersedia: 'Tersedia', Dipinjam: 'Sedang Dipinjam', Dibaca: 'Sedang Dibaca' };
  const DAY = 86400000;
  const val = x => (x === undefined || x === null || String(x).trim() === '') ? '' : x;

  const dateOf = v => {                                   // 'YYYY-MM-DD' atau ISO lengkap -> Date (waktu lokal)
    if (!v) return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    const d = m ? new Date(+m[1], m[2] - 1, +m[3]) : new Date(v);
    return isNaN(d) ? null : d;
  };
  const fmtDate = v => { const d = dateOf(v); return d ? d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
  const item = (k, v, cls) => `<div><dt>${k}</dt><dd class="${v === '' ? 'nil' : ''} ${cls || ''}">${v === '' ? '-' : esc(v)}</dd></div>`;

  let dlg;
  function ensure() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.className = 'bd';
    dlg.setAttribute('aria-labelledby', 'bdTitle');
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });     // klik di luar = tutup
    document.body.appendChild(dlg);
    return dlg;
  }

  function open(ref, opts = {}) {
    const title = typeof ref === 'string' ? ref : (ref && ref.t) || '';
    const b = RakKuData.allBooks().find(x => norm(x.t) === norm(title)) || (typeof ref === 'object' ? ref : null);
    if (!b) return;
    const det = RakKuData.getBook(b.t) || {};
    const loanList = RakKuData.loans().filter(l => norm(l.judul) === norm(b.t));

    const len = String(b.t).length;
    const cover = b.img ? `<img src="${esc(b.img)}" alt="Sampul ${esc(b.t)}">` : esc(b.t);
    const coverCls = 'bd-cover' + (len > 40 ? ' is-vlong' : len > 22 ? ' is-long' : '');

    let loanBox = '';
    loanList.slice(0, 4).forEach(loan => {                    // satu judul bisa dipinjam beberapa orang sekaligus
      const late = Math.max(0, Math.floor((RakKuData.today - dateOf(loan.tenggat)) / DAY));
      loanBox += `<div class="bd-loan"><b><i class="fa-solid fa-hand-holding"></i>Sedang dipinjam${loan.qty > 1 ? ` (${loan.qty} buku)` : ''}</b><dl class="bd-grid">
        ${item('Peminjam', val(loan.peminjam))}${item('Kelas', val(loan.kelas))}
        ${item('Tanggal pinjam', fmtDate(loan.pinjam))}${item('Tenggat waktu', fmtDate(loan.tenggat) + (late ? ` (terlambat ${late} hari)` : ''), late ? 'bd-late' : '')}
      </dl></div>`;
    });
    if (loanList.length > 4) loanBox += `<p class="bd-note"><b>Dan ${loanList.length - 4} peminjaman lainnya</b>Lihat selengkapnya di halaman Peminjaman.</p>`;

    const d = ensure();
    d.innerHTML = `
      <button type="button" class="bd-x" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button>
      <div class="bd-hero">
        <div class="${coverCls}" style="background:${b.img ? '#e9f6ee' : `hsl(${b.h || 0} 55% 34%)`}">${cover}</div>
        <div class="bd-head">
          <h2 class="bd-title" id="bdTitle">${esc(b.t)}</h2>
          <p class="bd-author">${esc(b.a)}</p>
          <div class="bd-badges">
            <span class="bd-badge kat">${esc(b.c)}</span>
            <span class="bd-badge ${esc(b.s)}">${esc(STATUS[b.s] || b.s)}</span>
            ${b.out > 0 && b.stok > 0 ? `<span class="bd-badge Dipinjam">${b.out} dipinjam</span>` : ''}
            ${b.fav ? '<span class="bd-badge fav"><i class="fa-solid fa-star"></i>Favorit</span>' : ''}
          </div>
        </div>
      </div>
      <div class="bd-body">
        <dl class="bd-grid">
          ${item('Penerbit', val(det.penerbit))}${item('Tahun terbit', val(det.tahun))}
          ${item('ISBN', val(det.isbn))}${item('Jumlah halaman', val(det.halaman))}
          ${item('Stok', `${b.stok} dari ${b.qty} buku tersedia`)}
          ${item('Ditambahkan', fmtDate(det.ditambahkan || b.added))}
        </dl>
        ${loanBox}
        ${val(det.catatan) ? `<p class="bd-note"><b>Catatan</b>${esc(det.catatan)}</p>` : ''}
      </div>
      <div class="bd-foot">
        ${opts.link ? `<a class="bd-btn ghost" href="koleksi?q=${encodeURIComponent(b.t)}"><i class="fa-solid fa-book-open"></i>Lihat di Koleksi</a>` : ''}
        <button type="button" class="bd-btn main" data-close>Tutup</button>
      </div>`;
    d.querySelectorAll('.bd-x,[data-close]').forEach(x => x.addEventListener('click', () => d.close()));
    d.showModal();
    d.querySelector('[data-close]').focus({ preventScroll: true });
    d.scrollTop = 0;
  }

  window.BookDetail = { open };
})();