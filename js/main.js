/* The Stitch Lab site script */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* hero slider */
  var hero = document.querySelector('[data-slider]');
  if (hero) {
    var slides = hero.querySelectorAll('.slide');
    var dots = hero.querySelectorAll('.dot');
    var cur = 0, timer = null;
    function show(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('on', k === cur); s.setAttribute('aria-hidden', k === cur ? 'false' : 'true'); });
      dots.forEach(function (d, k) { d.classList.toggle('on', k === cur); d.setAttribute('aria-current', k === cur ? 'true' : 'false'); });
    }
    function start() { stop(); if (!reduce) timer = setInterval(function () { show(cur + 1); }, 5500); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    dots.forEach(function (d) { d.addEventListener('click', function () { show(+d.getAttribute('data-slide')); start(); }); });
    var prev = hero.querySelector('[data-prev]'), next = hero.querySelector('[data-next]');
    if (prev) prev.addEventListener('click', function () { show(cur - 1); start(); });
    if (next) next.addEventListener('click', function () { show(cur + 1); start(); });
    hero.addEventListener('mouseenter', stop); hero.addEventListener('mouseleave', start);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    start();
  }

  /* projects filter */
  var gallery = document.querySelector('[data-gallery]');
  if (gallery) {
    var btns = document.querySelectorAll('[data-filter]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filter');
        btns.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        gallery.querySelectorAll('.mtile').forEach(function (t) { t.hidden = !(f === 'All' || t.getAttribute('data-cat') === f); });
      });
    });
  }

  /* Formspree quote form */
  document.querySelectorAll('form[data-formspree]').forEach(function (form) {
    var status = form.querySelector('.form-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var label = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      if (status) { status.className = 'form-status'; status.textContent = ''; }
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (res.ok) {
            form.reset();
            if (status) { status.className = 'form-status ok'; status.textContent = 'Thanks! Your quote request was sent. We’ll get back to you within an hour.'; }
          } else {
            var msg = (res.d && res.d.errors && res.d.errors.map(function (x) { return x.message; }).join(', ')) || 'Something went wrong. Please try again or message us on WhatsApp.';
            if (status) { status.className = 'form-status err'; status.textContent = msg; }
          }
        })
        .catch(function () { if (status) { status.className = 'form-status err'; status.textContent = 'Network error. Please try again or message us on WhatsApp.'; } })
        .finally(function () { if (btn) { btn.disabled = false; btn.innerHTML = label; } });
    });
  });

  /* footer year */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

/* ===== scroll motion ===== */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  if (!reduce) root.classList.add('motion');

  /* what animates, and how */
  var groups = [
    ['.eyebrow, .sec h2.h2, .sec-head p, .stitch', ''],
    ['.hl-box .feat', 'stagger'],
    ['.why-item, .info-row', 'stagger-l'],
    ['.bento .svc, .g-3 > *, .tt-grid .ttile, .gal .tile, .vcard, .step, .mtile', 'stagger'],
    ['.why-img, .sr-img, .g-2 > img, .phero-frame + section .g-2 > div:first-child > img', 'img'],
    ['.srow > div:not(.sr-img), .gsum, .band, .promise, .info, .formcard, .filters', ''],
    ['.foot .g-foot > *', 'stagger']
  ];
  var seen = new Set();
  groups.forEach(function (g) {
    document.querySelectorAll(g[0]).forEach(function (el) {
      if (seen.has(el) || el.closest('.hero') || el.closest('.phero')) return;
      seen.add(el);
      el.classList.add('rv');
      if (g[1] === 'img') el.classList.add('rv-img');
      if (g[1] === 'stagger-l') el.classList.add('rv-l');
      if (g[1].indexOf('stagger') === 0) {
        var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.matches(g[0]); });
        var i = sibs.indexOf(el);
        el.style.setProperty('--d', Math.min(i, 6) * 90 + 'ms');
      }
    });
  });

  if (reduce) return;

  var pending = new Set(seen);
  function reveal(el) {
    if (!pending.has(el)) return;
    pending.delete(el);
    el.classList.add('in');
    io.unobserve(el);
      /* hand control back to each element's own hover transitions once revealed */
    var d = parseInt(el.style.getPropertyValue('--d')) || 0;
    setTimeout(function () { el.style.willChange = 'auto'; el.classList.remove('rv', 'rv-l', 'rv-r', 'rv-z', 'rv-img', 'in'); el.style.removeProperty('--d'); }, d + 1500);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting || e.boundingClientRect.top < 0) reveal(e.target); });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
  seen.forEach(function (el) { io.observe(el); });

  /* header shadow, banner drift, progress bar */
  var hdr = document.querySelector('.hdr');
  var bannerImg = document.querySelector('.phero img');
  var bar = document.createElement('div'); bar.className = 'scroll-bar'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (hdr) hdr.classList.toggle('scrolled', y > 8);
    if (bannerImg && y < 900 && window.innerWidth > 820) bannerImg.style.transform = 'translate3d(0,' + (y * 0.18) + 'px,0) scale(1.06)';
    /* fast scrolling can skip past an element between frames; reveal anything already passed */
    if (pending.size) pending.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight * 0.92) reveal(el); });
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();

/* mobile menu */
(function(){var b=document.querySelector('.menu-btn'),m=document.getElementById('mnav');if(!b||!m)return;
function set(o){b.setAttribute('aria-expanded',o?'true':'false');b.setAttribute('aria-label',o?'Close menu':'Open menu');m.hidden=!o;}
b.addEventListener('click',function(){set(m.hidden);});
m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){set(false);});});
document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false);});
window.addEventListener('resize',function(){if(window.innerWidth>820)set(false);});})();

/* smooth scrolling */
(function(){
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||typeof Lenis==='undefined')return;
  var lenis=new Lenis({duration:1.15,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t));},smoothWheel:true,wheelMultiplier:1});
  function raf(t){lenis.raf(t);requestAnimationFrame(raf);} requestAnimationFrame(raf);
  document.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var id=a.getAttribute('href');if(id.length<2&&id!=='#')return;var el=id==='#'||id==='#top'?0:document.querySelector(id);if(el===null)return;e.preventDefault();lenis.scrollTo(el,{offset:id==='#top'||el===0?0:-80});});});
  window.__lenis=lenis;
})();
