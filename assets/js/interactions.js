/**
 * DOCHMO PORTFOLIO — interactions.js
 * Core Interactive Engine & Visual Micro-Interactions Controller
 * Manages custom magnetic cursor, scroll reveals, particle canvases, navbar triggers,
 * flashlight card dynamics, contact form submission (Web3Forms), and 3D certificates carousel.
 */

'use strict';

/* ─── 1. UTILITY HELPERS ───────────────────────────────────────── */
const qs = (s, ctx = document) => ctx.querySelector(s);
const qsa = (s, ctx = document) => [...ctx.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t;

/* ─── 2. PRELOADER INTEGRATION ──────────────────────────────────── */
/**
 * Bridges preloader execution with site initialization.
 * Delegated to assets/js/preloader.js for overall workflow.
 */
function initPreloader() {
  initSite();
}

/* ─── 3. SITE INITIALIZATION ────────────────────────────────────── */
/**
 * Initializes section-specific animations upon page ready or preloader completion.
 */
function initSite() {
  initScrollReveal();
  initSkillBars();
  initTimelineAnim();
  initCounters();
  initHeroSlices();
}

/* ─── 4. CUSTOM MAGNETIC CURSOR ─────────────────────────────────── */
/**
 * Handles custom ring and dot magnetic cursor tracking with lerp smoothing.
 */
function initCursor() {
  const ring = qs('#cursor-ring');
  const dot = qs('#cursor-dot');
  if (!ring || !dot) return;

  let mx = -100, my = -100;
  let rx = -100, ry = -100;
  let raf;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  });

  function animate() {
    rx = lerp(rx, mx, 0.14);
    ry = lerp(ry, my, 0.14);
    ring.style.left = `${rx}px`;
    ring.style.top = `${ry}px`;
    dot.style.left = `${mx}px`;
    dot.style.top = `${my}px`;
    raf = requestAnimationFrame(animate);
  }
  animate();

  /* Interactive element hover scaling */
  qsa('a, button, .btn, .proj-card, .skill-card, .timeline-card, .tech-pillars-section .card, .hero-stat-panel, [data-cursor]').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover-active'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover-active'));
  });

  /* Viewport visibility bounds */
  document.addEventListener('mouseleave', () => {
    ring.style.opacity = '0';
    dot.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    ring.style.opacity = '';
    dot.style.opacity = '';
  });
}

/* ─── 5. SCROLL PROGRESS INDICATOR ─────────────────────────────── */
/**
 * Updates top progress bar indicator based on document scroll percentage.
 */
function initScrollProgress() {
  const bar = qs('.scroll-progress');
  if (!bar) return;

  window.addEventListener('scroll', () => {
    const doc = document.documentElement;
    const pct = doc.scrollTop / (doc.scrollHeight - doc.clientHeight);
    bar.style.transform = `scaleX(${pct})`;
  }, { passive: true });
}

/* ─── 6. NAVBAR SCROLL & ACTIVE LINK STATE ─────────────────────── */
/**
 * Toggles glassmorphic navbar backdrop on scroll and highlights active section link.
 */
function initNavbar() {
  const nav = qs('.nav');
  if (!nav) return;

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  /* Active navigation section intersection tracking */
  const sections = qsa('section[id]');
  const navLinks = qsa('.nav-links a');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(a => a.classList.remove('active'));
        let targetId = entry.target.id;
        if (targetId === 'certificacao' || targetId === 'pilares') targetId = 'sobre';
        const link = qs(`.nav-links a[href="#${targetId}"]`);
        if (link) link.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => io.observe(s));
}

/* ─── 7. SCROLL REVEAL OBSERVER ─────────────────────────────────── */
/**
 * Triggers fade-in and blur-removal animations as elements enter the viewport.
 */
function initScrollReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        if (entry.target.classList.contains('cards-3d-stage')) {
          setTimeout(() => {
            entry.target.classList.add('entrance-done');
          }, 1800);
        }
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  qsa('.sr').forEach(el => io.observe(el));

  /* Text mask reveal wrappers */
  const trIO = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        trIO.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  qsa('.tr-wrap').forEach(el => trIO.observe(el));
}

/* ─── 8. SKILL BARS ANIMATION ───────────────────────────────────── */
/**
 * Animates technical competency percentage bars upon intersection.
 */
function initSkillBars() {
  const cards = qsa('.skill-card');
  if (!cards.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const card = entry.target;
        const bar = card.querySelector('.skill-card__bar');
        if (bar) {
          const lvl = bar.dataset.level || '0.7';
          bar.style.width = `${parseFloat(lvl) * 100}%`;
          bar.classList.add('animated');
        }
        io.unobserve(card);
      }
    });
  }, { threshold: 0.2 });

  cards.forEach(c => io.observe(c));
}

/* ─── 9. TIMELINE STAGGER ANIMATION ────────────────────────────── */
/**
 * Applies progressive entrance delays to professional timeline items.
 */
function initTimelineAnim() {
  qsa('.timeline-item').forEach((item, i) => {
    item.style.transitionDelay = `${i * 0.12}s`;
  });
}

/* ─── 10. NUMERIC COUNTER ANIMATIONS ────────────────────────────── */
/**
 * Smoothly increments statistics numeric counters with cubic easing.
 */
function initCounters() {
  const counters = qsa('[data-count]');
  if (!counters.length) return;

  const isMobile = window.innerWidth <= 768;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const end = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.dec || '0', 10);

      if (isMobile) {
        el.textContent = end.toFixed(dec);
      } else {
        const dur = 1800;
        const start = performance.now();
        function update(now) {
          const t = Math.min((now - start) / dur, 1);
          const ease = 1 - Math.pow(1 - t, 4);
          el.textContent = (end * ease).toFixed(dec);
          if (t < 1) requestAnimationFrame(update);
          else el.textContent = end.toFixed(dec);
        }
        requestAnimationFrame(update);
      }
      io.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => io.observe(c));
}

/* ─── 11. FLASHLIGHT CARD MOUSE TRACKING ───────────────────────── */
/**
 * Updates dynamic radial gradient coordinates (--mx, --my) for flashlight cards.
 */
function initFlashlight() {
  if (window.innerWidth <= 768) return;

  qsa('.flashlight').forEach(card => {
    card.addEventListener('mousemove', e => {
      requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  });
}

/* ─── 12. HERO CANVAS PARTICLES ─────────────────────────────────── */
/**
 * Renders ambient cyan particle field and grid lines on hero canvas.
 */
function initParticles() {
  const canvas = qs('#hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(true); }
    reset(init) {
      this.x = Math.random() * W;
      this.y = init ? Math.random() * H : H + 10;
      this.vy = -(Math.random() * 0.4 + 0.15);
      this.vx = (Math.random() - 0.5) * 0.3;
      this.size = Math.random() * 1.4 + 0.4;
      this.alpha = 0;
      this.maxAlpha = Math.random() * 0.45 + 0.15;
      this.life = 0;
      this.maxLife = Math.random() * 350 + 200;
    }
    update() {
      this.life++;
      this.x += this.vx;
      this.y += this.vy;
      const pct = this.life / this.maxLife;
      if (pct < 0.15) this.alpha = (pct / 0.15) * this.maxAlpha;
      else if (pct > 0.8) this.alpha = ((1 - pct) / 0.2) * this.maxAlpha;
      else this.alpha = this.maxAlpha;

      if (this.life > this.maxLife || this.y < -10) this.reset(false);
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(66, 165, 245, ${this.alpha})`;
      ctx.fill();
    }
  }

  function init() {
    resize();
    const isMobile = window.innerWidth <= 768;
    const pCount = isMobile ? 20 : 90;
    particles = Array.from({ length: pCount }, () => new Particle());
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    /* Grid lines */
    ctx.strokeStyle = 'rgba(30, 136, 229, 0.055)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    /* Particles update and render */
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', resize, { passive: true });
  init();
  tick();
}

/* ─── 13. MOBILE MENU TOGGLE ────────────────────────────────────── */
/**
 * Controls mobile overlay drawer navigation menu.
 */
function initMobileMenu() {
  const toggle = qs('#menu-toggle');
  const menu = qs('#mobile-menu');
  const iconBurger = qs('#icon-burger');
  const iconClose = qs('#icon-close');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen);
    if (isOpen) {
      menu.style.display = 'flex';
      if (iconBurger) iconBurger.style.display = 'none';
      if (iconClose) iconClose.style.display = 'block';
    } else {
      menu.style.display = 'none';
      if (iconBurger) iconBurger.style.display = 'block';
      if (iconClose) iconClose.style.display = 'none';
    }
  });

  qsa('#mobile-menu a').forEach(a => {
    a.addEventListener('click', () => {
      menu.classList.remove('open');
      menu.style.display = 'none';
      toggle.setAttribute('aria-expanded', 'false');
      if (iconBurger) iconBurger.style.display = 'block';
      if (iconClose) iconClose.style.display = 'none';
    });
  });
}

/* ─── 14. CONTACT FORM SUBMISSION (Web3Forms API) ──────────────── */
/**
 * Validates contact form inputs and submits via Web3Forms API asynchronously.
 */
function initContactForm() {
  const forms = qsa('.contact-form-el');
  if (forms.length === 0) return;

  forms.forEach(form => {
    const btn = form.querySelector('button[type="submit"]');
    if (!btn) return;

    const labelEl = btn.querySelector('.btn-send-label');
    const defaultLabel = (labelEl ? labelEl.textContent : btn.textContent).trim();
    let resetTimer = null;

    const setButtonState = (state, text) => {
      if (resetTimer) {
        clearTimeout(resetTimer);
        resetTimer = null;
      }

      btn.classList.remove('is-error', 'is-sending', 'is-success');

      if (state === 'is-error') {
        void btn.offsetWidth; // Restart shake animation on repeated clicks
      }

      if (state) {
        btn.classList.add(state);
      }

      if (labelEl) {
        labelEl.textContent = text;
      } else {
        btn.textContent = text;
      }
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nameInput = form.querySelector('.form-input-name');
      const emailInput = form.querySelector('.form-input-email');
      const subjectInput = form.querySelector('.form-input-subject');
      const msgInput = form.querySelector('.form-input-msg');

      if (!nameInput || !emailInput || !subjectInput || !msgInput) return;

      /* Reset previous validation state */
      const inputs = [nameInput, emailInput, subjectInput, msgInput];
      inputs.forEach(input => input.classList.remove('input-error'));

      let hasError = false;
      let errorMsg = 'Preencha os campos!';

      if (nameInput.value.trim() === '') {
        nameInput.classList.add('input-error');
        hasError = true;
      }

      const emailVal = emailInput.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (emailVal === '') {
        emailInput.classList.add('input-error');
        hasError = true;
      } else if (!emailRegex.test(emailVal)) {
        emailInput.classList.add('input-error');
        hasError = true;
        errorMsg = 'E-mail inválido!';
      }

      if (subjectInput.value.trim() === '') {
        subjectInput.classList.add('input-error');
        hasError = true;
      }

      if (msgInput.value.trim() === '') {
        msgInput.classList.add('input-error');
        hasError = true;
      }

      if (hasError) {
        setButtonState('is-error', errorMsg);

        const clearError = (el) => {
          el.addEventListener('input', function handler() {
            el.classList.remove('input-error');
            el.removeEventListener('input', handler);
          });
        };
        inputs.forEach(input => {
          if (input.classList.contains('input-error')) clearError(input);
        });

        resetTimer = setTimeout(() => {
          setButtonState(null, defaultLabel);
        }, 3000);
        return;
      }

      /* Web3Forms API submission payload */
      setButtonState('is-sending', 'Enviando...');
      btn.disabled = true;

      const formData = new FormData();
      formData.append("access_key", "b367466a-89a0-40d3-856e-a08e9cc87a56");
      formData.append("name", nameInput.value.trim());
      formData.append("email", emailInput.value.trim());
      formData.append("subject", subjectInput.value.trim());
      formData.append("message", msgInput.value.trim());
      formData.append("replyto", emailInput.value.trim());

      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: formData,
          headers: { 'Accept': 'application/json' }
        });

        const result = await response.json();

        if (response.ok && result.success) {
          setButtonState('is-success', 'Mensagem enviada ✓');
          resetTimer = setTimeout(() => {
            setButtonState(null, defaultLabel);
            btn.disabled = false;
            form.reset();
          }, 3500);
        } else {
          setButtonState('is-error', 'Erro ao enviar. Tente novamente.');
          resetTimer = setTimeout(() => {
            setButtonState(null, defaultLabel);
            btn.disabled = false;
          }, 3500);
        }
      } catch (error) {
        setButtonState('is-error', 'Erro de conexão.');
        resetTimer = setTimeout(() => {
          setButtonState(null, defaultLabel);
          btn.disabled = false;
        }, 3500);
      }
    });
  });
}

/* ─── 15. HERO SLICES REVEAL STAGGER ───────────────────────────── */
/**
 * Triggers staggered reveal sequence for hero photo slices and glass cards.
 */
function initHeroSlices() {
  const panel = qs('#hero-slices');
  const slices = qsa('.hero-slice');
  const glassCards = qsa('.hero-stat-glass');
  if (!slices.length || !panel) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      slices.forEach((slice, i) => {
        setTimeout(() => slice.classList.add('revealed'), i * 130);
      });
      glassCards.forEach((card, i) => {
        setTimeout(() => card.classList.add('revealed'), 780 + i * 240);
      });
      io.disconnect();
    });
  }, { threshold: 0.1 });

  io.observe(panel);

  /* Touch & click interactive toggle for slices */
  slices.forEach(slice => {
    slice.addEventListener('click', e => {
      e.stopPropagation();
      const wasActive = slice.classList.contains('is-active');
      slices.forEach(s => s.classList.remove('is-active'));
      if (!wasActive) {
        slice.classList.add('is-active');
      }
    });
  });

  /* Dismiss active state when tapping outside */
  document.addEventListener('click', e => {
    if (!e.target.closest('#hero-slices')) {
      slices.forEach(s => s.classList.remove('is-active'));
    }
  });
}

/* ─── 16. HERO SCROLL PARALLAX ───────────────────────────────────── */
/**
 * Hero section parallax scroll effects (Disabled to ensure strict layout stability).
 */
function initHeroScrollParallax() {
  return;
}

/* ─── 17. GLOBAL METEOR SHOWER CANVAS ───────────────────────────── */
/**
 * Renders ambient diagonal meteor beams on fixed background canvas.
 */
function initMeteors() {
  const canvas = qs('#meteor-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, diagonalBeams;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class DiagonalBeam {
    constructor(index = 0) { this.reset(true, index); }
    reset(init, index = 0) {
      const minWaitFrames = 300;
      const randomWaitFrames = 420;
      const baseSpeed = Math.random() * 2.0 + 1.2;

      if (init) {
        this.delay = index * 260 + (Math.random() * 60);
      } else {
        this.delay = Math.random() * randomWaitFrames + minWaitFrames;
      }

      this.speedX = -baseSpeed * 1.0;
      this.speedY = baseSpeed * 1.0;

      if (Math.random() > 0.5) {
        this.x = Math.random() * (W + 400);
        this.y = (Math.random() * (H * 0.6)) - 100;
      } else {
        this.x = (Math.random() * (W * 0.6)) + (W * 0.5);
        this.y = (Math.random() * (H * 0.8)) - 50;
      }

      this.len = Math.random() * 180 + 100;
      this.width = Math.random() * 0.6 + 0.2;
      this.alpha = 0;
      this.maxAlpha = Math.random() * 0.15 + 0.05;
      this.life = 0;
      this.maxLife = (W / Math.abs(this.speedX)) + (H / this.speedY);
    }
    update() {
      if (this.delay > 0) {
        this.delay--;
        return;
      }
      this.life++;
      this.x += this.speedX;
      this.y += this.speedY;
      const pct = this.life / this.maxLife;

      if (pct < 0.12) this.alpha = (pct / 0.12) * this.maxAlpha;
      else if (pct > 0.82) this.alpha = ((1 - pct) / 0.18) * this.maxAlpha;
      else this.alpha = this.maxAlpha;

      if (this.y > H + 80 || this.x < -80) this.reset(false);
    }
    draw() {
      if (this.delay > 0) return;
      const ratio = this.speedX / this.speedY;
      const tailX = this.x - this.len * ratio;
      const tailY = this.y - this.len;
      const grad = ctx.createLinearGradient(tailX, tailY, this.x, this.y);

      grad.addColorStop(0, 'rgba(66, 165, 245, 0)');
      grad.addColorStop(1, `rgba(66, 165, 245, ${this.alpha})`);

      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = this.width;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(this.x, this.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  function init() {
    resize();
    const isMobile = window.innerWidth <= 768;
    const bCount = isMobile ? 3 : 5;
    diagonalBeams = Array.from({ length: bCount }, (v, i) => new DiagonalBeam(i));
  }

  let isRunning = false;
  let animId = null;

  function tick() {
    if (!isRunning) return;
    ctx.clearRect(0, 0, W, H);
    diagonalBeams.forEach(b => { b.update(); b.draw(); });
    animId = requestAnimationFrame(tick);
  }

  window.addEventListener('resize', resize, { passive: true });
  init();

  /* Pause meteors rendering while Hero is visible */
  const hero = qs('#hero');
  if (hero) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          canvas.style.opacity = '0';
          isRunning = false;
          if (animId) cancelAnimationFrame(animId);
        } else {
          canvas.style.opacity = '1';
          if (!isRunning) {
            isRunning = true;
            tick();
          }
        }
      });
    }, { threshold: 0.1 });
    io.observe(hero);
  } else {
    isRunning = true;
    tick();
  }
}

/* ─── 18. CERTIFICATES 3D CAROUSEL ─────────────────────────────── */
/**
 * Controls 3D perspective slider for academic & professional certificates.
 */
function initCertCarousel() {
  const isMobile = window.innerWidth <= 768;
  const carousels = document.querySelectorAll('.cert-carousel-wrapper');
  if (carousels.length === 0) return;

  carousels.forEach(wrapper => {
    const track = wrapper.querySelector('.cert-carousel-track');
    const slides = Array.from(wrapper.querySelectorAll('.cert-carousel-slide'));
    const prevBtn = wrapper.querySelector('.cert-prev');
    const nextBtn = wrapper.querySelector('.cert-next');

    if (slides.length < 3 || isMobile) {
      wrapper.style.height = 'auto';
      wrapper.style.perspective = 'none';
      if (track) {
        track.style.display = 'flex';
        track.style.flexDirection = 'column';
        track.style.gap = '2rem';
      }
      slides.forEach(slide => {
        slide.className = 'cert-carousel-slide';
        slide.style.position = 'relative';
        slide.style.opacity = '1';
        slide.style.visibility = 'visible';
        slide.style.transform = 'none';
        slide.style.filter = 'none';
        slide.style.maxWidth = '100%';
      });
      if (prevBtn) prevBtn.style.display = 'none';
      if (nextBtn) nextBtn.style.display = 'none';
      return;
    }

    let currentIndex = 0;
    let autoPlayTimer;

    function updateCarousel() {
      slides.forEach((slide, i) => {
        slide.className = 'cert-carousel-slide';
        if (i === currentIndex) {
          slide.classList.add('active');
        } else if (i === (currentIndex - 1 + slides.length) % slides.length) {
          slide.classList.add('prev');
        } else if (i === (currentIndex + 1) % slides.length) {
          slide.classList.add('next');
        } else {
          const dist = (i - currentIndex + slides.length) % slides.length;
          if (dist > slides.length / 2) {
            slide.classList.add('hidden-left');
          } else {
            slide.classList.add('hidden-right');
          }
        }
      });
    }

    function nextSlide() {
      currentIndex = (currentIndex + 1) % slides.length;
      updateCarousel();
    }

    function prevSlide() {
      currentIndex = (currentIndex - 1 + slides.length) % slides.length;
      updateCarousel();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        prevSlide();
        resetTimer();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        nextSlide();
        resetTimer();
      });
    }

    function resetTimer() {
      clearInterval(autoPlayTimer);
      autoPlayTimer = setInterval(nextSlide, 7000);
    }

    updateCarousel();
    resetTimer();
  });
}

/* ─── 19. 3D CAROUSEL & MOSAIC SYSTEM ───────────────────────────── */
/**
 * Controls 3D revolving carousel deck and interactive central geometric arc mosaic.
 */
function init3DCarouselMosaic() {
  const stage = qs('.cards-3d-stage');
  const slides = qsa('.tech-pillars-section .slide');
  if (!slides.length) return;

  /* Position-based 120° card angle distribution */
  slides.forEach(slide => {
    let startAngle = 0;
    if (slide.classList.contains('pos-right')) {
      startAngle = 120;
    } else if (slide.classList.contains('pos-left')) {
      startAngle = -120;
    }
    slide.dataset.angle = startAngle;
    slide.style.setProperty('--rotateZ', `${startAngle}deg`);
  });

  /* Curated 7 Visual Grammar Geometric Arc Patterns */
  const geometricPatterns = [
    /* 1. Concentric Flower */
    [
      { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "-25%" },
      { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "25%" },
      { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "-25%" },
      { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "25%" }
    ],
    /* 2. Central Flower with Outer Frame */
    [
      { tx: "-25%", ty: "-25%" }, { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "-25%" }, { tx: "25%", ty: "-25%" },
      { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "-25%" },
      { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "25%" },
      { tx: "-25%", ty: "25%" }, { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "25%" }, { tx: "25%", ty: "25%" }
    ],
    /* 3. 4-Ring Concentric Lattice */
    [
      { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "25%" },
      { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "-25%" },
      { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "25%" },
      { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "-25%" }
    ],
    /* 4. Double Concentric Octagon */
    [
      { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "25%" },
      { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "-25%" },
      { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "25%" },
      { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "-25%" }
    ],
    /* 5. Inverted Geometric Clover / Mandala */
    [
      { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "-25%" },
      { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "25%" },
      { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "-25%" },
      { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "25%" }, { tx: "25%", ty: "25%" }
    ],
    /* 6. Crossed Waves */
    [
      { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "-25%" },
      { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "25%" },
      { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "-25%" },
      { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "-25%" }, { tx: "25%", ty: "25%" }
    ],
    /* 7. Radial Expansion */
    [
      { tx: "25%", ty: "25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "25%" }, { tx: "-25%", ty: "25%" },
      { tx: "25%", ty: "25%" }, { tx: "25%", ty: "25%" }, { tx: "-25%", ty: "25%" }, { tx: "-25%", ty: "25%" },
      { tx: "25%", ty: "-25%" }, { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "-25%" }, { tx: "-25%", ty: "-25%" },
      { tx: "25%", ty: "-25%" }, { tx: "25%", ty: "-25%" }, { tx: "-25%", ty: "-25%" }, { tx: "-25%", ty: "-25%" }
    ]
  ];

  let globalMosaicStep = -1;

  function morphCentralMosaic() {
    globalMosaicStep++;
    const pattern = geometricPatterns[globalMosaicStep % geometricPatterns.length];
    const cells = qsa('#flower .cell');
    if (!cells.length || !pattern) return;

    cells.forEach((cell, i) => {
      const config = pattern[i];
      if (!config) return;

      let shape = cell.querySelector('.shape');
      if (!shape) {
        shape = document.createElement('span');
        shape.className = 'shape shape-quarter';
        cell.appendChild(shape);
      }
      shape.style.setProperty('--tx', config.tx);
      shape.style.setProperty('--ty', config.ty);
    });
  }

  /* Render Pattern 1 immediately */
  morphCentralMosaic();

  /* Full 1.9s pulse animation cycle on cell hover (independent of mouse exit) */
  const cells = qsa('#flower .cell');
  cells.forEach(cell => {
    cell.addEventListener('mouseenter', () => {
      const shape = cell.querySelector('.shape');
      if (shape) {
        shape.classList.remove('is-pulsing');
        void shape.offsetWidth; // Force reflow to restart animation on re-hover
        shape.classList.add('is-pulsing');

        setTimeout(() => {
          shape.classList.remove('is-pulsing');
        }, 1900);
      }
    });
  });

  /* Revolving deck rotation handler with animation lock */
  let isAnimating = false;
  const ROTATION_DURATION = 2900; // ms transition lock

  function selectSlide(clickedSlide) {
    if (isAnimating || clickedSlide.classList.contains('is-active')) return;

    let delta = 0;
    if (clickedSlide.classList.contains('pos-left')) {
      delta = 120; // Clockwise rotation (+120°)
    } else if (clickedSlide.classList.contains('pos-right')) {
      delta = -120; // Counter-clockwise rotation (-120°)
    }

    if (delta === 0) return;

    isAnimating = true;

    slides.forEach(slide => {
      const currentAngle = parseFloat(slide.dataset.angle) || 0;
      const newAngle = currentAngle + delta;
      slide.dataset.angle = newAngle;
      slide.style.setProperty('--rotateZ', `${newAngle}deg`);
    });

    /* State class synchronization based on normalized rotation angle */
    slides.forEach(slide => {
      const angle = parseFloat(slide.dataset.angle);
      const norm = ((angle % 360) + 360) % 360;

      slide.classList.remove('is-active', 'pos-left', 'pos-right');

      if (norm < 45 || norm > 315) {
        slide.classList.add('is-active');
      } else if (norm >= 45 && norm <= 180) {
        slide.classList.add('pos-right');
      } else {
        slide.classList.add('pos-left');
      }
    });

    /* Morph central symbol on each revolution */
    morphCentralMosaic();

    /* Unlock interaction after animation duration */
    setTimeout(() => {
      isAnimating = false;
    }, ROTATION_DURATION);
  }

  slides.forEach(slide => {
    slide.addEventListener('click', () => selectSlide(slide));
  });

  /* Desktop mouse parallax tilt effect on stage */
  if (stage && window.innerWidth > 768) {
    stage.addEventListener('mouseenter', () => {
      // Disable CSS transition during JS animation to prevent fighting & trembling
      stage.style.transition = 'none';
    });

    stage.addEventListener('mousemove', e => {
      requestAnimationFrame(() => {
        const rect = stage.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        const rotateX = (y / rect.height) * -3;
        const rotateY = (x / rect.width) * 3;
        stage.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });
    });

    stage.addEventListener('mouseleave', () => {
      // Restore CSS transition for smooth return to center
      stage.style.transition = 'transform 0.9s ease-out';
      stage.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';

      // Cleanup inline style after transition completes so it doesn't override stylesheet
      setTimeout(() => {
        stage.style.transition = '';
      }, 900);
    });
  }
}

/* ─── 20. APPLICATION BOOTSTRAP ─────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initCursor();
  initScrollProgress();
  initNavbar();
  initFlashlight();
  initMobileMenu();
  initContactForm();
  initHeroScrollParallax();
  initParticles();
  initMeteors();
  initCertCarousel();
  init3DCarouselMosaic();
});