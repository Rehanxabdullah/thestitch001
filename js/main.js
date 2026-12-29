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

/* mobile menu */
(function(){var b=document.querySelector('.menu-btn'),m=document.getElementById('mnav');if(!b||!m)return;
function set(o){b.setAttribute('aria-expanded',o?'true':'false');b.setAttribute('aria-label',o?'Close menu':'Open menu');m.hidden=!o;}
b.addEventListener('click',function(){set(m.hidden);});
m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){set(false);});});
document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false);});
window.addEventListener('resize',function(){if(window.innerWidth>820)set(false);});})();
