(() => {
  const KEY = 'rakku:pengaturan';
  const THEMES = {
    green:  { a: '#0f6b43', d: '#0b4d31' },
    blue:   { a: '#2b5f9e', d: '#1e4577' },
    purple: { a: '#6f4bc4', d: '#573a9c' },
    orange: { a: '#c9731a', d: '#9d560f' },
    pink:   { a: '#d6457f', d: '#a82f60' },
  };
  const DEF = {
    nama: 'RakKu',
    desk: 'Perpustakaan Pribadi',
    logo: '', tema: 'green', mode: 'light', font: 'Nunito', zoom: '100', sidebar: 'last', anim: true,
  };

  const $ = id => document.getElementById(id);
  const root = $('ps');
  const darkMq = matchMedia('(prefers-color-scheme: dark)');

  let saved = { ...DEF };
  try { saved = { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
  if (saved.nama === 'RakKu - Perpustakaan Pribadi') saved.nama = DEF.nama;   // nilai bawaan lama
  if (saved.desk === 'Kelola koleksi buku pribadi Anda dengan mudah, kapan saja dan di mana saja.') saved.desk = DEF.desk;   // nilai bawaan lama
  let draft = { ...saved };

  /* ---------- Toast ---------- */
  let tt;
  function toast(msg) {
    const t = $('psToast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ---------- Terapkan pengaturan ---------- */
  const resolveMode = m => (m === 'auto' ? (darkMq.matches ? 'dark' : 'light') : m);
  function setLogo(src) {
    $('psLogoBox').innerHTML = src ? `<img src="${src}" alt="Logo aplikasi">` : '<svg style="width:34px;height:34px;fill:currentColor" viewBox="0 0 48 48" fill="#fff" aria-hidden="true"><path d="M23.2 12.7C21.5 9.7 17.5 8.2 10.8 8.2V29.6C17 29.6 21 30.8 23.2 32.6Z"/><path d="M24.8 12.7C26.5 9.7 30.5 8.2 37.2 8.2V29.6C31 29.6 27 30.8 24.8 32.6Z"/><path d="M7.7 12.8Q7.7 12 8.5 12H9.2Q9.5 12 9.5 12.6V30.6C15.2 30.6 20.2 31.6 24 35.2C27.8 31.6 32.8 30.6 38.5 30.6V12.6Q38.5 12 38.8 12H39.5Q40.3 12 40.3 12.8V33Q40.3 33.8 39.5 33.8C33 33.8 28 34.8 24 37.4C20 34.8 15 33.8 8.5 33.8Q7.7 33.8 7.7 33Z"/></svg>';
  }
  function apply(s) {
    const t = THEMES[s.tema] || THEMES.green;
    root.style.setProperty('--a', t.a);
    root.style.setProperty('--ad', t.d);
    root.style.setProperty('--zoom', (Number(s.zoom) || 100) / 100);
    root.style.setProperty('--font', `"${s.font}","Plus Jakarta Sans",system-ui,sans-serif`);
    root.dataset.mode = resolveMode(s.mode);
    // (judul tab browser tidak diubah; nama web tampil di sidebar lewat RakkuTema; deskripsi singkat juga tampil di bawah judul sidebar)
    setLogo(s.logo);
    if (window.RakkuTema) window.RakkuTema.apply(s);   // warna sidebar/topbar, font sidebar, animasi, nama web (sidebar.js)
  }

  /* ---------- Sinkronkan tampilan form dengan draft ---------- */
  function syncUI() {
    root.querySelectorAll('[data-group]').forEach(g => {
      const cur = String(draft[g.dataset.group]);
      g.querySelectorAll('[data-value]').forEach(b => {
        const on = b.dataset.value === cur;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on);
      });
    });
    root.querySelectorAll('[data-count]').forEach(c => {
      const i = $(c.dataset.count); c.textContent = `${i.value.length}/${i.maxLength}`;
    });
  }
  function fillForm() {
    $('psNama').value = draft.nama; $('psDesk').value = draft.desk;
    $('psSidebar').value = draft.sidebar; $('psAnim').checked = draft.anim !== false;
    $('psNamaF').classList.remove('is-invalid');
  }
  function preview() { apply(draft); syncUI(); }   // perubahan langsung terlihat sebelum disimpan

  /* ---------- Tab ---------- */
  function showTab(name) {
    root.querySelectorAll('.ps-nav-item').forEach(t => {
      const on = t.dataset.tab === name;
      t.classList.toggle('on', on); t.setAttribute('aria-selected', on);
    });
    root.querySelectorAll('.ps-panel').forEach(p => p.classList.toggle('on', p.id === name));
  }

  /* ---------- Simpan ---------- */
  function save() {
    draft.nama = draft.nama.trim();
    if (!draft.nama) {
      showTab('umum'); $('psNamaF').classList.add('is-invalid'); $('psNama').focus();
      return toast('Nama web tidak boleh kosong');
    }
    saved = { ...draft };
    try { localStorage.setItem(KEY, JSON.stringify(saved)); }
    catch (e) { toast('Diterapkan, tetapi tidak bisa disimpan di browser (logo terlalu besar?)'); apply(saved); return; }
    apply(saved);
    toast('Pengaturan berhasil disimpan');
  }

  /* ---------- Event ---------- */
  root.addEventListener('click', e => {
    const tab = e.target.closest('.ps-nav-item');
    if (tab) return showTab(tab.dataset.tab);

    const b = e.target.closest('[data-group] [data-value]');
    if (b) {
      const g = b.closest('[data-group]').dataset.group;
      draft[g] = b.dataset.value;
      return preview();
    }
    if (e.target.closest('[data-save]')) return save();
    if (e.target.closest('[data-cancel]')) {
      draft = { ...saved }; fillForm(); preview(); toast('Perubahan dibatalkan');
    }
  });

  const FIELDS = { psNama: 'nama', psDesk: 'desk', psSidebar: 'sidebar' };
  Object.entries(FIELDS).forEach(([id, key]) => $(id).addEventListener('input', e => {
    draft[key] = e.target.value;
    if (id === 'psNama') $('psNamaF').classList.remove('is-invalid');
    preview();
  }));
  $('psAnim').addEventListener('change', e => { draft.anim = e.target.checked; preview(); });
  darkMq.addEventListener('change', preview);

  /* Logo */
  $('psLogoBtn').addEventListener('click', () => $('psLogoFile').click());
  $('psLogoFile').addEventListener('change', e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    if (!/^image\/(png|jpeg)$/.test(f.type)) return toast('Format logo harus PNG atau JPG');
    if (f.size > 2 * 1024 * 1024) return toast('Ukuran logo maksimal 2MB');
    const r = new FileReader();
    r.onload = () => { draft.logo = r.result; preview(); };
    r.readAsDataURL(f);
  });

  /* ---------- Username (disimpan ke tabel users di server: PUT /api/username) ----------
     Dipakai untuk login dan tampil di topbar semua halaman. */
  const apiCall = async (method, url, body) => {
    let res, data = {};
    try {
      res = await fetch(url, {
        method, credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '' },
        body: JSON.stringify(body),
      });
      data = await res.json().catch(() => ({}));
    } catch (e) { res = null; }
    return { res, data };
  };
  const userIn = $('psUser');
  function userErr(msg) { $('psUserF').classList.toggle('is-invalid', !!msg); $('psUserE').textContent = msg || ''; }
  function userCount() { const c = document.querySelector('[data-count="psUser"]'); if (c) c.textContent = `${userIn.value.length}/${userIn.maxLength}`; }
  function userFill() { userIn.value = userIn.dataset.current; userErr(''); userCount(); }
  function userTopbar(name) {   // perbarui nama & inisial di topbar tanpa memuat ulang
    const n = document.querySelector('.topbar__name'), a = document.querySelector('.topbar__avatar');
    if (n) n.textContent = name;
    if (a) a.textContent = name.charAt(0).toUpperCase() || 'P';
  }
  userIn.addEventListener('input', () => { userErr(''); userCount(); });
  $('psUserReset').addEventListener('click', () => { userFill(); toast('Perubahan dibatalkan'); });
  $('psUserSave').addEventListener('click', async () => {
    const v = userIn.value.trim();
    if (!v) { userErr('Username tidak boleh kosong.'); return userIn.focus(); }
    if (v.length < 3) { userErr('Minimal 3 karakter.'); return userIn.focus(); }
    if (!/^[A-Za-z0-9._-]+$/.test(v)) { userErr('Hanya huruf, angka, titik, garis bawah (_), dan strip (-). Tanpa spasi.'); return userIn.focus(); }
    const btn = $('psUserSave'); btn.disabled = true;
    const { res, data } = await apiCall('PUT', '/api/username', { username: v });
    btn.disabled = false;
    if (!res) return toast('Tidak dapat terhubung ke server');
    if (!res.ok) { userErr((data.errors && data.errors.username && data.errors.username[0]) || data.message || 'Username gagal diperbarui.'); return userIn.focus(); }
    userIn.dataset.current = data.username; userFill(); userTopbar(data.username);
    toast('Username diganti menjadi ' + data.username);
  });
  userCount();

  /* Ganti email (disimpan ke tabel users di server: PUT /api/email) */
  const emailIn = $('psEmail');
  function emailErr(msg) { $('psEmailF').classList.toggle('is-invalid', !!msg); $('psEmailE').textContent = msg || ''; }
  emailIn.addEventListener('input', () => emailErr(''));
  $('psEmailReset').addEventListener('click', () => { emailIn.value = emailIn.dataset.current; emailErr(''); toast('Perubahan dibatalkan'); });
  $('psEmailSave').addEventListener('click', async () => {
    const v = emailIn.value.trim().toLowerCase();
    if (!v) { emailErr('Email tidak boleh kosong.'); return emailIn.focus(); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { emailErr('Format email tidak valid.'); return emailIn.focus(); }
    const btn = $('psEmailSave'); btn.disabled = true;
    let res, data = {};
    try {
      res = await fetch('/api/email', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
        },
        body: JSON.stringify({ email: v }),
      });
      data = await res.json().catch(() => ({}));
    } catch (e) { res = null; }
    btn.disabled = false;
    if (!res) return toast('Tidak dapat terhubung ke server');
    if (!res.ok) {
      emailErr((data.errors && data.errors.email && data.errors.email[0]) || data.message || 'Email gagal diperbarui.');
      return;
    }
    emailIn.value = data.email; emailIn.dataset.current = data.email; emailErr('');
    toast('Email berhasil diperbarui');
  });

  /* Ganti kata sandi (disimpan ke tabel users di server: PUT /api/password) */
  $('psPwBtn').addEventListener('click', async () => {
    const v = { Lama: $('psPwLama').value, Baru: $('psPwBaru').value, Konf: $('psPwKonf').value };
    const msg = {
      Lama: v.Lama ? '' : 'Masukkan kata sandi saat ini.',
      Baru: v.Baru.length < 8 ? 'Minimal 8 karakter.' : v.Baru === v.Lama ? 'Harus berbeda dari kata sandi lama.' : '',
      Konf: v.Konf === v.Baru ? '' : 'Konfirmasi tidak sama dengan kata sandi baru.',
    };
    let ok = true;
    Object.keys(msg).forEach(k => {
      $(`psPw${k}F`).classList.toggle('is-invalid', !!msg[k]);
      $(`psPw${k}E`).textContent = msg[k];
      if (msg[k]) ok = false;
    });
    if (!ok) return;
    const btn = $('psPwBtn'); btn.disabled = true;
    let res, data = {};
    try {
      res = await fetch('/api/password', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
        },
        body: JSON.stringify({ current_password: v.Lama, password: v.Baru }),
      });
      data = await res.json().catch(() => ({}));
    } catch (e) { res = null; }
    btn.disabled = false;
    if (!res) return toast('Tidak dapat terhubung ke server');
    if (!res.ok) {
      const err = data.errors || {};
      if (err.current_password) { $('psPwLamaF').classList.add('is-invalid'); $('psPwLamaE').textContent = err.current_password[0]; }
      if (err.password) { $('psPwBaruF').classList.add('is-invalid'); $('psPwBaruE').textContent = err.password[0]; }
      return toast(data.message || 'Kata sandi gagal diperbarui');
    }
    ['Lama', 'Baru', 'Konf'].forEach(k => { $('psPw' + k).value = ''; });
    toast('Kata sandi berhasil diperbarui');
  });

  /* ---------- Kode pemulihan (POST /api/recovery-codes) ---------- */
  let rcCodes = [];
  function rcText() {
    const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    return `RakKu - Kode Pemulihan\nUsername: ${userIn.dataset.current}\nDibuat: ${tgl}\n\n` +
      rcCodes.map((c, i) => `${i + 1}. ${c}`).join('\n') +
      '\n\nTiap kode hanya bisa dipakai satu kali. Simpan di tempat aman.\n';
  }
  $('psRcPw').addEventListener('input', () => { $('psRcPwF').classList.remove('is-invalid'); $('psRcPwE').textContent = ''; });
  $('psRcBtn').addEventListener('click', async () => {
    const pw = $('psRcPw').value;
    if (!pw) { $('psRcPwF').classList.add('is-invalid'); $('psRcPwE').textContent = 'Masukkan kata sandi Anda.'; return $('psRcPw').focus(); }
    const btn = $('psRcBtn'); btn.disabled = true;
    const { res, data } = await apiCall('POST', '/api/recovery-codes', { current_password: pw });
    btn.disabled = false;
    if (!res) return toast('Tidak dapat terhubung ke server');
    if (!res.ok) {
      $('psRcPwF').classList.add('is-invalid');
      $('psRcPwE').textContent = res.status === 429 ? 'Terlalu banyak percobaan. Coba lagi sebentar lagi.' : ((data.errors && data.errors.current_password && data.errors.current_password[0]) || data.message || 'Kode gagal dibuat.');
      return;
    }
    rcCodes = data.codes || [];
    $('psRcGrid').innerHTML = rcCodes.map(c => `<li><code>${c}</code></li>`).join('');
    $('psRcBox').hidden = false;
    $('psRcPw').value = '';
    const st = $('psRcStatus'); st.textContent = `${rcCodes.length} dari ${rcCodes.length} kode pemulihan masih berlaku.`; st.className = 'ps-rc-status ok';
    $('psRcBtn').lastChild.textContent = 'Buat Ulang Kode Pemulihan';
    toast('Kode pemulihan dibuat. Simpan sekarang!');
  });
  $('psRcCopy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(rcText()); toast('Kode disalin ke clipboard'); }
    catch (e) { toast('Tidak bisa menyalin. Salin manual dari daftar kode.'); }
  });
  $('psRcSave').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([rcText()], { type: 'text/plain;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'kode-pemulihan-rakku.txt' });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  /* ---------- Denda: nominal per hari (dipakai halaman Peminjaman & Riwayat lewat RakKuData) ---------- */
  const digits = s => String(s).replace(/\D/g, '');
  const rp = n => 'Rp ' + Number(n).toLocaleString('id-ID') + ',00';
  const dendaIn = $('psDenda');
  const dendaVal = () => { const d = digits(dendaIn.value); return d === '' ? NaN : Number(d); };
  function dendaErr(msg) { $('psDendaF').classList.toggle('is-invalid', !!msg); $('psDendaE').textContent = msg || ''; }
  function dendaSim() {
    const n = dendaVal(), ok = !isNaN(n) && n <= RakKuData.DENDA_MAKS;
    [1, 7, 14].forEach(h => { $('psSim' + h).textContent = ok ? rp(n * h) : '-'; });
    $('psDendaPreset').querySelectorAll('[data-rp]').forEach(b => {
      const on = ok && Number(b.dataset.rp) === n; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on);
    });
  }
  function dendaFill() {
    const n = RakKuData.dendaPerHari();
    dendaIn.value = n.toLocaleString('id-ID'); dendaErr(''); dendaSim();
  }
  dendaIn.addEventListener('input', () => {
    const d = digits(dendaIn.value); dendaIn.value = d ? Number(d).toLocaleString('id-ID') : '';
    dendaErr(''); dendaSim();
  });
  $('psDendaPreset').addEventListener('click', e => {
    const b = e.target.closest('[data-rp]'); if (!b) return;
    dendaIn.value = Number(b.dataset.rp).toLocaleString('id-ID'); dendaErr(''); dendaSim();
  });
  $('psDendaReset').addEventListener('click', () => { dendaFill(); toast('Perubahan dibatalkan'); });
  $('psDendaSave').addEventListener('click', () => {
    const n = dendaVal();
    if (isNaN(n)) { dendaErr('Nominal denda wajib diisi (isi 0 bila tanpa denda).'); return dendaIn.focus(); }
    if (n > RakKuData.DENDA_MAKS) { dendaErr('Maksimal ' + rp(RakKuData.DENDA_MAKS) + ' per hari.'); return dendaIn.focus(); }
    if (!RakKuData.setDendaPerHari(n)) return toast('Denda tidak bisa disimpan di browser');
    dendaFill();
    toast(n ? `Denda diatur menjadi ${rp(n)} per hari` : 'Denda dinonaktifkan (Rp 0 per hari)');
  });

  /* ---------- Judul halaman -> topbar ---------- */
  function moveHeadingToTopbar() {
    const bar = $('topbar'); if (!bar) return;
    const box = document.createElement('div'); box.className = 'ps-top-title';
    /* ikon judul kini dibuat oleh topbar.js (sama dengan ikon sidebar) */
    const text = document.createElement('div');
    const sub = document.createElement('p'); sub.textContent = 'Sesuaikan pengaturan aplikasi sesuai preferensi Anda.';
    const title = [...bar.querySelectorAll('*')].find(el => !el.children.length && el.textContent.trim() === 'Pengaturan');
    if (title) { title.parentNode.insertBefore(box, title); text.append(title, sub); }
    else {
      const h = document.createElement('h1'); h.className = 'ps-ft'; h.textContent = 'Pengaturan';
      text.append(h, sub); (bar.firstElementChild || bar).prepend(box);
    }
    box.append(text);
  }
  window.addEventListener('load', moveHeadingToTopbar);

  /* ---------- Init ---------- */
  fillForm();
  userFill();
  dendaFill();
  apply(saved);
  syncUI();
})();