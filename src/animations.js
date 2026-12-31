/* Animasi halus untuk MI Muhammadiyah Waru — GSAP + ScrollTrigger.
   Jika CDN tidak tersedia atau pengguna meminta pengurangan gerak, semua konten tetap tampil. */
/* Animasi situs: reveal, word-reveal, count-up — semua via IntersectionObserver + CSS.
   Tanpa JS / tanpa IO / hemat gerak: seluruh konten tetap terlihat. */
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
