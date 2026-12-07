// T³ – Erkennungstest (Phase 1)
// Verbindet Mikrofon, Tonerkennung (../js/tonerkennung.js) und Anzeige.
(function () {
  'use strict';

  var CFG = T3_CONFIG;
  var werte = {};                 // aktuelle Werte (Standard aus config.js, per Regler änderbar)
  for (var k in CFG) werte[k] = CFG[k];

  // Schieberegler – nur in der Testphase
  var REGLER = [
    { name: 'schwelleDb', titel: 'Stille-Schwelle', min: -80, max: -20, schritt: 1, einheit: 'dB',
      text: 'Unter diesem Pegel gilt: kein Ton. Rote Linie im Pegelbalken.' },
    { name: 'stabilMs', titel: 'Stabilität', min: 0, max: 80, schritt: 1, einheit: 'ms',
      text: 'So lange muss die Tonhöhe gleich bleiben, bis ein Ton zählt.' },
    { name: 'stabilBreiteCent', titel: 'Stabilitäts-Band', min: 5, max: 100, schritt: 1, einheit: 'Cent',
      text: 'So eng muss die Tonhöhe während der Stabilitätszeit beieinander liegen. Kleiner = Gleiten zwischen Tönen wird eher ignoriert.' },
    { name: 'fangCent', titel: 'Fangbereich', min: 20, max: 50, schritt: 1, einheit: 'Cent',
      text: 'Ein neuer Ton zählt nur, wenn er höchstens so weit neben einem Halbton liegt. 50 = aus.' },
    { name: 'einbruchDb', titel: 'Pegeleinbruch (Tonwiederholung)', min: -20, max: -2, schritt: 1, einheit: 'dB',
      text: 'So weit muss der Pegel gegenüber dem laufenden Ton fallen. −6 dB = auf die Hälfte.' },
    { name: 'einbruchMinMs', titel: 'Mindestdauer des Einbruchs', min: 0, max: 40, schritt: 1, einheit: 'ms',
      text: 'So lange muss der Einbruch dauern. Kleiner = Doppelzunge eher erkannt, aber mehr Fehlalarme.' },
    { name: 'referenzGlaettungMs', titel: 'Trägheit des Ton-Pegels', min: 5, max: 200, schritt: 5, einheit: 'ms',
      text: 'Wie langsam der Vergleichspegel des laufenden Tons folgt.' },
    { name: 'pegelFensterMs', titel: 'Pegel-Fenster', min: 2, max: 20, schritt: 1, einheit: 'ms',
      text: 'Mittelung des Pegels. Kürzer = kurze Lücken sichtbarer, aber unruhiger.' },
    { name: 'yinSchwelle', titel: 'Tonhöhen-Strenge', min: 0.05, max: 0.5, schritt: 0.01, einheit: '',
      text: 'Kleiner = nur sehr klare Töne zählen. Größer = mehr wird erkannt, auch Falsches.' },
    { name: 'yinFensterMs', titel: 'Analysefenster', min: 4, max: 30, schritt: 1, einheit: 'ms',
      text: 'Länge des Ausschnitts für die Tonhöhe. Länger = ruhiger, aber träger.' },
    { name: 'hystereseCent', titel: 'Grenz-Puffer', min: 0, max: 40, schritt: 1, einheit: 'Cent',
      text: 'Verhindert Flackern zwischen zwei Halbtönen bei unsauberer Intonation.' }
  ];

  var $ = function (id) { return document.getElementById(id); };

  // ---------- Zahlen deutsch formatieren ----------
  function zahl(x, stellen) {
    return x.toFixed(stellen).replace('.', ',').replace('-', '−');
  }
  function vorzeichen(x) {
    return (x > 0 ? '+' : x < 0 ? '−' : '±') + Math.abs(x);
  }

  // ---------- Zustand ----------
  var ctx = null, stream = null, quelle = null, knoten = null, stumm = null;
  var erkenner = null;
  var letzterSchritt = null;
  var toene = [];
  var letzterStartMs = null;
  var wakeLock = null;
  var laeuft = false;

  // ---------- Regler aufbauen ----------
  function reglerAufbauen() {
    var box = $('regler');
    box.innerHTML = '';
    REGLER.forEach(function (r) {
      var div = document.createElement('div');
      div.className = 'regler';
      div.innerHTML =
        '<div class="regler-kopf"><label for="r-' + r.name + '">' + r.titel + '</label><output id="o-' + r.name + '"></output></div>' +
        '<input type="range" id="r-' + r.name + '" min="' + r.min + '" max="' + r.max + '" step="' + r.schritt + '">' +
        '<p class="hinweis klein">' + r.text + ' Standard: ' + anzeigeWert(r, CFG[r.name]) + '</p>';
      box.appendChild(div);
      var input = div.querySelector('input');
      input.value = werte[r.name];
      input.addEventListener('input', function () {
        werte[r.name] = parseFloat(input.value);
        reglerAnzeigen(r, div);
        if (erkenner) erkenner.setze(r.name, werte[r.name]);
        if (r.name === 'schwelleDb') schwellmarkeSetzen();
      });
      reglerAnzeigen(r, div);
    });
  }
  function anzeigeWert(r, w) {
    var stellen = r.schritt < 1 ? 2 : 0;
    return zahl(w, stellen) + (r.einheit ? ' ' + r.einheit : '');
  }
  function reglerAnzeigen(r, div) {
    $('o-' + r.name).textContent = anzeigeWert(r, werte[r.name]);
    div.classList.toggle('geaendert', werte[r.name] !== CFG[r.name]);
  }

  // ---------- Pegel-/Cent-Skalen ----------
  var PEGEL_MIN = -80, PEGEL_MAX = 0;
  function pegelProzent(db) {
    return Math.max(0, Math.min(100, (db - PEGEL_MIN) / (PEGEL_MAX - PEGEL_MIN) * 100));
  }
  function schwellmarkeSetzen() {
    $('schwellmarke').style.left = pegelProzent(werte.schwelleDb) + '%';
  }
  function toleranzSetzen() {
    var t = CFG.toleranzCent;
    // Balken reicht von −50 bis +50 Cent, also 1 % pro Cent
    $('toleranz').style.left = (50 - t) + '%';
    $('toleranz').style.width = (2 * t) + '%';
    $('refA').textContent = CFG.referenzA;
  }

  // ---------- Start / Stopp ----------
  function starten() {
    $('fehler').hidden = true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      zeigeFehler('Dieser Browser unterstützt keine Mikrofon-Aufnahme (oder die Seite ist nicht über https geöffnet).');
      return;
    }
    // Wichtig fürs iPhone: Audio direkt im Antippen anlegen und starten.
    ctx = new AC({ latencyHint: 'interactive' });
    ctx.resume();
    $('status').textContent = 'Warte auf Mikrofon-Erlaubnis …';

    navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: 1
      }
    }).then(function (s) {
      stream = s;
      return verbinden();
    }).then(function () {
      laeuft = true;
      $('start').textContent = 'Stopp';
      $('start').classList.add('stopp');
      $('status').textContent = 'Läuft. Spiel los!';
      technikAnzeigen();
      bildschirmAnLassen();
      requestAnimationFrame(zeichnen);
    }).catch(function (e) {
      console.error(e);
      aufraeumen();
      zeigeFehler(e && e.name === 'NotAllowedError'
        ? 'Der Zugriff wurde nicht erlaubt. Erlaube das Mikrofon in den Browser-Einstellungen und lade die Seite neu.'
        : 'Fehler: ' + (e && e.message ? e.message : e));
    });
  }

  function verbinden() {
    quelle = ctx.createMediaStreamSource(stream);
    erkenner = new T3Erkennung(ctx.sampleRate, werte, {
      beiSchritt: function (s) { letzterSchritt = s; },
      beiTon: tonErkannt,
      beiTonEnde: tonBeendet
    });
    stumm = ctx.createGain();
    stumm.gain.value = 0;
    stumm.connect(ctx.destination);

    if (ctx.audioWorklet && window.AudioWorkletNode) {
      return ctx.audioWorklet.addModule('../js/mikrofon-worklet.js').then(function () {
        knoten = new AudioWorkletNode(ctx, 't3-mikrofon', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1 });
        knoten.port.onmessage = function (ev) { if (erkenner) erkenner.fuettern(ev.data); };
        quelle.connect(knoten);
        knoten.connect(stumm);
      });
    }
    // Ersatz für ältere Browser
    knoten = ctx.createScriptProcessor(256, 1, 1);
    knoten.onaudioprocess = function (ev) {
      if (erkenner) erkenner.fuettern(new Float32Array(ev.inputBuffer.getChannelData(0)));
    };
    quelle.connect(knoten);
    knoten.connect(stumm);
    return Promise.resolve();
  }

  function stoppen() {
    aufraeumen();
    $('status').textContent = 'Gestoppt.';
  }

  function aufraeumen() {
    laeuft = false;
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    if (knoten) { try { knoten.disconnect(); } catch (e) {} }
    if (quelle) { try { quelle.disconnect(); } catch (e) {} }
    if (ctx) { try { ctx.close(); } catch (e) {} }
    stream = quelle = knoten = ctx = stumm = null;
    erkenner = null;
    letzterSchritt = null;
    if (wakeLock) { try { wakeLock.release(); } catch (e) {} wakeLock = null; }
    $('start').textContent = 'Mikrofon starten';
    $('start').classList.remove('stopp');
    liveLeeren();
  }

  function zeigeFehler(text) {
    $('fehler').hidden = false;
    $('status').textContent = text;
  }

  function technikAnzeigen() {
    var track = stream.getAudioTracks()[0];
    var st = track && track.getSettings ? track.getSettings() : {};
    var jaNein = function (v) { return v === undefined ? 'unbekannt' : (v ? 'AN' : 'aus'); };
    $('technik').textContent =
      'Abtastrate: ' + ctx.sampleRate + ' Hz · ' +
      'Echounterdrückung: ' + jaNein(st.echoCancellation) + ' · ' +
      'Rauschunterdrückung: ' + jaNein(st.noiseSuppression) + ' · ' +
      'Automatische Lautstärke: ' + jaNein(st.autoGainControl) + ' · ' +
      'Verfahren: YIN · ' + (window.AudioWorkletNode ? 'AudioWorklet' : 'ScriptProcessor') +
      (ctx.baseLatency !== undefined ? ' · Latenz: ' + Math.round(ctx.baseLatency * 1000) + ' ms' : '');
  }

  // Bildschirm anlassen, damit das Handy auf dem Notenpult nicht ausgeht.
  function bildschirmAnLassen() {
    if (!('wakeLock' in navigator)) return;
    navigator.wakeLock.request('screen').then(function (w) { wakeLock = w; }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && laeuft) bildschirmAnLassen();
  });

  // ---------- Erkannte Töne ----------
  function tonErkannt(ton) {
    ton.abstandMs = letzterStartMs === null ? null : ton.startMs - letzterStartMs;
    letzterStartMs = ton.startMs;
    toene.push(ton);

    var tr = document.createElement('tr');
    ton.zeile = tr;
    zeileFuellen(ton);
    var tbody = $('protokoll');
    tbody.insertBefore(tr, tbody.firstChild);

    $('erkanntName').textContent = ton.name;
    $('anzahl').textContent = toene.length;
    var box = $('erkannt');
    box.classList.add('blitz');
    setTimeout(function () { box.classList.remove('blitz'); }, 60);
  }

  function tonBeendet(ton) {
    if (ton.zeile) zeileFuellen(ton);
  }

  function zeileFuellen(ton) {
    var aussen = Math.abs(ton.cent) > CFG.toleranzCent;
    ton.zeile.innerHTML =
      '<td>' + ton.nummer + '</td>' +
      '<td>' + zahl(ton.startMs / 1000, 3) + '</td>' +
      '<td>' + ton.name + '</td>' +
      '<td>' + zahl(ton.frequenz, 1) + '</td>' +
      '<td' + (aussen ? ' class="ausserhalb"' : '') + '>' + vorzeichen(ton.cent) + '</td>' +
      '<td>' + (ton.dauerMs === null ? '…' : Math.round(ton.dauerMs)) + '</td>' +
      '<td>' + (ton.abstandMs === null ? '–' : Math.round(ton.abstandMs)) + '</td>' +
      '<td>' + ton.art + '</td>';
  }

  // ---------- Live-Anzeige ----------
  function zeichnen() {
    if (!laeuft) return;
    var s = letzterSchritt;
    if (s) {
      $('pegel').style.width = pegelProzent(s.db) + '%';
      $('pegel').classList.toggle('leise', s.db < werte.schwelleDb);
      $('pegelwert').textContent = (s.db < -150 ? '−∞' : zahl(s.db, 0)) + ' dB';
      if (s.frequenz) {
        var midi = Math.round(s.midi);
        var cent = Math.round((s.midi - midi) * 100);
        $('tonname').textContent = T3Noten.name(midi);
        $('frequenz').textContent = zahl(s.frequenz, 1) + ' Hz';
        $('cent').textContent = vorzeichen(cent) + ' Cent';
        $('cent').classList.toggle('ausserhalb', Math.abs(cent) > CFG.toleranzCent);
        $('centzeiger').hidden = false;
        $('centzeiger').style.left = (50 + cent) + '%';
      } else {
        $('tonname').textContent = '–';
        $('frequenz').textContent = '– Hz';
        $('cent').textContent = '– Cent';
        $('cent').classList.remove('ausserhalb');
        $('centzeiger').hidden = true;
      }
    }
    requestAnimationFrame(zeichnen);
  }

  function liveLeeren() {
    $('tonname').textContent = '–';
    $('frequenz').textContent = '– Hz';
    $('cent').textContent = '– Cent';
    $('centzeiger').hidden = true;
    $('pegel').style.width = '0';
    $('pegelwert').textContent = '– dB';
  }

  // ---------- Protokoll kopieren / leeren ----------
  function protokollText() {
    var z = [];
    z.push('T³ Erkennungstest – ' + new Date().toLocaleString('de-DE'));
    z.push('Gerät: ' + navigator.userAgent);
    z.push('Technik: ' + $('technik').textContent);
    z.push('Werte: ' + REGLER.map(function (r) { return r.name + '=' + werte[r.name]; }).join(', '));
    z.push('');
    z.push(['Nr', 'Zeit (s)', 'Ton', 'Hz', 'Cent', 'Dauer (ms)', 'Abstand (ms)', 'Art'].join('\t'));
    toene.forEach(function (t) {
      z.push([t.nummer, zahl(t.startMs / 1000, 3), t.name, zahl(t.frequenz, 1), vorzeichen(t.cent),
        t.dauerMs === null ? '' : Math.round(t.dauerMs),
        t.abstandMs === null ? '' : Math.round(t.abstandMs), t.art].join('\t'));
    });
    return z.join('\n');
  }

  function kopieren() {
    var text = protokollText();
    var fertig = function () {
      $('kopiertHinweis').hidden = false;
      setTimeout(function () { $('kopiertHinweis').hidden = true; }, 3000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(fertig, function () { kopierenAlt(text); fertig(); });
    } else {
      kopierenAlt(text);
      fertig();
    }
  }
  function kopierenAlt(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  function leeren() {
    toene = [];
    letzterStartMs = null;
    if (erkenner) erkenner.nummer = 0;
    $('protokoll').innerHTML = '';
    $('anzahl').textContent = '0';
    $('erkanntName').textContent = '–';
  }

  // ---------- Los ----------
  $('start').addEventListener('click', function () { if (laeuft) stoppen(); else if (!ctx) starten(); });
  $('kopieren').addEventListener('click', kopieren);
  $('leeren').addEventListener('click', leeren);
  $('standard').addEventListener('click', function () {
    REGLER.forEach(function (r) {
      werte[r.name] = CFG[r.name];
      if (erkenner) erkenner.setze(r.name, werte[r.name]);
    });
    reglerAufbauen();
    schwellmarkeSetzen();
  });

  reglerAufbauen();
  schwellmarkeSetzen();
  toleranzSetzen();

  // Für den automatischen Test
  window.T3Test = { protokollText: protokollText, toene: function () { return toene; } };
})();
