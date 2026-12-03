# Planspiel BVG – Hot-Seat-Prototyp

Entwicklungsstand des Planspiels für das JUMP-Programm (SYNK / Leada). Die digitale Fassung ist der Prototyp für die spätere Brett- und Kartenfassung. Dieses Repository enthält den spielbaren Simulator, die Stilprobe und das Spielleitungs-Heft.

- `index.html` – Simulator (Regelstand v3.5): eine Person spielt alle vier Rollen und die Spielleitung. Drei Zonen: Punktestand (oben, klappbar), Auf dem Tisch (links), Am Zug (rechts, mit Sitzreihe). Das Zug-Menü zeigt je Möglichkeit Kosten, Gewinn und Risiko. Jede Person ist pro Woche einmal dran und handelt, solange ihre Chips reichen. Making-of-Kommentare, Edition, Spielregel, Druckvorlagen und alle Regelschalter mit Auto-Sim liegen hinter „Menü“. Protokoll unten, klappbar.
  - `css/spiel.css` – Gestaltung
  - `js/daten.js` – Szenario, Rollen (mit Malus), 25 Eigenart-Karten, 31 Ereigniskarten, 8 Folgekarten, 5 Berlin-Szenarien mit eigener Karte, Grundeinstellungen
  - `js/makingof.js` – Making-of-Texte und Kommentarfenster
  - `js/spiel.js` – Regeln und Spielablauf
  - `js/ansicht.js` – Brett, Karten, Bühne, Aufbau und Einstellungen
  - `js/sim.js` – Auto-Sim: spielt ganze Partien mit der echten Regel-Engine (fünf Spielweisen)
  - `js/grafik.js` – Portraits, Piktogramme, Würfel, Symbole
- `druckbogen.html` – Druckbogen für den Papier-Prototyp der Brett- und Kartenfassung, erzeugt aus denselben Daten wie der Simulator: Spielregel (A4 beidseitig), alle 31 Ereigniskarten, 8 Folgekarten und 5 Szenario-Karten mit Handlungen, Kosten und Wirkungs-Symbolen, Rückseiten (gespiegelt für beidseitigen Druck), Szenario-Tafeln und Zieltafel, 25 Eigenart-Karten, Rollen- und verdeckte Zielkarten, Projekt-Aktionskarten, Ansagekarten, Blanko-Lernkarten, Fragekarten für den Vorstands-Call, Spielhilfen (quer, Eine Woche / Dein Zug), Tableaus, Spielbrett (A3 quer oder verkleinert A4 quer), Plättchen und Spielfiguren, Abrechnungsblock, Würfel zum Basteln (2 × W6, Prioritätswürfel), Schachtel-Etikett und Inventar. Im Simulator führt der Button „Druckvorlagen“ in der Kopfleiste und auf dem Startbildschirm dorthin. A4 mit Schneidemarken. Oben lassen sich Bereiche, Rückseiten und Brettformat wählen, dann „Drucken“ (Ränder „Keine“, Skalierung 100 %, Hintergrundgrafiken an). Voreinstellung per Adresse, z. B. `druckbogen.html?brett=a4&rueck=0&nur=ev,kc`.
  - `css/druckbogen.css` – Druckmaße und `@media print`
  - `js/druckbogen.js` – baut alle Bögen aus `js/daten.js` und `js/grafik.js`
- `website.html` – Prototyp der Vorstellungs- und Verkaufsseite: Landing Page mit 3D-Spielbrett (Three.js, Szenario-Wechsel per Klick), Bausteinen, Spielkreis, Spielmaterial im Spiel-Look, Beispielszenarien, Lernzielen, Ablauf und Kontakt. Inhalte und Szenarien in `js/website.js`, 3D-Szene in `js/brett3d.js`, Gestaltung in `css/website.css`.
- `css/bvg.css` – BVG-Edition (Entwurf): Farben, Schrift, Kartenrücken und Brettrahmen im bunten Sitzmuster (Nachbau als SVG-Kachel, keine Originaldatei) als Skin über dem Grunddesign. Einschalten mit `?edition=bvg` oder dem Knopf „Edition“ im Simulator und im Druckbogen.
- `stilprobe.html` – Stilprobe für Oberfläche, Portraits und Piktogramme.
- `docs/Spielleitungsheft_v1.md` – Spielregel, Szenario, Rollen, Eigenarten, Handlungsarten und Preise, Szenarien, Spielmaterial, alle 44 Karten (31 Ereignis-, 8 Folge-, 5 Szenario-Karten) mit Vorlesetexten, Designnotizen. Wird mit `node tools/heft.js` aus `js/daten.js` und `js/makingof.js` erzeugt.
- `docs/Aenderungen_v3.5.md` – Linie und Projekt als Punktestände, Hilfe von Süd als Sofort-Preis, Vorstands-Call vor der Abrechnung mit Boni, Abrechnung mit Soll/Ist, Ampel, Reflexion ohne Schreiben.
- `docs/Aenderungen_v3.4.md` – Ein Zug pro Person und Woche, drei Wege je Karte, Begründen als Tischritual, feste Preise, übrige Chips verfallen; Sim-Ergebnisse vorher und nachher.
- `docs/Aenderungen_v3.3.md` – Passen jederzeit, Zug-Menü, neue Kartentitel und Handlungsnamen.
- `docs/Balancing_v3.2.md` – Was sich in v3.2 geändert hat, warum, und die Sim-Ergebnisse vorher und nachher.
- `tools/` – Werkzeuge ohne Browser (Node): `balance.js` (Auto-Sim für alle Szenarien und Spielweisen, Regeln per `name=wert` änderbar), `why.js` (woher Vertrauen und Projekt kommen), `heft.js` (Spielleitungsheft erzeugen).

Zum Review: Seite öffnen, Figuren wählen, Eigenarten wählen oder ziehen, Szenario wählen, „Spiel starten“. Der Timer pro Zug ist in der Grundregel aus und lässt sich unter „Regeln anpassen“ einschalten. Lokal braucht der Simulator einen kleinen Webserver (z. B. `python -m http.server`), weil er mehrere Dateien lädt.

Alles in dieser Fassung ist Arbeitsstand, kein Kundenmaterial.
