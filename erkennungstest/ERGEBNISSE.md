# Erkennungstest – Ergebnisse (Phase 1)

Die Testseite bleibt unter `/erkennungstest/` erreichbar, damit später nachgetestet werden kann.
Gültige Werte stehen immer in `config.js`.

## Test 1 – 7.12.2026, iPhone (Chrome), ohne Dämpfer, langsames Tempo (ca. 500 ms pro Ton)
- Gestoßene Tonleiter und 8× gleicher Ton: fehlerfrei.
- Gebundene Tonleiter: zwei Zwischentöne beim Ventilwechsel (rund −48 Cent) wurden als eigene Töne gezählt.
  → Neu eingeführt: `stabilBreiteCent` (Tonhöhe muss im schmalen Band bleiben) und `fangCent` (neuer Ton nur nahe an einem Halbton).
- Spieler/Instrument etwa 10–40 Cent zu tief gestimmt (a' ≈ 430 Hz).

## Test 2 – 7.12.2026, iPhone (Chrome), Straight-Dämpfer, „so schnell wie möglich“ (ca. 70–140 ms pro Ton)
- Gebundene Tonleiter B-Dur auf und ab: 13 von 15 Tönen erkannt (c' und g' aufwärts fehlten), keine Fehlalarme.
- Tonleiter mit Doppelzunge, 3 Durchläufe: in einem Durchlauf fehlte etwa jeder zweite Ton, ein anderer war vollständig.
  Zwei Fehlalarme mit ca. ±50 Cent (b mit Dämpfer stark zu hoch).
- Ein Ton mit Doppelzunge: 8 Töne erkannt, Abstände 77–213 ms → vermutlich etwa die Hälfte verpasst.
- Mit Dämpfer klingt der Ton deutlich zu hoch (b bis +44 Cent).

Daraufhin geändert (mit künstlichen Signalen geprüft, ohne neue Fehlalarme):
- `stabilMs` 30 → 25
- `pegelFensterMs` 6 → 4
- `einbruchMinMs` 10 → 4

## Stand der Abnahme
Die Abnahme (Sechzehntel bei Viertel = 140 zuverlässig) ist **noch nicht mit echter Trompete bestätigt**:
Test 2 war mit Dämpfer und ohne Metronom. Mit künstlichen Signalen werden 107 ms und auch 71 ms erkannt.
Entscheidung des Inhabers: mit diesen Werten weiterarbeiten und im Praxistest der fertigen App nachjustieren.

## Für einen späteren Nachtest
- Ohne Dämpfer, Instrument vorher auf 440 Hz gestimmt, mit Metronom (Viertel = 140), genau 16 Töne pro Übung.
- Vor jeder Übung „Leeren“, danach „Protokoll kopieren“.
- Bei Bedarf: Aufnahme-Funktion einbauen, damit die Erkennung am echten Klang eingestellt werden kann.

## Test 3 – 8.12.2026, iPhone (Chrome): erste Aufnahme (gesummt, ca. 0,5 s)
- Aufnahme-Kette funktioniert: WAV 48 kHz, 16 Bit. Die Erkennung findet in der Datei dieselben 5 Töne wie live,
  Zeiten passen exakt zum Vermerk „Aufnahme beginnt bei …“ im Protokoll.
- Die Wechsel es ↔ e (153–164 Hz, ±40 Cent) waren echtes Schwanken der gesummten Tonhöhe, kein Erkennungsfehler.
- Beobachtung: Grundrauschen im Raum bei −44 bis −47 dB, also knapp über der Stille-Schwelle (−50 dB).
  Es entstanden keine falschen Töne, aber „Stille“ wird so nie erreicht. Wichtig ab Phase 5 (Phrasen-Neustart
  nach 1 s unter der Schwelle): Schwelle dann an Trompeten-Aufnahmen prüfen, evtl. auf ca. −40 dB anheben.
