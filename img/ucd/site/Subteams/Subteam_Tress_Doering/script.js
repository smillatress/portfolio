// script.js – Subteam_Tress_Doering / scanners.html
// Enthält nur noch das Seiten-spezifische JavaScript (Scroll-Animationen,
// Artefakte-Carousel, Lightbox). Mobile-Nav/Dropdown/Sticky-Header/
// Scroll-to-Top kommen jetzt aus dem gemeinsamen "../../base.js" (vor
// diesem Script in scanners.html eingebunden), nicht mehr lokal
// dupliziert, damit sich Nav-Änderungen nicht mehr auseinander entwickeln
// können.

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
  Treß, Smilla und Döring, Marie

  Dieser Hinweis dient der Transparenz im Rahmen des Kurses
  "User-Centered Design & Development" (Prof. Dr. Andrea
  Kohlhase, HNU), Sommersemester 2026, IMUK 5.
  ============================================================
/*
/* ---------------------------------------------------------------------
   Zentrales Scroll-Animations-System (".animate-on-scroll" aus base.css).
   Neben "fly-in" wird hier zusätzlich "count-up" unterstützt (Zahlen bei
   den Main Findings zählen beim Scrollen hoch) - Logik 1:1 aus home.js
   übernommen, damit sich beide Seiten identisch verhalten. "ring-fill"
   ist die Ergänzung für die Fortschrittsringe der Main-Findings-Karten:
   läuft über dieselbe Dauer/Easing wie "count-up", damit Zahl und Ring
   synchron wirken.
   --------------------------------------------------------------------- */

   
(function initScrollAnimations() {
  const targets = Array.from(document.querySelectorAll('.animate-on-scroll'));
  if (!targets.length) return;

  const COUNT_UP_DURATION_MS = 1200; // 1–1.5s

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

  function playRingFill(el) {
    const target = parseFloat(el.getAttribute('data-target') || '0');
    const radius = el.r.baseVal.value;
    const circumference = 2 * Math.PI * radius;
    const startTime = performance.now();

    function tick(now) {
      const progress = Math.min((now - startTime) / COUNT_UP_DURATION_MS, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const offset = circumference * (1 - (target / 100) * eased);
      el.style.strokeDashoffset = String(offset);
      if (progress < 1) {
        window.requestAnimationFrame(tick);
      } else {
        el.style.strokeDashoffset = String(circumference * (1 - target / 100));
      }
    }

    window.requestAnimationFrame(tick);
  }

  function playAnimation(el) {
    const animation = el.getAttribute('data-animation');
    if (animation === 'count-up') {
      playCountUp(el);
    } else if (animation === 'ring-fill') {
      playRingFill(el);
    } else {
      el.classList.add('is-visible');
    }
  }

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
  }, { threshold: 0.15 });

  targets.forEach(function (el) { observer.observe(el); });
})();

/* ---------------------------------------------------------------------
   Process-Accordion ("Our Process")
   ---------------------------------------------------------------------
   4 Schritte (Persona, Heatmap, AOI, Gaze Plot), immer nur einer davon
   gleichzeitig geöffnet (Klick auf ein neues Item schließt das vorher
   offene automatisch). "01 Persona" startet offen (Klasse "is-open"
   bereits in scanners.html gesetzt) - hier wird nur der aria-expanded-
   Startzustand passend dazu gesetzt.
   --------------------------------------------------------------------- */
(function initProcessAccordion() {
  const accordion = document.getElementById('process-accordion');
  if (!accordion) return;

  const items = Array.prototype.slice.call(accordion.querySelectorAll('.accordion-item'));

  function closeItem(item) {
    item.classList.remove('is-open');
    const header = item.querySelector('.accordion-header');
    if (header) header.setAttribute('aria-expanded', 'false');
  }

  function openItem(item) {
    items.forEach(function (other) {
      if (other !== item) closeItem(other);
    });
    item.classList.add('is-open');
    const header = item.querySelector('.accordion-header');
    if (header) header.setAttribute('aria-expanded', 'true');
  }

  items.forEach(function (item) {
    const header = item.querySelector('.accordion-header');
    if (!header) return;

    header.setAttribute('aria-expanded', item.classList.contains('is-open') ? 'true' : 'false');

    header.addEventListener('click', function () {
      if (item.classList.contains('is-open')) {
        closeItem(item);
      } else {
        openItem(item);
      }
    });
  });
})();

/* ---------------------------------------------------------------------
   Keyword-Card-Flip ("The Problem")
   ---------------------------------------------------------------------
   Der Flip selbst läuft rein über CSS (:hover / :focus-within auf
   ".keyword-card", siehe scanners.css). Hover greift auf Touch-Geräten
   aber nicht zuverlässig, deshalb hier zusätzlich ein Klick-Fallback,
   der ".is-flipped" umschaltet (CSS behandelt diese Klasse identisch
   zum Hover-Zustand). "tabindex" macht die Karten zusätzlich per
   Tastatur fokussierbar, damit ":focus-within" greifen kann.
   --------------------------------------------------------------------- */
(function initKeywordCardFlip() {
  const cards = document.querySelectorAll('.keyword-card');
  if (!cards.length) return;

  cards.forEach(function (card) {
    card.setAttribute('tabindex', '0');
    card.addEventListener('click', function () {
      card.classList.toggle('is-flipped');
    });
  });
})();

/* ---------------------------------------------------------------------
   Term-Tooltips (".term" / ".term-tooltip", siehe scanners.css)
   ---------------------------------------------------------------------
   Mehrere Begriffe (z. B. "persona") stecken in Containern mit
   "overflow: hidden" (Accordion-Panels für die Klapp-Animation,
   Finding-Cards für die abgerundeten Ecken). Ein rein CSS-positionierter
   Tooltip würde am Rand dieser Container abgeschnitten, selbst wenn er
   selbst "position: fixed" wäre (sobald eine Karte beim Hover per
   "transform" animiert wird, entsteht dafür ein neuer Containing Block).
   Deshalb wird jeder Tooltip einmalig zu <body> verschoben (IDs bleiben
   für "aria-describedby" gültig, unabhängig von der DOM-Position) und bei
   jedem Öffnen frisch anhand von getBoundingClientRect() des Begriffs
   positioniert - das entkommt garantiert jedem Eltern-Overflow. Prüft
   zusätzlich, ob links/rechts genug Platz im Viewport ist, und rückt den
   Tooltip sonst näher an den Rand statt ihn zu zentrieren/abzuschneiden.
   --------------------------------------------------------------------- */
(function initTermTooltips() {
  const terms = Array.from(document.querySelectorAll('.term'));
  if (!terms.length) return;

  const EDGE_MARGIN = 8; // Mindestabstand zum Viewport-Rand in px

  terms.forEach(function (term) {
    const tooltip = term.querySelector('.term-tooltip');
    if (!tooltip) return;

    document.body.appendChild(tooltip);

    function show() {
      tooltip.classList.add('is-visible');

      const triggerRect = term.getBoundingClientRect();
      const tooltipRect = tooltip.getBoundingClientRect();

      let left = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;
      const maxLeft = window.innerWidth - tooltipRect.width - EDGE_MARGIN;
      left = Math.max(EDGE_MARGIN, Math.min(left, maxLeft));

      tooltip.style.left = left + 'px';
      tooltip.style.top = (triggerRect.bottom + 6) + 'px';
    }

    function hide() {
      tooltip.classList.remove('is-visible');
    }

    term.addEventListener('mouseenter', show);
    term.addEventListener('mouseleave', hide);
    term.addEventListener('focus', show);
    term.addEventListener('blur', hide);
  });
})();
