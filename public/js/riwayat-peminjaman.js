(() => {
  const DENDA_PER_HARI = 500;           // sama dengan halaman Peminjaman
  const LAMA_PINJAM = 14;               // tenggat = tanggal pinjam + 14 hari
  const PER_HALAMAN = 5;                // baris per halaman
  const DAY = 86400000;

  // Data: js/rakku-data.js (peminjaman yang dikembalikan di halaman Peminjaman otomatis masuk ke sini).
  // Peminjaman yang belum dikembalikan (kembali: null) tidak ditampilkan di riwayat.
  const riwayat = RakKuData.riwayat().filter(r => r.kembali);

  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtTgl = d => d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/\./g, '');
  const rupiah = n => 'Rp ' + n.toLocaleString('id-ID') + ',00';

  /* ---------- Perhitungan ---------- */
  const tenggat = r => { const d = toDate(r.pinjam); d.setDate(d.getDate() + LAMA_PINJAM); return d; };
  const hariTerlambat = r => Math.max(0, Math.floor((toDate(r.kembali) - tenggat(r)) / DAY));
  // ok = dikembalikan tepat waktu, oklate = dikembalikan (terlambat)
  const status = r => hariTerlambat(r) > 0 ? 'oklate' : 'ok';
  const denda = r => hariTerlambat(r) * DENDA_PER_HARI * (r.qty || 1);

  const LABEL = {
    ok:     '<svg class="i"><use href="#r-check"/></svg>Dikembalikan',
    oklate: '<svg class="i"><use href="#r-check"/></svg>Dikembalikan (Terlambat)',
  };

  let page = 1;
  let filter = 'total';                 // total | selesai | terlambat (diatur dari kotak statistik)
  const data = () => filter === 'terlambat' ? riwayat.filter(r => hariTerlambat(r) > 0) : riwayat;
  const markStat = StatCards.bind('.rw-stat', key => { filter = key; page = 1; render(); });

  /* ---------- Tampilan ---------- */
  function renderStats() {
    $('rwTotal').textContent = riwayat.length;
    $('rwSelesai').textContent = riwayat.filter(r => r.kembali).length;
    $('rwTerlambat').textContent = riwayat.filter(r => hariTerlambat(r) > 0).length;   // dikembalikan terlambat
  }

  function cover(r) {
    const [h, s, l] = r.cover || [150, 40, 30];
    return `<div class="rw-cover" style="--h:${h};--s:${s}%;--l:${l}%">${r.img ? `<img src="${esc(r.img)}" alt="Sampul ${esc(r.judul)}">` : ''}</div>`;
  }

  function render() {
    markStat(filter);
    const list = data();
    const pages = Math.max(1, Math.ceil(list.length / PER_HALAMAN));
    page = Math.min(Math.max(page, 1), pages);
    const start = (page - 1) * PER_HALAMAN;
    const rows = list.slice(start, start + PER_HALAMAN);

    $('rwBody').innerHTML = rows.length ? rows.map((r, i) => {
      const st = status(r), d = denda(r);
      return `<tr>
        <td class="no">${start + i + 1}</td>
        <td><div class="rw-book">${cover(r)}<strong>${esc(r.judul)}${r.qty > 1 ? ` <small style="font-weight:700;color:#0f6b43">× ${r.qty}</small>` : ''}</strong></div></td>
        <td class="pen">${esc(r.penulis)}</td>
        <td>${fmtTgl(toDate(r.pinjam))}</td>
        <td>${fmtTgl(toDate(r.kembali))}</td>
        <td class="c"><span class="rw-pill ${st}">${LABEL[st]}</span></td>
        <td class="c">${d > 0 ? `<div class="rw-denda">${rupiah(d)}<small>${hariTerlambat(r)} hari terlambat</small></div>` : '<span class="rw-none">-</span>'}</td>
      </tr>`;
    }).join('') : `<tr><td colspan="7" class="rw-empty">${filter === 'terlambat' ? 'Tidak ada pengembalian yang terlambat.' : 'Belum ada riwayat peminjaman.'}</td></tr>`;

    $('rwInfo').textContent = list.length
      ? `Menampilkan ${start + 1}–${start + rows.length} dari ${list.length} riwayat` : '';

    let nav = `<button type="button" data-p="${page - 1}" ${page === 1 ? 'disabled' : ''} aria-label="Sebelumnya"><svg class="i"><use href="#r-prev"/></svg></button>`;
    for (let n = 1; n <= pages; n++)
      nav += `<button type="button" data-p="${n}" class="${n === page ? 'active' : ''}" ${n === page ? 'aria-current="page"' : ''}>${n}</button>`;
    nav += `<button type="button" data-p="${page + 1}" ${page === pages ? 'disabled' : ''} aria-label="Berikutnya"><svg class="i"><use href="#r-next"/></svg></button>`;
    $('rwPages').innerHTML = nav;
  }

  $('rwPages').addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b || b.disabled) return;
    page = +b.dataset.p; render();
  });

  /* ---------- Judul halaman -> topbar ---------- */
  function moveHeadingToTopbar() {
    const bar = $('topbarEl') || $('topbar'); if (!bar) return;   // topbar.js mengganti #topbar menjadi #topbarEl
    const box = document.createElement('div'); box.className = 'rw-top-title';
    /* ikon judul kini dibuat oleh topbar.js (sama dengan ikon sidebar) */
    const text = document.createElement('div');
    const sub = document.createElement('p'); sub.textContent = 'Lihat riwayat peminjaman buku Anda.';
    const title = [...bar.querySelectorAll('*')].find(el => !el.children.length && el.textContent.trim() === 'Riwayat Peminjaman');
    if (title) { title.parentNode.insertBefore(box, title); text.append(title, sub); }
    else {
      const h = document.createElement('h1'); h.className = 'rw-ft'; h.textContent = 'Riwayat Peminjaman';
      text.append(h, sub); (bar.firstElementChild || bar).prepend(box);
    }
    box.append(text);
  }
  window.addEventListener('load', moveHeadingToTopbar);

  renderStats();
  render();
})();