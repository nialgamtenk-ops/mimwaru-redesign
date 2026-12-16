# MI Muhammadiyah Waru — Website Redesign

Redesign website resmi **MI Muhammadiyah Waru** (Baki, Sukoharjo, Jawa Tengah) dengan
desain editorial minimalis. Seluruh konten dan **semua halaman menu** dimigrasikan dari
`mimwaru.sch.id` menjadi situs statis yang berdiri sendiri — tidak ada lagi link yang
melempar pengunjung kembali ke web lama.

## Halaman (19)

| Berkas | Isi |
|---|---|
| `index.html` | Beranda: hero carousel, jam WIB live, news ticker, sambutan, visi-misi, profil, program, berita, galeri, PPDB, kontak |
| `berita.html` | Daftar 4 berita |
| `berita-ceria-pandu-athfal-2026.html` | Artikel CERIA PANDU ATHFAL 2026 (02 Sep 2026) |
| `berita-penanggulangan-bullying.html` | Artikel Penanggulangan Bullying (12 Jan 2023) |
| `berita-ekstrakulikuler-penting.html` | Artikel Mengapa Ekstrakulikuler Itu Penting? (12 Jan 2023) |
| `berita-kurikulum-merdeka.html` | Artikel Metode Pembelajaran Kurikulum Merdeka (12 Jan 2023) |
| `struktur-organisasi.html` | Bagan struktur organisasi (03 Mei 2023) |
| `sarana-prasarana.html` | 8 fasilitas: Perpustakaan, UKS, Mushola, ANBK, Parkiran Motor/Sepeda, Panggung, Pos Jaga |
| `kalender-akademik.html` | 12 grid bulan kalender 2026 |
| `data.html` | Pusat data: hub ke Guru, Staf, Siswa, Kelas, Alumni |
| `guru.html` | 7 guru beserta foto asli |
| `staf.html` | 5 staf tenaga kependidikan |
| `siswa.html` | Data siswa (lihat catatan verifikasi) |
| `kelas.html` | Data kelas & wali kelas (lihat catatan verifikasi) |
| `alumni.html` | Data alumni |
| `link-akademik.html` | Tautan layanan akademik |
| `mading.html` | 3 majalah dinding karya siswa |
| `galeri-foto.html` | 8 album / 10 foto + lightbox |
| `galeri-video.html` | 4 video YouTube (embed `youtube-nocookie`) |

## Teknologi

- HTML5 + CSS3 + Vanilla JavaScript — tanpa framework dan tanpa tahap build
- **GSAP 3.12.5 + ScrollTrigger** via CDN untuk animasi (`animations.js`); mengikuti
  preferensi *reduced motion*, dan konten tetap tampil bila CDN gagal
- `styles.css` — desain utama (dipakai semua halaman)
- `page.css` — komponen sub-halaman (artikel, tabel, kartu, kalender, lightbox)
- 28 aset gambar disimpan lokal di `images/`, tidak bergantung server luar

## Cara Menjalankan Lokal

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

## Deploy

Sudah tayang di GitHub Pages dari branch `main` (root `/`). Setiap push akan
membangun ulang situs dalam ±1 menit.

## Catatan Verifikasi Data

Beberapa halaman di web sumber memuat **data contoh bawaan template**, bukan data riil.
Semuanya dipindahkan apa adanya dan diberi penanda di dalam halaman agar tidak
disalahartikan sebagai data resmi:

- **Siswa** — hanya 3 entri (jelas bukan jumlah riil sebuah MI).
- **Kelas** — memakai penomoran VII/VIII/IX (jenjang SMP/MTs) plus kolom "Jurusan",
  padahal MI adalah jenjang 1–6. Sumber menyebut 12 entri namun hanya menampilkan 10.
- **Sarana Prasarana** — kedelapan halaman sumber kosong (placeholder `no-image`),
  sehingga digabung menjadi satu halaman ringkas.
- **Kalender Akademik** — 12 grid bulan tanpa satu pun agenda terisi.
- **Link Akademik** — 8 dari 12 tautan tidak dipakai: 2 mengarah ke `localhost`,
  6 mengarah ke layanan Pemprov DKI Jakarta (madrasah ini berada di Jawa Tengah).
  Hanya 4 tautan nasional yang relevan yang dijadikan tombol aktif.
- **Mading** — kolom penulis terisi alamat email admin template, bukan nama siswa.

## Lisensi Konten

Seluruh teks, foto, dan data milik MI Muhammadiyah Waru — www.mimwaru.sch.id
