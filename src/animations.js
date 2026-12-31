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

    // Beri rasa kedalaman yang ringan pada gambar, tanpa mengganggu teks.
    if (window.matchMedia('(min-width: 861px)').matches) {
      gsap.fromTo('.sambutan-photo .frame img', { yPercent: -3 }, {
        yPercent: 3, ease: 'none',
        scrollTrigger: { trigger: '#sambutan', start: 'top bottom', end: 'bottom top', scrub: .8 }
      });
    }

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

  /* --- Efek 1: word-reveal judul (fail-safe: state sembunyi hanya via .js-anim) --- */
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
            var t = document.createElement('i'); t.textContent = p;
            w.appendChild(t); frag.appendChild(w);
          });
          node.replaceChild(frag, ch);
        } else if (ch.nodeType === 1) walk(ch);
      });
    })(el);
    var k = 0;
    Array.prototype.forEach.call(el.querySelectorAll('.w>i'), function (t) {
      t.style.transitionDelay = (k * 38) + 'ms'; k++;
    });
  }
  heads.forEach(splitWords);

  /* --- Reveal & word-reveal: IntersectionObserver murni, tanpa GSAP --- */
  function initReveals() {
    if (reduce) return;                                   // hemat gerak: semua tampil apa adanya
    if (!('IntersectionObserver' in window)) return;      // browser tua: semua tampil
    var els = document.querySelectorAll('.reveal, [data-words]');
    if (!els.length) return;
    document.documentElement.classList.add('js-anim');    // hanya sekarang state sembunyi boleh hidup
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add(en.target.hasAttribute('data-words') ? 'words-in' : 'visible');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  function boot() { initReveals(); initCount(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
