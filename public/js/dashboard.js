/* ===== Pemuat komponen (sidebar, topbar) =====
   Pakai: <div data-include="components/sidebar.html"></div>
          <div data-include="components/topbar.html" data-title="Judul" data-subtitle="Judul / Sub"></div>
   Catatan: fetch() butuh server lokal (mis. ekstensi "Live Server" di VS Code),
   tidak jalan bila file dibuka langsung lewat file:// */
async function loadComponents() {
  const slots = document.querySelectorAll('[data-include]');
  await Promise.all([...slots].map(async slot => {
    try {
      const res = await fetch(slot.dataset.include);
      if (!res.ok) throw new Error(res.status + ' ' + res.statusText);
      const { title = '', subtitle = '' } = slot.dataset;   // isi {{title}} & {{subtitle}}
      slot.outerHTML = (await res.text())
        .replace('{{title}}', title).replace('{{subtitle}}', subtitle);
    } catch (err) {
      console.error('Gagal memuat komponen:', slot.dataset.include, err);
    }
  }));
  markActiveMenu();
}

function markActiveMenu() {
  const current = location.pathname.split('/').pop() || 'dashboard';
  document.querySelectorAll('.menu a').forEach(a => {
    const on = a.getAttribute('href') === current;
    a.classList.toggle('active', on);
    on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
}

/* ===== Dashboard =====
   Semua angka, grafik, buku, dan aktivitas dihitung dari data bersama (js/rakku-data.js),
   jadi selalu sama dengan halaman Koleksi, Peminjaman, dan Riwayat. */
function initDashboard() {
const D = window.RakKuData;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

const books = D.allBooks(), loans = D.loans(), riwayat = D.riwayat();
const today = D.today, todayISO = D.toISO(today);
const fmtTgl = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('id-ID', {day:'2-digit', month:'short', year:'numeric'}).replace(/\./g, ''); };

/* ===== Stat cards ===== */
const peminjam = new Set(loans.map(l => D.norm(l.peminjam)).filter(Boolean)).size;
const telat = loans.filter(l => l.tenggat < todayISO).length;
const baru = D.added().length;
const st = D.stats();                                              // dalam eksemplar: total = tersedia + dipinjam
const tersedia = st.tersedia;
const dipinjamQty = loans.reduce((n, l) => n + (l.qty || 1), 0);
const stats = [
  {cls:'s-green',  ico:'📗', n:st.total,      l:'Total Buku',      d: baru ? `+${baru} judul baru` : `${st.judul} judul`, href:'koleksi'},
  {cls:'s-blue',   ico:'👥', n:peminjam,      l:'Teman Peminjam',  d:'aktif', href:'peminjaman'},
  {cls:'s-orange', ico:'🕒', n:dipinjamQty,   l:'Sedang Dipinjam', d: telat ? `${telat} terlambat` : 'tepat waktu', href:'peminjaman'},
  {cls:'s-purple', ico:'✔', n:tersedia,       l:'Buku Tersedia',   d: (st.total ? Math.round(tersedia / st.total * 100) : 0) + '%', href:'koleksi?status=Tersedia'}
];
$('#stats').innerHTML = stats.map(s => `
  <a class="stat ${s.cls}" href="${s.href}" title="Buka ${s.l}">
    <div class="ico">${s.ico}</div>
    <div><strong data-n="${s.n}">0</strong><span class="l">${s.l}</span></div>
    <span class="chip">${esc(s.d)}</span>
  </a>`).join('');
document.querySelectorAll('[data-n]').forEach(el => {          // count-up
  const to = +el.dataset.n, t0 = performance.now();
  (function tick(t){
    const k = Math.min((t - t0) / 800, 1);
    el.textContent = Math.round(to * k);
    if (k < 1) requestAnimationFrame(tick);
  })(t0);
});

/* ===== Line chart (SVG): jumlah peminjaman per bulan ===== */
const MON = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const perMonth = {}, seen = new Set();
[...riwayat, ...loans].forEach(r => {                           // peminjaman yang sama tidak dihitung dua kali
  const k = r.judul + '|' + r.pinjam;
  if (!r.pinjam || seen.has(k)) return;
  seen.add(k);
  const m = r.pinjam.slice(0, 7);
  perMonth[m] = (perMonth[m] || 0) + 1;
});
function series(range){
  const labels = [], v = [];
  for (let i = range - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    labels.push(MON[d.getMonth()]);
    v.push(perMonth[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`] || 0);
  }
  return {labels, v};
}
function smooth(pts){
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++){
    const p0 = pts[i-1] || pts[i], p1 = pts[i], p2 = pts[i+1], p3 = pts[i+2] || p2;
    const c1 = [p1[0] + (p2[0]-p0[0])/6, p1[1] + (p2[1]-p0[1])/6];
    const c2 = [p2[0] - (p3[0]-p1[0])/6, p2[1] - (p3[1]-p1[1])/6];
    d += ` C${c1},${c2},${p2}`;
  }
  return d;
}
function drawChart(range){
  const {labels, v} = series(range);
  const top = Math.max(...v), step = top <= 10 ? 2 : Math.ceil(top / 5), max = Math.max(4, Math.ceil(top / step) * step);
  const W = 640, H = 240, L = 44, R = 20, T = 14, B = 36;
  const x = i => L + i * (W - L - R) / (v.length - 1);
  const y = n => T + (H - T - B) * (1 - n / max);
  const pts = v.map((n,i) => [x(i), y(n)]);
  const line = smooth(pts);
  let g = '';
  for (let n = 0; n <= max; n += step) g += `<line x1="${L}" x2="${W-R}" y1="${y(n)}" y2="${y(n)}" stroke="#eef2ef"/><text x="${L-12}" y="${y(n)+4}" text-anchor="end">${n}</text>`;
  const dots = pts.map((p,i) => `<circle cx="${p[0]}" cy="${p[1]}" r="5.5" fill="#0f9d63" stroke="#fff" stroke-width="2"><title>${labels[i]}: ${v[i]} peminjaman</title></circle><text x="${p[0]}" y="${p[1]-12}" text-anchor="middle" font-weight="700" fill="#0f6b43" style="fill:#0f6b43">${v[i]}</text><text x="${p[0]}" y="${H-10}" text-anchor="middle">${labels[i]}</text>`).join('');
  $('#chart').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik aktivitas peminjaman">
    <defs><linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16a569" stop-opacity=".35"/><stop offset="1" stop-color="#16a569" stop-opacity="0"/></linearGradient></defs>
    ${g}<path d="${line} L${x(v.length-1)},${y(0)} L${x(0)},${y(0)} Z" fill="url(#ar)"/>
    <path d="${line}" fill="none" stroke="#0f9d63" stroke-width="2.5"/>${dots}</svg>`;
  $('#chart-sub').textContent = `Jumlah peminjaman buku dalam ${range} bulan terakhir`;
}
$('#range').addEventListener('change', e => drawChart(e.target.value));
drawChart(6);

/* ===== 3D bar chart: komposisi kategori (klik = buka kategori di Koleksi) ===== */
const PAL = [
  {f:'#4cc38a',t:'#86e0b2',s:'#2e8f61'}, {f:'#4f9cf9',t:'#8fc0fb',s:'#2f6fc4'}, {f:'#f0457f',t:'#f78aae',s:'#b52d5c'},
  {f:'#2cb8f0',t:'#7bd6f8',s:'#1b8bbd'}, {f:'#9b5de5',t:'#bf94f0',s:'#7339b5'}
];
const count = {};
books.forEach(b => { const k = b.c || 'Lainnya'; count[k] = (count[k] || 0) + b.qty; });   // komposisi dihitung per eksemplar
let rows = Object.entries(count).sort((a, b) => b[1] - a[1]).map(([n, c]) => ({n, c, k:n}));
if (rows.length > 5) {                                          // 4 terbesar + sisanya digabung
  const rest = rows.slice(4).reduce((s, r) => s + r.c, 0);
  rows = [...rows.slice(0, 4), {n:'Lainnya', c:rest, k:''}];
}
const cats = rows.map((r, i) => ({...r, p: st.total ? Math.round(r.c / st.total * 100) : 0, ...PAL[i % PAL.length]}));
$('#bars').innerHTML = cats.length ? cats.map(c => `
  <div class="bar" data-k="${esc(c.k)}" tabindex="0" role="link" title="${esc(c.n)}: ${c.c} buku" style="cursor:pointer"><b>${c.p}%</b>
    <div class="cube" style="height:0;--front:linear-gradient(90deg,${c.f},${c.t});--top:${c.t};--side:${c.s}" data-h="${c.p * 2.4}"></div>
    <span>${esc(c.n)}</span></div>`).join('') : '<p class="empty">Belum ada buku.</p>';
const bukaKategori = bar => { if (bar) location.href = 'koleksi' + (bar.dataset.k ? '?kategori=' + encodeURIComponent(bar.dataset.k) : ''); };
$('#bars').addEventListener('click', e => bukaKategori(e.target.closest('.bar')));
$('#bars').addEventListener('keydown', e => { if (e.key === 'Enter') bukaKategori(e.target.closest('.bar')); });
requestAnimationFrame(() => setTimeout(() =>
  document.querySelectorAll('.cube').forEach(el => el.style.height = el.dataset.h + 'px'), 50));

/* ===== Koleksi terbaru (klik buku = cari di Koleksi) ===== */
const sampul = b => b.img
  ? `background:url('${esc(b.img)}') center/cover`
  : `background:hsl(${b.h || 0} 55% 34%);color:#fff`;
$('#books').innerHTML = books.length ? books.slice(0, 10).map(b => `
  <a class="book" data-t="${esc(b.t)}" href="koleksi?q=${encodeURIComponent(b.t)}" title="Lihat detail ${esc(b.t)}">
    <div class="cover" style="${sampul(b)}">${b.img ? '' : esc(b.t)}</div>
    <span class="t" title="${esc(b.t)}">${esc(b.t)}</span><span class="a" title="${esc(b.a)}">${esc(b.a)}</span></a>`).join('')
  : '<p class="empty">Belum ada buku. Tambahkan lewat halaman Koleksi.</p>';
/* Ukuran font menyesuaikan panjang teks: judul di sampul, judul buku (2 baris), dan penulis (1 baris).
   Dikecilkan bertahap; jika masih kepanjangan, dipotong dengan "…". */
function fitText(el, base, min, fits){
  let s = base; el.style.fontSize = s + 'px';
  while (s > min && !fits(s)) { s -= 0.5; el.style.fontSize = s + 'px'; }
}
function fitBooks(){
  document.querySelectorAll('#books .book').forEach(bk => {
    const cv = bk.querySelector('.cover'), t = bk.querySelector('.t'), a = bk.querySelector('.a');
    if (cv && cv.textContent.trim()) {
      cv.classList.remove('wrap-any');
      const ok = s => cv.scrollHeight <= cv.clientHeight + 1 && cv.scrollWidth <= cv.clientWidth + 1;
      fitText(cv, 12.5, 8, ok);
      if (!ok()) cv.classList.add('wrap-any');      // satu kata terlalu panjang: boleh dipatah
    }
    if (t) fitText(t, 11, 8.5, s => t.scrollHeight <= 2 * s * 1.25 + 1 && t.scrollWidth <= t.clientWidth + 1);
    if (a) fitText(a, 11, 8.5, s => a.scrollWidth <= a.clientWidth + 1);
  });
}
fitBooks();
let fitRaf;
window.addEventListener('resize', () => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fitBooks); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBooks);
/* Klik buku = tampilkan detail (tautan "Lihat di Koleksi" ada di dalam jendela detail) */
$('#books').addEventListener('click', e => {
  const a = e.target.closest('a.book'); if (!a) return;
  e.preventDefault(); BookDetail.open(a.dataset.t, { link: true });
});
$('#prev').onclick = () => $('#books').scrollBy({left:-240, behavior:'smooth'});
$('#next').onclick = () => $('#books').scrollBy({left:240, behavior:'smooth'});

/* ===== Aktivitas terbaru: dipinjam, dikembalikan, buku baru ===== */
const events = [];
loans.forEach(l => events.push({d:l.pinjam, tag:'Dipinjam', c:'t-pinjam', h:D.hueFrom(l.judul), txt:`Buku "${esc(l.judul)}"${l.qty > 1 ? ` (${l.qty} buku)` : ''} dipinjam oleh <b>${esc(l.peminjam || '-')}</b>`}));
riwayat.filter(r => r.kembali && r.kembali <= todayISO)
  .forEach(r => events.push({d:r.kembali, tag:'Dikembalikan', c:'t-kembali', h:D.hueFrom(r.judul), txt:`Buku "${esc(r.judul)}" dikembalikan`}));
D.added().forEach(b => events.push({d:(b.ditambahkan || todayISO).slice(0, 10), tag:'Baru', c:'t-baru', h:D.hueFrom(b.judul), txt:`Buku baru ditambahkan: "${esc(b.judul)}"`}));
events.sort((a, b) => b.d.localeCompare(a.d));
$('#acts').innerHTML = events.length ? events.slice(0, 4).map(a => `<li>
    <span class="thumb" style="background:hsl(${a.h} 55% 40%)"></span>
    <div class="txt"><p>${a.txt}</p><small>📅 ${fmtTgl(a.d)}</small></div>
    <span class="tag ${a.c}">${a.tag}</span></li>`).join('')
  : '<li><div class="txt"><p>Belum ada aktivitas.</p></div></li>';
}

loadComponents().then(initDashboard);