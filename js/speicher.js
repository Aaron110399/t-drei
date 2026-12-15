// T³ – Speicher: Einstellungen und letzte Training-Auswahl bleiben im Browser (localStorage).
(function (global) {
  'use strict';

  var SCHLUESSEL = 't3-einstellungen';
  var STANDARD = {
    lesart: 'C',          // Meine Grund-Lesart: C oder B
    instrument: 'trp-b',  // Ich spiele auf
    piccLage: 'hoch',     // Piccolo-Schreibweise: hoch notiert / tief notiert (klingt eine Oktave höher)
    stimme: 'Es',         // zuletzt gewählte Stimme (Fix)
    stufe: 'toene',       // Training: Töne oder Melodien
    modus: 'fix',         // Fix oder Flex (gilt für Training und Rush)
    flexStimmen: ['B', 'D', 'Es'], // zuletzt gewählte Stimmen (Flex)
    oktave: 'genau',      // Oktave genau / Oktave egal
    eingabe: 'instrument', // Mit Instrument / Stilles Üben
    antwort: 'griff'      // Stilles Üben: per Griff / per Tonname
  };

  function laden() {
    var e = {};
    for (var k in STANDARD) e[k] = Array.isArray(STANDARD[k]) ? STANDARD[k].slice() : STANDARD[k];
    try {
      var gespeichert = JSON.parse(localStorage.getItem(SCHLUESSEL) || '{}');
      for (var k2 in gespeichert) if (k2 in STANDARD) e[k2] = gespeichert[k2];
    } catch (err) { /* privater Modus o. Ä.: Standardwerte */ }
    return e;
  }

  function speichern(e) {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(e)); } catch (err) {}
  }

  // Allgemeine Ablage für weitere Daten (Nachstimmung, Rohdaten der Aufgaben)
  function lesen(schluessel, standard) {
    try {
      var w = localStorage.getItem(schluessel);
      return w === null ? standard : JSON.parse(w);
    } catch (err) { return standard; }
  }
  function schreiben(schluessel, wert) {
    try { localStorage.setItem(schluessel, JSON.stringify(wert)); } catch (err) {}
  }

  // Rohdaten: jede Aufgabe einzeln (KONZEPT.md, „Rohdaten von Anfang an speichern“)
  function aufgabeSpeichern(eintrag) {
    var liste = lesen('t3-aufgaben', []);
    liste.push(eintrag);
    schreiben('t3-aufgaben', liste);
  }

  global.T3Speicher = { laden: laden, speichern: speichern, lesen: lesen, schreiben: schreiben, aufgabeSpeichern: aufgabeSpeichern };
})(window);
