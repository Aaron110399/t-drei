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

  global.T3Notenbild = { zeichnen: zeichnen, BREITE: BREITE, HOEHE: HOEHE };
})(window);
