# CLAUDE.md – Arbeitsregeln für T³ (T-drei)

## Kommunikation
- Immer **Deutsch** sprechen und schreiben (Antworten, Code-Kommentare, Commit-Nachrichten, Texte in der App).
- Der Projektinhaber ist Trompeter und kein Programmierer. Jeden Schritt, den er selbst ausführen muss, mit genauen Klicks erklären (welche Seite, welcher Knopf, was er danach sieht).
- In kleinen Schritten arbeiten. Nach jedem Schritt sagen, was er tun oder testen soll.
- **Vor größeren Entscheidungen nachfragen** (z. B. neue Bibliothek, Änderung am Konzept, andere Ordnerstruktur, Abweichung vom Layout).

## Grundlagen
- `KONZEPT.md` ist die verbindliche Arbeitsgrundlage. Vor jeder Phase den passenden Abschnitt lesen.
- `layouts/` enthält die abgestimmten Bildschirm-Entwürfe (siehe `layouts/README.md`). Sie sind verbindliche Vorlage für Aufbau, Farben, Abstände, Schriftgrößen und Texte, aber **kein lauffähiger Code** – nicht einbinden, sondern nachbauen.

## Phasen
- Immer **nur eine Phase** umsetzen (Reihenfolge laut KONZEPT.md, Abschnitt „Umsetzungsreihenfolge“).
- Nichts aus späteren Phasen vorwegbauen. Jede Phase endet mit einem Test auf dem Handy des Inhabers.
- Stand: Phase 1 abgeschlossen (Ergebnisse in `erkennungstest/ERGEBNISSE.md`). Phase 2 gebaut (App-Gerüst, Notenanzeige, Prüfung mit Mikrofon, Auflösung, Weiterschalten, Profil Einzelton, Nachstimmung, Rohdaten, Aufnahme-Knopf auf der Testseite); Abschlusstest mit Instrument steht aus. Phase 3 gebaut (Flex, Rush, Rush-Ergebnis, Statistik); Test mit Instrument steht aus. Nächste Phase: 4.
- Entscheidungen Phase 2: Notensatz mit VexFlow 4.2.5 (`lib/vexflow/`); spätere Teile werden ausgegraut angezeigt; Aufnahme-Knopf kommt auf die Testseite.
- Entscheidungen Phase 3 (vorläufig, Inhaber kann ändern): Rush nutzt den Auswahl-Bildschirm „Training“ mit Titel „Rush“ (ohne Stufen und Oktave); kein Countdown, die 45 s laufen ab Mikrofonstart; falscher Ton im Rush färbt die Note rot, ohne Auflösung; Statistik zählt Training und Rush zusammen; Flex-Rekorde stehen als eigene Karten unter den Stimmen.

## Technik
- Reines HTML, CSS und JavaScript, **ohne Build-Tools**, ohne npm-Pflicht. Die Seite muss direkt über GitHub Pages laufen.
- Externe Bibliotheken nur nach Rückfrage; wenn, dann als Datei im Repository (die App soll später offline laufen).
- Mikrofon nur nach Antippen starten (iPhone). Beim Zugriff `echoCancellation`, `noiseSuppression` und `autoGainControl` auf `false`.
- Muss auf iPhone (Safari) und Android (Chrome) funktionieren.

## Zentrale Werte
- **Alle technischen Werte** (Schwellen, Zeiten, Toleranzen, Pausen, Referenzton) stehen ausschließlich in `config.js`. Keine Zahlenwerte dieser Art verstreut im Code.
- Schieberegler gibt es nur auf der Erkennungstest-Seite (`/erkennungstest/`), nicht in der App. Die Seite bleibt zum Nachtesten erhalten; ermittelte Werte werden fest in `config.js` übernommen.

## Begriffe und Texte
- Texte in der App exakt so verwenden wie in KONZEPT.md, Tabelle „Begriffe in der App“ (z. B. „Meine Grund-Lesart“, „Stimme in Es“, „Los geht's“, „Skip“).
- Interne Konzeptbegriffe (Muttersprache, Übungsmodus, Einzeltöne, Fehlerquote) erscheinen **nie** in der App.
- Notennamen deutsch in Helmholtz-Schreibweise: c, cis, es, b, h; Oktaven c, c', c'', c'''; Großbuchstaben nur für die große Oktave.

## Layout-Regeln (aus layouts/README.md)
- Handy, Hochformat (Entwurfsgröße 390 × 844 px).
- Hintergrund hellgrau `#F2F4F7`, Karten und Knöpfe weiß, Akzent Blau `#1F56C3`, Schrift Inter.
- Training – Note und Training – Auflösung: Kopfzeile, „Stimme in …“ und Notensystem stehen pixelgenau an derselben Stelle. Die Auflösung erscheint nur darunter.
- Das Notensystem hat eine feste Höhe mit Platz für 2 Hilfslinien oben, 3 unten und ein Vorzeichen. Es verschiebt sich nie.
- Notenschlüssel und Noten in den Entwürfen sind nur skizziert; in der App kommt eine echte Notensatz-Bibliothek zum Einsatz.

## Git
- Commit-Nachrichten auf Deutsch, kurz und verständlich.
