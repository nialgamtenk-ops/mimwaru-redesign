# -*- coding: utf-8 -*-
"""Generator situs statis MI Muhammadiyah Waru.

Membaca data/content.json + template di src/, lalu membangun seluruh halaman
ke dist/. Dijalankan otomatis oleh GitHub Actions setiap ada perubahan konten.
"""
import calendar
import json
import os
import re
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # root repo
SRC = os.path.join(ROOT, "src")
DATA = os.path.join(ROOT, "data", "content.json")
DIST = os.path.join(ROOT, "dist")

C = json.load(open(DATA, encoding="utf-8"))
SITE, K = C["site"], C["kontak"]

EFEK = C.get("efek", {})
DW = " data-words" if EFEK.get("word_reveal") else ""
STACK = EFEK.get("stacked_cards", False)
COUNTUP = EFEK.get("count_up", False)


STYLES = open(os.path.join(SRC, "styles.css"), encoding="utf-8").read()
PAGECSS = open(os.path.join(SRC, "page.css"), encoding="utf-8").read()
SCRIPTS = open(os.path.join(SRC, "scripts.html"), encoding="utf-8").read()
import hashlib
def _av(n):
    with open(os.path.join(SRC, n), "rb") as f:
        return hashlib.md5(f.read()).hexdigest()[:8]
VCSS, VPCSS, VJS = _av("styles.css"), _av("page.css"), _av("animations.js")
SCRIPTS = SCRIPTS.replace('src="animations.js"', 'src="animations.js?v=%s"' % VJS)

SHELL_TOP = (open(os.path.join(SRC, "shell_top.html"), encoding="utf-8").read()
             .replace("{{ALAMAT_SINGKAT}}", K["alamat_singkat"])
             .replace("{{EMAIL}}", K["email"]))
if EFEK.get("marquee"):
    SHELL_TOP = SHELL_TOP.replace('<div class="ticker-track">', '<div class="ticker-track fx-marquee">')
SHELL_FOOT = (open(os.path.join(SRC, "shell_footer.html"), encoding="utf-8").read()
              .replace("{{ALAMAT_LENGKAP}}", K["alamat_lengkap"])
              .replace("{{EMAIL}}", K["email"])
              .replace("{{JAM_KERJA}}", K["jam_kerja"])
              .replace("{{TAHUN}}", SITE["tahun"])
              .replace("{{NPSN}}", SITE["npsn"])
              .replace("{{DOMAIN}}", SITE["domain"]))

BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni",
         "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
HARI = ["Mg", "Sn", "Sl", "Rb", "Km", "Jm", "Sb"]

IC = {
 "book": '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
 "cap": '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>',
 "clock": '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
 "pin": '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
 "users": '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
 "cross": '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
 "mosque": '<path d="M4 21V10l8-6 8 6v11"/><path d="M10 21v-5a2 2 0 0 1 4 0v5"/>',
 "monitor": '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
 "motor": '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M9 17h6l-2.5-7H8M15 6h3.5l1 5"/>',
 "bike": '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M9 17l3-6h5l1.5 6M14 6h3"/>',
 "mic": '<rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>',
 "shield": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
 "ext": '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/>',
 "back": '<path d="M19 12H5M12 19l-7-7 7-7"/>',
 "news": '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0V8h2"/><path d="M10 8h8M10 12h8M10 16h5"/>',
 "play": '<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4V8z"/>',
 "cal": '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 "img": '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
 "grid": '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
}
CAL_SVG = '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'
ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
DATE_SVG = f'<svg viewBox="0 0 24 24" fill="none" stroke-width="2">{CAL_SVG}</svg>'


def icon(name, sw="1.8"):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{sw}">{IC[name]}</svg>'


def esc(s):
    return (s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))


# ------------------------------------------------------------ link rewriting
LOCAL_ANCHOR_OK = {"index.html"}


def sub_shell(top, foot):
    """Versi shell untuk sub-halaman: anchor -> index.html#anchor."""
    def anchor(m):
        t = m.group(1)
        if not t or t.startswith("/"):
            return m.group(0)
        return f'href="index.html#{t}"'
    top = re.sub(r'href="#([^"]*)"', anchor, top)
    foot = re.sub(r'href="#([^"]*)"', anchor, foot)
    return top, foot


SUB_TOP, SUB_FOOT = sub_shell(SHELL_TOP, SHELL_FOOT)

FONT = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
        '<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&'
        'family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">')


def head(title, desc):
    return f"""<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<meta name="description" content="{desc}">
{FONT}
<link rel="icon" type="image/webp" href="images/logo.webp">
<link rel="stylesheet" href="styles.css?v={VCSS}">
<link rel="stylesheet" href="page.css?v={VPCSS}">
</head>
<body>
"""


def page(slug, title, desc, body, sub=True, extra=""):
    if DW:
        body = body.replace("<h2>", "<h2" + DW + ">")
        if sub:
            body = body.replace("<h1>", "<h1" + DW + ">")
    top, foot = (SUB_TOP, SUB_FOOT) if sub else (SHELL_TOP, SHELL_FOOT)
    html = head(title, desc) + top + "\n" + body + "\n" + foot + "\n" + SCRIPTS + extra + "\n</body>\n</html>\n"
    out = os.path.join(DIST, slug)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, "w", encoding="utf-8").write(html)
    return slug


def pagehead(kicker, h1, intro, crumbs):
    c = ['<nav class="crumbs">']
    for i, (label, href) in enumerate(crumbs):
        if i:
            c.append('<span class="sep">/</span>')
        c.append(f'<a href="{href}">{label}</a>' if href else f"<span>{label}</span>")
    c.append("</nav>")
    return f"""<section class="page-head">
  <div class="container">
    {''.join(c)}
    <div class="kicker">{kicker}</div>
    <h1>{h1}</h1>
    <p>{intro}</p>
  </div>
</section>

<main class="page-body">
  <div class="container">
"""


PAGE_FOOT = """  </div>
</main>
"""
HOME = ("Beranda", "index.html")

GRADS = ["linear-gradient(140deg,#d9a441,#b07d1e)", "linear-gradient(140deg,#10b981,#047857)",
         "linear-gradient(140deg,#065f46,#052e22)", "linear-gradient(140deg,#047857,#064e3b)"]
THUMB_IC = ["shield", "clock", "book", "cap"]


# =============================================================== INDEX
def build_index():
    h, hero, nl, sm, vm, pf, pg, pp = (C[k2] for k2 in
        ("hero", "hero", "nilai", "sambutan", "visi_misi", "profil", "program", "ppdb"))

    act = ' class="active"'
    slides = "".join(
        '        <img src="%s" alt="Kegiatan di %s"%s>\n' % (s, SITE["nama"], act if i == 0 else "")
        for i, s in enumerate(hero["slides"]))

    nilai = "".join(
        f'      <div class="stat"><span class="stat-index">{v["index"]}</span>'
        f'<div class="num">{v["num"]}</div><div class="lbl">{v["desc"]}</div></div>\n'
        for v in nl)

    paras = "".join(f"        <p>{p}</p>\n" for p in sm["paragraf"])

    misi = "".join(f"          <li>{m}</li>\n" for m in vm["misi"])

    points = "".join(
        f"""          <li>
            <span class="ic">{icon(pt["icon"])}</span>
            <div><b>{pt["judul"]}</b><span>{pt["desc"]}</span></div>
          </li>
""" for pt in pf["points"])

    tabel = "".join(f"          <tr><th>{k2}</th><td>{v}</td></tr>\n" for k2, v in pf["tabel"])

    if STACK:
        progs = "".join(
            f"""      <article class="prog-card" style="--i:{i}">
        <span class="prog-ic">{icon(it["icon"])}</span>
        <span class="prog-no">0{i+1} / PROGRAM</span>
        <h3>{it["judul"]}</h3>
        <p>{it["desc"]}</p>
      </article>
""" for i, it in enumerate(pg["items"]))
    else:
        progs = "".join(
            f"""      <article class="prog-card reveal">
        <span class="prog-ic">{icon(it["icon"])}</span>
        <h3>{it["judul"]}</h3>
        <p>{it["desc"]}</p>
      </article>
""" for it in pg["items"])

    news = []
    for i, b in enumerate(C["berita"][:4]):
        thumb = (f'          <img src="{b["gambar"]}" alt="{esc(b["judul"])}">'
                 if b["gambar"] else
                 f'          <div class="thumb-icon" style="background:{GRADS[i % 4]}">'
                 f'<svg viewBox="0 0 24 24" fill="none" stroke="#fef3c7" stroke-width="1.6">{IC[THUMB_IC[i % 4]]}</svg></div>')
        news.append(f"""      <article class="news-card reveal">
        <div class="news-thumb">
          <span class="tag">{b["tag"]}</span>
{thumb}
        </div>
        <div class="news-body">
          <span class="news-date">{DATE_SVG} {b["tanggal_panjang"]}</span>
          <h3>{esc(b["judul"])}</h3>
          <p>{esc(b["ringkasan"])}</p>
          <a href="{b["slug"]}" class="news-link">Baca Selengkapnya {ARROW}</a>
        </div>
      </article>""")

    gal = []
    for a in C["galeri"][:6]:
        n = len(a["foto"])
        gal.append(f"""      <div class="gal-item reveal">
        <span class="count">{n} Foto</span>
        <img src="{a["foto"][0]["src"]}" alt="{esc(a["judul"])}">
        <div class="overlay"><h3>{esc(a["judul"])}</h3><span>{a["kategori"]}</span></div>
      </div>""")

    def num(v):
        return f'<span class="countup" data-target="{v}">{v}</span>' if COUNTUP else str(v)
    angka_items = "".join(
        f'      <div><div class="num">{num(v)}</div><div class="lbl">{l}</div></div>\n'
        for v, l in [(len(C["guru"]), "Guru &amp; Pendidik"),
                     (len(C["staf"]), "Tenaga Kependidikan"),
                     (len(C["kelas"]), "Rombongan Belajar"),
                     (len(C["galeri"]), "Album Kegiatan")])

    body = f"""
<!-- ===== HERO ===== -->
<section class="hero pattern" id="beranda">
  <div class="container">
    <div>
      <span class="hero-badge"><span class="dot"></span> {hero["badge"]}</span>
      <h1>{hero["judul"]}</h1>
      <p class="lead">{hero["lead"]}</p>
      <div class="hero-cta">
        <a href="#ppdb" class="btn btn-gold">Info Pendaftaran
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </a>
        <a href="#program" class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,.5)">Jelajahi Program</a>
      </div>
      <div class="hero-mini">
        <span class="hero-mini-line"></span>
        <span>{hero["mini_kiri"]} <span class="mini-separator">·</span> {hero["mini_kanan"]}</span>
      </div>
    </div>
    <div class="hero-art">
      <div class="carousel" id="carousel">
{slides}        <div class="carousel-caption">{hero["caption"]}</div>
        <div class="carousel-dots" id="carouselDots"></div>
      </div>
      <div class="float-chip chip-1">
        <span class="ic" style="background:var(--green-100);color:var(--green-700)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">{IC["book"]}</svg>
        </span>
        <span>{hero["chip1_judul"]}<small>{hero["chip1_sub"]}</small></span>
      </div>
      <div class="float-chip chip-2">
        <span class="ic" style="background:#fef3c7;color:var(--gold)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
        </span>
        <span>{hero["chip2_judul"]}<small>{hero["chip2_sub"]}</small></span>
      </div>
    </div>
  </div>
</section>

<!-- ===== NILAI MADRASAH ===== -->
<div class="stats" aria-label="Nilai pendidikan madrasah">
  <div class="container">
    <div class="stats-grid reveal">
{nilai}    </div>
  </div>
</div>

<!-- ===== MADRASAH DALAM ANGKA ===== -->
<div class="angka">
  <div class="container">
    <div class="angka-head">
      <span class="eyebrow">Data Singkat</span>
      <h2>Madrasah dalam Angka</h2>
    </div>
    <div class="angka-grid">
{angka_items}    </div>
  </div>
</div>

<!-- ===== SAMBUTAN ===== -->
<section id="sambutan">
  <div class="container">
    <div class="sambutan-grid">
      <div class="sambutan-photo reveal">
        <div class="frame">
          <img src="{sm["foto"]}" alt="{sm["nama"]} — {sm["jabatan"]} {SITE["nama"]}">
        </div>
        <div class="sambutan-name">
          <b>{sm["nama"]}</b>
          <span>{sm["jabatan"]}</span>
        </div>
      </div>
      <div class="sambutan-text reveal">
        <span class="kicker">Sambutan Kepala Madrasah</span>
        <blockquote>{sm["quote"]}</blockquote>
{paras}        <div class="sambutan-sign">
          <span class="sig">{sm["ttd_nama"]}</span>
          <small><b>{sm["nama"]}</b><br>{sm["ttd_jabatan"]}</small>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ===== VISI & MISI ===== -->
<section class="visi-misi pattern-dark" id="visi-misi">
  <div class="container">
    <div class="sec-head center reveal">
      <span class="kicker">{vm["head_kicker"]}</span>
      <h2>{vm["head_judul"]}</h2>
      <p>{vm["head_teks"]}</p>
    </div>
    <div class="vm-grid">
      <div class="visi-card reveal">
        <span class="kicker">Visi</span>
        <p>{vm["visi"]}</p>
      </div>
      <div class="misi-card reveal">
        <span class="kicker">Misi</span>
        <ol>
{misi}        </ol>
      </div>
    </div>
  </div>
</section>

<!-- ===== PROFIL SINGKAT ===== -->
<section id="profil">
  <div class="container">
    <div class="profil-grid">
      <div class="reveal">
        <span class="kicker">Profil Singkat</span>
        <h2 class="serif" style="font-size:clamp(1.9rem,3.6vw,2.7rem);color:var(--green-900);line-height:1.2;margin-bottom:.9rem">Identitas Satuan Pendidikan</h2>
        <p style="color:var(--muted)">{pf["intro"]}</p>
        <ul class="profil-points">
{points}        </ul>
      </div>
      <div class="reveal">
        <table class="profil-table">
{tabel}        </table>
      </div>
    </div>
  </div>
</section>

<!-- ===== PROGRAM ===== -->
<section class="program pattern-dark{' fx-stack' if STACK else ''}" id="program">
  <div class="container">
    <div class="sec-head center reveal">
      <span class="kicker">{pg["head_kicker"]}</span>
      <h2>{pg["head_judul"]}</h2>
      <p>{pg["head_teks"]}</p>
    </div>
    <div class="prog-grid">
{progs}    </div>
  </div>
</section>

<!-- ===== BERITA ===== -->
<section id="berita">
  <div class="container">
    <div class="sec-head reveal">
      <span class="kicker">News Update</span>
      <h2>Kabar Terbaru dari Madrasah</h2>
      <p>Berita, kegiatan, dan informasi terkini seputar {SITE["nama"]}.</p>
    </div>
    <div class="news-grid">
{chr(10).join(news)}
    </div>
  </div>
</section>

<!-- ===== GALERI ===== -->
<section class="galeri pattern" id="galeri">
  <div class="container">
    <div class="sec-head reveal">
      <span class="kicker">Galeri Kegiatan</span>
      <h2>Momen Indah di Madrasah Kami</h2>
      <p>Dokumentasi kegiatan belajar mengajar dan pembiasaan baik yang dilakukan setiap hari.</p>
    </div>
    <div class="gal-grid">
{chr(10).join(gal)}
    </div>
  </div>
</section>

<!-- ===== PPDB ===== -->
<section class="ppdb" id="ppdb">
  <div class="container">
    <div class="ppdb-box reveal">
      <div>
        <span class="kicker">{pp["kicker"]}</span>
        <h2>{pp["judul"]}</h2>
        <p>{pp["teks"]}</p>
      </div>
      <div class="ppdb-side">
        <span class="ppdb-side-label">{pp["side_label"]}</span>
        <div class="big">{pp["side_big"]}</div>
        <p>{pp["side_teks"]}</p>
        <a href="mailto:{K["email"]}?subject=Informasi%20PPDB%20{SITE["nama"].replace(" ", "%20")}" class="btn btn-gold">Tanya tentang PPDB <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </div>
</section>
"""
    page("index.html", f'{SITE["nama"]} — Madrasah Ibtidaiyah Unggulan',
         SITE["deskripsi"], body, sub=False)


# =============================================================== BERITA
def build_berita():
    cards = []
    for b in C["berita"]:
        thumb = (f'      <img src="{b["gambar"]}" alt="{esc(b["judul"])}" loading="lazy">'
                 if b["gambar"] else
                 f'      <div style="aspect-ratio:4/3;background:linear-gradient(135deg,#064e3b,#047857);'
                 f'display:grid;place-items:center;color:rgba(255,255,255,.85)">{icon("news")}</div>')
        cards.append(f"""    <a class="media-card" href="{b["slug"]}">
{thumb}
      <div class="m-body">
        <h3>{esc(b["judul"])}</h3>
        <div class="m-sub">{b["tanggal"]} · {b["penulis"]} · Dibaca {b["dibaca"]} kali</div>
      </div>
    </a>""")
    body = pagehead("Informasi Madrasah", "Berita",
                    f"Kabar kegiatan, prestasi, dan informasi pendidikan dari {SITE['nama']}.",
                    [HOME, ("Berita", None)]) + f"""    <div class="sub-head">
      <h2>Semua Berita</h2>
      <p>{len(C["berita"])} artikel yang dipublikasikan.</p>
    </div>
    <div class="media-grid">
{chr(10).join(cards)}
    </div>
""" + PAGE_FOOT
    page("berita.html", f"Berita — {SITE['nama']}", f"Daftar berita {SITE['nama']}.", body)


def build_artikel():
    n = len(C["berita"])
    for i, b in enumerate(C["berita"]):
        fig = (f"""    <figure class="figure">
      <img src="{b["gambar"]}" alt="{esc(b["judul"])}">
      <figcaption>{b["caption"]}</figcaption>
    </figure>
""" if b["gambar"] else "")
        prev = C["berita"][i - 1] if i > 0 else None
        nxt = C["berita"][i + 1] if i < n - 1 else None
        pager = '    <nav class="pager">\n'
        pager += (f'      <a class="prev" href="{prev["slug"]}">&larr; {esc(prev["judul"])}</a>\n'
                  if prev else "      <span></span>\n")
        pager += (f'      <a class="next" href="{nxt["slug"]}">{esc(nxt["judul"])} &rarr;</a>\n' if nxt else "")
        pager += "    </nav>"
        body = pagehead("Berita", esc(b["judul"]), esc(b["ringkasan"]),
                        [HOME, ("Berita", "berita.html"), (esc(b["judul"])[:42], None)]) + f"""    <a class="back-link" href="berita.html">{icon("back", "2.2")} Kembali ke daftar berita</a>
    <article>
      <div class="article-meta">
        <span>Dipublikasikan <b>{b["tanggal"]}</b></span>
        <span>Oleh <b>{b["penulis"]}</b></span>
        <span>Dibaca <b>{b["dibaca"]}</b> kali</span>
      </div>
{fig}      <div class="prose">
{b["isi"]}
      </div>
    </article>
{pager}
""" + PAGE_FOOT
        page(b["slug"], f'{b["judul"]} — {SITE["nama"]}', esc(b["ringkasan"])[:155], body)


# =============================================================== ORANG
def build_guru():
    cards = "".join(f"""    <div class="person">
      <img src="{g["foto"]}" alt="{esc(g["nama"])}" loading="lazy">
      <div class="p-body">
        <h3>{esc(g["nama"])}</h3>
        <div class="p-role">Mapel: {g["mapel"]}</div>
        {f'<span class="p-tag">{g["tag"]}</span>' if g.get("tag") else ""}
      </div>
    </div>
""" for g in C["guru"])
    body = pagehead("Data Madrasah", "Guru",
                    f"Tenaga pendidik yang membimbing siswa {SITE['nama']} setiap hari.",
                    [HOME, ("Data", "data.html"), ("Guru", None)]) + f"""    <div class="sub-head">
      <h2>Daftar Guru</h2>
      <p>{len(C["guru"])} pendidik {SITE["nama"]}.</p>
    </div>
    <div class="people-grid">
{cards.rstrip()}
    </div>
""" + PAGE_FOOT
    page("guru.html", f"Guru — {SITE['nama']}", f"Daftar guru {SITE['nama']}.", body)


def build_staf():
    cards = "".join(f"""    <div class="person">
      <img src="{s["foto"]}" alt="{esc(s["nama"])}" loading="lazy">
      <div class="p-body">
        <h3>{esc(s["nama"])}</h3>
        <div class="p-role">NIP: {s["nip"]}</div>
      </div>
    </div>
""" for s in C["staf"])
    body = pagehead("Data Madrasah", "Staf", "Tenaga kependidikan yang mendukung operasional madrasah.",
                    [HOME, ("Data", "data.html"), ("Staf", None)]) + f"""    <div class="sub-head">
      <h2>Daftar Staf</h2>
      <p>{len(C["staf"])} tenaga kependidikan {SITE["nama"]}.</p>
    </div>
    <div class="people-grid">
{cards.rstrip()}
    </div>
""" + PAGE_FOOT
    page("staf.html", f"Staf — {SITE['nama']}", f"Daftar staf {SITE['nama']}.", body)


def build_siswa():
    rows = "".join(f'        <tr><td class="num">{i}</td><td>{esc(n)}</td></tr>\n'
                   for i, n in enumerate(C["siswa"], 1))
    body = pagehead("Data Madrasah", "Siswa", f"Rekap data peserta didik {SITE['nama']}.",
                    [HOME, ("Data", "data.html"), ("Siswa", None)]) + f"""    <div class="sub-head">
      <h2>Daftar Siswa</h2>
      <p>{len(C["siswa"])} entri tercatat.</p>
    </div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>No</th><th>Nama</th></tr></thead>
        <tbody>
{rows.rstrip()}
        </tbody>
      </table>
    </div>
""" + PAGE_FOOT
    page("siswa.html", f"Siswa — {SITE['nama']}", f"Data siswa {SITE['nama']}.", body)


def build_kelas():
    rows = "".join(f'        <tr><td class="num">{r["no"]}</td><td><b>{r["kelas"]}</b></td>'
                   f'<td>{r["jurusan"]}</td><td>{esc(r["wali"])}</td></tr>\n' for r in C["kelas"])
    body = pagehead("Data Madrasah", "Kelas", "Rombongan belajar beserta wali kelasnya.",
                    [HOME, ("Data", "data.html"), ("Kelas", None)]) + f"""    <div class="sub-head">
      <h2>Daftar Kelas</h2>
      <p>{len(C["kelas"])} rombongan belajar.</p>
    </div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>No</th><th>Kelas</th><th>Jurusan</th><th>Wali Kelas</th></tr></thead>
        <tbody>
{rows.rstrip()}
        </tbody>
      </table>
    </div>
""" + PAGE_FOOT
    page("kelas.html", f"Kelas — {SITE['nama']}", f"Daftar kelas {SITE['nama']}.", body)


def build_alumni():
    a = C["alumni"]
    body = pagehead("Data Madrasah", "Alumni", f"Jejak lulusan {SITE['nama']}.",
                    [HOME, ("Data", "data.html"), ("Alumni", None)]) + f"""    <div class="sub-head">
      <h2>Data Alumni</h2>
      <p>Halaman alumni {SITE["nama"]}.</p>
    </div>
    <div class="empty"><h3>{a["judul_kosong"]}</h3><p>{a["pesan"]}</p></div>
""" + PAGE_FOOT
    page("alumni.html", f"Alumni — {SITE['nama']}", f"Data alumni {SITE['nama']}.", body)


def build_data():
    items = [("guru.html", "Guru", f"{len(C['guru'])} pendidik", "users"),
             ("staf.html", "Staf", f"{len(C['staf'])} tenaga kependidikan", "users"),
             ("siswa.html", "Siswa", f"{len(C['siswa'])} entri", "cap"),
             ("kelas.html", "Kelas", f"{len(C['kelas'])} rombongan", "grid"),
             ("alumni.html", "Alumni", "data lulusan", "users")]
    cards = "".join(f"""    <a class="link-item" href="{h}">
      <span class="li-ic">{icon(ic, "2")}</span>
      <span><b>{t}</b><br><span style="font-weight:500;color:var(--muted);font-size:.8rem">{s}</span></span>
    </a>
""" for h, t, s, ic in items)
    body = pagehead("Data Madrasah", "Data", "Rekap guru, staf, siswa, kelas, dan alumni madrasah.",
                    [HOME, ("Data", None)]) + f"""    <div class="sub-head">
      <h2>Pusat Data Madrasah</h2>
      <p>Seluruh halaman data madrasah.</p>
    </div>
    <div class="link-list">
{cards.rstrip()}
    </div>
""" + PAGE_FOOT
    page("data.html", f"Data — {SITE['nama']}", f"Pusat data {SITE['nama']}.", body)


# =============================================================== PROFIL LAIN
def build_struktur():
    s = C["struktur"]
    body = pagehead("Profil Madrasah", "Struktur Organisasi Sekolah",
                    f"Susunan pimpinan, dewan guru, dan tenaga kependidikan {SITE['nama']}.",
                    [HOME, ("Profil", "index.html#profil"), ("Struktur Organisasi", None)]) + f"""    <a class="back-link" href="index.html#profil">{icon("back", "2.2")} Kembali ke Profil</a>
    <figure class="figure">
      <img src="{s["foto"]}" alt="Struktur Organisasi {SITE["nama"]}">
      <figcaption>{s["caption"]}</figcaption>
    </figure>
""" + PAGE_FOOT
    page("struktur-organisasi.html", f"Struktur Organisasi — {SITE['nama']}",
         f"Bagan struktur organisasi {SITE['nama']}.", body)


def build_sarpras():
    items = "".join(f"""    <div class="sarpras-item" id="{f["anchor"]}">
      <span class="s-ic">{icon(f["icon"], "1.9")}</span>
      <div>
        <h3>{f["nama"]}</h3>
        <p>{f["desc"]}</p>
      </div>
      <span class="badge warn">Foto belum ada</span>
    </div>
""" for f in C["fasilitas"])
    body = pagehead("Profil Madrasah", "Sarana Prasarana",
                    f"Fasilitas pendukung kegiatan belajar di {SITE['nama']}.",
                    [HOME, ("Profil", "index.html#profil"), ("Sarana Prasarana", None)]) + f"""    <div class="sub-head">
      <h2>Sarana &amp; Prasarana</h2>
      <p>{len(C["fasilitas"])} fasilitas madrasah.</p>
    </div>
    <div class="sarpras-list">
{items.rstrip()}
    </div>
""" + PAGE_FOOT
    page("sarana-prasarana.html", f"Sarana Prasarana — {SITE['nama']}",
         f"Daftar sarana dan prasarana {SITE['nama']}.", body)


def build_kalender():
    tahun = C["kalender"]["tahun"]
    cal = calendar.Calendar(firstweekday=6)
    months = []
    for m in range(1, 13):
        rows = []
        for w in cal.monthdatescalendar(tahun, m):
            tds = "".join(f"<td>{d.day}</td>" if d.month == m else '<td class="blank"></td>' for d in w)
            rows.append(f"          <tr>{tds}</tr>")
        months.append(f"""    <div class="cal-month">
      <h3>{BULAN[m-1]}</h3>
      <table>
        <thead><tr>{"".join(f"<th>{x}</th>" for x in HARI)}</tr></thead>
        <tbody>
{chr(10).join(rows)}
        </tbody>
      </table>
      <div class="cal-note">Belum ada agenda</div>
    </div>""")
    body = pagehead("Profil Madrasah", "Kalender Akademik",
                    f"Jadwal kegiatan madrasah sepanjang tahun {tahun}.",
                    [HOME, ("Profil", "index.html#profil"), ("Kalender Akademik", None)]) + f"""    <div class="sub-head">
      <h2>Kalender {tahun}</h2>
      <p>Kalender akademik tahun {tahun}.</p>
    </div>
    <div class="cal-grid">
{chr(10).join(months)}
    </div>
""" + PAGE_FOOT
    page("kalender-akademik.html", f"Kalender Akademik — {SITE['nama']}",
         f"Kalender akademik {tahun} {SITE['nama']}.", body)


def build_link():
    cards = "".join(f"""    <a class="link-item" href="{l["url"]}" target="_blank" rel="noopener">
      <span class="li-ic">{icon("ext", "2")}</span><span>{esc(l["judul"])}</span>
    </a>
""" for l in C["link_akademik"])
    body = pagehead("Layanan", "Link Akademik",
                    "Kumpulan tautan layanan pendidikan untuk guru dan tenaga kependidikan.",
                    [HOME, ("Link Akademik", None)]) + f"""    <div class="sub-head">
      <h2>Tautan Layanan</h2>
      <p>Layanan pendidikan daring untuk guru dan tenaga kependidikan.</p>
    </div>
    <div class="link-list">
{cards.rstrip()}
    </div>
""" + PAGE_FOOT
    page("link-akademik.html", f"Link Akademik — {SITE['nama']}",
         f"Tautan layanan akademik {SITE['nama']}.", body)


# =============================================================== GALERI
def build_mading():
    cards = "".join(f"""    <a class="media-card" href="{m["foto"]}" target="_blank" rel="noopener">
      <img src="{m["foto"]}" alt="{esc(m["judul"])}" loading="lazy">
      <div class="m-body">
        <h3>{m["kat"]} — {esc(m["judul"])}</h3>
        <div class="m-sub">1 mading · Penulis: {esc(m["penulis"])}</div>
      </div>
    </a>
""" for m in C["mading"])
    body = pagehead("Karya Siswa", "Mading",
                    f"Majalah dinding dan karya tulis siswa {SITE['nama']}.",
                    [HOME, ("Mading", None)]) + f"""    <div class="sub-head">
      <h2>Mading Madrasah</h2>
      <p>{len(C["mading"])} kategori majalah dinding. Klik kartu untuk membuka gambar ukuran penuh.</p>
    </div>
    <div class="media-grid">
{cards.rstrip()}
    </div>
""" + PAGE_FOOT
    page("mading.html", f"Mading — {SITE['nama']}", f"Mading {SITE['nama']}.", body)


def build_galeri_foto():
    cards, idx = [], 0
    for a in C["galeri"]:
        for f in a["foto"]:
            cards.append(f"""    <a class="media-card" href="{f["src"]}" data-cap="{esc(a["judul"])} — {esc(f["caption"])}">
      <img src="{f["src"]}" alt="{esc(f["caption"])}" loading="lazy">
      <div class="m-body"><h3>{esc(f["caption"])}</h3><div class="m-sub">{esc(a["judul"])}</div></div>
    </a>""")
            idx += 1
    lb_js = """
<script>
(function(){
  var lb=document.getElementById('lb'),img=document.getElementById('lbImg'),cap=document.getElementById('lbCap');
  document.querySelectorAll('#galGrid .media-card').forEach(function(a){
    a.addEventListener('click',function(e){
      e.preventDefault();
      img.src=a.getAttribute('href');img.alt=a.dataset.cap;cap.textContent=a.dataset.cap;
      lb.classList.add('on');document.body.style.overflow='hidden';
    });
  });
  function close(){lb.classList.remove('on');document.body.style.overflow='';}
  lb.addEventListener('click',close);
  document.getElementById('lbClose').addEventListener('click',close);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
})();
</script>"""
    body = pagehead("Galeri Sekolah", "Foto",
                    "Dokumentasi kegiatan belajar, upacara, kepanduan, dan aktivitas madrasah.",
                    [HOME, ("Galeri", "index.html#galeri"), ("Foto", None)]) + f"""    <div class="sub-head">
      <h2>Album Foto</h2>
      <p>{len(C["galeri"])} album dengan total {idx} foto kegiatan. Klik foto mana pun untuk memperbesar.</p>
    </div>
    <div class="media-grid" id="galGrid">
{chr(10).join(cards)}
    </div>
    <div class="lb" id="lb" role="dialog" aria-label="Pratinjau foto">
      <button class="lb-close" id="lbClose" aria-label="Tutup">&times;</button>
      <img id="lbImg" src="" alt="">
      <div class="lb-cap" id="lbCap"></div>
    </div>
""" + PAGE_FOOT
    page("galeri-foto.html", f"Galeri Foto — {SITE['nama']}",
         f"Galeri foto kegiatan {SITE['nama']}.", body, extra=lb_js)


def build_galeri_video():
    cards = "".join(f"""    <div class="video-card">
      <div class="v-frame">
        <iframe src="https://www.youtube-nocookie.com/embed/{v["id"]}" title="{esc(v["judul"])}"
                loading="lazy" allowfullscreen allow="accelerometer;clipboard-write;encrypted-media;gyroscope;picture-in-picture"></iframe>
      </div>
      <h3>{esc(v["judul"])}</h3>
    </div>
""" for v in C["video"])
    body = pagehead("Galeri Sekolah", "Video",
                    "Dokumentasi video wisata edukasi, upacara, angklung, dan tari kreasi.",
                    [HOME, ("Galeri", "index.html#galeri"), ("Video", None)]) + f"""    <div class="sub-head">
      <h2>Video Kegiatan</h2>
      <p>{len(C["video"])} video dokumentasi kegiatan dari kanal YouTube sekolah.</p>
    </div>
    <div class="video-grid">
{cards.rstrip()}
    </div>
""" + PAGE_FOOT
    page("galeri-video.html", f"Galeri Video — {SITE['nama']}",
         f"Video kegiatan {SITE['nama']}.", body)


# =============================================================== MAIN
def copy_assets():
    os.makedirs(os.path.join(DIST, "images"), exist_ok=True)
    shutil.copy(os.path.join(SRC, "styles.css"), os.path.join(DIST, "styles.css"))
    shutil.copy(os.path.join(SRC, "page.css"), os.path.join(DIST, "page.css"))
    shutil.copy(os.path.join(SRC, "animations.js"), os.path.join(DIST, "animations.js"))
    src_img = os.path.join(ROOT, "images")
    for f in os.listdir(src_img):
        shutil.copy(os.path.join(src_img, f), os.path.join(DIST, "images", f))
    adm = os.path.join(ROOT, "admin")
    if os.path.isdir(adm):
        dst = os.path.join(DIST, "admin")
        os.makedirs(dst, exist_ok=True)
        for f in os.listdir(adm):
            shutil.copy(os.path.join(adm, f), os.path.join(dst, f))
    # content.json ikut dipublish agar dashboard bisa membacanya sebagai fallback
    shutil.copy(DATA, os.path.join(DIST, "data-content.json"))


def main():
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    os.makedirs(DIST)
    build_index()
    build_berita()
    build_artikel()
    build_guru()
    build_staf()
    build_siswa()
    build_kelas()
    build_alumni()
    build_data()
    build_struktur()
    build_sarpras()
    build_kalender()
    build_link()
    build_mading()
    build_galeri_foto()
    build_galeri_video()
    copy_assets()
    n = len([f for f in os.listdir(DIST) if f.endswith(".html")])
    print(f"Selesai: {n} halaman + aset -> dist/")


if __name__ == "__main__":
    main()
