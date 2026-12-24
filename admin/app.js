/* Dashboard Konten MI Muhammadiyah Waru — CMS berbasis GitHub.
   Konten disimpan di data/content.json; gambar di images/.
   Perubahan dikirim sebagai satu commit atomik lewat Git Data API,
   lalu GitHub Actions membangun ulang situs otomatis. */
'use strict';

/* ---------------- konfigurasi ---------------- */
const LS_TOKEN = 'mimwaru_token', LS_REPO = 'mimwaru_repo';
let OWNER = 'nialgamtenk-ops', REPO = 'mimwaru-redesign';
if (location.hostname.endsWith('.github.io')) {
  const seg = location.pathname.split('/').filter(Boolean);
  if (seg.length) { REPO = seg[0]; OWNER = location.hostname.split('.')[0]; }
}
let token = localStorage.getItem(LS_TOKEN) || '';

/* ---------------- state ---------------- */
let content = null;        // working copy
let original = '';         // JSON string saat dimuat (deteksi perubahan)
let pending = {};          // path -> base64 (file baru/diubah)
let deleted = [];          // path yang dihapus
let currentSection = null;

/* ---------------- util ---------------- */
const $ = s => document.querySelector(s);
const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function toast(msg, err) {
  const t = $('#toast'); t.textContent = msg; t.className = 'toast on' + (err ? ' err' : '');
  clearTimeout(t._h); t._h = setTimeout(() => t.className = 'toast', 3600);
}
function slug(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'item';
}
function b64(bytes) {
  let bin = ''; const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  return btoa(bin);
}

/* ---------------- GitHub API ---------------- */
async function gh(path, opts = {}) {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/${path}`, Object.assign({
    headers: { 'Authorization': `token ${token}`, 'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json' }
  }, opts));
  if (!res.ok) {
    let msg = res.status + ' ' + res.statusText;
    try { const j = await res.json(); if (j.message) msg = j.message; } catch (e) {}
    throw new Error(msg);
  }
  return res.status === 204 ? null : res.json();
}
async function ghUser() {
  const res = await fetch('https://api.github.com/user', { headers: { 'Authorization': `token ${token}` } });
  if (!res.ok) throw new Error('Token tidak valid (' + res.status + ')');
  return res.json();
}

/* ---------------- schema ---------------- */
const ICONS = ['book', 'cap', 'clock', 'pin', 'users', 'cross', 'mosque', 'monitor', 'motor', 'bike', 'mic', 'shield'];
const F = {
  berita: [
    { k: 'judul', l: 'Judul', t: 'text' },
    { k: 'tag', l: 'Kategori / Tag', t: 'text' },
    { k: 'tanggal', l: 'Tanggal singkat', t: 'text', h: 'contoh: 02 Sep 2026' },
    { k: 'tanggal_panjang', l: 'Tanggal panjang', t: 'text', h: 'contoh: 02 September 2026' },
    { k: 'penulis', l: 'Penulis', t: 'text' },
    { k: 'dibaca', l: 'Dibaca', t: 'number' },
    { k: 'gambar', l: 'Gambar utama', t: 'image' },
    { k: 'caption', l: 'Keterangan gambar', t: 'text' },
    { k: 'ringkasan', l: 'Ringkasan (tampil di kartu)', t: 'textarea' },
    { k: 'isi', l: 'Isi artikel (HTML)', t: 'html' }
  ],
  galeri: [
    { k: 'judul', l: 'Judul album', t: 'text' },
    { k: 'kategori', l: 'Kategori', t: 'text' },
    { k: 'foto', l: 'Foto dalam album', t: 'rep', fields: [{ k: 'src', l: 'Gambar', t: 'image' }, { k: 'caption', l: 'Keterangan', t: 'text' }] }
  ],
  video: [{ k: 'id', l: 'ID YouTube', t: 'text', h: '11 karakter setelah watch?v=' }, { k: 'judul', l: 'Judul', t: 'text' }],
  guru: [{ k: 'nama', l: 'Nama & gelar', t: 'text' }, { k: 'mapel', l: 'Mata pelajaran', t: 'text' }, { k: 'foto', l: 'Foto', t: 'image' }, { k: 'tag', l: 'Label tambahan', t: 'text', h: 'kosongkan bila tidak ada' }],
  staf: [{ k: 'nama', l: 'Nama', t: 'text' }, { k: 'nip', l: 'NIP', t: 'text' }, { k: 'foto', l: 'Foto', t: 'image' }],
  kelas: [{ k: 'no', l: 'No', t: 'number' }, { k: 'kelas', l: 'Kelas', t: 'text' }, { k: 'jurusan', l: 'Jurusan/tingkat', t: 'text' }, { k: 'wali', l: 'Wali kelas', t: 'text' }],
  mading: [{ k: 'kat', l: 'Kategori', t: 'text' }, { k: 'foto', l: 'Gambar', t: 'image' }, { k: 'judul', l: 'Judul karya', t: 'text' }, { k: 'penulis', l: 'Penulis', t: 'text' }],
  link_akademik: [{ k: 'judul', l: 'Nama tautan', t: 'text' }, { k: 'url', l: 'URL', t: 'text' }],
  fasilitas: [{ k: 'nama', l: 'Nama fasilitas', t: 'text' }, { k: 'anchor', l: 'Anchor', t: 'text' }, { k: 'icon', l: 'Ikon', t: 'select', opts: ICONS }, { k: 'desc', l: 'Deskripsi', t: 'text' }]
};
const OBJ = {
  site: { title: 'Identitas Situs', desc: 'Nama, deskripsi, dan angka resmi madrasah.', fields: [
    { k: 'nama', l: 'Nama madrasah', t: 'text' }, { k: 'tagline', l: 'Tagline', t: 'text' },
    { k: 'deskripsi', l: 'Deskripsi (meta)', t: 'textarea' }, { k: 'domain', l: 'Domain resmi', t: 'text' },
    { k: 'npsn', l: 'NPSN', t: 'text' }, { k: 'tahun', l: 'Tahun copyright', t: 'text' }] },
  efek: { title: 'Efek Animasi', desc: 'Nyalakan/matikan efek motion situs. Berlaku setelah Simpan & Terbitkan.', fields: [
    { k: 'word_reveal', l: 'Word-reveal judul', t: 'bool', h: 'Judul seksi muncul per-kata saat di-scroll' },
    { k: 'count_up', l: 'Count-up angka', t: 'bool', h: 'Angka "Madrasah dalam angka" menghitung dari 0' },
    { k: 'marquee', l: 'Marquee ticker', t: 'bool', h: 'Ticker berita berjalan mulus dengan fade di tepi' },
    { k: 'stacked_cards', l: 'Stacked cards program', t: 'bool', h: 'Kartu Program Unggulan menumpuk saat di-scroll' }] },
  kontak: { title: 'Kontak & Alamat', desc: 'Tampil di topbar, footer, dan halaman kontak.', fields: [
    { k: 'alamat_singkat', l: 'Alamat singkat (topbar)', t: 'text' }, { k: 'alamat_lengkap', l: 'Alamat lengkap (footer)', t: 'text' },
    { k: 'email', l: 'Email', t: 'text' }, { k: 'jam_kerja', l: 'Jam layanan', t: 'text' }] },
  hero: { title: 'Beranda / Hero', desc: 'Teks pembuka, slide foto, dan chip penghargaan.', fields: [
    { k: 'badge', l: 'Badge', t: 'text' }, { k: 'judul', l: 'Judul besar', t: 'text', h: 'boleh pakai <em> untuk aksen' },
    { k: 'lead', l: 'Paragraf pengantar', t: 'textarea' }, { k: 'mini_kiri', l: 'Teks mini kiri', t: 'text' },
    { k: 'mini_kanan', l: 'Teks mini kanan', t: 'text' }, { k: 'caption', l: 'Keterangan carousel', t: 'text' },
    { k: 'slides', l: 'Foto slide carousel', t: 'list', item: 'image' },
    { k: 'chip1_judul', l: 'Chip 1 judul', t: 'text' }, { k: 'chip1_sub', l: 'Chip 1 sub', t: 'text' },
    { k: 'chip2_judul', l: 'Chip 2 judul', t: 'text' }, { k: 'chip2_sub', l: 'Chip 2 sub', t: 'text' }] },
  sambutan: { title: 'Sambutan Kepala', desc: 'Foto, kutipan, dan isi sambutan.', fields: [
    { k: 'foto', l: 'Foto', t: 'image' }, { k: 'nama', l: 'Nama', t: 'text' }, { k: 'jabatan', l: 'Jabatan', t: 'text' },
    { k: 'quote', l: 'Kutipan pembuka', t: 'textarea' }, { k: 'paragraf', l: 'Paragraf', t: 'list', item: 'textarea' },
    { k: 'ttd_nama', l: 'Nama tanda tangan', t: 'text' }, { k: 'ttd_jabatan', l: 'Jabatan tanda tangan', t: 'text' }] },
  visi_misi: { title: 'Visi & Misi', desc: 'Visi dan daftar misi madrasah.', fields: [
    { k: 'head_kicker', l: 'Kicker', t: 'text' }, { k: 'head_judul', l: 'Judul seksi', t: 'text' }, { k: 'head_teks', l: 'Pengantar', t: 'text' },
    { k: 'visi', l: 'Visi', t: 'textarea' }, { k: 'misi', l: 'Misi (berurutan)', t: 'list', item: 'textarea' }] },
  profil: { title: 'Profil Singkat', desc: 'Pengantar, poin unggulan, dan tabel identitas.', fields: [
    { k: 'intro', l: 'Paragraf pengantar', t: 'textarea' },
    { k: 'points', l: 'Poin unggulan', t: 'rep', fields: [{ k: 'icon', l: 'Ikon', t: 'select', opts: ICONS }, { k: 'judul', l: 'Judul', t: 'text' }, { k: 'desc', l: 'Deskripsi', t: 'text' }] },
    { k: 'tabel', l: 'Tabel identitas (label | nilai)', t: 'pair' }] },
  program: { title: 'Program Unggulan', desc: 'Kartu-kartu program di beranda.', fields: [
    { k: 'head_kicker', l: 'Kicker', t: 'text' }, { k: 'head_judul', l: 'Judul seksi', t: 'text' }, { k: 'head_teks', l: 'Pengantar', t: 'text' },
    { k: 'items', l: 'Program', t: 'rep', fields: [{ k: 'icon', l: 'Ikon', t: 'select', opts: ICONS }, { k: 'judul', l: 'Judul', t: 'text' }, { k: 'desc', l: 'Deskripsi', t: 'textarea' }] }] },
  ppdb: { title: 'Banner PPDB / Kontak', desc: 'Ajakan menghubungi madrasah.', fields: [
    { k: 'kicker', l: 'Kicker', t: 'text' }, { k: 'judul', l: 'Judul', t: 'text' }, { k: 'teks', l: 'Teks', t: 'textarea' },
    { k: 'side_label', l: 'Label sisi', t: 'text' }, { k: 'side_big', l: 'Teks besar sisi', t: 'text' }, { k: 'side_teks', l: 'Teks sisi', t: 'text' }] },
  struktur: { title: 'Struktur Organisasi', desc: 'Bagan struktur organisasi.', fields: [
    { k: 'foto', l: 'Gambar bagan', t: 'image' }, { k: 'caption', l: 'Keterangan', t: 'text' }] },
  kalender: { title: 'Kalender Akademik', desc: 'Tahun kalender yang ditampilkan.', fields: [{ k: 'tahun', l: 'Tahun', t: 'number' }] },
  alumni: { title: 'Alumni', desc: 'Pesan pada halaman alumni.', fields: [
    { k: 'judul_kosong', l: 'Judul keadaan kosong', t: 'text' }, { k: 'pesan', l: 'Pesan', t: 'textarea' }] }
};
const NAV = [
  { g: 'Konten utama' },
  { id: 'berita', l: 'Berita', c: 'berita' },
  { id: 'galeri', l: 'Galeri Foto', c: 'galeri' },
  { id: 'video', l: 'Video', c: 'video' },
  { id: 'mading', l: 'Mading', c: 'mading' },
  { g: 'Data madrasah' },
  { id: 'guru', l: 'Guru', c: 'guru' },
  { id: 'staf', l: 'Staf', c: 'staf' },
  { id: 'siswa', l: 'Siswa', c: 'siswa' },
  { id: 'kelas', l: 'Kelas', c: 'kelas' },
  { id: 'alumni-obj', l: 'Alumni', o: 'alumni' },
  { g: 'Profil & tampilan' },
  { id: 'hero', l: 'Beranda / Hero', o: 'hero' },
  { id: 'sambutan', l: 'Sambutan', o: 'sambutan' },
  { id: 'visi', l: 'Visi & Misi', o: 'visi_misi' },
  { id: 'profil', l: 'Profil Singkat', o: 'profil' },
  { id: 'program', l: 'Program', o: 'program' },
  { id: 'sarpras', l: 'Sarana Prasarana', c: 'fasilitas' },
  { id: 'struktur', l: 'Struktur Org.', o: 'struktur' },
  { id: 'kalender', l: 'Kalender', o: 'kalender' },
  { id: 'ppdb', l: 'Banner PPDB', o: 'ppdb' },
  { g: 'Pengaturan' },
  { id: 'site', l: 'Identitas Situs', o: 'site' },
  { id: 'kontak', l: 'Kontak', o: 'kontak' },
  { id: 'efek', l: 'Efek Animasi', o: 'efek' },
  { id: 'link', l: 'Link Akademik', c: 'link_akademik' }
];

/* ---------------- dirty tracking ---------------- */
function isDirty() { return JSON.stringify(content) !== original || Object.keys(pending).length || deleted.length; }
function refreshDirty() {
  const d = isDirty();
  $('#dirtyPill').hidden = !d; $('#discardBtn').hidden = !d;
}
function touch() { refreshDirty(); }

/* ---------------- render nav ---------------- */
function renderNav() {
  const nav = $('#nav'); nav.innerHTML = '';
  NAV.forEach(item => {
    if (item.g) { nav.appendChild(el('div', 'nav-group', esc(item.g))); return; }
    const b = el('button', 'nav-item' + (currentSection === item.id ? ' on' : ''), esc(item.l));
    if (item.c && content[item.c]) b.appendChild(el('span', 'cnt', String(content[item.c].length)));
    b.onclick = () => openSection(item);
    nav.appendChild(b);
  });
}

/* ---------------- field renderer ---------------- */
function fieldNode(spec, get, set) {
  const wrap = el('div', 'field');
  if (spec.t === 'bool') {
    const lab = el('label');
    lab.style.cssText = 'display:flex;align-items:center;gap:.65rem;font-size:.92rem;font-weight:600;color:var(--g900);text-transform:none;letter-spacing:0;margin:0';
    const cb = el('input'); cb.type = 'checkbox'; cb.checked = !!get();
    cb.style.cssText = 'width:18px;height:18px;accent-color:var(--g700);flex:none';
    cb.onchange = () => { set(cb.checked); touch(); };
    lab.appendChild(cb); lab.appendChild(document.createTextNode(spec.l));
    wrap.appendChild(lab);
    if (spec.h) wrap.appendChild(el('div', 'hint', esc(spec.h)));
    return wrap;
  }
  wrap.appendChild(el('label', null, esc(spec.l)));
  let input;
  if (spec.t === 'textarea' || spec.t === 'html') {
    input = el('textarea'); input.value = get() || '';
    if (spec.t === 'html') input.style.minHeight = '260px';
    input.oninput = () => { set(input.value); touch(); };
  } else if (spec.t === 'number') {
    input = el('input'); input.type = 'number'; input.value = get() ?? '';
    input.oninput = () => { set(input.value === '' ? '' : Number(input.value)); touch(); };
  } else if (spec.t === 'select') {
    input = el('select');
    spec.opts.forEach(o => { const op = el('option', null, esc(o)); op.value = o; input.appendChild(op); });
    input.value = get() || spec.opts[0];
    input.onchange = () => { set(input.value); touch(); };
  } else if (spec.t === 'image') {
    const box = el('div', 'imgpick');
    const img = el('img'); img.src = get() ? '../' + get() : ''; img.alt = '';
    const ib = el('div', 'ib');
    const fi = el('input'); fi.type = 'file'; fi.accept = 'image/*';
    const cur = el('div', 'cur', esc(get() || 'belum ada gambar'));
    fi.onchange = () => {
      const f = fi.files[0]; if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        const ext = (f.name.split('.').pop() || 'png').toLowerCase();
        const path = `images/up-${slug(spec.l)}-${Date.now().toString(36)}.${ext}`;
        pending[path] = reader.result.split(',')[1];
        set(path); img.src = reader.result; cur.textContent = path; touch();
        toast('Gambar siap diunggah: ' + path);
      };
      reader.readAsDataURL(f);
    };
    ib.appendChild(fi); ib.appendChild(cur);
    box.appendChild(img); box.appendChild(ib);
    wrap.appendChild(box);
    return wrap;
  } else {
    input = el('input'); input.type = 'text'; input.value = get() ?? '';
    input.oninput = () => { set(input.value); touch(); };
  }
  if (spec.h) wrap.appendChild(input), wrap.appendChild(el('div', 'hint', esc(spec.h)));
  else wrap.appendChild(input);
  return wrap;
}

function listNode(spec, get, set) {
  const box = el('div', 'field');
  box.appendChild(el('label', null, esc(spec.l)));
  const list = el('div', 'listfield');
  function draw() {
    list.innerHTML = '';
    (get() || []).forEach((val, i) => {
      const row = el('div', 'lrow');
      let inp;
      if (spec.item === 'textarea') {
        inp = el('textarea'); inp.style.minHeight = '60px'; inp.value = val || '';
        inp.oninput = () => { const a = get(); a[i] = inp.value; set(a); touch(); };
      } else if (spec.item === 'image') {
        inp = el('input'); inp.type = 'file'; inp.accept = 'image/*';
        const cur = el('div', 'cur', esc(val || 'belum ada'));
        inp.onchange = () => {
          const f = inp.files[0]; if (!f) return;
          const rd = new FileReader();
          rd.onload = () => {
            const ext = (f.name.split('.').pop() || 'png').toLowerCase();
            const path = 'images/up-' + Date.now().toString(36) + '.' + ext;
            pending[path] = rd.result.split(',')[1];
            const a = get(); a[i] = path; set(a); touch(); cur.textContent = path;
            toast('Gambar siap diunggah: ' + path);
          };
          rd.readAsDataURL(f);
        };
        row.appendChild(inp); row.appendChild(cur);
        const del2 = el('button', null, '&times;');
        del2.onclick = () => { const a = get(); a.splice(i, 1); set(a); touch(); draw(); };
        row.appendChild(del2); list.appendChild(row); return;
      } else {
        inp = el('input'); inp.type = 'text'; inp.value = val || '';
        inp.oninput = () => { const a = get(); a[i] = inp.value; set(a); touch(); };
      }
      const del = el('button', null, '&times;');
      del.onclick = () => { const a = get(); a.splice(i, 1); set(a); touch(); draw(); };
      row.appendChild(inp); row.appendChild(del);
      list.appendChild(row);
    });
    const add = el('button', 'addrow', '+ Tambah');
    add.onclick = () => { const a = get() || []; a.push(spec.item === 'image' ? '' : ''); set(a); touch(); draw(); };
    list.appendChild(add);
  }
  draw();
  box.appendChild(list);
  return box;
}

function pairNode(spec, get, set) {
  const box = el('div', 'field');
  box.appendChild(el('label', null, esc(spec.l)));
  const list = el('div', 'listfield');
  function draw() {
    list.innerHTML = '';
    (get() || []).forEach((pair, i) => {
      const row = el('div', 'lrow');
      const a = el('input'); a.value = pair[0] || ''; a.placeholder = 'Label';
      const b = el('input'); b.value = pair[1] || ''; b.placeholder = 'Nilai';
      a.oninput = () => { const t = get(); t[i] = [a.value, b.value]; set(t); touch(); };
      b.oninput = () => { const t = get(); t[i] = [a.value, b.value]; set(t); touch(); };
      const del = el('button', null, '&times;');
      del.onclick = () => { const t = get(); t.splice(i, 1); set(t); touch(); draw(); };
      row.appendChild(a); row.appendChild(b); row.appendChild(del);
      list.appendChild(row);
    });
    const add = el('button', 'addrow', '+ Tambah baris');
    add.onclick = () => { const t = get() || []; t.push(['', '']); set(t); touch(); draw(); };
    list.appendChild(add);
  }
  draw();
  box.appendChild(list);
  return box;
}

function repNode(spec, get, set) {
  const box = el('div', 'field');
  box.appendChild(el('label', null, esc(spec.l)));
  const list = el('div', 'listfield');
  function draw() {
    list.innerHTML = '';
    (get() || []).forEach((item, i) => {
      const block = el('div', 'listfield');
      block.style.background = '#fbfdfc';
      const head = el('div', 'lrow');
      const ttl = el('b', null, `#${i + 1} ` + esc(item.nama || item.judul || ''));
      ttl.style.flex = '1';
      const del = el('button', null, '&times;');
      del.onclick = () => { if (!confirm('Hapus butir ini?')) return; const a = get(); a.splice(i, 1); set(a); touch(); draw(); };
      head.appendChild(ttl); head.appendChild(del);
      block.appendChild(head);
      spec.fields.forEach(f => {
        block.appendChild(fieldNode(f, () => item[f.k], v => { item[f.k] = v; touch(); }));
      });
      list.appendChild(block);
    });
    const add = el('button', 'addrow', '+ Tambah butir');
    add.onclick = () => {
      const blank = {}; spec.fields.forEach(f => blank[f.k] = (f.t === 'number' ? 0 : (f.t === 'rep' ? [] : '')));
      const a = get() || []; a.push(blank); set(a); touch(); draw();
    };
    list.appendChild(add);
  }
  draw();
  box.appendChild(list);
  return box;
}

function buildForm(host, specFields, obj) {
  host.innerHTML = '';
  const form = el('div', 'form');
  specFields.forEach(spec => {
    if (spec.t === 'list') form.appendChild(listNode(spec, () => obj[spec.k], v => obj[spec.k] = v));
    else if (spec.t === 'pair') form.appendChild(pairNode(spec, () => obj[spec.k], v => obj[spec.k] = v));
    else if (spec.t === 'rep') form.appendChild(repNode(spec, () => obj[spec.k], v => obj[spec.k] = v));
    else form.appendChild(fieldNode(spec, () => obj[spec.k], v => obj[spec.k] = v));
  });
  host.appendChild(form);
}

/* ---------------- section: collection ---------------- */
function openCollection(key, meta) {
  const host = $('#content'); host.innerHTML = '';
  const arr = content[key];
  const bar = el('div', 'toolbar');
  bar.appendChild(el('p', null, `${arr.length} entri. Perubahan baru berlaku setelah <b>Simpan &amp; Terbitkan</b>.`));
  const add = el('button', 'add-btn', '+ Tambah entri');
  bar.appendChild(add);
  host.appendChild(bar);

  const wrap = el('div', key === 'link_akademik' || key === 'fasilitas' || key === 'kelas' || key === 'siswa' ? 'rows' : 'cards');
  host.appendChild(wrap);

  function labelOf(it) { return it.judul || it.nama || it.kat || it.kelas || it.title || String(it); }
  function subOf(it) { return [it.kategori, it.tag, it.mapel, it.wali, it.url, it.tanggal].filter(Boolean).join(' · ') || ''; }
  function imgOf(it) {
    if (it.gambar) return it.gambar;
    if (Array.isArray(it.foto)) return (it.foto[0] && it.foto[0].src) || '';
    if (typeof it.foto === 'string') return it.foto;
    return '';
  }

  function draw() {
    wrap.innerHTML = '';
    arr.forEach((it, i) => {
      const isString = typeof it === 'string';
      const img = isString ? '' : imgOf(it);
      let node;
      if (wrap.className === 'cards') {
        node = el('div', 'card');
        node.appendChild(img ? Object.assign(el('img'), { src: '../' + img, alt: '', loading: 'lazy' }) : el('div', 'ph', '&#9634;'));
        const cb = el('div', 'cb');
        cb.appendChild(el('h4', null, esc(isString ? it : labelOf(it))));
        cb.appendChild(el('div', 'cs', esc(isString ? '' : subOf(it))));
        const ca = el('div', 'ca');
        const ed = el('button', 'mini', 'Ubah'); const dl = el('button', 'mini del', 'Hapus');
        ca.appendChild(ed); ca.appendChild(dl); cb.appendChild(ca);
        node.appendChild(cb);
        ed.onclick = () => editItem(key, i);
        dl.onclick = () => removeItem(key, i);
      } else {
        node = el('div', 'row');
        const rt = el('div', 'rt');
        rt.appendChild(el('b', null, esc(isString ? it : labelOf(it))));
        rt.appendChild(el('span', null, esc(isString ? '' : subOf(it))));
        node.appendChild(rt);
        const ca = el('div', 'ca');
        const ed = el('button', 'mini', 'Ubah'); const dl = el('button', 'mini del', 'Hapus');
        ca.appendChild(ed); ca.appendChild(dl); node.appendChild(ca);
        ed.onclick = () => editItem(key, i);
        dl.onclick = () => removeItem(key, i);
      }
      wrap.appendChild(node);
    });
    renderNav();
  }

  add.onclick = () => {
    if (key === 'siswa') { content.siswa.push('Nama siswa baru'); touch(); draw(); return; }
    const blank = {};
    F[key].forEach(f => { blank[f.k] = f.t === 'number' ? 0 : (f.t === 'rep' || f.t === 'list' ? [] : ''); });
    if (key === 'kelas') blank.no = arr.length + 1;
    arr.push(blank); touch(); draw(); editItem(key, arr.length - 1);
  };
  draw();
}

function editItem(key, i) {
  const item = content[key][i];
  if (typeof item === 'string') {
    openModal('Ubah entri', (host) => {
      const inp = el('input'); inp.type = 'text'; inp.value = item; inp.style.cssText = 'width:100%;padding:.6rem .8rem;border:1px solid var(--line);border-radius:10px';
      host.appendChild(inp);
      return () => { content[key][i] = inp.value; };
    }, () => { touch(); openCollection(key); });
    return;
  }
  openModal('Ubah: ' + (item.judul || item.nama || item.kat || ''), (host) => {
    buildForm(host, F[key], item);
    return () => {};
  }, () => { touch(); openCollection(key); });
}

function removeItem(key, i) {
  const it = content[key][i];
  const label = typeof it === 'string' ? it : (it.judul || it.nama || it.kat || 'entri ini');
  if (!confirm('Hapus "' + label + '" dari website?')) return;
  // tandai gambar untuk dihapus bila tidak dipakai entri lain
  const imgs = [];
  if (it && typeof it === 'object') {
    if (typeof it.foto === 'string') imgs.push(it.foto);
    if (Array.isArray(it.foto)) it.foto.forEach(f => imgs.push(f.src));
    if (it.gambar) imgs.push(it.gambar);
  }
  content[key].splice(i, 1);
  const still = JSON.stringify(content);
  imgs.forEach(p => { if (p && p.startsWith('images/') && !still.includes('"' + p + '"') && !pending[p]) deleted.push(p); });
  touch(); openCollection(key);
  toast('Entri dihapus (klik Simpan & Terbitkan untuk menerapkan)');
}

/* ---------------- section: object ---------------- */
function openObject(key, meta) {
  const host = $('#content'); host.innerHTML = '';
  buildForm(host, meta.fields, content[key]);
}

/* ---------------- modal ---------------- */
let modalApply = null, modalAfter = null;
function openModal(title, builder, after) {
  $('#modalTitle').textContent = title;
  const body = $('#modalBody'); body.innerHTML = '';
  modalApply = builder(body); modalAfter = after;
  $('#modal').hidden = false;
}
function closeModal() { $('#modal').hidden = true; modalApply = null; modalAfter = null; }
$('#modalClose').onclick = closeModal;
$('#modalCancel').onclick = closeModal;
$('#modalSave').onclick = () => { if (modalApply) modalApply(); if (modalAfter) modalAfter(); closeModal(); };

/* ---------------- section dispatch ---------------- */
function openSection(item) {
  currentSection = item.id;
  const meta = item.o ? OBJ[item.o] : null;
  $('#pageTitle').textContent = item.o ? meta.title : item.l;
  $('#pageDesc').textContent = item.o ? meta.desc : 'Kelola daftar ' + item.l + ': tambah, ubah, atau hapus.';
  renderNav();
  if (item.o) openObject(item.o, meta);
  else openCollection(item.c, item);
}

/* ---------------- load & publish ---------------- */
async function loadContent() {
  try {
    const r = await gh('contents/data/content.json');
    content = JSON.parse(decodeURIComponent(escape(atob(r.content.replace(/\n/g, '')))));
  } catch (e) {
    const r = await fetch('../data-content.json');
    content = await r.json();
    toast('Tidak bisa membaca repo, memakai salinan terbit. Publish akan tetap menulis ke repo.', true);
  }
  original = JSON.stringify(content);
}

async function publish() {
  if (!isDirty()) { toast('Tidak ada perubahan untuk diterbitkan.'); return; }
  const btn = $('#publishBtn'); btn.disabled = true; btn.textContent = 'Mengirim…';
  try {
    const ref = await gh('git/ref/heads/main');
    const baseCommit = await gh('git/commits/' + ref.object.sha);
    const blobs = [];
    const addBlob = async (path, textOrB64, isB64) => {
      const b = await gh('git/blobs', { method: 'POST', body: JSON.stringify(isB64
        ? { content: textOrB64, encoding: 'base64' }
        : { content: textOrB64, encoding: 'utf-8' }) });
      blobs.push({ path, mode: '100644', type: 'blob', sha: b.sha });
    };
    if (JSON.stringify(content) !== original) await addBlob('data/content.json', JSON.stringify(content, null, 2), false);
    for (const [p, b64str] of Object.entries(pending)) await addBlob(p, b64str, true);
    const treeEntries = blobs.concat(deleted.map(p => ({ path: p, mode: '100644', type: 'blob', sha: null })));
    if (!treeEntries.length) throw new Error('Tidak ada perubahan file.');
    const tree = await gh('git/trees', { method: 'POST', body: JSON.stringify({ base_tree: baseCommit.tree.sha, tree: treeEntries }) });
    const msg = 'Update konten via dashboard (' + new Date().toISOString().slice(0, 16).replace('T', ' ') + ')';
    const commit = await gh('git/commits', { method: 'POST', body: JSON.stringify({ message: msg, tree: tree.sha, parents: [baseCommit.sha] }) });
    await gh('git/refs/heads/main', { method: 'PATCH', body: JSON.stringify({ sha: commit.sha }) });
    pending = {}; deleted = []; original = JSON.stringify(content);
    refreshDirty();
    toast('Terkirim! GitHub Actions sedang membangun ulang situs (~1 menit).');
  } catch (e) {
    toast('Gagal publish: ' + e.message, true);
  } finally {
    btn.disabled = false; btn.textContent = 'Simpan & Terbitkan';
  }
}

/* ---------------- boot ---------------- */
async function enter() {
  $('#loginWrap').hidden = true; $('#app').hidden = false;
  await loadContent();
  renderNav();
  openSection(NAV.find(n => n.id === 'berita'));
  refreshDirty();
}
async function doLogin() {
  token = $('#tokenInput').value.trim();
  const repo = $('#repoInput').value.trim();
  if (repo && repo.includes('/')) { [OWNER, REPO] = repo.split('/'); }
  const btn = $('#loginBtn'); btn.disabled = true; btn.textContent = 'Memeriksa…';
  try {
    await ghUser();
    localStorage.setItem(LS_TOKEN, token); localStorage.setItem(LS_REPO, OWNER + '/' + REPO);
    await enter();
  } catch (e) {
    $('#loginNote').textContent = 'Gagal masuk: ' + e.message;
  } finally { btn.disabled = false; btn.textContent = 'Masuk'; }
}
$('#loginBtn').onclick = doLogin;
$('#tokenInput').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
$('#repoInput').value = localStorage.getItem(LS_REPO) || (OWNER + '/' + REPO);
$('#publishBtn').onclick = publish;
$('#discardBtn').onclick = async () => {
  if (!confirm('Buang semua perubahan yang belum diterbitkan?')) return;
  pending = {}; deleted = [];
  await loadContent(); refreshDirty();
  openSection(NAV.find(n => n.id === currentSection) || NAV.find(n => n.id === 'berita'));
};
$('#logoutBtn').onclick = () => { localStorage.removeItem(LS_TOKEN); location.reload(); };

if (token) { enter().catch(e => { $('#loginWrap').hidden = false; $('#app').hidden = true; $('#loginNote').textContent = 'Sesi lama tidak valid: ' + e.message; }); }
