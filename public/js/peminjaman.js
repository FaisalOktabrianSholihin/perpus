/* ---------- Halaman Peminjaman ---------- */
let dendaPerHari = RakKuData.dendaPerHari();   // nominal denda per hari, diatur di menu Pengaturan > Denda
const HARI_INI = RakKuData.today;   // lihat js/rakku-data.js
const DAY = 86400000;

// Data: js/rakku-data.js (tersimpan di browser)
let loans = RakKuData.loans();
const saveLoans = () => RakKuData.saveLoans(loans);

/* Buku dikembalikan: keluar dari daftar peminjaman dan masuk ke Riwayat */
function kembalikan(l) {
  loans = loans.filter(x => x.id !== l.id);
  saveLoans();
  RakKuData.addRiwayat({ judul: l.judul, penulis: l.penulis, peminjam: l.peminjam, qty: l.qty || 1, pinjam: l.pinjam, kembali: toISO(HARI_INI), tarif: dendaPerHari, cover: [RakKuData.hueFrom(l.judul), 55, 34] });
}

const $ = id => document.getElementById(id);
const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtTgl = d => d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
const rupiah = n => 'Rp ' + n.toLocaleString('id-ID') + ',00';
const hariTerlambat = l => Math.max(0, Math.floor((HARI_INI - toDate(l.tenggat)) / DAY));
const qtyOf = l => l.qty || 1;
const denda = l => hariTerlambat(l) * dendaPerHari * qtyOf(l);   // denda per buku per hari
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const toISO = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const COVERS = ['navy', 'yellow', 'green', 'red', 'purple'];
const LAMA_PINJAM = 14; // hari, tenggat bawaan di form tambah
const inisial = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const cal = '<svg class="i"><use href="#i-cal"/></svg>';

let keyword = '';
let view = 'semua';                    // semua | terlambat | denda (diatur dari kotak statistik)
const markStat = StatCards.bind('.pm-stat', key => { view = view === key ? 'semua' : key; render(); });   // klik lagi = kembali ke semua

function render() {
  const q = keyword.toLowerCase();
  markStat(view === 'semua' ? '' : view);
  const rows = loans.filter(l =>
    (view === 'semua' || hariTerlambat(l) > 0) &&          // terlambat & denda = yang lewat tenggat
    [l.judul, l.penulis, l.peminjam, l.kelas].join(' ').toLowerCase().includes(q));

  $('pmBody').innerHTML = rows.length ? rows.map((l, i) => {
    const late = hariTerlambat(l) > 0;
    const sampul = esc(l.cover === 'navy' ? l.judul : l.judul.toUpperCase());
    return `<tr>
      <td>${i + 1}</td>
      <td><div class="pm-book"><div class="pm-cover ${l.cover}">${sampul}</div>
        <div><strong>${esc(l.judul)}${qtyOf(l) > 1 ? `<span class="pm-qty" title="Jumlah buku yang dipinjam">× ${qtyOf(l)}</span>` : ''}</strong><small>${esc(l.penulis)}</small></div></div></td>
      <td><div class="pm-who"><span class="pm-av" aria-hidden="true">${esc(inisial(l.peminjam))}</span>
        <div><strong>${esc(l.peminjam || '-')}</strong><small>${esc(l.kelas || '-')}</small></div></div></td>
      <td>${fmtTgl(toDate(l.pinjam))}</td>
      <td><span class="pm-pill ${late ? 'late' : 'ok'}">${cal}${fmtTgl(toDate(l.tenggat))}</span></td>
      <td><span class="pm-pill status ${late ? 'late' : 'ok'}"><span class="pm-dot"></span>${late ? 'Terlambat' : 'Masih Dipinjam'}</span></td>
      <td>${late ? `<div class="pm-late"><b>${rupiah(denda(l))}</b><small>(${hariTerlambat(l)} hari terlambat)</small></div>` : rupiah(0)}</td>
      <td>${late
        ? `<button class="pm-btn solid" data-bayar="${l.id}">Bayar Denda</button>`
        : `<div class="pm-acts"><button class="pm-btn outline" data-panjang="${l.id}" ${l.diperpanjang ? 'disabled title="Sudah diperpanjang"' : ''}>Perpanjang</button>
           <button class="pm-btn solid" data-kembali="${l.id}">Kembalikan</button></div>`}</td>
    </tr>`;
  }).join('') : `<tr><td colspan="8" class="pm-empty">${view === 'semua' ? 'Tidak ada peminjaman yang cocok.' : 'Tidak ada peminjaman yang terlambat.'}</td></tr>`;

  renderStats();
}

function renderStats() {
  const total = loans.reduce((s, l) => s + denda(l), 0);
  $('pmDipinjam').textContent = loans.reduce((n, l) => n + qtyOf(l), 0).toLocaleString('id-ID');
  $('pmDenda').textContent = rupiah(total);
  $('pmTerlambat').textContent = loans.filter(l => hariTerlambat(l) > 0).length;
  $('pmInfoDenda').textContent = `Rp. ${dendaPerHari.toLocaleString('id-ID')},00 per hari.`;
}

function toast(msg) {
  const t = $('pmToast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove('show'), 2600);
}

// Dialog konfirmasi bayar denda (pengganti confirm bawaan browser)
function askPay(l) {
  return new Promise(resolve => {
    const dlg = $('pmDlg');
    $('pmDlgCover').className = 'pm-cover ' + l.cover;
    $('pmDlgBook').textContent = l.judul + (qtyOf(l) > 1 ? ` (× ${qtyOf(l)} buku)` : '');
    $('pmDlgAuthor').textContent = l.penulis;
    $('pmDlgWho').textContent = `${l.peminjam || '-'} (${l.kelas || '-'})`;
    $('pmDlgDays').textContent = hariTerlambat(l) + ' hari';
    $('pmDlgRate').textContent = rupiah(dendaPerHari) + (qtyOf(l) > 1 ? ` × ${qtyOf(l)} buku` : '');
    $('pmDlgTotal').textContent = rupiah(denda(l));
    dlg.returnValue = '';
    dlg.addEventListener('close', () => resolve(dlg.returnValue === 'ok'), { once: true });
    dlg.showModal();
  });
}
// klik area gelap di luar dialog = batal
$('pmDlg').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close('cancel'); });

$('pmBody').addEventListener('click', async e => {
  const btn = e.target.closest('button'); if (!btn) return;
  if (btn.dataset.panjang) {
    const l = loans.find(x => x.id == btn.dataset.panjang);
    const d = toDate(l.tenggat); d.setDate(d.getDate() + 7);
    l.tenggat = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    l.diperpanjang = true;
    saveLoans();
    toast(`Peminjaman diperpanjang 7 hari hingga ${fmtTgl(d)}`);
  } else if (btn.dataset.kembali) {
    const l = loans.find(x => x.id == btn.dataset.kembali);
    kembalikan(l);
    toast(`Buku “${l.judul}” telah dikembalikan`);
  } else if (btn.dataset.bayar) {
    const l = loans.find(x => x.id == btn.dataset.bayar);
    if (!(await askPay(l))) return;
    kembalikan(l);
    toast('Denda dibayar, buku telah dikembalikan');
  }
  render();
});

/* ---------- Tambah peminjaman ---------- */
const addDlg = $('pmAddDlg'), addForm = $('pmAddForm');
const norm = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
let tenggatManual = false;               // true bila tenggat sudah diubah sendiri oleh pengguna

function tenggatBawaan(pinjamStr) {
  const d = toDate(pinjamStr); d.setDate(d.getDate() + LAMA_PINJAM); return toISO(d);
}
const FIELD_IDS = ['pmAddJudulF', 'pmAddQtyF', 'pmAddKelasF', 'pmAddNamaF', 'pmAddAnggotaF', 'pmAddPinjamF', 'pmAddTenggatF'];
const ERR_IDS = ['pmAddJudulE', 'pmAddQtyE', 'pmAddKelasE', 'pmAddNamaE', 'pmAddAnggotaE', 'pmAddTglE'];
function resetAddErrors() {
  FIELD_IDS.forEach(id => $(id).classList.remove('is-invalid'));
  ERR_IDS.forEach(id => { $(id).textContent = ''; });
}
function mark(fieldId, errId, msg) { $(fieldId).classList.toggle('is-invalid', !!msg); $(errId).textContent = msg; }

// Kalender kustom (DatePicker di atas): tanggal pinjam hanya sampai hari ini, tenggat tidak boleh sebelum tanggal pinjam
const pinjamDP = DatePicker($('pmAddPinjam'), {
  today: toISO(HARI_INI),
  max: toISO(HARI_INI),                                    // hari setelah hari ini tidak bisa dipilih
  onChange: iso => {
    tenggatDP.setMin(iso);
    if (!tenggatManual || (tenggatDP.value && tenggatDP.value < iso)) { tenggatManual = false; tenggatDP.set(tenggatBawaan(iso)); }
    $('pmAddPinjamF').classList.remove('is-invalid'); $('pmAddTglE').textContent = '';
  },
});
const tenggatDP = DatePicker($('pmAddTenggat'), {
  today: toISO(HARI_INI),
  onChange: () => { tenggatManual = true; $('pmAddTenggatF').classList.remove('is-invalid'); $('pmAddTglE').textContent = ''; },
});

/* ----- Buku: dipilih dari Koleksi (stok ikut dihitung) ----- */
let books = [];
const findBook = t => books.find(b => norm(b.t) === norm(t));
function fillBuku() {
  books = RakKuData.allBooks();
  $('pmBukuList').innerHTML = books.map(b => `<option value="${esc(b.t)}" label="${esc(b.a)} · stok ${b.stok}"></option>`).join('');
}
function syncBuku() {
  const b = findBook($('pmAddJudul').value), hint = $('pmAddStok');
  $('pmAddPenulis').value = b ? b.a : '';
  if (!b) { hint.textContent = ''; hint.className = 'pm-mb-hint'; return; }
  hint.textContent = b.stok > 0 ? `Stok tersedia: ${b.stok} dari ${b.qty} buku` : `Stok habis: semua ${b.qty} buku sedang dipinjam`;
  hint.className = 'pm-mb-hint ' + (b.stok > 0 ? 'ok' : 'warn');
}

/* ----- Peminjam: dipilih dari Master Data (Siswa per kelas / Guru-Anggota) ----- */
const optList = (placeholder, items) => `<option value="">${esc(placeholder)}</option>` + items.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
function fillKelas() {
  const ks = RakKuData.kelasList();
  $('pmAddKelas').innerHTML = optList(ks.length ? 'Pilih kelas' : 'Belum ada data siswa', ks.map(k => [k, k]));
  fillSiswa();
}
function fillSiswa() {
  const k = $('pmAddKelas').value, sel = $('pmAddNama');
  const list = RakKuData.siswa().filter(s => s.kelas === k).sort((a, b) => String(a.nama).localeCompare(b.nama, 'id'));
  sel.disabled = !k;
  sel.innerHTML = optList(!k ? 'Pilih kelas dulu' : list.length ? 'Pilih siswa' : 'Tidak ada siswa', list.map(s => [s.nisn, `${s.nama} (${s.nisn})`]));
}
function fillAnggota() {
  const list = RakKuData.anggota().sort((a, b) => String(a.nama).localeCompare(b.nama, 'id'));
  $('pmAddAnggota').innerHTML = optList(list.length ? 'Pilih guru / anggota' : 'Belum ada data anggota', list.map(a => [a.nik, `${a.nama} (${a.nik})`]));
}
function setTipe() {
  const t = $('pmAddTipe').value, empty = t === 'siswa' ? !RakKuData.siswa().length : !RakKuData.anggota().length;
  $('pmAddSiswaBox').hidden = t !== 'siswa';
  $('pmAddAnggotaF').hidden = t !== 'anggota';
  const hint = $('pmAddMasterHint');
  hint.className = 'pm-mb-hint warn';
  hint.innerHTML = empty ? `Belum ada data. Isi dulu di <a href="${t === 'siswa' ? 'master-siswa' : 'master-anggota'}">Master Data › Manajemen ${t === 'siswa' ? 'Siswa' : 'Anggota'}</a>.` : '';
}

function openAdd() {
  addForm.reset(); resetAddErrors(); tenggatManual = false;
  fillBuku(); fillKelas(); fillAnggota(); syncBuku(); setTipe();
  pinjamDP.set(toISO(HARI_INI));
  tenggatDP.setMin(pinjamDP.value);                        // tenggat tidak boleh sebelum tanggal pinjam
  tenggatDP.set(tenggatBawaan(pinjamDP.value));
  addDlg.showModal();
  $('pmAddJudul').focus();
}
$('pmAdd').addEventListener('click', openAdd);
$('pmAddJudul').addEventListener('input', () => { $('pmAddJudulF').classList.remove('is-invalid'); $('pmAddJudulE').textContent = ''; syncBuku(); });
$('pmAddQty').addEventListener('input', () => mark('pmAddQtyF', 'pmAddQtyE', ''));
$('pmAddTipe').addEventListener('change', () => { setTipe(); ['pmAddKelasF', 'pmAddNamaF', 'pmAddAnggotaF'].forEach(id => $(id).classList.remove('is-invalid')); });
$('pmAddKelas').addEventListener('change', () => { mark('pmAddKelasF', 'pmAddKelasE', ''); fillSiswa(); });
$('pmAddNama').addEventListener('change', () => mark('pmAddNamaF', 'pmAddNamaE', ''));
$('pmAddAnggota').addEventListener('change', () => mark('pmAddAnggotaF', 'pmAddAnggotaE', ''));
addDlg.addEventListener('click', e => {                   // klik di luar kotak atau tombol Batal / X
  if (e.target === addDlg || e.target.closest('[data-close]')) addDlg.close();
});

addForm.addEventListener('submit', e => {
  e.preventDefault(); resetAddErrors();
  fillBuku();                                             // stok terbaru
  const judul = $('pmAddJudul').value.trim().replace(/\s+/g, ' ');
  const book = findBook(judul);
  const qty = Number($('pmAddQty').value);
  const tipe = $('pmAddTipe').value;
  const kelas = $('pmAddKelas').value, nomor = tipe === 'siswa' ? $('pmAddNama').value : $('pmAddAnggota').value;
  const pinjam = pinjamDP.value, tenggat = tenggatDP.value;

  let errJudul = '', errQty = '', errKelas = '', errNama = '', errAng = '', errTgl = '';
  if (!judul) errJudul = 'Judul buku tidak boleh kosong.';
  else if (!book) errJudul = 'Buku tidak ada di koleksi. Pilih dari daftar, atau tambahkan dulu di Koleksi Buku.';
  else if (book.stok < 1) errJudul = `Stok habis: semua ${book.qty} buku sedang dipinjam.`;
  if (!errJudul) {
    if (!Number.isInteger(qty) || qty < 1) errQty = 'Isi jumlah buku (angka bulat, minimal 1).';
    else if (qty > book.stok) errQty = `Melebihi stok tersedia (${book.stok} buku).`;
  }
  let orang = null;
  if (tipe === 'siswa') {
    if (!kelas) errKelas = 'Pilih kelas.';
    else if (!nomor) errNama = 'Pilih nama siswa.';
    else { orang = RakKuData.siswa().find(s => s.nisn === nomor && s.kelas === kelas); if (!orang) errNama = 'Data siswa tidak ditemukan.'; }
  } else {
    if (!nomor) errAng = 'Pilih guru / anggota.';
    else { orang = RakKuData.anggota().find(a => a.nik === nomor); if (!orang) errAng = 'Data anggota tidak ditemukan.'; }
  }
  if (!pinjam || !tenggat) errTgl = 'Tanggal pinjam dan tenggat waktu wajib diisi.';
  else if (pinjam > toISO(HARI_INI)) errTgl = 'Tanggal pinjam tidak boleh melewati hari ini.';
  else if (tenggat < pinjam) errTgl = 'Tenggat waktu tidak boleh sebelum tanggal pinjam.';

  mark('pmAddJudulF', 'pmAddJudulE', errJudul); mark('pmAddQtyF', 'pmAddQtyE', errQty);
  mark('pmAddKelasF', 'pmAddKelasE', errKelas); mark('pmAddNamaF', 'pmAddNamaE', errNama); mark('pmAddAnggotaF', 'pmAddAnggotaE', errAng);
  $('pmAddTglE').textContent = errTgl;
  if (errTgl) { $('pmAddPinjamF').classList.toggle('is-invalid', !pinjam); $('pmAddTenggatF').classList.add('is-invalid'); }
  if (errJudul) return $('pmAddJudul').focus();
  if (errQty) return $('pmAddQty').focus();
  if (errKelas) return $('pmAddKelas').focus();
  if (errNama) return $('pmAddNama').focus();
  if (errAng) return $('pmAddAnggota').focus();
  if (errTgl) return;

  const id = loans.reduce((m, l) => Math.max(m, l.id), 0) + 1;
  loans.push({ id, judul: book.t, penulis: book.a, peminjam: orang.nama, kelas: tipe === 'siswa' ? orang.kelas : 'Guru / Anggota', tipe, noId: nomor, qty,
    cover: COVERS[(id - 1) % COVERS.length], pinjam, tenggat, diperpanjang: false });
  saveLoans();
  render(); addDlg.close();
  toast(`Peminjaman "${book.t}"${qty > 1 ? ` (${qty} buku)` : ''} ditambahkan. Sisa stok: ${book.stok - qty}`);
});

// Pencarian: pakai kolom cari di topbar jika ada, kalau tidak ada buat satu di kepala kartu
window.addEventListener('load', () => {
  let input = document.querySelector('#topbar input');
  if (!input) {
    input = document.createElement('input');
    input.type = 'search'; input.className = 'pm-search'; input.placeholder = 'Cari buku, penulis, atau peminjam...';
    const head = document.querySelector('.pm-card-head');
    head.appendChild(input);
  }
  input.addEventListener('input', e => { keyword = e.target.value.trim(); render(); });
});

render();

// Memindahkan judul halaman (ikon, judul, subjudul) ke topbar
function moveHeadingToTopbar() {
  const bar = $('topbar'); if (!bar) return;
  const box = document.createElement('div');
  box.className = 'pm-top-title';
  /* ikon judul kini dibuat oleh topbar.js (sama dengan ikon sidebar) */
  const text = document.createElement('div');
  const sub = document.createElement('p');
  sub.textContent = 'Kelola peminjaman buku Anda dengan mudah.';

  // Cari elemen judul bawaan topbar (hasil data-title="Peminjaman")
  const title = [...bar.querySelectorAll('*')].find(el => !el.children.length && el.textContent.trim() === 'Peminjaman');
  if (title) {
    title.parentNode.insertBefore(box, title);
    text.append(title, sub);
  } else {
    // Topbar tidak menampilkan judul: buat sendiri di sisi kiri
    const h = document.createElement('h1'); h.className = 'pm-ft'; h.textContent = 'Peminjaman';
    text.append(h, sub);
    (bar.firstElementChild || bar).prepend(box);
  }
  box.append(text);
}
window.addEventListener('load', moveHeadingToTopbar);