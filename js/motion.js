/* Page motion: GSAP + ScrollTrigger, Lenis smooth scrolling */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var desktop = window.innerWidth > 820;

  if (reduce || !hasGsap) { root.classList.remove('gs'); root.classList.add('gs-fallback'); return; }
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'expo.out', duration: 1.2 });

  /* ---------- smooth scrolling ---------- */
  var lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.2, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      var target = (id === '#' || id === '#top') ? 0 : document.querySelector(id);
      if (target === null) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: target === 0 ? 0 : -80, duration: 1.6 });
      else window.scrollTo({ top: target === 0 ? 0 : target.getBoundingClientRect().top + scrollY - 80, behavior: 'smooth' });
    });
  });

  /* ---------- helpers ---------- */
  function splitWords(el) {
    if (!el || el.dataset.split) return [];
    var text = el.textContent.trim();
    el.dataset.split = '1';
    el.setAttribute('aria-label', text);
    // keep <br> line breaks
    var html = el.innerHTML.split(/<br\s*\/?>/i).map(function (line) {
      var tmp = document.createElement('div'); tmp.innerHTML = line;
      return tmp.textContent.trim().split(/\s+/).filter(Boolean).map(function (w) {
        return '<span class="gsw" aria-hidden="true"><span>' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span></span>';
      }).join(' ');
    }).join('<br>');
    el.innerHTML = html;
    return el.querySelectorAll('.gsw > span');
  }
  function st(trigger, start) { return { trigger: trigger, start: start || 'top 85%', once: true }; }

  /* ---------- header + progress bar ---------- */
  var hdr = document.querySelector('.hdr');
  var bar = document.createElement('div'); bar.className = 'scroll-bar'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (self) {
      gsap.set(bar, { scaleX: self.progress });
      if (hdr) hdr.classList.toggle('scrolled', self.scroll() > 8);
    }
  });

  /* ---------- hero intro ---------- */
  var hero = document.querySelector('.hero');
  if (hero) {
    var h1Words = splitWords(hero.querySelector('h1'));
    var tl = gsap.timeline({ delay: 0.1 });
    tl.fromTo('.hero-frame .hero', { clipPath: 'inset(6% 4% 6% 4% round 40px)', scale: 0.98 }, { clipPath: 'inset(0% 0% 0% 0% round 30px)', scale: 1, duration: 1.6, ease: 'expo.inOut' })
      .fromTo('.hero .slide.on img', { scale: 1.25 }, { scale: 1, duration: 2.4, ease: 'expo.out', clearProps: 'transform' }, 0.1)
      .fromTo('.hero .eyebrow', { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 1 }, 0.7)
      .fromTo(h1Words, { yPercent: 110, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.3, stagger: 0.08 }, 0.75)
      .set('.hero h1', { autoAlpha: 1 }, 0.75)
      .fromTo('.hero h1 + p', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.1 }, 1.05)
      .fromTo('.hero .wrap .btn', { autoAlpha: 0, y: 24, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1, stagger: 0.1 }, 1.2)
      .fromTo('.hero-ctrl', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1 }, 1.4)
      .fromTo('.hl-box', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1.3 }, 1.2)
      .from('.hl-box .feat', { autoAlpha: 0, y: 24, stagger: 0.09, duration: 1 }, 1.45)
      .from('.hl-box .feat svg', { scale: 0.4, rotate: -25, autoAlpha: 0, stagger: 0.09, duration: 1, ease: 'back.out(2.2)' }, 1.55)
      .add(function () { root.classList.add('gs-ready'); });
    // hero content drifts and fades as you scroll past it
    gsap.to('.hero .wrap', { yPercent: -18, autoAlpha: 0.15, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero .slides, .hero .slide-wrap', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  } else { root.classList.add('gs-ready'); }

  /* ---------- marquee driven by scroll speed ---------- */
  document.querySelectorAll('.mq-row').forEach(function (row, i) {
    var track = row.querySelector('.mq-track');
    var dir = i % 2 ? 1 : -1;
    var x = dir > 0 ? -track.scrollWidth / 2 : 0;
    var base = 0.55, boost = 0;
    gsap.ticker.add(function () {
      var v = lenis ? Math.min(Math.abs(lenis.velocity) * 0.12, 6) : 0;
      boost += (v - boost) * 0.08;
      x += dir * (base + boost);
      var half = track.scrollWidth / 2;
      if (x <= -half) x += half;
      if (x >= 0) x -= half;
      track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
    });
  });
  gsap.from('.mq-row', { autoAlpha: 0, xPercent: function (i) { return i % 2 ? 6 : -6; }, duration: 1.4, stagger: 0.12, scrollTrigger: st('.mq', 'top 90%') });

  /* ---------- section headings + eyebrows + stitch lines ---------- */
  document.querySelectorAll('.sec h2.h2, .band h2').forEach(function (h) {
    var words = splitWords(h);
    gsap.fromTo(words, { yPercent: 110, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 1.2, stagger: 0.06, scrollTrigger: st(h) });
  });
  document.querySelectorAll('.sec .eyebrow').forEach(function (e) {
    gsap.fromTo(e, { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 1, scrollTrigger: st(e, 'top 90%') });
  });
  document.querySelectorAll('.stitch').forEach(function (s) {
    gsap.fromTo(s, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: 'power3.inOut', delay: 0.2, scrollTrigger: st(s, 'top 92%') });
  });
  document.querySelectorAll('.sec-head p, .sec .muted').forEach(function (p) {
    if (p.closest('.svc, .grev, .feat, .why-item, .hl-box')) return;
    gsap.fromTo(p, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 1.1, delay: 0.15, scrollTrigger: st(p, 'top 90%') });
  });

  /* ---------- image reveals: wipe up + settle ---------- */
  function imageReveal(img, opts) {
    var box = img.parentElement;
    gsap.fromTo(box, { clipPath: 'inset(100% 0% 0% 0% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: st(box, 'top 85%') });
    gsap.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 2, ease: 'expo.out', scrollTrigger: st(box, 'top 85%'), clearProps: opts && opts.keep ? '' : 'transform' });
  }
  var aboutImg = document.querySelector('#about .g-2 > img');
  if (aboutImg) {
    var wrap = document.createElement('div');
    wrap.className = 'clipwrap'; wrap.style.borderRadius = getComputedStyle(aboutImg).borderRadius;
    aboutImg.parentNode.insertBefore(wrap, aboutImg); wrap.appendChild(aboutImg);
    imageReveal(aboutImg, { keep: true });
    if (desktop) gsap.fromTo(aboutImg, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  var whyImg = document.querySelector('.why-img img');
  if (whyImg) {
    imageReveal(whyImg, { keep: true });
    if (desktop) gsap.fromTo(whyImg, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: whyImg.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    var badge = document.querySelector('.why-img .badge');
    if (badge) gsap.from(badge, { autoAlpha: 0, y: 30, scale: 0.9, duration: 1.1, ease: 'back.out(1.6)', delay: 0.7, scrollTrigger: st(badge.parentElement, 'top 80%') });
  }
  document.querySelectorAll('#about li, #about .check').forEach(function () {});
  gsap.from('#about ul li', { autoAlpha: 0, x: -20, stagger: 0.1, duration: 1, scrollTrigger: st('#about ul', 'top 88%') });

  /* ---------- services bento ---------- */
  var bento = document.querySelector('.bento');
  if (bento) {
    var cards = bento.querySelectorAll('.svc');
    gsap.fromTo(cards, { autoAlpha: 0, y: 70, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.4, stagger: { each: 0.11, from: 'start' }, scrollTrigger: st(bento, 'top 82%') });
    cards.forEach(function (c) {
      var img = c.querySelector('img');
      if (img) gsap.fromTo(img, { scale: 1.35 }, { scale: 1.05, duration: 2.2, ease: 'expo.out', scrollTrigger: st(bento, 'top 82%') });
      var txt = c.querySelectorAll('h3, p, .more');
      gsap.from(txt, { autoAlpha: 0, y: 18, stagger: 0.07, duration: 1, delay: 0.5, scrollTrigger: st(bento, 'top 82%') });
    });
  }

  /* ---------- why choose us ---------- */
  gsap.fromTo('.why-item', { autoAlpha: 0, x: 50 }, { autoAlpha: 1, x: 0, duration: 1.2, stagger: 0.12, scrollTrigger: st('.why-item', 'top 88%') });
  gsap.from('.why-item svg', { scale: 0.3, rotate: -30, autoAlpha: 0, duration: 1, stagger: 0.12, ease: 'back.out(2.4)', delay: 0.3, scrollTrigger: st('.why-item', 'top 88%') });

  /* ---------- projects grid ---------- */
  var ptiles = document.querySelectorAll('#projects .ptile');
  if (ptiles.length) {
    gsap.fromTo(ptiles, { autoAlpha: 0, y: 60, scale: 0.92, rotate: function (i) { return (i % 3 - 1) * 2; } },
      { autoAlpha: 1, y: 0, scale: 1, rotate: 0, duration: 1.4, stagger: { each: 0.08, grid: 'auto', from: 'center' }, scrollTrigger: st('#projects .g-3', 'top 82%') });
    ptiles.forEach(function (t) { var i = t.querySelector('img'); if (i) gsap.fromTo(i, { scale: 1.3 }, { scale: 1, duration: 2, ease: 'expo.out', scrollTrigger: st('#projects .g-3', 'top 82%'), clearProps: 'transform' }); });
  }

  /* ---------- tiktok strip ---------- */
  var tt = document.querySelectorAll('.tt-grid .ttile');
  if (tt.length) {
    gsap.fromTo(tt, { autoAlpha: 0, y: 90, rotate: function (i) { return [-6, -2, 2, 6][i % 4]; } },
      { autoAlpha: 1, y: 0, rotate: 0, duration: 1.4, stagger: 0.1, scrollTrigger: st('.tt-grid', 'top 85%') });
    if (desktop) tt.forEach(function (t, i) {
      gsap.fromTo(t, { y: i % 2 ? 30 : -10 }, { y: i % 2 ? -30 : 10, ease: 'none', scrollTrigger: { trigger: '.tt-grid', start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  /* ---------- reviews ---------- */
  var gsum = document.querySelector('.gsum');
  if (gsum) {
    gsap.fromTo(gsum, { autoAlpha: 0, y: 40, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.3, scrollTrigger: st(gsum) });
    var score = gsum.querySelector('.score');
    if (score) {
      var o = { v: 0 };
      gsap.to(o, { v: 5, duration: 1.8, ease: 'power3.out', scrollTrigger: st(gsum), onUpdate: function () { score.textContent = o.v.toFixed(1); } });
    }
  }
  gsap.fromTo('.grev', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1.3, stagger: 0.12, scrollTrigger: st('.grev', 'top 88%') });
  document.querySelectorAll('.gstars').forEach(function (s) {
    gsap.from(s.querySelectorAll('svg'), { scale: 0, rotate: -45, autoAlpha: 0, duration: 0.8, stagger: 0.07, ease: 'back.out(3)', delay: 0.3, scrollTrigger: st(s, 'top 92%') });
  });

  /* ---------- CTA band ---------- */
  var band = document.querySelector('.band');
  if (band) {
    gsap.fromTo(band, { autoAlpha: 0, scale: 0.92, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 1.4, scrollTrigger: st(band) });
    gsap.from(band.querySelectorAll('.btn'), { autoAlpha: 0, x: 30, duration: 1.1, delay: 0.4, scrollTrigger: st(band) });
  }

  /* ---------- contact + form ---------- */
  gsap.fromTo('#contact .info', { autoAlpha: 0, x: -60 }, { autoAlpha: 1, x: 0, duration: 1.4, scrollTrigger: st('#contact', 'top 80%') });
  gsap.fromTo('#contact .formcard', { autoAlpha: 0, x: 60 }, { autoAlpha: 1, x: 0, duration: 1.4, delay: 0.1, scrollTrigger: st('#contact', 'top 80%') });
  gsap.from('#contact .info-row', { autoAlpha: 0, y: 20, stagger: 0.08, duration: 1, delay: 0.4, scrollTrigger: st('#contact', 'top 80%') });
  gsap.from('#contact .fld', { autoAlpha: 0, y: 20, stagger: 0.06, duration: 1, delay: 0.5, scrollTrigger: st('#contact', 'top 80%') });

  /* ---------- footer ---------- */
  gsap.from('.foot .g-foot > *', { autoAlpha: 0, y: 40, stagger: 0.1, duration: 1.2, scrollTrigger: st('.foot', 'top 92%') });

  /* ---------- pointer effects (mouse only) ---------- */
  if (fine) {
    document.querySelectorAll('.bento .svc, .ttile, .ptile').forEach(function (c) {
      var rx = gsap.quickTo(c, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      var ry = gsap.quickTo(c, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      gsap.set(c, { transformPerspective: 900 });
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        rx(-((e.clientY - r.top) / r.height - 0.5) * 7);
        ry(((e.clientX - r.left) / r.width - 0.5) * 9);
      });
      c.addEventListener('pointerleave', function () { rx(0); ry(0); });
    });
    document.querySelectorAll('.btn-red, .btn-ghost, .btn-line, .arrow').forEach(function (b) {
      var mx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' });
      var my = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.2);
        my((e.clientY - r.top - r.height / 2) * 0.3);
      });
      b.addEventListener('pointerleave', function () { mx(0); my(0); });
    });
  }

  /* make sure positions are right once images load */
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
