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
  yinSchwelle: 0.15,       // 0–1, je kleiner, desto strenger (weniger Fehlerkennungen, eher Lücken)

  // ---------- Pegel ----------
  pegelFensterMs: 4,       // ms, Mittelungsfenster für den Pegel (Test 7.12.2026: 6 → 4, damit Doppelzunge besser erkannt wird)
  schwelleDb: -50,         // dB, darunter gilt: kein Ton (Stille)

  // ---------- Erkennungslogik (Konzept, Abschnitt „Tonerkennung“) ----------
  stabilMs: 25,            // ms stabiler Tonhöhe, bis ein Ton zählt (Test 7.12.2026: 30 → 25, schnelle gebundene Töne fehlten)
  stabilBreiteCent: 30,    // Cent, so eng muss die Tonhöhe während stabilMs beieinander liegen
  fangCent: 45,            // Cent, ein neuer Ton zählt nur, wenn er höchstens so weit neben einem Halbton liegt
  hystereseCent: 15,       // Cent über die Halbtongrenze hinaus, bevor ein Ton als anderer gilt
  einbruchDb: -6,          // dB, Pegeleinbruch gegenüber dem laufenden Ton für Tonwiederholung (nach Test)
  einbruchMinMs: 4,        // ms gemessene Einbruchdauer (Test 7.12.2026: 10 → 4, bei Doppelzunge fehlte etwa jeder zweite Ton)
  referenzGlaettungMs: 40, // ms, wie träge der Pegel des laufenden Tons nachgeführt wird

  // ---------- Werte für spätere Phasen (in Phase 1 noch nicht benutzt) ----------
  phrasenNeustartMs: 1000, // Pegel mindestens so lange unter der Schwelle → Phrase von vorn (nach Test)
  pauseTrainingMs: 800,    // Weiterschalt-Pause im Training (nach Test)
  pauseRushMs: 100         // Weiterschalt-Pause im Rush (nach Test)
};
