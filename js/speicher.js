// T³ – Speicher: Einstellungen und letzte Training-Auswahl bleiben im Browser (localStorage).
(function (global) {
  'use strict';

  var SCHLUESSEL = 't3-einstellungen';
  var STANDARD = {
    lesart: 'C',          // Meine Grund-Lesart: C oder B
    instrument: 'trp-b',  // Ich spiele auf
    stimme: 'Es',         // zuletzt gewählte Stimme (Fix)
    oktave: 'genau'       // Oktave genau / Oktave egal
  };

  function laden() {
    var e = {};
    for (var k in STANDARD) e[k] = STANDARD[k];
    try {
      var gespeichert = JSON.parse(localStorage.getItem(SCHLUESSEL) || '{}');
      for (var k2 in gespeichert) if (k2 in STANDARD) e[k2] = gespeichert[k2];
    } catch (err) { /* privater Modus o. Ä.: Standardwerte */ }
    return e;
  }

  function speichern(e) {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(e)); } catch (err) {}
  }

  global.T3Speicher = { laden: laden, speichern: speichern };
})(window);
