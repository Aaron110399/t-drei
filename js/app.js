// T³ – App: Bildschirme, Navigation und Training (Stufe 1 – Töne, Fix)
(function () {
  'use strict';

  var M = T3Musik;
  var CFG = T3_CONFIG;
  var $ = function (id) { return document.getElementById(id); };

  var GRUEN = '#17804A', ROT = '#C0392B';

  var einst = T3Speicher.laden();
  // laufendes Training: { stimme, oktave, nummer, notiert, klingend, zustand, startMs, falsch }
  //   zustand: 'hoeren' (wartet auf den Ton), 'pause' (Weiterschalt-Pause)
  var training = null;
  var erkenner = null;
  var pegelDb = null;
  var pausenTimer = null;
  var nachstimmung = new T3Pruefung.Nachstimmung(CFG, T3Speicher.lesen('t3-nachstimmung', []));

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
    if (ziel !== 'note') trainingBeenden();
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
    training = { stimme: einst.stimme, oktave: einst.oktave, nummer: 0, notiert: null, klingend: null,
                 zustand: 'hoeren', startMs: 0, falsch: 0 };
    mikrofonStarten(); // muss direkt im Antippen passieren (iPhone)
    naechsteNote();
    location.hash = '#note';
  });

  // ---------- Mikrofon und Erkennung ----------
  function mikrofonStarten() {
    $('mikro-fehler').hidden = true;
    T3Mikrofon.starten({
      workletUrl: 'js/mikrofon-worklet.js',
      beiSamples: function (daten) { if (erkenner) erkenner.fuettern(daten); }
    }).then(function (info) {
      if (!training) { T3Mikrofon.stoppen(); return; }
      var werte = T3Erkennung.profil(CFG, 'einzelton');
      werte.referenzA = referenzMitNachstimmung();
      erkenner = new T3Erkennung(info.sampleRate, werte, {
        beiSchritt: function (s) { pegelDb = s.db; },
        beiTon: tonGehoert
      });
      if (training) training.startMs = 0; // Zeit der aktuellen Aufgabe ab Mikrofonstart
      requestAnimationFrame(pegelZeichnen);
    }).catch(function (e) {
      console.error(e);
      $('mikro-fehler').hidden = false;
      $('hoeren').hidden = true;
    });
  }

  // Die Nachstimmung verschiebt auch das Raster der Erkennung (für den Fangbereich).
  function referenzMitNachstimmung() {
    return CFG.referenzA * Math.pow(2, nachstimmung.versatzCent() / 1200);
  }

  function trainingBeenden() {
    training = null;
    erkenner = null;
    pegelDb = null;
    clearTimeout(pausenTimer);
    T3Mikrofon.stoppen();
  }

  // „Ich höre zu …“ mit vier Pegelbalken
  function pegelZeichnen() {
    if (!erkenner) return;
    var balken = $('pegel-balken').children;
    var db = pegelDb === null ? -100 : pegelDb;
    var anteil = Math.max(0, Math.min(1, (db - CFG.schwelleDb) / (0 - CFG.schwelleDb)));
    for (var i = 0; i < balken.length; i++) balken[i].classList.toggle('an', anteil > i / balken.length);
    requestAnimationFrame(pegelZeichnen);
  }

  // Ein neuer Ton (neuer Einsatz oder Tonwechsel) wurde erkannt.
  function tonGehoert(ton) {
    if (!training || training.zustand !== 'hoeren') return;
    if (ton.startMs < training.startMs) return; // begann vor dieser Aufgabe
    var erg = T3Pruefung.bewerten(ton, M.midi(training.klingend), training.oktave === 'egal',
      nachstimmung.versatzCent(), CFG);
    if (erg.knapp) {
      nachstimmung.hinzufuegen(erg.abweichungCent);
      T3Speicher.schreiben('t3-nachstimmung', nachstimmung.werte);
      erkenner.setze('referenzA', referenzMitNachstimmung());
    }
    if (erg.richtig) {
      richtigGespielt(ton);
    } else if (!erg.knapp) {
      falschGespielt(erg.gespieltMidi);
    }
    // knapp daneben: weder richtig noch falsch – nur die Nachstimmung lernt dazu
  }

  function richtigGespielt(ton) {
    training.zustand = 'pause';
    T3Notenbild.zeichnen($('notenbild'), training.notiert, GRUEN);
    aufgabeSpeichern('richtig', ton.startMs - training.startMs);
    pausenTimer = setTimeout(function () {
      if (training) naechsteNote();
    }, CFG.pauseTrainingMs);
  }

  function falschGespielt(gespieltMidi) {
    training.falsch++;
    T3Notenbild.zeichnen($('notenbild'), training.notiert, ROT);
    aufloesungZeigen(gespieltMidi);
  }

  function aufgabeSpeichern(ergebnis, zeitMs) {
    T3Speicher.aufgabeSpeichern({
      zeitpunkt: new Date().toISOString(),
      stufe: 'toene',
      modus: 'fix',
      instrument: einst.instrument,
      lesart: einst.lesart,
      stimme: training.stimme,
      oktave: training.oktave,
      notiert: M.name(training.notiert),
      klingend: M.name(training.klingend),
      falscheToene: training.falsch,
      versuche: training.falsch + (ergebnis === 'richtig' ? 1 : 0),
      ergebnis: ergebnis,                      // 'richtig' oder 'skip'
      zeitMs: zeitMs === null ? null : Math.round(zeitMs)
    });
  }

  // ---------- Training – Note ----------
  function naechsteNote() {
    var inst = M.instrument(einst.instrument);
    clearTimeout(pausenTimer);
    training.zustand = 'hoeren';
    training.falsch = 0;
    training.startMs = erkenner ? erkenner.jetztMs() : 0;
    training.nummer++;
    training.notiert = M.zufallsNote(training.stimme, inst, CFG, training.notiert);
    training.klingend = M.klingend(training.notiert, training.stimme);
    $('fortschritt').textContent = 'Töne · Fix · Note ' + training.nummer;
    $('stimme-pille').textContent = 'Stimme in ' + training.stimme;
    $('aufloesung').hidden = true;
    $('hoeren').hidden = !$('mikro-fehler').hidden;
    $('unten-hinweis').hidden = true;
    T3Notenbild.zeichnen($('notenbild'), training.notiert, null);
  }

  // Auflösung: erscheint beim ersten falschen Ton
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
    $('hoeren').hidden = true;
    $('unten-hinweis').hidden = false;
  }

  $('skip').addEventListener('click', function () {
    if (training.zustand === 'hoeren') aufgabeSpeichern('skip', null);
    naechsteNote();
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
