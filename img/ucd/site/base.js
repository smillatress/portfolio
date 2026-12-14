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
 Döring, Marie und Treß, Smilla

  Dieser Hinweis dient der Transparenz im Rahmen des Kurses
  "User-Centered Design & Development" (Prof. Dr. Andrea
  Kohlhase, HNU), Sommersemester 2026, IMUK 5.
  ============================================================
/*
/* base.js — Navigation + Footer, team-weit auf jeder Seite nutzbar
   Enthält die komplette JS-Logik für ".site-header"/".site-footer" (siehe
   base.css). Vor der jeweiligen Seiten-JS-Datei einbinden
   (<script src="base.js"> vor <script src="home.js"> o.ä.), damit Subteam-
   Seiten dieselbe Navigation/denselben Footer mit identischem Verhalten
   nutzen können, ohne diese Logik zu duplizieren. */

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
