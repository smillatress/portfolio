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
  Miller, Felix.

  Dieser Hinweis dient der Transparenz im Rahmen des Kurses
  "User-Centered Design & Development" (Prof. Dr. Andrea
  Kohlhase, HNU), Sommersemester 2026, IMUK 5.
  ============================================================
/*
/* teamIntro.js — FrontLINER Team Website ("The Crew" / Team Intro) */

/* ---------------------------------------------------------------------
   Zentrales Scroll-Reveal-System
   Beobachtet alle ".animate-on-scroll"-Elemente und blendet sie beim
   Eintritt in den Viewport per "is-visible" ein. Die eigentliche Animation
   (Fly-in: Opacity + Scale/Translate) liegt in base.css. Jedes Element
   spielt nur einmal ab (unobserve nach dem ersten Trigger).

   Fallback: Fehlt der IntersectionObserver, werden alle Elemente sofort
   sichtbar gemacht, damit kein Inhalt unsichtbar bleibt.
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
  }, { threshold: 0.15 });

  targets.forEach(function (el) { observer.observe(el); });
})();

/* ---------------------------------------------------------------------
   Mitglieder-Vorschauvideos
   Jede Karte zeigt in Ruhe das erste Frame (poster) als Standbild. Bei
   Hover spielt das kurze, stumme Video (mit Zoom, siehe teamIntro.css)
   ab; verlässt die Maus die Karte, springt das Video zurück auf Frame 0.
   Touch-Geräte kennen kein Hover, daher schaltet dort ein Tap um.
   --------------------------------------------------------------------- */
(function initMemberVideoPreviews() {
  const wrappers = document.querySelectorAll('.ti-member-media');

  wrappers.forEach(function (wrapper) {
    const video = wrapper.querySelector('video');
    if (!video) return;

    function play() {
      wrapper.classList.add('is-active');
      video.play().catch(function () {
        /* Autoplay-Restriktionen o. Ä. ignorieren, Standbild bleibt sichtbar */
      });
    }

    function reset() {
      wrapper.classList.remove('is-active');
      video.pause();
      video.currentTime = 0;
    }

    wrapper.addEventListener('mouseenter', play);
    wrapper.addEventListener('mouseleave', reset);

    wrapper.addEventListener('touchstart', function (event) {
      event.preventDefault();
      if (video.paused) {
        play();
      } else {
        reset();
      }
    }, { passive: false });
  });
})();
