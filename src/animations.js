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

    // Garis tipis / aksen pada kartu tampil bertahap.
    gsap.from('.stats .stat', {
      scrollTrigger: { trigger: '.stats', start: 'top 85%', once: true },
      autoAlpha: 0, y: 16, stagger: .12, duration: .7, ease: 'power2.out', clearProps: 'all'
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
