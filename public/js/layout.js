/* Memuat sidebar & topbar dari components/, lalu menandai menu aktif.
   Elemen dengan atribut data-include="path" akan diisi isi file tersebut. */
(async function () {
  const slots = document.querySelectorAll('[data-include]');
  await Promise.all([...slots].map(async el => {
    try {
      const res = await fetch(el.dataset.include);
      if (!res.ok) throw new Error(res.status);
      el.innerHTML = await res.text();
    } catch (err) {
      console.error('Gagal memuat', el.dataset.include, err);
    }
  }));

  // Tandai menu aktif berdasarkan <body data-page="...">
  const page = document.body.dataset.page;
  document.querySelectorAll('[data-nav]').forEach(a =>
    a.classList.toggle('active', a.dataset.nav === page));

  // Aksi topbar
  document.getElementById('bellBtn')?.addEventListener('click', () => {
    const n = document.getElementById('notifCount'); if (n) n.style.display = 'none';
  });
  document.dispatchEvent(new Event('layout:ready'));
})();