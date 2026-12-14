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
  Nufer, Rafael und Miller, Felix.

  Dieser Hinweis dient der Transparenz im Rahmen des Kurses
  "User-Centered Design & Development" (Prof. Dr. Andrea
  Kohlhase, HNU), Sommersemester 2026, IMUK 5.
  ============================================================
/*
/* controllers.js — Subgroup-Seite "CONTROLLERS" (Nufer & Miller)
   ---------------------------------------------------------------------
   Aufbau analog home.js: pro Feature eine gekapselte IIFE, die sich still
   beendet, wenn ihre Elemente auf der Seite fehlen.
   Enthält: Mobile-Nav, "The Line"-Dropdown, Sticky Header und das zentrale
   Scroll-Animations-System (identisch zu home.js, hier nur die auf dieser
   Seite genutzte "fly-in"-Variante) sowie das Artefakt-Karussell inkl.
   Lightbox.
   --------------------------------------------------------------------- */

/* ---------------------------------------------------------------------
   Mobile Navigation Toggle
   --------------------------------------------------------------------- */
(function initMobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const list = document.getElementById('nav-list');
  if (!toggle || !list) return;

  toggle.addEventListener('click', function () {
    const isOpen = list.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  list.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      list.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
})();

/* ---------------------------------------------------------------------
   "The Line"-Dropdown im Hauptmenü (Klick zum Öffnen/Schließen,
   Hover-Öffnen übernimmt reines CSS für Desktop)
   --------------------------------------------------------------------- */
(function initNavDropdown() {
  const dropdown = document.getElementById('line-dropdown');
  if (!dropdown) return;

  const trigger = dropdown.querySelector('.nav-dropdown-trigger');
  if (!trigger) return;

  function closeDropdown() {
    dropdown.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
  }

  trigger.addEventListener('click', function () {
    const isOpen = dropdown.classList.toggle('is-open');
    trigger.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', function (event) {
    if (!dropdown.contains(event.target)) closeDropdown();
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeDropdown();
  });
})();

/* ---------------------------------------------------------------------
   Sticky Header: wird beim Scrollen "solide" (Schatten + Rand)
   --------------------------------------------------------------------- */
(function initStickyHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  function updateHeader() {
    header.classList.toggle('is-solid', window.scrollY > 20);
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();
})();

/* ---------------------------------------------------------------------
   Scroll-to-Top-Button (siehe ".scroll-top-btn" in base.css)
   Blendet den Button ab einer Scroll-Position von 480px ein und scrollt
   beim Klick sanft zurück zum Seitenanfang.
   --------------------------------------------------------------------- */
(function initScrollTopButton() {
  const btn = document.getElementById('scroll-top-btn');
  if (!btn) return;

  function updateVisibility() {
    btn.classList.toggle('is-visible', window.scrollY > 480);
  }

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', updateVisibility, { passive: true });
  updateVisibility();
})();

/* ---------------------------------------------------------------------
   Zentrales Scroll-Animations-System (siehe base.css)
   Ein IntersectionObserver blendet jedes ".animate-on-scroll"-Element
   einmalig ein, sobald es in den Viewport kommt.
   --------------------------------------------------------------------- */
(function initScrollAnimations() {
  const targets = Array.from(document.querySelectorAll('.animate-on-scroll'));
  if (!targets.length) return;

  function reveal(el) {
    el.classList.add('is-visible');
  }

  if (!('IntersectionObserver' in window)) {
    targets.forEach(reveal);
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        reveal(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  targets.forEach(function (el) { observer.observe(el); });
})();

/* ---------------------------------------------------------------------
   Artefakt-Karussell + Lightbox
   ---------------------------------------------------------------------
   Drei Artefakte (Heatmap, AOI-Tabelle, Gazeplot-Video) rotieren durch die
   Positionen mittig/rechts/links. Die Reihenfolge im DOM bleibt fix; welches
   Artefakt wo steht, entscheidet allein die Klasse (.is-active/.is-left/
   .is-right), die Anordnung übernimmt "order" im CSS.
   Klick auf ein Artefakt öffnet es groß in der Lightbox.
   --------------------------------------------------------------------- */
(function initArtefacts() {
  const carousel = document.getElementById('carousel');
  const track = document.getElementById('carousel-track');
  const caption = document.getElementById('carousel-caption');
  const dotsWrap = document.getElementById('carousel-dots');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const modal = document.getElementById('modal');
  const modalInner = document.getElementById('modal-inner');
  const modalFrame = document.getElementById('modal-frame');
  const modalCaption = document.getElementById('modal-caption');
  const closeBtn = document.getElementById('modal-close');
  if (!carousel || !track || !modal) return;

  const items = Array.from(track.querySelectorAll('.carousel-item'));
  if (!items.length) return;

  /* Reihenfolge deckt sich mit den .carousel-item-Elementen im HTML.
     Enthält getaggte .term-Begriffe (siehe TOOLTIP-PATTERN.md der Loader-
     Subgroup) — deshalb Template-Strings statt einfacher Anführungszeichen
     (HTML-Attribute nutzen ", englische Kurzformen nutzen ', beides würde
     sich mit '...'-Strings ins Gehege kommen) und unten per innerHTML statt
     textContent eingesetzt. */
  const CAPTIONS = [
    `Aggregated <button type="button" class="term" aria-describedby="term-heatmap">heatmap<span class="term-tooltip" role="tooltip" id="term-heatmap">Color-codes where users looked most: red zones drew the most and longest attention.</span></button>: attention concentrates on “Verarbeitung starten” and the status bar, with a secondary cloud over the instructions text.`,
    `<button type="button" class="term" aria-describedby="term-aoi">AOI<span class="term-tooltip" role="tooltip" id="term-aoi">Area of Interest: a defined region of the screen used to measure where and how long users look.</span></button> comparison: quantitative metrics (<button type="button" class="term" aria-describedby="term-ttff">TTFF<span class="term-tooltip" role="tooltip" id="term-ttff">Time to First Fixation: how long it takes a user's gaze to first land on a specific area of the screen.</span></button>, <button type="button" class="term" aria-describedby="term-dwelltime">dwell time<span class="term-tooltip" role="tooltip" id="term-dwelltime">The total time a user's gaze spends fixated within an area, added up across the whole session.</span></button>, <button type="button" class="term" aria-describedby="term-revisitcount">revisit count<span class="term-tooltip" role="tooltip" id="term-revisitcount">How many separate times a user's gaze returned to the same area after looking away.</span></button>) for “Langtext” vs. “Status Bearbeiten”.`,
    `<button type="button" class="term" aria-describedby="term-gazeplot">Gaze-plot<span class="term-tooltip" role="tooltip" id="term-gazeplot">Replays recorded eye movements as numbered circles (fixations) connected by lines (saccades).</span></button> recording of a <button type="button" class="term" aria-describedby="term-participant">participant<span class="term-tooltip" role="tooltip" id="term-participant">Someone who took part in our test, not a real employee but a person matching our persona's profile.</span></button> walking through the start/stop flow.`
  ];

  /* Reine Textversion einer getaggten Caption (ohne .term-Buttons/IDs) — für
     das Modal, das dieselbe Caption parallel zur Karussell-Caption anzeigt.
     Ohne das gäbe es doppelte IDs im DOM (ungültig), sobald das Modal offen
     ist. Entfernt die .term-tooltip-Kindknoten VOR dem Textauslesen, sonst
     würde die Definition mit in den sichtbaren Text rutschen. */
  function plainCaption(html) {
    const wrap = document.createElement('div');
    wrap.innerHTML = html;
    wrap.querySelectorAll('.term-tooltip').forEach(function (el) { el.remove(); });
    return wrap.textContent;
  }

  let activeIndex = 0;
  let lastFocused = null;

  const dots = items.map(function (item, index) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot';
    dot.setAttribute('aria-label', 'Show artefact ' + (index + 1));
    dot.addEventListener('click', function () { goTo(index); });
    dotsWrap.appendChild(dot);
    return dot;
  });

  function render() {
    const count = items.length;
    items.forEach(function (item, index) {
      /* 0 = mittig, 1 = rechts daneben, 2 = links daneben */
      const slot = (index - activeIndex + count) % count;
      item.classList.toggle('is-active', slot === 0);
      item.classList.toggle('is-right', slot === 1);
      item.classList.toggle('is-left', slot === 2);

      /* Video nur in der aktiven (großen) Position abspielen — daneben ist es
         zu klein, um etwas zu erkennen, und würde nur Leistung kosten. */
      const video = item.querySelector('video');
      if (video) {
        if (slot === 0) {
          video.play().catch(function () { /* Autoplay ggf. blockiert — dann bleibt das Standbild stehen */ });
        } else {
          video.pause();
        }
      }
    });

    dots.forEach(function (dot, index) {
      dot.classList.toggle('is-active', index === activeIndex);
    });

    caption.innerHTML = CAPTIONS[activeIndex] || '';
  }

  function goTo(index) {
    activeIndex = (index + items.length) % items.length;
    render();
  }

  function openModal(index) {
    goTo(index);
    lastFocused = document.activeElement;

    /* Inhalt aus dem Karussell klonen, statt ihn zu verschieben: so bleibt das
       Karussell im Hintergrund vollständig und muss nicht wieder zurückgebaut
       werden, wenn die Lightbox schließt. */
    const source = items[activeIndex].querySelector('img, video');
    modalFrame.innerHTML = '';
    if (source) {
      const clone = source.cloneNode(true); /* tief, damit <source> mitkommt */
      if (clone.tagName === 'VIDEO') {
        clone.controls = true;
        /* muted zusätzlich als Property setzen: das geklonte Attribut allein
           reicht Firefox nicht, um Autoplay ohne Klick zu erlauben. */
        clone.muted = true;
        modalFrame.appendChild(clone);
        clone.play().catch(function () { /* Autoplay blockiert — Nutzer startet über die Controls */ });
      } else {
        modalFrame.appendChild(clone);
      }
    }
    /* Nur Klartext im Modal (siehe plainCaption oben) — die interaktive
       .term-Version bleibt exklusiv in der Karussell-Caption, das deckt
       sich mit der Pattern-Regel "eine Erklärung pro Begriff pro
       Abschnitt/Panel": Karussell und Modal-Lightbox sind hier dasselbe
       Artefakt, kein zweiter Abschnitt. */
    modalCaption.innerHTML = plainCaption(CAPTIONS[activeIndex] || '');

    modal.hidden = false;
    document.body.style.overflow = 'hidden'; /* Hintergrund nicht mitscrollen */
    closeBtn.focus();
  }

  function closeModal() {
    modal.hidden = true;
    modalFrame.innerHTML = ''; /* stoppt ein laufendes Video */
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  items.forEach(function (item, index) {
    item.addEventListener('click', function () { openModal(index); });
    item.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openModal(index);
      }
    });
  });

  prevBtn.addEventListener('click', function () { goTo(activeIndex - 1); });
  nextBtn.addEventListener('click', function () { goTo(activeIndex + 1); });

  closeBtn.addEventListener('click', closeModal);
  /* Klick auf den abgedunkelten Hintergrund schließt; Klicks im Inhalt nicht */
  modal.addEventListener('click', closeModal);
  modalInner.addEventListener('click', function (event) { event.stopPropagation(); });

  document.addEventListener('keydown', function (event) {
    if (modal.hidden) return;
    if (event.key === 'Escape') closeModal();
    if (event.key === 'ArrowLeft') openModal(activeIndex - 1 + items.length);
    if (event.key === 'ArrowRight') openModal(activeIndex + 1);
  });

  render();
})();

/* ---------------------------------------------------------------------
   Term-Tooltip Kantenausweichung
   ---------------------------------------------------------------------
   Übernommen von der Loader-Subgroup (siehe TOOLTIP-PATTERN.md), aber
   delegiert statt pro Element gebunden: die Karussell-/Modal-Captions
   oben werden mehrfach per innerHTML neu geschrieben (bei jeder
   Navigation, jedem Modal-Öffnen), wodurch darin enthaltene .term-Buttons
   ständig neu erzeugt werden — ein einmaliges forEach+addEventListener
   beim Seitenaufruf (wie im Original) würde diese neuen Buttons verpassen.
   Ein einziger, dauerhaft delegierter Listener auf document erreicht auch
   neu eingefügte .term-Elemente automatisch, ohne dass die Karussell-Logik
   nach jedem Rendern extra Bescheid geben muss.
   --------------------------------------------------------------------- */
(function initTermTooltipEdges() {
  const EDGE_MARGIN = 12;

  function reposition(term) {
    const tooltip = term.querySelector('.term-tooltip');
    if (!tooltip) return;
    tooltip.style.setProperty('--tooltip-shift', '0px');
    const rect = tooltip.getBoundingClientRect();
    let shift = 0;

    if (rect.left < EDGE_MARGIN) {
      shift = EDGE_MARGIN - rect.left;
    } else if (rect.right > window.innerWidth - EDGE_MARGIN) {
      shift = (window.innerWidth - EDGE_MARGIN) - rect.right;
    }

    if (shift !== 0) tooltip.style.setProperty('--tooltip-shift', shift + 'px');
  }

  /* "mouseover" statt "mouseenter" (bubbelt, nötig für Delegation);
     "focus" nur in der Capture-Phase, da focus selbst nicht bubbelt. */
  document.addEventListener('mouseover', function (event) {
    const term = event.target.closest ? event.target.closest('.term') : null;
    if (term) reposition(term);
  });

  document.addEventListener('focus', function (event) {
    const term = event.target.closest ? event.target.closest('.term') : null;
    if (term) reposition(term);
  }, true);
})();
