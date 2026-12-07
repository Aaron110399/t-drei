// T³ – Prüfung eines gespielten Tons und automatische Nachstimmung (KONZEPT.md, „Tonerkennung“)
(function (global) {
  'use strict';

  // ton: erkannter Ton (mit .frequenz), zielMidi: klingender Sollton,
  // oktaveEgal: nur der Tonname zählt, versatzCent: aktuelle Nachstimmung
  // Ergebnis: { richtig, knapp, abweichungCent, gespieltMidi }
  //   knapp: höchstens nachstimmungFangCent neben dem Sollton → fließt in die Nachstimmung ein
  //   abweichungCent: Abweichung zum Sollton (in der gespielten Oktave) gegenüber a' = referenzA
  function bewerten(ton, zielMidi, oktaveEgal, versatzCent, cfg) {
    var gemessen = 69 + 12 * Math.log2(ton.frequenz / cfg.referenzA);
    var korrigiert = gemessen - versatzCent / 100;
    var diff = korrigiert - zielMidi;
    if (oktaveEgal) diff -= 12 * Math.round(diff / 12);
    var diffCent = diff * 100;
    return {
      richtig: Math.abs(diffCent) <= cfg.toleranzCent,
      knapp: Math.abs(diffCent) <= cfg.nachstimmungFangCent,
      abweichungCent: diffCent + versatzCent,
      gespieltMidi: Math.round(korrigiert)
    };
  }

  // Merkt sich die Abweichungen der letzten Töne und liefert die verschobene Mitte der Toleranz.
  function Nachstimmung(cfg, gespeichert) {
    this.cfg = cfg;
    this.werte = Array.isArray(gespeichert) ? gespeichert.slice(-cfg.nachstimmungAnzahl) : [];
  }
  Nachstimmung.prototype.hinzufuegen = function (abweichungCent) {
    this.werte.push(abweichungCent);
    if (this.werte.length > this.cfg.nachstimmungAnzahl) this.werte.shift();
  };
  Nachstimmung.prototype.versatzCent = function () {
    if (!this.werte.length) return 0;
    var mittel = this.werte.reduce(function (a, b) { return a + b; }, 0) / this.werte.length;
    var max = this.cfg.nachstimmungMaxCent;
    return Math.max(-max, Math.min(max, mittel));
  };

  global.T3Pruefung = { bewerten: bewerten, Nachstimmung: Nachstimmung };
  if (typeof module !== 'undefined') module.exports = global.T3Pruefung;
})(typeof window !== 'undefined' ? window : globalThis);
