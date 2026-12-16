# MI Muhammadiyah Waru — Website Redesign

Redesign modern website resmi **MI Muhammadiyah Waru** (Baki, Sukoharjo, Jawa Tengah)
dengan identitas visual hijau zamrud & emas, konten asli dari mimwaru.sch.id.

## Fitur
- Desain editorial minimalis dengan tipografi Manrope + DM Sans dan foto asli sekolah
- GSAP + ScrollTrigger untuk intro hero, reveal saat scroll, dan parallax ringan (mengikuti preferensi reduced motion)
- Hero carousel, jam WIB live, news ticker, dan dropdown menu desktop/mobile
- Sambutan Kepala Madrasah (foto & teks asli), Visi & Misi, Profil Singkat (NPSN 30104429)
- Program Unggulan, Berita, Galeri foto asli, informasi PPDB dan kontak
- Responsive untuk desktop, tablet, dan mobile
- Tanpa angka statistik atau jadwal/kuota PPDB yang belum terverifikasi

## Teknologi
- HTML5 + CSS3 + Vanilla JavaScript (single page, tanpa framework build)
- GSAP + ScrollTrigger via CDN; bila CDN gagal, konten dan interaksi utama tetap berjalan
- Semua aset (foto & logo) tersimpan lokal di folder `images/`

## Cara Menjalankan Lokal
Buka file `index.html` langsung di browser, atau jalankan server lokal:
```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Deploy
Website statis ini siap deploy ke GitHub Pages, Netlify, atau Vercel.

---
© 2026 MI Muhammadiyah Waru — www.mimwaru.sch.id
