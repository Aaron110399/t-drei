// T³ – Aufnahme: sammelt die Mikrofon-Samples und macht daraus eine WAV-Datei (16 Bit, mono).
// Wird auf der Testseite benutzt, um echtes Spiel als Testmaterial zu sammeln.
(function (global) {
  'use strict';

  // sampleRate: Abtastrate des Mikrofons, maxSek: längste Aufnahme
  function T3Aufnahme(sampleRate, maxSek) {
    this.sampleRate = sampleRate;
    this.maxSamples = Math.round(maxSek * sampleRate);
    this.bloecke = [];
    this.anzahl = 0;
    this.laeuft = false;
  }

  T3Aufnahme.prototype.starten = function () {
    this.bloecke = [];
    this.anzahl = 0;
    this.laeuft = true;
  };

  // Gibt false zurück, sobald die Höchstdauer erreicht ist.
  T3Aufnahme.prototype.hinzufuegen = function (samples) {
    if (!this.laeuft) return true;
    var rest = this.maxSamples - this.anzahl;
    if (rest <= 0) { this.laeuft = false; return false; }
    var teil = samples.length > rest ? samples.subarray(0, rest) : samples;
    this.bloecke.push(new Float32Array(teil));
    this.anzahl += teil.length;
    return true;
  };

  T3Aufnahme.prototype.stoppen = function () {
    this.laeuft = false;
  };

  T3Aufnahme.prototype.dauerSek = function () {
    return this.anzahl / this.sampleRate;
  };

  // WAV-Datei als Blob
  T3Aufnahme.prototype.wav = function () {
    var n = this.anzahl, sr = this.sampleRate;
    var puffer = new ArrayBuffer(44 + n * 2);
    var v = new DataView(puffer);
    var text = function (pos, s) { for (var i = 0; i < s.length; i++) v.setUint8(pos + i, s.charCodeAt(i)); };
    text(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); text(8, 'WAVE');
    text(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    text(36, 'data'); v.setUint32(40, n * 2, true);
    var pos = 44;
    for (var b = 0; b < this.bloecke.length; b++) {
      var blk = this.bloecke[b];
      for (var i = 0; i < blk.length; i++) {
        var x = Math.max(-1, Math.min(1, blk[i]));
        v.setInt16(pos, x < 0 ? x * 32768 : x * 32767, true);
        pos += 2;
      }
    }
    return new Blob([puffer], { type: 'audio/wav' });
  };

  global.T3Aufnahme = T3Aufnahme;
})(window);
