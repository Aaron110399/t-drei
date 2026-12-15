// T³ – zentrale technische Werte.
// Alle Schwellen, Zeiten und Toleranzen stehen NUR hier.
// Werte mit „nach Test“ werden im Erkennungstest ermittelt und danach hier fest eingetragen.

var T3_CONFIG = {

  // ---------- Tonhöhe allgemein ----------
  referenzA: 440,          // Hz, Stimmton a'
  toleranzCent: 40,        // ±Cent um den Sollton (Konzept: „jetzt“ festgelegt)

  // ---------- Tonhöhenerkennung (YIN-Verfahren) ----------
  minFrequenz: 140,        // Hz, tiefster erkannter Ton (unter klingend e der B-Trompete)
  maxFrequenz: 1700,       // Hz, höchster erkannter Ton (über e''' der Piccolotrompete)
  yinFensterMs: 10,        // ms, Länge des Analysefensters
  yinSchwelle: 0.2,       // 0–1, je kleiner, desto strenger (weniger Fehlerkennungen, eher Lücken) (Test 4: 0,15 → 0,2)

  // ---------- Pegel ----------
  pegelFensterMs: 4,       // ms, Mittelungsfenster für den Pegel (Test 7.12.2026: 6 → 4, damit Doppelzunge besser erkannt wird)
  schwelleDb: -50,         // dB, darunter gilt: kein Ton (Stille)

  // ---------- Erkennungslogik (Konzept, Abschnitt „Tonerkennung“) ----------
  stabilMs: 21,            // ms stabiler Tonhöhe, bis ein Ton zählt (Test 2: 30 → 25; Test 4: 25 → 21, schnelle gestoßene Töne fehlten)
  stabilBreiteCent: 40,    // Cent, so eng muss die Tonhöhe während stabilMs beieinander liegen (Test 4: 30 → 40)
  fangCent: 45,            // Cent, ein neuer Ton zählt nur, wenn er höchstens so weit neben einem Halbton liegt
  hystereseCent: 15,       // Cent über die Halbtongrenze hinaus, bevor ein Ton als anderer gilt
  einbruchDb: -6,          // dB, Pegeleinbruch gegenüber dem laufenden Ton für Tonwiederholung (nach Test)
  einbruchMinMs: 4,        // ms gemessene Einbruchdauer (Test 7.12.2026: 10 → 4, bei Doppelzunge fehlte etwa jeder zweite Ton)
  referenzGlaettungMs: 40, // ms, wie träge der Pegel des laufenden Tons nachgeführt wird

  // ---------- Profile (KONZEPT.md, „Zwei Profile“) ----------
  // Die Werte oben sind das Profil „Passage“ (Melodien, Orchesterstellen) und gelten auch im Erkennungstest.
  // Das Profil „Einzelton“ (Töne, Rush, Phrasen-Neustart) ersetzt diese Werte:
  profilEinzelton: {
    stabilMs: 38,          // robuster gegen Ansatzgeräusche, Ventil-Zwischentöne und Anblasen
    einbruchMinMs: 10,     // unempfindlicher gegen Pegelschwankungen
    pegelFensterMs: 6
  },

  // ---------- Automatische Nachstimmung ----------
  nachstimmungAnzahl: 8,         // Mittelwert über so viele zuletzt erkannte Töne
  nachstimmungMaxCent: 35,       // die Mitte der Toleranz wird höchstens so weit verschoben
  nachstimmungFangCent: 50,      // auch knapp verfehlte Töne (bis so weit neben dem Sollton) fließen ein,
                                 // damit die Nachstimmung bei stark verstimmtem Spiel überhaupt anläuft

    // ---------- Aufgaben (Stufe 1 – Töne) ----------
  notiertTiefsterMidi: 54,       // notiert fis (Konzept: notierter Ton zwischen fis und c''')
  notiertHoechsterMidi: 84,      // notiert c'''
  vorzeichenAnteil: 0.35,        // Anteil der Noten mit Versetzungszeichen
  exotischGewicht: 0.3,          // eis, his, fes, ces kommen seltener als andere Vorzeichen (Faktor)
  fStimmeTiefAnteil: 0.1,        // Stimme in F: notierte Töne unter c' etwa jeder zehnte Ton
  piccHochAnteil: 0.125,         // Piccolo: klingend über c''' etwa jeder achte Ton

  // ---------- Melodien (Stufe 2) ----------
  melodieToeneMin: 4,            // Töne pro Melodie (Konzept: 4–8)
  melodieToeneMax: 8,
  melodieMaxVorzeichen: 4,       // Tonarten bis zu so vielen Kreuzen bzw. Bs
  melodieDreivierAnteil: 0.3,    // Anteil der Melodien im 3/4-Takt (sonst 4/4)
  melodieSprungAnteil: 0.3,      // Anteil Sprünge (Terz bis Quinte), sonst Schritte
  melodieOktavAnteil: 0.04,      // Anteil Oktavsprünge
  melodieWiederholungAnteil: 0.05, // Anteil Tonwiederholungen
  melodieVersetzungAnteil: 0.35, // Wahrscheinlichkeit eines Versetzungszeichens, wo eines passt (Durchgang/Leitton)
  phrasenNeustartDb: -40,        // nach einem Fehler: so leise muss es phrasenNeustartMs lang sein (dB);
                                 // höher als schwelleDb, weil Raumrauschen um −45 dB sonst nie „Stille“ erreicht

  // ---------- Aufnahme (nur Testseite) ----------
  aufnahmeMaxSek: 180,           // längste Aufnahme (3 min ≈ 17 MB)

  // ---------- Rush ----------
  rushDauerSek: 45,        // Länge einer Rush-Runde

  // ---------- Zeiten ----------
  phrasenNeustartMs: 1000, // Pegel mindestens so lange unter phrasenNeustartDb → Melodie von vorn (nach Test)
  pauseTrainingMs: 800,    // Weiterschalt-Pause im Training (nach Test)
  pauseRushMs: 100,        // Weiterschalt-Pause im Rush (nach Test)
  pauseStillMs: 1200       // Stilles Üben im Training: so lange bleibt die Bestätigung (grüne Note und Auflösung) stehen
};
