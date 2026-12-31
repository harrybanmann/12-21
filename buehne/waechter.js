// Eigene Wächter der Höhlen (Harry 28.12.2026: „passt“ zu den Konzeptbildern): gemalte Einzelteile an Gelenken.
// Leben, Schaden und Takt kommen weiter aus js/kampf.js. Fehlt eine Figur oder lädt sie noch, kämpft der bisherige Wächter.
(() => {
  // Neue Figur: Bilder nach waechter/<name>/<bild>.webp, hier ein Eintrag. Alle Stellen in Punkten der Vorlage (größte Seite 900), Ursprung links oben.
  //   gross    Höhe in Mech-Höhen     hoch, mitte   Fußlinie und Mitte in der Vorlage     auge   [Teil, [x, y], Radius, 'r,g,b'] glimmt, im Dunkeln zuerst zu sehen
  //   teile    in Mal-Reihenfolge: n Name, b Bild, an Eltern-Teil, g Gelenk in der Vorlage, p dasselbe Gelenk im Bild (Punkte des Bildes), r Ruhe-Drehung, k Größe, fern = hinteres Glied, dunkler
  //            bein: Takt im Schritt (0 bis 1); mit knie und fuss (Stellen in der Vorlage) beugt es sich, rad: dreht sich
  //            achse: so weit zeigt ein Rohr gemalt nach oben (Bogenmaß)
  //            rollt: Radius eines Rads, das sich mit der Strecke dreht
  //   schritt, hub  Schrittweite und Fußhöhe; ohne schritt fährt die Figur und rumpelt nur, schwebt: Höhe über dem Boden, in der sie auf und ab treibt
  //   art      Teile mit bekanntem Namen bewegen sich von allein (ART), der Eintrag am Teil geht vor
  //            sx: Stauchung eines schräg gesehenen Rads, kurbel: Teil läuft wie ein Zapfen dieses Abstands mit einem Rad (rollt) um
  //            takte: Zahl der Bilder <b>-0 bis <b>-n, laufen mit der Strecke (glied = Weg eines Kettenglieds) oder mit der Zeit (tempo); sy: flach gesehener Rotor; flackert: Flamme, wächst und schrumpft ab dem Gelenk
  //   qs       Angriffe wie in GD, m = [[Teil, [x, y]]], v = Ausholen in Takten, hol und los = { Teil: Drehung } beim Ausholen und beim Schuss; spin dreht ein Rad, stoss = { Teil: Punkte } nach hinten beim Schuss (minus: nach vorn)
  //            ziel = { Teil: Drehung } vom Laden bis nach dem letzten Schuss, weich gefedert (nur Figuren mit REGUNG)
  const FIGUREN = {
    1: {
      name: 'knochenbrecher', arm: 1, gross: 1.35, hoch: 878, breit: 900, mitte: 540, schwebt: 250, // Harry 31.12.: fliegt und greift aus der Luft an
      auge: [['kopf', [418, 191], 42, '255,120,30']],
      teile: [
        { n: 'armH', b: 'oberarm', an: 'torso', g: [352, 262], p: [128, 81], r: -0.4, fern: 1 },
        { n: 'uarmH', b: 'unterarm', an: 'armH', g: [385, 423], p: [265, 69], fern: 1 },
        { n: 'untenH', b: 'backe-unten', an: 'uarmH', g: [187, 477], p: [173, 39], k: 0.92, r: 0.1, fern: 1 },
        { n: 'obenH', b: 'backe-oben', an: 'uarmH', g: [187, 477], p: [204, 100], k: 0.92, r: 0.12, fern: 1 },
        { n: 'beinH', b: 'oberschenkel', an: 'torso', g: [430, 520], p: [159, 59], r: -0.21, k: 0.92, fern: 1, bein: 0.5, knie: [432, 652], fuss: [414, 861] },
        { n: 'beinHu', b: 'unterschenkel', g: [432, 652], p: [120, 27], k: 0.92, fern: 1 },
        { n: 'schulterH', b: 'schulter', an: 'torso', g: [335, 215], p: [298, 200], k: 0.8, fern: 1 },
        { n: 'torso', b: 'torso', g: [510, 540], p: [168, 450] },
        { n: 'kopf', b: 'kopf', an: 'torso', g: [445, 250], p: [71, 130] },
        { n: 'beinV', b: 'oberschenkel', an: 'torso', g: [655, 525], p: [159, 59], r: -0.7, bein: 0, knie: [712, 647], fuss: [692, 874] },
        { n: 'beinVu', b: 'unterschenkel', g: [712, 647], p: [120, 27] },
        { n: 'armV', b: 'oberarm', an: 'torso', g: [745, 205], p: [128, 81], r: -0.545 },
        { n: 'untenV', b: 'backe-unten', an: 'uarmV', g: [637, 507], p: [173, 39], k: 0.95 },
        { n: 'uarmV', b: 'unterarm', an: 'armV', g: [823, 369], p: [265, 69], r: -0.37, k: 1.1 },
        { n: 'obenV', b: 'backe-oben', an: 'uarmV', g: [637, 507], p: [204, 100], k: 0.95, r: -0.1 },
        { n: 'schulterV', b: 'schulter', an: 'torso', g: [700, 200], p: [298, 200] },
      ],
      bruell: { armV: 0.3, armH: 0.3, obenV: 0.4, untenV: -0.4, obenH: 0.4, untenH: -0.4 },
      qs: [
        // Harry 29.12.2026: keine Raketen aus den Armen. „Der sollt lieber seine Greifarme abschießen und die kommen wieder zurück zum Boss“
        { k: 'rakete', stil: 'hfaustV', n: 1, i: 1, v: 6, z: 1, d: 0.045, c: '255,150,60', m: [['uarmV', [500, 560]]] },
        { k: 'rakete', stil: 'hfaustH', n: 1, i: 1, v: 6, z: 1, d: 0.045, c: '255,150,60', m: [['uarmH', [60, 500]]] },
      ],
    },
    2: {
      name: 'ofenschlund', gross: 1.35, hoch: 794, breit: 900, mitte: 530, schwebt: 110,
      auge: [['kopf', [406, 207], 36, '255,60,40'], ['kessel', [430, 400], 95, '255,70,40']],
      teile: [
        { n: 'schulterH', b: 'schulter', an: 'kessel', g: [360, 262], p: [60, 90], k: 0.9, fern: 1 },
        { n: 'armH', b: 'oberarm', an: 'kessel', g: [338, 280], p: [80, 56], k: 0.9, r: 0.1, fern: 1 },
        { n: 'uarmH', b: 'unterarm', an: 'armH', g: [355, 422], p: [253, 53], r: -0.02, fern: 1 },
        { n: 'hammer', b: 'hammerkopf', an: 'uarmH', g: [162, 520], p: [160, 81] },
        { n: 'schornsteinH', b: 'schornstein', an: 'kessel', g: [486, 108], p: [45, 125], k: 0.74, fern: 1 },
        { n: 'kessel', b: 'kessel', g: [540, 540], p: [220, 466] },
        { n: 'beinH', b: 'oberschenkel', an: 'kessel', g: [448, 538], p: [100, 45], k: 0.87, r: 0.17, fern: 1, bein: 0.5, knie: [424, 629], fuss: [390, 765] },
        { n: 'beinHu', b: 'unterschenkel', g: [424, 629], p: [86, 37], fern: 1 },
        { n: 'beinV', b: 'oberschenkel', an: 'kessel', g: [603, 548], p: [100, 45], k: 0.9, r: -0.7, bein: 0, knie: [657, 629], fuss: [640, 790] },
        { n: 'beinVu', b: 'unterschenkel', g: [657, 629], p: [86, 37], k: 1.1 },
        { n: 'schornstein', b: 'schornstein', an: 'kessel', g: [619, 113], p: [45, 113] },
        { n: 'kopf', b: 'kopf', an: 'kessel', g: [447, 266], p: [71, 132] },
        { n: 'armV', b: 'oberarm', an: 'kessel', g: [739, 239], p: [80, 56], r: -0.5 },
        { n: 'kanone', b: 'lavakanone', an: 'armV', g: [817, 367], p: [236, 72], k: 1.04, r: -0.47 },
        { n: 'schulterV', b: 'schulter', an: 'kessel', g: [700, 260], p: [68, 86] },
      ],
      bruell: { armH: 0.3, uarmH: 0.4, kanone: 0.35 },
      // Harry 31.12. „Animationen zu schlecht“: wieder aus Gelenken, die gemalten Haltungen sprangen beim Schießen
      qs: [
        // Harry 31.12. „Hat einen Hammer und nutzt den nicht“: hoch über den Kopf, zuschlagen, der Boden vor ihm spritzt glühend zum Mech
        { k: 'hieb', sturz: 1, spitze: ['hammer', [70, 565]], n: 1, i: 1, v: 0, z: 1, d: 0.09, c: '255,150,60', m: [['hammer', [70, 565]]], hol: { armH: 1.7, uarmH: 1.0, hammer: 0.6 }, los: { armH: -0.8, uarmH: -0.7, hammer: -0.5 } },
        { k: 'granate', stil: 'hthermit', n: 2, i: 6, v: 5, z: 1, d: 0.045, c: '255,120,50', m: [['kanone', [680, 544]]], hol: { armH: 0.7, uarmH: 0.6, armV: -0.3, kanone: -0.25 }, los: { kanone: 0.35, armV: 0.2 }, stoss: { kanone: 45 } },
        { k: 'granate', stil: 'hsprenggranate', n: 1, i: 1, v: 7, z: 1.2, d: 0.09, c: '255,110,40', m: [['schornstein', [626, 12]]], hol: { kessel: 0.1, armH: 0.6, uarmH: 0.5, armV: 0.3, kanone: 0.3 }, los: { kessel: -0.14 }, stoss: { kessel: 34 } },
      ],
    },
    3: {
      name: 'muenzzaehler', gross: 1.25, hoch: 795, breit: 900, mitte: 560, schwebt: 110,
      auge: [['kopf', [489, 72], 60, '90,235,225']],
      teile: [
        { n: 'bein4', b: 'bein', an: 'kasten', g: [589, 547], p: [131, 39], k: 0.88, fern: 2, bein: 0, fuss: [540, 754] },
        { n: 'bein3', b: 'bein', an: 'kasten', g: [393, 556], p: [131, 39], k: 0.93, fern: 1, bein: 0.5, fuss: [341, 775] },
        { n: 'untenA', b: 'backe-unten', an: 'arm', g: [147, 538], p: [131, 22] },
        { n: 'arm', b: 'arm', an: 'kasten', g: [364, 378], p: [286, 50], r: -0.34, atmet: 0.03 },
        { n: 'obenA', b: 'backe-oben', an: 'arm', g: [147, 536], p: [147, 70] },
        { n: 'rohr2', b: 'kanone', an: 'kasten', g: [276, 375], p: [170, 45] },
        { n: 'rohr1', b: 'kanone', an: 'kasten', g: [276, 291], p: [170, 45] },
        { n: 'kopf', b: 'kopf', an: 'kasten', g: [555, 160], p: [105, 160] },
        { n: 'kasten', b: 'kasten', g: [560, 640], p: [322, 514] },
        { n: 'handrad', b: 'handrad', an: 'kasten', g: [330, 393], p: [94, 97], sx: 0.86, rad: -1 },
        { n: 'zahnrad', b: 'zahnrad', an: 'kasten', g: [764, 301], p: [60, 61], sx: 0.9, rad: 1.4 },
        { n: 'bein2', b: 'bein', an: 'kasten', g: [828, 543], p: [131, 39], k: 0.95, bein: 0.5, fuss: [775, 766] },
        { n: 'bein1', b: 'bein', an: 'kasten', g: [697, 557], p: [131, 39], bein: 0, fuss: [641, 792] },
      ],
      bruell: { arm: 0.5, obenA: 0.4, untenA: -0.4 },
      vor: 40, // steht etwas weiter links, sonst ragen Haltungen und Trümmer über den Bildrand
      qs: [
        // Harry 31.12. „Zähne benutzen“: hinfliegen, Maul auf, zubeißen
        { k: 'hieb', sturz: 1, spitze: ['obenA', [20, 535]], n: 1, i: 1, v: 0, z: 1, d: 0.045, c: '255,215,90', m: [['obenA', [20, 535]]], hol: { obenA: 0.55, untenA: -0.55, kopf: 0.1 }, los: { obenA: -0.18, untenA: 0.18, kopf: -0.08 } },
        { k: 'schuss', stil: 'hzwillingskanone', n: 6, i: 2.5, v: 5, z: 0.9, d: 0.0075, c: '255,215,90', spin: 1, m: [['rohr1', [112, 293]], ['rohr2', [112, 377]]], ziel: { kasten: -0.1, rohr1: -0.28, rohr2: -0.28, kopf: -0.06, arm: 0.12 }, stoss: { rohr1: 40, rohr2: 40 } },
        { k: 'granate', stil: 'hpfeilgeschoss', n: 1, i: 1, v: 6, z: 0.9, d: 0.045, c: '255,190,80', spin: 0.4, m: [['rohr1', [112, 293]]], ziel: { kasten: -0.1, rohr1: -0.3, rohr2: -0.12, kopf: -0.06, arm: 0.2 }, stoss: { rohr1: 50 } },
      ],
    },
    4: {
      name: 'schildtraeger', gross: 1.45, hoch: 898, breit: 718, mitte: 420, schritt: 56, hub: 36,
      auge: [['kopf', [450, 87], 42, '200,235,255']],
      teile: [
        { n: 'uarmH', b: 'unterarm', an: 'gewehr', g: [420, 125], p: [40, 65], r: 0.8, fern: 1 },
        { n: 'gewehr', b: 'schrotkanone', an: 'torso', g: [470, 70], p: [470, 70] },
        { n: 'schulterH', b: 'schulter', an: 'torso', g: [430, 190], p: [100, 100], k: 0.85, fern: 1 },
        { n: 'beinH', b: 'oberschenkel', an: 'torso', g: [447, 474], p: [112, 57], r: -0.275, k: 1.06, fern: 2, bein: 0.5, knie: [450, 632], fuss: [430, 862] },
        { n: 'beinHu', b: 'unterschenkel', g: [450, 632], p: [79, 29], k: 0.92, fern: 2 },
        { n: 'torso', b: 'torso', g: [512, 470], p: [142, 400] },
        { n: 'kopf', b: 'kopf', an: 'torso', g: [487, 150], p: [75, 150] },
        { n: 'beinV', b: 'oberschenkel', an: 'torso', g: [612, 478], p: [112, 57], r: -0.32, k: 1.08, bein: 0, knie: [625, 642], fuss: [600, 888] },
        { n: 'beinVu', b: 'unterschenkel', g: [625, 642], p: [79, 29] },
        { n: 'uarmV', b: 'unterarm', an: 'armV', g: [641, 355], p: [239, 35], atmet: 0 },
        { n: 'armV', b: 'oberarm-mit-schulter', an: 'torso', g: [624, 206], p: [100, 110], r: 0.08 },
        { n: 'schild', b: 'schild', an: 'uarmV', g: [410, 380], p: [290, 256] },
      ],
      bruell: { armV: 0.2, uarmV: -0.12, gewehr: 0.12 },
      // Gemalte Haltungen statt Einzelteile (Grafik 1, 30.12.2026): [Größe, Versatz, Mündung, Laufneigung nach unten]. Größe gleicht die Bögen an, gemessen an Helm und Schild; der Versatz hält die Füße am Platz
      fuss: [330, 569],
      vor: 60, // steht etwas weiter links, sonst ragt der ausgestreckte Schild über den Bildrand
      posen: {
        'stehen-1': [1, 0, [80, 163]], 'stehen-2': [1, 57, [44, 113]], 'stehen-3': [1, 13, [28, 161]], 'stehen-4': [1, 33, [168, 328], 0.31],
        'angriff-a-1': [1.03, -10, [78, 183]], 'angriff-a-2': [1.01, -5, [87, 163]], 'angriff-a-3': [1.01, -6, [127, 153]], 'angriff-a-4': [1, 5, [141, 47]], 'angriff-a-5': [1, -29, [148, 105]],
        'angriff-b-1': [1.04, -20, [2, 253]], 'angriff-b-2': [1.04, -40, [2, 258]], 'angriff-b-3': [1.04, -25, [70, 88]], 'angriff-b-4': [1.04, 0, [28, 400], 0.48], 'angriff-b-5': [1.04, -16, [80, 200]],
        'treffer-1': [1.055, 70], 'treffer-2': [1.055, 10],
        'tod-1': [1.087, 0], 'tod-2': [1.087, -5], 'tod-3': [1.087, -25], 'tod-4': [1.087, -40], 'tod-5': [1.087, -45],
      },
      qs: [
        { k: 'schuss', stil: 'hminigun', n: 10, i: 2, v: 5, z: 0.9, d: 0.0132, c: '255,215,90', m: [['gewehr', [6, 45]]], hol: { gewehr: 0.03 }, los: { gewehr: 0.06 }, stoss: { gewehr: 24 } },
        { k: 'rakete', stil: 'hschildraketen', n: 3, i: 5, v: 7, z: 0.9, d: 0.044, c: '255,215,90', m: [['gewehr', [20, 78]]], hol: { gewehr: 0.05 }, los: { gewehr: 0.1 }, stoss: { gewehr: 34 } },
      ],
    },
    5: {
      name: 'runenspinne', gross: 0.98, hoch: 534, breit: 900, mitte: 500, schritt: 34, hub: 34,
      auge: [['kopf', [168, 186], 46, '90,235,225']],
      teile: [
        { n: 'steg4', b: 'bein-oben', an: 'rumpf', g: [685, 309], p: [28, 119], k: 1.05, r: -0.5, fern: 2 },
        { n: 'steg3', b: 'bein-oben', an: 'rumpf', g: [640, 319], p: [28, 119], k: 1.05, r: -0.53, fern: 2 },
        { n: 'steg2', b: 'bein-oben', an: 'rumpf', g: [537, 334], p: [28, 119], k: 1.05, r: -0.36, fern: 2 },
        { n: 'steg1', b: 'bein-oben', an: 'rumpf', g: [432, 334], p: [28, 119], k: 1.05, r: 0.38, fern: 2 },
        { n: 'bein6', b: 'bein-oben', an: 'rumpf', g: [270, 225], p: [30, 24], k: 1, r: 0.3, fern: 2, bein: 0, knie: [240, 316], fuss: [215, 502] },
        { n: 'bein6u', b: 'bein-unten', g: [240, 316], p: [35, 17], k: 0.93, r: 0.06, fern: 2 },
        { n: 'huefte4', b: 'bein-oben', an: 'rumpf', g: [685, 309], p: [28, 119], k: 1.2, r: 0.82, fern: 1 },
        { n: 'bein4', b: 'bein-oben', an: 'rumpf', g: [775, 229], p: [30, 24], k: 1.12, r: -0.6, fern: 1, bein: 0.5, knie: [836, 321], fuss: [890, 514] },
        { n: 'bein4u', b: 'bein-unten', g: [836, 321], p: [35, 17], k: 1.02, r: -0.35, fern: 1 },
        { n: 'huefte5', b: 'bein-oben', an: 'rumpf', g: [235, 320], p: [28, 119], k: 1.05, r: -0.5, fern: 1 },
        { n: 'bein5', b: 'bein-oben', an: 'rumpf', g: [185, 232], p: [30, 24], k: 1.04, r: 0.42, bein: 0.5, knie: [143, 321], fuss: [80, 511] },
        { n: 'bein5u', b: 'bein-unten', g: [143, 321], p: [35, 17], r: 0.24 },
        { n: 'strahler', b: 'strahler', an: 'rumpf', g: [285, 272], p: [285, 26], atmet: 0.02 },
        { n: 'tuch', b: 'tuch', an: 'rumpf', g: [302, 250], p: [44, 10] },
        { n: 'huefte3', b: 'bein-oben', an: 'rumpf', g: [640, 319], p: [28, 119], k: 1.05, r: 0.6 },
        { n: 'huefte2', b: 'bein-oben', an: 'rumpf', g: [537, 334], p: [28, 119], k: 1.13, r: 0.32 },
        { n: 'huefte1', b: 'bein-oben', an: 'rumpf', g: [432, 334], p: [28, 119], k: 1.12, r: -0.3 },
        { n: 'rumpf', b: 'rumpf', g: [470, 240], p: [294, 232] },
        { n: 'ring', b: 'ring', an: 'rumpf', g: [465, 66], p: [176, 67], k: 1.155 },
        { n: 'bein3', b: 'bein-oben', an: 'rumpf', g: [697, 236], p: [30, 24], k: 1.12, r: -0.51, bein: 0, knie: [747, 330], fuss: [775, 529] },
        { n: 'bein3u', b: 'bein-unten', g: [747, 330], p: [35, 17], k: 1.02, r: -0.216 },
        { n: 'bein2', b: 'bein-oben', an: 'rumpf', g: [573, 232], p: [30, 24], k: 1.12, r: -0.29, bein: 0.5, knie: [601, 334], fuss: [620, 535] },
        { n: 'bein2u', b: 'bein-unten', g: [601, 334], p: [35, 17], k: 1.03, r: -0.17 },
        { n: 'bein1', b: 'bein-oben', an: 'rumpf', g: [400, 232], p: [30, 24], k: 1.12, r: 0.26, bein: 0, knie: [371, 334], fuss: [355, 535] },
        { n: 'bein1u', b: 'bein-unten', g: [371, 334], p: [35, 17], k: 1.03 },
        { n: 'kopf', b: 'kopf', an: 'rumpf', g: [289, 182], p: [157, 48] },
      ],
      bruell: { strahler: 0.25, rumpf: 0.06 },
      // Gemalte Haltungen (Grafik 1, 30.12.2026), schon auf eine Größe und auf den Fußpunkt gesetzt
      fuss: [370, 387],
      posen: { 'stehen-1': [1, 0], 'stehen-2': [1, 0], 'stehen-3': [1, 0], 'stehen-4': [1, 0], 'angriff-a-3': [1, 0, [138, 303]], 'angriff-a-4': [1, 0], 'angriff-a-5': [1, 0], 'angriff-b-1': [1, 0, [320, 225]], 'angriff-b-3': [1, 0, [280, 168]], 'angriff-b-4': [1, 0], 'angriff-b-5': [1, 0, [75, 271], 0.1], 'treffer-1': [1, 0], 'treffer-2': [1, 0], 'tod-1': [1, 0], 'tod-2': [1, 0], 'tod-3': [1, 0], 'tod-4': [1, 0], 'tod-5': [1, 0] },
      qs: [
        { k: 'laser', stil: 'hpulslaser', n: 3, i: 4, v: 5, z: 0.9, d: 0.015, c: '90,235,225', m: [['strahler', [6, 294]]], hol: { strahler: 0.08 }, los: { strahler: 0.1 }, stoss: { strahler: 20 } },
        { k: 'strahl', stil: 'hionenstrahl', n: 1, i: 1, v: 8, z: 0.8, d: 0.045, c: '90,235,225', m: [['strahler', [6, 294]]], hol: { strahler: 0.08 }, los: { strahler: 0.05 } }, // Harry 31.12. „komische Schuss Animationen“: auch der Dauerstrahl kommt aus dem gemalten Geschütz
      ],
    },
    6: {
      name: 'dampfross', gross: 1.02, hoch: 579, breit: 900, mitte: 500,
      auge: [['kopf', [157, 232], 62, '255,210,90']],
      teile: [
        { n: 'radH1', b: 'rad-klein', an: 'kessel', g: [203, 527], p: [50, 47], k: 0.95, fern: 2, rollt: 44 },
        { n: 'radH2', b: 'rad-gross', an: 'kessel', g: [480, 502], p: [86, 87], k: 0.82, fern: 2, rollt: 72 },
        { n: 'radH3', b: 'rad-gross', an: 'kessel', g: [690, 502], p: [86, 87], k: 0.82, fern: 2, rollt: 72 },
        { n: 'bohrerH', b: 'bohrer', an: 'kessel', g: [212, 452], p: [215, 60], k: 0.96, fern: 1 },
        { n: 'kessel', b: 'kessel', g: [500, 330], p: [378, 242], k: 1.1 },
        { n: 'schornstein', b: 'schornstein', an: 'kessel', g: [394, 165], p: [58, 165] },
        { n: 'rad3', b: 'rad-klein', an: 'kessel', g: [316, 533], p: [50, 47], rollt: 46 },
        { n: 'rad2', b: 'rad-gross', an: 'kessel', g: [610, 492], p: [86, 87], rollt: 86 },
        { n: 'rad1', b: 'rad-gross', an: 'kessel', g: [771, 492], p: [86, 87], rollt: 86 },
        { n: 'stange', b: 'kuppelstange', an: 'kessel', g: [628, 522], p: [164, 60], rollt: 86, kurbel: [18, 30] },
        { n: 'bohrer', b: 'bohrer', an: 'kessel', g: [297, 462], p: [215, 60] },
        { n: 'kanone', b: 'drehkanone', an: 'kessel', g: [666, 382], p: [260, 162] },
        { n: 'kopf', b: 'kopf', an: 'kessel', g: [305, 215], p: [215, 115] },
        { n: 'kiefer', b: 'unterkiefer', an: 'kopf', g: [289, 277], p: [205, 35] },
      ],
      bruell: { kiefer: -0.35, bohrer: 0.12, bohrerH: 0.12 },
      // Gemalte Haltungen (Grafik 1, 30.12.2026), schon auf eine Größe und auf den Fußpunkt gesetzt
      fuss: [370, 410],
      posen: { 'stehen-1': [1, 0], 'stehen-2': [1, 0], 'stehen-3': [1, 0], 'stehen-4': [1, 0], 'angriff-a-1': [1, 0, [316, 288]], 'angriff-a-2': [1, 0, [320, 312], 0.36], 'angriff-a-3': [1, 0, [320, 300], 0.31], 'angriff-a-4': [1, 0], 'angriff-a-5': [1, 0], 'angriff-b-1': [1.1, 0, [300, 150]], 'angriff-b-3': [1.1, 0, [258, 162]], 'angriff-b-4': [1, 0], 'angriff-b-5': [1, 0], 'treffer-1': [1, 0], 'treffer-2': [1, 0], 'tod-1': [1, 0], 'tod-2': [1, 0], 'tod-3': [1, 0], 'tod-4': [1, 0], 'tod-5': [1, 0] },
      qs: [
        { k: 'schuss', stil: 'hrevolverkanone', n: 10, i: 2, v: 5, z: 0.9, d: 0.0045, c: '255,215,90', m: [['kanone', [420, 300]]], hol: { kanone: 0.03 }, los: { kanone: 0.03, kiefer: -0.08 }, stoss: { kanone: 18 } },
        { k: 'cluster', stil: 'hstreubombe', n: 1, i: 1, v: 7, z: 1, d: 0.045, c: '255,160,70', m: [['schornstein', [390, 10]]], hol: { kiefer: -0.35, kopf: 0.08 }, los: { kiefer: 0.05 }, stoss: { kessel: -30 } },
      ],
    },
    7: {
      name: 'saegenaffe', gross: 1.3, hoch: 898, breit: 835, mitte: 440, schritt: 56, hub: 40, sprung: 1,
      auge: [['kopf', [160, 234], 32, '255,200,40'], ['kopf', [110, 243], 20, '255,200,40']],
      teile: [
        { n: 'saegeH', b: 'saegeblatt', an: 'armHu', g: [84, 619], p: [109, 108], k: 0.85, fern: 1 },
        { n: 'armH', b: 'oberarm', an: 'torso', g: [290, 360], p: [120, 100], k: 0.92, r: 0.51, fern: 1, bein: 0.5, knie: [243, 547], fuss: [80, 855] },
        { n: 'armHu', b: 'unterarm', g: [243, 547], p: [220, 36], k: 0.88, r: 0.125, fern: 1 },
        { n: 'beinH', b: 'oberschenkel', an: 'torso', g: [575, 560], p: [126, 49], k: 0.93, r: 0.27, fern: 2, bein: 0, knie: [528, 689], fuss: [505, 850] },
        { n: 'beinHu', b: 'unterschenkel', g: [528, 689], p: [108, 37], k: 0.88, fern: 1 },
        { n: 'motor', b: 'motor', an: 'torso', g: [505, 274], p: [183, 274] },
        { n: 'torso', b: 'torso', g: [420, 420], p: [222, 228], k: 1.38 },
        { n: 'beinV', b: 'oberschenkel', an: 'torso', g: [736, 541], p: [126, 49], bein: 0.5, knie: [722, 690], fuss: [710, 890] },
        { n: 'beinVu', b: 'unterschenkel', g: [722, 690], p: [108, 37] },
        { n: 'armVu', b: 'unterarm', g: [482, 521], p: [220, 36], k: 1.02, r: 0.12 },
        { n: 'saegeV', b: 'saegeblatt', an: 'armVu', g: [386, 670], p: [110, 108] },
        { n: 'halter', b: 'saegehalter', an: 'armVu', g: [390, 669], p: [44, 129] },
        { n: 'armV', b: 'oberarm', an: 'torso', g: [440, 310], p: [120, 100], k: 1.05, r: 0.07, bein: 0, knie: [482, 521], fuss: [285, 890] },
        { n: 'reifen', b: 'reifen', an: 'torso', g: [466, 301], p: [132, 133] },
        { n: 'kiefer', b: 'unterkiefer', an: 'kopf', g: [241, 294], p: [141, 16] },
        { n: 'kopf', b: 'kopf', an: 'torso', g: [262, 300], p: [182, 182] },
      ],
      bruell: { kiefer: -0.3, torso: 0.05 },
      qs: [
        // Harry 31.12.: „es ist ein Gorilla, warum springt der den Mech nicht an mit Raketenantrieb und haut drauf“. Gleicher Schaden wie vorher die Sägeblätter
        { k: 'hieb', sturz: 1, spitze: ['armVu', [285, 890]], n: 2, i: 1, v: 0, z: 1, d: 0.066, c: '255,200,90', spin: 3, m: [['motor', [600, 60]]] },
        { k: 'brand', stil: 'hflammenwerfer', n: 6, i: 2.5, v: 6, z: 0.9, d: 0.022, c: '255,150,60', m: [['kopf', [130, 330]]], hol: { kiefer: -0.35, kopf: 0.16, torso: 0.05 }, los: { kiefer: -0.25, kopf: -0.08 } },
      ],
    },
    8: {
      name: 'bunkerpanzer', gross: 0.88, hoch: 480, breit: 900, mitte: 490,
      auge: [['block', [262, 208], 34, '90,255,90'], ['block', [320, 207], 34, '90,255,90']],
      teile: [
        { n: 'ketteH', b: 'kette-hinten', an: 'block', g: [500, 380], p: [376, 95], fern: 1 },
        { n: 'sackH', b: 'sandsaecke', an: 'block', g: [200, 270], p: [93, 38], fern: 1 },
        { n: 'block', b: 'block', g: [480, 400], p: [416, 280] },
        { n: 'kuppel', b: 'kuppel', an: 'block', g: [498, 130], p: [161, 116] },
        { n: 'moerser1', b: 'moerser', an: 'kuppel', g: [410, 95], p: [120, 70], r: 0.3 },
        { n: 'moerser2', b: 'moerser', an: 'kuppel', g: [473, 95], p: [120, 70], r: 0.3 },
        { n: 'tuer', b: 'tuer', an: 'block', g: [667, 237], p: [105, 73] },
        { n: 'raeumschild', b: 'raeumschild', an: 'block', g: [250, 300], p: [254, 29] },
        { n: 'kette', b: 'kette', an: 'block', g: [500, 380], p: [376, 95] },
        { n: 'sack1', b: 'sandsaecke', an: 'block', g: [770, 266], p: [92, 38] },
        { n: 'sack2', b: 'sandsaecke', an: 'block', g: [472, 266], p: [92, 38] },
      ],
      bruell: { raeumschild: 0.18, moerser1: 0.2, moerser2: 0.2 },
      qs: [
        { k: 'granate', stil: 'hmoerserschwer', n: 2, i: 6, v: 5, z: 1, d: 0.045, c: '255,190,80', m: [['moerser1', [325, 22]], ['moerser2', [388, 22]]], hol: { moerser1: 0.14, moerser2: 0.14 }, los: { kuppel: 0.02, block: 0.02 }, stoss: { moerser1: 22, moerser2: 22 } },
        { k: 'rakete', stil: 'hraeumrakete', n: 3, i: 5, v: 7, z: 1, d: 0.03, c: '255,190,80', m: [['moerser1', [325, 22]], ['moerser2', [388, 22]]], hol: { kuppel: 0.02 }, los: { kuppel: -0.03, block: -0.02 }, stoss: { block: -30 } },
      ],
    },
    9: {
      name: 'riesenrohr', gross: 1.15, hoch: 662, breit: 900, mitte: 560, schwebt: 110,
      auge: [['kopf', [518, 260], 44, '220,240,255']],
      teile: [
        { n: 'bein3', b: 'bein-unten', an: 'sockel', g: [565, 464], p: [16, 42], k: 0.8, fern: 2, bein: 0.25, fuss: [640, 625] },
        { n: 'sockel', b: 'drehsockel', g: [576, 450], p: [150, 70] },
        { n: 'bein1u', b: 'bein-unten', g: [414, 458], p: [16, 42], spiegel: 1 },
        { n: 'bein2u', b: 'bein-unten', g: [738, 458], p: [16, 42] },
        { n: 'bein1', b: 'bein-oben', an: 'sockel', g: [471, 527], p: [137, 111], bein: 0, knie: [414, 458], fuss: [320, 640] },
        { n: 'bein2', b: 'bein-oben', an: 'sockel', g: [680, 527], p: [137, 111], spiegel: 1, bein: 0.5, knie: [738, 458], fuss: [832, 640] },
        { n: 'granate', b: 'granate', an: 'kran', g: [572, 100], p: [69, 22], r: 0.06 },
        { n: 'kran', b: 'kranarm', an: 'wagen', g: [726, 170], p: [187, 170], atmet: 0.02 },
        { n: 'wagen', b: 'oberwagen', an: 'sockel', g: [576, 385], p: [192, 243] },
        { n: 'rohr', b: 'rohr', an: 'wagen', g: [606, 251], p: [606, 89], achse: 0.055 },
        { n: 'wagenV', b: 'oberwagen-vorn', an: 'wagen', g: [576, 385], p: [192, 243] },
        { n: 'kopf', b: 'kopf', an: 'wagen', g: [598, 327], p: [98, 111] },
      ],
      bruell: { rohr: 0.08, kran: -0.1 },
      vor: 35, // steht etwas weiter links, sonst ragen Haltungen und Trümmer über den Bildrand
      qs: [
        { k: 'granate', stil: 'hriesengeschuetz', n: 1, i: 1, v: 8, z: 1.4, d: 0.09, c: '255,170,70', m: [['rohr', [22, 219]]], ziel: { rohr: -0.47, kran: -0.2, kopf: -0.1 }, stoss: { rohr: 70, wagen: 14 } },
        { k: 'schuss', stil: 'hzwillingsmg', n: 6, i: 2.5, v: 5, z: 0.9, d: 0.015, c: '255,215,90', m: [['rohr', [456, 179]], ['rohr', [418, 309]]], ziel: { rohr: -0.43, kopf: -0.1 }, stoss: { rohr: 9 } },
      ],
    },
    10: {
      name: 'pruefauge', gross: 1.4, hoch: 898, breit: 593, mitte: 430,
      auge: [['kamera1', [349, 66], 26, '255,40,40'], ['kamera2', [483, 150], 24, '255,40,40'], ['kamera3', [232, 182], 26, '255,40,40'], ['rumpf', [340, 404], 62, '255,150,40']],
      teile: [
        { n: 'hals3', b: 'hals', an: 'rumpf', g: [345, 285], p: [30, 200], k: 0.5, r: -0.47 },
        { n: 'kamera3', b: 'kamera', an: 'hals3', g: [306, 229], p: [120, 110], k: 0.97 },
        { n: 'armH', b: 'oberarm', an: 'rumpf', g: [285, 389], p: [55, 38], k: 0.92, r: 0.19 },
        { n: 'uarmH', b: 'unterarm', an: 'armH', g: [262, 516], p: [164, 32], k: 0.82, r: -0.23 },
        { n: 'laser', b: 'laserschneider', an: 'uarmH', g: [170, 538], p: [170, 60] },
        { n: 'gabel', b: 'radgabel', an: 'rumpf', g: [441, 621], p: [113, 15] },
        { n: 'rad', b: 'rad', an: 'gabel', g: [457, 788], p: [151, 115] },
        { n: 'felge', b: 'felge', an: 'gabel', g: [456, 788], p: [70, 70], sx: 0.743, rollt: 113 },
        { n: 'gabelV', b: 'gabel-vorn', an: 'gabel', g: [441, 621], p: [113, 15] },
        { n: 'nabe', b: 'scheibe', an: 'gabel', g: [471, 790], p: [28, 28], k: 0.75 },
        { n: 'rumpf', b: 'rumpf', g: [437, 610], p: [173, 404] },
        { n: 'hals1', b: 'hals', an: 'rumpf', g: [407, 229], p: [30, 200], k: 0.72, r: 0.06 },
        { n: 'kamera1', b: 'kamera', an: 'hals1', g: [424, 110], p: [120, 110] },
        { n: 'hals2', b: 'hals', an: 'rumpf', g: [487, 256], p: [30, 200], k: 0.55, r: 0.62 },
        { n: 'kamera2', b: 'kamera', an: 'hals2', g: [549, 186], p: [120, 110], k: 0.9 },
        { n: 'backeU', b: 'backe-unten', an: 'uarmV', g: [342, 604], p: [146, 27] },
        { n: 'armV', b: 'oberarm', an: 'rumpf', g: [535, 394], p: [55, 38], r: 0.195 },
        { n: 'uarmV', b: 'unterarm', an: 'armV', g: [505, 537], p: [164, 32], r: -0.36, k: 1.05 },
        { n: 'backeO', b: 'backe-oben', an: 'uarmV', g: [342, 604], p: [164, 52] },
        { n: 'gelenk', b: 'scheibe', an: 'uarmV', g: [345, 604], p: [28, 28], k: 1.3 },
      ],
      bruell: { kamera1: 0.2, kamera2: -0.15, kamera3: 0.2, backeO: 0.25, backeU: -0.25 },
      vor: 130, // steht etwas weiter links, sonst ragen Haltungen und Trümmer über den Bildrand
      // Gemalte Haltungen (Bögen von Grafik 2, 30.12.2026), schon auf eine Größe und auf den Fußpunkt gesetzt
      fuss: [335, 489],
      posen: { 'stehen-1': [1, 0], 'stehen-2': [1, 0], 'stehen-3': [1, 0], 'stehen-4': [1, 0], 'angriff-a-1': [1, 0, [196, 316]], 'angriff-b-1': [1, 0, [280, 267]], 'angriff-b-2': [1, 0, [252, 275]], 'angriff-b-3': [1, 0], 'angriff-b-4': [1, 0], 'angriff-b-5': [1, 0, [129, 314], 0.28], 'treffer-2': [1, 0], 'tod-1': [1, 0], 'tod-2': [1, 0], 'tod-3': [1, 0], 'tod-4': [1, 0], 'tod-5': [1, 0] },
      qs: [
        { k: 'laser', stil: 'hpraezisionslaser', n: 3, i: 4, v: 5, z: 0.9, d: 0.015, c: '255,70,60', m: [['laser', [6, 554]]], hol: { uarmH: 0.22, laser: -0.1 }, los: { uarmH: 0.1 } },
        { k: 'magma', stil: 'hplasmaladung', n: 1, i: 1, v: 7, z: 1, d: 0.045, c: '255,120,30', m: [['rumpf', [340, 404]]], hol: { rumpf: 0.07, armV: 0.25, backeO: 0.25, backeU: -0.25 }, los: { rumpf: -0.06 } },
      ],
    },
    11: {
      name: 'frostuhr', gross: 1.45, hoch: 892, breit: 900, mitte: 560, schwebt: 26,
      auge: [['kopf', [545, 102], 40, '110,215,255']],
      teile: [
        { n: 'platte2', b: 'panzerplatte', an: 'rumpf', g: [668, 142], p: [45, 38], k: 0.7, r: 1.1, fern: 2, atmet: 0.2 },
        { n: 'armH', b: 'oberarm', an: 'rumpf', g: [440, 296], p: [53, 44], k: 0.88, r: 0.16, fern: 1 },
        { n: 'kanone', b: 'frostkanone', an: 'armH', g: [427, 440], p: [427, 52], atmet: 0.015 },
        { n: 'schulterH', b: 'schulter', an: 'rumpf', g: [482, 268], p: [31, 185], k: 0.78, spiegel: 1, fern: 1 },
        { n: 'ring1', b: 'ring', an: 'kegel', g: [582, 662], p: [105, 41], atmet: 0.05 },
        { n: 'ring2', b: 'ring', an: 'kegel', g: [582, 726], p: [105, 41], k: 0.75, atmet: -0.06 },
        { n: 'ring3', b: 'ring', an: 'kegel', g: [582, 786], p: [105, 41], k: 0.48, atmet: 0.07 },
        { n: 'uarmV', b: 'unterarm', an: 'armV', g: [836, 410], p: [120, 62] },
        { n: 'armV', b: 'oberarm', an: 'rumpf', g: [745, 277], p: [53, 44], r: -0.55 },
        { n: 'rumpf', b: 'rumpf', g: [560, 400], p: [120, 254] },
        { n: 'kegel', b: 'kegel', an: 'rumpf', g: [578, 483], p: [104, 29], atmet: 0.03 },
        { n: 'ringV1', b: 'ring-vorn', an: 'ring1', g: [582, 662], p: [105, 41] },
        { n: 'ringV2', b: 'ring-vorn', an: 'ring2', g: [582, 726], p: [105, 41], k: 0.75 },
        { n: 'ringV3', b: 'ring-vorn', an: 'ring3', g: [582, 786], p: [105, 41], k: 0.48 },
        { n: 'taschenuhr', b: 'uhr', an: 'rumpf', g: [535, 331], p: [58, 68] },
        { n: 'kopf', b: 'kopf', an: 'rumpf', g: [574, 200], p: [98, 200] },
        { n: 'schulterV', b: 'schulter', an: 'rumpf', g: [730, 250], p: [74, 164] },
        { n: 'platte1', b: 'panzerplatte', an: 'rumpf', g: [717, 97], p: [45, 38], atmet: 0.14 },
        { n: 'platte3', b: 'panzerplatte', an: 'rumpf', g: [718, 436], p: [45, 38], r: 1.75, fern: 1, atmet: 0.16 },
      ],
      bruell: { armV: 0.3, uarmV: 0.6, kanone: 0.12, platte1: -0.6, platte3: 0.6 },
      vor: 35, // steht etwas weiter links, sonst ragen Haltungen und Trümmer über den Bildrand
      // Gemalte Haltungen (Bögen von Grafik 2, 30.12.2026), schon auf eine Größe und auf den Fußpunkt gesetzt
      fuss: [319, 550],
      posen: { 'stehen-1': [1, 0], 'stehen-4': [1, 0], 'angriff-a-2': [1, 0, [91, 266], 0.15], 'angriff-a-3': [1, 0, [85, 386], 0.42], 'angriff-a-4': [1, 0], 'angriff-a-5': [1, 0], 'angriff-b-1': [1, 0, [280, 301]], 'angriff-b-2': [1, 0, [268, 214]], 'angriff-b-4': [1, 0], 'treffer-1': [1, 0], 'treffer-2': [1, 0], 'tod-1': [1, 0], 'tod-2': [1, 0], 'tod-3': [1, 0], 'tod-4': [1, 0], 'tod-5': [1, 0] },
      qs: [
        { k: 'frost', stil: 'hrailgun', n: 1, i: 1, v: 6, z: 1.1, d: 0.045, c: '140,225,255', m: [['kanone', [18, 504]]], hol: { kanone: 0.07 }, los: { kanone: 0.1 }, stoss: { kanone: 30 } },
        { k: 'strahl', stil: 'hkaeltestrahl', n: 1, i: 1, v: 8, z: 0.8, d: 0.045, c: '140,225,255', m: [['taschenuhr', [535, 331]]], hol: { armV: -0.25, uarmV: 0.35, kopf: 0.06, platte1: -0.8, platte3: 0.8 }, los: { rumpf: -0.05 } },
      ],
    },
    12: {
      name: 'reaktorhueter', gross: 1.5, hoch: 888, breit: 674, mitte: 400, schritt: 70, hub: 46,
      auge: [['kopf', [335, 64], 55, '90,235,255'], ['torso', [372, 234], 85, '90,235,255']],
      teile: [
        { n: 'ruecken', b: 'ruecken', an: 'torso', g: [515, 175], p: [130, 150] },
        { n: 'schulterH', b: 'schulter', an: 'torso', g: [300, 180], p: [72, 60], k: 0.8, spiegel: 1, fern: 1 },
        { n: 'armH', b: 'oberarm', an: 'torso', g: [290, 190], p: [58, 37], r: -0.12, fern: 1 },
        { n: 'gewehrH', b: 'gewehr', an: 'uarmH', g: [172, 354], p: [158, 84], r: 0.04 },
        { n: 'uarmH', b: 'unterarm', an: 'armH', g: [297, 322], p: [193, 19], k: 0.75, r: 0.04, fern: 1 },
        { n: 'greifarm', b: 'greifarm', an: 'torso', g: [345, 385], p: [193, 24], r: -0.255, atmet: 0.09 },
        { n: 'beinH', b: 'oberschenkel', an: 'torso', g: [375, 445], p: [65, 39], r: 0.295, fern: 1, bein: 0.5, knie: [332, 603], fuss: [295, 860] },
        { n: 'beinHu', b: 'unterschenkel', g: [332, 603], p: [116, 37], fern: 1 },
        { n: 'torso', b: 'torso', g: [400, 440], p: [98, 343] },
        { n: 'kopf', b: 'kopf', an: 'torso', g: [395, 150], p: [103, 150] },
        { n: 'beinV', b: 'oberschenkel', an: 'torso', g: [478, 450], p: [65, 39], r: -0.29, bein: 0, knie: [530, 606], fuss: [490, 883] },
        { n: 'beinVu', b: 'unterschenkel', g: [530, 606], p: [116, 37], k: 1.08 },
        { n: 'werkzeug', b: 'werkzeugarm', an: 'torso', g: [520, 385], p: [241, 21], r: -0.39, atmet: 0.09 },
        { n: 'armV', b: 'oberarm', an: 'torso', g: [560, 185], p: [58, 37], r: -0.709 },
        { n: 'gewehrV', b: 'gewehr', an: 'uarmV', g: [530, 395], p: [158, 84], k: 0.9, r: -0.45 },
        { n: 'uarmV', b: 'unterarm', an: 'armV', g: [640, 292], p: [193, 19], k: 0.9, r: -0.485 },
        { n: 'schulterV', b: 'schulter', an: 'torso', g: [552, 182], p: [72, 60] },
      ],
      bruell: { armV: 0.35, uarmV: 0.4, armH: 0.25, greifarm: 0.5, werkzeug: 0.4 },
      vor: 35, // steht etwas weiter links, sonst ragen Haltungen und Trümmer über den Bildrand
      // Gemalte Haltungen (Bögen von Grafik 2, 30.12.2026), schon auf eine Größe und auf den Fußpunkt gesetzt
      fuss: [266, 462],
      posen: { 'stehen-1': [1, 0], 'stehen-2': [1, 0], 'stehen-3': [1, 0], 'stehen-4': [1, 0], 'angriff-a-1': [1, 0, [157, 104]], 'angriff-a-2': [1, 0, [70, 219], 0.25], 'angriff-a-3': [1, 0, [82, 231], 0.32], 'angriff-a-4': [1, 0], 'angriff-a-5': [1, 0], 'angriff-b-1': [1, 0, [270, 165]], 'angriff-b-3': [1, 0, [280, 181]], 'angriff-b-5': [1, 0], 'treffer-1': [1, 0], 'treffer-2': [1, 0], 'tod-1': [1, 0], 'tod-2': [1, 0], 'tod-3': [1, 0], 'tod-4': [1, 0], 'tod-5': [1, 0] },
      qs: [
        { k: 'laser', stil: 'hplasmakugel', n: 6, i: 2.5, v: 5, z: 0.9, d: 0.015, c: '90,235,255', m: [['gewehrH', [14, 334]], ['gewehrV', [407, 442]]], hol: { armV: 0.1, uarmV: 0.4 }, los: { uarmV: 0.12, uarmH: 0.08 } },
        { k: 'strahl', stil: 'hteilchenstrahl', n: 1, i: 1, v: 8, z: 0.9, d: 0.09, c: '90,235,255', m: [['torso', [360, 234]]], hol: { torso: 0.07, armV: -0.3, armH: 0.35, greifarm: 0.4, werkzeug: 0.4 }, los: { torso: -0.06 } },
      ],
    },
  };
  // Kleine Gegner der Höhlen (Harry 28.12.2026: „passt“ zu allen zwölf Bildern): 100 + Nummer der Höhle, Teile aus den abgenommenen Bildern geschnitten.
  // Sie ersetzen vor dem Wächter die Gegner der Oberwelt. Leben, Schaden, Tempo und Anzahl kommen unverändert aus js/kampf.js
  Object.assign(FIGUREN, {
    101: { // Knochenwicht
      name: 'knochenwicht', gross: 0.62, hoch: 893, breit: 634, mitte: 400, schritt: 34, hub: 26,
      auge: [['kopf', [310, 320], 80, '255,140,40']],
      teile: [
        { n: 'beinHu', b: 'fuss-h', g: [320, 775], p: [47, 8.5], k: 2, fern: 1 },
        { n: 'beinH', b: 'bein-h', g: [333, 702], p: [34.5, 16], k: 2, an: 'rumpf', fern: 1, bein: 0.5, knie: [320, 778], fuss: [300, 880] },
        { n: 'rohr', b: 'rohr', g: [277, 620], p: [138.5, 24], k: 2, an: 'rumpf', atmet: 0.03 },
        { n: 'arm', b: 'arm', g: [560, 535], p: [22, -2.5], k: 2, an: 'rumpf', schwingt: 0.14 },
        { n: 'rumpf', b: 'rumpf', g: [440, 690], p: [99, 121], k: 2 },
        { n: 'kopf', b: 'kopf', g: [370, 480], p: [95, 240], k: 2, an: 'rumpf' },
        { n: 'beinV', b: 'bein-v', g: [490, 703], p: [28, 18.5], k: 2, an: 'rumpf', bein: 0, knie: [482, 785], fuss: [488, 890] },
        { n: 'beinVu', b: 'fuss-v', g: [482, 785], p: [29, 9.5], k: 2 },
      ],
      qs: [
        { k: 'schuss', stil: 'hsturmgewehr', n: 3, i: 3, z: 0.65, d: 0.022, c: '255,190,90', m: [['rohr', [8, 640]]], stoss: { rohr: 26 } },
        { k: 'granate', stil: 'hwerfer40', n: 1, i: 1, z: 0.7, d: 0.066, c: '255,170,70', m: [['rohr', [8, 640]]], stoss: { rohr: 44 } },
      ],
    },
    102: { // Glutkarren
      name: 'glutfunke', gross: 0.5, hoch: 592, breit: 900, mitte: 460, schritt: 30, hub: 20,
      auge: [['rumpf', [172, 270], 70, '255,110,40'], ['rumpf', [450, 120], 190, '255,110,30']],
      teile: [
        { n: 'bein-fh', b: 'bein-fh', g: [615, 455], p: [29.5, -5.5], k: 2, an: 'rumpf', bein: 0.5, fuss: [620, 555] },
        { n: 'bein-fv', b: 'bein-fv', g: [108, 425], p: [54, 1.5], k: 2, an: 'rumpf', bein: 0, fuss: [65, 565] },
        { n: 'rohr', b: 'rohr', g: [60, 370], p: [30, 25], k: 2, an: 'rumpf' },
        { n: 'rumpf', b: 'rumpf', g: [450, 430], p: [223, 215], k: 2 },
        { n: 'feuer0', b: 'feuer0', g: [225, 140], p: [20.5, 29], k: 2, an: 'rumpf', flackert: 1.1 },
        { n: 'feuer1', b: 'feuer1', g: [330, 125], p: [27, 58.5], k: 2, an: 'rumpf', flackert: 1.47 },
        { n: 'feuer2', b: 'feuer2', g: [540, 118], p: [72, 59], k: 2, an: 'rumpf', flackert: 1.84 },
        { n: 'feuer3', b: 'feuer3', g: [665, 135], p: [19.5, 31.5], k: 2, an: 'rumpf', flackert: 2.21 },
        { n: 'bein-v', b: 'bein-v', g: [290, 425], p: [41, 1.5], k: 2, an: 'rumpf', bein: 0.25, fuss: [270, 590] },
        { n: 'bein-h', b: 'bein-h', g: [806, 425], p: [22, 2.5], k: 2, an: 'rumpf', bein: 0.75, fuss: [835, 580] },
      ],
      qs: [
        { k: 'schuss', stil: 'hflammenrohr', n: 4, i: 2.5, z: 0.7, d: 0.0165, c: '255,150,60', m: [['rohr', [8, 372]]], stoss: { rohr: 18 } },
        { k: 'granate', stil: 'hbrandgranate', n: 1, i: 1, z: 0.75, d: 0.045, c: '255,120,40', m: [['rohr', [8, 372]]], stoss: { rohr: 40 } },
      ],
    },
    103: { // Groschenbüchse
      name: 'groschengreifer', gross: 0.64, hoch: 896, breit: 819, mitte: 450, schritt: 32, hub: 26,
      auge: [['rumpf', [240, 322], 95, '90,235,225']],
      teile: [
        { n: 'beinHu', b: 'fuss-h', g: [322, 718], p: [77, 0], k: 2, fern: 1 },
        { n: 'beinH', b: 'bein-h', g: [290, 672], p: [39, 13], k: 2, an: 'rumpf', fern: 1, bein: 0.5, knie: [322, 718], fuss: [270, 862] },
        { n: 'rohr', b: 'rohr', g: [100, 575], p: [50, 30.5], k: 2, an: 'rumpf' },
        { n: 'rumpf', b: 'rumpf', g: [450, 600], p: [216, 300], k: 2 },
        { n: 'beinV', b: 'bein-v', g: [678, 612], p: [75, 23], k: 2, an: 'rumpf', bein: 0, knie: [643, 725], fuss: [600, 890] },
        { n: 'beinVu', b: 'fuss-v', g: [643, 725], p: [71.5, 6.5], k: 2 },
      ],
      qs: [
        { k: 'schuss', stil: 'hschrotkanone', n: 4, i: 2.5, z: 0.7, d: 0.0165, c: '255,215,90', m: [['rohr', [10, 582]]], stoss: { rohr: 22 } },
        { k: 'kugel', stil: 'hpanzergranate', n: 1, i: 1, z: 0.7, d: 0.066, c: '255,190,80', m: [['rohr', [10, 582]]], stoss: { rohr: 50 } },
      ],
    },
    104: { // Schildknirps
      name: 'schildknirps', gross: 0.62, hoch: 776, breit: 900, mitte: 500,
      auge: [['rumpf', [445, 117], 46, '200,240,255']],
      teile: [
        { n: 'rohr', b: 'rohr', g: [120, 365], p: [60, 34.5], k: 2, an: 'rumpf' },
        { n: 'rumpf', b: 'rumpf', g: [540, 700], p: [180, 350], k: 2 },
        { n: 'kette', b: 'kette', g: [540, 700], p: [178, 105], k: 2, takte: 5, glied: 36 },
        { n: 'zahnrad', b: 'zahnrad', g: [740, 577], p: [31.5, 31.5], k: 2, sx: 0.852, rollt: 60 },
        { n: 'laufrad', b: 'laufrad', g: [843, 680], p: [25.5, 25.5], k: 2, sx: 0.735, rollt: 50 },
      ],
      qs: [
        { k: 'schuss', stil: 'hsturmkanone', n: 5, i: 2, z: 0.65, d: 0.0132, c: '255,215,90', m: [['rohr', [8, 362]]], stoss: { rohr: 20 } },
        { k: 'rakete', stil: 'hpanzerabwehr', n: 2, i: 6, z: 0.6, d: 0.0225, c: '190,220,255', m: [['rohr', [8, 362]]], stoss: { rohr: 34 } },
      ],
    },
    105: { // Runenkrabbler
      name: 'runenkrabbler', gross: 0.5, hoch: 616, breit: 900, mitte: 460, schritt: 30, hub: 20,
      auge: [['rumpf', [180, 405], 50, '90,235,225'], ['rumpf', [552, 110], 120, '90,235,225']],
      teile: [
        { n: 'bein-1', b: 'bein-1', g: [308, 490], p: [27, -5], k: 2, an: 'rumpf', bein: 0.6, fuss: [295, 578] },
        { n: 'bein-2', b: 'bein-2', g: [546, 500], p: [16, -10], k: 2, an: 'rumpf', bein: 0.1, fuss: [548, 576] },
        { n: 'bein-3', b: 'bein-3', g: [180, 480], p: [43, -9], k: 2, an: 'rumpf', bein: 0.35, fuss: [145, 592] },
        { n: 'rohr', b: 'rohr', g: [80, 468], p: [40, 14], k: 2, an: 'rumpf' },
        { n: 'rumpf', b: 'rumpf', g: [500, 420], p: [243, 210], k: 2 },
        { n: 'bein-4', b: 'bein-4', g: [415, 462], p: [40.5, 0], k: 2, an: 'rumpf', bein: 0, fuss: [375, 614] },
        { n: 'bein-5', b: 'bein-5', g: [650, 462], p: [14, 0], k: 2, an: 'rumpf', bein: 0.5, fuss: [690, 614] },
        { n: 'bein-6', b: 'bein-6', g: [795, 462], p: [8.5, 4], k: 2, an: 'rumpf', bein: 0.25, fuss: [850, 592] },
      ],
      qs: [
        { k: 'laser', stil: 'hplasmagewehr', n: 4, i: 2.5, z: 0.65, d: 0.0165, c: '90,235,225', m: [['rohr', [8, 468]]], stoss: { rohr: 14 } },
        { k: 'ring', stil: 'hempring', n: 2, i: 6, z: 0.6, d: 0.0225, c: '90,235,225', m: [['rohr', [8, 468]]], stoss: { rohr: 24 } },
      ],
    },
    106: { // Bohrmade
      name: 'bohrmade', gross: 0.42, hoch: 450, breit: 900, mitte: 520, schritt: 18, hub: 12,
      auge: [['rumpf', [405, 185], 70, '255,200,70']],
      teile: [
        { n: 'bein-1', b: 'bein-1', g: [348, 375], p: [28, -5.5], k: 2, an: 'rumpf', bein: 0.5, fuss: [325, 430] },
        { n: 'bein-2', b: 'bein-2', g: [430, 380], p: [16, -7], k: 2, an: 'rumpf', bein: 0, fuss: [422, 424] },
        { n: 'bein-3', b: 'bein-3', g: [580, 375], p: [18, -5.5], k: 2, an: 'rumpf', bein: 0.5, fuss: [565, 420] },
        { n: 'bein-4', b: 'bein-4', g: [698, 375], p: [15, -6.5], k: 2, an: 'rumpf', bein: 0, fuss: [685, 418] },
        { n: 'rohr', b: 'rohr', g: [200, 350], p: [33, 22], k: 2, an: 'rumpf' },
        { n: 'rumpf', b: 'rumpf', g: [560, 330], p: [280, 165], k: 2 },
        { n: 'bohrer', b: 'bohrer', an: 'rumpf', g: [150, 200], p: [75, 58], k: 2, takte: 5, tempo: 0.55 },
        { n: 'bein-5', b: 'bein-5', g: [508, 345], p: [24, 7.5], k: 2, an: 'rumpf', bein: 0, fuss: [490, 450] },
        { n: 'bein-6', b: 'bein-6', g: [612, 342], p: [13, 7], k: 2, an: 'rumpf', bein: 0.5, fuss: [645, 448] },
        { n: 'bein-7', b: 'bein-7', g: [718, 348], p: [11, 7], k: 2, an: 'rumpf', bein: 0, fuss: [748, 437] },
        { n: 'bein-8', b: 'bein-8', g: [797, 365], p: [10.5, 7.5], k: 2, an: 'rumpf', bein: 0.5, fuss: [822, 427] },
      ],
      qs: [
        { k: 'granate', stil: 'hbunkerbrecher', n: 1, i: 1, z: 0.75, d: 0.045, c: '255,170,70', m: [['rohr', [142, 352]]], stoss: { rohr: 34 } },
        { k: 'schuss', stil: 'hdampfkanone', n: 4, i: 2.5, z: 0.65, d: 0.0165, c: '255,200,90', m: [['rohr', [142, 352]]], stoss: { rohr: 18 } },
      ],
    },
    107: { // Wutreifen
      name: 'raufbold', gross: 0.58, hoch: 838, breit: 900, mitte: 480,
      auge: [['kopf', [430, 405], 60, '255,210,60'], ['kopf', [328, 412], 40, '255,210,60']],
      teile: [
        { n: 'reifen', b: 'reifen', g: [484, 419], p: [210.5, 210.5], k: 2, rollt: 414 },
        { n: 'kopf', b: 'kopf', g: [484, 419], p: [242, 117.5], k: 2 },
      ],
      qs: [
        { k: 'schuss', stil: 'hbrandmunition', n: 4, i: 2.5, z: 0.7, d: 0.0165, c: '255,200,80', m: [['kopf', [8, 425]]], stoss: { kopf: 14 } },
        { k: 'rakete', stil: 'hwirbelrakete', n: 2, i: 6, z: 0.6, d: 0.0225, c: '255,120,60', m: [['kopf', [8, 425]]], stoss: { kopf: 26 } },
      ],
    },
    108: { // Betonbröckel
      name: 'betonbroeckel', gross: 0.68, hoch: 896, breit: 763, mitte: 460, schritt: 36, hub: 30,
      auge: [['rumpf', [335, 268], 70, '90,255,70']],
      teile: [
        { n: 'beinHu', b: 'fuss-h', g: [325, 683], p: [69.5, 24.5], k: 2, fern: 1 },
        { n: 'beinH', b: 'bein-h', g: [315, 590], p: [50.5, 1], k: 2, an: 'rumpf', fern: 1, bein: 0.5, knie: [325, 683], fuss: [320, 866] },
        { n: 'rohr', b: 'rohr', g: [100, 445], p: [50, 27.5], k: 2, an: 'rumpf' },
        { n: 'rumpf', b: 'rumpf', g: [460, 560], p: [166, 280], k: 2 },
        { n: 'beinVu', b: 'fuss-v', g: [616, 683], p: [68, 24.5], k: 2 },
        { n: 'beinV', b: 'bein-v', g: [678, 533], p: [92, 40.5], k: 2, an: 'rumpf', bein: 0, knie: [616, 683], fuss: [610, 890] },
      ],
      qs: [
        { k: 'kugel', stil: 'hhaubitze', n: 1, i: 1, z: 0.75, d: 0.045, c: '200,210,190', m: [['rohr', [10, 442]]], stoss: { rohr: 50 } },
        { k: 'granate', stil: 'hmoerser8', n: 2, i: 7, z: 0.7, d: 0.0225, c: '150,255,90', m: [['rohr', [10, 442]]], stoss: { rohr: 34 } },
      ],
    },
    109: { // Kugelschlepper
      name: 'kugelschlepper', gross: 0.56, hoch: 724, breit: 900, mitte: 480,
      auge: [['kopf', [186, 122], 46, '255,255,235']],
      teile: [
        { n: 'rad2', b: 'rad2', g: [312, 566], p: [76, 76], k: 1.58, sx: 0.827, rollt: 118 },
        { n: 'rohr', b: 'rohr', g: [90, 345], p: [45, 22.5], k: 2, an: 'rumpf' },
        { n: 'rad', b: 'rad', g: [612, 576], p: [76, 76], k: 2, sx: 0.827, rollt: 150 },
        { n: 'rumpf', b: 'rumpf', g: [450, 560], p: [192, 280], k: 2 },
        { n: 'kopf', b: 'kopf', g: [312, 170], p: [79, 65], k: 2, an: 'rumpf' },
      ],
      qs: [
        { k: 'rakete', stil: 'hbogenrakete', n: 2, i: 6, z: 0.6, d: 0.0225, c: '255,170,60', m: [['rohr', [10, 348]]], stoss: { rohr: 30 } },
        { k: 'kugel', stil: 'hsprengkopf9', n: 1, i: 1, z: 0.7, d: 0.045, c: '255,190,80', m: [['rohr', [10, 348]]], stoss: { rohr: 46 } },
      ],
    },
    110: { // Messkopter
      name: 'stempler', gross: 0.62, hoch: 802, breit: 900, mitte: 450, schwebt: 70,
      auge: [['rumpf', [162, 275], 55, '255,60,50']],
      teile: [
        { n: 'stempel', b: 'stempel', g: [450, 470], p: [105, -26], k: 2, an: 'rumpf', atmet: 0.05 },
        { n: 'rotor-l', b: 'rotor-l', g: [178, 37.5], p: [89.5, 89.5], k: 2, sy: 0.169, an: 'rumpf', rad: 26 },
        { n: 'rotor-r', b: 'rotor-r', g: [708, 33.5], p: [96, 96], k: 2, sy: 0.174, an: 'rumpf', rad: 26 },
        { n: 'rumpf', b: 'rumpf', g: [450, 300], p: [221, 150], k: 2 },
        { n: 'gewehr', b: 'gewehr', g: [237, 412], p: [118.5, 22], k: 2, an: 'rumpf' },
      ],
      qs: [
        { k: 'laser', stil: 'hlasergewehr', n: 4, i: 2.5, z: 0.65, d: 0.0165, c: '255,60,45', m: [['gewehr', [8, 475]]], stoss: { gewehr: 12 } },
        { k: 'strahl', stil: 'hlaserstrahl', n: 1, i: 1, z: 0.65, d: 0.045, c: '255,70,60', m: [['gewehr', [8, 475]]], stoss: { gewehr: 20 } },
      ],
    },
    111: { // Eiszeiger
      name: 'eiszeiger', gross: 0.26, hoch: 276, breit: 900, mitte: 470, schwebt: 150,
      auge: [['rumpf', [505, 130], 36, '90,220,255']],
      teile: [
        { n: 'gewehr', b: 'gewehr', g: [519, 204], p: [97.5, 7], k: 2, an: 'rumpf' },
        { n: 'rumpf', b: 'rumpf', g: [519, 128], p: [259.5, 64], k: 2 },
        { n: 'zahnrad', b: 'zahnrad', g: [519, 128], p: [31, 31], k: 2, an: 'rumpf', rad: 1.2 },
      ],
      qs: [
        { k: 'laser', stil: 'heisnadel', n: 4, i: 2.5, z: 0.6, d: 0.0165, c: '120,220,255', m: [['gewehr', [330, 230]]], stoss: { gewehr: 16 } },
        { k: 'frost', stil: 'heisflocke', n: 2, i: 7, z: 0.7, d: 0.0225, c: '150,225,255', m: [['gewehr', [330, 230]]], stoss: { gewehr: 26 } },
      ],
    },
    112: { // Chip-Wicht
      name: 'chipwicht', gross: 0.6, hoch: 870, breit: 900, mitte: 540, schwebt: 60,
      auge: [['rumpf', [485, 362], 85, '90,240,240'], ['schub', [567, 790], 70, '90,240,240']],
      teile: [
        { n: 'schub', b: 'schub', g: [567, 752], p: [29.5, -4], k: 2, an: 'rumpf', flackert: 1.9 },
        { n: 'rohr', b: 'rohr', g: [180, 400], p: [90, 37], k: 2, an: 'rumpf' },
        { n: 'rumpf', b: 'rumpf', g: [560, 360], p: [261, 180], k: 2 },
      ],
      qs: [
        { k: 'laser', stil: 'hteslagewehr', n: 4, i: 2.5, z: 0.7, d: 0.0165, c: '90,240,240', m: [['rohr', [25, 405]]], stoss: { rohr: 16 } },
        { k: 'blitz', stil: 'hkettenblitz', n: 2, i: 6, z: 0.6, d: 0.0225, c: '90,240,240', m: [['rohr', [43, 462]]], stoss: { rohr: 10 } },
      ],
    },
  });
  // Grundbewegung nach dem Namen des Bildes, damit eine neue Figur ohne eigene Bewegungen auskommt
  const ART = { kopf: { kopf: 1, atmet: 0.025 }, oberarm: { atmet: 0.03, schwingt: 0.12 }, unterarm: { atmet: 0.04 }, gewehr: { atmet: 0.012 }, schulter: { atmet: 0.015 }, saegeblatt: { rad: -9 }, zahnrad: { rad: 1 }, zahnraeder: { rad: 1 }, tuch: { atmet: 0.08 }, kamera: { atmet: 0.12 }, bohrer: { atmet: 0.01 } };
  const MECH = 469 / 0.75; // Höhe des Mechs in den Einheiten der Gegner
  const id = (n) => 'h' + n, zu = (a, b, x) => ((x = Math.max(0, Math.min(1, (x - a) / (b - a)))), x * x * (3 - 2 * x));
  const mal = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const verkettet = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], ...mal(a, b[4], b[5])];
  // Drehung um eine Stelle der Vorlage, danach Verschiebung
  const um = (w, [x, y], dx = 0, dy = 0) => { const c = Math.cos(w), s = Math.sin(w); return [c, s, -s, c, x - c * x + s * y + dx, y - s * x - c * y + dy]; };
  // Ein Knie: Fuß gibt das Ziel vor, heraus kommen die Drehungen von Oberschenkel und Unterschenkel
  function knie(h, k, a, z) {
    const sinn = (k[0] - h[0]) * (a[1] - h[1]) > (k[1] - h[1]) * (a[0] - h[0]) ? -1 : 1; // beugt sich so, wie es gemalt ist
    const l1 = Math.hypot(k[0] - h[0], k[1] - h[1]), l2 = Math.hypot(a[0] - k[0], a[1] - k[1]);
    const d = Math.max(Math.abs(l1 - l2) + 1, Math.min((l1 + l2) * 0.998, Math.hypot(z[0] - h[0], z[1] - h[1])));
    const w = Math.atan2(z[1] - h[1], z[0] - h[0]) + sinn * Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    const K = [h[0] + Math.cos(w) * l1, h[1] + Math.sin(w) * l1], W = Math.atan2(z[1] - h[1], z[0] - h[0]);
    const Z = [h[0] + Math.cos(W) * d, h[1] + Math.sin(W) * d];
    const o = w - Math.atan2(k[1] - h[1], k[0] - h[0]);
    return [o, Math.atan2(Z[1] - K[1], Z[0] - K[0]) - Math.atan2(a[1] - k[1], a[0] - k[0]) - o];
  }
  // Fuß im Schritt: 60 % fest am Boden, 40 % schwingt er vor (wie bei den übrigen Gegnern)
  function fuss(takt, weit, hub) {
    const u = ((takt % 1) + 1) % 1;
    if (u < 0.6) return [-weit + (2 * weit * u) / 0.6, 0];
    const v = (u - 0.6) / 0.4;
    return [weit - 2 * weit * zu(0, 1, v), -hub * Math.sin(Math.PI * v)];
  }
  const NIX = {};
  // Wächter 7 und 8 leben über ihre Gelenke (Harrys „passt“, 29.12.2026). 3 und 9 seit 30.12.2026 auch: die Bildwechsel beim Schießen fand er komisch. Die übrigen haben echte Bewegungsbilder.
  // wiegt: wie stark der Körper mitgeht (Fahrzeuge wenig, sonst heben die Räder ab), hebt: Punkte, die er in die Knie geht, regt: { Teil: Drehung in Ruhe }, los: Kippen beim Schuss (+ = nach hinten), gegen: Räder und Ketten, die stehen bleiben, während der Aufbau federt
  const REGUNG = {
    2: { wiegt: 0.8, hebt: 30, los: 0.16, regt: { kopf: 0.08, armH: 0.14, uarmH: 0.15, hammer: 0.06, armV: 0.06, kanone: 0.05, schornstein: 0.05, schornsteinH: 0.05 } },
    3: { wiegt: 0.7, hebt: 10, los: 0.09, regt: { kopf: 0.07, arm: 0.05, obenA: 0.09, untenA: -0.09, rohr1: 0.02, rohr2: 0.02 } },
    9: { wiegt: 0.3, hebt: 26, los: 0.16, regt: { rohr: 0.03, kopf: 0.06, kran: 0.07, granate: 0.05 } },
    7: { wiegt: 0.8, hebt: 30, regt: { kopf: 0.06, kiefer: -0.09 } },
    8: { wiegt: 0.8, hebt: 9, gegen: ['ketteH', 'kette'], regt: { kuppel: 0.025, moerser1: 0.07, moerser2: 0.07, raeumschild: 0.07 } },
  };
  // T: eigene Uhr in Takten, hol, los, dro: Ausholen, Schuss und Drohgebärde (0 bis 1, geglättet in schritt). Takte wie in leben()
  function regung(n, T, hol, los, dro) {
    const R = REGUNG[n], ruhe = 1 - 0.6 * hol;
    return {
      kipp: R.wiegt * (ruhe * (0.036 * Math.sin(T * 0.05) + 0.02 * Math.sin(T * 0.117 + 1)) + 0.07 * hol + (R.los ?? -0.1) * los - 0.07 * dro), // + = weg vom Mech
      tief: (R.hebt || 0) * (0.5 - 0.5 * Math.cos(T * 0.137) + 1.2 * hol + 0.8 * los + 1.5 * dro), // nur nach unten: die Beine sind fast gestreckt gemalt
      teil: (q, i) => (R.regt[q] || 0) * 1.4 * ruhe * Math.sin(T * (i % 2 ? 0.137 : 0.105) + i * 1.7),
      steht: (q) => R.gegen?.includes(q),
    };
  }
  let warten = 0;
  // Gemalte Haltungen (posen): welches Bild wann. Zeiten in Takten zu 70 ms
  // Geschossen wird nur in Haltungen, deren Lauf nach unten auf den Mech zeigt; die waagerechten passten nicht zur Schussbahn
  const ABLAUF = {
    4: {
      ruhe: [['stehen-1', 22], ['stehen-2', 13], ['stehen-1', 20], ['stehen-3', 16], ['stehen-1', 22], ['stehen-4', 14]], geht: 'stehen-4', wach: 'stehen-2',
      laden: { a: 'angriff-a-1', b: 'angriff-b-1' }, feuer: { a: ['stehen-4'], b: ['angriff-b-4'] },
      nach: { a: [['stehen-4', 4], ['angriff-a-5', 7]], b: [['angriff-b-4', 4], ['angriff-b-3', 5], ['angriff-b-5', 7]] }, zuck: [['treffer-1', 3], ['treffer-2', 6]],
    },
    5: {
      ruhe: [['stehen-1', 20], ['stehen-3', 14], ['stehen-1', 14], ['stehen-4', 16], ['stehen-2', 12]], geht: 'stehen-4', wach: 'stehen-2',
      laden: { a: 'angriff-a-3', b: 'angriff-b-1' }, feuer: { a: ['angriff-b-5'], b: ['angriff-b-3'] },
      nach: { a: [['angriff-b-5', 6], ['angriff-a-4', 5], ['angriff-a-5', 6]], b: [['angriff-b-3', 12], ['angriff-b-4', 7], ['angriff-b-5', 5]] }, zuck: [['treffer-1', 4], ['treffer-2', 6]],
    },
    6: {
      ruhe: [['stehen-1', 18], ['stehen-2', 12], ['stehen-1', 14], ['stehen-4', 16]], geht: 'stehen-1', wach: 'stehen-3',
      laden: { a: 'angriff-a-1', b: 'angriff-b-1' }, feuer: { a: ['angriff-a-2', 'angriff-a-3'], b: ['angriff-b-3'] },
      nach: { a: [['angriff-a-3', 6], ['angriff-a-4', 4], ['angriff-a-5', 7]], b: [['angriff-b-3', 6], ['angriff-b-4', 6], ['angriff-b-5', 6]] }, zuck: [['treffer-1', 4], ['treffer-2', 6]],
    },
    10: {
      ruhe: [['stehen-1', 14], ['stehen-3', 11], ['stehen-4', 15], ['stehen-2', 9]], geht: 'stehen-3', wach: 'stehen-2',
      laden: { a: 'angriff-a-1', b: 'angriff-b-1' }, feuer: { a: ['angriff-b-5'], b: ['angriff-b-2'] },
      nach: { a: [['angriff-b-5', 6], ['angriff-b-4', 5], ['stehen-4', 5]], b: [['angriff-b-2', 6], ['angriff-b-3', 4], ['angriff-b-4', 5], ['stehen-2', 5]] }, zuck: [['angriff-b-4', 3], ['treffer-2', 6]],
    },
    11: {
      ruhe: [['stehen-1', 32], ['stehen-4', 26]], geht: 'stehen-1', wach: 'stehen-4',
      laden: { a: 'angriff-a-2', b: 'angriff-b-1' }, feuer: { a: ['angriff-a-3'], b: ['angriff-b-2'] },
      nach: { a: [['angriff-a-3', 6], ['angriff-a-4', 6], ['angriff-a-5', 7]], b: [['angriff-b-2', 13], ['angriff-b-4', 7], ['angriff-a-5', 6]] }, zuck: [['treffer-1', 4], ['treffer-2', 7]],
    },
    12: {
      ruhe: [['stehen-1', 24], ['stehen-2', 14], ['stehen-3', 20], ['stehen-2', 10]], geht: 'stehen-2', wach: 'stehen-4',
      laden: { a: 'angriff-a-1', b: 'angriff-b-1' }, feuer: { a: ['angriff-a-2', 'angriff-a-3'], b: ['angriff-b-3'] },
      nach: { a: [['angriff-a-3', 6], ['angriff-a-4', 5], ['angriff-a-5', 7]], b: [['angriff-b-3', 14], ['angriff-b-5', 8]] }, zuck: [['treffer-1', 4], ['treffer-2', 6]],
    },
  };
  const NEIG = 0.22; // Flieger neigen sich zum Mech: die gemalten Läufe sind waagerecht
  // Harry 31.12.: Wächter 4, 5, 12 fliegen in eigens gemalten Flughaltungen (Grafik 1): flug-1..3 schweben, 4/5 Schuss, 6 Treffer
  for (const [n, fuss, k, a, b, hoch] of [[4, [620, 1045], 0.49, [245, 230], [262, 358], 110], [5, [726, 595], 0.5, [175, 318], [410, 155], 250], [12, [819, 1250], 0.375, [185, 272], [375, 328], 110]]) {
    const F = FIGUREN[n];
    F.luft = hoch;
    for (let i = 1; i <= 6; i++) F.posen['flug-' + i] = [k, 0, i === 5 ? b : a, i === 4 || i === 5 ? NEIG : 0, fuss];
    const ruhe = [['flug-1', 16], ['flug-2', 16], ['flug-3', 16], ['flug-2', 16]]; // langsam: „zu hektisch“
    ABLAUF[n] = { ruhe, geht: 'flug-1', wach: 'flug-1', laden: { a: 'flug-1', b: 'flug-1' }, feuer: { a: ['flug-4'], b: ['flug-5'] },
      nach: { a: [['flug-4', 4], ['flug-1', 8]], b: [['flug-5', 6], ['flug-1', 8]] }, zuck: [['flug-6', 6]] };
  }
  // Harry 31.12. „ruckelt“: die Bildwechsel im Stand waren eine Diashow. Ein Ruhebild (Schweben und Atmen macht der Code),
  // je Angriff nur Ausholen und Schuss. Abgenommene Wächter bleiben wie sie sind
  { // Wächter 10: Stand 2 hat Harry abgenommen (31.12. „passt“), so bleibt er
    const A = ABLAUF[10], r = A.ruhe[0][0];
    FIGUREN[10].ruhig = 1;
    Object.assign(A, { ruhe: [[r, 20]], geht: r, wach: r, zuck: [[r, 1]] });
    A.laden.a = A.laden.b = 'angriff-a-1'; A.feuer.a = A.feuer.b = ['angriff-b-5'];
    for (const x in A.feuer) A.nach[x] = [[A.feuer[x].at(-1), 5]];
  }
  // Wächter 5, 10 bis 12: ruhige Bilder (Grafik 2, 31.12.), Rumpf deckungsgleich. a-3/b-3 zielen, 4 Schuss, 5 Rückstoß, 6 senken (5 hat nur 3 und 4)
  for (const [n, k, fuss, mA, mB, bis = 6] of [[5, 0.5, [726, 595], [194, 370], [175, 355], 4], [11, 1, undefined, [81, 185], [50, 274]], [12, 0.375, [819, 1250], [211, 326], [772, 367]]]) {
    const F = FIGUREN[n], fliegt = n === 5 || n === 12, r = fliegt ? 'schweb-1' : 'stehen-1', an = (name, m, neig = 0) => (F.posen[name] = [k, 0, m, neig, fuss]);
    F.posen = {}; F.ruhig = 1; an('stehen-1'); an(r);
    for (const [x, m] of [['a', mA], ['b', mB]]) for (let i = 3; i <= bis; i++) an(x + '-' + i, i === 4 ? m : undefined, i === 4 && fliegt ? NEIG : 0);
    for (let i = 1; i <= 5; i++) an('tod-' + i);
    ABLAUF[n] = { ruhe: [[r, 20]], geht: r, wach: r, laden: { a: 'a-3', b: 'b-3' }, feuer: { a: ['a-4'], b: ['b-4'] },
      nach: bis === 4 ? { a: [['a-4', 5]], b: [['b-4', 5]] } : { a: [['a-4', 4], ['a-5', 3], ['a-6', 3]], b: [['b-4', 4], ['b-5', 3], ['b-6', 3]] }, zuck: [[r, 1]] };
  }
  // Flieger kippen nur zum Schuss nach vorn, sonst stehen sie gerade
  const kipp = (F, f) => F.ruhig && f.lebt ? NEIG * (f.lebt.neig || 0) : NEIG;
  const STURZ = [['tod-1', 5], ['tod-2', 8], ['tod-3', 8], ['tod-4', 12], ['tod-5', 0]], AUFPRALL = 21;
  const ausListe = (L, t) => { for (const [n, d] of L) if (!d || (t -= d) < 0) return n; };
  // Harry 31.12.: auch die gemalten Wächter mit Beinen fliegen (luft = Höhe in Einheiten der Figur)
  const lift = (F, f) => (F.luft || 0) * mass(F) * (window.EFFEKTE === 'aus' ? 1 : 1 + 0.12 * Math.sin(f.t * 0.12));
  function posenSchritt(f, dt) {
    const p = (f.fig ||= { n: 'stehen-1', seit: 9, ruhe: 0, pause: 0 }), A = ABLAUF[f.hw], x = 'abc'[(f.wi || 0) % (A.feuer.c ? 3 : 2)]; // Wächter 7 hat drei Angriffe
    p.seit += dt; p.ruhe += dt; p.pause -= dt;
    let z;
    if (f.q) {
      p.war = x; p.nach = undefined; p.zuckt = undefined;
      z = A.feuer[x][Math.max(0, (f.q.i || 0) - 1) % A.feuer[x].length];
    } else {
      if (p.war) (p.nach = A.nach[p.war]), (p.uhr = 0), (p.war = undefined);
      if (p.nach && !(z = ausListe(p.nach, (p.uhr += dt * (ladung(f) ? 2 : 1))))) p.nach = undefined;
      if (!z && f.krit && p.pause <= 0) (p.zuckt = 0), (p.pause = 70); // kritischer Treffer, höchstens alle 5 s
      f.krit = 0;
      if (!z && ladung(f)) (z = A.laden[x]), (p.zuckt = undefined);
      if (!z && p.zuckt !== undefined && !(z = ausListe(A.zuck, (p.zuckt += dt)))) p.zuckt = undefined;
      z ||= f.x > f.stop + 30 && !FIGUREN[f.hw].luft ? A.geht : f.br > 0.15 ? A.wach : ausListe(A.ruhe, p.ruhe % A.ruhe.reduce((n, q) => n + q[1], 0));
    }
    if (window.EFFEKTE === 'aus') z = FIGUREN[f.hw].ruhig ? A.wach : FIGUREN[f.hw].posen['flug-1'] ? 'flug-1' : 'stehen-1';
    if (z !== p.n) (p.n = z), (p.seit = 0); // harter Schnitt, die Feder federt ihn ab: beim Überblenden sähe man zwei Figuren
  }
  // Stelle im Bild einer Haltung, in Gegner-Einheiten ab Fuß
  const posenOrt = (F, n, [x, y]) => { const [k, dx, , , fuss = F.fuss] = F.posen[n], m = 2 * mass(F); return [((x - fuss[0]) * k + dx) * m, (y - fuss[1]) * k * m]; };
  function posenBild(cx, F, n, a, ton) {
    const im = F.bilder['pose-' + n], [k, dx, , , fuss = F.fuss] = F.posen[n], m = 2 * mass(F);
    cx.save(); cx.globalAlpha *= a; cx.translate(dx * m, 0); cx.scale(k * m, k * m);
    cx.drawImage(ton ? gefaerbt(im, ton) : im, -fuss[0], -fuss[1]);
    cx.restore();
  }
  // Harry 31.12. „Animationen zu schlecht“: die gemalten Haltungen leben wie Wächter 1 (Atmen, Wiegen, Ausholen, Stoß, Drohen).
  // Alles um den Fußpunkt, damit er stehen bleibt. kipp: + = weg vom Mech; vor: Ausfallschritt zum Mech in Einheiten
  function posenRegung({ uhr, hol, los, dro }) {
    const S = Math.sin, ruhe = 1 - 0.6 * hol, a = S(uhr * 0.137);
    return {
      kipp: ruhe * (0.03 * S(uhr * 0.05) + 0.015 * S(uhr * 0.117 + 1)) + 0.08 * hol - 0.09 * los - 0.05 * dro,
      hoch: 1 + 0.016 * a - 0.06 * hol + 0.05 * los + 0.045 * dro, breit: 1 - 0.01 * a + 0.045 * hol - 0.035 * los + 0.02 * dro,
      vor: 16 * los,
    };
  }
  function posenMalen(cx, F, f, ton, ein, dunkel) {
    const p = f.fig || { n: 'stehen-1', seit: 9 }, still = window.EFFEKTE === 'aus', w = still || F.luft ? 0 : f.wk || 0, S = Math.sin, rk = still ? 0 : f.rk || 0;
    const feder = still || F.luft ? 0 : 0.03 * Math.exp(-p.seit * 0.5) * Math.cos(p.seit * 0.9);
    cx.save(); cx.globalAlpha = ein;
    cx.translate(9 * rk, F.schwebt ? 6 * S(f.t * 0.13) - 6 : -Math.abs(S(f.gg || 0)) * 12 * w); cx.rotate(0.02 * S(f.gg || 0) * w + 0.008 * rk);
    cx.scale(1 + feder * 0.6, 1 - feder);
    cx.translate(0, -lift(F, f));
    if (F.luft) cx.rotate(-kipp(F, f));
    else if (!still && f.lebt && f.hp > 0) { const R = posenRegung(f.lebt); cx.translate(-R.vor, 0); cx.rotate(R.kipp); cx.scale(R.breit, R.hoch); }
    posenBild(cx, F, p.n, 1, ton);
    if (dunkel > 0.02) posenBild(cx, F, p.n, dunkel, 'rgb(6,6,10)');
    cx.restore();
  }
  // Harry 31.12. (Hammer und Zähne wirklich benutzen): ausholen, hinfliegen, zuschlagen, zurück. f.stz läuft in Takten
  const HIEB = 16, STURZENDE = 34;
  function sturzWeg(f) {
    const t = f.stz, z = f.stzZiel;
    if (t === undefined || !z) return [0, 0];
    if (FIGUREN[f.hw].sprung) { const s = sprungStand(t, z); return [s.dx, s.dy]; }
    const sanft = (u) => u * u * (3 - 2 * u), hol = [70, -60];
    if (t < 8) { const u = sanft(t / 8); return [hol[0] * u, hol[1] * u]; }
    if (t < HIEB) { const u = ((t - 8) / (HIEB - 8)) ** 2; return [hol[0] + (z[0] - hol[0]) * u, hol[1] + (z[1] - hol[1]) * u - 90 * Math.sin(Math.PI * u)]; }
    const u = sanft(Math.max(0, Math.min(1, (t - HIEB - 4) / (STURZENDE - HIEB - 4))));
    return [z[0] * (1 - u), z[1] * (1 - u)];
  }
  // Raketensprung (Wächter 7): ducken, abheben, Fäuste hoch, zuschlagen, zurück, landen. Alles an den Gelenken, kein Bildwechsel.
  // Je Schlüsselbild: Takt, luft (0 Füße am Boden, 1 Glieder hängen an Hüfte und Schulter), tief (geht in die Knie), Drehungen je Teil,
  // für Arme und Beine [oben, unten]. Dazwischen weich
  const SPRUNG = { AB: 10, HIEB: 22, HALT: 27, AUF: 43, ENDE: 54 };
  const RUHE = { luft: 0, tief: 0, torso: 0, kopf: 0, kiefer: 0, armV: [0, 0], armH: [0, 0], beinV: [0, 0], beinH: [0, 0] };
  const BILDER = [
    [0, RUHE],
    [6, { ...RUHE, tief: 95, torso: 0.1, kopf: 0.12, kiefer: -0.1 }],
    [9, { ...RUHE, tief: 105, torso: 0.13, kopf: 0.14, kiefer: -0.2 }],
    [12, { luft: 1, tief: 0, torso: -0.12, kopf: 0.2, kiefer: -0.35, armV: [-0.55, 0.1], armH: [-0.4, 0.1], beinV: [-0.45, 0.35], beinH: [-0.3, 0.3] }],
    [17, { luft: 1, tief: 0, torso: 0.2, kopf: -0.05, kiefer: -0.4, armV: [2.75, 0.35], armH: [2.5, 0.35], beinV: [0.75, -1.1], beinH: [0.5, -0.8] }],
    [19.5, { luft: 1, tief: 0, torso: 0.26, kopf: -0.08, kiefer: -0.4, armV: [2.95, 0.45], armH: [2.7, 0.45], beinV: [0.85, -1.15], beinH: [0.6, -0.9] }],
    [22, { luft: 1, tief: 0, torso: -0.26, kopf: 0.12, kiefer: -0.15, armV: [1.05, -0.35], armH: [0.95, -0.35], beinV: [-0.35, 0.1], beinH: [-0.15, 0] }],
    [27, { luft: 1, tief: 0, torso: -0.2, kopf: 0.1, kiefer: -0.2, armV: [0.95, -0.3], armH: [0.85, -0.3], beinV: [-0.2, 0], beinH: [0, -0.1] }],
    [34, { luft: 1, tief: 0, torso: 0.14, kopf: -0.05, kiefer: -0.1, armV: [0.6, -0.1], armH: [0.35, 0], beinV: [0.35, -0.45], beinH: [0.2, -0.3] }],
    [43, { luft: 0.25, tief: 0, torso: 0.04, kopf: 0, kiefer: 0, armV: [0.1, 0], armH: [0.1, 0], beinV: [0.1, -0.1], beinH: [0.05, -0.05] }],
    [46, { ...RUHE, tief: 85, torso: -0.05, kopf: 0.08 }],
    [54, RUHE],
  ];
  // ziel: Weg in Einheiten der Figur, bis die Fäuste am Mech sind; schub 0..1: Raketenflamme
  function sprungStand(t, [zx, zy]) {
    const P = SPRUNG, sanft = (u) => u * u * (3 - 2 * u), S = Math.sin, k = Math.max(1, BILDER.findIndex(([x]) => x >= t) < 0 ? BILDER.length - 1 : BILDER.findIndex(([x]) => x >= t));
    const [ta, a] = BILDER[k - 1], [tb, b] = BILDER[k], w = tb === P.HIEB ? Math.min(1, Math.max(0, (t - ta) / (tb - ta))) ** 1.5 : sanft(Math.min(1, Math.max(0, (t - ta) / (tb - ta)))), z = {};
    for (const n in a) z[n] = Array.isArray(a[n]) ? a[n].map((v, i) => v + (b[n][i] - v) * w) : a[n] + (b[n] - a[n]) * w;
    if (t < P.AB) { const u = sanft(Math.min(1, t / 7)); (z.dx = 60 * u), (z.dy = 0), (z.schub = Math.max(0, (t - 5) / 5) * 0.45); }
    else if (t < P.HIEB) { const u = (t - P.AB) / (P.HIEB - P.AB), v = u ** 1.4; (z.dx = 60 + (zx - 60) * v), (z.dy = zy * v - 330 * S(Math.PI * u ** 0.8)), (z.schub = 1); }
    else if (t < P.HALT) { const q = t - P.HIEB, f = Math.exp(-q / 1.7) * S(q * 1.8); (z.dx = zx + 40 * f), (z.dy = zy - 14 * f), (z.torso += 0.08 * f), (z.schub = 0.5); }
    else { const u = Math.min(1, (t - P.HALT) / (P.AUF - P.HALT)), v = sanft(u); (z.dx = zx * (1 - v)), (z.dy = zy * (1 - v) - 210 * S(Math.PI * u)), (z.schub = u < 1 ? 0.35 + 0.5 * S(Math.PI * u) : 0); }
    return z;
  }
  // Haltung: je Teil eine Matrix, Vorlage nach Vorlage
  function haltung(f) {
    const F = FIGUREN[f.hw], W = F.qs[(f.wi || 0) % F.qs.length], M = {}, H = f.hz || NIX, t = f.t, w = f.wk, S = Math.sin, k = f.kx / 9, br = f.br || 0;
    const wipp = F.schwebt ? -F.schwebt * (1 + 0.45 * S(t * 0.3)) : F.schritt ? (0.5 - 0.5 * Math.cos(2 * f.gg)) * 9 * w + 3 * S(t * 0.5) * (1 - w) : 2.5 * S(t * 13) * w + 1.2 * S(t * 5);
    const L = f.lebt && REGUNG[f.hw] && regung(f.hw, f.lebt.uhr, f.lebt.hol, f.lebt.los, f.lebt.dro);
    const J = F.sprung && f.stz !== undefined && f.stzZiel && sprungStand(f.stz, f.stzZiel);
    let fest; // Rumpf ohne Regung: daran hängen Räder und Ketten
    for (const [i, q] of F.folge.entries()) {
      let a = (H[q.n] || 0) + (q.atmet || 0) * S(t * 0.42 + (q.fern ? 0.9 : 0)), dx = 0, dy = 0;
      if (q.schwingt) a += q.schwingt * S(f.gg + (q.fern ? Math.PI : 0)) * w;
      if (!q.an) { const [sx, sy] = sturzWeg(f); (a += 0.03 * S(f.gg) * w + 0.035 * k + br * 0.05 * S(t * 9)), (dx = 9 * k + sx), (dy = wipp + sy + (J ? J.tief : 0)); }
      if (J && q.bein === undefined) a += J[q.n] || 0;
      if (L && q.bein === undefined) {
        if (!q.an) (fest = um(a, q.g, dx, dy)), (a += L.kipp), (dy += L.tief);
        a += (f.lebt.z?.[q.n] || 0) + L.teil(q.n, i) + (q.an ? f.lebt.dro * (F.bruell?.[q.n] || 0) : 0); // der Rumpf droht über kipp, sonst reißt es die Füße mit
      }
      if (q.kopf) a += -0.05 * k + br * (0.16 + 0.05 * S(t * 11));
      if (q.rad) a = (f.dreh || 0) * q.rad;
      if (q.rollt) a = f.x / (q.rollt * mass(F) * 0.75);
      if (q.bein !== undefined && F.schwebt) { // fliegend hängen die Beine an der Hüfte und baumeln
        const h = mal(M[q.an] || um(0, [0, 0]), ...q.g), pendel = 0.14 + 0.06 * S(t * 0.4 + q.bein * 6);
        M[q.n] = um(pendel, q.g, h[0] - q.g[0], h[1] - q.g[1]);
        if (q.knie) M[q.n + 'u'] = verkettet(M[q.n], um(pendel, q.knie));
        continue;
      }
      if (q.bein !== undefined) {
        const [vx, vy] = fuss(f.gg / (2 * Math.PI) + q.bein, F.schritt * w, F.hub * w);
        const h = mal(M[q.an] || um(0, [0, 0]), ...q.g);
        if (q.knie) {
          const [o, u] = knie(h, [q.knie[0] + h[0] - q.g[0], q.knie[1] + h[1] - q.g[1]], [q.fuss[0] + h[0] - q.g[0], q.fuss[1] + h[1] - q.g[1]], [q.fuss[0] + vx, q.fuss[1] + vy]);
          const l = J ? J.luft : 0, [jo, ju] = J ? J[q.n] : [0, 0], T = J ? Math.atan2(M.torso[1], M.torso[0]) : 0; // im Sprung hängen Arme und Beine am Rumpf und drehen mit
          M[q.n] = um(o * (1 - l) + (jo + T) * l, q.g, h[0] - q.g[0], h[1] - q.g[1]);
          M[q.n + 'u'] = verkettet(M[q.n], um(u * (1 - l) + ju * l, q.knie));
        } else M[q.n] = um(Math.atan2(-vx + (L ? h[0] - q.g[0] : 0), q.fuss[1] - q.g[1]), q.g, h[0] - q.g[0], L ? vy : h[1] - q.g[1] + vy); // steifes Bein: der Fuß bleibt stehen, der Rumpf federt darüber
        continue;
      }
      if (M[q.n]) continue; // Unterschenkel: schon beim Oberschenkel gerechnet
      if (W?.stoss?.[q.n]) {
        const r = W.stoss[q.n] * (f.lebt?.rs?.[q.n] ?? f.rk ?? 0);
        if (W.ziel) (dx += r * Math.cos(a)), (dy += r * Math.sin(a)); // entlang des gesenkten Rohrs
        else dx += r;
      }
      if (q.kurbel) { const [x, y] = q.kurbel, c = Math.cos(a), s = S(a); (dx = x * c - y * s - x), (dy = x * s + y * c - y), (a = 0); }
      const d = um(a, q.g, dx, dy);
      if (q.flackert) { const y = 1 + 0.13 * S(t * 1.7 * q.flackert) + 0.09 * S(t * 3.1 * q.flackert + 1), x = 1 + 0.05 * S(t * 2.3 * q.flackert); d[0] *= x; d[3] *= y; d[4] = dx + q.g[0] * (1 - x); d[5] = dy + q.g[1] * (1 - y); }
      if (q.sy) (d[1] *= q.sy), (d[3] *= q.sy), (d[5] = q.g[1] - q.sy * (Math.sin(a) * q.g[0] + Math.cos(a) * q.g[1])); // Rotor: erst drehen, dann flacher
      if (q.sx) (d[0] *= q.sx), (d[2] *= q.sx), (d[4] = q.g[0] - q.sx * (Math.cos(a) * q.g[0] - Math.sin(a) * q.g[1])); // schräg gesehenes Rad: erst drehen, dann schmaler
      M[q.n] = q.an ? verkettet(L?.steht(q.n) ? fest : M[q.an], d) : d;
    }
    return M;
  }
  const mass = (F) => (F.gross * MECH * (F.klein || 1)) / F.hoch;
  const ladung = (f) => (!f.q && f.an && f.cd < 10 ? 1 - f.cd / 10 : 0);
  const farbe = new Map();
  function gefaerbt(im, c) {
    let e = farbe.get(im);
    if (!e) farbe.set(im, (e = {}));
    if (!e[c]) {
      const l = (e[c] = document.createElement('canvas'));
      l.width = im.naturalWidth || im.width; l.height = im.naturalHeight || im.height;
      const g = l.getContext('2d');
      g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = c; g.fillRect(0, 0, l.width, l.height);
    }
    return e[c];
  }
  const TON = { 3: 'rgba(120,220,255,.24)', 5: 'rgba(110,220,40,.24)', 7: 'rgba(166,224,255,.36)', 10: 'rgba(255,110,20,.2)' }; // schwächer als bei kleinen Gegnern, sonst verschwindet die Malerei
  const ok = (i) => i && i.complete && i.naturalWidth;
  const namen = (q) => (q.takte ? Array.from({ length: q.takte }, (_, i) => q.b + '-' + i) : [q.b]);
  // Bild eines Teils: Kette und Bohrer blättern durch ihre Bilder
  function blatt(F, q, f) {
    if (!q.takte) return F.bilder[q.b];
    const u = q.glied ? -f.x / (q.glied * mass(F) * 0.75) : f.t * q.tempo;
    return F.bilder[q.b + '-' + (Math.floor(u * q.takte) % q.takte + q.takte) % q.takte];
  }
  function laden(n) {
    const F = FIGUREN[n];
    if (F && !F.bilder) {
      F.bilder = {};
      F.teile = F.teile.map((q) => ({ ...ART[q.b], ...q }));
      F.folge = []; // Eltern zuerst, gemalt wird in der Reihenfolge der Liste
      for (let rest = F.teile, da = new Set(); rest.length; ) {
        const jetzt = rest.filter((q) => (!q.an || da.has(q.an)) && (!q.n.endsWith('u') || da.has(q.n)));
        if (!jetzt.length) throw new Error('Eltern-Teil fehlt: ' + rest.map((q) => q.n));
        for (const q of jetzt) F.folge.push(q), da.add(q.n), q.knie && da.add(q.n + 'u');
        rest = rest.filter((q) => !jetzt.includes(q));
      }
      for (const n in F.posen) F.bilder['pose-' + n] = Object.assign(new Image(), { src: `waechter/${F.name}/pose-${n}.webp` });
      if (!F.posen) for (const q of F.teile) for (const b of namen(q)) F.bilder[b] ||= Object.assign(new Image(), { src: `waechter/${F.name}/${b}.webp` });
      if (F.arm) for (const n of ['schweben', 'ausholen', 'stoss', 'offen', 'funken', 'zurueck']) F.bilder['flug-' + n] = Object.assign(new Image(), { src: `waechter/${F.name}/flug-${n}.webp` });
    }
    return F;
  }
  // Luftangriff des ersten Waechters (Harry 31.12.: die Greif-Animation mit Kette sah schlecht aus, neue Bilder): sechs gemalte
  // Ganzbilder mit Flammen und Funken. Takte: Stoss zum Mech (FLUG), zupacken (GRIFF), zurueckschweben (HEIM).
  // Die Uhr laeuft ab dem Abschuss (unsichtbares Geschoss, faust() in index.html), sein Treffer faellt auf j = FLUG
  const Q = 2.867, BILD = 6 / 7, FLUG = 9, GRIFF = 9, HEIM = 18, ENDE = FLUG + GRIFF + HEIM, HOL = 16 * BILD;
  // Bildpunkte in flug-*.webp (halbe Groesse der Vorlage; 1 Punkt = 2 * GROSS Einheiten): Sohle und Greiferrachen
  const GROSS = 0.92, SOHLE = [268, 564], RACHEN = [112, 405];
  const armZeigen = (F) => !!F.arm;
  // Bild und Versatz zum Filmbild j (j < 0: schwebt oder holt aus, hol = 0..1), ziel = Griffpunkt am Mech, alles in Einheiten
  // der Figur. Ohne Zeichnen, damit tests/waechter.test.mjs die Folge pruefen kann
  function flugStand(F, j, hol, ziel) {
    const sanft = (u) => u * u * (3 - 2 * u), aus = 34 * Q;
    // Harry 31.12. „Angriffe und Bewegungen zu steif“: er duckt sich und lehnt zurück, kippt in den Stoß, federt beim Zupacken
    // nach und kippt beim Rückflug nach hinten. dreh: Neigung in Bogenmaß um den Greifer (+ = weg vom Mech)
    if (!(j >= 0) || j >= ENDE) return { bild: hol > 0.05 ? 'ausholen' : 'schweben', dx: aus * sanft(hol), dy: 20 * Q * sanft(hol), dreh: 0.13 * sanft(hol) };
    const x = ziel[0] - (F.mitte + (RACHEN[0] - SOHLE[0]) * 2 * GROSS), y = ziel[1] - (F.hoch + (RACHEN[1] - SOHLE[1]) * 2 * GROSS);
    if (j < FLUG) { const u = j / FLUG; return { bild: 'stoss', dx: aus + (x - aus) * u ** 2, dy: 20 * Q * (1 - u) + y * u - 55 * Q * Math.sin(Math.PI * u), dreh: 0.13 - 0.35 * sanft(u) }; }
    if (j < FLUG + GRIFF) {
      const k = j - FLUG, feder = Math.exp(-k / 1.5) * Math.sin(k * 1.8), zittern = k >= 2 ? Math.sin(k * 9) : 0;
      return { bild: k < 2 ? 'offen' : 'funken', dx: x - 22 * Q * feder + 3 * Q * zittern, dy: y, dreh: -0.22 * Math.exp(-k / 3) + 0.03 * zittern };
    }
    const u = sanft((j - FLUG - GRIFF) / HEIM);
    return { bild: 'zurueck', dx: x * (1 - u), dy: y * (1 - u) - 45 * Q * Math.sin(Math.PI * u), dreh: (-0.22 * Math.exp(-GRIFF / 3)) * (1 - u) + 0.16 * Math.sin(Math.PI * u) };
  }
  // Anteil des ruhigen Schwebens (0..1): blendet auf dem Rückflug wieder ein, sonst spränge er am Ende
  const ruheAnteil = (j, hol) => { if (!(j >= 0)) return 1 - hol; const u = Math.max(0, Math.min(1, (j - FLUG - GRIFF) / HEIM)); return u * u * (3 - 2 * u); };
  // Zeichnet in den Einheiten der Figur; bild(name, x, y) malt das gefärbte Bild und gibt seine Größe zurück
  // Harry 29.12.2026 zu Stand 7: „ich hoffe der boss bewegt sich auch mehr im spiel“. Der gemalte Wächter lebt: er atmet,
  // wiegt sich, hebt Schultern und beide Arme, droht alle paar Sekunden, lehnt sich beim Ausholen zurück und wirft sich in
  // den Schuss. Das Bild wird dafür in Streifen verbogen, die Füße bleiben stehen. Maße in Bildpunkten der Vorlage.
  // bieg: so weit wandert der Kopf (+ = weg vom Mech), brust: Brustkorb weitet sich, li/re: vorderer/hinterer Arm hebt sich
  function leben(TM, j, hol, hit) {
    const a = Math.sin(TM * 0.137), st = j >= 0, ruhe = st ? 0.35 : 1 - 0.6 * hol;
    const dro = st || hol ? 0 : TM % 96 < 16 ? Math.sin(((TM % 96) / 16) * Math.PI) ** 2 : 0; // Drohgebärde alle 6,7 s
    const zug = st ? Math.max(0, 1 - j / 3) : hol; // Ausholen; löst sich im Schuss in drei Bildern
    const stoss = st ? Math.min(1, j / 3) * Math.exp(-j / 7) : 0, griff = st && j >= FLUG && j < FLUG + GRIFF ? 1 : 0;
    const k = j - ENDE, rast = k >= 0 ? Math.exp(-k / 3) * Math.cos(k * 1.7) : 0;
    return {
      bieg: ruhe * (8 * Math.sin(TM * 0.05) + 4 * Math.sin(TM * 0.117 + 1)) + 20 * zug - 30 * stoss - griff * (7 + 2.5 * Math.sin(j * 2.5)) - 18 * dro + 9 * rast + (hit > 0 ? 4 : 0),
      brust: 0.035 * a + 0.04 * dro,
      li: ruhe * 0.035 * Math.sin(TM * 0.137 - 0.7) + 0.05 * zug + 0.08 * dro - 0.03 * stoss,
      re: ruhe * 0.035 * Math.sin(TM * 0.137 + 1.4) + 0.08 * dro + 0.04 * stoss,
      sq: 1 - 0.012 * a - 0.035 * zug - 0.03 * dro,
    };
  }
  const brustkorb = (u) => Math.exp(-((u - 0.62) ** 2) / 0.03), armHub = (V, k) => 1 + (k < 0 ? V.li : V.re) * k * k;
  // Wohin ein Punkt der Vorlage durch das Verbiegen wandert (für Kette und Funken am Stumpf)
  function versatz(V, w, fy, x, y) {
    const u = Math.max(0, (fy - y) / fy);
    return [V.bieg * u ** 1.6 + (x - w / 2) * V.brust * brustkorb(u), (y - fy) * (armHub(V, (x - w / 2) / (w / 2)) - 1)];
  }
  let TAFEL = null;
  // im (Bild oder gefärbte Tafel) doppelt groß ab (x, y): erst waagrechte Streifen (Biegen, Atmen), dann senkrechte (Arme, Schultern)
  function verformt(cx, im, x, y, V, fy) {
    const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, R = 48, T = (TAFEL ||= document.createElement('canvas'));
    if (T.width !== w + 2 * R || T.height !== h) (T.width = w + 2 * R), (T.height = h);
    const g = T.getContext('2d');
    g.clearRect(0, 0, T.width, h);
    for (let a = 0; a < h; a += 3) { const u = Math.max(0, (fy - a - 1.5) / fy), b = 1 + V.brust * brustkorb(u); g.drawImage(im, 0, a, w, 3, R + V.bieg * u ** 1.6 + (w / 2) * (1 - b), a, w * b, 3); }
    for (let a = 0; a < T.width; a += 4) { const s = armHub(V, (a + 2 - R - w / 2) / (w / 2)); cx.drawImage(T, a, 0, 4, h, x + (a - R) * 2, y + fy * 2 * (1 - s), 8.4, h * 2 * s); }
  }
  function arm(cx, F, f, m, TM, KG, radial, bild) {
    let st = f.faust;
    if (st && (TM - st.ab) / BILD >= ENDE) st = f.faust = undefined;
    const j = st ? (TM - st.ab) / BILD : -1;
    // Ausholen: die letzten Takte vor dem Schuss (f.cd läuft ab, dann wartet f.q noch v Takte)
    const v = F.qs[(f.wi || 0) % F.qs.length].v || 0, hol = st || !f.an ? 0 : Math.max(0, Math.min(1, ((f.q ? HOL - v + f.q.t : HOL - v - f.cd) * 70) / 600));
    const ziel = st && [(st.x - f.x) / (KG * m) + F.mitte, F.hoch - 62 * Q + (F.schwebt || 0) * (1 + 0.45 * Math.sin(f.t * 0.3))];
    const S = flugStand(F, j, hol, ziel);
    f.aus = [S.dx * KG * m, S.dy * KG * m]; // Flugweg in Bühnenpunkten: Schattenring und Lebensbalken ziehen mit
    // in Ruhe schwebt er in einer weichen Acht und neigt sich mit
    const frei = ruheAnteil(j, hol), wx = frei * 14 * Q * Math.sin(TM * 0.055), wy = frei * 9 * Q * Math.sin(TM * 0.11);
    const gx = (RACHEN[0] - SOHLE[0]) * 2 * GROSS, gy = (RACHEN[1] - SOHLE[1]) * 2 * GROSS;
    cx.save(); cx.translate(F.mitte + S.dx + wx + gx, F.hoch + S.dy + wy + gy); cx.rotate(S.dreh + frei * 0.045 * Math.sin(TM * 0.055 + 0.8)); cx.translate(-gx, -gy); cx.scale(GROSS, GROSS);
    bild(S.bild, -SOHLE[0] * 2, -SOHLE[1] * 2, leben(TM, j, hol, f.hit), SOHLE[1]);
    cx.restore();
    if (S.bild === 'funken') { cx.save(); cx.globalCompositeOperation = 'lighter'; radial(ziel[0], ziel[1], (34 + Math.random() * 26) * Q, 'rgba(225,250,255,1)', 'rgba(60,180,255,0)', 0.55 + Math.random() * 0.35); cx.restore(); }
  }
  // Raketenantrieb am Rücken von Wächter 7, hinter dem Körper gemalt: die Flamme sitzt am Motor und dreht mit dem Rumpf
  function duesen(cx, f, M, radial, s) {
    cx.save(); cx.globalCompositeOperation = 'lighter';
    for (const [x, y, w] of [[668, 190, 1], [640, 285, 0.8]]) {
      const p = mal(M.torso, x, y), l = s * w * (1 + 0.16 * Math.sin(f.t * 5.3 + x) + 0.1 * Math.sin(f.t * 8.7));
      cx.save(); cx.translate(p[0], p[1]); cx.rotate(Math.atan2(M.torso[1], M.torso[0]) - 0.85); // Achse nach rechts unten
      for (const [b, h, c, d, a] of [[88, 330, '255,120,30', '255,60,10', 0.85], [58, 215, '255,205,110', '255,130,30', 0.95], [34, 120, '225,245,255', '120,190,255', 1]]) {
        cx.save(); cx.translate(0, h * 0.5 * l); cx.scale(b / 100, (h * l) / 100); radial(0, 0, 100, `rgba(${c},1)`, `rgba(${d},0)`, a * Math.min(1, s * 1.4)); cx.restore();
      }
      cx.restore();
    }
    cx.restore();
  }
  window.HWAECHTER = {
    FIGUREN, haltung, flugStand, ruheAnteil, leben, versatz, regung, REGUNG, posenRegung,
    laden,
    // Nummer der Figur, wenn alles geladen ist, sonst 0
    bereit: (n) => { const F = laden(n); return F && Object.values(F.bilder).every(ok) ? n : 0; },
    // Einträge für die Tabellen der Bühne; za = 'h' + Nummer, Bauart 3
    // sicht: so hoch ist das sichtbare Bild in Gegner-Einheiten. Im Querformat wird er kleiner statt oben abgeschnitten
    eintrag(n, sicht = Infinity) {
      const F = FIGUREN[n];
      F.klein = Math.min(1, sicht / (F.gross * MECH));
      const m = mass(F), h = F.hoch * m, b = F.breit * m;
      return { za: id(n), gd: { w: b, h, ox: -F.mitte * m, oy: -h, oben: (F.schwebt || F.luft || 0) * 1.45 * m, b: b * 0.42, x: 0, q: F.qs[0], qs: F.qs }, te: { e: [0, -h * 0.85], c: 0 }, bild: F.posen ? F.bilder['pose-stehen-1'] : F.bilder[F.teile.find((q) => !q.an && !q.takte && !q.n.endsWith('u')).b] };
    },
    weite: (f) => ((FIGUREN[f.hw].schritt || 60) * mass(FIGUREN[f.hw])) * 0.75,
    // Stelle eines Teils in Gegner-Einheiten ab Fuß; mit Zahlen wie bei allen Gegnern (Zielpunkt)
    punkt(f, teil, xy) {
      const F = FIGUREN[f.hw], m = mass(F);
      if (typeof teil === 'number') return [teil, xy];
      if (F.posen) { const n = f.fig?.n || 'stehen-1'; const o = posenOrt(F, n, F.posen[n][2] || [80, 163]); // die Mündung geht mit der Bewegung aus posenRegung mit, sonst startet der Schuss neben dem Rohr
        const R = !F.luft && f.lebt && window.EFFEKTE !== 'aus' ? posenRegung(f.lebt) : { kipp: F.luft ? -kipp(F, f) : 0, hoch: 1, breit: 1, vor: 0 }, x = o[0] * R.breit, y = o[1] * R.hoch, c = Math.cos(R.kipp), sn = Math.sin(R.kipp);
        return [x * c - y * sn - R.vor + 9 * (f.rk || 0), x * sn + y * c - lift(F, f) + (F.schwebt && window.EFFEKTE !== 'aus' ? 6 * Math.sin(f.t * 0.13) - 6 : 0)]; }
      const p = mal(haltung(f)[teil], ...xy);
      return [(p[0] - F.mitte) * m, (p[1] - F.hoch) * m];
    },
    figur: (n) => FIGUREN[n],
    // Sturzangriff beginnen: der Weg ist so lang, dass die Waffenspitze genau am Ziel ankommt (Bühnenpunkte)
    sturzStart(f, X, Y, KG) {
      const F = FIGUREN[f.hw], [teil, xy] = F.qs[(f.wi || 0) % F.qs.length].spitze;
      f.stz = undefined;
      const hz = f.hz; // gemessen wird in Ruhestellung, da zeigt die Waffe nach vorn
      f.hz = {};
      if (F.sprung) (f.stz = SPRUNG.HIEB), (f.stzZiel = [0, 0]); // hier zählt die Faust in der Schlaghaltung
      const p = this.punkt(f, teil, xy), m = mass(F) * KG;
      f.hz = hz;
      f.stzZiel = [(X - f.x - p[0] * KG) / m, (Y - f.y - p[1] * KG) / m];
      f.stz = 0;
    },
    hieb: (f) => (FIGUREN[f.hw].sprung ? SPRUNG.HIEB : HIEB), sturzEnde: (f) => (FIGUREN[f.hw].sprung ? SPRUNG.ENDE : STURZENDE),
    sprungStand, SPRUNG,
    // Rauch aus dem Raketenantrieb: Stelle in Gegner-Einheiten, nur solange er schiebt
    rauch(f) { return FIGUREN[f.hw].sprung && f.stz !== undefined && sprungStand(f.stz, f.stzZiel).schub > 0.5 && this.punkt(f, 'torso', [790, 330]); },
    schuss(f) {
      f.rk = 1;
      const w = FIGUREN[f.hw].qs[(f.wi || 0) % FIGUREN[f.hw].qs.length];
      if (w.ziel && f.lebt) (f.lebt.rs ||= {}), w.m.forEach(([n]) => (f.lebt.rs[n] = 1)); // alle Rohre der Waffe feuern gleichzeitig
    },
    // Neigung des Laufs nach unten (Bogenmaß), 0 ohne gemalte Haltung
    lauf(f) {
      const F = FIGUREN[f.hw], w = F?.qs[(f.wi || 0) % F.qs.length];
      if (!w?.ziel || !f.lebt) return F?.posen?.[f.fig?.n]?.[3] || 0;
      const n = w.m[0][0], M = haltung(f)[n];
      return Math.max(0, -Math.atan2(M[1], M[0]) - (F.teile.find((q) => q.n === n).achse || 0));
    },
    // Sturz aus gemalten Bildern statt Zerfallen: ein Eintrag für die Trümmer der Bühne
    sturz: (f) => ({ fall: f.hw, hoch: lift(FIGUREN[f.hw], f), wurf: 1, x: f.x, y: f.y, a: window.EFFEKTE === 'aus' ? 60 : 0, T: 90, L: 24 }),
    AUFPRALL,
    sturzMalen(cx, t) {
      const F = FIGUREN[t.fall], n = ausListe(STURZ, t.a);
      if (t.hoch) cx.translate(0, -t.hoch * Math.max(0, 1 - t.a / AUFPRALL)); // fällt aus der Luft
      posenBild(cx, F, n, 1);
    },
    // Gangart wie bei den übrigen Gegnern: 0 läuft, 1 rollt oder kettet, 2 schwebt
    gang: (n) => { const F = FIGUREN[n]; return F.schwebt || F.luft ? 2 : F.schritt ? 0 : 1; },
    // Bilder der kleinen Gegner, erst beim Öffnen der Höhle; fertig, wenn alle da sind oder eines fehlt
    vorladen: (n) => { const F = laden(n); return Promise.all(F ? Object.values(F.bilder).map((b) => b.decode().catch(() => {})) : []); },
    // Der Wächter tritt aus dem Dunkel der Höhle, nicht vom Bildrand. So lange wartet der Kampf (js/main.js), Leben und Schaden bleiben gleich
    auftritt(f, stop) {
      stop -= FIGUREN[f.hw].vor || 0;
      f.stop = stop;
      warten = performance.now();
      if (window.EFFEKTE === 'aus') return void ((f.x = stop), (f.da = 1), (f.dk = 0), (f.ein = 1));
      f.x = stop + 560; f.v = 26; f.ein = 0;
      warten = performance.now() + 1900;
    },
    wartet: () => performance.now() < warten,
    bis: () => warten,
    // Auftritt: kommt schwarz aus dem Dunkel, nur die Augen leuchten; am Platz brüllt er einmal. gebruell() macht Staub und Steine
    schritt(f, dt, gebruell) {
      const F = FIGUREN[f.hw], w = F.qs[(f.wi || 0) % F.qs.length], hz = (f.hz ||= {}), aus = f.stz !== undefined ? +(f.stz < HIEB - 4) : f.q ? +(f.q.i === 0 && !f.q.hieb) : ladung(f);
      f.aus = f.stz === undefined ? undefined : sturzWeg(f).map((v) => v * mass(F) * 0.75); // Schatten und Lebensbalken ziehen mit
      const fern = Math.max(0, Math.min(1, (f.x - f.stop - 40) / 420));
      f.dk = f.hw > 100 ? 0 : Math.min(f.dk ?? 1, fern); // kleine Gegner kommen ohne Auftritt
      if (!f.da && fern < 0.05) (f.da = 1), (f.br = 1), (f.cd = Math.max(f.cd, f.tw ? f.tw.bis - f.tw.uhr : 24)), gebruell?.(f);
      f.ein = Math.min(1, (f.ein ?? 1) + dt / 14);
      f.br = Math.max(0, (f.br || 0) - dt / 26);
      if (f.faust) f.cd = Math.max(f.cd, HOL); // erst wenn der Arm wieder dran ist, holt er neu aus
      f.rk = (f.rk || 0) * Math.pow(0.8, dt);
      if (!F.sprung && f.stz >= HIEB - 4 && f.stz < HIEB + 4) f.rk = 1; // Schlag beginnt vorher, damit die Waffe bei HIEB am Mech ist
      if ((REGUNG[f.hw] || F.posen) && window.EFFEKTE !== 'aus') {
        const z = (f.lebt ||= { uhr: 0, hol: 0, los: 0, dro: 0 }), ruhig = !aus && !f.q && f.rk < 0.05 && !f.br && f.da, nah = (k, ziel, s) => (z[k] += (ziel - z[k]) * Math.min(1, dt * s));
        z.uhr += dt;
        if (w.ziel || z.z) { // Zielen: Feder ohne Überschwingen, läuft beim Wechsel der Waffe einfach weiter
          const an = f.q || (f.an && f.cd < 15) || f.rk > 0.12, v = (z.v ||= {});
          z.z ||= {};
          for (const q of F.teile) { const n = q.n; v[n] = (v[n] || 0) + dt * (0.16 * (((an && w.ziel?.[n]) || 0) - (z.z[n] || 0)) - 0.8 * (v[n] || 0)); z.z[n] = (z.z[n] || 0) + dt * v[n]; }
          for (const n in z.rs) z.rs[n] *= Math.pow(0.8, dt);
        }
        nah('hol', aus, 0.3); nah('los', f.rk, 0.5);
        if (F.ruhig) z.neig = (z.neig || 0) + ((f.q || aus > 0.05 ? 1 : 0) - (z.neig || 0)) * Math.min(1, dt * 0.45);
        nah('dro', ruhig && z.uhr % 96 > 74 ? 1 : 0, 0.11); // Drohgebärde alle 6,7 s, nie mitten im Angriff
      } else f.lebt = undefined;
      f.dreh = (f.dreh || 0) + dt * (0.03 + 0.35 * aus * (w.spin || 0));
      for (const q of F.teile) {
        const ziel = (w.hol?.[q.n] || 0) * aus + (w.los?.[q.n] || 0) * f.rk + (F.bruell?.[q.n] || 0) * f.br;
        hz[q.n] = (hz[q.n] || 0) + (ziel - (hz[q.n] || 0)) * Math.min(1, dt * (f.rk > 0.5 ? 0.8 : 0.3));
      }
      if (F.posen) posenSchritt(f, dt);
    },
    malen(cx, f, radial, TM, KG, klang) {
      if (FIGUREN[f.hw].posen) {
        const F = FIGUREN[f.hw], l = ladung(f), w = F.qs[(f.wi || 0) % F.qs.length];
        cx.save(); cx.translate(f.x, f.y);
        posenMalen(cx, F, f, f.stt > 0 && TON[f.st] ? TON[f.st] : f.hit > 0 ? 'rgba(255,236,204,.1)' : '', Math.max(0, ((f.ein ?? 1) - 0.35) / 0.65), Math.min(0.94, f.dk || 0));
        if (l) { const [x, y] = this.punkt(f, 'gewehr'); cx.globalCompositeOperation = 'lighter'; radial(x, y, 40 * l, `rgba(${w.c},1)`, `rgba(${w.c},0)`, 0.6 * l); }
        cx.restore(); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
        return;
      }
      const F = FIGUREN[f.hw], m = mass(F), M = haltung(f), dunkel = Math.min(0.94, f.dk || 0), l = ladung(f), ein = Math.max(0, ((f.ein ?? 1) - 0.35) / 0.65); // die Augen zuerst
      const ton = f.stt > 0 && TON[f.st] ? TON[f.st] : f.hit > 0 ? 'rgba(255,236,204,.1)' : '';
      cx.save(); cx.translate(f.x, f.y); cx.scale(m, m); cx.translate(-F.mitte, -F.hoch);
      if (armZeigen(F)) {
        const hoch = F.schwebt && window.EFFEKTE !== 'aus' ? F.schwebt * (1 + 0.45 * Math.sin(f.t * 0.3)) : F.schwebt || 0; // wie wipp in haltung()
        cx.translate(0, -hoch);
        arm(cx, F, f, m, TM, KG, radial, (n, x, y, V, fy) => {
          const im = F.bilder['flug-' + n], bx = im.naturalWidth * 2, by = im.naturalHeight * 2;
          cx.globalAlpha = ein;
          if (V && ein >= 1 && dunkel <= 0.02 && window.EFFEKTE !== 'aus') return void verformt(cx, ton ? gefaerbt(im, ton) : im, x, y, V, fy); // erst wenn er ganz da ist: durchscheinende Streifen zeigten Nähte
          cx.drawImage(ton ? gefaerbt(im, ton) : im, x, y, bx, by);
          if (dunkel > 0.02) (cx.globalAlpha = dunkel * ein), cx.drawImage(gefaerbt(im, 'rgb(6,6,10)'), x, y, bx, by);
          cx.globalAlpha = 1;
        });
        cx.restore(); cx.globalAlpha = 1;
        return;
      }
      const J = F.sprung && f.stz !== undefined && f.stzZiel && sprungStand(f.stz, f.stzZiel);
      if (J && J.schub > 0.02) duesen(cx, f, M, radial, J.schub * ein);
      for (const q of F.teile) {
        const im = blatt(F, q, f);
        cx.save(); cx.transform(...M[q.n]); cx.translate(...q.g); cx.rotate(q.r || 0); cx.scale((q.k || 1) * (q.spiegel ? -1 : 1), q.k || 1);
        cx.globalAlpha = ein;
        cx.drawImage(ton ? gefaerbt(im, ton) : im, -q.p[0], -q.p[1]);
        if (q.fern) cx.drawImage(gefaerbt(im, q.fern > 1 ? 'rgba(20,18,24,.45)' : 'rgba(8,8,14,.2)'), -q.p[0], -q.p[1]);
        if (dunkel > 0.02) (cx.globalAlpha = dunkel * ein), cx.drawImage(gefaerbt(im, 'rgb(6,6,10)'), -q.p[0], -q.p[1]), (cx.globalAlpha = 1);
        cx.restore();
      }
      cx.globalCompositeOperation = 'lighter';
      if (F.schwebt) for (const q of F.teile) if (q.fuss) { // Schubdüsen: daran sieht man, dass er fliegt
        const p = mal(M[q.knie ? q.n + 'u' : q.n], ...q.fuss), z = 1 + 0.18 * Math.sin(f.t * 2.3 + q.bein * 7);
        cx.save(); cx.translate(p[0], p[1] + 34); cx.scale(0.5, 1.5 * z);
        radial(0, 0, 58, 'rgba(255,235,180,1)', 'rgba(255,110,20,0)', 0.9 * ein * (1 - dunkel)); cx.restore();
      }
      for (const [teil, [x, y], r, c] of F.auge) {
        const p = mal(M[teil], x, y);
        radial(p[0], p[1], r * (1 + 0.8 * (f.br || 0) + 0.5 * dunkel), `rgba(${c},1)`, `rgba(${c},0)`, 0.3 + 0.08 * Math.sin(f.t * 0.9) + 0.5 * Math.max(dunkel, f.br || 0));
      }
      const w = F.qs[(f.wi || 0) % F.qs.length];
      if (l) for (const [teil, [x, y]] of w.m) { const p = mal(M[teil], x, y); radial(p[0], p[1], 75 * l, `rgba(${w.c},1)`, `rgba(${w.c},0)`, 0.75 * l); }
      cx.restore();
      cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    },
    // Zerfallen: jedes Teil fliegt von dort los, wo es gerade ist. Mitte, Drehung und Größe in Gegner-Einheiten ab Fuß
    truemmer(f) {
      if (FIGUREN[f.hw].posen) return [];
      const F = FIGUREN[f.hw], m = mass(F), M = haltung(f);
      return F.teile.map((q) => {
        const im = blatt(F, q, f), c = Math.cos(q.r || 0), s = Math.sin(q.r || 0), k = q.k || 1, x = (im.naturalWidth / 2 - q.p[0]) * k * (q.spiegel ? -1 : 1), y = (im.naturalHeight / 2 - q.p[1]) * k;
        const p = mal(M[q.n], q.g[0] + x * c - y * s, q.g[1] + x * s + y * c);
        return { im, x: (p[0] - F.mitte) * m, y: (p[1] - F.hoch) * m, r: Math.atan2(M[q.n][1], M[q.n][0]) + (q.r || 0), k: k * m };
      });
    },
  };
})();
