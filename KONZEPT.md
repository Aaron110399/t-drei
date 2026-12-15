# T³ – Transponier-Trainer für Trompete: Konzept


## Ziel und Rahmen

Die App trainiert Trompeter darin, transponierte Stimmen sicher und schnell zu lesen. Sie zeigt eine Note, hört über das Mikrofon zu und meldet sofort, ob der klingende Ton stimmt.

- **Ausgangslage:** Ein Spieler liest in seiner „Muttersprache“ (C oder B) und muss Stimmen in anderen Stimmungen spielen, oft auf einem anderen Instrument.
- **Zielgruppe:** der Entwickler selbst und Freunde. Kein App-Store-Release; eine breitere Veröffentlichung wird erst nach gutem Feedback geprüft.
- **Umsetzung:** mit Claude Code, ohne eigene Programmierkenntnisse. Dieses Dokument ist die Arbeitsgrundlage.
- **Plattform:** Web-App im Handy-Browser, per Link teilbar.
- **Name:** T³ in der App, ausgeschrieben „T-drei“ (Web-Adresse, Projektname), Untertitel „TrumpetTranspositionTraining“.

## Einstellungen

Nutzer stellen nur zwei Dinge ein: Muttersprache und Instrument. Die Transposition(en) wählen sie beim Start einer Übung.

**Muttersprache** (C oder B, später erweiterbar) ist nur der Arbeitsbegriff in diesem Konzept. In der App heißt die Einstellung „Meine Grund-Lesart:“ mit der Auswahl C oder B. Sie legt fest:

- in welcher Sprache Ton und Notenname in der Auflösung erscheinen,
- in welcher Sprache die Eingabe beim stillen Üben erfolgt,
- welche Stimmung für den Spieler keine Transposition ist (für C-Leser „in C“, für B-Leser „in B“). Alle Transpositionen bleiben trotzdem wählbar, zum Beispiel für eine C-Stimme auf der D-Trompete.

**Instrument:** Trompete in B, in C, in D, in Es, Piccolotrompete in A und in B. Das Instrument bestimmt die Griffe in der Auflösung und beim stillen Üben sowie den Tonumfang. Für die akustische Prüfung spielt es keine Rolle.

**Transpositionen:** Die akustische Prüfung hängt nur von der Stimmung der Stimme ab.

| Stimme in | Klingender Ton gegenüber notiert | Notiertes c'' klingt |
| --- | --- | --- |
| C | wie notiert | c'' |
| B | große Sekunde tiefer | b' |
| A | kleine Terz tiefer | a' |
| D | große Sekunde höher | d'' |
| Es | kleine Terz höher | es'' |
| E | große Terz höher | e'' |
| F | reine Quarte höher | f'' |

Der Griff ergibt sich aus dem klingenden Ton und dem Instrument: Die App rechnet den klingenden Ton in die Notation des Instruments um und nimmt den Standardgriff aus der Grifftabelle. Hilfsgriffe werden nicht angezeigt, mit einer Ausnahme: Bei Piccolotrompeten erscheint neben dem Standardgriff auch die Variante mit 4. Ventil, wo es eine gibt (13 und 4, 123 und 24, 124 und 34). Beide Griffe gelten als richtig. Ein kleiner Pfeil hinter jedem Griff zeigt die Intonations-Tendenz: Der Griff mit mehr gedrückten Ventilen klingt eher höher (↑), der andere eher tiefer (↓).

**Piccolotrompeten, tiefe Lage:** Abgefragt wird bis zum tiefsten Griff 1234 (in Piccolo-Notation cis, also klingend h bei B-Piccolo bzw. b bei A-Piccolo). Standardgriffe darunter: f = 14, e = 124, es = 234, d = 134, cis = 1234.

**Piccolo-Schreibweise:** Bei A- und B-Piccolo wählt man in den Einstellungen „hoch notiert“ (die Stimme klingt in der notierten Lage) oder „tief notiert“ (sie klingt eine Oktave höher als notiert).

## Modi

Es gibt zwei Spielmodi (Übungsmodus und Rush) sowie das stille Üben als Alternative zum Spielen.

### Übungsmodus

- **Fix:** genau eine Transposition.
- **Flex:** mehrere Transpositionen auswählen; die App wechselt zufällig zwischen ihnen. Die aktuelle Stimmung steht bei jeder Note gut sichtbar dabei (z. B. „Trp. in Es“).
- **Stufe 1 – Einzeltöne:** eine Note pro Aufgabe. Beim Start wählbar: Oktave streng (Standard) oder tolerant, also nur der richtige Tonname zählt.
- **Stufe 2 – einfache Melodien:** kurze, von der App erzeugte Phrasen.
- **Stufe 3 – Orchesterstellen:** echte Stellen, ausgewählt nur nach Instrument. Die Stelle bestimmt ihre Transposition selbst; die Fix/Flex-Auswahl gilt hier nicht.

### Rush-Modus

- 45 Sekunden, so viele Punkte wie möglich, nur Einzeltöne.
- Fix oder Flex wie im Übungsmodus.
- Es geht erst weiter, wenn der richtige Ton klingt.
- Einen Punkt gibt es nur, wenn der erste Versuch richtig ist. Korrigierte Töne zählen nicht; ihre Strafe ist die verlorene Zeit.
- Der Ergebnisbildschirm zeigt nur die Punktzahl.

### Stilles Üben

- Ohne Mikrofon, zum Üben ohne Instrument.
- Antwort durch Antippen auf dem Bildschirm. Ein Schalter wählt zwischen **Griff** und **Notenname**.
- Der Notenname wird immer in der Muttersprache eingegeben. Bei der Griff-Eingabe auf Piccolotrompeten zählt auch die Variante mit 4. Ventil als richtig.
- Verfügbar in Stufe 1 und im Rush-Modus. Der stille Rush hat eigene Highscore-Listen, getrennt nach Griff und Notenname, weil Tippen schneller ist als Spielen.

## Begriffe in der App

Diese Texte erscheinen in der App genau so. Interne Begriffe aus diesem Konzept (Muttersprache, Übungsmodus, Einzeltöne, Fehlerquote) tauchen in der App nicht auf.

| Stelle | Text in der App |
| --- | --- |
| App-Name | **T³**, Untertitel „TrumpetTranspositionTraining“ |
| Hauptmenü | Training · Rush · Statistik; die Einstellungen öffnet die Zeile mit Grund-Lesart und Instrument |
| Lesegewohnheit (intern: Muttersprache) | Meine Grund-Lesart: C / B |
| Instrument | Ich spiele auf: B-Trompete, C-Trompete, D-Trompete, Es-Trompete, A-Piccolo, B-Piccolo (tief nach hoch) |
| Stufen | Töne · Melodien · Orchesterstellen |
| Eine oder mehrere Transpositionen | Fix / Flex |
| Auswahl der Transpositionen | Stimme in: A · B · C · D · Es · E · F (tief nach hoch) |
| Oktave (nur Töne) | Oktave genau / Oktave egal |
| Spielen oder tippen | Mit Instrument / Stilles Üben; Antwort per Griff / per Tonname |
| Startknopf | Los geht's |
| Kennzeichnung über der Note | Stimme in Es |
| Falscher Ton | Gespielt: fis' |
| Auflösung | Richtig: g' · Griff: 1–3 · klingt: f' („klingt“ nur bei B-Lesern) |
| Piccolo-Griff | Griff: 1–3 ↑ oder 4 ↓ |
| Piccolo-Schreibweise (nur bei Piccolo) | Piccolo-Schreibweise: hoch notiert / tief notiert |
| Phrase nach Fehler | Leider falsch – nochmal probieren |
| Mikrofon fehlt | T³ braucht dein Mikrofon, um zu hören, was du spielst. |
| Rush-Ergebnis | 32 Treffer · Neuer Rekord! |
| Statistik | Trefferquote (z. B. „85 % sofort richtig“) · Reaktionszeit (z. B. „Ø 1,4 s“) |
| Aufgabe überspringen (nur Training) | Skip |

## Ablauf und Regeln

Die App schaltet automatisch weiter. Niemand muss das Instrument absetzen, um zu tippen.

### Einzeltöne (Übungsmodus Stufe 1 und Rush)

1. Die Note erscheint. Die Zeitmessung startet.
2. Falscher Ton: Die Note wird sofort rot, die Auflösung erscheint. Die Zeit läuft weiter.
3. Richtiger Ton: Die Note wird grün. Die Zeitmessung endet.
4. Weiterschalt-Pause: 0,8 s im Übungsmodus (fester Wert, im Test justiert), 0,1 s im Rush-Modus. Die Pause zählt nicht zur gemessenen Zeit.
5. Die nächste Note erscheint.

**Neuer Einsatz:** Nach dem Weiterschalten wertet die App erst einen neuen Einsatz (Pegeleinbruch, dann wieder Ton). Ein weiterklingender alter Ton wird ignoriert und zählt nicht als Fehler. Ein gebundener Wechsel auf eine andere Tonhöhe zählt ebenfalls als neuer Ton: Die Regel lautet „neuer Einsatz oder Tonwechsel“.

**Keine Wiederholung im Rush-Modus:** Zwei aufeinanderfolgende Aufgaben haben nie dieselbe klingende Tonhöhe, auch nicht enharmonisch verwechselt (Fis/Ges) oder über verschiedene Transpositionen im Flex-Modus.

**Erster Versuch (Rush-Punkte):** Der erste neue Einsatz nach dem Erscheinen der Note. Gewertet wird der erste stabile Ton dieses Einsatzes; kurzes Anblasen von unten davor zählt nicht. Wer gebunden chromatisch sucht, verliert den Punkt schon mit dem ersten Ton.

### Auflösung

Sie erscheint sofort beim ersten falschen Ton und zeigt:

- den notierten Ton,
- Ton und Notenname in der Muttersprache,
- klein „klingt: …“, wenn die Muttersprache nicht C ist,
- den Standardgriff für das gewählte Instrument, bei Piccolotrompeten zusätzlich die Variante mit 4. Ventil.

Weiter geht es erst, wenn der richtige Ton gespielt wurde. Stimmung und Note bleiben dabei exakt an derselben Stelle stehen wie vorher; die Auflösung erscheint nur darunter. Nichts darf springen. Der Notenbereich hat deshalb eine feste Höhe, die Platz für den ganzen Tonumfang lässt (bis zu 2 Hilfslinien oben für c''' und 3 unten für fis) sowie für Vorzeichen vor der Note. Die fünf Notenlinien stehen immer an derselben Stelle, egal welche Note kommt.

**Skip:** In allen Training-Stufen (nicht im Rush) steht oben rechts der Knopf „Skip“, auf dem Notenbildschirm und in der Auflösung. Er springt sofort zur nächsten Aufgabe, ohne Neustart oder Weiterschalt-Pause. Wertung: Die Aufgabe zählt in der Trefferquote als nicht gelöst, ihre Zeit fließt nicht in die Reaktionszeit ein.

### Phrasen (Stufe 2 und 3)

- Die Töne müssen in der richtigen Reihenfolge klingen. Der Rhythmus wird nicht geprüft.
- Live-Rückmeldung: Jede richtige Note wird beim Spielen grün.
- Beim ersten falschen Ton wird diese Note rot, daneben klein „gespielt: Fis“.
- Danach ignoriert die App alles, bis der Pegel mindestens 1 s unter der Schwelle bleibt. Dann beginnt die Phrase von vorn.
- Ein fehlgeschlagener Durchgang zählt als ein Fehler, egal was danach gespielt wurde. Ein nur verpasster Ton (von der Erkennung nicht gehört) ist kein Fehler: Passt der nächste erkannte Ton zum übernächsten Sollton, wird der fehlende grau markiert und es geht weiter. Höchstens ein Ton am Stück darf fehlen, nie der erste oder letzte.
- Nach einer vollständig richtigen Phrase folgt dieselbe Weiterschalt-Pause wie bei Einzeltönen.

## Tonerkennung

Die Erkennung muss Orchesterstellen im Originaltempo bewältigen: Pflicht sind Sechzehntel bei Viertel = 140 (107 ms pro Ton).

| Parameter | Wert | Festgelegt |
| --- | --- | --- |
| Toleranz | ±40 Cent um den Sollton, Referenz a' = 440 Hz (442 und 443 Hz liegen mit +8 bzw. +12 Cent darin); die Mitte wird automatisch nachgestimmt (siehe unten) | jetzt |
| Oktave | muss stimmen; in Stufe 1 optional tolerant, im Rush-Modus immer streng (vergleichbare Highscores) | jetzt |
| Stabilität | Profil Einzelton ca. 35–40 ms, Profil Passage 25 ms (aus dem Test), jeweils in einem Band von 30 Cent; Fangbereich 45 Cent um einen Halbton | nach Test |
| Tonwiederholung | Pegel fällt kurz (Profil Passage: gemessen ab 4 ms; Profil Einzelton: unempfindlicher) auf die Hälfte (−6 dB) des laufenden Tons oder tiefer, dann steigt er wieder | nach Test |
| Tonwechsel | ein neuer Tonhöhenwert reicht, keine Lücke nötig (gebundenes Spiel) | – |
| Neustart einer Phrase | Pegel mindestens 1 s unter der Schwelle | nach Test |
| Weiterschalt-Pause | 0,8 s Übungsmodus, 0,1 s Rush | nach Test |

Nutzer ändern keinen dieser Werte. „Nach Test“ heißt: im Erkennungstest ermitteln und danach fest übernehmen.

**Zwei Profile:** Die Werte gibt es in config.js zweimal. Das Profil **Einzelton** gilt für Stufe 1, Rush und den Phrasen-Neustart: robust gegen Ansatzgeräusche, Ventil-Zwischentöne und Anblasen; etwas mehr Verzögerung stört dort nicht. Das Profil **Passage** gilt für Melodien und Orchesterstellen: schnell genug für Läufe, dafür empfindlicher.

**Automatische Nachstimmung:** Der Erkennungstest zeigte reale Abweichungen von −40 bis +44 Cent (ohne Dämpfer zu tief, mit Dämpfer zu hoch). Die App merkt sich deshalb die mittlere Abweichung der letzten richtig erkannten Töne und verschiebt die Mitte der Toleranz entsprechend, begrenzt auf ±35 Cent. Die Toleranz von ±40 Cent gilt um diese verschobene Mitte. So sind tiefe Stimmung, Dämpfer und 442/443-Hz-Orchester abgedeckt, ohne dass der Nutzer etwas einstellt.

**Stand nach dem Erkennungstest (Phase 1):** Gestoßenes Spiel und Tonwiederholungen im normalen Tempo werden zuverlässig erkannt, Verzögerung ca. 40–50 ms. Die Pflicht-Abnahme (107 ms) ist mit echter Trompete noch nicht bestätigt; Doppelzunge und sehr schnelles Legato sind die Schwachpunkte. Einzeltöne (Phasen 2–4) hängen davon nicht ab; der gründliche Nachtest folgt vor Phase 5.

**Benchmark (Dauer pro Ton):**

| Notenwert und Tempo | Dauer | Anspruch |
| --- | --- | --- |
| Sechzehntel bei Viertel = 120 | 125 ms | Pflicht |
| Sechzehntel bei Viertel = 140 | 107 ms | Pflicht |
| Sechzehntel bei Viertel = 160 | 94 ms | Ziel |
| Sechzehntel-Sextole bei Viertel = 140 | 71 ms | Ziel |

Beim Zungenstoß ist die Lücke zwischen zwei Tönen nur etwa 15–30 ms lang, bei Doppelzunge kürzer. Raumhall füllt sie teilweise. Deshalb gilt ein relativer Pegeleinbruch statt absoluter Stille.

**Wichtig für die Umsetzung:** Die Sprachverarbeitung des Browsers (Echounterdrückung, Rauschunterdrückung, automatische Lautstärkeregelung) muss beim Mikrofonzugriff ausgeschaltet sein. Sonst verfälscht sie Pegel und Einsätze.

**Risiko:** Ob ein Handymikrofon im Zielbereich um 75 ms zuverlässig arbeitet, zeigt erst ein Test. Deshalb steht der Erkennungstest am Anfang der Umsetzung.

## Notenmaterial

Alle Noten stehen im Violinschlüssel, mit deutschen Notennamen und in Helmholtz-Schreibweise.

- **Notennamen:** C, Cis, Des, D … H, B. Oktaven klein mit Strichen: c, c', c'', c'''; Großbuchstaben nur für die große Oktave.
- **Vorzeichen:** als Versetzungszeichen an der Note, in allen Stufen. Auch Eis, His, Fes und Ces kommen vor. Keine Doppelvorzeichen, keine Tonart-Vorzeichnung am Zeilenanfang.

### Stufe 1 – Einzeltöne

Zufällige Töne aus dem erlaubten Tonumfang (siehe unten), mit eingestreuten Vorzeichen.

### Stufe 2 – Melodie-Generator

Die App erzeugt die Melodien selbst. Bekannte Lieder werden bewusst vermieden, weil man sie nach Gehör statt nach Noten spielen würde. Vorschlag für die Regeln:

- 4–8 Töne pro Phrase,
- überwiegend Schrittbewegung, Sprünge bis zur Quinte, gelegentlich eine Oktave,
- Versetzungszeichen eingestreut,
- alle Töne im erlaubten Tonumfang.

Trägt das musikalisch nicht, ergänzt der Nutzer eigene Melodien als MusicXML.

**Umgesetzt (Phase 5):** zwei Takte im 4/4- oder 3/4-Takt mit echtem Rhythmus (der Rhythmus wird nicht geprüft), Dur-Tonart mit Vorzeichnung bis zu 4 Kreuzen oder Bs, Versetzungszeichen als Durchgangs- oder Leitton, Schluss möglichst auf dem Grundton. Nach einem Fehler erscheint unter der Melodie zusätzlich die Auflösung (richtiger Ton und Griff) für die Note, die hätte kommen sollen. Melodien gibt es nur mit Instrument; die Oktave muss stimmen.

### Stufe 3 – Orchesterstellen

Der Nutzer schreibt die Stellen in MuseScore und exportiert sie als MusicXML. Die App liest diese Dateien ein. Für den Start reichen 10–20 Stellen.

Jede Stelle bekommt Metadaten: Werk, Satz, Takte, Stimme in …, übliche Instrumente. Die App spielt nur Stellen aus, die auf dem gewählten Instrument üblich sind.

Die Werke sind fast alle gemeinfrei (z. B. Mahler, Strauss, Beethoven, Brahms); Vorlagen gibt es etwa auf IMSLP. Für den privaten Gebrauch ist das unkritisch; vor einer breiteren Veröffentlichung sollte das noch einmal geprüft werden.

### Tonumfänge (Vorschlag zum Korrigieren)

Ein Ton wird ausgespielt, wenn zwei Bedingungen erfüllt sind: Der **notierte** Ton liegt zwischen fis und c''', und der **klingende** Ton liegt im Umfang des Instruments. Extremlagen sind bewusst ausgespart.

| Instrument | Klingender Umfang |
| --- | --- |
| Trompete in B | e – b'' |
| Trompete in C | fis – c''' |
| Trompete in D | gis – c''' |
| Trompete in Es | a – c''' |
| Piccolotrompete in B | f' – e''' (über c''' seltener) |
| Piccolotrompete in A | e' – e''' (über c''' seltener) |

**F-Stimmen:** Schwerpunkt auf Mittellage und Höhe. Notierte Töne unter c' kommen nur selten dran (Vorschlag: etwa jeder zehnte Ton).

**Piccolotrompeten:** Töne über klingend c''' kommen nur selten dran (Vorschlag: etwa jeder achte Ton), weil die Höhe schnell ermüdet.

## Statistik und Zeitmessung

Die App zeigt den Fortschritt pro Instrument und Transposition, getrennt nach Instrument, weil die Griffe verschieden sind.

| Kennzahl | Definition |
| --- | --- |
| Fehlerquote | Anteil der Aufgaben mit mindestens einem falschen Ton bzw. einem fehlgeschlagenen Phrasen-Durchgang |
| Ø Zeit bis richtig | vom Erscheinen der Aufgabe bis zum Beginn des richtigen Tons (aus den Samples zurückgerechnet, nicht der spätere Erkennungszeitpunkt), Korrekturen eingeschlossen, ohne Weiterschalt-Pause |
| Rush-Highscore | beste Punktzahl je Instrument und Transpositionsauswahl, in drei getrennten Listen: gespielt, still mit Griff, still mit Notenname |

**Rohdaten von Anfang an speichern:** Die App speichert jede Aufgabe einzeln (Zeitpunkt, Instrument, Transposition, Note, Anzahl der Versuche, Zeit). So lassen sich spätere Auswertungen und gezieltes Wiederholen schwacher Töne ohne Umbau ergänzen.

Die Daten bleiben auf dem jeweiligen Gerät. Es gibt keine Konten und keine Synchronisierung; wer die Browserdaten löscht, verliert den Fortschritt.

## Technik und Hosting

Die App ist eine reine Web-App ohne Server: Alles läuft im Browser auf dem Handy.

- **Plattform:** Web-App, auf dem Homescreen ablegbar, nach dem ersten Laden auch offline nutzbar. Getestet auf iPhone (Safari) und Android (Chrome). Während einer Übung bleibt der Bildschirm an (Wake Lock), weil das Handy auf dem Notenpult liegt.
- **Mikrofon und Tonerkennung:** Web Audio API mit einem bewährten Tonhöhen-Algorithmus (z. B. YIN oder McLeod). Die genaue Bibliothek wählt Claude Code.
- **Notendarstellung:** eine Notensatz-Bibliothek für den Browser (z. B. VexFlow).
- **Orchesterstellen:** MusicXML-Dateien aus MuseScore plus Metadaten.
- **Speicherung:** lokal im Browser.
- **Hosting:** kostenloser Dienst für statische Seiten (GitHub Pages, Netlify oder Cloudflare Pages). Das Mikrofon funktioniert nur über HTTPS; diese Dienste bringen das mit.
- **Teilen:** Freunde öffnen denselben Link. Ein Update heißt: neue Version hochladen.
- **Spätere Option:** Mit Capacitor lässt sich die Web-App ohne Neuentwicklung als App für die Stores verpacken.

## Umsetzungsreihenfolge für Claude Code

Das größte Risiko ist die Tonerkennung im Tempo. Deshalb steht sie am Anfang. Jede Phase endet mit einem Test auf dem eigenen Handy, bevor die nächste beginnt.

**Gestaltung (vorgezogen, parallel zu Phase 1):** Name, Begriffsliste für alle Texte in der App und Layouts der wichtigsten Bildschirme. Muss vor Phase 2 fertig sein. Gewählt ist Layout-Variante A (sachlich): Hochformat, hellgrauer Hintergrund, Akzent in Blautönen; Training und Rush im Hauptmenü in zwei Blau-Abstufungen. Der Name muss vor dem ersten Teilen feststehen, weil er in der Web-Adresse steckt.

1. **Erkennungstest und Hosting:** Eine Testseite zeigt live Tonhöhe, Cent-Abweichung, Pegel und erkannte Einsätze. Sie wird sofort gehostet, weil das Mikrofon am Handy HTTPS braucht. Test mit Läufen, Tonwiederholungen und Doppelzunge in mehreren Tempi; Parameter justieren. **Abnahme:** Sechzehntel bei Viertel = 140 werden zuverlässig erkannt. Stand: gebaut und getestet; Abnahme vorläufig, Testseite bleibt unter /erkennungstest/.
2. **Übungsmodus Stufe 1, Fix:** Einstellungen, Notenanzeige, Prüfung, Auflösung mit Griff, Weiterschalten, Tonumfänge. Dazu Profil Einzelton, automatische Nachstimmung und ein Aufnahme-Knopf, um echtes Spiel als Testmaterial zu sammeln.
3. **Flex, Rush-Modus und Statistik.**
4. **Stilles Üben:** Eingabe per Griff oder Notenname.
5. **Stufe 2:** Vorher Nachtest der Erkennung: ohne Dämpfer, gestimmt, Metronom Viertel = 140, je genau 16 Töne gebunden, gestoßen, ein Ton gestoßen, Doppelzunge; zusätzlich Android und Start vom Homescreen; Auswertung auch an den gesammelten Aufnahmen. Dann Melodie-Generator und Phrasen-Logik (Reihenfolge, Live-Rückmeldung, Neustart).
6. **Stufe 3:** MusicXML-Import, Metadaten, Filter nach Instrument, erste Orchesterstellen. **Erinnerung:** Vor Beginn dieser Phase mit Claude die Liste der Orchesterstellen erarbeiten. Stellen mit Doppelzunge erst, wenn der Nachtest das trägt.
7. **Test im Freundeskreis** und Feedback sammeln.

**Arbeitsweise:** Claude Code bekommt dieses Dokument als Grundlage und baut immer nur eine Phase. Die technischen Werte (Pausen, Schwellen) stehen an einer zentralen Stelle im Code. So lassen sie sich nach dem Erkennungstest leicht anpassen und dann fest übernehmen.

## Später und offene Punkte

### Ideen für später

- Serie im Rush-Modus: Nach 5 sofort richtigen Tönen zählt jeder weitere doppelt.
- Stimmgerät-Anzeige zur Intonationskontrolle
- Rhythmusprüfung bei Phrasen
- Hilfsgriffe in der Auflösung
- Gezieltes Wiederholen schwacher Töne
- Weitere Muttersprachen
- Synchronisierung zwischen Geräten
- Veröffentlichung in den App-Stores

### Offene Punkte

- [x] Tonumfänge prüfen und korrigieren
- [x] Piccolotrompeten: Griffe mit 4. Ventil anzeigen oder nur 3 Ventile?
- [x] Stilles Üben: nur Stufe 1 und Rush, oder auch Melodien?
- [x] Oktave immer streng prüfen, oder für Einsteiger optional tolerant?
- [x] Erste 10–20 Orchesterstellen auswählen (zurückgestellt, erst vor Phase 6 nötig)
