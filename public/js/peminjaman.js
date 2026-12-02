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
  RakKuData.addRiwayat({ judul: l.judul, penulis: l.penulis, peminjam: l.peminjam, pinjam: l.pinjam, kembali: toISO(HARI_INI), tarif: dendaPerHari, cover: [RakKuData.hueFrom(l.judul), 55, 34] });
}

const $ = id => document.getElementById(id);
const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtTgl = d => d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
const rupiah = n => 'Rp ' + n.toLocaleString('id-ID') + ',00';
const hariTerlambat = l => Math.max(0, Math.floor((HARI_INI - toDate(l.tenggat)) / DAY));
const denda = l => hariTerlambat(l) * dendaPerHari;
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
        <div><strong>${esc(l.judul)}</strong><small>${esc(l.penulis)}</small></div></div></td>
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
  $('pmDipinjam').textContent = loans.length;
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
    $('pmDlgBook').textContent = l.judul;
    $('pmDlgAuthor').textContent = l.penulis;
    $('pmDlgWho').textContent = `${l.peminjam || '-'} (${l.kelas || '-'})`;
    $('pmDlgDays').textContent = hariTerlambat(l) + ' hari';
    $('pmDlgRate').textContent = rupiah(dendaPerHari);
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
function resetAddErrors() {
  ['pmAddJudulF', 'pmAddNamaF', 'pmAddKelasF', 'pmAddPinjamF', 'pmAddTenggatF'].forEach(id => $(id).classList.remove('is-invalid'));
  $('pmAddJudulE').textContent = ''; $('pmAddNamaE').textContent = ''; $('pmAddKelasE').textContent = ''; $('pmAddTglE').textContent = '';
}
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

function openAdd() {
  addForm.reset(); resetAddErrors(); tenggatManual = false;
  pinjamDP.set(toISO(HARI_INI));
  tenggatDP.setMin(pinjamDP.value);                        // tenggat tidak boleh sebelum tanggal pinjam
  tenggatDP.set(tenggatBawaan(pinjamDP.value));
  addDlg.showModal();
  $('pmAddJudul').focus();
}
$('pmAdd').addEventListener('click', openAdd);
$('pmAddJudul').addEventListener('input', () => $('pmAddJudulF').classList.remove('is-invalid'));
$('pmAddNama').addEventListener('input', () => $('pmAddNamaF').classList.remove('is-invalid'));
$('pmAddKelas').addEventListener('input', () => $('pmAddKelasF').classList.remove('is-invalid'));
addDlg.addEventListener('click', e => {                   // klik di luar kotak atau tombol Batal / X
  if (e.target === addDlg || e.target.closest('[data-close]')) addDlg.close();
});

addForm.addEventListener('submit', e => {
  e.preventDefault(); resetAddErrors();
  const judul = $('pmAddJudul').value.trim().replace(/\s+/g, ' ');
  const penulis = $('pmAddPenulis').value.trim().replace(/\s+/g, ' ');
  const nama = $('pmAddNama').value.trim().replace(/\s+/g, ' ');
  const kelas = $('pmAddKelas').value.trim().replace(/\s+/g, ' ');
  const pinjam = pinjamDP.value, tenggat = tenggatDP.value;

  let errJudul = '', errNama = '', errKelas = '', errTgl = '';
  if (!judul) errJudul = 'Judul buku tidak boleh kosong.';
  else if (loans.some(l => norm(l.judul) === norm(judul))) errJudul = 'Buku ini masih tercatat dipinjam.';
  if (!nama) errNama = 'Nama peminjam tidak boleh kosong.';
  if (!kelas) errKelas = 'Kelas tidak boleh kosong.';
  if (!pinjam || !tenggat) errTgl = 'Tanggal pinjam dan tenggat waktu wajib diisi.';
  else if (pinjam > toISO(HARI_INI)) errTgl = 'Tanggal pinjam tidak boleh melewati hari ini.';
  else if (tenggat < pinjam) errTgl = 'Tenggat waktu tidak boleh sebelum tanggal pinjam.';

  $('pmAddJudulF').classList.toggle('is-invalid', !!errJudul); $('pmAddJudulE').textContent = errJudul;
  $('pmAddNamaF').classList.toggle('is-invalid', !!errNama); $('pmAddNamaE').textContent = errNama;
  $('pmAddKelasF').classList.toggle('is-invalid', !!errKelas); $('pmAddKelasE').textContent = errKelas;
  $('pmAddTglE').textContent = errTgl;
  if (errTgl) { $('pmAddPinjamF').classList.toggle('is-invalid', !pinjam); $('pmAddTenggatF').classList.add('is-invalid'); }
  if (errJudul) return $('pmAddJudul').focus();
  if (errNama) return $('pmAddNama').focus();
  if (errKelas) return $('pmAddKelas').focus();
  if (errTgl) return;

  const id = loans.reduce((m, l) => Math.max(m, l.id), 0) + 1;
  loans.push({ id, judul, penulis: penulis || 'Penulis tidak diketahui', peminjam: nama, kelas, cover: COVERS[(id - 1) % COVERS.length], pinjam, tenggat, diperpanjang: false });
  saveLoans();
  render(); addDlg.close();
  toast(`Peminjaman "${judul}" ditambahkan`);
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