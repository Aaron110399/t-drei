// T³ – Musik-Wissen: Notennamen, Transpositionen, Instrumente, Tonumfänge, Griffe, Aufgaben.
// Eine Note wird „buchstabiert“ gespeichert, damit Vorzeichen erhalten bleiben (fis ≠ ges):
//   { b: Stammton 0–6 (c d e f g a h), a: Vorzeichen (−1 b, 0, +1 #), o: Oktave (c' = 4) }
(function (global) {
  'use strict';

  var STAMM = ['c', 'd', 'e', 'f', 'g', 'a', 'h'];
  var HALBTON = [0, 2, 4, 5, 7, 9, 11];
  var ERNIEDRIGT = ['ces', 'des', 'es', 'fes', 'ges', 'as', 'b'];
  var DOPPELT_ERNIEDRIGT = ['ceses', 'deses', 'eses', 'feses', 'geses', 'asas', 'heses'];
  // Standard-Schreibweise für einen Halbton ohne Zusammenhang (z. B. „Gespielt: …“)
  var STANDARD = [[0, 0], [0, 1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [6, -1], [6, 0]];

  // ---------- Stimmungen ----------
  // Klingender Ton gegenüber notiert: Stammton-Schritte und Halbtöne (KONZEPT.md, Tabelle „Transpositionen“)
  var STIMMEN = {
    'A':  { schritte: -2, halb: -3 },
    'B':  { schritte: -1, halb: -2 },
    'C':  { schritte: 0,  halb: 0 },
    'D':  { schritte: 1,  halb: 2 },
    'Es': { schritte: 2,  halb: 3 },
    'E':  { schritte: 2,  halb: 4 },
    'F':  { schritte: 3,  halb: 5 }
  };
  var STIMMEN_REIHE = ['A', 'B', 'C', 'D', 'Es', 'E', 'F'];

  // ---------- Instrumente ----------
  // umfang: klingend (MIDI), notiert: Halbtöne von klingend zur Notation des Instruments
  var INSTRUMENTE = [
    { id: 'trp-b',  name: 'B-Trompete',    kurz: 'B-Trompete',   umfang: [52, 82], notiert: 2,   picc: false }, // e – b''
    { id: 'trp-c',  name: 'C-Trompete',    kurz: 'C-Trompete',   umfang: [54, 84], notiert: 0,   picc: false }, // fis – c'''
    { id: 'trp-d',  name: 'D-Trompete',    kurz: 'D-Trompete',   umfang: [56, 84], notiert: -2,  picc: false }, // gis – c'''
    { id: 'trp-es', name: 'Es-Trompete',   kurz: 'Es-Trompete',  umfang: [57, 84], notiert: -3,  picc: false }, // a – c'''
    { id: 'picc-a', name: 'A-Piccolo',     kurz: 'A-Piccolo',  umfang: [58, 88], notiert: -9,  picc: true },  // b – e''' (tief mit 4. Ventil bis 1–2–3–4)
    { id: 'picc-b', name: 'B-Piccolo',     kurz: 'B-Piccolo',  umfang: [59, 88], notiert: -10, picc: true }   // h – e''' (tief mit 4. Ventil bis 1–2–3–4)
  ];
  var PICC_SELTEN_AB = 85; // klingend über c''' (KONZEPT.md: „über c''' seltener“)
  var F_SELTEN_UNTER = 60; // Stimme in F: notiert unter c'

  // ---------- Griffe ----------
  // Standardgriff nach notiertem Ton des Instruments (MIDI), notiert fis bis c''';
  // darunter (cis bis f) nur Piccolo mit 4. Ventil
  var GRIFFE = {
    49: '1234', 50: '134', 51: '234', 52: '124', 53: '14',
    54: '123', 55: '13', 56: '23', 57: '12', 58: '1', 59: '2',
    60: '0', 61: '123', 62: '13', 63: '23', 64: '12', 65: '1', 66: '2',
    67: '0', 68: '23', 69: '12', 70: '1', 71: '2',
    72: '0', 73: '12', 74: '1', 75: '2', 76: '0', 77: '1', 78: '2',
    79: '0', 80: '23', 81: '12', 82: '1', 83: '2', 84: '0'
  };
  // Piccolo: Hilfsgriff mit 4. Ventil (4 statt 1–3, 2–4 statt 1–2–3, 3–4 statt 1–2–4). Beide gelten als richtig.
  // Tendenz: Je mehr Ventile zusammen gedrückt werden, desto höher (zu hoch) klingt der Ton.
  // Deshalb liegt jeweils der Griff mit mehr Ventilen höher (↑), der andere tiefer (↓).
  var VIERTES_VENTIL = { '13': '4', '123': '24', '124': '34' };

  // ---------- Grundfunktionen ----------
  function midi(n) {
    return 12 * (n.o + 1) + HALBTON[n.b] + n.a;
  }

  function name(n) {
    var s;
    if (n.a === 0) s = STAMM[n.b];
    else if (n.a === 1) s = STAMM[n.b] + 'is';
    else if (n.a === 2) s = STAMM[n.b] + 'isis';
    else if (n.a === -1) s = ERNIEDRIGT[n.b];
    else s = DOPPELT_ERNIEDRIGT[n.b];
    if (n.o >= 3) return s + "'".repeat(n.o - 3);
    s = s.charAt(0).toUpperCase() + s.slice(1);
    return n.o === 2 ? s : s + ','.repeat(2 - n.o);
  }

  function ausMidi(m) {
    var k = STANDARD[((m % 12) + 12) % 12];
    var n = { b: k[0], a: k[1], o: 0 };
    n.o = Math.floor((m - HALBTON[n.b] - n.a) / 12) - 1;
    return n;
  }

  // Transponiert eine buchstabierte Note um Stammton-Schritte und Halbtöne.
  // Doppelvorzeichen werden enharmonisch vereinfacht.
  function transponieren(n, schritte, halb) {
    var b = n.b + schritte;
    var o = n.o + Math.floor(b / 7);
    b = ((b % 7) + 7) % 7;
    var ziel = midi(n) + halb;
    var a = ziel - (12 * (o + 1) + HALBTON[b]);
    if (a < -1 || a > 1) return ausMidi(ziel);
    return { b: b, a: a, o: o };
  }

  function klingend(notiert, stimme) {
    var s = STIMMEN[stimme];
    return transponieren(notiert, s.schritte, s.halb);
  }

  // Ton in der Grund-Lesart: C-Leser = klingend, B-Leser = eine große Sekunde höher
  function inLesart(klingendeNote, lesart) {
    return lesart === 'B' ? transponieren(klingendeNote, 1, 2) : klingendeNote;
  }
  function midiInLesart(m, lesart) {
    return ausMidi(lesart === 'B' ? m + 2 : m);
  }

  function instrument(id) {
    for (var i = 0; i < INSTRUMENTE.length; i++) if (INSTRUMENTE[i].id === id) return INSTRUMENTE[i];
    return INSTRUMENTE[0];
  }

  // Intonations-Tendenz bei zwei Griffen: 'hoch' oder 'tief' (sonst null)
  function griffTendenz(g, liste) {
    if (liste.length < 2) return null;
    var anderer = liste[0] === g ? liste[1] : liste[0];
    return g.length > anderer.length ? 'hoch' : 'tief';
  }

  // Piccolo „tief notiert“: klingt eine Oktave höher als die Stimme angibt
  function oktaveHoeher(n) {
    return { b: n.b, a: n.a, o: n.o + 1 };
  }

  // Griffe für einen klingenden Ton: ['13'] oder beim Piccolo ['13', '4']
  function griffe(klingendMidi, inst) {
    var g = GRIFFE[klingendMidi + inst.notiert];
    if (g === undefined) return [];
    var liste = [g];
    if (inst.picc && VIERTES_VENTIL[g]) liste.push(VIERTES_VENTIL[g]);
    return liste;
  }
  // '13' → '1–3', '0' → '0'
  function griffText(g) {
    return g.split('').join('–');
  }

  // ---------- Aufgaben ----------
  // Liefert eine zufällige notierte Note für Stufe 1.
  // cfg: T3_CONFIG, letzte: zuletzt notierte Note (wird nicht direkt wiederholt)
  // sperrKlingend (Rush): klingende MIDI-Nummer der letzten Aufgabe – diese Tonhöhe kommt nicht direkt
  // noch einmal, auch nicht enharmonisch oder aus einer anderen Stimme (Flex).
  // versatz: Halbtöne, die der Ton höher klingt als die Stimme angibt (Piccolo „tief notiert“: 12)
  function zufallsNote(stimme, inst, cfg, letzte, zufall, sperrKlingend, versatz) {
    versatz = versatz || 0;
    zufall = zufall || Math.random;
    var normal = [], selten = [];
    for (var o = 2; o <= 6; o++) {
      for (var b = 0; b < 7; b++) {
        for (var a = -1; a <= 1; a++) {
          var n = { b: b, a: a, o: o };
          var m = midi(n);
          if (m < cfg.notiertTiefsterMidi || m > cfg.notiertHoechsterMidi) continue;
          var k = midi(klingend(n, stimme)) + versatz;
          if (k < inst.umfang[0] || k > inst.umfang[1]) continue;
          if (letzte && midi(letzte) === m) continue;
          if (typeof sperrKlingend === 'number' && k === sperrKlingend) continue;
          var istSelten = (stimme === 'F' && m < F_SELTEN_UNTER) || (inst.picc && k >= PICC_SELTEN_AB);
          (istSelten ? selten : normal).push(n);
        }
      }
    }
    var seltenAnteil = stimme === 'F' ? cfg.fStimmeTiefAnteil : (inst.picc ? cfg.piccHochAnteil : 0);
    var topf = (selten.length && (zufall() < seltenAnteil || !normal.length)) ? selten : normal;

    // Vorzeichen: erst entscheiden, ob mit oder ohne, dann gewichtet ziehen
    var mitVz = zufall() < cfg.vorzeichenAnteil;
    var kandidaten = topf.filter(function (n) { return (n.a !== 0) === mitVz; });
    if (!kandidaten.length) kandidaten = topf;
    var gewichte = kandidaten.map(function (n) { return istExotisch(n) ? cfg.exotischGewicht : 1; });
    var summe = gewichte.reduce(function (x, y) { return x + y; }, 0);
    var r = zufall() * summe;
    for (var i = 0; i < kandidaten.length; i++) {
      r -= gewichte[i];
      if (r <= 0) return kandidaten[i];
    }
    return kandidaten[kandidaten.length - 1];
  }

  function istExotisch(n) {
    // eis, his, fes, ces
    return (n.a === 1 && (n.b === 2 || n.b === 6)) || (n.a === -1 && (n.b === 3 || n.b === 0));
  }

  global.T3Musik = {
    STIMMEN_REIHE: STIMMEN_REIHE,
    INSTRUMENTE: INSTRUMENTE,
    midi: midi,
    name: name,
    ausMidi: ausMidi,
    transponieren: transponieren,
    klingend: klingend,
    inLesart: inLesart,
    midiInLesart: midiInLesart,
    instrument: instrument,
    griffe: griffe,
    griffText: griffText,
    griffTendenz: griffTendenz,
    oktaveHoeher: oktaveHoeher,
    zufallsNote: zufallsNote
  };
  if (typeof module !== 'undefined') module.exports = global.T3Musik;
})(typeof window !== 'undefined' ? window : globalThis);
