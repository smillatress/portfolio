═══════════════════════════════════════════════════════════════════════
UX PROTOTYP – Mengenrückmeldung / SAP Orise Manufacturing Manager
User Centered Design & Development | HNU | SS 2026
SubGroup: Döring & Treß
═══════════════════════════════════════════════════════════════════════

WIE STARTE ICH DEN PROTOTYP?
─────────────────────────────
1. Ordner SubGroup_Döring_Tress/ öffnen
2. index.html im Browser öffnen (Doppelklick oder Drag & Drop)
   → Empfohlen: Google Chrome oder Mozilla Firefox (aktuell)
   → Internetverbindung benötigt (jQuery wird über CDN geladen)

DATEIEN
───────
index.html                              Vollständiger Prototyp (alle 5 Screens)
assets/sap_screenshot_neu.png           SAP-Screenshot (Basis für Image Map)
assets/dji-lito-x1-fly-more-combo-...    Drohnenfoto (Hintergrund Scan-Screen)
readMe.txt                              Diese Datei

═══════════════════════════════════════════════════════════════════════
PROTOTYP-KONZEPT
═══════════════════════════════════════════════════════════════════════

PROBLEM (aus Usability-Studie, Eye-Tracking Szenario 3):
  83–94 % der Probandinnen und Probanden fixierten alle Felder im
  SAP-Formular, obwohl in 95 % der Fälle nur ein Feld (Gutmenge = 1)
  ausgefüllt werden muss. Die übrigen 6 Felder lenken ab und erhöhen
  die kognitive Last ohne Mehrwert.

LÖSUNG – Physischer Drohnen-Scanner:
  Statt das SAP-Formular manuell auszufüllen, scannt die Werker*in die
  fertige Drohne mit einem RFID/Computer-Vision-Scanner. Das System
  erkennt automatisch:
    • Gutmenge (Anzahl der Drohnen im Scan-Bereich)
    • Typenschild (Modell + Seriennummer)
    • Technische Prüfung (QS-Protokoll wird automatisch verknüpft)

  Im Idealfall tippt die Werker*in NICHTS – nur ein Knopfdruck zum
  Starten (blauer Buzzer) und einer zum Sichern (roter Buzzer).

SCREENS:
  1 Bereit       SAP-Screenshot als interaktive Image Map; Hotspots
                 starten den Scan (Mengenrückmeldung-Schaltfläche)
  2 Scanner      Drohnen-Silhouette + animierte Scan-Linie + Fortschritt
  3 Ergebnis OK  Automatisch ausgefülltes Formular; 1 Klick zum Sichern
  4 Erfolg       Bestätigungsscreen mit Zeitstempel
  5 Fehler       Typenschild nicht lesbar – Warnung, manuell prüfen

DEMO-CONTROLS (untere Leiste):
  ↺ Reset            → zurück zu Screen 1
  ⚠ Fehlerfall       → Scan mit Fehler simulieren → Screen 5
  1–5 Buttons        → direkt zu beliebigem Screen springen

═══════════════════════════════════════════════════════════════════════
TECHNISCHE UMSETZUNG
═══════════════════════════════════════════════════════════════════════

Technologie:
  • HTML5 / CSS3 / JavaScript (jQuery 3.7.1)
  • Alle Screens in einer einzigen index.html
  • Kein Build-Tool, kein Framework – läuft direkt im Browser

Besonderheiten:
  • HTML Image Map (<map> + <area>) mit dynamischer Koordinaten-
    Skalierung (data-coords-Attribut + JS rescaleMap()-Funktion),
    damit die Hotspots auch bei responsivem Layout korrekt liegen
  • CSS-Scan-Animation: sweep-Keyframe (30 ms × 100 Schritte = 3 s)
  • Physische Buzzer-Buttons (3D-Effekt via box-shadow)
  • Factory-Hall-Atmosphäre: dunkles Farbschema, Grid-Textur,
    Monitor-Bezel-Rahmen

═══════════════════════════════════════════════════════════════════════
ARBEITSAUFTEILUNG
═══════════════════════════════════════════════════════════════════════

KI-Assistenz:
  Die gesamte index.html (Code, CSS, JavaScript) wurde kollaborativ mit
  Claude Code (Anthropic) entwickelt. Alle generierten Inhalte wurden von
  Smilla Treß und Marie Döring überprüft, angepasst und iterativ verfeinert.

Gemeinsam:
  • Konzeptentwicklung und Ideenfindung für den physischen Drohnen-Scanner
  • Erster Entwurf des Prototyps (alle 5 Screens, Grundstruktur, Layout)

Smilla Treß:
  • Projektstruktur und Ordneraufbau im Repository
  • Monitor-Rahmen Styling (Apple-Bezel, Farbgebung)
  • Responsiveness des gesamten Prototyps (skalierendes Layout)
  • Interaktive Image Map: Mengenrückmeldung-Button klickbar
  • Cursor-Labels auf Screen 1 ausgeblendet
  • „Manuell anpassen"-Bereich auf Screen 3 (Text + Hinweis)
  • Demo-Bar: Fehlerfall-Button überarbeitet
  • Musik-Overlay im Spotify-Stil (Icon, Farbe, Position, Playlist-Toggle)
  • Sprechblase-Zeiger auf Buzzer-Mitte ausgerichtet
  • Erfolgsscreen: weißer Hintergrund, zweispaltiges Grid-Layout (bündige Spalten)
  • SAP-Navbar als gemeinsame Komponente auf allen Screens
  • Mini-Player in Navbar integriert
  • Zweispaltige Zeilen auf Screen 3 und 5 mittig zentriert

Marie Döring:
  • Scroll-Verhalten Ergebnis-Screen 3 (nicht scrollbar bei offenem Overlay)
  • Header/Footer im Fehlerfall-Dropdown korrekt angezeigt
  • Fehlerfall-Screen: automatisches Scrollen nach Öffnung
  • Reset-Button: unpassenden Sound entfernt
  • Hintergrundbild Industriearbeitsplatz (neues Foto, höhere Auflösung)
  • Sprechblase: Position und Zeiger optimiert
  • Demo-Bar: Stages visuell hervorgehoben
  • Konfetti und Scanner-Sound nach Fehlerfall entfernt
  • Kontrast der Reset- und Fehlerfall-Buttons erhöht
  • Drohnenfoto mit besserer Auflösung eingebunden
  • Grid-Ausrichtung im Ergebnis-Screen (rechte Felder näher an Beschriftung)
  • Musik und Playlist in den Prototyp eingebunden
  • Demo-Bar: konsistentes Ein-/Ausblenden
  • Start-Button: Skalierung und Pfeil der Sprechblase angepasst
  • Ergebnis-Screen: automatisches Scrollen bei manueller Eingabe
  • Erfolgsscreen: Tageszähler fertiggestellter Drohnen und Zeitstempel

═══════════════════════════════════════════════════════════════════════
QUELLEN
═══════════════════════════════════════════════════════════════════════

jQuery 3.7.1
  The jQuery Foundation (2024). jQuery JavaScript Library (Version 3.7.1).
  https://jquery.com/ (MIT License)
  Eingebunden via CDN: https://code.jquery.com/jquery-3.7.1.min.js

SAP-Screenshot
  Orise Digital GmbH (2024). Orise Manufacturing Manager – Screenshot
  Mengenrückmeldung. https://orise.com/de/
  Verwendung im Rahmen eines studentischen Lehrprojekts.

Hintergrundbild Industriehalle (Screen 1)
  Foto eines industriellen Arbeitsplatzes (image_industriehalle.png).
  Verwendung im Rahmen eines studentischen Lehrprojekts.

Drohnenfoto (Screen 2 – Scanner)
  DJI. DJI Lito X1 Fly More Combo – Produktfoto (Drohne ohne Fernsteuerung).
  Verwendung im Rahmen eines studentischen Lehrprojekts.

Drohnen-Silhouette
  Selbst erstellt als SVG (inline im HTML).

Musik
  Jackson, Michael (1979). „Working Day and Night". Auf: Off the Wall.
  Epic Records. Abgespielt über Spotify.
  Verwendung im Rahmen eines studentischen Lehrprojekts.

KI-Assistenz (Code-Generierung)
  Anthropic (2024). Claude Code (KI-Assistent für Code).
  https://claude.ai/code
  Genutzt für: Prototyp-Architektur, CSS-Animationen, jQuery-Logik,
  Image-Map-Skalierung. Alle Inhalte wurden überprüft und angepasst.

Eye-Tracking-Usability-Studie
  SubGroup Döring & Treß (2026). Usability-Analyse SAP OMM –
  Eye-Tracking Szenario 3. HNU, User Centered Design & Development.

═══════════════════════════════════════════════════════════════════════
