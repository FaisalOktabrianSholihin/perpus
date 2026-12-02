/* ===== Kotak statistik yang bisa diklik =====
   Pakai: beri atribut data-stat="kunci" pada kotak statistik, lalu
     const tandai = StatCards.bind('.stat', kunci => { ... });   // dipanggil saat kotak diklik / Enter / Spasi
     tandai('kunci');                                           // menandai kotak yang sedang aktif
   Gaya ada di css/stat-cards.css */
window.StatCards = {
  bind(selector, onPick) {
    const cards = [...document.querySelectorAll(selector + '[data-stat]')];
    cards.forEach(c => { c.setAttribute('role', 'button'); c.tabIndex = 0; });
    cards.forEach(c => {
      c.addEventListener('click', () => onPick(c.dataset.stat));
      c.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(c.dataset.stat); }
      });
    });
    return key => cards.forEach(c => {
      const on = c.dataset.stat === key;
      c.classList.toggle('is-active', on);
      on ? c.setAttribute('aria-pressed', 'true') : c.setAttribute('aria-pressed', 'false');
    });
  }
};
