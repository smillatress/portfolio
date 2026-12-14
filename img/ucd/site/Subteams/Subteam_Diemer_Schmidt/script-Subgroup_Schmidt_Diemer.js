/* AI declaration: Created by Jonas Schmidt & Johanna Diemer (Subteam Loader)
   with AI assistance from Claude Code (Anthropic),
   https://claude.com/claude-code. All content, structure and design
   decisions were directed and reviewed by us. */

/* script-Subgroup_Schmidt_Diemer.js — Loader subteam page

   Mobile nav toggle, "The Line" dropdown, and sticky header are handled
   by the team's shared base.js (loaded before this file) — not
   duplicated here. */

/* ---------------------------------------------------------------------
   Header video carousel: click a dot to switch between the two
   recognition clips. Only the visible clip plays (the hidden one is
   paused to save CPU). Clicking the video toggles play/pause — WCAG
   2.2.2 requires a way to stop auto-playing motion — and with
   prefers-reduced-motion set, nothing autoplays at all.
   --------------------------------------------------------------------- */
(function initHeaderVideoCarousel() {
  const slides = Array.from(document.querySelectorAll('.header-video-slide'));
  const dots = Array.from(document.querySelectorAll('.header-video-dot'));
  if (!slides.length || !dots.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  slides.forEach(function (video) {
    if (prefersReducedMotion) {
      video.removeAttribute('autoplay');
      video.pause();
    }

    /* pause/resume on click — a visible, simple stop control */
    video.addEventListener('click', function () {
      if (video.paused) {
        video.play();
      } else {
        video.pause();
      }
    });
  });

  function activate(index) {
    slides.forEach(function (slide, i) {
      const isTarget = i === index;
      slide.classList.toggle('is-active', isTarget);
      if (isTarget) {
        if (!prefersReducedMotion) slide.play();
      } else {
        slide.pause();
      }
    });

    dots.forEach(function (d) {
      d.classList.toggle('is-active', Number(d.getAttribute('data-slide')) === index);
    });
  }

  /* pause the initially hidden clip */
  slides.forEach(function (slide) {
    if (!slide.classList.contains('is-active')) slide.pause();
  });

  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      activate(Number(dot.getAttribute('data-slide')));
    });
  });
})();

/* ---------------------------------------------------------------------
   Term tooltip edge avoidance: the CSS centers each tooltip under its
   button (left: 50%, translateX(-50%)), which overflows the viewport
   when the button itself sits near the left/right edge (e.g. "SAP" at
   the start of a line, "Usability" as the first word of a card). On
   hover/focus, shift the tooltip sideways by exactly enough to stay
   on-screen, with a small margin.
   --------------------------------------------------------------------- */
(function initTermTooltipEdges() {
  const EDGE_MARGIN = 12;

  document.querySelectorAll('.term').forEach(function (term) {
    const tooltip = term.querySelector('.term-tooltip');
    if (!tooltip) return;

    function reposition() {
      tooltip.style.setProperty('--tooltip-shift', '0px');
      const rect = tooltip.getBoundingClientRect();
      let shift = 0;

      if (rect.left < EDGE_MARGIN) {
        shift = EDGE_MARGIN - rect.left;
      } else if (rect.right > window.innerWidth - EDGE_MARGIN) {
        shift = (window.innerWidth - EDGE_MARGIN) - rect.right;
      }

      if (shift !== 0) {
        tooltip.style.setProperty('--tooltip-shift', shift + 'px');
      }
    }

    term.addEventListener('mouseenter', reposition);
    term.addEventListener('focus', reposition, true);
  });
})();

/* ---------------------------------------------------------------------
   Prototype accordion: only one demo body is open (and its iframe
   loaded) at a time. The iframe's real src is only set on first open,
   so the closed demo isn't fetched until the user actually wants it.
   --------------------------------------------------------------------- */
(function initPrototypeAccordion() {
  const triggers = Array.from(document.querySelectorAll('.accordion-trigger'));
  if (!triggers.length) return;

  function loadIframe(body) {
    const iframe = body.querySelector('iframe[data-src]');
    if (iframe) {
      iframe.src = iframe.getAttribute('data-src');
      iframe.removeAttribute('data-src');
    }
  }

  triggers.forEach(function (trigger) {
    const body = document.getElementById(trigger.getAttribute('aria-controls'));
    if (!body) return;

    trigger.addEventListener('click', function () {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';

      triggers.forEach(function (otherTrigger) {
        const otherBody = document.getElementById(otherTrigger.getAttribute('aria-controls'));
        if (!otherBody) return;
        otherTrigger.setAttribute('aria-expanded', 'false');
        otherBody.hidden = true;
        otherTrigger.closest('.prototype-frame-wrap').classList.remove('is-open');
      });

      if (!isOpen) {
        trigger.setAttribute('aria-expanded', 'true');
        body.hidden = false;
        trigger.closest('.prototype-frame-wrap').classList.add('is-open');
        loadIframe(body);
      }
    });

    if (trigger.getAttribute('aria-expanded') === 'true') {
      loadIframe(body);
    }
  });
})();

/* ---------------------------------------------------------------------
   Scroll Animations: reveals ".animate-on-scroll" elements (fly-in,
   defined in the team's base.css) as they enter the viewport. Mirrors
   home.js's initScrollAnimations, limited to the fly-in variant.

   Unlike home.js, this respects prefers-reduced-motion: when set, all
   elements are marked visible immediately instead of animating in.
   --------------------------------------------------------------------- */
(function initScrollAnimations() {
  const targets = Array.from(document.querySelectorAll('.animate-on-scroll'));
  if (!targets.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  targets.forEach(function (el) { observer.observe(el); });
})();

/* ---------------------------------------------------------------------
   Prototype restart: reloads an iframe in place so a demo (e.g. the
   one-shot download button in index-demo.html) can be replayed without
   reloading the whole flyer page.
   --------------------------------------------------------------------- */
(function initPrototypeReset() {
  document.querySelectorAll('.frame-reset').forEach(function (btn) {
    const iframe = document.getElementById(btn.getAttribute('data-reset-target'));
    if (!iframe) return;

    btn.addEventListener('click', function () {
      iframe.src = iframe.src;
    });
  });
})();

/* ---------------------------------------------------------------------
   Gazeplot saccade path: redraws the SVG polyline in pixel space from
   the fixation buttons' actual positions. The static percent-based
   polyline in the HTML stretches its dash pattern unevenly
   (preserveAspectRatio="none"); drawing in pixels keeps dashes uniform
   and the line exactly through each circle's center, at every width.
   --------------------------------------------------------------------- */
(function initGazeplotPath() {
  const canvas = document.querySelector('.gazeplot-canvas');
  const svg = document.querySelector('.gazeplot-path');
  const polyline = svg ? svg.querySelector('polyline') : null;
  if (!canvas || !polyline) return;

  const fixations = Array.from(canvas.querySelectorAll('.fixation'));

  function draw() {
    if (window.innerWidth < 768) return; /* path is hidden on mobile */
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.removeAttribute('preserveAspectRatio');
    /* offsetLeft/offsetTop are the pre-transform anchor points, which the
       translate(-50%,-50%) makes the visual circle centers */
    const points = fixations.map(function (btn) {
      return btn.offsetLeft + ',' + btn.offsetTop;
    }).join(' ');
    polyline.setAttribute('points', points);
    polyline.setAttribute('stroke-dasharray', '6 6');
  }

  window.addEventListener('resize', draw, { passive: true });
  draw();
})();

/* ---------------------------------------------------------------------
   Gazeplot navigation: fixation buttons switch the artifact viewer.
   Tabs pattern — aria-selected on buttons, .is-active on panels.
   Arrow keys move between fixations (left/right = previous/next).
   --------------------------------------------------------------------- */
(function initGazeplot() {
  const fixations = Array.from(document.querySelectorAll('.fixation'));
  if (!fixations.length) return;

  function activate(fixation) {
    fixations.forEach(function (btn) {
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      const isTarget = btn === fixation;
      btn.setAttribute('aria-selected', String(isTarget));
      if (panel) panel.classList.toggle('is-active', isTarget);
    });
  }

  fixations.forEach(function (btn, index) {
    btn.addEventListener('click', function () { activate(btn); });

    btn.addEventListener('keydown', function (event) {
      let next = null;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        next = fixations[(index + 1) % fixations.length];
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        next = fixations[(index - 1 + fixations.length) % fixations.length];
      }
      if (next) {
        event.preventDefault();
        next.focus();
        activate(next);
      }
    });
  });
})();

/* ---------------------------------------------------------------------
   Lightbox: click a viewer image to open it full-screen.
   Esc, the close button, or a click on the scrim closes it; focus is
   returned to the image that opened it. Videos keep native controls.
   --------------------------------------------------------------------- */
(function initLightbox() {
  const lightbox = document.querySelector('.lightbox');
  if (!lightbox) return;

  const lightboxImg = lightbox.querySelector('img');
  const closeBtn = lightbox.querySelector('.lightbox-close');
  let lastTrigger = null;

  function open(img) {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.classList.add('is-open');
    lastTrigger = img;
    closeBtn.focus();
  }

  function close() {
    lightbox.classList.remove('is-open');
    lightboxImg.src = '';
    if (lastTrigger) lastTrigger.focus();
  }

  document.querySelectorAll('.gazeplot-panel img').forEach(function (img) {
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Open full view: ' + img.alt);
    img.addEventListener('click', function () { open(img); });
    img.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open(img);
      }
    });
  });

  closeBtn.addEventListener('click', close);

  lightbox.addEventListener('click', function (event) {
    if (event.target === lightbox) close();
  });

  document.addEventListener('keydown', function (event) {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') close();
    /* Simple focus trap: the close button is the dialog's only focusable
       element, so Tab must not wander into the page behind the scrim */
    if (event.key === 'Tab') {
      event.preventDefault();
      closeBtn.focus();
    }
  });
})();

/* ---------------------------------------------------------------------
   Count-up stats: numbers with data-count-to count up from 0 when the
   surrounding .stat-compare block becomes visible. Locale-formatted
   (7,681). Reduced motion: final value immediately.
   --------------------------------------------------------------------- */
(function initCountUp() {
  const numbers = Array.from(document.querySelectorAll('.stat-number[data-count-to]'));
  if (!numbers.length) return;

  const DURATION_MS = 1200;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setFinal(el) {
    el.textContent = Number(el.getAttribute('data-count-to')).toLocaleString('en-US');
  }

  function animate(el) {
    const target = Number(el.getAttribute('data-count-to'));
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / DURATION_MS, 1);
      const eased = 1 - Math.pow(1 - progress, 3); /* ease-out cubic */
      el.textContent = Math.round(target * eased).toLocaleString('en-US');
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    numbers.forEach(setFinal);
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  numbers.forEach(function (el) { observer.observe(el); });
})();

/* ---------------------------------------------------------------------
   Scroll progress line: fills with reading progress across the page.
   --------------------------------------------------------------------- */
(function initScrollProgress() {
  const bar = document.querySelector('.scroll-progress');
  if (!bar) return;

  function update() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    bar.style.width = progress + '%';
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
})();

/* ---------------------------------------------------------------------
   Section dot nav: highlights the dot of the section currently in view.
   --------------------------------------------------------------------- */
(function initSectionDots() {
  const dots = Array.from(document.querySelectorAll('.section-dots a'));
  if (!dots.length || !('IntersectionObserver' in window)) return;

  const sections = dots
    .map(function (dot) { return document.querySelector(dot.getAttribute('href')); })
    .filter(Boolean);

  /* A narrow band around the viewport center decides the active section.
     A visibility threshold would fail here: tall sections (prototypes,
     gazeplot) never reach 40% visibility on small screens. */
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        dots.forEach(function (dot) {
          dot.classList.toggle('is-current', dot.getAttribute('href') === '#' + entry.target.id);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

  sections.forEach(function (section) { observer.observe(section); });
})();
