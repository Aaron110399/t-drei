// T³ – Mikrofon: startet die Aufnahme und reicht die Samples weiter.
// Wird von der App und vom Erkennungstest benutzt.
// Wichtig fürs iPhone: starten() muss direkt im Antippen aufgerufen werden.
(function (global) {
  'use strict';

  var ctx = null, stream = null, quelle = null, knoten = null, stumm = null, wakeLock = null;
  var aktiv = false;

  // optionen: { workletUrl, beiSamples(Float32Array) }
  // Ergebnis (Promise): { sampleRate, einstellungen, latenzMs, verfahren }
  function starten(optionen) {
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      var f = new Error('Dieser Browser unterstützt keine Mikrofon-Aufnahme (oder die Seite ist nicht über https geöffnet).');
      f.name = 'NichtUnterstuetzt';
      return Promise.reject(f);
    }
    stoppen();
    ctx = new AC({ latencyHint: 'interactive' });
    ctx.resume();
    aktiv = true;

    return navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 }
    }).then(function (s) {
      if (!aktiv) { s.getTracks().forEach(function (t) { t.stop(); }); throw new Error('abgebrochen'); }
      stream = s;
      quelle = ctx.createMediaStreamSource(stream);
      stumm = ctx.createGain();
      stumm.gain.value = 0;
      stumm.connect(ctx.destination);
      var weiter = function (daten) { if (aktiv) optionen.beiSamples(daten); };

      if (ctx.audioWorklet && global.AudioWorkletNode) {
        return ctx.audioWorklet.addModule(optionen.workletUrl).then(function () {
          knoten = new AudioWorkletNode(ctx, 't3-mikrofon', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1 });
          knoten.port.onmessage = function (ev) { weiter(ev.data); };
          quelle.connect(knoten);
          knoten.connect(stumm);
          return 'AudioWorklet';
        });
      }
      // Ersatz für ältere Browser
      knoten = ctx.createScriptProcessor(256, 1, 1);
      knoten.onaudioprocess = function (ev) { weiter(new Float32Array(ev.inputBuffer.getChannelData(0))); };
      quelle.connect(knoten);
      knoten.connect(stumm);
      return 'ScriptProcessor';
    }).then(function (verfahren) {
      bildschirmAnLassen();
      var track = stream.getAudioTracks()[0];
      return {
        sampleRate: ctx.sampleRate,
        einstellungen: track && track.getSettings ? track.getSettings() : {},
        latenzMs: ctx.baseLatency !== undefined ? Math.round(ctx.baseLatency * 1000) : null,
        verfahren: verfahren
      };
    }).catch(function (e) {
      stoppen();
      throw e;
    });
  }

  function stoppen() {
    aktiv = false;
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    if (knoten) { try { knoten.disconnect(); } catch (e) {} }
    if (quelle) { try { quelle.disconnect(); } catch (e) {} }
    if (ctx) { try { ctx.close(); } catch (e) {} }
    stream = quelle = knoten = ctx = stumm = null;
    if (wakeLock) { try { wakeLock.release(); } catch (e) {} wakeLock = null; }
  }

  // Bildschirm anlassen, damit das Handy auf dem Notenpult nicht ausgeht.
  function bildschirmAnLassen() {
    if (!('wakeLock' in navigator)) return;
    navigator.wakeLock.request('screen').then(function (w) { wakeLock = w; }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && aktiv) bildschirmAnLassen();
  });

  global.T3Mikrofon = {
    starten: starten,
    stoppen: stoppen,
    laeuft: function () { return aktiv; }
  };
})(window);
