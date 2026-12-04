/* Intervals Pro — small, dependency-free site script. */
(function () {
  var doc = document.documentElement;
  doc.classList.remove('no-js');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile nav */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* Header timeline: one segment per page section, filled as you scroll (like interval progress) */
  var timeline = document.querySelector('.timeline');
  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-interval]'));
  var fills = [];
  if (timeline && sections.length) {
    sections.forEach(function (s) {
      var seg = document.createElement('span');
      var fill = document.createElement('i');
      fill.style.setProperty('--c', s.getAttribute('data-interval'));
      seg.appendChild(fill);
      timeline.appendChild(seg);
      fills.push(fill);
    });
    var ticking = false;
    var update = function () {
      ticking = false;
      var mid = window.scrollY + window.innerHeight * 0.5;
      sections.forEach(function (s, i) {
        var top = s.offsetTop, h = s.offsetHeight || 1;
        var p = Math.min(1, Math.max(0, (mid - top) / h));
        fills[i].style.transform = 'scaleX(' + p.toFixed(3) + ')';
      });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* Reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* Hero: a live interval timer that loops through a short workout */
  var hero = document.querySelector('.hero');
  var ring = document.querySelector('.ring .prog');
  var chipName = document.querySelector('.live-chip .name');
  var chipTime = document.querySelector('.live-chip .time');
  if (hero && ring && chipName && chipTime) {
    var plan = [
      { name: 'Sprint', secs: 20, color: '#30d158', glow: 'rgba(48,209,88,0.30)' },
      { name: 'Recover', secs: 10, color: '#0a84ff', glow: 'rgba(10,132,255,0.32)' },
      { name: 'Plank', secs: 15, color: '#ff9f0a', glow: 'rgba(255,159,10,0.26)' },
      { name: 'Breathe', secs: 10, color: '#bf5af2', glow: 'rgba(191,90,242,0.28)' }
    ];
    var r = parseFloat(ring.getAttribute('r'));
    var C = 2 * Math.PI * r;
    ring.style.strokeDasharray = C.toFixed(2);
    var idx = 0, start = 0;
    var setInterval_ = function (i) {
      var it = plan[i];
      hero.style.setProperty('--hero-color', it.color);
      hero.style.setProperty('--hero-glow', it.glow);
      chipName.textContent = it.name;
    };
    var fmt = function (s) { return '00:' + (s < 10 ? '0' : '') + s; };
    if (reduceMotion) {
      setInterval_(0);
      ring.style.strokeDashoffset = (C * 0.3).toFixed(2);
      chipTime.textContent = fmt(14);
    } else {
      setInterval_(0);
      var frame = function (t) {
        if (!start) start = t;
        var it = plan[idx];
        var elapsed = (t - start) / 1000;
        if (elapsed >= it.secs) {
          idx = (idx + 1) % plan.length; start = t; elapsed = 0; setInterval_(idx); it = plan[idx];
        }
        var remaining = it.secs - elapsed;
        ring.style.strokeDashoffset = (C * (1 - remaining / it.secs)).toFixed(2);
        chipTime.textContent = fmt(Math.ceil(remaining));
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }
  }

  /* Table of contents highlight on document pages */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc a'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var tio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove('active'); });
          var a = map[e.target.id]; if (a) a.classList.add('active');
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) tio.observe(el); });
  }

  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
