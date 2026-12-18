# MI Muhammadiyah Waru — Website + CMS

Website resmi **MI Muhammadiyah Waru** (Baki, Sukoharjo) berbasis desain editorial
minimalis, lengkap dengan **dashboard pengelola konten** sehingga seluruh isi situs
dapat diubah tanpa menyentuh kode.

## Cara kerja

```
data/content.json  ──►  tools/build.py  ──►  dist/  ──►  GitHub Pages
        ▲                     (GitHub Actions, otomatis tiap push)
        │
   admin/ (dashboard)  ── commit atomik via GitHub Git Data API
```

- **Satu sumber kebenaran:** semua teks, berita, galeri, guru, staf, video, mading,
  kontak, visi-misi, dll. berada di `data/content.json`.
- **Generator:** `tools/build.py` (Python murni, tanpa dependensi) membangun 19 halaman
  statis + aset ke `dist/`.
- **Otomatis:** setiap push ke `main` memicu `.github/workflows/build.yml` yang
  membangun lalu menerbitkan `dist/` ke GitHub Pages (±1 menit).
- **Dashboard:** buka `https://<owner>.github.io/<repo>/admin/`, masuk dengan
  Personal Access Token (scope `repo`). Dari sana bisa tambah/ubah/hapus berita,
  galeri, guru, staf, video, mading, link, serta mengunggah gambar. Klik
  **Simpan & Terbitkan** untuk mengirim satu commit; situs terbangun ulang otomatis.

## Struktur repo

| Path | Isi |
|---|---|
| `data/content.json` | seluruh konten situs (diedit lewat dashboard) |
| `src/` | template shell, `styles.css`, `page.css`, `animations.js`, script |
| `tools/build.py` | generator situs statis |
| `admin/` | dashboard pengelola konten (HTML/CSS/JS murni) |
| `images/` | aset gambar sumber (unggah baru lewat dashboard masuk ke sini) |
| `.github/workflows/build.yml` | build + deploy ke GitHub Pages |
| `dist/` | hasil build (tidak di-commit; dibuat oleh Actions) |

## Menjalankan build lokal

```bash
python3 tools/build.py
python3 -m http.server 8000 --directory dist
# buka http://localhost:8000   (dashboard: http://localhost:8000/admin/)
```

## Catatan keamanan dashboard

Token GitHub hanya disimpan di `localStorage` browser Anda dan hanya dipakai untuk
mengirim commit ke repository ini. Gunakan token dengan scope `repo` saja, dan hapus
token bila perangkat dipakai bersama.

## Lisensi konten

Seluruh teks, foto, dan data milik MI Muhammadiyah Waru — www.mimwaru.sch.id
