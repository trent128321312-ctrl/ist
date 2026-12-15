/* ==========================================================================
   НАСТЯ • 7 МЕСЯЦЕВ ВМЕСТЕ
   js/main.js — интерактив страницы:
   • верхняя панель и полоса прогресса прокрутки;
   • плавный скролл по якорям;
   • появление блоков при прокрутке (IntersectionObserver);
   • переворот карточек «7 причин»;
   • парящие сердечки и лепестки;
   • фоновая музыка (assets/audio/our-song.mp3);
   • сюрприз: конфетти и появление купона.
   ========================================================================== */

(function () {
  'use strict';

  const reduceMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const $ = function (selector, context) {
    return (context || document).querySelector(selector);
  };

  const $$ = function (selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  };

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  /* ------------------------------------------------------------------
     Уведомление внизу экрана
     ------------------------------------------------------------------ */
  let toastTimer = null;

  function showToast(message, duration) {
    const toast = $('#toast');
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add('is-visible');

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, duration || 4600);
  }

  /* ------------------------------------------------------------------
     Верхняя панель и прогресс прокрутки
     ------------------------------------------------------------------ */
  function initHeader() {
    const topbar = $('#topbar');
    const progress = $('#scrollProgress');
    let framePending = false;

    function update() {
      framePending = false;

      const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;

      if (topbar) {
        topbar.classList.toggle('is-scrolled', scrollTop > 24);
      }

      if (progress) {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = scrollable > 0 ? clamp(scrollTop / scrollable, 0, 1) : 0;
        progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }
    }

    function requestUpdate() {
      if (framePending) return;
      framePending = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------
     Плавный скролл по якорям
     ------------------------------------------------------------------ */
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        const href = link.getAttribute('href');

        if (!href || href === '#') return;

        const target = document.querySelector(href);
        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'start'
        });

        try {
          window.history.pushState(null, '', href);
        } catch (error) {
          // На некоторых локальных адресах history.pushState может быть недоступен — скролл уже работает.
        }
      });
    });
  }

  /* ------------------------------------------------------------------
     Появление блоков при прокрутке
     ------------------------------------------------------------------ */
  function initReveal() {
    const elements = $$('.reveal');
    if (!elements.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      elements.forEach(function (element) {
        element.classList.add('is-visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -6% 0px'
      }
    );

    elements.forEach(function (element) {
      observer.observe(element);
    });
  }

  /* ------------------------------------------------------------------
     Переворот карточек «7 причин»
     ------------------------------------------------------------------ */
  function initFlipCards() {
    $$('.flip-card').forEach(function (card) {
      const front = $('.flip-card__face--front', card);
      const back = $('.flip-card__face--back', card);

      card.addEventListener('click', function () {
        const isFlipped = card.classList.toggle('is-flipped');

        card.setAttribute('aria-expanded', String(isFlipped));

        if (front) front.setAttribute('aria-hidden', String(isFlipped));
        if (back) back.setAttribute('aria-hidden', String(!isFlipped));
      });
    });
  }

  /* ------------------------------------------------------------------
     Парящие сердечки и лепестки
     ------------------------------------------------------------------ */
  function initPetals() {
    const layer = $('#petals');
    if (!layer || reduceMotion) return;

    const petals = [
      { type: 'heart', left: '5%',  size: 14, duration: 26, delay: -3,  drift: '84px',  driftEnd: '-42px', opacity: 0.32, color: '#d58f9a' },
      { type: 'petal', left: '14%', size: 13, duration: 31, delay: -17, drift: '-62px', driftEnd: '38px',  opacity: 0.38, color: '#e6b3b7' },
      { type: 'heart', left: '23%', size: 10, duration: 22, delay: -9,  drift: '52px',  driftEnd: '-28px', opacity: 0.28, color: '#d8b877' },
      { type: 'petal', left: '35%', size: 16, duration: 34, delay: -25, drift: '-88px', driftEnd: '48px',  opacity: 0.27, color: '#ecc3bd' },
      { type: 'heart', left: '48%', size: 12, duration: 29, delay: -14, drift: '70px',  driftEnd: '-48px', opacity: 0.3,  color: '#cf8793' },
      { type: 'petal', left: '58%', size: 11, duration: 24, delay: -5,  drift: '-50px', driftEnd: '30px',  opacity: 0.34, color: '#e8c08e' },
      { type: 'heart', left: '68%', size: 15, duration: 33, delay: -21, drift: '90px',  driftEnd: '-56px', opacity: 0.25, color: '#dba0a8' },
      { type: 'petal', left: '78%', size: 14, duration: 27, delay: -12, drift: '-68px', driftEnd: '44px',  opacity: 0.3,  color: '#e2b1b5' },
      { type: 'heart', left: '87%', size: 11, duration: 25, delay: -19, drift: '42px',  driftEnd: '-24px', opacity: 0.3,  color: '#d8b877' },
      { type: 'petal', left: '95%', size: 12, duration: 30, delay: -8,  drift: '-42px', driftEnd: '20px',  opacity: 0.3,  color: '#d28b97' }
    ];

    petals.forEach(function (item) {
      const petal = document.createElement('span');
      petal.className = 'petal petal--' + item.type;

      petal.style.setProperty('--left', item.left);
      petal.style.setProperty('--size', item.size + 'px');
      petal.style.setProperty('--duration', item.duration + 's');
      petal.style.setProperty('--delay', item.delay + 's');
      petal.style.setProperty('--drift', item.drift);
      petal.style.setProperty('--drift-end', item.driftEnd);
      petal.style.setProperty('--opacity', String(item.opacity));
      petal.style.setProperty('--petal-color', item.color);

      if (item.type === 'heart') {
        petal.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-heart-solid"></use></svg>';
      } else {
        const leaf = document.createElement('span');
        leaf.className = 'petal__leaf';
        petal.appendChild(leaf);
      }

      layer.appendChild(petal);
    });
  }

  /* ------------------------------------------------------------------
     Фоновая музыка
     ------------------------------------------------------------------ */
  function initMusic() {
    const audio = $('#bgMusic');
    const toggle = $('#musicToggle');
    if (!audio || !toggle) return;

    const labelFull = $('.music-toggle__label--full', toggle);
    const labelShort = $('.music-toggle__label--short', toggle);

    function setPlayingState(isPlaying) {
      toggle.classList.toggle('is-playing', isPlaying);
      toggle.setAttribute('aria-pressed', String(isPlaying));
      toggle.setAttribute('aria-label', isPlaying ? 'Наш трек играет — выключить музыку' : 'Включить музыку');

      if (labelFull) {
        labelFull.textContent = isPlaying ? 'Наш трек играет' : 'Включить музыку';
      }
      if (labelShort) {
        labelShort.textContent = isPlaying ? 'Играет' : 'Музыка';
      }
    }

    // Негромкий фон, чтобы музыка не перебивала текст (15% от максимума).
    audio.volume = 0.15;

    toggle.addEventListener('click', function () {
      if (!audio.paused) {
        audio.pause();
        return;
      }

      audio.volume = 0.15;

      const playPromise = audio.play();

      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(function () {
            setPlayingState(true);
          })
          .catch(function () {
            setPlayingState(false);
            showToast('Положи наш трек в assets/audio/our-song.mp3 — и здесь зазвучит музыка ♪');
          });
      } else {
        setPlayingState(!audio.paused);
      }
    });

    audio.addEventListener('play', function () {
      setPlayingState(true);
    });

    audio.addEventListener('pause', function () {
      setPlayingState(false);
    });

    audio.addEventListener('error', function () {
      setPlayingState(false);
    });
  }

  /* ------------------------------------------------------------------
     Конфетти на canvas: сердечки, лепестки, кружочки и блёстки
     ------------------------------------------------------------------ */
  function initConfetti() {
    const canvas = $('#confettiCanvas');
    if (!canvas) return null;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const COLORS = ['#d98b98', '#b66b77', '#e7c27d', '#f6d8d6', '#fff7ee', '#c39a55', '#f3b6bd', '#8f4a58'];
    const SHAPES = ['heart', 'heart', 'heart', 'petal', 'petal', 'circle', 'rect'];

    let particles = [];
    let rafId = 0;
    let lastTime = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    function drawHeart(size) {
      const s = size / 24;
      ctx.beginPath();
      ctx.moveTo(12 * s, 20.4 * s);
      ctx.bezierCurveTo(9.6 * s, 18.6 * s, 3.8 * s, 14.4 * s, 3.8 * s, 9.4 * s);
      ctx.bezierCurveTo(3.8 * s, 6.7 * s, 5.9 * s, 4.6 * s, 8.4 * s, 4.6 * s);
      ctx.bezierCurveTo(10.1 * s, 4.6 * s, 11.3 * s, 5.5 * s, 12 * s, 6.8 * s);
      ctx.bezierCurveTo(12.7 * s, 5.5 * s, 13.9 * s, 4.6 * s, 15.6 * s, 4.6 * s);
      ctx.bezierCurveTo(18.1 * s, 4.6 * s, 20.2 * s, 6.7 * s, 20.2 * s, 9.4 * s);
      ctx.bezierCurveTo(20.2 * s, 14.4 * s, 14.4 * s, 18.6 * s, 12 * s, 20.4 * s);
      ctx.closePath();
      ctx.fill();
    }

    function spawnBurst(originX, originY, options) {
      const opts = options || {};
      const count = opts.count || 80;
      const power = opts.power || 1;
      const angle = opts.angle !== undefined ? opts.angle : -Math.PI / 2;
      const angleSpread = opts.angleSpread !== undefined ? opts.angleSpread : Math.PI * 0.9;

      for (let i = 0; i < count; i += 1) {
        const direction = angle + (Math.random() - 0.5) * angleSpread;
        const speed = randomBetween(6.5, 16.5) * power;
        const shape = pickRandom(SHAPES);

        particles.push({
          x: originX + randomBetween(-10, 10),
          y: originY + randomBetween(-8, 8),
          vx: Math.cos(direction) * speed,
          vy: Math.sin(direction) * speed,
          gravity: randomBetween(0.2, 0.3),
          drag: 0.985,
          size: shape === 'heart' ? randomBetween(9, 18) : randomBetween(6, 13),
          color: pickRandom(COLORS),
          shape: shape,
          rotation: randomBetween(0, Math.PI * 2),
          rotationSpeed: randomBetween(-0.17, 0.17),
          age: 0,
          ttl: randomBetween(95, 155),
          sway: randomBetween(0.015, 0.06),
          swayPhase: randomBetween(0, Math.PI * 2),
          wobble: randomBetween(0.4, 1)
        });
      }
    }

    function drawParticle(particle) {
      const lifeRatio = particle.age / particle.ttl;
      const alpha = lifeRatio > 0.7 ? Math.max(0, 1 - (lifeRatio - 0.7) / 0.3) : 1;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rotation);

      if (particle.shape === 'heart') {
        drawHeart(particle.size);
      } else if (particle.shape === 'petal') {
        const squash = 0.45 + Math.abs(Math.cos(particle.rotation * 0.9)) * 0.55;
        ctx.scale(1, squash * particle.wobble);
        ctx.beginPath();
        ctx.ellipse(0, 0, particle.size * 0.55, particle.size * 0.92, 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (particle.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, particle.size * 0.36, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.scale(1, 0.6 + Math.abs(Math.sin(particle.rotation)) * 0.4);
        ctx.fillRect(-particle.size * 0.5, -particle.size * 0.22, particle.size, particle.size * 0.44);
      }

      ctx.restore();
    }

    function frame(now) {
      const delta = Math.min(2.6, (now - lastTime) / 16.667 || 1);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];

        p.age += delta;
        p.vx *= Math.pow(p.drag, delta);
        p.vy = p.vy * Math.pow(p.drag, delta) + p.gravity * delta;
        p.x += (p.vx + Math.sin(p.swayPhase + p.age * 0.09) * p.sway * 9) * delta;
        p.y += p.vy * delta;
        p.rotation += p.rotationSpeed * delta;

        if (p.age >= p.ttl || p.y > height + 80 || p.x < -120 || p.x > width + 120) {
          particles.splice(i, 1);
        } else {
          drawParticle(p);
        }
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        rafId = 0;
        lastTime = 0;
        ctx.clearRect(0, 0, width, height);
      }
    }

    function startLoop() {
      if (rafId) return;
      lastTime = window.performance && window.performance.now ? window.performance.now() : Date.now();
      rafId = window.requestAnimationFrame(frame);
    }

    function celebrate(originElement) {
      if (reduceMotion || !originElement) return;

      const rect = originElement.getBoundingClientRect();
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height / 2;

      // Основной фонтан из-под кнопки
      spawnBurst(originX, originY, {
        count: 92,
        power: 1.08,
        angle: -Math.PI / 2,
        angleSpread: Math.PI * 1.1
      });

      // Лёгкие боковые залпы
      window.setTimeout(function () {
        if (reduceMotion) return;
        spawnBurst(-12, height * 0.72, {
          count: 30,
          power: 1.18,
          angle: -Math.PI * 0.28,
          angleSpread: 0.72
        });
      }, 170);

      window.setTimeout(function () {
        if (reduceMotion) return;
        spawnBurst(width + 12, height * 0.72, {
          count: 30,
          power: 1.18,
          angle: -Math.PI * 0.72,
          angleSpread: 0.72
        });
      }, 300);

      startLoop();
    }

    return {
      celebrate: celebrate
    };
  }

  /* ------------------------------------------------------------------
     Сюрприз: конфетти, открытие конверта и появление купона
     ------------------------------------------------------------------ */
  function initSurprise() {
    const button = $('#surpriseBtn');
    const buttonText = $('#surpriseBtnText');
    const couponWrap = $('#couponWrap');
    const gift = $('#gift');
    if (!button || !couponWrap) return;

    const confetti = initConfetti();
    let isRevealed = false;

    button.addEventListener('click', function () {
      const firstTime = !isRevealed;
      isRevealed = true;

      button.setAttribute('aria-expanded', 'true');

      if (gift) {
        gift.classList.add('is-open');
      }

      if (confetti) {
        confetti.celebrate(button);
      }

      if (firstTime) {
        couponWrap.hidden = false;
        // Форсируем пересчёт стилей, чтобы анимация появления точно запустилась.
        void couponWrap.offsetWidth;
        couponWrap.classList.add('is-revealed');

        if (buttonText) {
          buttonText.textContent = 'Загадать ещё раз';
        }

        window.setTimeout(function () {
          couponWrap.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'center'
          });
        }, reduceMotion ? 80 : 480);
      }
    });
  }

  /* ------------------------------------------------------------------
     Запуск
     ------------------------------------------------------------------ */
  function init() {
    initHeader();
    initSmoothScroll();
    initReveal();
    initFlipCards();
    initPetals();
    initMusic();
    initSurprise();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
