# Portfolio Builder (gaya Canva)

Editor visual untuk membuat web portofolio. Buka `index.html` di browser (Chrome/Edge/Safari), susun halaman, lalu **Export HTML**.
Tidak perlu install apa pun. Pekerjaan tersimpan otomatis di browser; pakai **💾 Simpan** untuk backup file JSON.

## Alur kerja
1. **Tab Section** → klik template (Hero, Whitepaper, Dashboard, Proses, dst) untuk menambah section di bawah section aktif.
2. Geser & ubah ukuran elemen langsung di kanvas. Klik dua kali teks/tombol untuk mengetik.
3. **Tab Elemen** → tambah Teks, Tombol, Gambar, Bentuk, PDF, Dashboard embed.
4. **Tab Tema** → ganti preset/warna/font; semua elemen ikut berubah.
5. **👁 Preview** (Desktop/HP) → cek hasil asli. **⬇ Export HTML** → hasilnya satu file `index.html`.

## Memasang konten
- **Whitepaper PDF**: taruh file di folder `files/` di samping `index.html` hasil export, lalu isi lokasi (mis. `files/laporan.pdf`) di panel kanan elemen PDF.
- **Dashboard**: pilih elemen Dashboard embed → tempel URL embed.
  - Looker Studio: Share → Embed report. Power BI: File → Embed → Publish to web (publik!). Tableau Public: Share → URL embed.
- **Gambar**: elemen Gambar → Unggah (otomatis dikecilkan & ditanam di file).
- **Link tombol**: `#proyek` (menuju section bernama "Proyek"), `https://...`, atau `mailto:...`.

## Pintasan
Drag = geser · tarik titik = resize (Shift = rasio tetap) · Shift+klik = pilih banyak · Panah = geser (Shift = 10) · Alt saat drag = matikan snap
Ctrl+Z/Y undo/redo · Ctrl+D duplikat · Ctrl+C/V salin · Ctrl+G grup · Delete hapus

## Di HP
Situs hasil export otomatis jadi satu kolom (urut dari atas ke bawah). Elemen yang satu kartu dikelompokkan (**Grup**) agar urutannya benar. Bentuk dekoratif disembunyikan di HP; centang "Sembunyikan di layar HP" untuk elemen lain yang tidak perlu.

## Upload
Upload `index.html` (+ folder `files/`) ke GitHub Pages, Netlify, atau Vercel.

## Animasi & transisi (Vue 3)
Situs hasil export memakai **Vue 3** (dimuat dari CDN jsDelivr) untuk:
- **Intro** saat dibuka (tirai membuka / memudar) — nama situs dari kolom judul.
- **Animasi muncul saat di-scroll**, berurutan (stagger): naik, turun, kiri, kanan, zoom, fade, blur.
- Navbar menempel di atas + **menyorot section yang sedang dibaca**, progress bar scroll, tombol kembali ke atas, efek hover tombol & gambar.
- Hormati pengaturan "reduce motion" di perangkat pengunjung.

Atur di **tab Tema → Animasi & transisi** (global), atau per elemen di panel kanan (**Animasi** & **Tunda**). Klik **▶ Lihat animasinya** / **Preview → ↻ Ulang animasi** untuk melihat hasilnya.
Jika CDN Vue gagal dimuat, situs otomatis tampil biasa tanpa animasi (konten tidak akan hilang).
Next.js tidak dipakai agar hasil export tetap satu file statis tanpa proses build.

---

## Yang baru di versi ini

- **Template awal (✨ Template)**: 4 starter siap pakai: Midnight Bento, Cream Editorial, Sunrise Studio, Analyst Klasik. Muncul otomatis saat pertama dibuka.
- **11 tema warna** (Midnight Lime, Violet Night, Cream Editorial, Putih Bersih, Sunrise, Laut, Hutan, dll) + 10 pilihan font. Font judul bisa dipisah dari font isi (tab Tema).
- **12 section baru**: navbar pill, hero 2 dan 3, statistik, bento, proyek (2 gaya), pengalaman, skill, testimoni, CTA, footer. Ada filter kategori di panel kiri.
- **Efek shape**: gradasi, glow (blur), kaca (glass), bayangan.
- **Urutan di HP**: kolom "Urutan di HP" di panel elemen untuk mengatur urutan tampil di layar kecil.
- Header baru: menu Berkas (simpan/buka JSON), Pratinjau, Export situs, panduan singkat (tombol ?).

Catatan: font dimuat dari Google Fonts dan animasi memakai Vue CDN, jadi butuh internet saat membuka situs hasil export.
