/* ===== Halaman Laporan: stok buku per kategori + export PDF / Excel / CSV =====
   Data dari RakKuData (js/rakku-data.js) dan daftar kategori (localStorage), sama seperti halaman Koleksi.
   Qty: jumlah eksemplar tiap judul (kolom Qty di form Tambah Buku / import Excel); total per kategori = jumlah Qty.
   Tanggal Masuk: field "ditambahkan" dari form Tambah Buku (buku bawaan tidak punya tanggal, selalu ikut tampil).
   Rentang tanggal disimpan lewat tombol Simpan dan dipakai oleh tampilan serta semua file export. */
(() => {
  const KAT_KEY = 'rakku.kategori.v2', RNG_KEY = 'rakku.laporan.range';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g, ' ');
  const fmt = n => Number(n).toLocaleString('id-ID');
  const KET = { Tersedia: ['Stok tersedia', 'ok'], Dipinjam: ['Sedang dipinjam', 'warn'] };

  /* ---------- Data ---------- */
  const books = RakKuData.allBooks();
  const det = new Map();
  RakKuData.added().forEach(a => { if (a && a.judul) det.set(norm(a.judul), a); });

  const names = [];
  try { (JSON.parse(localStorage.getItem(KAT_KEY)) || []).forEach(k => k && k.nama && names.push(k.nama)); } catch (e) {}
  books.forEach(b => { if (b.c && !names.some(n => norm(n) === norm(b.c))) names.push(b.c); });

  const toDate = v => { const d = v ? new Date(v) : null; return d && !isNaN(d) ? d : null; };
  const tgl = v => { const d = toDate(v); return d ? d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }) : (v || '-'); };

  let range = { from: '', to: '' };
  try { range = { ...range, ...JSON.parse(localStorage.getItem(RNG_KEY)) }; } catch (e) {}
  // Kalender kustom (sama dengan halaman Peminjaman); "Dari" tidak boleh setelah "Sampai", dan sebaliknya
  const todayISO = RakKuData.toISO(RakKuData.today);
  const fromDP = DatePicker($('lpFrom'), { today: todayISO, value: range.from, max: range.to, onChange: v => toDP.setMin(v) });
  const toDP = DatePicker($('lpTo'), { today: todayISO, value: range.to, min: range.from, onChange: v => fromDP.setMax(v) });

  const inRange = v => {
    const d = toDate(v); if (!d) return true;
    if (range.from && d < new Date(range.from)) return false;
    if (range.to && d > new Date(range.to + 'T23:59:59')) return false;
    return true;
  };

  function groups() {
    return names.map(n => ({
      nama: n,
      rows: books.filter(b => norm(b.c) === norm(n)).map(b => {
        const d = det.get(norm(b.t)) || {}, k = KET[b.s || 'Tersedia'] || KET.Tersedia;
        const stok = b.qty;                               // Qty = jumlah eksemplar (sisa di perpustakaan = b.stok)
        const v = x => (x === undefined || x === null || String(x).trim() === '') ? '-' : x;
        return { t: b.t, a: b.a, stok, tgl: tgl(d.ditambahkan), raw: d.ditambahkan, ket: k[0], cls: k[1],
          pen: v(d.penerbit), thn: v(d.tahun), isbn: v(d.isbn), hal: v(d.halaman), fav: (b.fav || d.favorit) ? 'Ya' : 'Tidak' };
      }).filter(r => inRange(r.raw)),
    }));
  }

  /* ---------- Tampilan ---------- */
  function render() {
    const g = groups();
    $('lpList').innerHTML = g.map(x => {
      const rows = x.rows.length
        ? x.rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.t)}</td><td>${esc(r.a)}</td><td>${fmt(r.stok)}</td><td>${esc(r.tgl)}</td><td class="${r.cls}">${esc(r.ket)}</td></tr>`).join('')
        : '<tr><td class="nil" colspan="6">Belum ada buku</td></tr>';
      return `<section class="lp-cat is-open">
        <button type="button" class="lp-cat-h" aria-expanded="true"><i class="fa-solid fa-book-open lp-cat-i"></i><b>${esc(x.nama)}</b><span>(${fmt(sumQty(x.rows))} Buku)</span><i class="fa-solid fa-chevron-up lp-chev"></i></button>
        <div class="lp-cat-b"><table class="lp-t">
          <thead><tr><th>No</th><th>Judul Buku</th><th>Penulis</th><th>Qty</th><th>Tanggal Masuk</th><th>Keterangan</th></tr></thead>
          <tbody>${rows}</tbody>
          <tfoot><tr><td colspan="3">Total ${esc(x.nama)}</td><td>${fmt(sumQty(x.rows))}</td><td colspan="2"></td></tr></tfoot>
        </table></div></section>`;
    }).join('');
    $('lpTotal').textContent = fmt(g.reduce((n, x) => n + sumQty(x.rows), 0));
  }

  $('lpList').addEventListener('click', e => {          // buka/tutup kategori
    const h = e.target.closest('.lp-cat-h'); if (!h) return;
    const open = h.parentElement.classList.toggle('is-open');
    h.setAttribute('aria-expanded', open);
  });

  $('lpSave').addEventListener('click', () => {
    range = { from: fromDP.value, to: toDP.value };
    if (range.from && range.to && range.from > range.to) return toast('Tanggal awal tidak boleh setelah tanggal akhir');
    try { localStorage.setItem(RNG_KEY, JSON.stringify(range)); } catch (e) {}
    render(); toast('Rentang tanggal disimpan');
  });

  $('lpReset').addEventListener('click', () => {
    fromDP.set(''); toDP.set(''); fromDP.setMax(''); toDP.setMin('');
    range = { from: '', to: '' };
    try { localStorage.removeItem(RNG_KEY); } catch (e) {}
    render(); toast('Rentang tanggal direset');
  });

  let tt;
  function toast(msg) {
    const t = $('lpToast'); t.textContent = msg; t.classList.add('is-on');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('is-on'), 3200);
  }

  /* ---------- Dropdown Export ---------- */
  const menu = $('lpMenu'), btn = $('lpExpBtn');
  const setMenu = open => { menu.hidden = !open; btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', e => { e.stopPropagation(); setMenu(menu.hidden); });
  document.addEventListener('click', e => { if (!e.target.closest('.lp-exp')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Export ---------- */
  /* Informasi unduhan: dipakai sama oleh PDF, Excel, dan CSV */
  function downloadInfo(g, ext) {
    const now = new Date();
    const unduhPada = now.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) + ', pukul ' + now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
    const pengguna = ((document.querySelector('.topbar__name') || {}).textContent || 'Pengguna').trim();
    const jmlBuku = g.reduce((n, x) => n + sumQty(x.rows), 0);
    const periode = range.from || range.to ? `${range.from ? tgl(range.from) : '...'} - ${range.to ? tgl(range.to) : '...'}` : 'Semua tanggal';
    return {
      unduhPada, pengguna,
      rows: [   // 3 baris x 2 kolom, pasangan [label, isi]
        [['Diunduh pada', unduhPada], ['Periode', periode]],
        [['Diunduh oleh', pengguna], ['Total', `${fmt(jmlBuku)} buku dalam ${fmt(g.length)} kategori`]],
        [['Nama file', fileName(ext)], ['Format', ext.toUpperCase()]],
      ],
    };
  }
  const fileName = ext => `laporan-stok-buku-${RakKuData.toISO(new Date())}.${ext}`;
  const HEAD = ['No', 'Judul Buku', 'Penulis', 'Penerbit', 'Tahun Terbit', 'ISBN', 'Halaman', 'Qty', 'Tanggal Masuk', 'Keterangan', 'Favorit'];
  const NC = HEAD.length, STOK_COL = 8;   // STOK_COL: nomor kolom Qty (mulai 1), tempat jumlah total ditaruh
  const sumQty = rows => rows.reduce((n, r) => n + r.stok, 0);
  const rowArr = (r, i) => [i + 1, r.t, r.a, r.pen, r.thn, r.isbn, r.hal, r.stok, r.tgl, r.ket, r.fav];
  const needLib = ok => { if (!ok) throw new Error('Library belum termuat. Periksa koneksi internet lalu muat ulang halaman.'); };
  function save(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function exportXlsx(g) {
    needLib(window.ExcelJS);
    const wb = new ExcelJS.Workbook(); wb.creator = 'RakKu';
    const ws = wb.addWorksheet('Laporan Stok Buku', { views: [{ showGridLines: false }], pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    ws.columns = [6, 40, 28, 28, 13, 22, 10, 8, 15, 18, 10].map(width => ({ width }));
    const GREEN = 'FF0F6B43', SOFT = 'FFE6F4EC', INK = 'FF12385A';
    const fill = argb => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });
    const line = { style: 'thin', color: { argb: 'FFD5E3DA' } }, box = { top: line, left: line, bottom: line, right: line };
    const paint = (r, bg, color, bold) => { for (let c = 1; c <= NC; c++) { const x = ws.getCell(r, c); x.fill = fill(bg); x.border = box; x.font = { name: 'Calibri', size: 11, bold: !!bold, color: { argb: color } }; x.alignment = { vertical: 'middle', wrapText: true, horizontal: [1, 5, 7, 8, 9, 10, 11].includes(c) ? 'center' : 'left' }; } };

    ws.mergeCells(1, 1, 1, NC); ws.getCell('A1').value = 'Laporan Stok Buku';
    ws.getCell('A1').font = { name: 'Calibri', size: 16, bold: true, color: { argb: GREEN } };
    ws.mergeCells(2, 1, 2, NC); ws.getCell('A2').value = 'RakKu - Perpustakaan Pribadi';
    ws.getCell('A2').font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF6A7871' } };

    /* Informasi unduhan: kolom kiri = A:D, kolom kanan = E sampai kolom terakhir */
    const di = downloadInfo(g, 'xlsx');
    di.rows.forEach((row, i) => {
      const rr = 3 + i, edge = i === 0 ? 'top' : i === di.rows.length - 1 ? 'bottom' : '';
      [[1, 4], [5, NC]].forEach(([c1, c2], c) => {
        ws.mergeCells(rr, c1, rr, c2);
        const [k, v] = row[c], cell = ws.getCell(rr, c1);
        cell.value = { richText: [{ font: { name: 'Calibri', size: 10, bold: true, color: { argb: INK } }, text: k + ' : ' }, { font: { name: 'Calibri', size: 10, color: { argb: 'FF1F2D26' } }, text: String(v) }] };
        cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
        for (let x = c1; x <= c2; x++) {
          const y = ws.getCell(rr, x); y.fill = fill(SOFT);
          y.border = { ...(edge ? { [edge]: line } : {}), ...(x === 1 ? { left: line } : {}), ...(x === NC ? { right: line } : {}) };
        }
      });
    });

    let r = 3 + di.rows.length + 1, total = 0;
    g.forEach(x => {
      ws.mergeCells(r, 1, r, NC); ws.getCell(r, 1).value = `${x.nama} (${fmt(sumQty(x.rows))} Buku)`;
      paint(r, SOFT, INK, true); ws.getCell(r, 1).alignment = { horizontal: 'left', vertical: 'middle' }; r++;
      HEAD.forEach((h, i) => { ws.getCell(r, i + 1).value = h; }); paint(r, GREEN, 'FFFFFFFF', true); r++;
      x.rows.forEach((row, i) => { rowArr(row, i).forEach((v, c) => { ws.getCell(r, c + 1).value = v; }); paint(r, 'FFFFFFFF', 'FF1F2D26'); r++; });
      if (!x.rows.length) { ws.mergeCells(r, 1, r, NC); ws.getCell(r, 1).value = 'Belum ada buku'; paint(r, 'FFFFFFFF', 'FF6A7871'); r++; }
      ws.mergeCells(r, 1, r, STOK_COL - 1); ws.getCell(r, 1).value = 'Total ' + x.nama; ws.getCell(r, STOK_COL).value = sumQty(x.rows);
      paint(r, SOFT, INK, true); ws.getCell(r, 1).alignment = { horizontal: 'right', vertical: 'middle' }; r += 2;
      total += sumQty(x.rows);
    });
    ws.mergeCells(r, 1, r, STOK_COL - 1); ws.getCell(r, 1).value = 'Total Seluruh Buku'; ws.getCell(r, STOK_COL).value = total;
    paint(r, SOFT, INK, true); ws.getCell(r, 1).alignment = { horizontal: 'right', vertical: 'middle' };

    const file = fileName('xlsx');
    save(new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), file);
    return file;
  }

  async function exportPdf(g) {
    const lib = window.jspdf && window.jspdf.jsPDF; needLib(lib);
    const doc = new lib({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    needLib(typeof doc.autoTable === 'function');
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 12;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.setTextColor(15, 107, 67); doc.text('Laporan Stok Buku', M, 16);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(106, 120, 113); doc.text('RakKu - Perpustakaan Pribadi', M, 21.5);

    /* Kotak informasi unduhan */
    const { unduhPada, pengguna, rows: info } = downloadInfo(g, 'pdf');
    const bx = M, by = 26, bw = W - 2 * M, rh = 5.6, bh = info.length * rh + 4;
    doc.setFillColor(242, 250, 245); doc.setDrawColor(185, 220, 200); doc.setLineWidth(0.3); doc.roundedRect(bx, by, bw, bh, 2, 2, 'FD');
    info.forEach((row, i) => row.forEach(([k, v], c) => {
      const x = bx + 4 + c * (bw / 2), y = by + 2 + rh * (i + 1) - 1.4;
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(18, 56, 90); doc.text(k, x, y);
      doc.setFont('helvetica', 'normal'); doc.setTextColor(31, 45, 38); doc.text(': ' + v, x + 24, y);
    }));

    const soft = { fillColor: [230, 244, 236], textColor: [18, 56, 90], fontStyle: 'bold' };
    const body = []; let total = 0;
    g.forEach(x => {
      body.push([{ content: `${x.nama} (${fmt(sumQty(x.rows))} Buku)`, colSpan: NC, styles: { ...soft, halign: 'left' } }]);
      if (!x.rows.length) body.push([{ content: 'Belum ada buku', colSpan: NC, styles: { fontStyle: 'italic', halign: 'center' } }]);
      x.rows.forEach((r, i) => body.push(rowArr(r, i).map(String)));
      body.push([{ content: 'Total ' + x.nama, colSpan: STOK_COL - 1, styles: { ...soft, halign: 'right' } }, { content: fmt(sumQty(x.rows)), styles: { ...soft, halign: 'center' } }, { content: '', colSpan: NC - STOK_COL, styles: soft }]);
      total += sumQty(x.rows);
    });
    body.push([{ content: 'Total Seluruh Buku', colSpan: STOK_COL - 1, styles: { ...soft, halign: 'right', fontSize: 9.5 } }, { content: fmt(total), styles: { ...soft, halign: 'center', fontSize: 9.5 } }, { content: '', colSpan: NC - STOK_COL, styles: soft }]);

    doc.autoTable({
      startY: by + bh + 5, margin: { left: M, right: M, bottom: 16, top: 16 }, head: [HEAD], body, theme: 'grid',
      styles: { fontSize: 7.5, cellPadding: 1.8, lineColor: [213, 227, 218], lineWidth: 0.2, textColor: [31, 45, 38], overflow: 'linebreak', valign: 'middle' },
      headStyles: { fillColor: [15, 107, 67], textColor: 255, halign: 'center' },
      columnStyles: { 0: { cellWidth: 9, halign: 'center' }, 1: { cellWidth: 52 }, 2: { cellWidth: 36 }, 3: { cellWidth: 34 }, 4: { cellWidth: 15, halign: 'center' }, 5: { cellWidth: 32 }, 6: { cellWidth: 17, halign: 'center' }, 7: { cellWidth: 11, halign: 'center' }, 8: { cellWidth: 25, halign: 'center' }, 9: { cellWidth: 28, halign: 'center' }, 10: { cellWidth: 14, halign: 'center' } },
    });
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(106, 120, 113);
      doc.text('RakKu - Perpustakaan Pribadi', M, H - 7); doc.text('Diunduh ' + unduhPada + ' oleh ' + pengguna, W / 2, H - 7, { align: 'center' }); doc.text(`Halaman ${i} dari ${pages}`, W - M, H - 7, { align: 'right' });
    }
    const file = fileName('pdf'); doc.save(file); return file;
  }

  async function exportCsv(g) {
    const q = v => `"${String(v).replace(/"/g, '""')}"`;
    const di = downloadInfo(g, 'csv');
    const lines = [q('Laporan Stok Buku'), q('RakKu - Perpustakaan Pribadi')];
    di.rows.forEach(row => lines.push(row.flat().map(q).join(';')));   // Label;Isi;Label;Isi
    lines.push('', ['Kategori', ...HEAD].map(q).join(';'));
    g.forEach(x => x.rows.forEach((r, i) => lines.push([x.nama, ...rowArr(r, i)].map(q).join(';'))));
    const file = fileName('csv');
    save(new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), file);   // BOM + ";" agar terbaca benar di Excel
    return file;
  }

  menu.addEventListener('click', async e => {
    const b = e.target.closest('[data-exp]'); if (!b) return;
    setMenu(false); btn.disabled = true;
    try {
      const g = groups();
      const file = await { pdf: exportPdf, xlsx: exportXlsx, csv: exportCsv }[b.dataset.exp](g);
      toast('Export berhasil: ' + file);
    } catch (err) {
      console.error(err);
      toast(err && /Library/.test(err.message) ? err.message : 'Export gagal. Coba lagi.');
    } finally { btn.disabled = false; }
  });

  render();
})();