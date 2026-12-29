// Bewegte Story-Karten (Harry 28.12.: „nicht so starr“). Je Karte ein Eintrag: Ebenen und Effekte, alles in Bildpunkten von 756 x 1344.
// Ebenen liegen als <karte>-<ebene>.webp in bilder/geschichte/leben/. Fehlt eine, bleibt das normale Bild stehen.
const B = 756, H = 1344, TIEFE = { hinten: 0.25, riss: 0.3, ziel: 0.25, fest: 0.25, schuss: 0.25, gegner: 0.4, mitte: 0.6, vorne: 1 };
// „fest“, „ziel“ und „schuss“ liegen so tief wie der Boden: Der Mech rutscht nicht. „schuss“ blitzt, „ziel“ schwebt
// „gegner“ hat keine Datei: Portal, Gegner und Schlachtkreuzer kommen aus den Bildern der Kampf-Bühne und stehen zwischen hinten und mitte
const LAMPE = (x, y, r = 170) => ({ art: "licht", e: "hinten", x, y, r, farbe: "255,205,120", takt: "lampe", s: 0.38 });
const SCHEIN = (x, y, r, farbe, takt = "puls", s = 0.3) => ({ art: "licht", e: "hinten", x, y, r, farbe, takt, s });
const STAUB = (x, y, b, h, n = 18, farbe) => ({ art: "staub", e: "hinten", x, y, b, h, n, farbe });
const RISS = (x1, y1, x2, y2, farbe = "175,200,255") => ({ art: "riss", e: "hinten", von: [x1, y1], bis: [x2, y2], farbe });
const RAUCH = (x, y, r, farbe) => ({ art: "rauch", e: "hinten", x, y, r, farbe });
const FEUER = (x, y, r) => ({ art: "feuer", e: "hinten", x, y, r });
const SALVE = (x, y, r = 65, farbe = "255,190,90") => SCHEIN(x, y, r, farbe, "salve", 0.75);
const AUGE = (x, y, r = 30) => SCHEIN(x, y, r, "255,60,40", "puls", 0.7);
const GESICHT = (x, y, r, farbe = "110,215,255") => SCHEIN(x, y, r, farbe, "puls", 0.28);
const ASCHE = (n = 24) => ({ art: "asche", e: "hinten", x: 378, y: 450, b: 756, h: 900, n });
// Portal und Schlachtkreuzer liegen hier frei am Himmel oder hinten in der Gasse, deshalb braucht auch das keine Ebenen
const PORTAL = (za, x, y, h, gegner) => ({ art: "portal", e: "gegner", bild: `img/gegner3-z${za}.webp`, x, y, h, gegner: [{ ab: 3, fliegt: true, ...gegner }] });
// Karten ohne eigene Ebenen: Das normale Bild selbst fährt, darüber leben Licht, Feuer, Rauch und Staub. Kostet keine zusätzliche Datei.
const GANZ = (...fx) => ({ boden: 760, ebenen: ["hinten"], ganz: true, fx });
export const LEBEN = {
  // Startkarten des Einstiegs (Harry 28.12.: „Schöneres Animationen machen von Riss und mech und umgeben soll lebendiger wirken“)
  1: {
    boden: 640,
    ebenen: ["hinten", "riss", "mitte", "vorne"],
    fx: [
      { art: "wolken", e: "hinten", y: 330, h: 420, farbe: "58,44,92", tempo: 9, n: 7 },
      { art: "riss", e: "riss", von: [65, 600], bis: [688, 60], farbe: "70,235,255", geht: "auf" },
      { art: "spinnen", e: "gegner", bild: "../bilder/geschichte/leben/1-spinne.webp", b: 104, ab: 2.4, wege: [
        [[395, 285], [150, 560]], [[455, 250], [475, 420]], [[330, 350], [330, 560]], [[500, 210], [690, 470]], [[290, 400], [60, 660]],
      ] },
      { art: "licht", e: "mitte", x: 556, y: 505, r: 26, farbe: "255,210,120", takt: "blink", s: 0.5 },
      { art: "licht", e: "mitte", x: 466, y: 588, r: 22, farbe: "255,210,120", takt: "blink", s: 0.5 },
      { art: "licht", e: "mitte", x: 212, y: 636, r: 22, farbe: "255,210,120", takt: "blink", s: 0.5 },
      { art: "licht", e: "mitte", x: 570, y: 428, r: 16, farbe: "255,60,50", takt: "puls", s: 0.8 },
      { art: "wolken", e: "vorne", y: 900, h: 220, farbe: "50,62,92", tempo: 14, n: 6 },
      { art: "asche", e: "vorne", x: 378, y: 520, b: 756, h: 900, n: 22 },
    ],
  },
  2: {
    boden: 690,
    ebenen: ["hinten"],
    ganz: true, // ohne eigene Ebenen: das normale Bild selbst fährt, so passt es zur alten und zur neuen Fassung mit dem Vater
    fx: [
      { art: "licht", e: "hinten", x: 352, y: 520, r: 190, farbe: "255,200,110", takt: "lampe", s: 0.4 },
      { art: "licht", e: "hinten", x: 290, y: 60, r: 150, farbe: "110,220,255", takt: "puls", s: 0.22 },
      { art: "licht", e: "hinten", x: 510, y: 60, r: 150, farbe: "110,220,255", takt: "puls", s: 0.22 },
      { art: "staub", e: "hinten", x: 400, y: 120, b: 380, h: 200, n: 16, farbe: "150,230,255" },
      { art: "staub", e: "hinten", x: 378, y: 500, b: 480, h: 330, n: 16 },
    ],
  },
  3: {
    boden: 632,
    ebenen: ["hinten", "riss", "mitte", "vorne"],
    mech: { x: 378, y: 634, b: 404, ab: 0.5, dauer: 3.2, von: -640 },
    fx: [
      { art: "wolken", e: "hinten", y: 250, h: 330, farbe: "92,58,104", tempo: 11, n: 7 },
      { art: "riss", e: "riss", von: [65, 373], bis: [688, -167], farbe: "70,235,255" },
      { art: "staub", e: "mitte", x: 378, y: 560, b: 756, h: 260, n: 24, farbe: "255,190,140" },
      { art: "mech", e: "mitte" },
      { art: "asche", e: "vorne", x: 378, y: 420, b: 756, h: 800, n: 22 },
    ],
  },
  "z01-1": GANZ(RISS(309, 286, 470, 126), FEUER(383, 765, 100), STAUB(383, 620, 500, 330, 14, "255,190,110")),
  "z01-3": GANZ(LAMPE(376, 365), SCHEIN(206, 485, 85, "150,215,255", "schirm"), STAUB(378, 520, 480, 340)),
  "z02-1": GANZ(RISS(321, 332, 561, 69), STAUB(378, 480, 756, 700, 24, "255,240,200")),
  "z02-3": GANZ(SCHEIN(263, 130, 160, "110,220,255"), SCHEIN(504, 130, 160, "110,220,255"), LAMPE(344, 425, 130), STAUB(383, 130, 380, 220, 14, "150,230,255"), STAUB(378, 520, 480, 340, 14)),
  "z03-1": GANZ(RISS(302, 252, 573, 46), FEUER(328, 565, 60), FEUER(355, 672, 55), SCHEIN(252, 767, 80, "255,140,40"), STAUB(378, 560, 700, 500)),
  "z03-3": GANZ(LAMPE(378, 360), SCHEIN(218, 492, 90, "150,215,255", "schirm", 0.4), STAUB(378, 520, 480, 340)),
  "z04-1": GANZ(RISS(286, 332, 550, 57), STAUB(378, 560, 756, 700, 24, "255,235,190")),
  "z04-3": GANZ(LAMPE(280, 389, 140), RAUCH(302, 570, 13, "190,190,190"), STAUB(378, 520, 480, 340)),
  "z05-1": GANZ(RISS(241, 389, 362, 217), STAUB(378, 560, 700, 700, 26)),
  "z05-3": GANZ(SCHEIN(275, 325, 230, "205,110,255"), SCHEIN(80, 378, 130, "205,110,255"), LAMPE(554, 335, 120), STAUB(270, 520, 480, 420, 20, "225,170,255")),
  "z06-1": GANZ(RISS(183, 263, 389, 69), RAUCH(92, 110, 45), RAUCH(152, 540, 26, "170,170,175"), SCHEIN(653, 600, 80, "255,205,120", "lampe")),
  "z06-3": GANZ(LAMPE(527, 240, 200), STAUB(420, 480, 640, 620)),
  "z07-1": GANZ(RISS(195, 252, 389, 69), RAUCH(232, 415, 26, "170,170,175"), SCHEIN(676, 847, 34, "255,215,90", "blink", 0.6), STAUB(378, 480, 700, 700, 26)),
  "z07-3": GANZ(LAMPE(527, 240, 200), STAUB(420, 480, 640, 620)),
  "z08-3": GANZ(SCHEIN(229, 684, 220, "255,180,90", "lampe", 0.5), SCHEIN(229, 682, 34, "255,225,150", "schirm", 0.6), STAUB(300, 600, 560, 520, 16)),
  "z10-3": GANZ(LAMPE(527, 233, 200), SCHEIN(211, 513, 60, "255,50,40", "alarm", 0.8), STAUB(420, 480, 640, 620)),
  "z11-1": GANZ(RISS(57, 343, 687, 23, "185,120,255"), RISS(383, 650, 383, 200, "165,190,255"), SCHEIN(383, 600, 200, "170,200,255", "schirm", 0.45), SCHEIN(149, 515, 24, "255,70,40", "blink", 0.8), SCHEIN(618, 435, 28, "255,70,40", "blink", 0.8), STAUB(383, 600, 600, 600, 20, "190,170,255")),
  "schweissen-2": {
    boden: 800,
    ebenen: ["hinten", "mitte"],
    fx: [
      { art: "licht", e: "hinten", x: 540, y: 190, r: 230, farbe: "255,205,120", takt: "lampe", s: 0.35 },
      { art: "staub", e: "hinten", x: 540, y: 330, b: 330, h: 330, n: 22 },
      { art: "schweissen", e: "mitte", x: 375, y: 668, boden: 812 },
    ],
  },
  "z01-2": GANZ(RISS(267, 191, 458, 0), FEUER(286, 512, 45), AUGE(210, 344, 60), AUGE(305, 340, 60), PORTAL("01", 520, 228, 190, { aus: [690, 0, 258, 240], b: 74, von: 262, nach: [428, 232] }), SALVE(424, 468), STAUB(378, 560, 700, 500, 14, "255,190,110")),
  "z04-2": GANZ(RISS(265, 344, 575, 53), RAUCH(561, 305, 28), { art: "kreuzer", e: "gegner", bild: "s/kreuzer/z04.webp", y: 205, b: 250 }, FEUER(65, 639, 55), FEUER(494, 897, 45), FEUER(657, 744, 35), SALVE(418, 620), SALVE(552, 639), ASCHE(18)),
  "z05-2": GANZ(RISS(416, 162, 588, 0), FEUER(168, 57, 60), FEUER(63, 248, 45), FEUER(254, 296, 45), PORTAL("05", 475, 350, 120, { aus: [678, 0, 300, 240], b: 58, von: 372, nach: [366, 372] }), SALVE(388, 611), SALVE(263, 615), ASCHE(30)),
  "z06-2": GANZ(RISS(414, 210, 567, 0), FEUER(157, 115, 75), FEUER(376, 363, 45), FEUER(32, 468, 50), FEUER(376, 500, 45), RAUCH(681, 448, 22, "150,150,155"), AUGE(252, 242, 45), SALVE(414, 620), SALVE(109, 620), ASCHE(30)),
  "z08-1": GANZ(RISS(422, 200, 584, 0, "165,130,255"), RAUCH(126, 115, 50), FEUER(97, 210, 55), AUGE(263, 254), GESICHT(470, 343, 90), STAUB(378, 480, 700, 700, 24, "255,240,190")),
  "z08-2": GANZ(RAUCH(210, 76, 50), FEUER(86, 210, 60), FEUER(315, 372, 35), FEUER(430, 233, 45), AUGE(506, 76), AUGE(262, 273), SALVE(344, 410, 75, "150,220,255"), ASCHE(26)),
  "z09-1": GANZ(SCHEIN(380, 86, 240, "200,160,255", "puls", 0.2), AUGE(185, 229), AUGE(571, 214), GESICHT(332, 531, 55, "140,255,130"), STAUB(378, 480, 700, 700, 18, "190,170,255")),
  "z09-2": GANZ(RISS(407, 162, 569, 0, "165,130,255"), AUGE(535, 300, 42), AUGE(183, 206), SALVE(426, 559), SALVE(477, 559), GESICHT(330, 477, 55, "140,255,130"), STAUB(378, 560, 700, 500, 16)),
  "z09-3": GANZ(LAMPE(538, 214, 190), GESICHT(477, 353, 100, "140,255,130"), SCHEIN(710, 515, 60, "150,215,255", "schirm"), STAUB(378, 480, 640, 620)),
  "z10-1": GANZ(RISS(422, 210, 651, 0, "165,130,255"), SCHEIN(256, 190, 75, "235,240,255", "lampe", 0.5), AUGE(252, 158, 24), SCHEIN(155, 792, 120, "255,60,60"), SCHEIN(651, 840, 90, "255,60,60"), GESICHT(520, 470, 70), STAUB(330, 420, 400, 500, 16, "220,230,255")),
  "z10-2": GANZ(RISS(382, 191, 573, 0, "165,130,255"), LAMPE(239, 477, 110), AUGE(296, 286), AUGE(592, 302), FEUER(388, 458, 85), SALVE(388, 458, 130), ASCHE(18)),
  "z11-3": GANZ(RISS(418, 305, 609, 86), RAUCH(150, 150, 55), FEUER(94, 315, 60), FEUER(304, 515, 45), AUGE(208, 185), AUGE(275, 395), SALVE(395, 391), SALVE(389, 477), LAMPE(443, 716, 120), SCHEIN(185, 830, 60, "255,160,90", "schirm", 0.4), STAUB(300, 780, 380, 240, 14)),
  "z12-1": GANZ(SCHEIN(130, 267, 80, "255,130,40", "blink", 0.35), SCHEIN(149, 515, 80, "255,130,40", "schirm", 0.35), SCHEIN(279, 435, 50, "255,130,40", "schirm", 0.4), GESICHT(378, 359, 100), SCHEIN(283, 553, 100, "110,215,255"), STAUB(378, 480, 700, 700)),
  "z12-2": GANZ(SCHEIN(229, 115, 150, "150,220,255", "schirm", 0.45), RISS(290, 38, 710, 86, "120,220,255"), AUGE(529, 343, 40), AUGE(395, 430, 26), GESICHT(252, 487, 60), STAUB(378, 640, 756, 380, 22, "230,180,130")),
  "z13-1": GANZ(SCHEIN(479, 286, 260, "255,205,90", "puls", 0.25), RISS(393, 143, 632, 0, "90,235,255"), SCHEIN(273, 172, 45, "255,200,80"), RAUCH(584, 480, 22), SCHEIN(584, 554, 70, "255,60,40"), GESICHT(271, 500, 55), STAUB(378, 480, 756, 700, 24, "255,225,150")),
  "z13-2": GANZ(SCHEIN(560, 480, 260, "255,215,120", "puls", 0.2), GESICHT(335, 340, 70), STAUB(378, 520, 756, 520, 22, "255,235,170")),
  "z02-2": {
    boden: 735,
    ebenen: ["hinten", "ziel", "fest", "schuss"],
    fx: [
      { art: "riss", e: "hinten", von: [261, 198], bis: [350, 57], farbe: "190,205,255" },
      { art: "rauch", e: "hinten", x: 95, y: 170, r: 60 },
      { art: "feuer", e: "hinten", x: 142, y: 315, r: 85 },
      { art: "rauch", e: "hinten", x: 395, y: 285, r: 15 },
      { art: "feuer", e: "hinten", x: 430, y: 312, r: 34 },
      { art: "kreuzer", e: "gegner", bild: "s/kreuzer/z02.webp", y: 122, b: 400 },
      { art: "asche", e: "schuss", x: 378, y: 420, b: 756, h: 800, n: 22 },
    ],
  },
  "z03-2": {
    boden: 745,
    ebenen: ["hinten", "fest", "schuss"],
    feuer: [5.9, 12.5], // geschossen wird nur, solange der Panzer dasteht
    fx: [
      { art: "riss", e: "hinten", von: [283, 255], bis: [510, 10], farbe: "190,205,255" },
      { art: "rauch", e: "hinten", x: 128, y: 170, r: 28 },
      { art: "feuer", e: "hinten", x: 142, y: 459, r: 48 },
      { art: "feuer", e: "hinten", x: 671, y: 378, r: 70 },
      { art: "portal", e: "gegner", bild: "../bilder/geschichte/leben/z03-2-panzer.webp", x: 612, y: 490, h: 370, gegner: [{ aus: [0, 0, 386, 305], b: 386, von: 653, nach: [653, 653], ab: 3 }] },
      { art: "asche", e: "schuss", x: 378, y: 420, b: 756, h: 800, n: 26 },
    ],
  },
  "z07-2": {
    boden: 740,
    ebenen: ["hinten", "ziel", "fest", "schuss"],
    fx: [
      { art: "riss", e: "hinten", von: [397, 198], bis: [586, 0], farbe: "165,150,255" },
      { art: "rauch", e: "hinten", x: 160, y: 130, r: 55 },
      { art: "feuer", e: "hinten", x: 89, y: 236, r: 55 },
      { art: "feuer", e: "hinten", x: 123, y: 586, r: 65 },
      { art: "kreuzer", e: "gegner", bild: "s/kreuzer/z07.webp", y: 92, b: 380, rechts: true },
      { art: "portal", e: "gegner", bild: "img/gegner3-z07.webp", x: 385, y: 490, h: 190, gegner: [
        { aus: [690, 0, 312, 174], b: 96, von: 500, nach: [232, 400], ab: 3, fliegt: true },
        { aus: [300, 0, 390, 306], b: 112, von: 572, nach: [262, 590], ab: 4.6 },
      ] },
      { art: "asche", e: "schuss", x: 378, y: 450, b: 756, h: 900, n: 30 },
    ],
  },
  "z11-2": {
    boden: 760,
    ebenen: ["hinten", "mitte", "vorne"],
    fx: [
      { art: "riss", e: "hinten", von: [368, 235], bis: [600, 5], farbe: "165,130,255" },
      { art: "kreuzer", e: "gegner", bild: "s/kreuzer/z11.webp", y: 150, b: 430 },
      { art: "portal", e: "gegner", bild: "img/gegner3-z11.webp", x: 625, y: 500, h: 250, gegner: [
        { aus: [278, 0, 398, 231], b: 165, von: 620, nach: [575, 604], ab: 3 },
        { aus: [680, 0, 306, 220], b: 112, von: 520, nach: [445, 335], ab: 4.6, fliegt: true },
      ] },
      { art: "rauch", e: "hinten", x: 135, y: 120, r: 60 },
      { art: "rauch", e: "hinten", x: 335, y: 335, r: 34 },
      { art: "feuer", e: "hinten", x: 128, y: 455, r: 85 },
      { art: "feuer", e: "hinten", x: 690, y: 290, r: 60 },
      { art: "feuer", e: "vorne", x: 675, y: 700, r: 90 },
      { art: "feuer", e: "vorne", x: 52, y: 712, r: 45 },
      { art: "licht", e: "mitte", x: 410, y: 460, r: 70, farbe: "255,90,30", takt: "puls", s: 0.4 },
      { art: "licht", e: "mitte", x: 362, y: 698, r: 90, farbe: "255,110,30", takt: "puls", s: 0.3 },
      { art: "asche", e: "vorne", x: 378, y: 450, b: 756, h: 900, n: 34 },
    ],
  },
  "z12-3": {
    boden: 890,
    ebenen: ["hinten", "mitte"],
    fx: [
      { art: "licht", e: "hinten", x: 400, y: 425, r: 260, farbe: "255,40,30", takt: "alarm", s: 0.6 },
      { art: "licht", e: "mitte", x: 172, y: 565, r: 170, farbe: "150,215,255", takt: "schirm", s: 0.28 },
      { art: "licht", e: "mitte", x: 236, y: 760, r: 16, farbe: "120,255,90", takt: "blink", s: 0.9 },
      { art: "licht", e: "mitte", x: 195, y: 744, r: 13, farbe: "255,80,50", takt: "blink", s: 0.9 },
      { art: "licht", e: "mitte", x: 256, y: 688, r: 26, farbe: "255,220,110", takt: "blink", s: 0.5 },
      { art: "staub", e: "hinten", x: 420, y: 330, b: 600, h: 500, n: 18 },
    ],
  },
};
// Bewegte Figuren über dem Hintergrund ohne sie, von hinten nach vorn: [Datei, Bewegung, x, y, Breite, Höhe, Takt]. Gleicher Takt = bewegen sich gemeinsam.
// Was steht (Mech, Panzer, Schatten), steckt im Hintergrund oder heißt „fest“, wenn dahinter etwas schwebt. Verschieben, Drehen und Einblenden macht der Grafikchip, deshalb auch bei „sparsam“.
export const FIGUREN = {
  "z01-1": [["hinten-links", "atmen", 37, 594, 167, 133, 0], ["hinten-mitte", "atmen", 384, 504, 146, 187, 1], ["hinten-rechts", "atmen", 594, 594, 106, 134, 2], ["mann", "atmen", 181, 570, 224, 232, 3], ["frau", "atmen", 409, 591, 206, 251, 4], ["vorne-links", "atmen", 60, 685, 171, 225, 5]],
  "z01-2": [["kegel", "kegel", 89, 332, 369, 161, 0], ["drohne", "schweben", 77, 225, 342, 156, 0], ["mech", "fest", 322, 392, 429, 364, 0], ["schuss", "schuss", 220, 359, 231, 209, 0]],
  "z01-3": [["kind", "kind", 288, 473, 141, 162, 0], ["vater", "atmen", 309, 431, 232, 262, 1], ["mutter", "atmen", 448, 378, 134, 306, 2]],
  "z02-1": [["muscheln", "hand", 314, 618, 133, 89, 0], ["hand-oben", "hand", 0, 477, 433, 250, 0]],
  "z02-3": [["familie", "ruhig", 296, 376, 303, 298, 0]],
  "z03-1": [["schmied", "atmen", 72, 429, 331, 346, 0]],
  "z03-3": [["mutter", "atmen", 432, 378, 150, 305, 0], ["vater", "atmen", 268, 441, 219, 252, 1], ["kind", "kind", 449, 508, 113, 176, 2]],
  "z04-1": [["haendler", "atmen", 355, 554, 218, 453, 0], ["kunde", "atmen", 225, 561, 175, 436, 1]],
  "z04-2": [["schuss", "schuss", 371, 453, 185, 235, 0]],
  "z04-3": [["familie", "ruhig", 340, 352, 211, 332, 0]],
  "z05-1": [["schreiber", "atmen", 436, 474, 249, 199, 0], ["kapitaen", "atmen", 211, 389, 293, 490, 1]],
  "z05-2": [["schuss", "schuss", 228, 570, 199, 81, 0]],
  "z05-3": [["mutter", "ruhig", 401, 375, 276, 429, 0], ["kind", "ruhig", 324, 506, 178, 231, 0]],
  "z06-1": [["paar", "atmen", 158, 636, 98, 196, 0], ["mann-1", "atmen", 212, 615, 115, 297, 1], ["mann-2", "atmen", 287, 616, 104, 319, 2], ["mann-3", "atmen", 351, 612, 139, 349, 3], ["mann-4", "atmen", 465, 588, 154, 380, 4]],
  "z06-2": [["schuss", "schuss", 75, 574, 365, 93, 0]],
  "z06-3": [["kind", "ruhig", 186, 575, 212, 191, 0], ["mutter", "ruhig", 353, 379, 311, 634, 0]],
  "z07-1": [["arbeiter", "atmen", 8, 599, 96, 199, 0], ["traeger", "atmen", 519, 607, 65, 136, 1], ["schieber", "atmen", 665, 607, 88, 195, 2], ["drucker", "atmen", 397, 618, 119, 244, 3]],
  "z07-3": [["kind", "ruhig", 105, 302, 240, 724, 0], ["mutter", "ruhig", 339, 209, 376, 839, 1]],
  "z08-2": [["drohnen-hinten", "schweben", 104, 0, 268, 172, 1], ["drohne-raub", "schweben", 379, 0, 307, 312, 2], ["drohne", "schweben", 135, 177, 213, 149, 0], ["leute-hinten", "atmen", 213, 447, 142, 215, 1], ["alter-mann", "atmen", 0, 434, 141, 219, 2], ["mann", "atmen", 92, 425, 206, 295, 3], ["schuss", "schuss", 313, 161, 144, 324, 0]],
  "z08-3": [["mutter", "ruhig", 326, 381, 320, 636, 0], ["kind", "ruhig", 302, 502, 194, 268, 0]],
  "z09-1": [["drohnen-hinten", "schweben", 247, 252, 250, 98, 1], ["drohne-links", "schweben", 102, 164, 153, 109, 0], ["drohne-rechts", "schweben", 498, 162, 180, 121, 2]],
  "z09-2": [["drohnen", "schweben", 91, 50, 635, 224, 0], ["gegner", "fest", 355, 189, 390, 458, 0], ["mech", "fest", 109, 420, 324, 342, 0], ["schuss", "schuss", 397, 507, 108, 104, 0]],
  "z09-3": [["vater", "atmen", 90, 335, 171, 523, 0], ["kind", "kind", 214, 376, 126, 238, 0]],
  "z10-2": [["drohnen", "schweben", 184, 222, 535, 141, 0], ["explosion", "glut", 304, 363, 175, 167, 0], ["mann", "atmen", 0, 476, 126, 333, 0], ["frau", "atmen", 92, 525, 171, 312, 1], ["junge", "atmen", 236, 507, 136, 281, 2]],
  "z10-3": [["vater", "ruhig", 352, 331, 375, 634, 0], ["kind", "ruhig", 343, 480, 126, 447, 0]],
  "z11-3": [["familie", "ruhig", 237, 735, 324, 296, 0]],
  "z13-2": [["familie", "ruhig", 487, 223, 264, 582, 0]],
};
// Verschieben in Bildpunkten, Drehen in Grad, Größe um die Mitte der Unterkante: Füße bleiben stehen. Große Figuren bewegen sich weniger, damit der Kopf höchstens rund 6 Punkte wandert.
export function figurLage(art, t, takt, h) {
  const u = 0.5 - 0.5 * Math.cos((t * Math.PI) / (4.2 + 0.4 * takt) + takt * 1.3), k = Math.min(1, 280 / h);
  const o = { x: 0, y: 0, w: 0, sx: 1, sy: 1, a: 1 };
  if (art === "atmen") return { ...o, w: 0.5 * u * k, sx: 1 + 0.004 * u, sy: 1 + 0.014 * u * k };
  if (art === "kind") return { ...o, w: (1.6 * u - 0.6) * k, sx: 1 + 0.004 * u, sy: 1 + 0.018 * u * k };
  if (art === "ruhig") return { ...o, sx: 1 + 0.003 * u, sy: 1 + 0.012 * u * k }; // Umarmungen und Hände: ohne Drehen
  if (art === "schweben") return { ...o, x: 5 * u, y: 6 - 12 * u };
  if (art === "kegel") return { ...o, x: 5 * u, y: 6 - 12 * u, a: 0.65 + 0.35 * u };
  if (art === "hand") return { ...o, y: 2 - 5 * u };
  if (art === "glut") return { ...o, a: 0.75 + 0.25 * u };
  return art === "schuss" ? { ...o, a: schussAn(t) } : o;
}
// Eigene Dateien einer Karte. Karten aus dem normalen Bild haben keine
const dateien = (name) => FIGUREN[name] ? ["hintergrund", ...FIGUREN[name].map(([e]) => e)] : !LEBEN[name] || LEBEN[name].ganz ? [] : LEBEN[name].ebenen;
// Kamerafahrt: vorne bewegt sich mehr als hinten, um den Boden herum, damit niemand rutscht. Der Rand bleibt immer verdeckt.
export function lage(ebene, t, boden = 760) {
  const z = TIEFE[ebene], nah = 0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / 26), s = 1.04 + 0.05 * z * nah;
  return { s, x: 14 * z * Math.sin((t * 2 * Math.PI) / 19), y: ebene === "ziel" ? 5 * Math.sin(t * 1.7) : 0, ox: B / 2, oy: boden };
}
// Portal-Runde von 17 s: aufbrechen, Gegner treten heraus, der Mech trifft sie, das Portal schließt sich
export const RUNDE = 17;
export const portalAuf = (t) => Math.max(0, Math.min(1, (t - 0.8) / 1.6, (9 - t) / 1.1));
// Weg eines Gegners: u 0 bis 1 vom Portal zum Platz, tot ab dem Treffer
export const gegnerWeg = (t, ab) => ({ u: Math.max(0, Math.min(1, (t - ab) / 2.4)), tot: Math.max(0, t - ab - 9.5) });
// Zeitriss: erst läuft ein Blitz über den Himmel (lang), dann reißt er auf (weit, mit leichtem Überschwingen). Danach atmet er nur noch.
export const rissAuf = (t, geht) => {
  if (!geht) return { lang: 1, weit: 1 + 0.02 * Math.sin(t * 1.4), blitz: 0 };
  const u = Math.max(0, Math.min(1, (t - 1.5) / 1.1)), v = u - 1;
  return { lang: Math.max(0, Math.min(1, (t - 0.7) / 0.6)), weit: u && 1 + 2.7 * v ** 3 + 1.7 * v * v + (u === 1) * 0.02 * Math.sin((t - 2.6) * 1.4), blitz: t < 1.5 ? 0 : Math.max(0, 1 - (t - 1.5) / 1.3) };
};
// Der Mech fährt einmal herein und bleibt dann stehen: kein Hüpfen, kein Hin und Her (Harrys feste Regel)
export const mechWeg = (m, t) => m.von * (1 - Math.max(0, Math.min(1, (t - m.ab) / m.dauer))) ** 3;
// Mündungsfeuer und Einschläge: Salven von 2,2 s mit Pausen, dabei flackernd
export const schussAn = (t, feuer) => {
  const z = t % RUNDE;
  if (feuer && (z < feuer[0] || z > feuer[1])) return 0;
  return t % 3.4 < 2.2 ? (sprung(Math.floor(t * 14)) > 0.35 ? 1 : 0.35) : 0;
};
const sprung = (n) => ((Math.sin(n * 127.1) * 43758.5453) % 1 + 1) % 1; // fester Zufall 0 bis 1
const weich = (t, tempo, k) => { const i = Math.floor(t * tempo), u = t * tempo - i; return sprung(i + k) * (1 - u) + sprung(i + 1 + k) * u; };
export const TAKT = {
  salve: (t) => schussAn(t),
  lampe: (t, k) => 0.75 + 0.2 * weich(t, 3, k) - (sprung(Math.floor(t * 9) + k) > 0.985 ? 0.5 : 0),
  puls: (t, k) => 0.5 + 0.5 * Math.sin(t * 2.2 + k),
  alarm: (t) => Math.max(0, Math.sin(t * 2.6)) ** 2,
  schirm: (t, k) => 0.55 + 0.45 * weich(t, 7, k),
  blink: (t, k) => (sprung(Math.floor(t * 1.6 + k) + k) > 0.45 ? 1 : 0.1),
};
const sparsam = () => window.EFFEKTE === "sparsam"; // halb so viele Teilchen
export const lebendig = () => window.EFFEKTE !== "aus" && !matchMedia("(prefers-reduced-motion: reduce)").matches;

function maler(unten, oben, karte, ordner) {
  let g = oben;
  const buehnenBild = {};
  for (const { bild } of karte.fx) if (bild) buehnenBild[bild] = Object.assign(new Image(), { src: ordner + bild });
  // Spielbilder sind hell gemalt, die Karten dunkel: einmal abdunkeln, dann aus der Zeichenfläche malen
  const da = (b) => {
    const i = buehnenBild[b];
    if (i.getContext) return true;
    if (!i.complete || !i.naturalWidth) return false;
    if (b.startsWith("../")) return true; // aus der Karte selbst geschnitten, passt schon
    const c = Object.assign(document.createElement("canvas"), { width: i.naturalWidth, height: i.naturalHeight }), q = c.getContext("2d");
    q.drawImage(i, 0, 0);
    q.globalCompositeOperation = "source-atop";
    q.fillStyle = "rgba(14,20,34,.38)";
    q.fillRect(0, 0, c.width, c.height);
    buehnenBild[b] = c;
    return true;
  };
  const zufall = (a, b) => a + Math.random() * (b - a), teile = [];
  const ballen = {}, wolkeAus = (farbe) => {
    if (ballen[farbe]) return ballen[farbe];
    const c = Object.assign(document.createElement("canvas"), { width: 64, height: 64 }), w = c.getContext("2d"), v = w.createRadialGradient(32, 32, 0, 32, 32, 32);
    v.addColorStop(0, `rgba(${farbe},.55)`);
    v.addColorStop(1, `rgba(${farbe},0)`);
    w.fillStyle = v;
    w.fillRect(0, 0, 64, 64);
    return (ballen[farbe] = c);
  }, wolke = wolkeAus("70,66,70");
  const schein = (x, y, r, farbe, a) => {
    if (a <= 0) return;
    const v = g.createRadialGradient(x, y, 0, x, y, r);
    v.addColorStop(0, `rgba(${farbe},${a})`);
    v.addColorStop(0.35, `rgba(${farbe},${a * 0.4})`);
    v.addColorStop(1, `rgba(${farbe},0)`);
    g.fillStyle = v;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  const funke = (e, x, y, vx, vy, bis, farbe, boden) => teile.length < 120 && !(sparsam() && Math.random() < 0.5) && teile.push({ e, x, y, vx, vy, bis, farbe, boden, alt: 0 });
  const zacke = (x1, y1, x2, y2, farbe, breite) => {
    g.beginPath();
    g.moveTo(x1, y1);
    for (let i = 1; i < 9; i++) g.lineTo(x1 + ((x2 - x1) * i) / 9 + zufall(-12, 12), y1 + ((y2 - y1) * i) / 9 + zufall(-12, 12));
    g.lineTo(x2, y2);
    for (const [f, b] of [[`rgba(${farbe},.5)`, breite * 3], ["#fff", breite]]) (g.strokeStyle = f), (g.lineWidth = b), g.stroke();
  };
  const ART = {
    licht: (f, t, d, k) => schein(f.x, f.y, f.r, f.farbe, f.s * TAKT[f.takt](t, k)),
    feuer(f, t, d, k) {
      const a = weich(t, 6, k);
      schein(f.x, f.y, f.r * (0.9 + 0.3 * a), "255,130,40", 0.3 + 0.35 * a);
      if (Math.random() < d * 5) funke(f.e, f.x + zufall(-0.4, 0.4) * f.r, f.y, zufall(-12, 12), zufall(-90, -45), zufall(0.9, 1.8), "255,170,70");
    },
    rauch(f, t, d, k) {
      const wolke = wolkeAus(f.farbe || "70,66,70");
      g.globalCompositeOperation = "source-over";
      for (let i = 0; i < 5; i++) {
        const u = (t / 7 + i / 5 + sprung(k)) % 1, r = f.r * (0.7 + 1.5 * u);
        g.globalAlpha = 0.8 * Math.sin(Math.PI * u);
        g.drawImage(wolke, f.x + 18 * Math.sin(i * 2 + u * 3) - r, f.y - 110 * u - r, 2 * r, 2 * r);
      }
    },
    staub: (f, t) => flocken(f, t, f.farbe || "255,230,180", 0.45, 1.7, -7),
    asche: (f, t) => flocken(f, t, "255,150,80", 0.7, 2.2, 26),
    schnee: (f, t) => flocken(f, t, "255,255,255", 0.8, 3, 40),
    schweissen(f, t, d, k) {
      const an = t % 5.5 < 4, a = an ? 0.55 + 0.45 * sprung(Math.floor(t * 22)) : 0.12;
      schein(f.x, f.y, 210, "120,190,255", 0.75 * a);
      schein(f.x, f.y, 42, "255,255,255", a);
      schein(f.x, f.boden, 120, "120,190,255", 0.25 * a);
      if (an) for (let n = d * 60; n > Math.random(); n--) funke(f.e, f.x, f.y, zufall(-150, 150), zufall(-190, 40), zufall(0.4, 1), "255,205,110", f.boden + zufall(-12, 12));
    },
    kreuzer(f, t) {
      if (!da(f.bild)) return;
      const i = buehnenBild[f.bild], h = (f.b * i.height) / i.width, weg = B + 2 * f.b, links = B + 40 - ((t * 34 + 150) % weg), x = f.rechts ? B - links - f.b : links, y = f.y + 7 * Math.sin(t * 0.7) - h / 2;
      g.globalCompositeOperation = "source-over";
      g.save();
      if (f.rechts) g.translate(2 * x + f.b, 0), g.scale(-1, 1);
      g.drawImage(i, x, y, f.b, h);
      g.globalCompositeOperation = "lighter";
      for (const [n, a] of [0.38, 0.52, 0.64].entries()) schein(x + f.b * 0.97, y + h * a, f.b * 0.09, "190,120,255", 0.5 + 0.3 * weich(t, 9, n));
      g.restore();
    },
    portal(f, zeit, d) {
      const t = zeit % RUNDE, a = portalAuf(t), rx = f.h * 0.27, ry = f.h * 0.43;
      if (a > 0) {
        schein(f.x, f.y, f.h * 0.75, "255,50,25", 0.45 * a);
        if (a < 0.5) for (let i = 0; i < 4; i++) { const w = 1.57 * (i % 2 ? 1 : -1) + sprung(i) - 0.5; zacke(f.x, f.y, f.x + Math.cos(w) * rx * 1.6 * a * 2, f.y + Math.sin(w) * ry * 2 * a, "255,60,25", 1.6); }
        const u = (a - 0.35) / 0.65, wirbel = u > 0 && document.querySelector("iframe")?.contentWindow?.pbild?.(zeit, 1);
        if (wirbel) {
          const sx = Math.max(0.05, Math.min(1, u * 1.6 - 0.5)), sy = Math.min(1, u * 1.5);
          g.globalCompositeOperation = "source-over";
          g.globalAlpha = Math.min(1, u * 2.5);
          g.drawImage(wirbel, f.x - rx * 1.5 * sx, f.y - ry * 1.5 * sy, rx * 3 * sx, ry * 3 * sy);
          g.globalAlpha = 1;
        }
      }
      if (!da(f.bild)) return;
      for (const q of f.gegner) {
        const { u, tot } = gegnerWeg(t, q.ab), [ax, ay, ab, ah] = q.aus, e = u * u * (3 - 2 * u);
        if (!u || tot > 0.35) continue;
        const h = (q.b * ah) / ab, x = f.x + q.b * 0.6 + (q.nach[0] - f.x - q.b * 0.6) * e, y = q.von + (q.nach[1] - q.von) * e * (q.fliegt ? e : 1) + (q.fliegt ? 6 * Math.sin(t * 2.6) : 0.8 * Math.sin(t * 40) * (u < 1));
        g.save();
        if (u < 1) {
          g.beginPath(); // noch im Portal: nur links seiner Mitte zu sehen, wie im Kampf
          g.rect(-B, -H, f.x + B + q.b * Math.max(0, u - 0.75) * 4, 3 * H); // am Ende ganz frei, sonst springt ein breiter Gegner auf
          g.ellipse(f.x, f.y, rx * 0.5, ry * 0.93, 0, -Math.PI / 2, Math.PI / 2);
          g.clip();
        }
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = 1 - tot / 0.35;
        g.drawImage(buehnenBild[f.bild], ax, ay, ab, ah, x - q.b / 2, y - h, q.b, h);
        g.restore();
        if (tot) {
          g.globalCompositeOperation = "lighter";
          schein(x, y - h / 2, q.b * (0.7 + 2 * tot), "255,190,110", 1 - tot / 0.4);
          for (let i = 0; i < 5; i++) funke(f.e, x, y - h / 2, zufall(-190, 190), zufall(-210, 60), zufall(0.5, 1.1), "255,170,80", q.nach[1] + (q.fliegt ? 260 : 6));
        }
      }
    },
    wolken(f, t, d, k) {
      g.globalCompositeOperation = "source-over";
      for (let i = 0; i < f.n; i++) {
        const b = 260 + 220 * sprung(i + k), weg = B + 2 * b, x = ((sprung(i * 3 + k) * weg + t * f.tempo * (0.6 + 0.8 * sprung(i + 4))) % weg) - b, y = f.y + (sprung(i * 5 + k) - 0.5) * f.h;
        g.globalAlpha = 0.75;
        g.drawImage(wolkeAus(f.farbe), x, y - b * 0.16, b, b * 0.32);
      }
    },
    riss(f, t, d, k) {
      const [x1, y1] = f.von, { lang, weit, blitz } = rissAuf(t, f.geht), x2 = x1 + (f.bis[0] - x1) * lang, y2 = y1 + (f.bis[1] - y1) * lang, a = weich(t, 4, k), mx = (x1 + f.bis[0]) / 2, my = (y1 + f.bis[1]) / 2;
      if (!lang) return;
      if (lang < 1 || !weit) return zacke(x1, y1, x2, y2, f.farbe, 2.6), schein(x2, y2, 90, f.farbe, 0.8);
      schein(mx + 30, my - 20, 190 + 60 * blitz, f.farbe, (0.18 + 0.22 * a) * weit);
      schein(mx, my, 620, f.farbe, 0.75 * blitz);
      schein(mx, my, 260, "255,255,255", 0.8 * blitz * blitz);
      if (blitz > 0.6) for (let i = 0; i < 4; i++) zacke(mx, my, mx + zufall(-330, 330), my + zufall(-260, 300), f.farbe, 1.8);
      if (sprung(Math.floor(t * 8) + k) > 0.8) {
        zacke(x1, y1, x2, y2, f.farbe, 1.6);
        const u = zufall(0.2, 0.9), x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u;
        zacke(x, y, x + zufall(-130, 130), y + zufall(20, 110), f.farbe, 1);
      }
      if (Math.random() < d * (6 + 90 * blitz)) {
        const u = zufall(0.15, 0.85);
        funke(f.e, x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, zufall(-70, 70) * (1 + 3 * blitz), zufall(-50, 90) * (1 + 2 * blitz), zufall(0.8, 1.7), f.farbe);
      }
    },
    // Späh-Maschinen kommen klein aus dem Riss und werden größer, je näher sie sind
    spinnen(f, t) {
      if (!da(f.bild)) return;
      const i = buehnenBild[f.bild];
      f.wege.forEach(([von, nach], n) => {
        const z = t - f.ab - n * 1.3, u = (z % 9) / 9;
        if (z < 0) return;
        const e = u * u * (3 - 2 * u), b = f.b * (0.12 + 0.88 * e) * (0.7 + 0.3 * sprung(n)), h = (b * i.height) / i.width, x = von[0] + (nach[0] - von[0]) * e + 10 * Math.sin(t * 1.1 + n), y = von[1] + (nach[1] - von[1]) * e + 6 * Math.sin(t * 2.3 + n * 2);
        g.save();
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = Math.min(1, u * 8, (1 - u) * 6);
        g.translate(x, y);
        g.rotate(0.12 * Math.sin(t * 1.7 + n * 3));
        g.drawImage(i, -b / 2, -h / 2, b, h);
        g.restore();
        g.globalCompositeOperation = "lighter";
        schein(x, y, b * 0.42, "255,50,40", 0.35 * Math.min(1, (1 - u) * 6) * (0.6 + 0.4 * weich(t, 5, n)));
      });
    },
    // Um den echten Mech herum: Staub der Ketten, Abgas, Licht vom Bildschirm-Gesicht
    mech(f, t, d, k) {
      const m = karte.mech, x = m.x + mechWeg(m, t), links = x - m.b / 2;
      g.globalCompositeOperation = "source-over";
      for (let i = 1; i < 9; i++) {
        const alt = i * 0.16 - (t % 0.16), wo = m.x + mechWeg(m, t - alt), tempo = (mechWeg(m, t - alt + 0.05) - mechWeg(m, t - alt)) / 0.05, r = 22 + 46 * alt;
        g.globalAlpha = Math.min(1, tempo / 160) * Math.max(0, 1 - alt / 1.45);
        if (g.globalAlpha > 0.02 && tempo > 0) g.drawImage(wolkeAus("150,104,74"), wo - m.b * 0.42 - r, m.y - 12 - 26 * alt - r, 2 * r, 2 * r);
      }
      for (let i = 0; i < 5; i++) {
        const u = (t / 2.6 + i / 5) % 1, r = 9 + 26 * u;
        g.globalAlpha = 0.75 * Math.sin(Math.PI * u);
        g.drawImage(wolke, links + m.b * 0.14 - 34 * u + 6 * Math.sin(i * 2 + u * 4) - r, m.y - m.b * 0.6 - 78 * u - r, 2 * r, 2 * r);
      }
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 1;
      schein(links + m.b * 0.58, m.y - m.b * 0.7, 84, "110,215,255", 0.24 + 0.14 * weich(t, 3, k));
      const tag = sprung(Math.floor(t * 8) + 7.3) > 0.8; // dasselbe Blitzen wie am Riss: es erhellt den Boden
      if (tag) schein(m.x, m.y, 380, "70,235,255", 0.16);
    },
  };
  function flocken(f, t, farbe, a, r, fall) {
    for (let i = 0, n = sparsam() ? f.n / 2 : f.n; i < n; i++) {
      const v = 0.6 + 0.8 * sprung(i + 5), u = (((sprung(i) * f.h + t * fall * v) % f.h) + f.h) % f.h, rand = Math.min(1, (6 * u) / f.h, 6 - (6 * u) / f.h);
      g.fillStyle = `rgba(${farbe},${a * rand * (0.5 + 0.5 * Math.sin(t * 1.3 + i))})`;
      g.beginPath();
      g.arc(f.x - f.b / 2 + sprung(i + 9) * f.b + 16 * Math.sin(t * 0.5 + i), f.y - f.h / 2 + u, r * (0.6 + 0.6 * sprung(i + 3)), 0, 7);
      g.fill();
    }
  }
  const wahl = (e, aufEbene) => {
    g = e === "hinten" || e === "riss" || e === "gegner" ? unten : oben; // Licht und Feuer hinter den Figuren bleiben dahinter
    aufEbene(g, e);
  };
  return (t, d, aufEbene) => {
    karte.fx.forEach((f, k) => {
      wahl(f.e, aufEbene);
      g.globalAlpha = 1;
      g.globalCompositeOperation = "lighter";
      ART[f.art](f, t, d, k * 7.3);
    });
    for (const p of teile) {
      p.alt += d;
      if (p.boden) p.vy += 420 * d;
      p.x += p.vx * d;
      p.y += p.vy * d;
      if (p.boden && p.y > p.boden) (p.y = p.boden), (p.vy *= -0.35);
      wahl(p.e, aufEbene);
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = Math.max(0, 1 - (p.alt / p.bis) ** 2);
      g.strokeStyle = `rgb(${p.farbe})`;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x - p.vx * 0.05 - 1, p.y - p.vy * 0.05);
      g.stroke();
    }
    for (let i = teile.length; i--; ) if (teile[i].alt >= teile[i].bis) teile.splice(i, 1);
  };
}

// weg = Fahrstrecke in Mech-Punkten, danach drehen sich Ketten und Räder. Mit pruefen: true, sobald der Mech wirklich zu sehen ist. Das Nachsehen bremst, deshalb nur vor dem Start
function mechMalen(c, weg = 0, pruefen = false) {
  try {
    document.querySelector("iframe").contentWindow.MECHBILD(c, weg);
    return !pruefen || c.getContext("2d").getImageData(c.width / 2, c.height * 0.7, 1, 1).data[3] > 0;
  } catch {
    return false;
  }
}

// box = offene Karte. Das normale Bild steht schon darin; erst wenn alle Ebenen da sind, blendet das bewegte darüber ein.
export async function storyLeben(box, name, ordner = "bilder/geschichte/leben/", buehne = "buehne/") {
  box.querySelector(".sl")?.remove();
  box.classList.remove("lebt", "ruht");
  const karte = LEBEN[name];
  if (!karte) return;
  if (!lebendig()) return box.classList.add("ruht");
  const sl = document.createElement("div"), feld = document.createElement("div");
  sl.className = "sl";
  sl.setAttribute("aria-hidden", "true");
  const bild1 = (e) => Object.assign(new Image(), { alt: "", src: ordner + name + "-" + e + ".webp" }), teile = FIGUREN[name]?.map((f) => ({ f, i: bild1(f[0]) }));
  const bilder = teile ? [document.createElement("div")] : karte.ebenen.map((e) => Object.assign(new Image(), { alt: "", src: karte.ganz ? ordner + "../" + name + ".webp" : ordner + name + "-" + e + ".webp" }));
  if (teile) {
    bilder[0].style.cssText = "position:absolute;inset:0";
    bilder[0].append(bild1("hintergrund"), ...teile.map(({ f: [, , x, y, b, h], i }) => {
      i.style.cssText = `inset:${(100 * y) / H}% auto auto ${(100 * x) / B}%;width:${(100 * b) / B}%;height:${(100 * h) / H}%;transform-origin:50% 100%`;
      return i;
    }));
  }
  const [cu, c] = [0, 1].map(() => Object.assign(document.createElement("canvas"), { width: 504, height: 896 }));
  const mech = karte.mech && Object.assign(document.createElement("canvas"), { className: "sl-mech", width: 612, height: 570 });
  feld.append(...bilder, c);
  bilder[karte.ebenen.indexOf("riss") > 0 ? 1 : 0].after(cu);
  if (mech) bilder[karte.ebenen.indexOf("mitte")].after(mech);
  sl.append(feld);
  box.prepend(sl);
  // Hier geht der Riss erst auf oder Mech und Panzer fahren erst herein: so lange dunkel, sonst stünde beides schon da und verschwände wieder
  if (karte.mech || karte.feuer || karte.fx.some((f) => f.geht)) sl.classList.add("sl-dunkel");
  try {
    await Promise.race([Promise.all([...feld.querySelectorAll("img")].map((b) => b.decode())), new Promise((_, zuLang) => setTimeout(zuLang, 5000))]);
    // Der Mech kommt lebendig aus der Kampf-Bühne. Ist sie nach 3 s nicht so weit, bleibt das gemalte Bild
    for (let i = 0; mech && !mechMalen(mech, 0, true); i++) {
      if (i > 15 || !sl.isConnected) throw 0;
      await new Promise((r) => setTimeout(r, 200));
    }
  } catch {
    return sl.remove();
  }
  if (!sl.isConnected) return;
  box.classList.add("lebt");
  const danach = name.replace(/\d+$/, (n) => +n + 1); // die nächste Karte schon laden
  for (const e of dateien(danach)) new Image().src = ordner + danach + "-" + e + ".webp";
  const flaechen = [cu, c].map((x) => x.getContext("2d")), malen = maler(...flaechen, karte, buehne);
  let vorher = 0, t = 0;
  const bild = (jetzt) => {
    if (!sl.isConnected) return;
    if (box.hidden || !lebendig()) return sl.remove(), box.classList.replace("lebt", "ruht");
    requestAnimationFrame(bild);
    if (jetzt - vorher < 30) return; // Akku: rund 30 Bilder je Sekunde
    if (vorher && document.getElementById("intro")) return void (vorher = jetzt); // Startbild oder Logo liegt noch darüber: Der Riss soll nicht ungesehen aufgehen
    const d = Math.min(0.1, (jetzt - vorher) / 1000);
    vorher = jetzt;
    t += d;
    const orte = Object.fromEntries(Object.keys(TIEFE).map((e) => [e, lage(e, t, karte.boden)]));
    karte.ebenen.forEach((e, i) => {
      const o = orte[e];
      bilder[i].style.transformOrigin = `50% ${(100 * o.oy) / H}%`;
      bilder[i].style.transform = `translate3d(${(100 * o.x) / B}%,${(100 * o.y) / H}%,0) scale(${o.s})`;
      if (e === "schuss") bilder[i].style.opacity = schussAn(t, karte.feuer);
    });
    for (const { f: [, art, , , b, h, takt], i } of teile || []) {
      const o = figurLage(art, t, takt, h);
      i.style.transform = `translate(${(100 * o.x) / b}%,${(100 * o.y) / h}%) rotate(${o.w}deg) scale(${o.sx},${o.sy})`;
      i.style.opacity = o.a;
    }
    const zug = karte.fx.find((f) => f.art === "riss");
    if (zug && karte.ebenen.includes("riss")) {
      const { weit } = rissAuf(t, zug.geht), [x1, y1] = zug.von, [x2, y2] = zug.bis, w = Math.atan2(y2 - y1, x2 - x1), i = bilder[karte.ebenen.indexOf("riss")];
      const x = (100 * ((x1 + x2) / 2 - orte.riss.ox)) / B, y = (100 * ((y1 + y2) / 2 - orte.riss.oy)) / H;
      i.style.opacity = Math.min(1, weit * 3);
      i.style.transform += ` translate(${x}%,${y}%) rotate(${w}rad) scale(1,${Math.max(0.001, weit)}) rotate(${-w}rad) translate(${-x}%,${-y}%)`;
    }
    if (mech) {
      const m = karte.mech, o = orte.mitte, weg = mechWeg(m, t), h = (m.b * mech.height) / mech.width, x = o.ox + o.x + (m.x + weg - m.b / 2 - o.ox) * o.s, y = o.oy + o.y + (m.y - h - o.oy) * o.s;
      mechMalen(mech, (weg * 408) / m.b);
      Object.assign(mech.style, { left: (100 * x) / B + "%", top: (100 * y) / H + "%", width: (100 * m.b * o.s) / B + "%", height: (100 * h * o.s) / H + "%" });
    }
    for (const g of flaechen) g.setTransform(1, 0, 0, 1, 0, 0), g.clearRect(0, 0, c.width, c.height);
    malen(t, d, (g, e) => {
      const o = orte[e], k = c.width / B;
      g.setTransform(k * o.s, 0, 0, k * o.s, k * (o.ox + o.x - o.ox * o.s), k * (o.oy + o.y - o.oy * o.s));
    });
  };
  requestAnimationFrame(bild);
}
