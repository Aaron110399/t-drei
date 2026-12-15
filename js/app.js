// T³ – App: Bildschirme, Navigation, Training (Töne, Fix/Flex), Rush und Statistik
(function () {
  'use strict';

  var M = T3Musik;
  var CFG = T3_CONFIG;
  var $ = function (id) { return document.getElementById(id); };

  var GRUEN = '#17804A', ROT = '#C0392B', GRAU = '#9AA1AD';

  var einst = T3Speicher.laden();
  // laufende Übung (Training oder Rush):
  //   { art: 'training'|'rush', modus: 'fix'|'flex', stimmen: [..], stimme, oktave, nummer,
  //     notiert, klingend, zustand, startMs, falsch, erster, treffer, rushStart, rushEnde }
  //   zustand: 'hoeren' (wartet auf den Ton), 'pause' (Weiterschalt-Pause)
  //   erster: Rush – noch kein Ton zu dieser Aufgabe gewertet (erster Versuch steht aus)
  var training = null;
  var setupArt = 'training';      // Auswahl-Bildschirm für 'training' oder 'rush'
  var letztesErgebnis = null;     // für den Rush-Ergebnis-Bildschirm
  var statistikInstrument = null;
  var erkenner = null;
  var pegelDb = null;
  var pausenTimer = null;
  var nachstimmung = new T3Pruefung.Nachstimmung(CFG, T3Speicher.lesen('t3-nachstimmung', []));

  // ---------- Navigation (über die Adresse: #start, #einstellungen, #training, #note, #rush-wahl,
  //            #rush, #ergebnis, #statistik) ----------
  var ADRESSEN = ['start', 'einstellungen', 'training', 'note', 'rush-wahl', 'rush', 'ergebnis', 'statistik'];
  var BILDSCHIRME = ['start', 'einstellungen', 'training', 'note', 'rush', 'ergebnis', 'statistik'];

  function zeigen() {
    var ziel = (location.hash || '#start').slice(1);
    if (ADRESSEN.indexOf(ziel) < 0) ziel = 'start';
    if (ziel === 'note' && !(training && training.art === 'training')) ziel = 'training';
    if (ziel === 'rush' && !(training && training.art === 'rush')) ziel = 'rush-wahl';
    if (ziel === 'ergebnis' && !letztesErgebnis) ziel = 'start';
    var bildschirm = ziel === 'rush-wahl' ? 'training' : ziel; // Rush nutzt denselben Auswahl-Bildschirm
    BILDSCHIRME.forEach(function (b) { $('b-' + b).hidden = b !== bildschirm; });
    if (ziel !== 'note' && ziel !== 'rush') trainingBeenden();
    if (ziel === 'start') startAnzeigen();
    if (ziel === 'einstellungen') einstellungenAnzeigen();
    if (ziel === 'training') { setupArt = 'training'; setupAnzeigen(); }
    if (ziel === 'rush-wahl') { setupArt = 'rush'; setupAnzeigen(); }
    if (ziel === 'ergebnis') ergebnisAnzeigen();
    if (ziel === 'statistik') statistikAnzeigen();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', zeigen);

  // ---------- Start ----------
  function startAnzeigen() {
    $('start-lesart').textContent = einst.lesart;
    $('start-instrument').textContent = M.instrument(einst.instrument).kurz;
    var rekord = rushRekord(rushSchluessel(einst.instrument, aktuelleStimmen(), aktuelleListe()));
    $('start-rush').textContent = rekord === null ? (CFG.rushDauerSek + ' Sekunden')
      : (CFG.rushDauerSek + ' Sekunden · Rekord: ' + rekord + ' Treffer');
  }

  // ---------- Einstellungen ----------
  function einstellungenAnzeigen() {
    segmentMarkieren('wahl-lesart', einst.lesart);
    $('gruppe-picc').hidden = !M.instrument(einst.instrument).picc;
    segmentMarkieren('wahl-picc', einst.piccLage);
    $('picc-hinweis').textContent = einst.piccLage === 'tief'
      ? 'Die Noten klingen eine Oktave höher als notiert.' : 'Die Noten klingen in der notierten Lage.';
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
  segmentVerdrahten('wahl-picc', function (w) {
    einst.piccLage = w;
    T3Speicher.speichern(einst);
    einstellungenAnzeigen();
  });
  segmentVerdrahten('wahl-lesart', function (w) {
    einst.lesart = w;
    T3Speicher.speichern(einst);
    einstellungenAnzeigen();
  });

  // ---------- Training / Rush zusammenstellen ----------
  // Die gewählten Stimmen: Fix = eine, Flex = zwei oder mehr (in der Reihenfolge A, B, C, D, Es, E, F)
  function aktuelleStimmen() {
    if (einst.modus !== 'flex') return [einst.stimme];
    return M.STIMMEN_REIHE.filter(function (s) { return einst.flexStimmen.indexOf(s) >= 0; });
  }

  function setupAnzeigen() {
    var rush = setupArt === 'rush';
    $('setup-titel').textContent = rush ? 'Rush' : 'Training';
    $('setup-stufen').hidden = rush;      // Rush: nur Töne
    var melodien = !rush && einst.stufe === 'melodien';
    segmentMarkieren('setup-stufen', melodien ? 'melodien' : 'toene');
    $('gruppe-eingabe').hidden = melodien;  // Melodien nur mit Instrument
    var still = !melodien && einst.eingabe === 'still';
    $('wahl-oktave').hidden = rush || still || melodien; // Rush/Melodien: Oktave immer genau; still: nur Griff bzw. Tonname
    segmentMarkieren('wahl-eingabe', einst.eingabe);
    $('wahl-antwort').hidden = !still;
    segmentMarkieren('wahl-antwort', einst.antwort);
    segmentMarkieren('wahl-modus', einst.modus);
    $('modus-hinweis').textContent = einst.modus === 'flex'
      ? 'Mehrere Stimmungen im Wechsel.' : 'Eine Stimmung.';

    var gewaehlt = aktuelleStimmen();
    var chips = $('wahl-stimme');
    chips.innerHTML = '';
    M.STIMMEN_REIHE.forEach(function (s) {
      var an = gewaehlt.indexOf(s) >= 0;
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = s;
      b.className = an ? 'an' : '';
      b.setAttribute('aria-pressed', an ? 'true' : 'false');
      b.addEventListener('click', function () {
        if (einst.modus === 'flex') {
          einst.flexStimmen = an ? einst.flexStimmen.filter(function (x) { return x !== s; })
                                 : einst.flexStimmen.concat(s);
        } else {
          einst.stimme = s;
        }
        T3Speicher.speichern(einst);
        setupAnzeigen();
      });
      chips.appendChild(b);
    });
    segmentMarkieren('wahl-oktave', einst.oktave);

    var bereit = gewaehlt.length >= (einst.modus === 'flex' ? 2 : 1);
    $('los').classList.toggle('gesperrt', !bereit);
    $('los').disabled = !bereit;
  }
  segmentVerdrahten('wahl-oktave', function (w) {
    einst.oktave = w;
    T3Speicher.speichern(einst);
    setupAnzeigen();
  });
  segmentVerdrahten('setup-stufen', function (w) {
    einst.stufe = w;
    T3Speicher.speichern(einst);
    setupAnzeigen();
  });
  segmentVerdrahten('wahl-eingabe', function (w) {
    einst.eingabe = w;
    T3Speicher.speichern(einst);
    setupAnzeigen();
  });
  segmentVerdrahten('wahl-antwort', function (w) {
    einst.antwort = w;
    T3Speicher.speichern(einst);
    setupAnzeigen();
  });
  segmentVerdrahten('wahl-modus', function (w) {
    if (w === einst.modus) return;
    einst.modus = w;
    // Beim Wechsel zu Flex bleibt die Fix-Stimme gewählt; beim Wechsel zu Fix die erste der Flex-Stimmen.
    if (w === 'flex' && einst.flexStimmen.indexOf(einst.stimme) < 0) einst.flexStimmen = einst.flexStimmen.concat(einst.stimme);
    if (w === 'fix' && einst.flexStimmen.indexOf(einst.stimme) < 0 && einst.flexStimmen.length) {
      einst.stimme = aktuelleStimmenAus(einst.flexStimmen)[0];
    }
    T3Speicher.speichern(einst);
    setupAnzeigen();
  });
  function aktuelleStimmenAus(liste) {
    return M.STIMMEN_REIHE.filter(function (s) { return liste.indexOf(s) >= 0; });
  }

  $('los').addEventListener('click', function () {
    if (setupArt === 'rush') { rushStarten(); return; }
    var melodien = einst.stufe === 'melodien';
    training = neueUebung('training', melodien ? 'genau' : einst.oktave, melodien ? 'melodien' : 'toene');
    if (!training.still) mikrofonStarten(); // muss direkt im Antippen passieren (iPhone)
    naechsteNote();
    location.hash = '#note';
  });

  function neueUebung(art, oktave, stufe) {
    var still = einst.eingabe === 'still' && stufe !== 'melodien';
    return { art: art, stufe: stufe || 'toene', modus: einst.modus, stimmen: aktuelleStimmen(), stimme: null, oktave: oktave,
             nummer: 0, notiert: null, klingend: null, zustand: 'hoeren', startMs: 0, falsch: 0,
             erster: true, treffer: 0, rushStart: null, rushEnde: null,
             still: still, antwort: einst.antwort, vz: 0,
             liste: still ? einst.antwort : 'gespielt' }; // 'gespielt', 'griff' oder 'tonname'
  }

  // ---------- Mikrofon und Erkennung ----------
  function mikrofonStarten() {
    $('mikro-fehler').hidden = true;
    $('rush-mikro-fehler').hidden = true;
    T3Mikrofon.starten({
      workletUrl: 'js/mikrofon-worklet.js',
      beiSamples: function (daten) { if (erkenner) erkenner.fuettern(daten); }
    }).then(function (info) {
      if (!training) { T3Mikrofon.stoppen(); return; }
      // Melodien: Profil Passage (schnell genug für Läufe), sonst Einzelton
      var werte = T3Erkennung.profil(CFG, training.stufe === 'melodien' ? 'passage' : 'einzelton');
      werte.referenzA = referenzMitNachstimmung();
      erkenner = new T3Erkennung(info.sampleRate, werte, {
        beiSchritt: function (s) { pegelDb = s.db; if (training && training.stufe === 'melodien') melodieStille(s); },
        beiTon: tonGehoert
      });
      if (training) training.startMs = 0; // Zeit der aktuellen Aufgabe ab Mikrofonstart
      requestAnimationFrame(pegelZeichnen);
    }).catch(function (e) {
      console.error(e);
      $('mikro-fehler').hidden = false;
      $('hoeren').hidden = true;
      $('rush-mikro-fehler').hidden = false;
      $('rush-fuss').hidden = true;
    });
  }

  // Die Nachstimmung verschiebt auch das Raster der Erkennung (für den Fangbereich).
  function referenzMitNachstimmung() {
    return CFG.referenzA * Math.pow(2, nachstimmung.versatzCent() / 1200);
  }

  function trainingBeenden() {
    cancelAnimationFrame(rushUhrFrame);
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
    if (training.stufe === 'melodien') { melodieTon(ton); return; }
    var erg = T3Pruefung.bewerten(ton, M.midi(training.klingend), training.oktave === 'egal',
      nachstimmung.versatzCent(), CFG);
    if (training.art === 'rush') {
      if (training.rushStart === null) rushUhrStarten(); // die Zeit läuft ab dem ersten erkannten Ton
      // Punkt nur, wenn der erste gewertete Ton dieser Aufgabe richtig ist.
      // Auch ein knapp daneben gespielter erster Ton kostet den Punkt.
      var ersterVersuch = training.erster;
      training.erster = false;
      if (erg.knapp) {
        nachstimmung.hinzufuegen(erg.abweichungCent);
        T3Speicher.schreiben('t3-nachstimmung', nachstimmung.werte);
        erkenner.setze('referenzA', referenzMitNachstimmung());
      }
      if (erg.richtig) {
        if (ersterVersuch) training.treffer++;
        $('rush-treffer').textContent = training.treffer;
        richtigGespielt(ton);
      } else if (!erg.knapp) {
        training.falsch++;
        T3Notenbild.zeichnen($('rush-notenbild'), training.notiert, ROT);
      }
      return;
    }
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
    var rush = training.art === 'rush';
    training.zustand = 'pause';
    T3Notenbild.zeichnen($(rush ? 'rush-notenbild' : 'notenbild'), training.notiert, GRUEN);
    // Rush: Die erste Aufgabe hat keine sinnvolle Zeit (die Uhr startet erst mit dem ersten Ton).
    aufgabeSpeichern('richtig', rush && training.nummer === 1 ? null : ton.startMs - training.startMs);
    pausenTimer = setTimeout(function () {
      if (training) naechsteNote();
    }, rush ? CFG.pauseRushMs : (training.still ? CFG.pauseStillMs : CFG.pauseTrainingMs));
  }

  function falschGespielt(gespieltMidi) {
    training.falsch++;
    T3Notenbild.zeichnen($('notenbild'), training.notiert, ROT);
    aufloesungZeigen('Gespielt: ' + M.name(M.midiInLesart(gespieltMidi, einst.lesart)));
  }

  function aufgabeSpeichern(ergebnis, zeitMs) {
    T3Speicher.aufgabeSpeichern({
      zeitpunkt: new Date().toISOString(),
      stufe: training.stufe,                   // 'toene' oder 'melodien'
      art: training.art,                       // 'training' oder 'rush'
      modus: training.modus,                   // 'fix' oder 'flex'
      stimmen: training.stimmen,
      instrument: einst.instrument,
      lesart: einst.lesart,
      stimme: training.stimme,
      oktave: training.oktave,
      eingabe: training.liste,                 // 'gespielt', 'griff' oder 'tonname'
      notiert: training.melodie ? training.mNoten.map(function (n) { return M.name(n.notiert); }).join(' ') : M.name(training.notiert),
      klingend: training.melodie ? training.mNoten.map(function (n) { return M.name(n.klingend); }).join(' ') : M.name(training.klingend),
      tonart: training.melodie ? training.melodie.tonart + ' ' + training.melodie.taktart : undefined,
      falscheToene: training.falsch,          // Melodien: Anzahl fehlgeschlagener Durchgänge
      versuche: training.falsch + (ergebnis === 'richtig' ? 1 : 0),
      ergebnis: ergebnis,                      // 'richtig' oder 'skip'
      zeitMs: zeitMs === null ? null : Math.round(zeitMs)
    });
  }

  // ---------- Training – Note ----------
  function naechsteNote() {
    if (training.stufe === 'melodien') { naechsteMelodie(); return; }
    var inst = M.instrument(einst.instrument);
    var rush = training.art === 'rush';
    clearTimeout(pausenTimer);
    training.zustand = 'hoeren';
    training.falsch = 0;
    training.erster = true;
    training.startMs = training.still ? performance.now() : (erkenner ? erkenner.jetztMs() : 0);
    training.nummer++;
    // Flex: die Stimme wechselt zufällig zwischen den gewählten
    var vorher = training.stimme;
    training.stimme = training.stimmen[Math.floor(Math.random() * training.stimmen.length)];
    var letzte = vorher === training.stimme ? training.notiert : null;
    var sperre = rush && training.klingend ? M.midi(training.klingend) : undefined;
    var tief = inst.picc && einst.piccLage === 'tief'; // Piccolo „tief notiert“: klingt eine Oktave höher
    training.notiert = M.zufallsNote(training.stimme, inst, CFG, letzte, null, sperre, tief ? 12 : 0);
    training.klingend = M.klingend(training.notiert, training.stimme);
    if (tief) training.klingend = M.oktaveHoeher(training.klingend);
    training.vz = 0;
    if (training.still) tippFeldBauen($(rush ? 'rush-tipp-feld' : 'tipp-feld'));
    if (rush) {
      $('rush-pille').textContent = 'Stimme in ' + training.stimme;
      T3Notenbild.zeichnen($('rush-notenbild'), training.notiert, null);
      return;
    }
    $('b-note').classList.toggle('still', training.still);
    $('b-note').classList.toggle('picc', inst.picc);
    $('tipp-feld').hidden = !training.still;
    $('fortschritt').textContent = 'Töne · ' + (training.modus === 'flex' ? 'Flex' : 'Fix') + ' · Note ' + training.nummer;
    $('stimme-pille').textContent = 'Stimme in ' + training.stimme;
    $('aufloesung').hidden = true;
    $('hoeren').hidden = training.still || !$('mikro-fehler').hidden;
    $('unten-hinweis').hidden = true;
    $('unten-hinweis').textContent = 'Spiel den richtigen Ton – dann geht es weiter.';
    $('notenbild').hidden = false;
    $('melodiebild').hidden = true;
    T3Notenbild.zeichnen($('notenbild'), training.notiert, null);
  }

  // Auflösung: erscheint beim ersten falschen Ton
  // falschText: z. B. „Gespielt: fis'“ oder „Getippt: 1–2“
  function aufloesungZeigen(falschText) {
    var inst = M.instrument(einst.instrument);
    var richtig = M.inLesart(training.klingend, einst.lesart);
    $('richtig').textContent = M.name(richtig);
    $('klingt').hidden = einst.lesart === 'C';
    $('klingt').textContent = 'klingt: ' + M.name(training.klingend);

    var griffe = M.griffe(M.midi(training.klingend), inst);
    // Piccolo mit zwei Griffen: Pfeil zeigt, welcher Griff eher höher (↑) bzw. tiefer (↓) klingt
    var PFEIL = { hoch: ' ↑', tief: ' ↓' };
    $('griff-text').textContent = 'Griff: ' + griffe.map(function (g) {
      var t = M.griffTendenz(g, griffe);
      return M.griffText(g) + (t ? PFEIL[t] : '');
    }).join(' oder ');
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
      var tendenz = M.griffTendenz(g, griffe);
      if (tendenz) {
        var pfeil = document.createElement('span');
        pfeil.className = 'tendenz';
        pfeil.textContent = tendenz === 'hoch' ? '↑' : '↓';
        pfeil.setAttribute('aria-label', tendenz === 'hoch' ? 'eher höher' : 'eher tiefer');
        gruppe.appendChild(pfeil);
      }
      ventile.appendChild(gruppe);
    });

    $('gespielt-zeile').hidden = !falschText;
    if (falschText) $('gespielt').textContent = falschText;
    $('aufloesung').hidden = false;
    $('hoeren').hidden = true;
    $('unten-hinweis').hidden = training.still; // still: kein Platz, das Tippfeld steht darunter
  }

  $('skip').addEventListener('click', function () {
    if (!training) return;
    if (training.zustand !== 'pause') aufgabeSpeichern('skip', null);
    naechsteNote();
  });

  // ---------- Melodien (Stufe 2) ----------
  // training.melodie: erzeugte Melodie; training.mNoten: [{ notiert, klingend, midi }]
  // training.pos: nächster erwarteter Ton; training.farben: Farbe je Note; training.beschriftung
  // zustand 'neustart': nach einem Fehler – wartet, bis es phrasenNeustartMs lang leise ist
  function naechsteMelodie() {
    var inst = M.instrument(einst.instrument);
    var tief = inst.picc && einst.piccLage === 'tief';
    clearTimeout(pausenTimer);
    training.nummer++;
    training.falsch = 0;
    training.stimme = training.stimmen[Math.floor(Math.random() * training.stimmen.length)];
    training.melodie = T3Melodie.erzeugen(training.stimme, inst, CFG, null, tief ? 12 : 0);
    training.mNoten = T3Melodie.noten(training.melodie).map(function (n) {
      var notiert = { b: n.b, a: n.a, o: n.o };
      var kl = M.klingend(notiert, training.stimme);
      if (tief) kl = M.oktaveHoeher(kl);
      return { notiert: notiert, klingend: kl, midi: M.midi(kl) };
    });
    training.startMs = erkenner ? erkenner.jetztMs() : 0;
    $('b-note').classList.remove('still');
    $('b-note').classList.toggle('picc', inst.picc);
    $('tipp-feld').hidden = true;
    $('fortschritt').textContent = 'Melodien · ' + (training.modus === 'flex' ? 'Flex' : 'Fix') + ' · Melodie ' + training.nummer;
    $('stimme-pille').textContent = 'Stimme in ' + training.stimme;
    $('notenbild').hidden = true;
    $('melodiebild').hidden = false;
    melodieVonVorn();
  }

  function melodieVonVorn() {
    training.zustand = 'hoeren';
    training.pos = 0;
    training.farben = training.mNoten.map(function () { return null; });
    training.beschriftung = null;
    training.leiseSeit = null;
    $('aufloesung').hidden = true;
    $('unten-hinweis').hidden = true;
    $('hoeren').hidden = !$('mikro-fehler').hidden;
    melodieZeichnen();
  }

  function melodieZeichnen() {
    T3Notenbild.zeichnenMelodie($('melodiebild'), training.melodie, training.farben, training.beschriftung);
  }

  function melodieTon(ton) {
    var n = training.mNoten, pos = training.pos, versatz = nachstimmung.versatzCent();
    var erg = T3Pruefung.bewerten(ton, n[pos].midi, false, versatz, CFG);
    if (erg.richtig) {
      training.farben[pos] = GRUEN;
      training.pos++;
    } else if (pos > 0 && erg.gespieltMidi === n[pos - 1].midi) {
      // Beim Anstoßen klingt kurz noch der vorige Ton nach – kein Fehler
      return;
    } else if (erg.knapp) {
      nachstimmung.hinzufuegen(erg.abweichungCent);
      T3Speicher.schreiben('t3-nachstimmung', nachstimmung.werte);
      erkenner.setze('referenzA', referenzMitNachstimmung());
      return;
    } else if (pos > 0 && pos < n.length - 1 &&
               T3Pruefung.bewerten(ton, n[pos + 1].midi, false, versatz, CFG).richtig) {
      // Ein Ton wurde nicht gehört, der nächste passt: grau markieren und weiter (nie der erste oder letzte)
      training.farben[pos] = GRAU;
      training.farben[pos + 1] = GRUEN;
      training.pos += 2;
    } else {
      melodieFalsch(pos, erg.gespieltMidi);
      return;
    }
    melodieZeichnen();
    if (training.pos >= n.length) {
      training.zustand = 'pause';
      aufgabeSpeichern('richtig', ton.startMs - training.startMs);
      pausenTimer = setTimeout(function () { if (training) naechsteNote(); }, CFG.pauseTrainingMs);
    }
  }

  function melodieFalsch(pos, gespieltMidi) {
    training.falsch++;            // fehlgeschlagener Durchgang
    training.zustand = 'neustart';
    training.leiseSeit = null;
    training.farben[pos] = ROT;
    training.beschriftung = { index: pos, text: 'gespielt: ' + M.name(M.midiInLesart(gespieltMidi, einst.lesart)), farbe: ROT };
    melodieZeichnen();
    // Auflösung für den Ton, der hätte kommen sollen
    training.notiert = training.mNoten[pos].notiert;
    training.klingend = training.mNoten[pos].klingend;
    aufloesungZeigen(null);
    $('unten-hinweis').textContent = 'Leider falsch – nochmal probieren';
    $('unten-hinweis').hidden = false;
  }

  // Nach einem Fehler: Pegel mindestens phrasenNeustartMs unter phrasenNeustartDb → Melodie von vorn
  function melodieStille(s) {
    if (training.zustand !== 'neustart') return;
    if (s.db < CFG.phrasenNeustartDb) {
      if (training.leiseSeit === null) training.leiseSeit = s.zeitMs;
      else if (s.zeitMs - training.leiseSeit >= CFG.phrasenNeustartMs) melodieVonVorn();
    } else {
      training.leiseSeit = null;
    }
  }

  // ---------- Stilles Üben: Antwort per Griff oder per Tonname ----------
  var GRIFF_AUSWAHL = ['0', '1', '2', '12', '23', '13', '123'];
  // Piccolo: alle Griffe mit 4. Ventil, nach Tiefe geordnet
  var GRIFF_AUSWAHL_PICC = ['0', '1', '2', '12', '23', '13', '4', '123', '24', '14', '124', '34', '234', '134', '1234'];

  function tippFeldBauen(feld) {
    feld.innerHTML = '';
    if (training.antwort === 'griff') {
      var inst = M.instrument(einst.instrument);
      var griffe = inst.picc ? GRIFF_AUSWAHL_PICC : GRIFF_AUSWAHL;
      var spalten = inst.picc ? 5 : 4;
      var reihe = document.createElement('div');
      reihe.className = 'tipp-reihe';
      reihe.style.gridTemplateColumns = 'repeat(' + spalten + ', minmax(0, 1fr))';
      griffe.forEach(function (g) {
        reihe.appendChild(tippKnopf(M.griffText(g), function () { antwortGetippt(g); }));
      });
      feld.appendChild(reihe);
      return;
    }
    // per Tonname: erst ♭ / ♮ / ♯ wählen (Standard ♮), dann den Ton antippen
    var vz = document.createElement('div');
    vz.className = 'segment drei';
    [[-1, '♭'], [0, '♮'], [1, '♯']].forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = v[1];
      b.className = training.vz === v[0] ? 'an' : '';
      b.addEventListener('click', function () { training.vz = v[0]; tippFeldBauen(feld); });
      vz.appendChild(b);
    });
    feld.appendChild(vz);
    var toene = document.createElement('div');
    toene.className = 'tipp-reihe';
    toene.style.gridTemplateColumns = 'repeat(7, minmax(0, 1fr))';
    for (var stamm = 0; stamm < 7; stamm++) {
      (function (b) {
        var n = { b: b, a: training.vz, o: 3 }; // Oktave 3: Name ohne Striche
        toene.appendChild(tippKnopf(M.name(n), function () { antwortGetippt(n); }));
      })(stamm);
    }
    feld.appendChild(toene);
  }

  function tippKnopf(text, beiTipp) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.addEventListener('click', beiTipp);
    return b;
  }

  // antwort: Griff ('13') oder Note ({b, a}) – der Tonname zählt in der Grund-Lesart, ohne Oktave
  function antwortGetippt(antwort) {
    if (!training || training.zustand !== 'hoeren') return;
    var rush = training.art === 'rush';
    var richtig, text;
    if (training.antwort === 'griff') {
      richtig = M.griffe(M.midi(training.klingend), M.instrument(einst.instrument)).indexOf(antwort) >= 0;
      text = 'Getippt: ' + M.griffText(antwort);
    } else {
      var soll = M.inLesart(training.klingend, einst.lesart);
      richtig = soll.b === antwort.b && soll.a === antwort.a;
      text = 'Getippt: ' + M.name(antwort);
    }
    if (training.vz !== 0) { training.vz = 0; tippFeldBauen($(rush ? 'rush-tipp-feld' : 'tipp-feld')); }

    if (rush) {
      if (training.rushStart === null) rushUhrStarten(); // die Zeit läuft ab dem ersten Antippen
      var ersterVersuch = training.erster;
      training.erster = false;
      if (richtig) {
        if (ersterVersuch) training.treffer++;
        $('rush-treffer').textContent = training.treffer;
        richtigGespielt({ startMs: performance.now() });
      } else {
        training.falsch++;
        T3Notenbild.zeichnen($('rush-notenbild'), training.notiert, ROT);
      }
      return;
    }
    if (richtig) {
      // Bestätigung: auch bei richtiger Antwort Tonname und Griff zeigen (ohne „Getippt“-Zeile)
      var jetzt = performance.now();
      aufloesungZeigen(null);
      richtigGespielt({ startMs: jetzt });
    } else {
      training.falsch++;
      T3Notenbild.zeichnen($('notenbild'), training.notiert, ROT);
      aufloesungZeigen(text);
    }
  }

  // ---------- Rush ----------
  var rushUhrFrame = 0;

  function rushStarten() {
    training = neueUebung('rush', 'genau');
    $('rush-art').textContent = 'Rush · ' + (training.modus === 'flex' ? 'Flex' : 'Fix');
    $('rush-treffer').textContent = '0';
    $('rush-fuss').hidden = false;
    $('rush-tipp-feld').hidden = !training.still;
    $('b-rush').classList.toggle('still', training.still);
    $('b-rush').classList.toggle('picc', M.instrument(einst.instrument).picc);
    uhrZeichnen(CFG.rushDauerSek * 1000);
    if (!training.still) mikrofonStarten(); // muss direkt im Antippen passieren (iPhone)
    naechsteNote();
    location.hash = '#rush';
  }

  // Die 45 Sekunden laufen ab dem ersten erkannten Ton bzw. dem ersten Antippen – egal ob richtig oder falsch.
  function rushUhrStarten() {
    training.rushStart = performance.now();
    training.rushEnde = training.rushStart + CFG.rushDauerSek * 1000;
    rushUhrFrame = requestAnimationFrame(rushTakt);
  }

  function rushTakt() {
    if (!training || training.art !== 'rush') return;
    var rest = training.rushEnde - performance.now();
    if (rest <= 0) { rushFertig(); return; }
    uhrZeichnen(rest);
    rushUhrFrame = requestAnimationFrame(rushTakt);
  }

  function uhrZeichnen(restMs) {
    var sek = Math.max(0, Math.ceil(restMs / 1000));
    $('rush-zeit').textContent = Math.floor(sek / 60) + ':' + ('0' + (sek % 60)).slice(-2);
    $('rush-rest').style.width = (100 * Math.max(0, restMs) / (CFG.rushDauerSek * 1000)) + '%';
  }

  function rushFertig() {
    var schluessel = rushSchluessel(einst.instrument, training.stimmen, training.liste);
    var bisher = rushRekord(schluessel);
    var treffer = training.treffer;
    letztesErgebnis = {
      kopf: 'Rush · ' + (training.modus === 'flex' ? 'Flex' : 'Fix') + ' · Stimme in ' + training.stimmen.join(', ') +
            ' · ' + M.instrument(einst.instrument).kurz +
            (training.still ? ' · Stilles Üben ' + (training.liste === 'griff' ? 'per Griff' : 'per Tonname') : ''),
      treffer: treffer,
      bisher: bisher,
      neu: treffer > 0 && (bisher === null || treffer > bisher)
    };
    if (letztesErgebnis.neu) {
      var rekorde = T3Speicher.lesen('t3-rush-rekorde', {});
      rekorde[schluessel] = treffer;
      T3Speicher.schreiben('t3-rush-rekorde', rekorde);
    }
    var runden = T3Speicher.lesen('t3-rush', []);
    runden.push({ zeitpunkt: new Date().toISOString(), instrument: einst.instrument, lesart: einst.lesart,
                  modus: training.modus, stimmen: training.stimmen, eingabe: training.liste, treffer: treffer,
                  aufgaben: training.nummer - 1 });
    T3Speicher.schreiben('t3-rush', runden);
    trainingBeenden();
    location.hash = '#ergebnis';
  }

  // Rekord je Instrument, Stimmen-Auswahl und Liste (gespielt / still mit Griff / still mit Tonname)
  function rushSchluessel(instrument, stimmen, liste) {
    return instrument + '|' + aktuelleStimmenAus(stimmen).join(',') + '|' + liste;
  }
  function aktuelleListe() {
    return einst.eingabe === 'still' ? einst.antwort : 'gespielt';
  }
  function rushRekord(schluessel) {
    var r = T3Speicher.lesen('t3-rush-rekorde', {})[schluessel];
    return typeof r === 'number' ? r : null;
  }

  function ergebnisAnzeigen() {
    var e = letztesErgebnis;
    $('ergebnis-kopf').textContent = e.kopf;
    $('ergebnis-zahl').textContent = e.treffer;
    $('neuer-rekord').hidden = !e.neu;
    $('bisher').hidden = e.bisher === null;
    $('bisher').textContent = 'Bisheriger Rekord: ' + e.bisher;
  }
  $('nochmal').addEventListener('click', rushStarten);

  // ---------- Statistik ----------
  function statistikAnzeigen() {
    if (!statistikInstrument) statistikInstrument = einst.instrument;
    var chips = $('statistik-instrumente');
    chips.innerHTML = '';
    M.INSTRUMENTE.forEach(function (inst) {
      var an = inst.id === statistikInstrument;
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = inst.kurz;
      b.className = an ? 'an' : '';
      b.setAttribute('aria-pressed', an ? 'true' : 'false');
      b.addEventListener('click', function () { statistikInstrument = inst.id; statistikAnzeigen(); });
      chips.appendChild(b);
    });

    // Trefferquote und Reaktionszeit nur aus Aufgaben „Mit Instrument“ (Tippen ist schneller als Spielen);
    // die stillen Rush-Rekorde stehen getrennt in der Karte.
    var aufgaben = T3Speicher.lesen('t3-aufgaben', []).filter(function (a) {
      return a.instrument === statistikInstrument && (a.eingabe || 'gespielt') === 'gespielt' &&
             (a.stufe || 'toene') === 'toene';
    });
    var rekorde = T3Speicher.lesen('t3-rush-rekorde', {});
    var zeilen = $('statistik-zeilen');
    zeilen.innerHTML = '';

    M.STIMMEN_REIHE.forEach(function (s) {
      var liste = aufgaben.filter(function (a) { return a.stimme === s; });
      var rekord = rekorde[statistikInstrument + '|' + s + '|gespielt'];
      // sofort richtig: gelöst ohne falschen Ton; Skip zählt als nicht gelöst
      var sofort = liste.filter(function (a) { return a.ergebnis === 'richtig' && a.falscheToene === 0; }).length;
      var quote = liste.length ? Math.round(100 * sofort / liste.length) : null;
      // Reaktionszeit: nur gelöste Aufgaben, Korrekturen eingeschlossen, ohne Skip
      var zeiten = liste.filter(function (a) { return a.ergebnis === 'richtig' && typeof a.zeitMs === 'number'; })
                        .map(function (a) { return a.zeitMs; });
      var zeit = zeiten.length ? zeiten.reduce(function (x, y) { return x + y; }, 0) / zeiten.length / 1000 : null;
      var still = [];
      if (typeof rekorde[statistikInstrument + '|' + s + '|griff'] === 'number') still.push('mit Griff <b>' + rekorde[statistikInstrument + '|' + s + '|griff'] + '</b>');
      if (typeof rekorde[statistikInstrument + '|' + s + '|tonname'] === 'number') still.push('mit Tonname <b>' + rekorde[statistikInstrument + '|' + s + '|tonname'] + '</b>');
      if (!liste.length && typeof rekord !== 'number' && !still.length) return;
      var karte = statKarte('Stimme in ' + s, typeof rekord === 'number' ? rekord : '–', quote, zeit);
      if (still.length) {
        var zeile = document.createElement('div');
        zeile.className = 'stat-klein';
        zeile.innerHTML = 'Rush-Rekord still ' + still.join(' · ');
        karte.appendChild(zeile);
      }
      zeilen.appendChild(karte);
    });

    // Flex-Rekorde (Rush mit mehreren Stimmen)
    Object.keys(rekorde).forEach(function (k) {
      var teile = k.split('|');
      if (teile[0] !== statistikInstrument || teile[1].indexOf(',') < 0) return;
      var art = { gespielt: 'Rush-Rekord', griff: 'Rush-Rekord still mit Griff', tonname: 'Rush-Rekord still mit Tonname' }[teile[2]];
      var karte = document.createElement('div');
      karte.className = 'stat-karte';
      karte.innerHTML = '<div class="stat-oben"><span class="stat-titel">Flex · Stimme in ' + teile[1].split(',').join(', ') +
        '</span><span class="stat-klein">' + art + ' <b>' + rekorde[k] + '</b></span></div>';
      zeilen.appendChild(karte);
    });

    if (!zeilen.children.length) {
      var leer = document.createElement('p');
      leer.className = 'hinweis';
      leer.textContent = 'Noch keine Werte für dieses Instrument.';
      zeilen.appendChild(leer);
    }
  }

  function statKarte(titel, rekord, quote, zeit) {
    var karte = document.createElement('div');
    karte.className = 'stat-karte';
    karte.innerHTML =
      '<div class="stat-oben"><span class="stat-titel">' + titel + '</span>' +
      '<span class="stat-klein">Rush-Rekord <b>' + rekord + '</b></span></div>' +
      '<div class="stat-balken"><div style="width:' + (quote || 0) + '%"></div></div>' +
      '<div class="stat-unten"><span><b>' + (quote === null ? '–' : quote) + ' %</b> sofort richtig</span>' +
      '<span>Reaktionszeit <b>Ø ' + (zeit === null ? '–' : zeit.toFixed(1).replace('.', ',')) + ' s</b></span></div>';
    return karte;
  }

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
