/* ===== Master Data: Manajemen Siswa (NISN + kelas) dan Manajemen Anggota (guru dll. + NIK) =====
   Satu skrip untuk dua halaman; jenis diambil dari <main data-jenis="siswa|anggota">.
   Data tersimpan lewat RakKuData (localStorage -> database) dan dipakai halaman Peminjaman:
   pilih kelas -> hanya siswa kelas itu yang muncul. */
(() => {
  const root = document.getElementById('master');
  if (!root) return;
  const JENIS = root.dataset.jenis === 'anggota' ? 'anggota' : 'siswa';
  const SISWA = JENIS === 'siswa';
  const NO = SISWA ? 'nisn' : 'nik';                 // nama field nomor identitas
  const NO_LABEL = SISWA ? 'NISN' : 'NIK';
  const NO_LEN = SISWA ? 10 : 16;
  const LABEL = SISWA ? 'Siswa' : 'Anggota';
  const MAX_ROWS = 5000, MAX_BYTES = 8 * 1024 * 1024;

  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Number(n).toLocaleString('id-ID');
  const load = () => SISWA ? RakKuData.siswa() : RakKuData.anggota();
  const save = l => SISWA ? RakKuData.saveSiswa(l) : RakKuData.saveAnggota(l);
  const cleanName = s => String(s == null ? '' : s).trim().replace(/\s+/g, ' ');
  const cleanKelas = s => cleanName(s).toUpperCase().slice(0, 30);
  const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const newId = () => Date.now() * 1000 + Math.floor(Math.random() * 1000);

  const state = { q: '', kelas: '', page: 1, per: 10 };
  let items = load();

  /* ---------- Toast ---------- */
  let tt;
  function toast(msg) {
    const t = $('mtToast'); t.textContent = msg; t.classList.add('is-show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('is-show'), 2800);
  }

  /* ---------- Peminjaman aktif per orang (dari halaman Peminjaman) ---------- */
  function loanMap() {
    const m = new Map();
    RakKuData.loans().forEach(l => {
      if (l.tipe !== JENIS || !l.noId) return;
      const x = m.get(l.noId) || { n: 0, qty: 0 }; x.n++; x.qty += l.qty || 1; m.set(l.noId, x);
    });
    return m;
  }
  // Nama / kelas / nomor diubah -> peminjaman yang masih berjalan ikut diperbarui
  function syncLoans(oldNo, rec) {
    const ls = RakKuData.loans();
    let changed = false;
    ls.forEach(l => {
      if (l.tipe !== JENIS || l.noId !== oldNo) return;
      l.peminjam = rec.nama; l.noId = rec[NO]; if (SISWA) l.kelas = rec.kelas; changed = true;
    });
    if (changed) RakKuData.saveLoans(ls);
  }

  /* ---------- Tampilan ---------- */
  const sorted = list => list.slice().sort((a, b) => SISWA
    ? (RakKuData.kelasCompare(a.kelas, b.kelas) || String(a.nama).localeCompare(b.nama, 'id'))
    : String(a.nama).localeCompare(b.nama, 'id'));

  function filtered() {
    const q = state.q.toLowerCase();
    return sorted(items).filter(x =>
      (!SISWA || !state.kelas || x.kelas === state.kelas) &&
      `${x.nama} ${x[NO]} ${SISWA ? x.kelas : (x.ket || '')}`.toLowerCase().includes(q));
  }

  function renderStats() {
    const lm = loanMap();
    if (SISWA) {
      $('stA').textContent = fmt(items.length);
      $('stB').textContent = fmt(new Set(items.map(x => x.kelas)).size);
      $('stC').textContent = fmt(items.filter(x => lm.has(x[NO])).length);
    } else {
      $('stA').textContent = fmt(items.length);
      $('stB').textContent = fmt(items.filter(x => lm.has(x[NO])).length);
      $('stC').textContent = fmt([...lm.values()].reduce((n, v) => n + v.qty, 0));
    }
  }

  function renderKelasFilter() {
    if (!SISWA) return;
    const ks = RakKuData.kelasList();
    if (state.kelas && !ks.includes(state.kelas)) state.kelas = '';
    $('mtKelas').innerHTML = `<option value="">Semua kelas</option>` + ks.map(k => `<option value="${esc(k)}"${k === state.kelas ? ' selected' : ''}>${esc(k)}</option>`).join('');
    $('mtKelasList').innerHTML = ks.map(k => `<option value="${esc(k)}"></option>`).join('');
  }

  function render() {
    const lm = loanMap();
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / state.per));
    state.page = Math.min(state.page, pages);
    const start = (state.page - 1) * state.per, slice = list.slice(start, start + state.per);

    $('mtBody').innerHTML = slice.length ? slice.map((x, i) => {
      const lo = lm.get(x[NO]);
      return `<tr>
        <td class="no">${start + i + 1}</td>
        <td><div class="mt-who"><span class="mt-av" aria-hidden="true">${esc(initials(x.nama))}</span><strong>${esc(x.nama)}</strong></div></td>
        <td class="mt-num">${esc(x[NO])}</td>
        <td>${SISWA ? `<span class="mt-pill">${esc(x.kelas)}</span>` : (x.ket ? esc(x.ket) : '<span class="mt-nil">-</span>')}</td>
        <td>${lo ? `<span class="mt-loan"><i class="fa-solid fa-book"></i>${fmt(lo.qty)} buku</span>` : '<span class="mt-nil">-</span>'}</td>
        <td class="act">
          <button type="button" class="mt-ico" data-edit="${x.id}" aria-label="Ubah ${esc(x.nama)}" title="Ubah"><i class="fa-regular fa-pen-to-square"></i></button>
          <button type="button" class="mt-ico del" data-del="${x.id}" aria-label="Hapus ${esc(x.nama)}" ${lo ? 'disabled title="Masih meminjam buku. Kembalikan dulu di halaman Peminjaman."' : 'title="Hapus"'}><i class="fa-regular fa-trash-can"></i></button>
        </td></tr>`;
    }).join('') : `<tr><td colspan="6" class="mt-empty">${items.length
      ? `Tidak ada ${LABEL.toLowerCase()} yang cocok.`
      : `Belum ada data ${LABEL.toLowerCase()}. Klik tombol <b>+</b> untuk menambah, atau <b>Import Excel</b> untuk memasukkan banyak data sekaligus.`}</td></tr>`;

    $('pageInfo').textContent = list.length ? `Menampilkan ${start + 1}–${start + slice.length} dari ${fmt(list.length)} ${LABEL.toLowerCase()}` : '';
    let html = `<button data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''} aria-label="Sebelumnya"><i class="fa-solid fa-chevron-left"></i></button>`;
    const from = Math.max(1, state.page - 3), to = Math.min(pages, from + 6);
    for (let i = from; i <= to; i++) html += `<button data-page="${i}" class="${i === state.page ? 'active' : ''}">${i}</button>`;
    html += `<button data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''} aria-label="Berikutnya"><i class="fa-solid fa-chevron-right"></i></button>`;
    $('pagination').innerHTML = html;
    renderStats();
  }
  const refresh = () => { items = load(); renderKelasFilter(); render(); };

  $('mtQ').addEventListener('input', e => { state.q = e.target.value.trim(); state.page = 1; render(); });
  if (SISWA) $('mtKelas').addEventListener('change', e => { state.kelas = e.target.value; state.page = 1; render(); });
  $('pagination').addEventListener('click', e => {
    const b = e.target.closest('[data-page]'); if (!b || b.disabled) return;
    state.page = +b.dataset.page; render();
  });

  /* ---------- Form tambah / ubah ---------- */
  const dlg = $('mtDlg'), form = $('mtForm');
  const f = { nama: $('mtNama'), nomor: $('mtNomor'), kelas: SISWA ? $('mtKelasIn') : null, ket: SISWA ? null : $('mtKet') };
  let editing = null;           // id yang sedang diubah (null = tambah)

  function setErr(key, msg) {
    const el = $('err-' + key); if (el) el.textContent = msg || '';
    const input = { nama: f.nama, nomor: f.nomor, kelas: f.kelas, ket: f.ket }[key];
    const wrap = input && input.closest('.mb-field'); if (wrap) wrap.classList.toggle('is-invalid', !!msg);
  }
  const clearErr = () => ['nama', 'nomor', 'kelas', 'ket'].forEach(k => setErr(k, ''));

  function openForm(rec) {
    editing = rec ? rec.id : null;
    clearErr(); form.reset();
    $('mtTitle').textContent = rec ? `Ubah ${LABEL}` : `Tambah ${LABEL}`;
    $('mtSub').textContent = rec ? 'Ubah data, lalu simpan perubahannya.' : `Isi data ${LABEL.toLowerCase()} dengan lengkap.`;
    $('mtSubmit').innerHTML = rec ? '<i class="fa-solid fa-check"></i> Simpan Perubahan' : '<i class="fa-solid fa-check"></i> Simpan';
    if (rec) {
      f.nama.value = rec.nama; f.nomor.value = rec[NO];
      if (SISWA) f.kelas.value = rec.kelas; else f.ket.value = rec.ket || '';
    }
    dlg.showModal(); f.nama.focus();
  }
  const closeForm = () => dlg.close();
  $('btnAdd').addEventListener('click', () => openForm(null));
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) closeForm(); });
  f.nomor.addEventListener('input', () => { f.nomor.value = f.nomor.value.replace(/\D/g, '').slice(0, NO_LEN); setErr('nomor', ''); });
  f.nama.addEventListener('input', () => setErr('nama', ''));
  if (f.kelas) f.kelas.addEventListener('input', () => setErr('kelas', ''));

  form.addEventListener('submit', e => {
    e.preventDefault(); clearErr();
    const nama = cleanName(f.nama.value), nomor = f.nomor.value.trim();
    const kelas = SISWA ? cleanKelas(f.kelas.value) : '', ket = SISWA ? '' : cleanName(f.ket.value).slice(0, 60);
    const err = {};
    if (!nama) err.nama = 'Nama tidak boleh kosong.';
    if (!nomor) err.nomor = `${NO_LABEL} wajib diisi.`;
    else if (!/^\d+$/.test(nomor) || nomor.length !== NO_LEN) err.nomor = `${NO_LABEL} harus ${NO_LEN} digit angka.`;
    else { const dup = items.find(x => x[NO] === nomor && x.id !== editing); if (dup) err.nomor = `${NO_LABEL} sudah terdaftar atas nama ${dup.nama}.`; }
    if (SISWA && !kelas) err.kelas = 'Kelas wajib diisi.';
    const keys = Object.keys(err);
    keys.forEach(k => setErr(k, err[k]));
    if (keys.length) return f[keys[0] === 'nomor' ? 'nomor' : keys[0]].focus();

    const rec = SISWA ? { nama, nisn: nomor, kelas } : { nama, nik: nomor, ket };
    try {
      if (editing) {
        const old = items.find(x => x.id === editing);
        const oldNo = old[NO];
        Object.assign(old, rec);
        save(items); syncLoans(oldNo, old);
        toast(`Data “${nama}” diperbarui.`);
      } else {
        items.push({ id: newId(), ...rec });
        save(items);
        toast(`${LABEL} “${nama}” ditambahkan.`);
      }
    } catch (e2) { return toast('Data tidak bisa disimpan (penyimpanan browser penuh atau diblokir).'); }
    closeForm(); refresh();
  });

  /* ---------- Hapus ---------- */
  let cf;
  $('mtBody').addEventListener('click', e => {
    const ed = e.target.closest('[data-edit]'), dl = e.target.closest('[data-del]');
    if (ed) { const rec = items.find(x => String(x.id) === ed.dataset.edit); if (rec) openForm(rec); }
    if (dl && !dl.disabled) {
      const rec = items.find(x => String(x.id) === dl.dataset.del); if (!rec) return;
      if (!cf) { cf = document.createElement('dialog'); cf.className = 'cf'; cf.addEventListener('click', ev => { if (ev.target === cf) cf.close(); }); document.body.appendChild(cf); }
      cf.innerHTML = `
        <span class="cf-ico"><i class="fa-regular fa-trash-can"></i></span>
        <h2>Hapus data ini?</h2>
        <p>“${esc(rec.nama)}” (${NO_LABEL} ${esc(rec[NO])}) akan dihapus dari Master Data. Riwayat peminjaman yang sudah selesai tidak terpengaruh.</p>
        <div class="cf-act">
          <button type="button" class="mb-btn ghost" data-no>Batal</button>
          <button type="button" class="mb-btn danger" data-yes><i class="fa-regular fa-trash-can"></i> Hapus</button>
        </div>`;
      cf.querySelector('[data-no]').addEventListener('click', () => cf.close());
      cf.querySelector('[data-yes]').addEventListener('click', () => {
        cf.close(); items = items.filter(x => x.id !== rec.id); save(items); refresh(); toast(`Data “${rec.nama}” dihapus.`);
      });
      cf.showModal(); cf.querySelector('[data-no]').focus();
    }
  });

  /* ============ Import Excel ============
     Template: unduh dari pop up Import. Kolom dikenali dari judul kolomnya (urutan boleh berbeda).
     ${NO_LABEL} sudah ada -> data diperbarui; ${NO_LABEL} baru -> ditambahkan; baris tidak valid dilaporkan. */
  const HEAD = SISWA ? ['No', 'Nama Siswa', 'NISN', 'Kelas'] : ['No', 'Nama Anggota', 'NIK', 'Keterangan'];
  const needLib = () => { if (!window.ExcelJS) { toast('Library Excel belum termuat. Periksa koneksi internet lalu muat ulang halaman.'); return false; } return true; };

  async function downloadTemplate() {
    if (!needLib()) return;
    const wb = new ExcelJS.Workbook(); wb.creator = 'RakKu';
    const ws = wb.addWorksheet('Template ' + LABEL, { views: [{ showGridLines: false }] });
    const NC = HEAD.length;
    ws.columns = (SISWA ? [6, 38, 18, 16] : [6, 38, 22, 32]).map(width => ({ width }));
    const GREEN = 'FF0F6B43', SOFT = 'FFE6F4EC', INK = 'FF12385A';
    const fill = argb => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });
    const line = { style: 'thin', color: { argb: 'FFD5E3DA' } }, box = { top: line, left: line, bottom: line, right: line };

    ws.mergeCells(1, 1, 1, NC); ws.getCell('A1').value = `Template Import Data ${LABEL}`;
    ws.getCell('A1').font = { name: 'Calibri', size: 16, bold: true, color: { argb: GREEN } };
    ws.mergeCells(2, 1, 2, NC); ws.getCell('A2').value = 'RakKu - Perpustakaan Pribadi';
    ws.getCell('A2').font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF6A7871' } };

    const tips = SISWA
      ? [['Wajib diisi', 'Nama Siswa, NISN (10 digit angka), dan Kelas (mis. X IPA 4).'],
         ['NISN', 'Kolom NISN sudah berformat teks agar angka 0 di depan tidak hilang. Jangan ubah formatnya.'],
         ['Update', 'NISN yang sudah terdaftar akan diperbarui (nama / kelas), misalnya saat kenaikan kelas.']]
      : [['Wajib diisi', 'Nama Anggota dan NIK (16 digit angka). Keterangan boleh kosong (mis. Guru Matematika).'],
         ['NIK', 'Kolom NIK sudah berformat teks agar angka tidak berubah. Jangan ubah formatnya.'],
         ['Update', 'NIK yang sudah terdaftar akan diperbarui (nama / keterangan).']];
    tips.forEach(([k, v], i) => {
      const rr = 3 + i; ws.mergeCells(rr, 1, rr, NC);
      const cell = ws.getCell(rr, 1);
      cell.value = { richText: [{ font: { name: 'Calibri', size: 10, bold: true, color: { argb: INK } }, text: k + ' : ' }, { font: { name: 'Calibri', size: 10, color: { argb: 'FF1F2D26' } }, text: v }] };
      cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1, wrapText: true };
      ws.getRow(rr).height = 18;
      for (let x = 1; x <= NC; x++) ws.getCell(rr, x).fill = fill(SOFT);
    });

    const hr = 3 + tips.length + 1;
    HEAD.forEach((h, i) => {
      const c = ws.getCell(hr, i + 1); c.value = h; c.fill = fill(GREEN); c.border = box;
      c.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
      c.alignment = { vertical: 'middle', horizontal: i === 0 ? 'center' : 'left' };
    });
    for (let i = 1; i <= 100; i++) {                         // 100 baris kosong; tambah baris sendiri bila perlu
      const r = hr + i;
      for (let c = 1; c <= NC; c++) {
        const x = ws.getCell(r, c); x.border = box; x.font = { name: 'Calibri', size: 11, color: { argb: 'FF1F2D26' } };
        x.alignment = { vertical: 'middle', horizontal: c === 1 ? 'center' : 'left' };
        if (c === 3) x.numFmt = '@';                          // NISN / NIK sebagai teks
      }
      ws.getCell(r, 1).value = i;
    }
    ws.views = [{ showGridLines: false, state: 'frozen', ySplit: hr }];

    const buf = await wb.xlsx.writeBuffer();
    const url = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `template-import-${JENIS}.xlsx` });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Template berhasil diunduh.');
  }

  /* Nilai sel -> { t: teks, num: apakah angka asli Excel } */
  const cellOf = v => {
    if (v == null) return { t: '', num: false };
    if (v instanceof Date) return { t: '', num: false };
    if (typeof v === 'number') return { t: String(v), num: true };
    if (typeof v === 'object') {
      if (Array.isArray(v.richText)) return { t: v.richText.map(x => x.text).join('').trim(), num: false };
      if ('result' in v) return cellOf(v.result);
      if ('text' in v) return { t: String(v.text).trim(), num: false };
      return { t: '', num: false };
    }
    return { t: String(v).trim(), num: false };
  };

  async function readXlsx(file) {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await file.arrayBuffer());
    const ws = wb.worksheets[0];
    const out = { rows: [], errors: [], found: false };
    if (!ws) return out;
    let hdr = 0, col = {};
    for (let n = 1; n <= Math.min(ws.rowCount, 30) && !hdr; n++) {                // cari baris judul kolom
      const row = ws.getRow(n), c = {};
      for (let i = 1; i <= Math.max(ws.columnCount, 6); i++) {
        const t = cellOf(row.getCell(i).value).t.toLowerCase();
        if (!t) continue;
        if (t === NO || t.includes(NO)) c.nomor = i;
        else if (t.startsWith('nama')) c.nama = i;
        else if (SISWA && t.startsWith('kelas')) c.kelas = i;
        else if (!SISWA && (t.startsWith('keterangan') || t.startsWith('jabatan'))) c.ket = i;
      }
      if (c.nama && c.nomor && (!SISWA || c.kelas)) { hdr = n; col = c; }
    }
    if (!hdr) return out;
    out.found = true;
    for (let n = hdr + 1; n <= ws.rowCount; n++) {
      const row = ws.getRow(n);
      const nama = cellOf(row.getCell(col.nama).value).t, no = cellOf(row.getCell(col.nomor).value);
      const kelas = SISWA ? cellOf(row.getCell(col.kelas).value).t : '', ket = !SISWA && col.ket ? cellOf(row.getCell(col.ket).value).t : '';
      if (!nama && !no.t && !kelas && !ket) continue;                              // baris kosong
      if (out.rows.length >= MAX_ROWS) { out.errors.push(`Maksimal ${fmt(MAX_ROWS)} baris per import; baris berikutnya diabaikan.`); break; }
      out.rows.push({ n, nama, no, kelas, ket });
    }
    return out;
  }

  function cleanRow(r) {
    const who = r.nama ? ` (${r.nama})` : '';
    const nama = cleanName(r.nama);
    if (!nama) return { err: `Baris ${r.n}: nama kosong.` };
    let no = r.no.t.replace(/\s|'/g, '');
    if (!no) return { err: `Baris ${r.n}${who}: ${NO_LABEL} kosong.` };
    if (r.no.num && no.length > 15) return { err: `Baris ${r.n}${who}: ${NO_LABEL} tersimpan sebagai angka sehingga digitnya bisa berubah. Ubah kolom ke format Teks lalu isi ulang.` };
    if (r.no.num && SISWA && /^\d+$/.test(no) && no.length < NO_LEN) no = no.padStart(NO_LEN, '0');   // angka 0 di depan hilang oleh Excel
    if (!/^\d+$/.test(no) || no.length !== NO_LEN) return { err: `Baris ${r.n}${who}: ${NO_LABEL} harus ${NO_LEN} digit angka.` };
    if (SISWA) {
      const kelas = cleanKelas(r.kelas);
      if (!kelas) return { err: `Baris ${r.n}${who}: kelas kosong.` };
      return { ok: { nama: nama.slice(0, 80), nisn: no, kelas } };
    }
    return { ok: { nama: nama.slice(0, 80), nik: no, ket: cleanName(r.ket).slice(0, 60) } };
  }

  function applyImport(rows, errors) {
    const cur = load();
    const byNo = new Map(cur.map(x => [x[NO], x]));
    const seen = new Set(); let added = 0, updated = 0, dup = 0;
    rows.forEach(r => {
      const res = cleanRow(r);
      if (res.err) { errors.push(res.err); return; }
      const rec = res.ok, no = rec[NO];
      if (seen.has(no)) { dup++; return; }              // ${NO_LABEL} kembar di dalam file: baris pertama dipakai
      seen.add(no);
      const ex = byNo.get(no);
      if (ex) { const old = { ...ex }; Object.assign(ex, rec); syncLoans(old[NO], ex); updated++; }
      else { const n = { id: newId(), ...rec }; cur.push(n); byNo.set(no, n); added++; }
    });
    if (added || updated) {
      try { save(cur); } catch (e) { return { added: 0, updated: 0, dup, errors: ['Penyimpanan browser penuh atau diblokir; data tidak tersimpan.'] }; }
      refresh();
    }
    return { added, updated, dup, errors };
  }

  /* ---------- Pop up ---------- */
  let io;
  const ensure = () => {
    if (io) return io;
    io = document.createElement('dialog'); io.className = 'cf io';
    io.addEventListener('click', e => { if (e.target === io) io.close(); });
    document.body.appendChild(io); return io;
  };
  const fileIn = $('fImport');

  function showStart() {
    const d = ensure();
    d.innerHTML = `
      <span class="cf-ico ok"><i class="fa-solid fa-file-import"></i></span>
      <h2>Import Data ${LABEL}</h2>
      <p style="text-align:center">Masukkan banyak data sekaligus dari Excel.</p>
      <ol class="io-steps">
        <li><b>Unduh template</b> Excel, lalu isi data di bawah judul kolom.</li>
        <li><b>Simpan file</b>, kemudian pilih file tersebut untuk diimpor.</li>
      </ol>
      <button type="button" class="io-dl" data-dl><i class="fa-solid fa-file-excel"></i> Unduh Template (.xlsx)</button>
      <p class="io-hint">${NO_LABEL} yang sudah terdaftar akan diperbarui, ${NO_LABEL} baru akan ditambahkan.</p>
      <div class="cf-act">
        <button type="button" class="mb-btn ghost" data-no>Batal</button>
        <button type="button" class="mb-btn primary" data-pick><i class="fa-solid fa-folder-open"></i> Pilih File</button>
      </div>`;
    d.querySelector('[data-no]').addEventListener('click', () => d.close());
    d.querySelector('[data-dl]').addEventListener('click', downloadTemplate);
    d.querySelector('[data-pick]').addEventListener('click', () => { d.close(); fileIn.value = ''; fileIn.click(); });
    d.showModal(); d.querySelector('[data-dl]').focus();
  }

  function showResult(res, name) {
    const d = ensure(), ok = res.added + res.updated > 0;
    d.innerHTML = `
      <span class="cf-ico ${ok ? 'ok' : ''}"><i class="fa-solid ${ok ? 'fa-circle-check' : 'fa-triangle-exclamation'}"></i></span>
      <h2>${ok ? 'Import selesai' : 'Tidak ada data yang diimpor'}</h2>
      <p style="text-align:center">${esc(name)}</p>
      <div class="io-sum">
        <div><b>${fmt(res.added)}</b><small>Ditambahkan</small></div>
        <div><b>${fmt(res.updated)}</b><small>Diperbarui</small></div>
        <div><b>${fmt(res.dup)}</b><small>Dilewati (kembar)</small></div>
        <div><b>${fmt(res.errors.length)}</b><small>Baris bermasalah</small></div>
      </div>
      ${res.errors.length ? `<ul class="io-list">${res.errors.slice(0, 50).map(e => `<li>${esc(e)}</li>`).join('')}${res.errors.length > 50 ? `<li>…dan ${res.errors.length - 50} lainnya</li>` : ''}</ul>` : ''}
      <div class="cf-act"><button type="button" class="mb-btn primary" data-ok><i class="fa-solid fa-check"></i> Tutup</button></div>`;
    d.querySelector('[data-ok]').addEventListener('click', () => d.close());
    if (!d.open) d.showModal();
    d.querySelector('[data-ok]').focus();
  }

  $('btnImport').addEventListener('click', showStart);
  fileIn.addEventListener('change', async () => {
    const file = fileIn.files && fileIn.files[0]; if (!file) return;
    if (!/\.xlsx$/i.test(file.name)) return toast('Gunakan file Excel (.xlsx) sesuai template.');
    if (file.size > MAX_BYTES) return toast('File terlalu besar (maksimal 8 MB).');
    if (!needLib()) return;
    let data;
    try { data = await readXlsx(file); } catch (e) { return toast('File tidak bisa dibaca. Pastikan file Excel (.xlsx) yang valid.'); }
    if (!data.found) return toast(`Format tidak sesuai template. Pastikan ada kolom ${HEAD.slice(1).join(', ')}.`);
    if (!data.rows.length) return toast('Tidak ada data di file ini.');
    showResult(applyImport(data.rows, data.errors), file.name);
  });

  renderKelasFilter();
  render();
})();
