# T³ – Erkennungstest (Phase 1): Zusammenfassung zur Analyse

Dieses Dokument fasst den Erkennungstest von Phase 1 zusammen. Es soll helfen, die Ergebnisse zu analysieren und das Konzept (KONZEPT.md) gegebenenfalls anzupassen.

## 1. Worum es ging

T³ ist eine Web-App zum Transponieren-Lernen auf der Trompete. Sie zeigt eine Note, hört über das Handymikrofon zu und meldet, ob der klingende Ton stimmt.

Das größte technische Risiko ist die Tonerkennung im Tempo, deshalb kommt sie zuerst. Laut Konzept ist Pflicht: Sechzehntel bei Viertel = 140 (107 ms pro Ton). Ziele: Sechzehntel bei Viertel = 160 (94 ms) und Sechzehntel-Sextolen bei Viertel = 140 (71 ms).

Phase 1 ist eine Testseite, die über GitHub Pages im Handy-Browser läuft. Sie zeigt live Tonname, Frequenz, Cent und Pegel. Ein Protokoll listet alle erkannten Töne mit Zeitpunkt, Dauer und Abstand zum vorigen Ton. Alle Schwellen lassen sich per Schieberegler ändern.

## 2. Wie die Erkennung arbeitet

- **Mikrofon:** Echounterdrückung, Rauschunterdrückung und automatische Lautstärke sind ausgeschaltet. Die Samples gehen ohne Umweg (AudioWorklet) in die Auswertung. Zeiten werden aus der Sample-Anzahl berechnet und sind deshalb exakt.
- **Tonhöhe:** YIN-Verfahren mit 10 ms Analysefenster, ausgewertet alle 2,7 ms, Bereich 140–1700 Hz.
- **Pegel:** RMS über ein kurzes Fenster. Unter der Stille-Schwelle gilt: kein Ton.
- **Stabilität:** Ein Ton zählt erst, wenn die Tonhöhe eine Mindestzeit lang in einem schmalen Band bleibt.
- **Fangbereich:** Ein neuer Ton zählt nur, wenn er nahe genug an einem Halbton liegt. Das wurde nach Test 1 ergänzt.
- **Tonwechsel:** Ein neuer stabiler Tonhöhenwert reicht, eine Lücke ist nicht nötig (gebundenes Spiel).
- **Tonwiederholung:** Der Pegel fällt eine Mindestzeit lang um X dB unter den geglätteten Pegel des laufenden Tons und steigt dann wieder. Das gilt als neuer Einsatz.
- **Verzögerung:** Mit künstlichen Signalen wird ein Ton etwa 40–47 ms nach seinem Beginn erkannt. Das ist die Stabilitätszeit plus das Analysefenster.

## 3. Parameter

| Parameter | Konzept | Start Test | jetzt in config.js |
| --- | --- | --- | --- |
| Toleranz | ±40 Cent, a' = 440 Hz | – | ±40 Cent (in Phase 1 nur angezeigt) |
| Stabilität | ca. 30 ms | 30 ms | **25 ms** |
| Stabilitäts-Band | – | 30 Cent (neu nach Test 1) | 30 Cent |
| Fangbereich | – | 45 Cent (neu nach Test 1) | 45 Cent |
| Tonwiederholung: Einbruch | −6 dB | −6 dB | −6 dB |
| Tonwiederholung: Mindestdauer | ca. 15 ms | 10 ms gemessen* | **4 ms gemessen*** |
| Pegel-Fenster | – | 6 ms | **4 ms** |
| Stille-Schwelle | – | −50 dB | −50 dB |
| Phrasen-Neustart, Weiterschalt-Pausen | 1 s, 0,8 s, 0,1 s | nicht getestet | unverändert |

\* Gemessen wird die Zeit, in der der geglättete Pegel unter der Grenze liegt. Sie ist kürzer als die akustische Lücke.

## 4. Tests

Beide Tests: iPhone, Browser Chrome (iOS 27.2.1, Abtastrate 48 kHz), ohne Metronom, ein Spieler. Android und Safari sind noch nicht getestet. Wie viele Töne genau gespielt wurden, wurde nicht abgezählt.

**Test 1: ohne Dämpfer, langsames Tempo (ca. 450–580 ms pro Ton)**

| Übung | Ergebnis |
| --- | --- |
| Tonleiter B-Dur gestoßen, auf und ab | 15 von 15 Tönen, fehlerfrei |
| Ein Ton 8× gestoßen | 8 von 8, fehlerfrei |
| Tonleiter gebunden | alle Töne erkannt, aber 2 zusätzliche falsche Töne: kurze Zwischentöne beim Ventilwechsel (es'→f' ergab ein e' bei −48 Cent mit 43 ms; g'→a' ergab ein gis' bei −48 Cent mit 35 ms) |
| Doppelzunge, ein Ton, so schnell wie möglich | 21 Töne erkannt; Abstände zwischen 75 und 317 ms, also vermutlich viele verpasst; ein falscher Ton („a +50 Cent“, ein von unten angeblasenes b) |

- Fast alle gebundenen Töne wurden als „Einsatz“ statt „Wechsel“ eingestuft. Beim Ventilwechsel bricht der Pegel offenbar kurz ein.
- Die Stimmung lag durchgehend 10–40 Cent zu tief (a' ≈ 429–434 Hz).
- Folge: Stabilitäts-Band und Fangbereich wurden eingeführt.

**Test 2: Straight-Dämpfer, so schnell wie möglich (ca. 70–140 ms pro Ton)**

| Übung | Ergebnis |
| --- | --- |
| Tonleiter B-Dur gebunden, auf und ab | 13 von 15 Tönen; c' und g' aufwärts fehlten; keine falschen Töne |
| Tonleiter mit Doppelzunge, 3 Durchläufe | Durchlauf 2: etwa jeder zweite Ton fehlte (Abstände ca. 220 ms statt ca. 110 ms). Durchlauf 3 (es' bis b' und zurück bis f'): vollständig, Abstände 104–131 ms. Zwei falsche Töne: „h +50“ (eigentlich ein stark zu hohes b) und „h' −43“ |
| Ein Ton mit Doppelzunge (Stille-Schwelle auf −39 dB gestellt) | 8 Töne erkannt, Abstände 77–613 ms; vermutlich etwa die Hälfte verpasst |

- Mit Dämpfer klingt der Ton deutlich zu hoch (b bei +5 bis +44 Cent).
- Folge: Stabilität 30 → 25 ms, Pegel-Fenster 6 → 4 ms, Mindestdauer des Einbruchs 10 → 4 ms.
- Mit künstlichen Signalen erkennt die Erkennung danach z. B. 13 statt 1 von 16 Doppelzungen-Tönen. Neue Fehlalarme gab es dabei nicht. Mit echter Trompete ist das noch nicht getestet.

**Künstliche Signale** (Trompeten-ähnliche Obertöne, im Browser über ein simuliertes Mikrofon abgespielt):

- Bestanden:
  - 107 ms gestoßen und gebunden
  - 94 ms gebunden
  - 71 ms gestoßen
  - Tonwiederholungen mit Lücken von 15 ms bei nur −10 dB (Hall)
  - tiefes e
  - Piccolo-Lage bis e'''
  - leises Spiel
  - Vibrato (bleibt 1 Ton)
  - subito piano (bleibt 1 Ton)
  - Rauschen (0 Töne)
  - Ventil-Zwischenton und Anblasen von unten (werden ignoriert)
- Gemessene Abstände: 104–110 ms bei 107 ms Soll.

## 5. Erkenntnisse

1. **Gestoßen und Tonwiederholung im normalen Tempo** sind zuverlässig.
2. **Gebundenes Spiel** erzeugt auf der Trompete beim Ventilwechsel kurze Zwischentöne und Pegeleinbrüche. Zwischentöne lassen sich über Stabilitäts-Band und Fangbereich ausfiltern. Sehr kurze gebundene Töne können dadurch verloren gehen.
3. **Doppelzunge** ist der Schwachpunkt. Die Lücken sind real deutlich kürzer als die im Konzept angenommenen ca. 15 ms. Die Einbruchsdauer musste stark gesenkt werden.
4. **Intonation:** Real lagen Abweichungen von −40 bis +44 Cent vor: ohne Dämpfer zu tief, mit Dämpfer zu hoch. Mit der Toleranz von ±40 Cent würden manche richtig gegriffenen Töne als falsch gewertet.
5. **Falsche Töne um ±50 Cent** entstehen beim Anblasen von unten und bei stark verstimmtem Spiel. Im Rush würde so ein Ton den Punkt für den ersten Versuch kosten.
6. **Die Abnahme ist noch nicht bestätigt.** Der Test 2 war mit Dämpfer, ohne Metronom und ohne abgezählte Töne. Entscheidung: mit diesen Werten weiterarbeiten und im Praxistest der fertigen App nachjustieren. Die Werte stehen zentral in config.js, und die Testseite bleibt unter /erkennungstest/ erhalten.

## 6. Offene Fragen fürs Konzept

- **Toleranz:** ±40 Cent beibehalten oder erweitern (z. B. ±45)? Soll es einen Hinweis geben, vor dem Üben zu stimmen oder ohne Dämpfer zu spielen? Soll die Referenz (440/442/443 Hz) einstellbar sein? Bisher ändern Nutzer laut Konzept keine Werte.
- **Dämpfer:** Soll Üben mit Dämpfer unterstützt werden, etwa für abends? Wenn ja: Wie geht die App damit um, dass der Ton dann deutlich verstimmt klingt?
- **Rush und erster Versuch:** Soll ein Ton, der von unten angeblasen wird und sich dann richtig einpendelt, als „erster Versuch richtig“ zählen? Derzeit filtert die Erkennung solche Ansätze weitgehend heraus.
- **Phrasen (Stufen 2 und 3):** Ein verpasster Ton (vor allem bei Doppelzunge oder sehr schnellem Legato) bricht die Prüfung der Reihenfolge. Sollen einzelne verpasste Töne toleriert werden, z. B. nur die Reihenfolge der erkannten Töne prüfen und eine Lücke erlauben? Oder sollen Stellen mit Doppelzunge bzw. über einem bestimmten Tempo vorerst ausgespart werden?
- **„Neuer Einsatz“ nach dem Weiterschalten:** Beim gebundenen Spiel erkennt die App oft trotzdem einen Pegeleinbruch. Ist das als neuer Einsatz gewollt?
- **Erkennungsverzögerung:** Ein Ton wird etwa 40–50 ms nach seinem Beginn erkannt. Soll die Reaktionszeit in der Statistik das abziehen (gemessener Tonbeginn) oder den Erkennungszeitpunkt nehmen?
- **Nachtest:** Wann soll er stattfinden? Vorschlag: ohne Dämpfer, auf 440 Hz gestimmt, mit Metronom auf Viertel = 140, genau 16 Töne pro Übung (gebunden, gestoßen, ein Ton gestoßen, Doppelzunge). Dazu Android-Gerät und Safari. Optional ein Aufnahme-Knopf, damit die Erkennung an echten Aufnahmen eingestellt werden kann.
