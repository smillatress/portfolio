/*
  ============================================================
  HINWEIS ZUR ENTSTEHUNG DES QUELLCODES
  ============================================================
  Der vorliegende Quellcode (HTML, CSS und JavaScript) wurde
  vollständig mittels generativer KI (Claude Code, Anthropic via Integration in VS Code)
  erstellt. Sämtliche Code-Zeilen dieser Datei stammen aus der
  KI-generierten Ausgabe; eine manuelle Erstellung oder
  Bearbeitung des Codes durch das Team fand nicht statt.

  Verantwortlich für Konzeption, Anforderungen, Prompts sowie
  Überprüfung und Weiterentwicklung der generierten Ergebnisse:
  Treß, Smilla

  Dieser Hinweis dient der Transparenz im Rahmen des Kurses
  "User-Centered Design & Development" (Prof. Dr. Andrea
  Kohlhase, HNU), Sommersemester 2026, IMUK 5.
  ============================================================
/*
/* home.js — FrontLINER Team Website (Homepage)
   Nur Homepage-spezifische Logik (Prozess-Section, Scroll-Animationen).
   Navigation/Footer-Logik liegt in base.js (vor dieser Datei eingebunden,
   siehe index.html). */

/* ---------------------------------------------------------------------
   Prozess-Linie: Fortschritts-Overlay wächst kontinuierlich synchron zur
   Scroll-Position des Tracks (kein einmaliges Abspielen wie bei
   .animate-on-scroll — läuft bei jedem Scroll-Event neu, zieht sich beim
   Zurückscrollen auch wieder zurück). 0% sobald der Track von unten in den
   Viewport eintritt, 100% sobald er komplett durchgescrollt ist.

   Zusätzlich: Hover/Fokus auf einen einzelnen Step füllt die Linie
   VORÜBERGEHEND bis zu genau diesem Punkt vor, auch wenn der Scroll-
   Fortschritt ihn noch nicht erreicht hat ("Vorschau"). Scroll-Fortschritt
   und Hover-Vorschau sind zwei unabhängige Werte (beide als Anteil der
   Track-Höhe, 0–1) — angezeigt wird per Math.max() immer der größere von
   beiden. Verlässt die Maus den Step wieder, fällt die Anzeige zurück auf
   den reinen Scroll-Fortschritt (oder bleibt gefüllt, falls der Scroll
   diesen Punkt inzwischen selbst erreicht hat — das passiert automatisch,
   da dann ohnehin scrollRatio >= hoverRatio gilt).
   --------------------------------------------------------------------- */
   
(function initProcessLineProgress() {
  const track = document.getElementById('process-track');
  const progress = document.getElementById('process-line-progress');
  if (!track || !progress) return;

  const points = Array.from(track.querySelectorAll('.process-point'));

  let scrollRatio = 0;
  let hoverRatio = null;

  function render() {
    const effective = hoverRatio === null ? scrollRatio : Math.max(scrollRatio, hoverRatio);
    progress.style.height = (effective * 100) + '%';
  }

  function updateScrollRatio() {
    const rect = track.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const ratio = (viewportHeight - rect.top) / (rect.height + viewportHeight);
    scrollRatio = Math.min(1, Math.max(0, ratio));
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateScrollRatio();
      render();
      ticking = false;
    });
  }

  function ratioForPoint(point) {
    const marker = point.querySelector('.process-marker');
    const markerRect = marker.getBoundingClientRect();
    const trackRect = track.getBoundingClientRect();
    const markerCenterY = markerRect.top + markerRect.height / 2;
    return Math.min(1, Math.max(0, (markerCenterY - trackRect.top) / trackRect.height));
  }

  let previewClassTimeout = null;
  points.forEach(function (point) {
    function preview() {
      window.clearTimeout(previewClassTimeout);
      progress.classList.add('is-previewing');
      hoverRatio = ratioForPoint(point);
      render();
    }

    function clearPreview() {
      hoverRatio = null;
      render();
      previewClassTimeout = window.setTimeout(function () {
        progress.classList.remove('is-previewing');
      }, 300);
    }

    point.addEventListener('mouseenter', preview);
    point.addEventListener('mouseleave', clearPreview);
    point.addEventListener('focus', preview);
    point.addEventListener('blur', clearPreview);
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  updateScrollRatio();
  render();
})();

/* ---------------------------------------------------------------------
   Zentrales Scroll-Animations-System
   Ein IntersectionObserver beobachtet alle ".animate-on-scroll"-Elemente.
   Je nach data-animation ("fly-in" | "typewriter" | "count-up") wird die
   passende Animation ausgelöst. Jedes Element spielt nur einmal ab
   (unobserve nach dem ersten Trigger).
   --------------------------------------------------------------------- */
(function initScrollAnimations() {
  const targets = Array.from(document.querySelectorAll('.animate-on-scroll'));
  if (!targets.length) return;

  const TYPEWRITER_STEP_MS = 35;   // 30–50ms pro Zeichen
  const COUNT_UP_DURATION_MS = 1200; // 1–1.5s

  /* Typewriter-Elemente werden sofort in einzelne .char-Spans zerlegt
     (Ausgangstext bleibt per aria-label für Screenreader erhalten),
     damit home.js beim Eintritt in den Viewport nur noch Zeichen für
     Zeichen "is-visible" hinzufügen muss. */
  function appendChars(node, container) {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent.split('').forEach(function (char) {
        const span = document.createElement('span');
        span.className = 'char';
        span.setAttribute('aria-hidden', 'true');
        span.textContent = char;
        container.appendChild(span);
      });
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const wrapper = node.cloneNode(false);
      container.appendChild(wrapper);
      Array.from(node.childNodes).forEach(function (child) {
        appendChars(child, wrapper);
      });
    }
  }

  function prepareTypewriter(el) {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    const originalNodes = Array.from(el.childNodes);
    el.textContent = '';
    originalNodes.forEach(function (node) {
      appendChars(node, el);
    });
  }

  function playTypewriter(el) {
    const chars = el.querySelectorAll('.char');
    chars.forEach(function (span, index) {
      window.setTimeout(function () {
        span.classList.add('is-visible');
      }, index * TYPEWRITER_STEP_MS);
    });
  }

  function playCountUp(el) {
    const target = parseFloat(el.getAttribute('data-target') || '0');
    const startTime = performance.now();

    function tick(now) {
      const progress = Math.min((now - startTime) / COUNT_UP_DURATION_MS, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        window.requestAnimationFrame(tick);
      } else {
        el.textContent = String(target);
      }
    }

    window.requestAnimationFrame(tick);
  }

  function playAnimation(el) {
    const type = el.getAttribute('data-animation');
    if (type === 'count-up') {
      playCountUp(el);
    } else if (type === 'typewriter') {
      playTypewriter(el);
    } else {
      el.classList.add('is-visible');
    }
  }

  targets.forEach(function (el) {
    if (el.getAttribute('data-animation') === 'typewriter') {
      prepareTypewriter(el);
    }
  });

  if (!('IntersectionObserver' in window)) {
    targets.forEach(playAnimation);
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        playAnimation(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  targets.forEach(function (el) { observer.observe(el); });
})();

/* ---------------------------------------------------------------------
   Journey-Downloads: einzelner Aufklapp-Bereich (kein Accordion mit
   mehreren Items, nur ein Toggle) kurz vor dem Footer.
   --------------------------------------------------------------------- */
(function initJourneyToggle() {
  const toggle = document.getElementById('journey-toggle');
  const panel = document.getElementById('journey-panel');
  if (!toggle || !panel) return;

  toggle.addEventListener('click', function () {
    const isOpen = panel.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
})();
