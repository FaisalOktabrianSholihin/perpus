/* ===== Form Tambah Buku (modal) =====
   Dibuka oleh tombol #btnAdd di koleksi.
   Saat disimpan:
   1) buku ditambahkan ke localStorage ("rakku.buku.baru"), dan
   2) event "buku:tambah" dikirim ke document, dengan data buku di event.detail.
      Sambungkan ke daftar buku Anda di koleksi.js dengan:
        document.addEventListener("buku:tambah", (e) => { console.log(e.detail); });
*/
(function () {
  const dlg = document.getElementById("modalBuku");
  const form = document.getElementById("formBuku");
  const btnAdd = document.getElementById("btnAdd");
  if (!dlg || !form || !btnAdd) return;

  const STORE_KEY = "rakku.buku.baru";
  const MAX_COVER_BYTES = 2 * 1024 * 1024;
  const $ = (id) => document.getElementById(id);

  const f = {
    judul: $("fJudul"),
    penulis: $("fPenulis"),
    kategori: $("fKategori"),
    status: $("fStatus"),
    qty: $("fQty"),
    penerbit: $("fPenerbit"),
    tahun: $("fTahun"),
    isbn: $("fIsbn"),
    halaman: $("fHalaman"),
    catatan: $("fCatatan"),
    favorit: $("fFavorit"),
    cover: $("fCover"),
  };
  const preview = $("mbPreview");
  const placeholder = $("mbPlaceholder");
  const btnRemove = $("mbRemove");
  let coverData = "";
  let editing = null;   // judul buku yang sedang diedit (null = mode Tambah)

  /* ---------- Error per kolom ---------- */
  function setError(key, msg) {
    const el = $("err-" + key);
    if (el) el.textContent = msg || "";
    const input = f[key];
    const wrap = input && input.closest(".mb-field, .mb-cover");
    if (wrap) wrap.classList.toggle("is-invalid", !!msg);
  }

  function clearErrors() {
    Object.keys(f).forEach((k) => setError(k, ""));
  }

  /* ---------- Validasi ---------- */
  function validate() {
    clearErrors();
    const errors = {};
    const thisYear = new Date().getFullYear();

    if (!f.judul.value.trim()) errors.judul = "Judul buku wajib diisi.";
    if (f.judul.value.trim() && RakKuData.titleExists(f.judul.value.trim(), editing)) {
      errors.judul = editing ? "Judul ini sudah ada di koleksi." : "Judul ini sudah ada. Untuk menambah stok, ubah Qty lewat menu Edit buku.";
    }
    if (!f.penulis.value.trim()) errors.penulis = "Nama penulis wajib diisi.";
    if (!f.kategori.value) errors.kategori = "Pilih salah satu kategori.";

    const q = Number(f.qty.value);
    if (f.qty.value === "" || !Number.isInteger(q) || q < 1 || q > RakKuData.MAX_QTY) {
      errors.qty = "Isi angka bulat 1 – " + RakKuData.MAX_QTY.toLocaleString("id-ID") + ".";
    } else if (editing) {
      const st = RakKuData.bookStock(editing);
      if (st && q < st.out) errors.qty = "Tidak boleh kurang dari buku yang sedang dipinjam (" + st.out + ").";
    }

    if (f.tahun.value !== "") {
      const t = Number(f.tahun.value);
      if (!Number.isInteger(t) || t < 1000 || t > thisYear + 1) {
        errors.tahun = "Tahun tidak valid (1000 – " + (thisYear + 1) + ").";
      }
    }
    if (f.halaman.value !== "") {
      const h = Number(f.halaman.value);
      if (!Number.isInteger(h) || h < 1 || h > 10000) errors.halaman = "Isi angka 1 – 10000.";
    }
    if (f.isbn.value.trim() && !/^[0-9Xx-]{10,17}$/.test(f.isbn.value.trim())) {
      errors.isbn = "ISBN berisi 10–13 angka (boleh pakai tanda -).";
    }

    const keys = Object.keys(errors);
    keys.forEach((k) => setError(k, errors[k]));
    if (keys.length) {
      const first = f[keys[0]];
      if (first) first.focus();
      return false;
    }
    return true;
  }

  /* ---------- Sampul ---------- */
  function showCover(src) {
    coverData = src || "";
    const has = !!coverData;
    preview.hidden = !has;
    if (has) preview.src = coverData;
    else preview.removeAttribute("src");
    placeholder.hidden = has;
    btnRemove.hidden = !has;
  }

  // Perkecil gambar agar muat di penyimpanan browser
  function shrink(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const maxH = 480;
          const scale = Math.min(1, maxH / img.height);
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.85));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  f.cover.addEventListener("change", async () => {
    setError("cover", "");
    const file = f.cover.files && f.cover.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("cover", "File harus berupa gambar (JPG/PNG).");
      f.cover.value = "";
      return;
    }
    if (file.size > MAX_COVER_BYTES) {
      setError("cover", "Ukuran gambar maksimal 2 MB.");
      f.cover.value = "";
      return;
    }
    try {
      showCover(await shrink(file));
    } catch (e) {
      setError("cover", "Gambar tidak bisa dibaca, coba file lain.");
    }
  });

  btnRemove.addEventListener("click", () => {
    f.cover.value = "";
    showCover("");
  });

  /* ---------- Buka / tutup ---------- */
  function resetForm() {
    form.reset();
    clearErrors();
    showCover("");
  }

  function setMode(edit) {
    $("mbTitle").textContent = edit ? "Edit Buku" : "Tambah Buku";
    dlg.querySelector(".mb-head-text p").textContent = edit
      ? "Ubah detail buku, lalu simpan perubahannya."
      : "Isi detail buku yang ingin kamu tambahkan ke koleksi.";
    dlg.querySelector(".mb-btn.primary").innerHTML = edit
      ? '<i class="fa-solid fa-check"></i> Simpan Perubahan'
      : '<i class="fa-solid fa-check"></i> Simpan Buku';
  }

  function openForm() {
    editing = null;
    f.judul.disabled = f.status.disabled = false;
    $("hint-qty").textContent = "Jumlah eksemplar buku ini.";
    setMode(false);
    resetForm();
    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "");
    f.judul.focus();
  }

  /* Mode edit: dipanggil dari menu titik tiga (koleksi.js) */
  function editBook(title) {
    const b = RakKuData.getBook(title);
    if (!b) return;
    editing = b.judul;
    resetForm();
    setMode(true);
    f.judul.value = b.judul || "";
    f.penulis.value = b.penulis || "";
    f.kategori.value = b.kategori || "";
    f.status.value = b.status === "Dibaca" ? "Dibaca" : "Tersedia";
    f.qty.value = b.qty || 1;
    const st = RakKuData.bookStock(b.judul);
    $("hint-qty").textContent = st && st.out ? st.out + " sedang dipinjam, sisa stok " + st.stok + "." : "Jumlah eksemplar buku ini.";
    f.penerbit.value = b.penerbit || "";
    f.tahun.value = b.tahun || "";
    f.isbn.value = b.isbn || "";
    f.halaman.value = b.halaman || "";
    f.catatan.value = b.catatan || "";
    f.favorit.checked = !!b.favorit;
    showCover(b.cover || "");
    // buku yang sedang dipinjam: judul dikunci (peminjaman terhubung lewat judul)
    const loaned = RakKuData.loans().some((l) => RakKuData.norm(l.judul) === RakKuData.norm(b.judul));
    f.judul.disabled = loaned;
    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "");
    (loaned ? f.penulis : f.judul).focus();
  }

  function closeForm() {
    if (typeof dlg.close === "function") dlg.close();
    else dlg.removeAttribute("open");
  }

  btnAdd.addEventListener("click", openForm);
  $("mbClose").addEventListener("click", closeForm);
  $("mbCancel").addEventListener("click", closeForm);
  // klik di luar kotak = tutup
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) closeForm();
  });

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(text) {
    let el = document.getElementById("mbToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "mbToast";
      el.className = "mb-toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-show"), 2800);
  }

  /* ---------- Simpan ---------- */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) return;

    const kategori = f.kategori.value;
    if (editing) {
      const data = {
        judul: f.judul.value.trim(),
        penulis: f.penulis.value.trim(),
        kategori: kategori,
        kategoriSlug: kategori.toLowerCase().replace(/\s+/g, "-"),
        status: f.status.value,
        qty: Number(f.qty.value),
        penerbit: f.penerbit.value.trim(),
        tahun: f.tahun.value ? Number(f.tahun.value) : null,
        isbn: f.isbn.value.trim(),
        halaman: f.halaman.value ? Number(f.halaman.value) : null,
        catatan: f.catatan.value.trim(),
        favorit: f.favorit.checked,
        cover: coverData,
      };
      RakKuData.updateBook(editing, data);
      editing = null;
      document.dispatchEvent(new CustomEvent("buku:ubah", { detail: data }));
      closeForm();
      toast("Buku “" + data.judul + "” berhasil diperbarui.");
      return;
    }
    const buku = {
      id: Date.now(),
      judul: f.judul.value.trim(),
      penulis: f.penulis.value.trim(),
      kategori: kategori,
      kategoriSlug: kategori.toLowerCase().replace(/\s+/g, "-"),
      status: f.status.value,
      qty: Number(f.qty.value),
      penerbit: f.penerbit.value.trim(),
      tahun: f.tahun.value ? Number(f.tahun.value) : null,
      isbn: f.isbn.value.trim(),
      halaman: f.halaman.value ? Number(f.halaman.value) : null,
      catatan: f.catatan.value.trim(),
      favorit: f.favorit.checked,
      cover: coverData,
      ditambahkan: new Date().toISOString(),
    };

    try {
      const list = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
      list.push(buku);
      localStorage.setItem(STORE_KEY, JSON.stringify(list));
    } catch (err) {
      /* penyimpanan penuh / diblokir: lanjut, event tetap dikirim */
    }

    document.dispatchEvent(new CustomEvent("buku:tambah", { detail: buku }));
    closeForm();
    toast("Buku “" + buku.judul + "” berhasil ditambahkan.");
  });

  window.TambahBuku = { edit: editBook, toast: toast };
})();