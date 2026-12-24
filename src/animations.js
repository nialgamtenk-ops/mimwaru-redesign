/* Animasi halus untuk MI Muhammadiyah Waru — GSAP + ScrollTrigger.
   Jika CDN tidak tersedia atau pengguna meminta pengurangan gerak, semua konten tetap tampil. */
(function () {
  function init() {
    if (!window.gsap || !window.ScrollTrigger || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);

    // Intro: hirarki judul dahulu, kemudian foto dan detail.
    const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
    intro
      .from('.hero-badge', { autoAlpha: 0, y: 16, duration: .55 })
      .from('.hero h1', { autoAlpha: 0, y: 30, duration: .85 }, '-=.28')
      .from('.hero .lead', { autoAlpha: 0, y: 19, duration: .68 }, '-=.48')
      .from('.hero-cta .btn', { autoAlpha: 0, y: 14, duration: .52, stagger: .1 }, '-=.36')
      .from('.hero-mini', { autoAlpha: 0, duration: .55 }, '-=.25')
      .from('.hero-art .carousel', { autoAlpha: 0, x: 24, duration: 1.05 }, .16)
      .from('.hero-art .float-chip', { autoAlpha: 0, y: 16, duration: .52, stagger: .12 }, '-=.5');

    // Reveal sekali saat masuk viewport, tidak mengubah tampilan saat skrip belum termuat.
    gsap.utils.toArray('.reveal').forEach(el => {
      gsap.from(el, {
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        autoAlpha: 0,
        y: 28,
        duration: .85,
        ease: 'power2.out',
        clearProps: 'all'
      });
    });

    // Beri rasa kedalaman yang ringan pada gambar, tanpa mengganggu teks.
    if (window.matchMedia('(min-width: 861px)').matches) {
      gsap.fromTo('.sambutan-photo .frame img', { yPercent: -3 }, {
        yPercent: 3, ease: 'none',
        scrollTrigger: { trigger: '#sambutan', start: 'top bottom', end: 'bottom top', scrub: .8 }
      });
    }

    // Galeri: pinned horizontal — seksi dikunci, scroll bawah menggeser kartu.
    (function () {
      var sec = document.querySelector('.galeri');
      var track = sec && sec.querySelector('.gal-grid');
      if (!sec || !track) return;
      sec.classList.add('gal-pin');
      var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      gsap.to(track, {
        x: function () { return -dist(); },
        ease: 'none',
        scrollTrigger: {
          trigger: sec,
          start: 'top top',
          end: function () { return '+=' + dist(); },
          pin: true,
          scrub: .9,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });
    })();

    // Garis tipis / aksen pada kartu tampil bertahap.
    gsap.from('.stats .stat', {
      scrollTrigger: { trigger: '.stats', start: 'top 85%', once: true },
      autoAlpha: 0, y: 16, stagger: .12, duration: .7, ease: 'power2.out', clearProps: 'all'
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* ===== EFEK OPSIONAL (dinyalakan/dimatikan dari dashboard) =====
   Markup hanya ada bila efek aktif, jadi blok ini otomatis nop bila tidak. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Efek 1: word-reveal judul --- */
  var heads = document.querySelectorAll('[data-words]');
  function splitWords(el) {
    var rev = el.closest('.reveal');
    if (rev) rev.classList.remove('reveal');   // hindari animasi ganda
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) {
          var frag = document.createDocumentFragment();
          ch.nodeValue.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var i = document.createElement('i'); i.textContent = p;
            w.appendChild(i); frag.appendChild(w);
          });
          node.replaceChild(frag, ch);
        } else if (ch.nodeType === 1) walk(ch);
      });
    })(el);
  }
  heads.forEach(splitWords);

  function initWords() {
    if (!window.gsap || !window.ScrollTrigger || reduce || !heads.length) return;
    gsap.registerPlugin(ScrollTrigger);
    heads.forEach(function (el) {
      gsap.fromTo(el.querySelectorAll('.w>i'),
        { yPercent: 115, scaleY: 1.7, opacity: 0, transformOrigin: '50% 0%' },
        { yPercent: 0, scaleY: 1, opacity: 1, duration: .9, ease: 'power4.out', stagger: .035,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true }, clearProps: 'all' });
    });
  }

  function boot() { initWords(); initCount(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
