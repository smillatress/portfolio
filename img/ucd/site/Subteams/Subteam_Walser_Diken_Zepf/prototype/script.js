/* ==========================================================================
   SAP Manufacturing Manager – UX-Prototyp
   script.js – Navigationslogik mit jQuery

   Erstellt mit KI-Unterstuetzung durch Claude (Claude Code).

   Funktionsweise:
   - Single-Page-Klickmodell: alle Screens liegen im HTML und werden hier per
     jQuery ein-/ausgeblendet.
   - Buttons tragen data-action="..." -> ein zentraler Klick-Handler entscheidet,
     welcher Screen angezeigt wird. So ist der Code leicht erweiterbar.
   - Zusaetzlich werden beim Start ein ECHTER QR-Code (QRCode.js) sowie die
     Linien-Icons (Lucide) erzeugt.
   ========================================================================== */

// Beispiel-Auftragsnummer, die im gesamten Prototyp verwendet wird.
const BEISPIEL_AUFTRAG = "1004903";

$(function () {

  /* ----------------------------------------------------------------------
     1) ECHTE QR-CODES ERZEUGEN
     QRCode.js rendert die uebergebene Zeichenkette als scanbaren QR-Code.
     Wir kodieren die Auftragsnummer – so passt der QR-Code zum Szenario.
     ---------------------------------------------------------------------- */
  function erzeugeQrCode(elementId, groesse) {
    const el = document.getElementById(elementId);
    if (el && window.QRCode) {
      new QRCode(el, {
        text: BEISPIEL_AUFTRAG,
        width: groesse,
        height: groesse,
        colorDark: "#1d2d3e",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.M
      });
    }
  }
  erzeugeQrCode("start-qr", 132);   // Startscreen
  erzeugeQrCode("scan-qr", 132);    // Scan-Screen

  /* ----------------------------------------------------------------------
     2) LUCIDE-ICONS RENDERN
     Ersetzt alle <i data-lucide="..."> durch echte SVG-Icons.
     ---------------------------------------------------------------------- */
  if (window.lucide) { lucide.createIcons(); }

  /* ----------------------------------------------------------------------
     3) SCREEN-NAVIGATION
     ---------------------------------------------------------------------- */

  /** Zeigt genau EINEN Screen an und blendet alle anderen aus. */

function zeigeScreen(screenId) {
  // Wenn die manuelle Eingabe verlassen wird,
  // soll das Eingabefeld beim nächsten Öffnen wieder leer sein.
  if (screenId !== "screen-manual") {
    $("#manual-input").val("");
    versteckeManuellFehler();
  }
  $(".screen").removeClass("is-active");
  $("#" + screenId).addClass("is-active");
  window.scrollTo(0, 0);
}

  /**
   * Startet Screen 2 (Scan-Animation) und wechselt nach ca. 2 Sekunden
   * automatisch zu Screen 3. Der Timer wird gemerkt, damit der Wechsel
   * abgebrochen werden kann, falls der Nutzer vorher "Zurück" klickt.
   */
  let scanTimer = null;
  function starteScan() {
    zeigeScreen("screen-scan");
    clearTimeout(scanTimer);
    scanTimer = setTimeout(function () {
      zeigeScreen("screen-result");
    }, 2000);
  }

  /**
   * Uebernimmt die manuell eingegebene Auftragsnummer.
   * Leere Eingabe -> beispielhaft BEISPIEL_AUFTRAG. Danach Dashboard oeffnen.
   */
  function uebernehmeManuell() {
    const eingabe = $.trim($("#manual-input").val());
    // Befinden wir uns bereits im Fehlerzustand? Dann darf eine leere Eingabe
    // NICHT als Beispiel durchgehen -> die Fehlermeldung bleibt sichtbar.
    const imFehlerzustand = $("#manual-input").hasClass("is-invalid");

    // Leere Eingabe ist NICHT mehr zulaessig: ohne Auftragsnummer kommt man
    // nicht ins Dashboard, sondern erhaelt die Fehlermeldung (Fallback).
    let wert = eingabe;

    // Validierung: nur Ziffern erlaubt (und nicht leer). Enthaelt die Eingabe
    // Buchstaben/andere Zeichen oder ist leer -> Fehlermeldung anzeigen.
    if (!/^[0-9]+$/.test(wert)) {
      // Leeres Feld bekommt einen eigenen Hinweis, sonst die Ungueltig-Meldung.
      if (wert === "") {
        zeigeManuellFehler("Bitte geben Sie eine Auftragsnummer ein.");
      } else {
        zeigeManuellFehler("Die Auftragsnummer ist ung\u00fcltig. Bitte geben Sie nur Ziffern ein (z. B. 1004903).");
      }
      return;
    }

    // Gueltige Auftragsnummer -> ins Dashboard (Manufacturing Manager).
    versteckeManuellFehler();
    $("#db-order").text(wert);
    $("#filter-order").text(wert);
    zeigeScreen("screen-dashboard");
  }

  /** Zeigt die rote Fehlermeldung + Fehler-Buttons im manuellen Eingabe-Screen.
   *  Das Eingabefeld wird geleert, damit der Nutzer sofort neu tippen kann
   *  und nicht denkt, die Eingabe sei gesperrt. */
  function zeigeManuellFehler(meldung) {
    if (typeof meldung === "string") { $("#manual-error-text").text(meldung); }
    $("#manual-input").addClass("is-invalid").val("").focus();
    $("#manual-error").prop("hidden", false);
    $("#manual-actions").prop("hidden", true);
    $("#manual-error-actions").prop("hidden", false);
  }

  /** Versteckt die Fehlermeldung und stellt die Standard-Buttons wieder her. */
  function versteckeManuellFehler() {
    $("#manual-input").removeClass("is-invalid");
    $("#manual-error").prop("hidden", true);
    $("#manual-actions").prop("hidden", false);
    $("#manual-error-actions").prop("hidden", true);
  }

  /* ----------------------------------------------------------------------
     4) ZENTRALER KLICK-HANDLER (reagiert auf alle [data-action]-Elemente)
     ---------------------------------------------------------------------- */
  $(document).on("click", "[data-action]", function () {
    const aktion = $(this).data("action");

    switch (aktion) {
      case "goto-start":

  clearTimeout(scanTimer);
  // Wenn man sich in der Montageanleitung / Business Documents Ansicht befindet,
  // soll der Zurück-Pfeil oben links zurück zum Dashboard führen.
  if ($("#screen-documents").hasClass("is-active")) {
    zeigeScreen("screen-dashboard");
  } else {
    zeigeScreen("screen-start");
  }

  break;

      case "goto-scan":
        starteScan();
        break;

      case "goto-manual":
        versteckeManuellFehler();
        zeigeScreen("screen-manual");
        break;

      case "goto-dashboard":
        if ($.trim($("#db-order").text()) === "") {
          $("#db-order").text(BEISPIEL_AUFTRAG);
        }
        zeigeScreen("screen-dashboard");
        break;

      case "goto-documents":
        zeigeScreen("screen-documents");
        break;

      case "submit-manual":
        uebernehmeManuell();
        break;

      // Linke Spalte (Filter/Vorgänge) ein- bzw. ausklappen
      case "toggle-side":
        $(".db").toggleClass("is-collapsed");
        // Tooltip/aria-label passend zum Zustand aktualisieren (kein sichtbares Label)
        var eingeklappt = $(".db").hasClass("is-collapsed");
        $(".db-toggle").attr({
          "title": eingeklappt ? "Seitenbereich ausklappen" : "Seitenbereich einklappen",
          "aria-label": eingeklappt ? "Seitenbereich ausklappen" : "Seitenbereich einklappen"
        });
        break;

      // Platzhalter-Kacheln im Prototyp (noch ohne Zielscreen)
      case "noop":
        break;

      default:
        console.warn("Unbekannte Aktion:", aktion);
    }
  });

  // Komfort: Enter im Eingabefeld = "Auftrag uebernehmen".
  $("#manual-input").on("keydown", function (e) {
    if (e.key === "Enter") { uebernehmeManuell(); }
  });

  // Sobald der Nutzer wieder tippt, Fehleranzeige zuruecksetzen.
  $("#manual-input").on("input", function () {
    if ($(this).hasClass("is-invalid")) { versteckeManuellFehler(); }
  });

});
