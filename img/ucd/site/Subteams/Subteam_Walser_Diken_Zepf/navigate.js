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
  Simona Zepf

  Dieser Hinweis dient der Transparenz im Rahmen des Kurses
  "User-Centered Design & Development" (Prof. Dr. Andrea
  Kohlhase, HNU), Sommersemester 2026, IMUK 5.
  ============================================================
/*

/* navigate.js — Subgroup-Seite "SAP Manufacturing Manager" (Walser, Diken, Zepf)
   Seiten-eigene Logik (Typewriter, Reveal-on-Scroll, Accordion, Goal-Switcher).
   Header-/Footer-/Scroll-to-Top-Verhalten kommt bereits aus base.js. */

(function initLucideIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  } else {
    window.addEventListener('load', function () {
      if (window.lucide) window.lucide.createIcons();
    });
  }
})();

/* ---------------------------------------------------------------------
   Reveal-on-Scroll: ".omm-reveal"-Sektionen blenden sich (und ihre
   ".omm-reveal-item"-Kinder, siehe navigate.css) beim Scrollen ins
   Viewport per Fly-in ein.
   --------------------------------------------------------------------- */
(function initReveal() {
  const els = document.querySelectorAll('.omm-reveal');
  if (!els.length || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  els.forEach(function (el) { observer.observe(el); });
})();

/* ---------------------------------------------------------------------
   Hero-Typewriter: tippt zwei Zeilen nacheinander, Cursor springt von
   Zeile 1 zu Zeile 2 und bleibt dort blinkend stehen.
   --------------------------------------------------------------------- */
(function initHeroTypewriter() {
  const line1 = document.getElementById('hero-typed-1');
  const line2 = document.getElementById('hero-typed-2');
  const cursor1 = document.getElementById('hero-cursor-1');
  const cursor2 = document.getElementById('hero-cursor-2');
  if (!line1 || !line2 || !cursor1 || !cursor2) return;

  const TEXT1 = 'Order start in under 3 seconds.';
  const TEXT2 = 'No typing required.';
  const STEP_MS = 50;

  function typeInto(el, text, onDone) {
    let i = 0;
    (function step() {
      i++;
      el.textContent = text.slice(0, i);
      if (i < text.length) {
        setTimeout(step, STEP_MS);
      } else if (onDone) {
        onDone();
      }
    })();
  }

  setTimeout(function () {
    typeInto(line1, TEXT1, function () {
      setTimeout(function () {
        cursor1.classList.add('omm-cursor-hidden');
        cursor2.classList.remove('omm-cursor-hidden');
        typeInto(line2, TEXT2);
      }, 250);
    });
  }, 80);
})();

/* ---------------------------------------------------------------------
   About-Us-Typewriter: tippt die Überschrift, danach fliegen Unterzeile
   und Team-Karten nacheinander ein.
   --------------------------------------------------------------------- */
(function initAboutSequence() {
  const typed = document.getElementById('about-typed');
  const subheading = document.getElementById('about-subheading');
  const teamCards = document.querySelectorAll('[data-team-card]');
  if (!typed) return;

  const WORD = 'THE NAVIGATORS';
  const STEP_MS = 100;

  setTimeout(function () {
    let i = 0;
    (function step() {
      i++;
      typed.textContent = WORD.slice(0, i);
      if (i < WORD.length) {
        setTimeout(step, STEP_MS);
      } else {
        setTimeout(function () {
          if (subheading) subheading.classList.add('is-visible');
        }, 400);
        setTimeout(function () {
          teamCards.forEach(function (card) { card.classList.add('is-visible'); });
        }, 900);
      }
    })();
  }, 80);
})();

/* ---------------------------------------------------------------------
   Findings-Accordion: mehrere Panels können unabhängig voneinander offen
   sein. Verlässt man die Findings-Sektion (nach Sichtbarkeit) wieder,
   wird der Zustand auf "nur Heatmap offen" zurückgesetzt.
   --------------------------------------------------------------------- */
(function initFindingsAccordion() {
  const section = document.getElementById('befund');
  if (!section) return;

  const headers = section.querySelectorAll('.omm-accordion-header');

  function setPanel(index, open) {
    const panel = document.getElementById('finding-panel-' + index);
    const header = section.querySelector('[data-accordion-toggle="' + index + '"]');
    if (!panel || !header) return;
    panel.classList.toggle('open', open);
    header.setAttribute('aria-expanded', String(open));
    const chevron = header.querySelector('.omm-accordion-chevron');
    if (chevron) chevron.classList.toggle('open', open);
  }

  headers.forEach(function (header) {
    if (header.classList.contains('omm-accordion-header--locked')) return;
    header.addEventListener('click', function () {
      const index = header.getAttribute('data-accordion-toggle');
      const panel = document.getElementById('finding-panel-' + index);
      const isOpen = panel && panel.classList.contains('open');
      setPanel(index, !isOpen);
    });
  });

  if ('IntersectionObserver' in window) {
    let wasVisible = false;
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          wasVisible = true;
        } else if (wasVisible) {
          setPanel(0, true);
          setPanel(1, false);
          setPanel(2, false);
          wasVisible = false;
        }
      });
    }, { threshold: 0 });
    io.observe(section);
  }
})();

/* ---------------------------------------------------------------------
   Gazeplot-Video: eigener Play-Button über dem Poster-Frame. Versteckt
   sich, sobald das Video läuft, und taucht bei Pause/Ende wieder auf.
   --------------------------------------------------------------------- */
(function initGazeplotPlayButton() {
  const wrap = document.querySelector('[data-video-wrap]');
  if (!wrap) return;

  const video = wrap.querySelector('video');
  const button = wrap.querySelector('[data-video-play]');
  if (!video || !button) return;

  button.addEventListener('click', function () {
    video.play();
  });
  video.addEventListener('play', function () { button.classList.add('is-hidden'); });
  video.addEventListener('pause', function () { button.classList.remove('is-hidden'); });
  video.addEventListener('ended', function () { button.classList.remove('is-hidden'); });
})();

/* ---------------------------------------------------------------------
   Tooltip-Rand-Korrektur: Begriffe (".term") sitzen manchmal nah am
   linken/rechten Seitenrand (z. B. in der schmalen Timeline-Spalte). Der
   zentrierte Tooltip würde dort über den Rand hinausragen und von
   ".omm"s "overflow-x:hidden" abgeschnitten werden. Beim Hover/Fokus wird
   die tatsächliche Position gemessen und bei Bedarf per "--tooltip-shift"
   zurück in den sichtbaren Bereich gerückt.
   --------------------------------------------------------------------- */
(function initTooltipEdgeGuard() {
  const terms = document.querySelectorAll('.term');
  if (!terms.length) return;

  const MARGIN = 20;

  function adjust(term) {
    const tooltip = term.querySelector('.term-tooltip');
    if (!tooltip) return;
    tooltip.style.setProperty('--tooltip-shift', '0px');
    const rect = tooltip.getBoundingClientRect();
    let shift = 0;
    if (rect.left < MARGIN) {
      shift = MARGIN - rect.left;
    } else if (rect.right > window.innerWidth - MARGIN) {
      shift = (window.innerWidth - MARGIN) - rect.right;
    }
    if (shift !== 0) tooltip.style.setProperty('--tooltip-shift', shift + 'px');
  }

  terms.forEach(function (term) {
    term.addEventListener('mouseenter', function () { adjust(term); });
    term.addEventListener('focus', function () { adjust(term); });
  });
})();

/* ---------------------------------------------------------------------
   Goal-Switcher: Klick oder Hover auf eine Zeile zeigt das passende
   Panel rechts (CSS-Animation spielt automatisch erneut ab, sobald das
   Panel von "hidden" auf sichtbar wechselt).
   --------------------------------------------------------------------- */
(function initGoalSwitcher() {
  const rows = document.querySelectorAll('.omm-goal-nav-row');
  if (!rows.length) return;

  function selectGoal(index) {
    rows.forEach(function (row) {
      row.classList.toggle('active', row.getAttribute('data-goal') === index);
    });
    document.querySelectorAll('.omm-goal-panel-content').forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-goal-content') !== index;
    });
  }

  rows.forEach(function (row) {
    const index = row.getAttribute('data-goal');
    row.addEventListener('click', function () { selectGoal(index); });
    row.addEventListener('mouseenter', function () { selectGoal(index); });
  });
})();
