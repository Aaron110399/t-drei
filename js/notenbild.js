// T³ – Notenbild: zeichnet Violinschlüssel und eine Note mit VexFlow.
// Maße wie im Layout (Training-Note.html): Fläche 342 × 260, fünf Linien bei y = 72 … 168 (Abstand 24),
// Notenkopf immer bei x = 210. Linien und Note stehen an fester Stelle; ein Vorzeichen erscheint links davon.
(function (global) {
  'use strict';

  var BREITE = 342, HOEHE = 260;
  var MASSSTAB = 2.4;          // VexFlow-Linienabstand 10 → 24 px
  var OBERSTE_LINIE = 72;      // px
  var NOTE_X = 210;            // px, Mitte des Notenkopfs
  var LINKS = 8, RECHTS = 334; // px, Anfang und Ende der Notenlinien

  var TINTE = '#15181E';
  var VF = global.Vex && global.Vex.Flow;
  var VEX_STAMM = ['c', 'd', 'e', 'f', 'g', 'a', 'b'];

  // Zeichnet in das Element `ziel` (ein leeres <div>). note: { b, a, o } oder null. farbe: CSS-Farbe.
  function zeichnen(ziel, note, farbe) {
    ziel.innerHTML = '';
    var renderer = new VF.Renderer(ziel, VF.Renderer.Backends.SVG);
    renderer.resize(BREITE, HOEHE);
    var ctx = renderer.getContext();
    ctx.scale(MASSSTAB, MASSSTAB);
    var svg = ziel.querySelector('svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Notierte Note im Violinschlüssel');

    var stave = new VF.Stave(LINKS / MASSSTAB, 0, (RECHTS - LINKS) / MASSSTAB,
      { space_above_staff_ln: 0, space_below_staff_ln: 0, fill_style: TINTE });
    // oberste Linie genau auf OBERSTE_LINIE legen
    stave.setY(OBERSTE_LINIE / MASSSTAB - stave.getYForLine(0) + stave.getY());
    stave.setBegBarType(VF.Barline.type.NONE);
    stave.setEndBarType(VF.Barline.type.NONE);
    stave.addClef('treble');
    stave.setContext(ctx).draw();

    if (!note) return;
    var schluessel = VEX_STAMM[note.b] + (note.a === 1 ? '#' : note.a === -1 ? 'b' : '') + '/' + note.o;
    var sn = new VF.StaveNote({ keys: [schluessel], duration: 'q', auto_stem: true });
    if (note.a !== 0) sn.addModifier(new VF.Accidental(note.a === 1 ? '#' : 'b'), 0);
    sn.setStyle({ fillStyle: farbe || TINTE, strokeStyle: farbe || TINTE });
    sn.setLedgerLineStyle({ strokeStyle: TINTE, fillStyle: TINTE });
    sn.setStave(stave);
    var tc = new VF.TickContext();
    tc.addTickable(sn).preFormat();
    // Notenkopf-Mitte auf NOTE_X setzen: erst messen, dann verschieben
    tc.setX(0);
    var kopfAnfang = sn.getNoteHeadBeginX();
    var kopfBreite = sn.getNoteHeadEndX() - kopfAnfang;
    tc.setX(NOTE_X / MASSSTAB - kopfBreite / 2 - kopfAnfang);
    sn.setContext(ctx).draw();
  }

  // ---------- Melodie: Schlüssel, Tonart, Takt, zwei Takte ----------
  // Fläche 374 × 190 px, kleinerer Maßstab, damit bis zu 8 Noten mit Vorzeichnung in eine Zeile passen.
  // Die Linien stehen immer an derselben Stelle (oberste Linie bei y = 56), Platz für 2 Hilfslinien oben
  // und 3 unten sowie eine kleine Beschriftung („gespielt: …“) darunter.
  var M_BREITE = 374, M_HOEHE = 190, M_MASSSTAB = 1.3, M_OBERSTE_LINIE = 56, M_RAND = 6;
  var VEX_DAUER = { w: 'w', hd: 'hd', h: 'h', qd: 'qd', q: 'q', '8': '8' };

  // melodie: aus T3Melodie.erzeugen. farben: Farbe je Note (Index über alle Noten) oder null.
  // beschriftung: { index, text, farbe } oder null
  function zeichnenMelodie(ziel, melodie, farben, beschriftung) {
    ziel.innerHTML = '';
    var renderer = new VF.Renderer(ziel, VF.Renderer.Backends.SVG);
    renderer.resize(M_BREITE, M_HOEHE);
    var ctx = renderer.getContext();
    ctx.scale(M_MASSSTAB, M_MASSSTAB);
    var svg = ziel.querySelector('svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Melodie im Violinschlüssel');

    var stave = new VF.Stave(M_RAND / M_MASSSTAB, 0, (M_BREITE - 2 * M_RAND) / M_MASSSTAB,
      { space_above_staff_ln: 0, space_below_staff_ln: 0, fill_style: TINTE });
    stave.setY(M_OBERSTE_LINIE / M_MASSSTAB - stave.getYForLine(0) + stave.getY());
    stave.setBegBarType(VF.Barline.type.NONE);
    stave.setEndBarType(VF.Barline.type.END);
    stave.addClef('treble').addKeySignature(melodie.tonart).addTimeSignature(melodie.taktart);
    stave.setContext(ctx).draw();

    var tickables = [], noten = [], index = 0;
    melodie.takte.forEach(function (takt, t) {
      var gezeigt = {}; // Versetzungszeichen gelten bis zum Taktende
      takt.forEach(function (n) {
        var farbe = (farben && farben[index]) || TINTE;
        var sn = new VF.StaveNote({ keys: [VEX_STAMM[n.b] + '/' + n.o], duration: VEX_DAUER[n.dauer], auto_stem: true });
        var schl = n.b + '/' + n.o;
        var erwartet = schl in gezeigt ? gezeigt[schl] : melodie.vorzeichen[n.b];
        if (n.a !== erwartet) sn.addModifier(new VF.Accidental(n.a === 1 ? '#' : n.a === -1 ? 'b' : 'n'), 0);
        gezeigt[schl] = n.a;
        if (n.dauer === 'hd' || n.dauer === 'qd') VF.Dot.buildAndAttach([sn], { all: true });
        sn.setStyle({ fillStyle: farbe, strokeStyle: farbe });
        sn.setLedgerLineStyle({ strokeStyle: TINTE, fillStyle: TINTE });
        tickables.push(sn);
        noten.push(sn);
        index++;
      });
      if (t === 0) tickables.push(new VF.BarNote(VF.Barline.type.SINGLE));
    });

    var beats = melodie.taktart === '3/4' ? 3 : 4;
    var voice = new VF.Voice({ num_beats: 2 * beats, beat_value: 4 }).setMode(VF.Voice.Mode.SOFT);
    voice.addTickables(tickables);
    // Balken nur innerhalb eines Viertels (zwei Achtel)
    var balken = VF.Beam.generateBeams(noten, { beam_rests: false, groups: [new VF.Fraction(1, 4)] });
    new VF.Formatter().joinVoices([voice]).format([voice], stave.getNoteEndX() - stave.getNoteStartX() - 12);
    ctx.setStrokeStyle(TINTE); // sonst bleiben die Hilfslinien unsichtbar
    ctx.setFillStyle(TINTE);
    voice.draw(ctx, stave);
    balken.forEach(function (b) { b.setContext(ctx).draw(); });

    // Beschriftung unter der Note („gespielt: fis'“): erst nach dem Setzen, damit keine Note verrückt
    if (beschriftung && noten[beschriftung.index]) {
      var sn2 = noten[beschriftung.index];
      // Koordinaten in VexFlow-Einheiten (das SVG hat eine viewBox im Maßstab M_MASSSTAB)
      var mitte = (sn2.getNoteHeadBeginX() + sn2.getNoteHeadEndX()) / 2;
      var breiteE = M_BREITE / M_MASSSTAB;
      var text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.textContent = beschriftung.text;
      text.setAttribute('y', (M_HOEHE - 8) / M_MASSSTAB);
      text.setAttribute('font-size', 13 / M_MASSSTAB);
      text.setAttribute('stroke', 'none');
      text.setAttribute('font-family', 'Inter, system-ui, sans-serif');
      text.setAttribute('fill', beschriftung.farbe || TINTE);
      text.setAttribute('text-anchor', 'middle');
      svg.appendChild(text);
      // nicht über den Rand hinaus
      var halb = text.getBBox ? text.getBBox().width / 2 : 40;
      text.setAttribute('x', Math.max(halb + 2, Math.min(breiteE - halb - 2, mitte)));
    }
  }

  global.T3Notenbild = { zeichnen: zeichnen, zeichnenMelodie: zeichnenMelodie, BREITE: BREITE, HOEHE: HOEHE };
})(window);
