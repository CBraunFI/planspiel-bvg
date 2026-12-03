# Balancing v3.2

Stand: 03.12.2026 · Regelstand v3.1 → v3.2

## Warum

Testpartien am 03.12. zeigten: Mit vernünftiger Spielweise gewinnt man zu leicht. Die Vorstudie war oft schon in Woche 1 oder 2 fertig, danach hatte die Projektleiste keine Bedeutung mehr. Die alte Auto-Sim zeigte das nicht, weil sie eine eigene, vereinfachte Nachbildung der Regeln war: ohne Projektschub, ohne Fähigkeiten, ohne Puffer.

## Werkzeug

- `js/sim.js` spielt jetzt ganze Partien mit der echten Engine aus `js/spiel.js`. Was im Spiel gilt, gilt auch in der Sim, auch jede künftige Regel. Im Simulator unter „Balancing: Auto-Sim“.
- `node tools/balance.js [Partien] [Strategien] [Szenarien] [Regel=Wert …]` rechnet dieselbe Sim ohne Browser, z. B. `node tools/balance.js 2000 klug,billig standard,eiswinter weekCap=2`.
- `node tools/why.js [Partien] [Strategie] [Szenario]` zeigt, woher Vertrauen und Projekt im Schnitt kommen.
- `node tools/heft.js` erzeugt `docs/Spielleitungsheft_v1.md` aus denselben Daten.

Spielweisen der Bots: **klug** (begründen, zu zweit, Wagnis ab 67 %, sonst ein sauberer Weg, Fähigkeiten und Puffer nutzen), **allein** (wie klug, ohne Helfen und Begründen), **sicher** (immer der teure, saubere Weg), **billig** (immer der billigste Weg, Nebenwirkungen egal), **wagnis** (immer Wagnis, allein). Bots rechnen genauer als Menschen: Echte Runden gewinnen seltener als „klug“.

## Was sich geändert hat

| Regel | v3.1 | v3.2 | Wo man es am Tisch abliest |
|---|---|---|---|
| Projektschub (Teamleitung Projekt) | +3, jederzeit | +2, erst ab Projekt 3 | Rollenkarte |
| Begründung, Hilfe, Lernkarte | addieren sich bis +4 | zusammen höchstens +3 | Spielhilfe, Spielregel, Lernkarte |
| Bereitschaft | beliebig oft | einmal pro Woche fürs Team | Bereitschaftsfeld auf dem Brett |
| Projektfortschritt pro Woche | unbegrenzt | höchstens +3 (Wochenstein) | Wochenstein-Plättchen, Projektleiste |
| Vorstudie fertig | konnte durch Stillstand wieder unter das Ziel fallen | abgegeben: Leiste gesperrt, kein Stillstand, keine Projekt-Priorität, Projekt-Wochenziel gilt als erreicht, alle sagen Linie an | Projektleiste „abgegeben, Leiste gesperrt“ |
| Patzer | jede 1 | nur eine 1 bei misslungenem Wurf, höchstens einmal pro Woche | Spielhilfe |
| Ereignisse pro Woche | 2 / 3 / 3 / 4 | 3 / 4 / 4 / 5 | Wochenleiste |
| Projekt-Hürden (gedruckt) | 5 / 6 / 8 | 6 / 7 / 8 | Projektleiste, Aktionskarte Wagnis |
| „Schnell“ (Projekt) | Nacharbeit in 2 Wochen | Nacharbeit nächste Woche | Aktionskarte |
| Folgekarten | beliebig viele Exemplare | jede einmal; ein Weg mit Folgekarte ist gesperrt, solange sie unterwegs ist | Folgestapel, Spielhilfe |
| Schuld bei Süd | ohne Folge, wenn „Süd will die Vorstudie übernehmen“ durch war | Schlussrechnung: je 2 Süd-Marker Vertrauen −1 | Süd-Feld |
| Rechnungen nach Woche 4 | verfielen | Schlussrechnung: je Folgekarte auf der Wochenleiste Vertrauen −1 | Spielregel, Abrechnungsblock |
| Sieg | Projekt am Ziel, Vertrauen > 0 | Projekt am Ziel, Vertrauen mindestens 4 (außerhalb des roten Bereichs) | Vertrauensleiste „Ziel ab 4“ |
| Vorstands-Call | Frage „keinen Fortschritt“ auch bei fertiger Vorstudie | nur, wenn das Projekt in der Woche nicht vorankam | Fragekarte |

Behobene Fehler nebenbei: Wer Projekt angesagt hatte und nicht mehr handeln konnte, kam nicht aus seinem Zug („Fertig“ gesperrt). Teamleitung Projekt hat +2 auch beim Projekt-Wagnis; das stand bisher auf keiner Karte. Überstunden gehen einmal pro Woche, Lernkarten eine pro Person und Woche; jetzt steht beides auf den Materialien.

Alle neuen Werte sind Einstellungen (`DEFAULT_SETTINGS` in `js/daten.js`) und lassen sich im Simulator unter „Regeln anpassen“ einzeln abschalten.

## Ergebnis (je 2000 Partien, Sieg in %)

| Szenario | klug | allein | sicher | billig | wagnis |
|---|---|---|---|---|---|
| | *v3.1 → v3.2* | | | | |
| Ganz normale Wochen | 80 → 92 | 81 → 48 | 85 → 65 | 26 → 24 | 17 → 6 |
| Staatsbesuch | 91 → 73 | 87 → 33 | 86 → 39 | 52 → 46 | 6 → 3 |
| Pandemie | 86 → 78 | 87 → 42 | 85 → 43 | 30 → 21 | 16 → 1 |
| Stromausfall | 83 → 72 | 83 → 33 | 77 → 31 | 44 → 47 | 4 → 1 |
| Fußball-Sommer | 85 → 86 | 88 → 44 | 85 → 44 | 37 → 44 | 23 → 11 |
| Eiswinter | 89 → 77 | 85 → 41 | 85 → 43 | 53 → 27 | 11 → 2 |

v3.1 wurde dabei schon mit der neuen Sim gemessen, und die Bots hielten nach Fertigstellung jemanden am Projekt, damit es nicht zurückfällt. Mit der alten Sim lagen die Werte niedriger, weil sie den Projektschub nicht spielte.

Die Vorstudie wird jetzt im Schnitt in Woche 3,4 bis 3,8 fertig statt in Woche 2,1 bis 3,1. Kooperatives Spiel gewinnt weiter meistens, wer allein oder nur vorsichtig spielt, gewinnt nur noch knapp in der Hälfte der Fälle oder seltener. „Ganz normale Wochen“ bleibt das leichteste Szenario, gut für die erste Partie.

## Offene Punkte

- „billig“ gewinnt in Staatsbesuch, Stromausfall und Fußball-Sommer noch in gut 40 % der Fälle, mit großem Übernahme-Risiko. Dort machen die Szenario-Preise billige Wege zusätzlich billiger. Nächster Hebel: Szenario-Preise prüfen.
- Die Bots sind keine Menschen. Echte Testrunden mit dem Abrechnungsblock sind der nächste Schritt; die Zielmarke für echte Gruppen ist etwa 55 bis 65 % Sieg bei gutem Zusammenspiel.
