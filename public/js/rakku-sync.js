/* ===== Sinkronisasi localStorage <-> database SQLite (Laravel) =====
   Semua script halaman tetap memakai localStorage seperti biasa.
   File ini (dimuat paling awal di <head>) melakukan dua hal:
   1) Saat halaman dibuka: isi localStorage dengan data dari database (window.__RAKKU_STATE__).
   2) Setiap localStorage.setItem / removeItem untuk kunci "rakku.*" atau "rakku:*"
      dikirim ke server (POST /api/storage) sehingga tersimpan permanen di SQLite.
   Bila pengiriman gagal (mis. halaman keburu ditutup), kunci ditandai "pending"
   dan dikirim ulang saat halaman berikutnya dibuka. */
(function () {
  'use strict';
  var ENDPOINT = '/api/storage';
  var PENDING_KEY = '__rakku_pending';
  var ls;
  try { ls = window.localStorage; } catch (e) { return; }

  var proto = Storage.prototype;
  var _get = proto.getItem, _set = proto.setItem, _remove = proto.removeItem, _clear = proto.clear;
  var meta = document.querySelector('meta[name="csrf-token"]');
  var token = meta ? meta.getAttribute('content') : '';
  var seq = 0;

  var isSynced = function (key) { return typeof key === 'string' && /^rakku[.:]/.test(key); };

  function readPending() {
    try { var v = JSON.parse(_get.call(ls, PENDING_KEY)); return v && typeof v === 'object' ? v : {}; }
    catch (e) { return {}; }
  }
  function writePending(p) {
    try { Object.keys(p).length ? _set.call(ls, PENDING_KEY, JSON.stringify(p)) : _remove.call(ls, PENDING_KEY); }
    catch (e) { /* abaikan */ }
  }

  function send(key, value) {
    var id = Date.now() + '-' + (++seq);
    var p = readPending(); p[key] = id; writePending(p);
    var body = JSON.stringify({ key: key, value: value });
    fetch(ENDPOINT, {
      method: 'POST',
      credentials: 'same-origin',
      keepalive: body.length < 60000,          // batas keepalive browser ~64KB
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-CSRF-TOKEN': token
      },
      body: body
    }).then(function (res) {
      if (res.status === 401 || res.status === 419) { location.href = '/login'; return; }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var cur = readPending();
      if (cur[key] === id) { delete cur[key]; writePending(cur); }
    }).catch(function (err) {
      console.warn('[RakKu] Gagal menyimpan "' + key + '" ke database, akan dicoba lagi.', err);
    });
  }

  /* ---------- 1) Muat data dari server ---------- */
  var state = window.__RAKKU_STATE__ || {};
  var pending = readPending();

  // Perubahan yang belum terkirim lebih baru daripada data server -> kirim ulang
  Object.keys(pending).forEach(function (key) {
    var local = _get.call(ls, key);
    state[key] = local;
    send(key, local);
  });

  // Hapus data lokal lama yang tidak ada di database
  for (var i = ls.length - 1; i >= 0; i--) {
    var k = ls.key(i);
    if (isSynced(k) && !Object.prototype.hasOwnProperty.call(state, k)) _remove.call(ls, k);
  }
  // Tulis data database ke localStorage
  Object.keys(state).forEach(function (key) {
    if (!isSynced(key)) return;
    try { state[key] == null ? _remove.call(ls, key) : _set.call(ls, key, String(state[key])); }
    catch (e) { console.warn('[RakKu] Data "' + key + '" terlalu besar untuk localStorage.', e); }
  });

  /* ---------- 2) Teruskan setiap perubahan ke server ---------- */
  proto.setItem = function (key, value) {
    _set.call(this, key, value);                 // bila gagal (kuota penuh) error diteruskan seperti biasa
    if (this === ls && isSynced(String(key))) send(String(key), String(value));
  };
  proto.removeItem = function (key) {
    _remove.call(this, key);
    if (this === ls && isSynced(String(key))) send(String(key), null);
  };
  proto.clear = function () {
    if (this === ls) {
      for (var j = 0; j < ls.length; j++) { var key = ls.key(j); if (isSynced(key)) send(key, null); }
    }
    _clear.call(this);
  };
})();
