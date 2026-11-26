/* ==========================================================================
   SUYOG & RAKHI — LUXURY MARATHI WEDDING INVITATION INTERACTIONS
   Pure Vanilla JS · Zero Dependencies · Safe-Area & Accessibility Ready
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Convert ASCII digits to Marathi / Devanagari numerals
  var DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  function toMarathiDigits(value) {
    return String(value).replace(/\d/g, function (d) {
      return DEVANAGARI_DIGITS[Number(d)];
    });
  }

  function padTwo(num) {
    return num < 10 ? '0' + num : String(num);
  }

  /* ------------------------------------------------------------------------
     1. GOLDEN PARTICLES ON OPENING CURTAIN
     ------------------------------------------------------------------------ */
  var particleRafId = null;
  var particlesActive = false;

  function initCoverParticles() {
    var canvas = document.getElementById('cover-particles');
    if (!canvas || prefersReducedMotion) return;

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var particles = [];
    var count = window.innerWidth < 600 ? 28 : 48;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticle(randomY) {
      return {
        x: Math.random() * window.innerWidth,
        y: randomY ? Math.random() * window.innerHeight : window.innerHeight + 10,
        r: 0.9 + Math.random() * 2.1,
        vy: 0.25 + Math.random() * 0.55,
        vx: (Math.random() - 0.5) * 0.25,
        alpha: 0.2 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2
      };
    }

    resize();
    for (var i = 0; i < count; i++) {
      particles.push(createParticle(true));
    }

    window.addEventListener('resize', resize, { passive: true });
    particlesActive = true;

    function draw() {
      if (!particlesActive) return;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.y -= p.vy;
        p.x += p.vx + Math.sin(p.phase) * 0.12;
        p.phase += 0.02;

        if (p.y < -10) {
          particles[i] = createParticle(false);
          continue;
        }

        var twinkle = p.alpha * (0.65 + 0.35 * Math.sin(p.phase * 1.4));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(240, 214, 147, ' + twinkle.toFixed(3) + ')';
        ctx.fill();
      }

      particleRafId = window.requestAnimationFrame(draw);
    }

    particleRafId = window.requestAnimationFrame(draw);
  }

  function stopCoverParticles() {
    particlesActive = false;
    if (particleRafId !== null) {
      window.cancelAnimationFrame(particleRafId);
      particleRafId = null;
    }
  }

  /* ------------------------------------------------------------------------
     2. OPENING INVITATION & BACKGROUND AUDIO CONTROL
     ------------------------------------------------------------------------ */
  var cover = document.getElementById('cover');
  var openBtn = document.getElementById('open-btn');
  var audio = document.getElementById('bg-audio');
  var musicToggle = document.getElementById('music-toggle');
  var musicLabel = document.getElementById('music-label');

  function syncMusicUI(isPlaying) {
    if (!musicToggle) return;
    if (isPlaying) {
      musicToggle.classList.remove('is-paused');
      musicToggle.setAttribute('aria-pressed', 'true');
      musicToggle.setAttribute('aria-label', 'संगीत बंद करा');
      if (musicLabel) musicLabel.textContent = 'संगीत सुरू';
    } else {
      musicToggle.classList.add('is-paused');
      musicToggle.setAttribute('aria-pressed', 'false');
      musicToggle.setAttribute('aria-label', 'संगीत सुरू करा');
      if (musicLabel) musicLabel.textContent = 'संगीत बंद';
    }
  }

  function startAudioSafely() {
    if (!audio) return;
    try {
      var playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(function () {
          syncMusicUI(true);
        }).catch(function () {
          syncMusicUI(false);
        });
      } else {
        syncMusicUI(!audio.paused);
      }
    } catch (err) {
      syncMusicUI(false);
    }
  }

  function openInvitation() {
    if (!cover) return;

    document.body.classList.remove('is-locked');
    cover.classList.add('is-opening');
    cover.setAttribute('aria-hidden', 'true');

    if (musicToggle) {
      musicToggle.classList.add('is-visible');
    }

    startAudioSafely();

    window.setTimeout(function () {
      cover.style.display = 'none';
      stopCoverParticles();
      triggerInitialReveals();
    }, prefersReducedMotion ? 50 : 1150);
  }

  if (openBtn) {
    openBtn.addEventListener('click', openInvitation);
  }

  if (musicToggle && audio) {
    musicToggle.addEventListener('click', function () {
      if (audio.paused) {
        startAudioSafely();
      } else {
        audio.pause();
        syncMusicUI(false);
      }
    });

    audio.addEventListener('play', function () { syncMusicUI(true); });
    audio.addEventListener('pause', function () { syncMusicUI(false); });
  }

  /* ------------------------------------------------------------------------
     3. WEDDING COUNTDOWN (14 December 2026, 12:21 PM IST)
     ------------------------------------------------------------------------ */
  var WEDDING_TIME = new Date('2026-12-14T12:21:00+05:30').getTime();
  var cdContainer = document.getElementById('countdown');
  var cdDone = document.getElementById('countdown-done');
  var elDays = document.getElementById('cd-days');
  var elHours = document.getElementById('cd-hours');
  var elMins = document.getElementById('cd-mins');
  var elSecs = document.getElementById('cd-secs');

  function updateCountdown() {
    if (!cdContainer || !elDays) return;

    var diff = WEDDING_TIME - Date.now();
    if (diff <= 0) {
      cdContainer.style.display = 'none';
      if (cdDone) cdDone.hidden = false;
      return;
    }

    var totalSeconds = Math.floor(diff / 1000);
    var days = Math.floor(totalSeconds / 86400);
    var hours = Math.floor((totalSeconds % 86400) / 3600);
    var mins = Math.floor((totalSeconds % 3600) / 60);
    var secs = totalSeconds % 60;

    elDays.textContent = toMarathiDigits(days);
    elHours.textContent = toMarathiDigits(padTwo(hours));
    elMins.textContent = toMarathiDigits(padTwo(mins));
    elSecs.textContent = toMarathiDigits(padTwo(secs));
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     4. SCROLL REVEAL & SUBTLE PARALLAX
     ------------------------------------------------------------------------ */
  var revealElements = document.querySelectorAll('.reveal');

  function triggerInitialReveals() {
    var vh = window.innerHeight || 800;
    for (var i = 0; i < revealElements.length; i++) {
      var rect = revealElements[i].getBoundingClientRect();
      if (rect.top < vh * 0.95) {
        revealElements[i].classList.add('is-revealed');
      }
    }
  }

  function initScrollReveal() {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      for (var i = 0; i < revealElements.length; i++) {
        revealElements[i].classList.add('is-revealed');
      }
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add('is-revealed');
          observer.unobserve(entries[i].target);
        }
      }
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -32px 0px'
    });

    for (var j = 0; j < revealElements.length; j++) {
      observer.observe(revealElements[j]);
    }
  }

  function initSubtleParallax() {
    if (prefersReducedMotion) return;
    var parallaxNodes = document.querySelectorAll('[data-parallax]');
    if (!parallaxNodes.length) return;

    var ticking = false;
    function applyParallax() {
      ticking = false;
      var scrollY = window.scrollY || window.pageYOffset || 0;
      if (scrollY > window.innerHeight * 1.6) return;

      for (var i = 0; i < parallaxNodes.length; i++) {
        var speed = parseFloat(parallaxNodes[i].getAttribute('data-parallax')) || 0;
        var offset = Math.max(-22, Math.min(22, scrollY * speed));
        parallaxNodes[i].style.transform = 'translate3d(0, ' + offset.toFixed(1) + 'px, 0)';
      }
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(applyParallax);
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     5. COUPLE PHOTO GALLERY CAROUSEL & LIGHTBOX
     ------------------------------------------------------------------------ */
  var track = document.getElementById('gallery-track');
  var dotsWrap = document.getElementById('gallery-dots');
  var prevBtn = document.getElementById('gallery-prev');
  var nextBtn = document.getElementById('gallery-next');
  var cards = track ? track.querySelectorAll('.gallery-card') : [];

  function scrollToCard(index) {
    if (!track || !cards[index]) return;
    var card = cards[index];
    var targetLeft = card.offsetLeft - (track.clientWidth - card.clientWidth) / 2;
    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  }

  function getActiveCardIndex() {
    if (!track || !cards.length) return 0;
    var center = track.scrollLeft + track.clientWidth / 2;
    var bestIdx = 0;
    var bestDist = Infinity;

    for (var i = 0; i < cards.length; i++) {
      var cardCenter = cards[i].offsetLeft + cards[i].clientWidth / 2;
      var dist = Math.abs(cardCenter - center);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function updateGalleryDots() {
    if (!dotsWrap) return;
    var active = getActiveCardIndex();
    var dotButtons = dotsWrap.children;
    for (var i = 0; i < dotButtons.length; i++) {
      dotButtons[i].setAttribute('aria-current', i === active ? 'true' : 'false');
    }
  }

  function initGallery() {
    if (!track || !cards.length) return;

    if (dotsWrap) {
      for (var i = 0; i < cards.length; i++) {
        (function (idx) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.setAttribute('aria-label', 'फोटो ' + toMarathiDigits(idx + 1));
          dot.addEventListener('click', function () {
            scrollToCard(idx);
          });
          dotsWrap.appendChild(dot);
        })(i);
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        var idx = Math.max(0, getActiveCardIndex() - 1);
        scrollToCard(idx);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        var idx = Math.min(cards.length - 1, getActiveCardIndex() + 1);
        scrollToCard(idx);
      });
    }

    track.addEventListener('scroll', updateGalleryDots, { passive: true });
    updateGalleryDots();
  }

  /* Lightbox */
  var lightbox = document.getElementById('lightbox');
  var lbBackdrop = document.getElementById('lightbox-backdrop');
  var lbImg = document.getElementById('lightbox-img');
  var lbText = document.getElementById('lightbox-text');
  var lbCounter = document.getElementById('lightbox-counter');
  var lbClose = document.getElementById('lightbox-close');
  var lbPrev = document.getElementById('lightbox-prev');
  var lbNext = document.getElementById('lightbox-next');
  var lbFigure = document.getElementById('lightbox-figure');

  var currentSlide = 0;
  var lastFocusedEl = null;

  var galleryData = [];
  for (var g = 0; g < cards.length; g++) {
    var imgEl = cards[g].querySelector('img');
    var capEl = cards[g].querySelector('.cap-text');
    galleryData.push({
      src: imgEl ? imgEl.getAttribute('src') : '',
      alt: imgEl ? imgEl.getAttribute('alt') : '',
      caption: capEl ? capEl.textContent : ''
    });
  }

  function renderLightbox(index) {
    if (!galleryData.length || !lbImg) return;
    currentSlide = (index + galleryData.length) % galleryData.length;
    var item = galleryData[currentSlide];
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    if (lbText) lbText.textContent = item.caption;
    if (lbCounter) {
      lbCounter.textContent = toMarathiDigits(currentSlide + 1) + ' / ' + toMarathiDigits(galleryData.length);
    }
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocusedEl = document.activeElement;
    renderLightbox(index);
    lightbox.hidden = false;
    document.body.classList.add('is-locked');
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.classList.remove('is-locked');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function initLightbox() {
    if (!lightbox || !cards.length) return;

    for (var i = 0; i < cards.length; i++) {
      (function (idx) {
        var trigger = cards[idx].querySelector('.gallery-trigger');
        if (trigger) {
          trigger.addEventListener('click', function () {
            openLightbox(idx);
          });
        }
      })(i);
    }

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbBackdrop) lbBackdrop.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', function () { renderLightbox(currentSlide - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { renderLightbox(currentSlide + 1); });

    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') renderLightbox(currentSlide - 1);
      else if (e.key === 'ArrowRight') renderLightbox(currentSlide + 1);
    });

    // Touch swipe support inside Lightbox
    if (lbFigure) {
      var touchStartX = 0;
      lbFigure.addEventListener('touchstart', function (e) {
        if (e.touches && e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
        }
      }, { passive: true });

      lbFigure.addEventListener('touchend', function (e) {
        if (!e.changedTouches || !e.changedTouches.length) return;
        var deltaX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 45) {
          renderLightbox(deltaX > 0 ? currentSlide - 1 : currentSlide + 1);
        }
      }, { passive: true });
    }
  }

  /* ------------------------------------------------------------------------
     INITIALIZE ON DOM READY
     ------------------------------------------------------------------------ */
  initCoverParticles();
  initScrollReveal();
  initSubtleParallax();
  initGallery();
  initLightbox();
})();
