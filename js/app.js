// T³ – App: Bildschirme, Navigation und Training (Phase 2, Schritt 1: ohne Mikrofon)
(function () {
  'use strict';

  var M = T3Musik;
  var CFG = T3_CONFIG;
  var $ = function (id) { return document.getElementById(id); };

  var einst = T3Speicher.laden();
  var training = null; // laufendes Training: { stimme, oktave, nummer, notiert, klingend }

  // ---------- Navigation (über die Adresse: #start, #einstellungen, #training, #note) ----------
  var BILDSCHIRME = ['start', 'einstellungen', 'training', 'note'];

  function zeigen() {
    var ziel = (location.hash || '#start').slice(1);
    if (BILDSCHIRME.indexOf(ziel) < 0) ziel = 'start';
    if (ziel === 'note' && !training) ziel = 'training';
    BILDSCHIRME.forEach(function (b) { $('b-' + b).hidden = b !== ziel; });
    if (ziel === 'start') startAnzeigen();
    if (ziel === 'einstellungen') einstellungenAnzeigen();
    if (ziel === 'training') setupAnzeigen();
    if (ziel !== 'note') training = null;
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', zeigen);

  // ---------- Start ----------
  function startAnzeigen() {
    $('start-lesart').textContent = einst.lesart;
    $('start-instrument').textContent = M.instrument(einst.instrument).kurz;
  }

  // ---------- Einstellungen ----------
  function einstellungenAnzeigen() {
    segmentMarkieren('wahl-lesart', einst.lesart);
    var liste = $('wahl-instrument');
    liste.innerHTML = '';
    M.INSTRUMENTE.forEach(function (inst) {
      var b = document.createElement('button');
      b.type = 'button';
      var an = inst.id === einst.instrument;
      b.className = an ? 'an' : '';
      b.innerHTML = '<span>' + inst.name + '</span>' + (an
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1F56C3" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>'
        : '');
      b.addEventListener('click', function () {
        einst.instrument = inst.id;
        T3Speicher.speichern(einst);
        einstellungenAnzeigen();
      });
      liste.appendChild(b);
    });
  }
  segmentVerdrahten('wahl-lesart', function (w) {
    einst.lesart = w;
    T3Speicher.speichern(einst);
    einstellungenAnzeigen();
  });

  // ---------- Training zusammenstellen ----------
  function setupAnzeigen() {
    var chips = $('wahl-stimme');
    chips.innerHTML = '';
    M.STIMMEN_REIHE.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = s;
      b.className = s === einst.stimme ? 'an' : '';
      b.setAttribute('aria-pressed', s === einst.stimme ? 'true' : 'false');
      b.addEventListener('click', function () {
        einst.stimme = s;
        T3Speicher.speichern(einst);
        setupAnzeigen();
      });
      chips.appendChild(b);
    });
    segmentMarkieren('wahl-oktave', einst.oktave);
  }
  segmentVerdrahten('wahl-oktave', function (w) {
    einst.oktave = w;
    T3Speicher.speichern(einst);
    setupAnzeigen();
  });

  $('los').addEventListener('click', function () {
    training = { stimme: einst.stimme, oktave: einst.oktave, nummer: 0, notiert: null, klingend: null };
    naechsteNote();
    location.hash = '#note';
  });

  // ---------- Training – Note ----------
  function naechsteNote() {
    var inst = M.instrument(einst.instrument);
    training.nummer++;
    training.notiert = M.zufallsNote(training.stimme, inst, CFG, training.notiert);
    training.klingend = M.klingend(training.notiert, training.stimme);
    $('fortschritt').textContent = 'Töne · Fix · Note ' + training.nummer;
    $('stimme-pille').textContent = 'Stimme in ' + training.stimme;
    $('aufloesung').hidden = true;
    T3Notenbild.zeichnen($('notenbild'), training.notiert, null);
  }

  // Auflösung anzeigen (in Schritt 2 beim ersten falschen Ton; jetzt über den Testknopf)
  function aufloesungZeigen(gespieltMidi) {
    var inst = M.instrument(einst.instrument);
    var richtig = M.inLesart(training.klingend, einst.lesart);
    $('richtig').textContent = M.name(richtig);
    $('klingt').hidden = einst.lesart === 'C';
    $('klingt').textContent = 'klingt: ' + M.name(training.klingend);

    var griffe = M.griffe(M.midi(training.klingend), inst);
    $('griff-text').textContent = 'Griff: ' + griffe.map(M.griffText).join(' oder ');
    var ventile = $('ventile');
    ventile.innerHTML = '';
    var anzahl = inst.picc ? 4 : 3;
    griffe.forEach(function (g, i) {
      if (i > 0) {
        var oder = document.createElement('span');
        oder.className = 'oder';
        oder.textContent = 'oder';
        ventile.appendChild(oder);
      }
      var gruppe = document.createElement('div');
      gruppe.className = 'ventilgruppe';
      gruppe.setAttribute('role', 'img');
      gruppe.setAttribute('aria-label', g === '0' ? 'ohne Ventil' : 'Ventile ' + g.split('').join(' und '));
      for (var v = 1; v <= anzahl; v++) {
        var kreis = document.createElement('div');
        kreis.className = 'ventil' + (g.indexOf(String(v)) >= 0 ? ' an' : '');
        kreis.textContent = v;
        gruppe.appendChild(kreis);
      }
      ventile.appendChild(gruppe);
    });

    var falsch = typeof gespieltMidi === 'number';
    $('gespielt-zeile').hidden = !falsch;
    if (falsch) $('gespielt').textContent = 'Gespielt: ' + M.name(M.midiInLesart(gespieltMidi, einst.lesart));
    $('aufloesung').hidden = false;
  }

  $('skip').addEventListener('click', naechsteNote);
  $('loesung-zeigen').addEventListener('click', function () {
    if ($('aufloesung').hidden) aufloesungZeigen(); else $('aufloesung').hidden = true;
  });

  // ---------- Hilfen für Segment-Schalter ----------
  function segmentMarkieren(id, wert) {
    var knoepfe = $(id).querySelectorAll('button');
    for (var i = 0; i < knoepfe.length; i++) knoepfe[i].classList.toggle('an', knoepfe[i].getAttribute('data-wert') === wert);
  }
  function segmentVerdrahten(id, beiWahl) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b && b.getAttribute('data-wert')) beiWahl(b.getAttribute('data-wert'));
    });
  }

  zeigen();
})();
