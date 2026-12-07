const form = document.getElementById('loginForm');
const user = document.getElementById('user');
const pass = document.getElementById('pass');
const toggle = document.getElementById('toggle');

/* Login diperiksa oleh server Laravel (POST /login, akun di tabel users SQLite) */
const CSRF = document.querySelector('meta[name="csrf-token"]')?.content || '';

/* Ingat saya: isi ulang username yang tersimpan */
try {
  const saved = localStorage.getItem('rakku_user');
  if (saved) { user.value = saved; document.getElementById('remember').checked = true; }
} catch (_) {}

/* Tampilkan / sembunyikan kata sandi */
toggle.addEventListener('click', () => {
  const show = pass.type === 'password';
  pass.type = show ? 'text' : 'password';
  toggle.classList.toggle('on', show);
  toggle.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
});

/* Validasi sederhana */
function setError(input, errId, msg) {
  document.getElementById(errId).textContent = msg;
  input.closest('.field').classList.toggle('invalid', !!msg);
}
[[user, 'userErr'], [pass, 'passErr']].forEach(([el, id]) =>
  el.addEventListener('input', () => setError(el, id, '')));

form.addEventListener('submit', async e => {
  e.preventDefault();
  const u = user.value.trim(), p = pass.value;
  setError(user, 'userErr', u ? '' : 'Username wajib diisi.');
  setError(pass, 'passErr', p ? (p.length < 6 ? 'Kata sandi minimal 6 karakter.' : '') : 'Kata sandi wajib diisi.');
  if (!u || p.length < 6) return;

  const remember = document.getElementById('remember').checked;
  const btn = form.querySelector('.btn-primary');
  const label = btn.firstChild.textContent;
  btn.disabled = true; btn.firstChild.textContent = 'Memproses... ';

  /* Cek username & kata sandi ke server: salah -> tampilkan pesan, benar -> lanjut ke dashboard */
  let res, data = {};
  try {
    res = await fetch('/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'X-CSRF-TOKEN': CSRF },
      body: JSON.stringify({ user: u, pass: p, remember })
    });
    data = await res.json().catch(() => ({}));
  } catch (_) {
    res = null;
  }

  if (!res || !res.ok) {
    btn.disabled = false; btn.firstChild.textContent = label;
    const msg = !res ? 'Tidak dapat terhubung ke server.'
      : res.status === 419 ? 'Sesi kedaluwarsa, muat ulang halaman lalu coba lagi.'
      : res.status === 429 ? 'Terlalu banyak percobaan. Coba lagi sebentar lagi.'
      : (data.message || 'Username atau kata sandi salah.');
    setError(pass, 'passErr', msg);
    user.closest('.field').classList.add('invalid');
    pass.focus();
    return;
  }

  try {
    remember ? localStorage.setItem('rakku_user', u) : localStorage.removeItem('rakku_user');
  } catch (_) {}

  location.href = data.redirect || 'dashboard';
});

/* ===== Lupa kata sandi: reset dengan kode pemulihan ===== */
const forgotForm = document.getElementById('forgotForm');
const cardTitle = document.getElementById('cardTitle'), cardSub = document.getElementById('cardSub');
const fUser = document.getElementById('fUser'), fCode = document.getElementById('fCode');
const fPass = document.getElementById('fPass'), fPass2 = document.getElementById('fPass2');

function showForgot(on) {
  form.hidden = on; forgotForm.hidden = !on;
  cardTitle.textContent = on ? 'Lupa Kata Sandi?' : 'Selamat Datang Kembali!';
  cardSub.textContent = on ? 'Masukkan username dan salah satu kode pemulihan Anda untuk membuat kata sandi baru.' : 'Masuk untuk melanjutkan ke perpustakaan Anda.';
  if (on) { fUser.value = user.value.trim(); (fUser.value ? fCode : fUser).focus(); } else user.focus();
}
document.getElementById('forgotLink').addEventListener('click', e => { e.preventDefault(); showForgot(true); });
document.getElementById('backLogin').addEventListener('click', e => { e.preventDefault(); showForgot(false); });
[[fUser, 'fUserErr'], [fCode, 'fCodeErr'], [fPass, 'fPassErr'], [fPass2, 'fPass2Err']].forEach(([el, id]) =>
  el.addEventListener('input', () => setError(el, id, '')));

forgotForm.addEventListener('submit', async e => {
  e.preventDefault();
  const u = fUser.value.trim(), c = fCode.value.trim(), p = fPass.value, p2 = fPass2.value;
  setError(fUser, 'fUserErr', u ? '' : 'Username wajib diisi.');
  setError(fCode, 'fCodeErr', c ? '' : 'Kode pemulihan wajib diisi.');
  setError(fPass, 'fPassErr', p.length >= 8 ? '' : 'Kata sandi baru minimal 8 karakter.');
  setError(fPass2, 'fPass2Err', p2 === p ? '' : 'Konfirmasi tidak sama dengan kata sandi baru.');
  if (!u || !c || p.length < 8 || p2 !== p) return;

  const btn = forgotForm.querySelector('.btn-primary'), label = btn.firstChild.textContent;
  btn.disabled = true; btn.firstChild.textContent = 'Memproses... ';
  let res, data = {};
  try {
    res = await fetch('/lupa-sandi', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'X-CSRF-TOKEN': CSRF },
      body: JSON.stringify({ username: u, code: c, password: p })
    });
    data = await res.json().catch(() => ({}));
  } catch (_) { res = null; }
  btn.disabled = false; btn.firstChild.textContent = label;

  if (!res || !res.ok) {
    const err = (data.errors && (data.errors.password || data.errors.code || data.errors.username)) || null;
    setError(fCode, 'fCodeErr', !res ? 'Tidak dapat terhubung ke server.'
      : res.status === 419 ? 'Sesi kedaluwarsa, muat ulang halaman lalu coba lagi.'
      : res.status === 429 ? 'Terlalu banyak percobaan. Coba lagi sebentar lagi.'
      : (err ? err[0] : (data.message || 'Username atau kode pemulihan tidak valid.')));
    return;
  }
  // Berhasil: kembali ke form masuk dengan username terisi
  user.value = u; pass.value = ''; fCode.value = ''; fPass.value = ''; fPass2.value = '';
  showForgot(false);
  setError(pass, 'passErr', '');
  const ok = document.getElementById('passErr'); ok.textContent = data.message || 'Kata sandi berhasil diubah.'; ok.classList.add('ok');
  pass.addEventListener('input', () => ok.classList.remove('ok'), { once: true });
  pass.focus();
});

/* ===== Partikel melayang ===== */
function spawnParticles(id, count, [sMin, sMax], [dMin, dMax]) {
  const box = document.getElementById(id);
  if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rand = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    p.style.setProperty('--x', rand(2, 98) + '%');
    p.style.setProperty('--s', rand(sMin, sMax) + 'px');
    p.style.setProperty('--d', rand(dMin, dMax) + 's');
    p.style.setProperty('--delay', -rand(0, dMax) + 's');   // negatif: sudah berjalan saat dimuat
    p.style.setProperty('--dx', rand(-60, 60) + 'px');
    p.style.setProperty('--o', rand(0.35, 0.9).toFixed(2));
    box.appendChild(p);
  }
}
spawnParticles('particles', 14, [2, 5], [14, 26]);    // panel kiri

/* ===== Rak buku (dekorasi panel kiri) ===== */
(function () {
  const shelf = document.getElementById('shelf');
  if (!shelf) return;
  const H = [78,62,90,70,82,58,96,72,64,88,60,80,94,68,76,86,56,78,90,62,72,84,66,78,64,88];
  const C = ['rgba(255,255,255,.2)','rgba(255,255,255,.12)','rgba(255,255,255,.28)','rgba(4,50,30,.4)'];
  shelf.innerHTML = H.map((h, i) =>
    `<i style="--h:${h}px;--w:${18 + (i * 7) % 14}px;--c:${C[(i * 3 + i % 2) % 4]};--dl:${(0.2 + i * 0.03).toFixed(2)}s"></i>`
  ).join('');
})();

/* ===== Huruf jatuh: pecah tiap baris menjadi huruf ===== */
document.querySelectorAll('.aF, .aB, .aR').forEach(block => {
  let k = 0;
  block.querySelectorAll('.t').forEach(line => {
    const text = line.textContent;
    line.textContent = '';
    for (const ch of text) {
      if (ch === ' ' || ch === '\u00a0') { line.append(' '); continue; }
      const s = document.createElement('b');
      s.className = 'ch';
      s.textContent = ch;
      s.style.setProperty('--k', k++);
      line.append(s);
    }
  });
});

/* ===== Buku mini: isi halaman yang berbalik ===== */
document.querySelectorAll('.mb').forEach(b => {
  b.innerHTML = '<div class="mbi"><i class="mbase"></i><i class="mp l"></i><i class="mp r"></i><i class="ml"></i><i class="ml" style="--o:.35s"></i></div>';
});