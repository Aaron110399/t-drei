// T³ – Melodie-Generator (Stufe 2 – Melodien, KONZEPT.md „Stufe 2 – Melodie-Generator“)
// Erzeugt kurze Phrasen in einer Dur-Tonart mit Vorzeichnung, echtem Rhythmus und Takt.
// Eine Note: { b, a, o, dauer } – b/a/o wie in musik.js (notiert in der Stimme), dauer als VexFlow-Kürzel.
(function (global) {
  'use strict';

  var M = global.T3Musik || (typeof require !== 'undefined' ? require('./musik.js') : null);

  // Dur-Tonarten: VexFlow-Name, Grundton (Stammton 0–6 und Vorzeichen), Anzahl Vorzeichen
  // Kreuze in der Reihenfolge f c g d a, Bs in der Reihenfolge h e a d g
  var KREUZ_FOLGE = [3, 0, 4, 1, 5];
  var B_FOLGE = [6, 2, 5, 1, 4];
  var TONARTEN = [
    { vex: 'C',  grund: { b: 0, a: 0 },  vz: 0 },
    { vex: 'G',  grund: { b: 4, a: 0 },  vz: 1 },
    { vex: 'D',  grund: { b: 1, a: 0 },  vz: 2 },
    { vex: 'A',  grund: { b: 5, a: 0 },  vz: 3 },
    { vex: 'E',  grund: { b: 2, a: 0 },  vz: 4 },
    { vex: 'F',  grund: { b: 3, a: 0 },  vz: -1 },
    { vex: 'Bb', grund: { b: 6, a: -1 }, vz: -2 },
    { vex: 'Eb', grund: { b: 2, a: -1 }, vz: -3 },
    { vex: 'Ab', grund: { b: 5, a: -1 }, vz: -4 }
  ];

  // Vorzeichen der Tonart je Stammton (c d e f g a h)
  function tonartVorzeichen(tonart) {
    var v = [0, 0, 0, 0, 0, 0, 0];
    var folge = tonart.vz > 0 ? KREUZ_FOLGE : B_FOLGE;
    for (var i = 0; i < Math.abs(tonart.vz); i++) v[folge[i]] = tonart.vz > 0 ? 1 : -1;
    return v;
  }

  // Rhythmus-Bausteine je Takt (Dauern in Vierteln). 'w' und 'hd' allein nur im letzten Takt.
  var WERT = { w: 4, hd: 3, h: 2, qd: 1.5, q: 1, '8': 0.5 };
  var TAKTE = {
    '4/4': [['h', 'h'], ['h', 'q', 'q'], ['q', 'q', 'h'], ['hd', 'q'], ['q', 'q', 'q', 'q'],
            ['qd', '8', 'h'], ['q', '8', '8', 'q', 'q'], ['qd', '8', 'q', 'q'], ['8', '8', 'q', 'h']],
    '3/4': [['h', 'q'], ['q', 'h'], ['q', 'q', 'q'], ['qd', '8', 'q'], ['8', '8', 'q', 'q'], ['q', '8', '8', 'q']]
  };
  var SCHLUSS = { '4/4': [['w']], '3/4': [['hd']] };

  function wahl(liste, zufall) { return liste[Math.floor(zufall() * liste.length)]; }

  // Zwei Takte, deren Notenzahl zwischen min und max liegt
  function rhythmus(taktart, cfg, zufall) {
    var erste = TAKTE[taktart];
    var letzte = TAKTE[taktart].concat(SCHLUSS[taktart]);
    var paare = [];
    erste.forEach(function (a) {
      letzte.forEach(function (b) {
        var n = a.length + b.length;
        if (n >= cfg.melodieToeneMin && n <= cfg.melodieToeneMax) paare.push([a, b]);
      });
    });
    return wahl(paare, zufall);
  }

  // Intervall in Tonleiterstufen: meist Schritte, Sprünge bis zur Quinte, selten die Oktave
  function intervall(cfg, zufall) {
    var r = zufall();
    var betrag;
    if (r < cfg.melodieWiederholungAnteil) betrag = 0;
    else if ((r -= cfg.melodieWiederholungAnteil) < cfg.melodieOktavAnteil) betrag = 7;
    else if ((r -= cfg.melodieOktavAnteil) < cfg.melodieSprungAnteil) betrag = 2 + Math.floor(zufall() * 3); // Terz bis Quinte
    else betrag = 1;
    return zufall() < 0.5 ? -betrag : betrag;
  }

  // Erzeugt eine Melodie für eine Stimme.
  // versatz: Halbtöne, die der Ton höher klingt (Piccolo „tief notiert“: 12)
  // Ergebnis: { tonart: 'Bb', vz: -2, taktart: '4/4', takte: [[note, …], [note, …]] }
  function erzeugen(stimme, inst, cfg, zufall, versatz) {
    zufall = zufall || Math.random;
    versatz = versatz || 0;
    var tonarten = TONARTEN.filter(function (t) { return Math.abs(t.vz) <= cfg.melodieMaxVorzeichen; });

    for (var versuch = 0; versuch < 300; versuch++) {
      var tonart = wahl(tonarten, zufall);
      var vz = tonartVorzeichen(tonart);
      var taktart = zufall() < cfg.melodieDreivierAnteil ? '3/4' : '4/4';
      var rh = rhythmus(taktart, cfg, zufall);
      var anzahl = rh[0].length + rh[1].length;

      // Stufe → notierte Note. Stufe 0 = Grundton in der Oktave von c' (o = 4)
      var stufeZuNote = function (s) {
        var schritt = tonart.grund.b + s;
        var b = ((schritt % 7) + 7) % 7;
        return { b: b, a: vz[b], o: 4 + Math.floor(schritt / 7) };
      };
      var gueltig = function (n) {
        var m = M.midi(n);
        if (m < cfg.notiertTiefsterMidi || m > cfg.notiertHoechsterMidi) return false;
        var k = M.midi(M.klingend(n, stimme)) + versatz;
        return k >= inst.umfang[0] && k <= inst.umfang[1];
      };

      // Anfang auf Grundton, Terz oder Quinte in einer passenden Oktave
      var starts = [];
      [-7, 0, 7].forEach(function (okt) {
        [0, 2, 4].forEach(function (s) { if (gueltig(stufeZuNote(okt + s))) starts.push(okt + s); });
      });
      if (!starts.length) continue;
      var stufen = [wahl(starts, zufall)];

      var ok = true;
      for (var i = 1; i < anzahl && ok; i++) {
        var letzter = stufen[i - 1];
        var gefunden = null;
        if (i === anzahl - 1) {
          // Schluss möglichst auf dem Grundton (höchstens eine Quinte entfernt)
          var g = Math.round(letzter / 7) * 7;
          [g, g - 7, g + 7].some(function (z) {
            if (Math.abs(z - letzter) <= 4 && gueltig(stufeZuNote(z))) { gefunden = z; return true; }
            return false;
          });
        }
        for (var t = 0; t < 20 && gefunden === null; t++) {
          var z = letzter + intervall(cfg, zufall);
          if (gueltig(stufeZuNote(z))) gefunden = z;
        }
        if (gefunden === null) ok = false; else stufen.push(gefunden);
      }
      if (!ok) continue;

      var noten = stufen.map(stufeZuNote);
      // Versetzungszeichen einstreuen (nicht am Anfang und Ende), nur als Durchgang oder Leitton:
      // Der Ton wird in Richtung des nächsten Tons erhöht bzw. erniedrigt, der Weg dorthin ist ein Schritt.
      for (var j = 1; j < noten.length - 1; j++) {
        var richtung = stufen[j + 1] - stufen[j];
        if (Math.abs(richtung) !== 1 || Math.abs(stufen[j] - stufen[j - 1]) > 1) continue;
        if (zufall() >= cfg.melodieVersetzungAnteil) continue;
        var n = noten[j];
        var neuA = n.a + richtung;
        if (neuA < -1 || neuA > 1) continue;
        var kandidat = { b: n.b, a: neuA, o: n.o };
        // nur bei einem Ganztonschritt zum nächsten Ton, sonst entstünde dieselbe Tonhöhe zweimal
        if (Math.abs(M.midi(noten[j + 1]) - M.midi(n)) !== 2) continue;
        if (istExotisch(kandidat) || !gueltig(kandidat)) continue;
        noten[j] = kandidat;
      }

      var takte = [[], []], k2 = 0;
      rh.forEach(function (werte, t) {
        werte.forEach(function (d) {
          var nn = noten[k2++];
          takte[t].push({ b: nn.b, a: nn.a, o: nn.o, dauer: d });
        });
      });
      return { tonart: tonart.vex, vz: tonart.vz, vorzeichen: vz, taktart: taktart, takte: takte };
    }
    return null;
  }

  function istExotisch(n) {
    return (n.a === 1 && (n.b === 2 || n.b === 6)) || (n.a === -1 && (n.b === 3 || n.b === 0));
  }

  // Alle Noten der Melodie in einer Liste
  function noten(melodie) {
    return melodie.takte[0].concat(melodie.takte[1]);
  }

  global.T3Melodie = { erzeugen: erzeugen, noten: noten, WERT: WERT, TONARTEN: TONARTEN };
  if (typeof module !== 'undefined') module.exports = global.T3Melodie;
})(typeof window !== 'undefined' ? window : globalThis);
