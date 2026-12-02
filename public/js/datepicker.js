/* ---------- DatePicker: kalender kustom tanpa library ----------
   Pemakaian:
     const dp = DatePicker(document.getElementById('tombol'), { today: '2026-12-01', max: '2026-12-01', onChange: iso => {} });
     dp.value            -> 'YYYY-MM-DD' atau ''
     dp.set('2026-12-01') / dp.setMin(iso) / dp.setMax(iso) / dp.close()
   Elemen pemicu cukup <button type="button" class="dp-trigger" data-placeholder="Pilih tanggal"></button>.
   Hari di luar rentang min/max tidak bisa dipilih. Minggu dimulai dari hari Minggu. */
(() => {
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const HARI = [['M', 'Minggu'], ['S', 'Senin'], ['S', 'Selasa'], ['R', 'Rabu'], ['K', 'Kamis'], ['J', 'Jumat'], ['S', 'Sabtu']];
  const SVG = d => `<svg class="dp-i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICON_CAL = SVG('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>');
  const ICON_PREV = SVG('<path d="m15 18-6-6 6-6"/>');
  const ICON_NEXT = SVG('<path d="m9 18 6-6-6-6"/>');

  const pad = n => String(n).padStart(2, '0');
  const iso = (y, m, d) => { const t = new Date(y, m, d); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; };
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return { y, m: m - 1, d }; };
  const fmt = (s, opt) => { const p = parse(s); return new Date(p.y, p.m, p.d).toLocaleDateString('id-ID', opt); };
  const fmtShort = s => fmt(s, { day: '2-digit', month: 'short', year: 'numeric' });
  const fmtLong = s => fmt(s, { day: 'numeric', month: 'long', year: 'numeric' });

  let current = null;                       // kalender yang sedang terbuka (hanya satu pada satu waktu)

  function DatePicker(trigger, opts = {}) {
    const now = new Date();
    const today = opts.today || iso(now.getFullYear(), now.getMonth(), now.getDate());
    let value = opts.value || '', min = opts.min || '', max = opts.max || '';
    let vy = 0, vm = 0;                     // bulan & tahun yang sedang ditampilkan
    let pop = null, host = null, isOpen = false;

    const inRange = s => (!min || s >= min) && (!max || s <= max);

    function paintTrigger() {
      trigger.innerHTML = `<span class="dp-text${value ? '' : ' is-ph'}">${value ? fmtShort(value) : (trigger.dataset.placeholder || 'Pilih tanggal')}</span>${ICON_CAL}`;
    }
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', 'false');
    paintTrigger();

    /* ----- Batas bulan/tahun yang boleh ditampilkan ----- */
    const ym = (y, m) => y * 12 + m;
    const minYm = () => { if (!min) return -Infinity; const p = parse(min); return ym(p.y, p.m); };
    const maxYm = () => { if (!max) return Infinity; const p = parse(max); return ym(p.y, p.m); };
    function clampView() {
      const v = Math.min(Math.max(ym(vy, vm), minYm()), maxYm());
      vy = Math.floor(v / 12); vm = v % 12;
    }

    /* ----- Tampilan ----- */
    function render(focusIso) {
      const first = new Date(vy, vm, 1), offset = first.getDay();
      const sel = value, tdy = today;
      const yMin = min ? parse(min).y : parse(tdy).y - 100;
      const yMax = max ? parse(max).y : parse(tdy).y + 10;
      const years = []; for (let y = Math.min(yMin, vy); y <= Math.max(yMax, vy); y++) years.push(y);

      const monthOk = m => ym(vy, m) >= minYm() && ym(vy, m) <= maxYm();
      const tabIso = focusIso || (sel && inRange(sel) && parse(sel).y === vy && parse(sel).m === vm ? sel
        : (parse(tdy).y === vy && parse(tdy).m === vm && inRange(tdy) ? tdy : ''));

      let cells = '', fallback = '';
      const days = [];
      for (let i = 0; i < 42; i++) {
        const dt = new Date(vy, vm, 1 - offset + i), s = iso(dt.getFullYear(), dt.getMonth(), dt.getDate());
        const out = dt.getMonth() !== vm, dis = !inRange(s);
        if (!fallback && !out && !dis) fallback = s;
        days.push({ s, out, dis, d: dt.getDate() });
      }
      const tab = tabIso && days.some(x => x.s === tabIso && !x.dis) ? tabIso : fallback;
      cells = days.map(x => {
        const cls = ['dp-d', x.out ? 'out' : '', x.s === tdy ? 'today' : '', x.s === sel ? 'sel' : ''].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" data-d="${x.s}" tabindex="${x.s === tab ? 0 : -1}" aria-label="${fmtLong(x.s)}"${x.s === sel ? ' aria-pressed="true"' : ''}${x.s === tdy ? ' aria-current="date"' : ''}${x.dis ? ' disabled' : ''}>${x.d}</button>`;
      }).join('');

      pop.innerHTML = `
        <div class="dp-head">
          <button type="button" class="dp-nav" data-nav="-1" aria-label="Bulan sebelumnya"${ym(vy, vm) - 1 < minYm() ? ' disabled' : ''}>${ICON_PREV}</button>
          <div class="dp-sel">
            <select data-sel="m" aria-label="Bulan">${BULAN.map((n, i) => `<option value="${i}"${i === vm ? ' selected' : ''}${monthOk(i) ? '' : ' disabled'}>${n}</option>`).join('')}</select>
            <select data-sel="y" aria-label="Tahun">${years.map(y => `<option value="${y}"${y === vy ? ' selected' : ''}>${y}</option>`).join('')}</select>
          </div>
          <button type="button" class="dp-nav" data-nav="1" aria-label="Bulan berikutnya"${ym(vy, vm) + 1 > maxYm() ? ' disabled' : ''}>${ICON_NEXT}</button>
        </div>
        <div class="dp-week">${HARI.map(([l, n], i) => `<span class="w${i}" title="${n}" aria-label="${n}">${l}</span>`).join('')}</div>
        <div class="dp-grid">${cells}</div>
        <button type="button" class="dp-today" data-today${inRange(tdy) ? '' : ' disabled'}>Hari ini</button>`;
    }

    function position() {
      if (!pop) return;
      const r = trigger.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
      const vw = window.innerWidth, vh = window.innerHeight;
      const left = Math.min(Math.max(8, r.left), Math.max(8, vw - w - 8));
      let top = r.bottom + 6;
      if (top + h > vh - 8) { const up = r.top - h - 6; top = up >= 8 ? up : Math.max(8, vh - h - 8); }
      pop.style.left = left + 'px'; pop.style.top = top + 'px';
    }

    /* ----- Buka / tutup ----- */
    const onDocDown = e => { if (isOpen && !pop.contains(e.target) && !trigger.contains(e.target)) close(); };
    const onKey = e => {
      if (e.key === 'Escape' && isOpen) { e.preventDefault(); e.stopPropagation(); close(); trigger.focus(); }
    };
    const onCancel = e => { if (isOpen) e.preventDefault(); };      // Esc tidak ikut menutup dialog induk
    const onResize = () => position();
    const onScroll = e => { if (isOpen && !pop.contains(e.target)) position(); };
    const onDlgClose = () => close();

    function open() {
      if (isOpen) return;
      if (current && current !== api) current.close();
      const base = value || (inRange(today) ? today : (max && today > max ? max : min || today));
      const p = parse(base); vy = p.y; vm = p.m; clampView();

      pop = document.createElement('div');
      pop.className = 'dp-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Pilih tanggal');
      host = trigger.closest('dialog') || document.body;      // di dalam <dialog> agar tampil di atas modal
      host.appendChild(pop);
      render(value && inRange(value) ? value : '');
      isOpen = true; current = api;
      trigger.setAttribute('aria-expanded', 'true');
      position();

      pop.addEventListener('click', onPopClick);
      pop.addEventListener('change', onPopChange);
      pop.addEventListener('keydown', onGridKey);
      document.addEventListener('pointerdown', onDocDown, true);
      document.addEventListener('keydown', onKey, true);
      window.addEventListener('resize', onResize);
      document.addEventListener('scroll', onScroll, true);
      if (host.tagName === 'DIALOG') { host.addEventListener('cancel', onCancel); host.addEventListener('close', onDlgClose); }
      const f = pop.querySelector('.dp-d[tabindex="0"]'); if (f) f.focus({ preventScroll: true });
    }
    function close() {
      if (!isOpen) return;
      isOpen = false; if (current === api) current = null;
      trigger.setAttribute('aria-expanded', 'false');
      document.removeEventListener('pointerdown', onDocDown, true);
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('scroll', onScroll, true);
      if (host && host.tagName === 'DIALOG') { host.removeEventListener('cancel', onCancel); host.removeEventListener('close', onDlgClose); }
      if (pop) pop.remove();
      pop = null;
    }
    function choose(s) {
      if (!inRange(s)) return;
      value = s; paintTrigger(); close(); trigger.focus();
      if (opts.onChange) opts.onChange(s);
    }

    /* ----- Interaksi di dalam kalender ----- */
    function onPopClick(e) {
      const nav = e.target.closest('[data-nav]');
      if (nav && !nav.disabled) { const t = new Date(vy, vm + Number(nav.dataset.nav), 1); vy = t.getFullYear(); vm = t.getMonth(); render(); return; }
      const day = e.target.closest('[data-d]');
      if (day && !day.disabled) return choose(day.dataset.d);
      const td = e.target.closest('[data-today]');
      if (td && !td.disabled) choose(today);
    }
    function onPopChange(e) {
      const sel = e.target.closest('[data-sel]'); if (!sel) return;
      if (sel.dataset.sel === 'm') vm = Number(sel.value); else vy = Number(sel.value);
      clampView(); render();
      const s = pop.querySelector(`[data-sel="${sel.dataset.sel}"]`); if (s) s.focus();
    }
    function onGridKey(e) {
      const btn = e.target.closest('.dp-d'); if (!btn) return;
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      let next;
      if (step) { const p = parse(btn.dataset.d); next = iso(p.y, p.m, p.d + step); }
      else if (e.key === 'PageUp' || e.key === 'PageDown') { const p = parse(btn.dataset.d); next = iso(p.y, p.m + (e.key === 'PageUp' ? -1 : 1), p.d); }
      else return;
      e.preventDefault();
      if (min && next < min) next = min;
      if (max && next > max) next = max;
      const p = parse(next); vy = p.y; vm = p.m;
      render(next);
      const f = pop.querySelector(`.dp-d[data-d="${next}"]`); if (f) f.focus();
    }

    trigger.addEventListener('click', () => (isOpen ? close() : open()));
    trigger.addEventListener('keydown', e => { if (e.key === 'ArrowDown' && !isOpen) { e.preventDefault(); open(); } });

    const api = {
      el: trigger,
      get value() { return value; },
      set(s) { value = s || ''; paintTrigger(); },
      setMin(s) { min = s || ''; },
      setMax(s) { max = s || ''; },
      close,
    };
    return api;
  }

  window.DatePicker = DatePicker;
})();