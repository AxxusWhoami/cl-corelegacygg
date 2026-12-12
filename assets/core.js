(function () {
  'use strict';

  // ===== Snowfall =====
  (function snowfall() {
    var container = document.getElementById('snowContainer');
    if (!container) return;
    document.addEventListener('visibilitychange', function () {
      document.body.classList.toggle('page-hidden', document.hidden);
    });
    var isMobile = window.matchMedia('(max-width: 768px)').matches;
    var count = isMobile ? 12 : 28;
    for (var i = 0; i < count; i++) {
      var p = document.createElement('div');
      p.className = 'snow-particle';
      var size = Math.random() * 4 + 1;
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.left = Math.random() * 100 + '%';
      p.style.top = Math.random() * 100 + '%';
      p.style.opacity = (Math.random() * 0.8 + 0.2).toString();
      p.style.animationDuration = (Math.random() * 8 + 5) + 's';
      p.style.animationDelay = (Math.random() * 10) + 's';
      container.appendChild(p);
    }
  })();

  // ===== Header scroll effect =====
  (function headerScroll() {
    var header = document.getElementById('header');
    if (!header) return;
    window.addEventListener('scroll', function () {
      if (window.scrollY > 60) {
        header.style.borderBottomColor = '#1a3a5a66';
        header.style.background = 'linear-gradient(180deg, rgba(2,14,30,0.95) 0%, rgba(2,14,30,0.85) 100%)';
      } else {
        header.style.borderBottomColor = 'transparent';
        header.style.background = 'linear-gradient(180deg, rgba(2,14,30,0.92) 0%, rgba(2,14,30,0.6) 80%, transparent 100%)';
      }
    });
  })();

  // ===== Mobile nav toggle =====
  (function mobileNav() {
    var toggle = document.getElementById('mobileToggle');
    var nav = document.getElementById('mobileNav');
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'mobileNav');
    toggle.addEventListener('click', function () {
      var isHidden = nav.style.display === 'none' || !nav.style.display;
      nav.style.display = isHidden ? 'flex' : 'none';
      nav.classList.toggle('hidden', !isHidden);
      toggle.setAttribute('aria-expanded', String(isHidden));
    });
  })();

  // ===== Reino dropdown (desktop hover/click + mobile accordion) =====
  (function reinoDropdown() {
    var dropdowns = document.querySelectorAll('.nav-dropdown');
    if (dropdowns.length === 0) return;
    dropdowns.forEach(function (dd) {
      var toggle = dd.querySelector('.nav-dropdown-toggle');
      if (!toggle) return;
      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = dd.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(open));
        dropdowns.forEach(function (other) {
          if (other !== dd) {
            other.classList.remove('open');
            var t = other.querySelector('.nav-dropdown-toggle');
            if (t) t.setAttribute('aria-expanded', 'false');
          }
        });
      });
    });
    document.addEventListener('click', function (e) {
      dropdowns.forEach(function (dd) {
        if (!dd.contains(e.target)) {
          dd.classList.remove('open');
          var t = dd.querySelector('.nav-dropdown-toggle');
          if (t) t.setAttribute('aria-expanded', 'false');
        }
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        dropdowns.forEach(function (dd) {
          dd.classList.remove('open');
          var t = dd.querySelector('.nav-dropdown-toggle');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
      }
    });
  })();

  // ===== Mobile Reino accordion =====
  (function reinoMobileAccordion() {
    var toggles = document.querySelectorAll('.nav-mobile-dropdown-toggle');
    if (toggles.length === 0) return;
    toggles.forEach(function (toggle) {
      toggle.addEventListener('click', function () {
        var group = toggle.closest('.nav-dropdown-group');
        var panel = group ? group.nextElementSibling : toggle.nextElementSibling;
        if (!panel) return;
        var open = panel.style.display === 'block';
        panel.style.display = open ? 'none' : 'block';
        toggle.setAttribute('aria-expanded', String(!open));
        toggle.classList.toggle('open', !open);
      });
    });
  })();

  // ===== Reading progress bar (shared) =====
  (function readingProgress() {
    var bar = document.getElementById('readingProgress');
    if (!bar) return;
    function updateProgress() {
      var st = window.scrollY || document.documentElement.scrollTop;
      var sh = document.documentElement.scrollHeight - window.innerHeight;
      var pct = sh > 0 ? (st / sh) * 100 : 0;
      bar.style.width = pct + '%';
    }
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  })();

  // ===== Feature card cursor glow =====
  (function featureCardGlow() {
    var cards = document.querySelectorAll('.feature-card-glow');
    if (cards.length === 0) return;
    cards.forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--glow-x', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--glow-y', (e.clientY - rect.top) + 'px');
      });
    });
  })();

  // ===== Reveal on scroll =====
  (function revealOnScroll() {
    var els = document.querySelectorAll('.reveal');
    if (els.length === 0) return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -50px 0px' });
    els.forEach(function (el) { obs.observe(el); });

    setTimeout(function () {
      els.forEach(function (el) { if (!el.classList.contains('visible')) el.classList.add('visible'); });
    }, 3000);

    var gong = document.querySelector('.gong-reveal');
    if (gong) {
      var gongObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            gongObs.unobserve(e.target);
          }
        });
      }, { threshold: 0.25 });
      gongObs.observe(gong);
    }
  })();

  // ===== Hero audio toggle =====
  (function heroAudio() {
    var btn = document.getElementById('hero-audio-toggle');
    var audio = document.getElementById('hero-audio');
    var playIcon = document.getElementById('hero-audio-play-icon');
    var stopIcon = document.getElementById('hero-audio-stop-icon');
    if (!btn || !audio) return;
    btn.addEventListener('click', function () {
      if (audio.paused) {
        audio.play();
        playIcon.style.display = 'none';
        stopIcon.style.display = '';
        btn.setAttribute('aria-label', 'Detener música');
        btn.title = 'Detener música';
        btn.style.boxShadow = '0 0 24px rgba(77,189,232,0.4)';
      } else {
        audio.pause();
        audio.currentTime = 0;
        playIcon.style.display = '';
        stopIcon.style.display = 'none';
        btn.setAttribute('aria-label', 'Reproducir música');
        btn.title = 'Reproducir música';
        btn.style.boxShadow = '0 0 16px rgba(77,189,232,0.15)';
      }
    });
    audio.addEventListener('ended', function () {
      audio.currentTime = 0;
      playIcon.style.display = '';
      stopIcon.style.display = 'none';
      btn.setAttribute('aria-label', 'Reproducir música');
      btn.title = 'Reproducir música';
      btn.style.boxShadow = '0 0 16px rgba(77,189,232,0.15)';
    });
  })();

  // ===== Back-to-top button =====
  (function backToTop() {
    var btn = document.querySelector('.back-to-top');
    if (!btn) return;
    window.addEventListener('scroll', function () {
      if (window.scrollY > 400) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
    });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  })();

  // ===== Meta Pixel (deferred for performance) =====
  (function metaPixel() {
    function load() {
      if (window.fbq) return;
      var n = window.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!window._fbq) window._fbq = n;
      n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      var t = document.createElement('script');
      t.async = true;
      t.src = 'https://connect.facebook.net/en_US/fbevents.js';
      var s = document.getElementsByTagName('script')[0];
      s.parentNode.insertBefore(t, s);
      fbq('init', '1311164035421702');
      fbq('track', 'PageView');
    }
    if (document.readyState === 'complete') {
      load();
    } else {
      window.addEventListener('load', load);
    }
  })();
})();

// ===== News share buttons =====
(function newsShare() {
  'use strict';
  var buttons = document.querySelectorAll('.news-share-btn');
  if (!buttons.length) return;
  buttons.forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      var type = this.getAttribute('data-share');
      var article = this.closest('.news-item');
      if (!article) return;
      var title = article.getAttribute('aria-label') || document.title;
      var url = window.location.origin + window.location.pathname + '#' + article.id;
      if (type === 'facebook') {
        window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url), '_blank', 'noopener,noreferrer,width=600,height=400');
      } else if (type === 'twitter') {
        window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(title) + '&url=' + encodeURIComponent(url), '_blank', 'noopener,noreferrer,width=600,height=400');
      } else if (type === 'copy') {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(url).then(function() {
            btn.classList.add('news-share-copied');
            setTimeout(function() { btn.classList.remove('news-share-copied'); }, 2000);
          }).catch(function() {});
        } else {
          var tmp = document.createElement('textarea');
          tmp.value = url;
          document.body.appendChild(tmp);
          tmp.select();
          try { document.execCommand('copy'); } catch(e) {}
          document.body.removeChild(tmp);
          btn.classList.add('news-share-copied');
          setTimeout(function() { btn.classList.remove('news-share-copied'); }, 2000);
        }
      }
    });
  });
})();
