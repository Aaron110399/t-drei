// T³ – Tonerkennung
// Enthält:
//   T3Noten       – Umrechnung Frequenz → deutscher Notenname (Helmholtz) und Cent
//   T3Yin         – Tonhöhenerkennung nach dem YIN-Verfahren (de Cheveigné & Kawahara, 2002)
//   T3Erkennung   – Einsatz-Logik laut KONZEPT.md, Abschnitt „Tonerkennung“
// Alle Zahlenwerte kommen aus config.js (T3_CONFIG).

(function (global) {
  'use strict';

  // ------------------------------------------------------------------
  // Notennamen
  // ------------------------------------------------------------------
  // Schreibweise wie unter Blechbläsern üblich: Kreuze für cis, fis, gis; Be für es und b.
  var NAMEN = ['c', 'cis', 'd', 'es', 'e', 'f', 'fis', 'g', 'gis', 'a', 'b', 'h'];

  var T3Noten = {
    // MIDI-Nummer (69 = a') als Kommazahl
    midiAusFrequenz: function (f, referenzA) {
      return 69 + 12 * Math.log2(f / referenzA);
    },

    // Abweichung in Cent zum nächsten gleichstufigen Halbton
    cent: function (f, referenzA) {
      var m = T3Noten.midiAusFrequenz(f, referenzA);
      return Math.round((m - Math.round(m)) * 100);
    },

    // Abweichung in Cent zu einem bestimmten Halbton (passt immer zum angezeigten Namen)
    centZu: function (f, midi, referenzA) {
      return Math.round((T3Noten.midiAusFrequenz(f, referenzA) - midi) * 100);
    },

    // Deutscher Notenname in Helmholtz-Schreibweise, z. B. 61 → "cis'"
    name: function (midi) {
      var klasse = ((midi % 12) + 12) % 12;
      var oktave = Math.floor(midi / 12) - 1; // 60 (c') → 4
      var n = NAMEN[klasse];
      if (oktave >= 3) {
        // kleine Oktave (3) ohne Strich, eingestrichen (4) mit ', usw.
        return n + "'".repeat(oktave - 3);
      }
      var gross = n.charAt(0).toUpperCase() + n.slice(1);
      if (oktave === 2) return gross;          // große Oktave
      return gross + ','.repeat(2 - oktave);   // Kontra-Oktave und tiefer
    }
  };

  // ------------------------------------------------------------------
  // YIN-Tonhöhenerkennung
  // ------------------------------------------------------------------
  function T3Yin(sampleRate) {
    this.sampleRate = sampleRate;
    this.d = null;
  }

  // Stellt Fenstergröße und Frequenzbereich ein.
  T3Yin.prototype.einstellen = function (fensterMs, minFrequenz, maxFrequenz) {
    this.fenster = Math.max(32, Math.round(fensterMs / 1000 * this.sampleRate));
    this.tauMax = Math.ceil(this.sampleRate / minFrequenz);
    this.tauMin = Math.max(2, Math.floor(this.sampleRate / maxFrequenz));
    this.laenge = this.fenster + this.tauMax + 1; // benötigte Samples
    this.d = new Float32Array(this.tauMax + 2);
  };

  // x: Float32Array mit mindestens this.laenge Samples (die jüngsten am Ende).
  // Gibt {frequenz, klarheit} zurück oder null (kein eindeutiger Ton).
  T3Yin.prototype.analysiere = function (x, schwelle) {
    var W = this.fenster, tauMax = this.tauMax + 1, d = this.d;
    var start = x.length - this.laenge;
    var tau, j, diff, summe;

    // 1. Differenzfunktion
    for (tau = 1; tau <= tauMax; tau++) {
      summe = 0;
      for (j = 0; j < W; j++) {
        diff = x[start + j] - x[start + j + tau];
        summe += diff * diff;
      }
      d[tau] = summe;
    }

    // 2. Kumulativ normierte Differenzfunktion
    d[0] = 1;
    var laufend = 0;
    for (tau = 1; tau <= tauMax; tau++) {
      laufend += d[tau];
      d[tau] = laufend > 0 ? d[tau] * tau / laufend : 1;
    }

    // 3. Erstes Minimum unter der Schwelle
    var gefunden = -1;
    for (tau = this.tauMin; tau < tauMax; tau++) {
      if (d[tau] < schwelle) {
        while (tau + 1 < tauMax && d[tau + 1] < d[tau]) tau++;
        gefunden = tau;
        break;
      }
    }
    if (gefunden < 0) return null;

    // 4. Parabel-Interpolation für Genauigkeit unterhalb eines Samples
    var t = gefunden;
    var genau = t;
    if (t > 1 && t < tauMax) {
      var a = d[t - 1], b = d[t], c = d[t + 1];
      var nenner = a - 2 * b + c;
      if (nenner !== 0) genau = t + 0.5 * (a - c) / nenner;
    }
    return { frequenz: this.sampleRate / genau, klarheit: 1 - d[t] };
  };

  // ------------------------------------------------------------------
  // Erkennungslogik
  // ------------------------------------------------------------------
  // Wird mit Audio-Samples gefüttert (beliebige Blockgrößen) und arbeitet intern
  // in Schritten von 128 Samples. Zeiten werden aus der Sample-Anzahl berechnet,
  // sind also unabhängig von Rucklern der Anzeige.
  //
  // Rückrufe (alle optional):
  //   beiSchritt(schritt)  – für die Live-Anzeige, nach jedem Schritt
  //   beiTon(ton)          – ein neuer Ton wurde erkannt
  //   beiTonEnde(ton)      – ein Ton ist zu Ende (ton.dauerMs ist gesetzt)

  var SCHRITT = 128;
  var PUFFER = 16384;

  function T3Erkennung(sampleRate, config, rueckrufe) {
    this.sampleRate = sampleRate;
    this.cfg = {};
    for (var k in config) this.cfg[k] = config[k];
    this.rueckrufe = rueckrufe || {};
    this.yin = new T3Yin(sampleRate);
    this.ring = new Float32Array(PUFFER);
    this.schreibPos = 0;
    this.gesamt = 0;            // Anzahl Samples insgesamt
    this.offen = 0;             // Samples seit dem letzten Schritt
    this.zuruecksetzen();
    this.einstellen();
  }

  // Übernimmt geänderte Werte (z. B. von den Schiebereglern).
  T3Erkennung.prototype.setze = function (name, wert) {
    this.cfg[name] = wert;
    this.einstellen();
  };

  T3Erkennung.prototype.einstellen = function () {
    var c = this.cfg;
    this.yin.einstellen(c.yinFensterMs, c.minFrequenz, c.maxFrequenz);
    this.pegelLaenge = Math.max(16, Math.round(c.pegelFensterMs / 1000 * this.sampleRate));
    this.linear = new Float32Array(Math.max(this.yin.laenge, this.pegelLaenge));
    this.schrittMs = SCHRITT / this.sampleRate * 1000;
  };

  T3Erkennung.prototype.zuruecksetzen = function () {
    this.ton = null;            // laufender Ton
    this.kandidat = null;       // Tonhöhe, die gerade stabil werden könnte
    this.bereit = true;         // neuer Einsatz erlaubt (nach Stille oder Pegeleinbruch)
    this.refDb = null;          // Pegel des laufenden Tons (geglättet)
    this.einbruch = null;       // laufender Pegeleinbruch
    this.stilleSeit = null;
    this.nummer = 0;
  };

  // Samples hinzufügen (Float32Array, ein Kanal)
  T3Erkennung.prototype.fuettern = function (samples) {
    for (var i = 0; i < samples.length; i++) {
      this.ring[this.schreibPos] = samples[i];
      this.schreibPos = (this.schreibPos + 1) & (PUFFER - 1);
      this.gesamt++;
      this.offen++;
      if (this.offen >= SCHRITT) {
        this.offen = 0;
        this.schritt();
      }
    }
  };

  // Kopiert die jüngsten n Samples in this.linear (am Ende ausgerichtet).
  T3Erkennung.prototype.juengste = function (n) {
    var lin = this.linear, L = lin.length;
    var pos = (this.schreibPos - n + PUFFER) & (PUFFER - 1);
    for (var i = 0; i < n; i++) {
      lin[L - n + i] = this.ring[pos];
      pos = (pos + 1) & (PUFFER - 1);
    }
    return lin;
  };

  T3Erkennung.prototype.schritt = function () {
    var c = this.cfg;
    var t = this.gesamt / this.sampleRate * 1000;  // ms, Ende dieses Schritts
    var tAnfang = t - this.schrittMs;               // ms, Anfang dieses Schritts

    // ---- Pegel (RMS über pegelFensterMs) ----
    var lin = this.juengste(Math.max(this.yin.laenge, this.pegelLaenge));
    var L = lin.length, summe = 0;
    for (var i = L - this.pegelLaenge; i < L; i++) summe += lin[i] * lin[i];
    var rms = Math.sqrt(summe / this.pegelLaenge);
    var db = rms > 1e-10 ? 20 * Math.log10(rms) : -200;

    // ---- Tonhöhe ----
    var erg = null;
    if (db >= c.schwelleDb) erg = this.yin.analysiere(lin, c.yinSchwelle);
    var midiF = erg ? T3Noten.midiAusFrequenz(erg.frequenz, c.referenzA) : null;

    var info = { zeitMs: t, db: db, frequenz: erg ? erg.frequenz : null, midi: midiF,
                 ereignis: null };

    if (db < c.schwelleDb) {
      // ---- Stille ----
      if (this.stilleSeit === null) this.stilleSeit = tAnfang;
      if (this.ton) this.tonBeenden(this.ton.vorlaeufigesEnde !== null ? this.ton.vorlaeufigesEnde : tAnfang);
      this.kandidat = null;
      this.einbruch = null;
      this.refDb = null;
      this.bereit = true;
    } else {
      this.stilleSeit = null;

      // ---- Pegeleinbruch (Tonwiederholung) ----
      if (this.ton && this.refDb !== null) {
        if (!this.einbruch) {
          if (db <= this.refDb + c.einbruchDb) {
            this.einbruch = { seit: tAnfang, minDb: db, letzterTief: t };
          } else {
            // Pegel des laufenden Tons träge nachführen
            var a = 1 - Math.exp(-this.schrittMs / c.referenzGlaettungMs);
            this.refDb += a * (db - this.refDb);
          }
        } else {
          var e = this.einbruch;
          if (db < e.minDb) e.minDb = db;
          var tief = db <= this.refDb + c.einbruchDb;
          if (tief) e.letzterTief = t;
          // Ende des Einbruchs: Pegel wieder über der Einbruchgrenze
          // oder deutlich (|einbruchDb|) über dem tiefsten Wert.
          if (!tief || db >= e.minDb - c.einbruchDb) {
            var dauer = e.letzterTief - e.seit;
            if (dauer >= c.einbruchMinMs) {
              this.bereit = true;
              this.ton.vorlaeufigesEnde = e.seit;
              this.kandidat = null;     // Stabilität muss nach dem Einbruch neu entstehen
              info.ereignis = 'einbruch';
            }
            this.einbruch = null;
            this.refDb = db;
          }
        }
      }

      // ---- Stabilität ----
      // Ein Ton zählt erst, wenn die Tonhöhe über stabilMs in einem schmalen Band
      // (stabilBreiteCent) bleibt. Gleitende Übergänge (Ventilwechsel, Anblasen von unten)
      // fallen so heraus.
      if (midiF === null) {
        this.kandidat = null;
      } else {
        var k = this.kandidat || (this.kandidat = { bilder: [] });
        k.bilder.push({ tA: tAnfang, m: midiF, f: erg.frequenz });
        // vorne kürzen, bis das Band schmal genug ist …
        while (k.bilder.length > 1 && spannweite(k.bilder) * 100 > c.stabilBreiteCent) k.bilder.shift();
        // … und nur das letzte Stabilitätsfenster behalten
        while (k.bilder.length > 1 && t - k.bilder[1].tA >= c.stabilMs) k.bilder.shift();

        if (t - k.bilder[0].tA >= c.stabilMs) {
          var mMed = median(k.bilder.map(function (b) { return b.m; }));
          var neuMidi = Math.round(mMed);
          var imFang = Math.abs(mMed - neuMidi) * 100 <= c.fangCent;
          k.midi = neuMidi;
          k.seit = k.bilder[0].tA;
          k.frequenzen = k.bilder.map(function (b) { return b.f; });

          if (!this.ton || this.bereit) {
            if (imFang) {
              this.tonBeginnen(this.ton ? 'Wiederholung' : 'Einsatz', db);
              info.ereignis = 'ton';
            }
          } else if (Math.abs(mMed - this.ton.midi) <= 0.5 + c.hystereseCent / 100) {
            this.ton.frequenzen.push(erg.frequenz);   // gleicher Ton klingt weiter
          } else if (imFang) {
            this.tonBeginnen('Wechsel', db);
            info.ereignis = 'ton';
          }
        }
      }
    }

    info.ton = this.ton;
    if (this.rueckrufe.beiSchritt) this.rueckrufe.beiSchritt(info);
  };

  T3Erkennung.prototype.tonBeginnen = function (art, db) {
    var k = this.kandidat;
    if (this.ton) {
      this.tonBeenden(this.ton.vorlaeufigesEnde !== null ? this.ton.vorlaeufigesEnde : k.seit);
    }
    if (art === 'Wiederholung' && this.letzterMidi !== k.midi) art = 'Einsatz';
    this.nummer++;
    this.ton = {
      nummer: this.nummer,
      art: art,
      midi: k.midi,
      name: T3Noten.name(k.midi),
      startMs: k.seit,
      erkanntMs: this.gesamt / this.sampleRate * 1000,
      frequenzen: k.frequenzen.slice(),
      vorlaeufigesEnde: null,
      dauerMs: null
    };
    this.ton.frequenz = median(this.ton.frequenzen);
    this.ton.cent = T3Noten.centZu(this.ton.frequenz, this.ton.midi, this.cfg.referenzA);
    this.letzterMidi = k.midi;
    this.bereit = false;
    this.einbruch = null;
    this.refDb = db;
    if (this.rueckrufe.beiTon) this.rueckrufe.beiTon(this.ton);
  };

  T3Erkennung.prototype.tonBeenden = function (endeMs) {
    var ton = this.ton;
    this.ton = null;
    ton.dauerMs = Math.max(0, endeMs - ton.startMs);
    ton.frequenz = median(ton.frequenzen);
    ton.cent = T3Noten.centZu(ton.frequenz, ton.midi, this.cfg.referenzA);
    if (this.rueckrufe.beiTonEnde) this.rueckrufe.beiTonEnde(ton);
  };

  // Abstand zwischen höchstem und tiefstem Tonhöhenwert (in Halbtönen)
  function spannweite(bilder) {
    var min = Infinity, max = -Infinity;
    for (var i = 0; i < bilder.length; i++) {
      if (bilder[i].m < min) min = bilder[i].m;
      if (bilder[i].m > max) max = bilder[i].m;
    }
    return max - min;
  }

  function median(liste) {
    var s = liste.slice().sort(function (a, b) { return a - b; });
    var m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  // Werte für ein Profil: 'passage' (Werte aus config.js direkt) oder 'einzelton' (mit profilEinzelton überschrieben)
  T3Erkennung.profil = function (config, name) {
    var w = {};
    for (var k in config) w[k] = config[k];
    if (name === 'einzelton' && config.profilEinzelton) {
      for (var k2 in config.profilEinzelton) w[k2] = config.profilEinzelton[k2];
    }
    return w;
  };

  // Aktuelle Zeit der Erkennung in ms (gezählt in Samples seit Start)
  T3Erkennung.prototype.jetztMs = function () {
    return this.gesamt / this.sampleRate * 1000;
  };

  global.T3Noten = T3Noten;
  global.T3Yin = T3Yin;
  global.T3Erkennung = T3Erkennung;
  if (typeof module !== 'undefined') module.exports = { T3Noten: T3Noten, T3Yin: T3Yin, T3Erkennung: T3Erkennung };
})(typeof window !== 'undefined' ? window : globalThis);
