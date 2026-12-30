// Dungeons sind Höhlen (Harry 28.12.2026: „Alle sollen Höhlen sein“): vom Eingang bis zum Wächter kein Himmel, kein Gang, keine Außenwelt.
// Wer in der Liste fehlt, hat noch kein Bild und behält Gang und Welt.
// Die Höhle ist eine eigene Ebene, die beim Fahren endlos mitläuft. Licht und Rieseln malt die Bühne im selben Bild wie den Mech, deshalb verrutscht nichts.
(() => {
  // OBEN, HOCH in Bühnenhöhen; BREIT = ein Bild in Bühnenbreiten (4:3 auf 9:16); BODEN = Fahrlinie
  const OBEN = 0.4, HOCH = 0.6, BREIT = (HOCH * 16 / 9) * (4 / 3), BODEN = 0.875;
  // Neue Höhle: Bild nach img/hoehle-NN.webp (2560 x 1920, seitlich nahtlos), Kachel nach bilder/ui/dungeon-NN.webp, hier ein Eintrag. Pflicht ist nur grund.
  // Baukasten: jeder Schlüssel schaltet einen Effekt an. Stellen in Bildanteilen, Farben als 'r,g,b':
  //   grund      Farbe über der Decke              start   wo die Fahrt im Bild beginnt (0 bis 1); bis zum Wächter rückt das Bild rund ein Viertel weiter
  //   feuer      [x, y, Höhe] Fuß einer gemalten Flamme, dazu wandernder Schein (feuerFarbe); fremdeFlamme: true, wenn im Bild keine Flammen gemalt sind
  //   schatten   [x, y, Radius] Schatten, die mit dem Feuer schwanken
  //   leucht     [x, y, Radius] pulsierendes Licht (leuchtFarbe)
  //   lampen     [x, y, Breite, Höhe] Feld mit blinkenden Lämpchen (lampenFarbe)
  //   kern       [x, y, Radius] drehender Energie-Kern mit Blitzen und Druckwellen (kernFarbe)
  //   rad        [x, y, Radius] gemalte Räder, die sich langsam drehen
  //   puls       Linien [[x, y], ...], auf denen Licht entlangläuft (pulsFarbe, pulsGross)
  //   dampf      [x, y, Richtung] Dampfstoß, Richtung -1 links, 0 hoch, 1 rechts
  //   funken     [x, y] Kabel sprüht ab und zu Funken
  //   tropfen    [x, y, Boden] Wassertropfen mit Ringen
  //   augen      [x, y] leuchtende Augen im Dunkeln, die bei Lärm verschwinden (augenFarbe)
  //   wackler    [x, y, Breite, Höhe] gemaltes Stück, das bei Treffern wackelt
  //   teilchen   { farbe, n, steigt, gross, blatt } steigt: Bildhöhen je Sekunde, negativ = fällt; blatt = taumelndes Papier
  //   nebel      Farbe, ziehender Bodennebel       staub   Farbe, dann rieselt ab und zu Staub von der Decke
  //   tiere      Zahl der Fledermäuse, die auffliegen, wenn der Mech in eine Kammer kommt
  //   steine     Farbe der Brocken, die bei Treffern von der Decke fallen
  //   knochen    Umriss eines gemalten Stücks, das ab und zu herunterfällt
  //   vorn       { unten, oben } Umrisse gemalter Felsen, die als dunkler Vordergrund schneller vorbeiziehen
  //   kammer     [x, y, Radius] verschlossene Kammer; nach dem Sieg blendet img/hoehle-NN-auf.webp ein, Licht strahlt heraus, Beute fliegt zum Mech
  const HOEHLEN = {
    1: {
      grund: '#0b0908', start: 0.12, staub: '196,170,130', nebel: '176,160,136', tiere: 9, steine: '116,98,78',
      schatten: [[0.3, 0.5, 0.09], [0.45, 0.44, 0.07], [0.7, 0.42, 0.07], [0.85, 0.58, 0.08], [0.13, 0.55, 0.07], [0.98, 0.52, 0.07]],
      augen: [[0.535, 0.41], [0.57, 0.485], [0.292, 0.345], [0.735, 0.43], [0.5, 0.36], [0.76, 0.35]],
      feuer: [[0.029, 0.425, 0.085], [0.069, 0.425, 0.085], [0.227, 0.462, 0.075], [0.88, 0.457, 0.075], [0.154, 0.698, 0.08], [0.952, 0.698, 0.08], [0.476, 0.587, 0.045], [0.621, 0.592, 0.045]],
      wackler: [[0.345, 0.275, 0.09, 0.15], [0.745, 0.475, 0.085, 0.13], [0.175, 0.645, 0.027, 0.035]],
      tropfen: [[0.1, 0.27, 0.83], [0.212, 0.24, 0.8], [0.385, 0.125, 0.77], [0.466, 0.268, 0.72], [0.624, 0.275, 0.76], [0.775, 0.31, 0.86], [0.935, 0.255, 0.8]],
      knochen: [[0.352, 0.509], [0.356, 0.499], [0.3625, 0.496], [0.367, 0.501], [0.373, 0.496], [0.378, 0.505], [0.3765, 0.515], [0.372, 0.523], [0.375, 0.562], [0.381, 0.6], [0.386, 0.608], [0.3655, 0.609], [0.3685, 0.596], [0.367, 0.562], [0.3635, 0.525], [0.353, 0.519]],
      vorn: {
        unten: [[0, 0.712], [0.02, 0.687], [0.035, 0.674], [0.056, 0.673], [0.07, 0.69], [0.088, 0.681], [0.104, 0.693], [0.116, 0.718], [0.12, 0.749], [0.093, 0.752], [0.056, 0.779], [0, 0.776]],
        oben: [[0.062, 0], [0.067, 0.065], [0.072, 0.124], [0.085, 0.179], [0.093, 0.234], [0.099, 0.272], [0.105, 0.241], [0.111, 0.193], [0.121, 0.138], [0.129, 0.089], [0.142, 0.062], [0.15, 0]],
      },
    },
    2: {
      grund: '#0a0706', start: 0.9, staub: '170,130,100', nebel: '150,95,75', tiere: 6, steine: '96,74,62',
      schatten: [[0.3, 0.5, 0.08], [0.8, 0.48, 0.07], [0.17, 0.6, 0.06], [0.42, 0.35, 0.06]],
      leuchtFarbe: '255,70,30',
      leucht: [[0.552, 0.5, 0.15], [0.55, 0.69, 0.1], [0.187, 0.21, 0.035], [0.44, 0.31, 0.03], [0.665, 0.32, 0.03], [0.72, 0.47, 0.03], [0.815, 0.148, 0.035]],
      pulsFarbe: '255,120,50', pulsGross: 55,
      puls: [[[0.0469, 0.2], [0.05, 0.275], [0.0688, 0.3583], [0.0737, 0.3833], [0.055, 0.4333], [0.0656, 0.525]], [[0.2031, 0.0333], [0.1875, 0.0667], [0.1469, 0.0917], [0.1156, 0.1667], [0.0719, 0.2083]], [[0.3438, 0.2875], [0.3219, 0.3375], [0.3187, 0.375], [0.2938, 0.4083]], [[0.8438, 0.0167], [0.875, 0.0583], [0.9375, 0.075]], [[0.7688, 0.2042], [0.775, 0.2417], [0.7638, 0.3083]]],
      feuerFarbe: '255,95,40', fremdeFlamme: true,
      feuer: [[0.505, 0.546, 0.055], [0.555, 0.546, 0.075], [0.603, 0.546, 0.055]],
      wackler: [[0.765, 0.405, 0.1, 0.05], [0.765, 0.5, 0.1, 0.045], [0.703, 0.26, 0.034, 0.125], [0.762, 0.58, 0.1, 0.08]],
      dampf: [[0.385, 0.53, 0], [0.066, 0.39, 1], [0.77, 0.23, -1]],
      funken: [[0.552, 0.47], [0.187, 0.2]],
      vorn: {
        unten: [[0, 0.725], [0.0063, 0.6958], [0.025, 0.6667], [0.0531, 0.6583], [0.0719, 0.6667], [0.0813, 0.685], [0.1062, 0.6875], [0.1187, 0.7208], [0.1187, 0.7375], [0.075, 0.7442], [0.0375, 0.7458], [0, 0.7417]],
        oben: [[0.0675, 0], [0.0656, 0.0625], [0.08, 0.1], [0.0938, 0.1433], [0.1031, 0.1375], [0.1125, 0.1083], [0.125, 0.0667], [0.1344, 0]],
      },
    },
    3: { // geplünderte Höhle, das Gold liegt hinter der Tür (Harry 28.12.2026)
      grund: '#0b0a08', start: 0, staub: '196,170,130', nebel: '176,160,136', tiere: 7, steine: '112,96,74',
      pulsFarbe: '80,225,185', pulsGross: 55,
      puls: [[[0.2, 0.15], [0.1562, 0.225], [0.15, 0.2667], [0.1281, 0.3167], [0.1062, 0.3667], [0.075, 0.425], [0.0563, 0.4667], [0.0063, 0.5]], [[0.2562, 0.2792], [0.275, 0.3167], [0.2906, 0.3667], [0.275, 0.4333], [0.2687, 0.4833], [0.25, 0.525]], [[0.6, 0.2417], [0.6031, 0.2833], [0.5938, 0.3], [0.6188, 0.3417]], [[0.6156, 0.4], [0.6062, 0.4583], [0.6312, 0.4917]], [[0.95, 0.3], [0.9563, 0.3583], [0.9531, 0.4333], [0.975, 0.4833], [0.9781, 0.5333]]],
      leuchtFarbe: '255,180,70',
      leucht: [[0.747, 0.262, 0.035], [0.684, 0.318, 0.03], [0.836, 0.313, 0.03], [0.866, 0.372, 0.035], [0.886, 0.461, 0.035], [0.748, 0.33, 0.05], [0.748, 0.59, 0.05], [0.7, 0.365, 0.025], [0.803, 0.355, 0.025], [0.698, 0.565, 0.025], [0.795, 0.575, 0.025], [0.74, 0.64, 0.05]],
      augen: [[0.43, 0.42], [0.485, 0.36], [0.19, 0.36], [0.46, 0.5], [0.5, 0.455]],
      wackler: [[0.005, 0.53, 0.05, 0.125], [0.233, 0.545, 0.042, 0.075], [0.868, 0.525, 0.052, 0.095], [0.505, 0.525, 0.11, 0.12]],
      tropfen: [[0.08, 0.118, 0.8], [0.118, 0.223, 0.78], [0.372, 0.253, 0.72], [0.533, 0.262, 0.76], [0.66, 0.1, 0.82], [0.922, 0.268, 0.84]],
      kammer: [0.77, 0.47, 0.085],
      vorn: {
        unten: [[0.875, 0.7417], [0.8812, 0.7292], [0.9, 0.7208], [0.9094, 0.6958], [0.925, 0.6667], [0.95, 0.6567], [0.9812, 0.6625], [0.9988, 0.6833], [0.9988, 0.7375], [0.9812, 0.7458], [0.9375, 0.7542], [0.9156, 0.76], [0.8875, 0.75]],
        oben: [[0.7281, 0.0708], [0.7362, 0.1083], [0.7438, 0.1375], [0.7531, 0.1792], [0.7581, 0.2083], [0.7638, 0.175], [0.775, 0.125], [0.7844, 0.0917], [0.7875, 0.0708]],
      },
    },
    4: {
      grund: '#080b10', start: 0.9, staub: '170,180,190', nebel: '150,165,180', tiere: 5, steine: '92,104,116',
      schatten: [[0.2, 0.45, 0.06], [0.36, 0.5, 0.06], [0.74, 0.5, 0.06], [0.9, 0.45, 0.06], [0.05, 0.45, 0.06]],
      augen: [[0.5, 0.44], [0.565, 0.5], [0.61, 0.42], [0.475, 0.53]],
      fremdeFlamme: true,
      feuer: [[0.144, 0.42, 0.075], [0.274, 0.447, 0.06], [0.825, 0.45, 0.06], [0.956, 0.418, 0.075]],
      wackler: [[0.013, 0.36, 0.076, 0.205], [0.153, 0.4, 0.05, 0.155], [0.203, 0.42, 0.04, 0.13], [0.857, 0.42, 0.04, 0.13], [0.898, 0.4, 0.05, 0.155]],
      tropfen: [[0.4, 0.21, 0.76], [0.52, 0.31, 0.7], [0.2, 0.2, 0.8], [0.71, 0.21, 0.82], [0.9, 0.2, 0.78]],
      vorn: {
        unten: [[0, 0.6983], [0.0281, 0.6933], [0.0469, 0.725], [0.0612, 0.7292], [0.0625, 0.6983], [0.0875, 0.6958], [0.1094, 0.7042], [0.1237, 0.7292], [0.1187, 0.7433], [0.0781, 0.7417], [0.0656, 0.7567], [0.0344, 0.7542], [0.025, 0.7375], [0, 0.7417]],
        oben: [[0.2656, 0], [0.3106, 0.0792], [0.3519, 0.0792], [0.3519, 0.0458], [0.3312, 0]],
      },
    },
    5: {
      grund: '#120d06', start: 0.9, staub: '215,185,135', nebel: '205,175,125', tiere: 4, steine: '168,134,86',
      schatten: [[0.28, 0.5, 0.05], [0.45, 0.6, 0.05], [0.78, 0.6, 0.05]],
      rad: [[0.55, 0.4467, 0.0852]],
      leucht: [[0.55, 0.4467, 0.13]], pulsGross: 60,
      puls: [[[0.6519, 0.4467], [0.6469, 0.4886], [0.6324, 0.5265], [0.6099, 0.5566], [0.5815, 0.5759], [0.55, 0.5825], [0.5185, 0.5759], [0.4901, 0.5566], [0.4676, 0.5265], [0.4531, 0.4886], [0.4481, 0.4467], [0.4531, 0.4047], [0.4676, 0.3668], [0.4901, 0.3368], [0.5185, 0.3175], [0.55, 0.3108], [0.5815, 0.3175], [0.6099, 0.3368], [0.6324, 0.3668], [0.6469, 0.4047], [0.6519, 0.4467]]],
      feuerFarbe: '255,170,70', fremdeFlamme: true,
      feuer: [[0.2506, 0.5125, 0.032], [0.3744, 0.53, 0.026], [0.3869, 0.515, 0.03], [0.4, 0.53, 0.026], [0.7619, 0.53, 0.026], [0.7744, 0.515, 0.03], [0.7875, 0.53, 0.026]],
      teilchen: { farbe: '243,231,200', n: 9, steigt: -0.07, gross: 22, blatt: true },
      wackler: [[0.125, 0.345, 0.065, 0.055], [0.09, 0.405, 0.04, 0.055], [0.915, 0.405, 0.04, 0.055], [0.365, 0.515, 0.045, 0.18]],
      tropfen: [[0.012, 0.125, 0.8], [0.856, 0.148, 0.82]],
      vorn: {
        unten: [[0, 0.725], [0.0094, 0.6917], [0.0375, 0.6567], [0.0594, 0.6567], [0.0906, 0.6875], [0.1187, 0.725], [0.12, 0.74], [0.0813, 0.7417], [0.0406, 0.7442], [0, 0.7417]],
        oben: [[0.15, 0], [0.1594, 0.0417], [0.1656, 0.0792], [0.175, 0.1025], [0.1812, 0.0792], [0.1875, 0.0417], [0.1925, 0]],
      },
    },
    6: {
      grund: '#0b0907', start: 0.9, staub: '180,160,130', nebel: '165,150,125', tiere: 5, steine: '98,88,74',
      schatten: [[0.17, 0.42, 0.06], [0.42, 0.42, 0.05], [0.68, 0.42, 0.05], [0.93, 0.42, 0.06], [0.33, 0.7, 0.06], [0.8, 0.68, 0.06]],
      augen: [[0.51, 0.45], [0.578, 0.5], [0.54, 0.56]],
      leuchtFarbe: '255,200,90',
      leucht: [[0.236, 0.18, 0.11], [0.55, 0.168, 0.11], [0.863, 0.18, 0.11], [0.376, 0.315, 0.07], [0.724, 0.315, 0.07], [0.346, 0.604, 0.05]],
      dampf: [[0.241, 0.4, -1], [0.314, 0.25, 0], [0.392, 0.505, 1], [0.25, 0.56, -1]],
      funken: [[0.346, 0.6]],
      wackler: [[0.786, 0.465, 0.075, 0.2], [0.866, 0.435, 0.125, 0.285], [0.687, 0.54, 0.1, 0.1], [0.106, 0.485, 0.135, 0.235], [0.273, 0.478, 0.03, 0.045]],
      tropfen: [[0.05, 0.112, 0.8], [0.64, 0.25, 0.76], [0.45, 0.27, 0.72]],
      vorn: {
        unten: [[0.2406, 0.6], [0.2355, 0.644], [0.2209, 0.6813], [0.199, 0.7062], [0.1731, 0.715], [0.1473, 0.7062], [0.1254, 0.6813], [0.1108, 0.644], [0.1056, 0.6], [0.1108, 0.556], [0.1254, 0.5187], [0.1473, 0.4938], [0.1731, 0.485], [0.199, 0.4938], [0.2209, 0.5187], [0.2355, 0.556]],
        oben: [[0.0187, 0], [0.0281, 0.0625], [0.0469, 0.1083], [0.0531, 0.1083], [0.0719, 0.0792], [0.0844, 0.0417], [0.0938, 0]],
      },
    },
    7: {
      grund: '#100806', start: 0.9, staub: '215,170,120', nebel: '210,165,115', tiere: 5, steine: '150,98,66',
      schatten: [[0.3, 0.5, 0.06], [0.47, 0.35, 0.06], [0.65, 0.35, 0.06], [0.8, 0.5, 0.06], [0.05, 0.5, 0.05]],
      augenFarbe: '255,70,40',
      augen: [[0.5, 0.5], [0.602, 0.48], [0.525, 0.6], [0.585, 0.57]],
      leuchtFarbe: '255,225,150',
      leucht: [[0.208, 0.237, 0.13], [0.89, 0.233, 0.13]],
      fremdeFlamme: true,
      feuer: [[0.386, 0.448, 0.075], [0.715, 0.448, 0.075], [0.033, 0.412, 0.07], [0.072, 0.412, 0.07]],
      funken: [[0.407, 0.19], [0.222, 0.31], [0.878, 0.31]],
      wackler: [[0.648, 0.63, 0.095, 0.08], [0.03, 0.67, 0.157, 0.105], [0.158, 0.175, 0.1, 0.115], [0.843, 0.175, 0.1, 0.115]],
      tropfen: [[0.67, 0.1, 0.8]],
      vorn: {
        unten: [[0.0344, 0.7333], [0.0437, 0.6958], [0.0688, 0.6875], [0.0781, 0.6792], [0.1062, 0.6733], [0.1375, 0.6833], [0.1469, 0.6833], [0.1688, 0.6917], [0.1831, 0.7333], [0.1812, 0.7542], [0.1638, 0.7567], [0.1406, 0.75], [0.1344, 0.7667], [0.0844, 0.7667], [0.0531, 0.7708], [0.0362, 0.7625]],
        oben: [[0.075, 0], [0.0737, 0.1583], [0.0813, 0.1667], [0.0938, 0.1792], [0.1075, 0.2375], [0.1156, 0.2], [0.1281, 0.1958], [0.1388, 0.1583], [0.1406, 0]],
      },
    },
    8: {
      grund: '#0a0c0a', start: 0.9, staub: '190,190,175', nebel: '165,178,160', tiere: 4, steine: '150,148,138',
      schatten: [[0.2, 0.42, 0.06], [0.37, 0.5, 0.06], [0.73, 0.5, 0.06], [0.06, 0.4, 0.07], [0.88, 0.45, 0.06]],
      augenFarbe: '150,255,110',
      augen: [[0.305, 0.385], [0.797, 0.385], [0.163, 0.384], [0.93, 0.379]],
      rad: [[0.602, 0.4967, 0.0285], [0.0815, 0.518, 0.0262]],
      leuchtFarbe: '140,255,130',
      leucht: [[0.22, 0.04, 0.11], [0.55, 0.04, 0.11], [0.88, 0.036, 0.11], [0.307, 0.16, 0.08], [0.55, 0.16, 0.08], [0.794, 0.16, 0.08]],
      dampf: [[0.628, 0.2, 0], [0.24, 0.45, 0], [0.809, 0.23, 1]],
      teilchen: { farbe: '206,234,182', n: 18, steigt: -0.11, gross: 38, blatt: true },
      wackler: [[0.752, 0.565, 0.185, 0.215]],
      tropfen: [[0.628, 0.21, 0.8], [0.45, 0.215, 0.78]],
      vorn: {
        unten: [[0.3469, 0.6642], [0.3417, 0.6888], [0.3273, 0.7085], [0.3065, 0.7194], [0.2835, 0.7194], [0.2627, 0.7085], [0.2483, 0.6888], [0.2431, 0.6642], [0.2483, 0.6396], [0.2627, 0.6199], [0.2835, 0.6089], [0.3065, 0.6089], [0.3273, 0.6199], [0.3417, 0.6396]],
        oben: [[0.3531, 0], [0.4062, 0.1792], [0.4094, 0.2083], [0.45, 0.2125], [0.45, 0.1792], [0.4031, 0]],
      },
    },
    9: {
      grund: '#06090e', start: 0.9, staub: '160,175,200', nebel: '130,150,180', tiere: 4, steine: '84,98,120',
      schatten: [[0.32, 0.4, 0.06], [0.55, 0.42, 0.06], [0.78, 0.42, 0.06], [0.05, 0.45, 0.06]],
      leuchtFarbe: '165,215,255',
      leucht: [[0.226, 0.135, 0.11], [0.437, 0.135, 0.11], [0.662, 0.135, 0.11], [0.874, 0.135, 0.11], [0.413, 0.335, 0.05], [0.686, 0.335, 0.05]],
      lampenFarbe: '120,225,255',
      lampen: [[0.112, 0.395, 0.055, 0.065], [0.185, 0.42, 0.04, 0.05], [0.073, 0.526, 0.01, 0.03]],
      dampf: [[0.413, 0.4, 0], [0.265, 0.4, 1]],
      funken: [[0.218, 0.54], [0.428, 0.535], [0.265, 0.405], [0.72, 0.42]],
      wackler: [[0.76, 0.46, 0.12, 0.235], [0.532, 0.335, 0.036, 0.085], [0.135, 0.585, 0.055, 0.045]],
      tropfen: [[0.052, 0.355, 0.8]],
      vorn: {
        unten: [[0, 0.7667], [0.0094, 0.7167], [0.025, 0.6917], [0.05, 0.6083], [0.0688, 0.65], [0.0737, 0.7083], [0.1, 0.7333], [0.1169, 0.7708], [0.0844, 0.7833], [0.075, 0.8017], [0.025, 0.8], [0.0138, 0.775]],
        oben: [[0.0344, 0.275], [0.0388, 0.3083], [0.05, 0.3542], [0.0594, 0.3167], [0.0656, 0.2792]],
      },
    },
    10: {
      grund: '#0a0808', start: 0.9, staub: '170,150,140', nebel: '150,110,95', tiere: 5, steine: '74,66,68',
      schatten: [[0.3, 0.42, 0.06], [0.42, 0.4, 0.06], [0.7, 0.4, 0.06], [0.9, 0.5, 0.06]],
      leuchtFarbe: '255,145,45',
      leucht: [[0.55, 0.34, 0.15], [0.55, 0.51, 0.08], [0.55, 0.6, 0.07]],
      feuerFarbe: '255,130,40', fremdeFlamme: true,
      feuer: [[0.525, 0.345, 0.036], [0.55, 0.35, 0.045], [0.575, 0.343, 0.036]],
      pulsFarbe: '255,60,85', pulsGross: 48,
      puls: [[[0.1562, 0.3917], [0.25, 0.4125]], [[0.2031, 0.4375], [0.2062, 0.4792], [0.2219, 0.5042], [0.2219, 0.525]], [[0.9594, 0.325], [0.9738, 0.3667], [0.975, 0.4208]], [[0.1638, 0.3017], [0.15, 0.3417]], [[0.9, 0.3208], [0.9156, 0.3583]]],
      lampenFarbe: '255,45,55',
      lampen: [[0.21, 0.24, 0.002, 0.004], [0.296, 0.168, 0.002, 0.004], [0.34, 0.279, 0.002, 0.004], [0.758, 0.128, 0.002, 0.004], [0.762, 0.265, 0.002, 0.004], [0.897, 0.23, 0.002, 0.004]],
      dampf: [[0.359, 0.36, 0], [0.55, 0.32, 0], [0.4, 0.5, 1]],
      funken: [[0.55, 0.34], [0.761, 0.505], [0.862, 0.525]],
      wackler: [[0.93, 0.495, 0.06, 0.09], [0.155, 0.2, 0.072, 0.09], [0.88, 0.19, 0.078, 0.09], [0.252, 0.095, 0.062, 0.1]],
      tropfen: [[0.02, 0.265, 0.8], [0.1, 0.25, 0.82], [0.387, 0.107, 0.74], [0.856, 0.207, 0.8]],
      vorn: {
        unten: [[0.0094, 0.7417], [0.025, 0.7083], [0.0469, 0.6833], [0.0688, 0.7167], [0.0781, 0.6958], [0.1125, 0.6958], [0.1219, 0.7333], [0.1031, 0.7417], [0.0737, 0.7442], [0.0375, 0.75]],
        oben: [[0.0719, 0.075], [0.0781, 0.125], [0.0875, 0.2], [0.1, 0.25], [0.1075, 0.2167], [0.1156, 0.15], [0.1187, 0.1], [0.1219, 0.075]],
      },
    },
    11: { // Riss in den Farben des neuen Zeitrisses, nie violett
      grund: '#0c1215', start: 0.9, staub: '230,242,250', nebel: '225,240,250', tiere: 5, steine: '165,186,198',
      schatten: [[0.3, 0.45, 0.06], [0.45, 0.6, 0.06], [0.72, 0.4, 0.06], [0.05, 0.5, 0.06]],
      augenFarbe: '110,215,255',
      augen: [[0.338, 0.4], [0.732, 0.56], [0.125, 0.47], [0.145, 0.25]],
      rad: [[0.861, 0.369, 0.0375]],
      leuchtFarbe: '150,225,255',
      leucht: [[0.55, 0.39, 0.13], [0.275, 0.54, 0.055], [0.842, 0.55, 0.055], [0.142, 0.655, 0.05], [0.962, 0.655, 0.05]],
      pulsFarbe: '120,225,255', pulsGross: 80,
      puls: [[[0.3812, 0.6208], [0.4375, 0.5542], [0.4656, 0.5042], [0.5062, 0.475], [0.525, 0.4083], [0.575, 0.3792], [0.5969, 0.3], [0.6438, 0.2417], [0.6625, 0.2], [0.7063, 0.1583]], [[0.2281, 0.4333], [0.2562, 0.5], [0.2719, 0.5417], [0.3031, 0.5833], [0.325, 0.6375]], [[0.8875, 0.475], [0.8438, 0.5417], [0.8187, 0.5917], [0.8063, 0.6417]]],
      funken: [[0.55, 0.39], [0.275, 0.54], [0.842, 0.55]],
      dampf: [[0.53, 0.44, 0], [0.275, 0.55, 0], [0.842, 0.55, 0]],
      wackler: [[0.708, 0.22, 0.105, 0.095]],
      tropfen: [[0.02, 0.265, 0.8], [0.1, 0.25, 0.82], [0.213, 0.22, 0.76], [0.387, 0.107, 0.72], [0.755, 0.098, 0.78], [0.856, 0.207, 0.8], [0.94, 0.24, 0.8]],
      vorn: {
        unten: [[0, 0.725], [0.0094, 0.6917], [0.0375, 0.6583], [0.0625, 0.6567], [0.0906, 0.6583], [0.0988, 0.6525], [0.1094, 0.6917], [0.1156, 0.6542], [0.1481, 0.6042], [0.1562, 0.6375], [0.1469, 0.6917], [0.1638, 0.6792], [0.1656, 0.7083], [0.1562, 0.7333], [0.1187, 0.74], [0.0813, 0.7417], [0.025, 0.75], [0, 0.7417]],
        oben: [[0.075, 0.0333], [0.0813, 0.1167], [0.0906, 0.1833], [0.1013, 0.2542], [0.1125, 0.1833], [0.1219, 0.1083], [0.1344, 0.0333]],
      },
    },
    12: {
      grund: '#060b11', start: 0.2, staub: '130,160,180', nebel: '90,170,190', steine: '70,86,104',
      puls: [[[0.43, 0.7], [0.35, 0.79], [0.25, 0.88], [0.13, 1]], [[0.665, 0.7], [0.74, 0.79], [0.83, 0.88], [0.95, 1]], [[0, 0.757], [0.05, 0.766], [0.12, 0.76], [0.19, 0.737], [0.215, 0.71], [0.17, 0.692]]],
      kern: [0.547, 0.452, 0.077],
      leucht: [[0.208, 0.105, 0.05], [0.887, 0.095, 0.06], [0.811, 0.217, 0.035], [0.283, 0.37, 0.035]],
      lampenFarbe: '111,245,255',
      lampen: [[0.141, 0.44, 0.03, 0.15], [0.186, 0.45, 0.022, 0.15], [0.221, 0.46, 0.022, 0.15], [0.85, 0.46, 0.022, 0.15], [0.884, 0.45, 0.022, 0.15], [0.924, 0.44, 0.03, 0.15], [0.302, 0.49, 0.06, 0.1], [0.73, 0.49, 0.06, 0.1]],
      dampf: [[0.105, 0.2, 0], [0.39, 0.53, -1], [0.705, 0.53, 1], [0.79, 0.29, 0]],
      funken: [[0.337, 0.25], [0.776, 0.235], [0.108, 0.255]],
      tropfen: [[0.06, 0.24, 0.8], [0.167, 0.18, 0.84], [0.97, 0.2, 0.78]],
      vorn: {
        unten: [[0, 0.729], [0.012, 0.708], [0.039, 0.682], [0.0625, 0.682], [0.082, 0.693], [0.1, 0.677], [0.129, 0.7], [0.145, 0.719], [0.137, 0.726], [0.086, 0.729], [0.047, 0.742], [0, 0.745]],
        oben: [[0.13, 0], [0.141, 0.0625], [0.156, 0.125], [0.166, 0.182], [0.173, 0.135], [0.1875, 0.073], [0.2, 0]],
      },
    },
  };
  const anteil = (x) => ((x % 1) + 1) % 1;
  if (typeof document === 'undefined') { globalThis.HOEHLETEST = { HOEHLEN, BREIT, OBEN, HOCH, BODEN, anteil }; return; }

  const stil = document.createElement('style');
  // zwei Bilder nebeneinander, die Ebene wandert um genau eines; darüber dieselbe Decke gespiegelt im Dunkeln
  stil.textContent = `#hoehle{position:absolute;inset:0;overflow:hidden;display:none}body.hoehle #hoehle{display:block}
#hoehle b{position:absolute;left:0;top:${OBEN * 100}%;width:${BREIT * 200}%;height:${HOCH * 100}%;will-change:transform}
#hoehle b::before,#hoehle b::after{content:'';position:absolute;inset:0;background:var(--h) 0 0/50% 100% repeat-x}
#hoehle b::before{top:-99.9%;bottom:99.9%;transform:scaleY(-1)}
#hoehle i{position:absolute;inset:0;z-index:1;background:0 0/50% 100% repeat-x;opacity:0}#hoehle.offen i{opacity:1;transition:opacity .9s}
#hoehle::after{content:'';position:absolute;inset:0;background:linear-gradient(var(--g) 14%,transparent 58%,transparent 84%,#0007)}
body.hoehle .weit,body.hoehle #tz,body.hoehle #stim,body.hoehle #dg i{display:none!important}`;
  document.head.append(stil);

  let nr = 0, ort = 0, strecke = 0, flug = 0, laerm = -9e9, brocken = [], stuecke = null, knochenAb = 0, ebene = null, bild = null, flammen = null, kern = null, wand = null, seit = 0, rieseln = null, naechstes = 3, offen = 0;
  const bilder = {}, leinwand = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const stellen = () => (ebene.firstChild.style.transform = `translate3d(${-ort * 50}%,0,0)`);
  const pfad = (n, art = '') => `img/hoehle-${String(n).padStart(2, '0')}${art}.webp`, laden = (n) => {
    for (const x in bilder) if (+x !== n && +x !== nr) delete bilder[x]; // entpackt 19 MB je Bild: nur die laufende Höhle und die nächste behalten
    return (bilder[n] ||= Object.assign(new Image(), { src: pfad(n) }));
  };
  const heran = (cx, CW) => { const N = window.NAH || 1; cx.translate(0.36 * CW * (1 - N), ((BODEN * CW * 16) / 9) * (1 - N)); return CW * N; }; // gibt die Breite zurück, in der gemalt wird
  const da = () => bild && bild.complete && bild.naturalWidth > 0;

  // Nur die hellen, warmen Bildpunkte der gemalten Flamme, damit sie sich ohne den Fels dahinter bewegt
  const geliehen = new Image(); // Flamme aus der Knochengrube, für Höhlen ohne gemalte Flammen
  function flamme([x, y, h]) {
    const W = bild.naturalWidth, H = bild.naturalHeight, b = h * 0.55, c = leinwand(Math.round(b * W / 2), Math.round(h * H / 2)), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(bild, (x - b / 2) * W, (y - h) * H, b * W, h * H, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) p[i + 3] = 255 * Math.max(0, Math.min(1, (p[i] - 190) / 45)) * Math.max(0, Math.min(1, (p[i] - p[i + 2] - 70) / 50));
    g.putImageData(d, 0, 0);
    return c;
  }
  // Ein Stück aus dem gemalten Bild, entlang eines Umrisses. dunkel: 0 bis 1 abdunkeln; weich: oben auslaufen lassen
  function schnitt(punkte, breit, dunkel, weich) {
    const W = bild.naturalWidth, H = bild.naturalHeight, x = punkte.map((p) => p[0] * W), y = punkte.map((p) => p[1] * H), x0 = Math.min(...x), y0 = Math.min(...y), b = Math.max(...x) - x0, h = Math.max(...y) - y0;
    const m = breit / b, c = leinwand(Math.round(breit), Math.round(h * m)), g = c.getContext('2d');
    g.save();
    g.beginPath();
    x.forEach((p, i) => g[i ? 'lineTo' : 'moveTo']((p - x0) * m, (y[i] - y0) * m));
    g.clip();
    g.drawImage(bild, x0, y0, b, h, 0, 0, c.width, c.height);
    g.restore();
    if (dunkel) (g.globalCompositeOperation = 'source-atop'), (g.fillStyle = `rgba(0,0,0,${dunkel})`), g.fillRect(0, 0, c.width, c.height);
    if (weich) {
      const v = g.createLinearGradient(0, 0, 0, c.height * 0.5);
      v.addColorStop(0, '#0000'); v.addColorStop(1, '#000');
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = v; g.fillRect(0, 0, c.width, c.height);
    }
    return c;
  }
  // Ovales Stück mit weichem Rand: liegt es leicht gedreht über dem Original, sieht man keine Kante
  function oval([x, y, b, h]) {
    const W = bild.naturalWidth, H = bild.naturalHeight, c = leinwand(Math.round((b * W) / 2), Math.round((h * H) / 2)), g = c.getContext('2d');
    g.drawImage(bild, x * W, y * H, b * W, h * H, 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in';
    g.scale(c.width, c.height);
    const v = g.createRadialGradient(0.5, 0.5, 0.36, 0.5, 0.5, 0.5);
    v.addColorStop(0, '#000'); v.addColorStop(1, '#0000');
    g.fillStyle = v;
    g.fillRect(0, 0, 1, 1);
    return c;
  }
  function vorbereiten(k) {
    if (!stuecke) {
      stuecke = {};
      if (k.knochen) stuecke.knochen = schnitt(k.knochen, 60);
      if (k.vorn) (stuecke.unten = schnitt(k.vorn.unten, 300, 0.62)), (stuecke.oben = schnitt(k.vorn.oben, 200, 0.68, true));
      (k.wackler || []).forEach((w, i) => (stuecke['w' + i] = oval(w)));
    }
    if (k.rad && !stuecke.rad) stuecke.rad = k.rad.map(([x, y, radius]) => {
      const W = bild.naturalWidth, r = Math.round(radius * W), c = leinwand(r * 2, r * 2), g = c.getContext('2d');
      g.beginPath();
      g.arc(r, r, r, 0, 6.29);
      g.clip();
      g.drawImage(bild, x * W - r, y * bild.naturalHeight - r, 2 * r, 2 * r, 0, 0, 2 * r, 2 * r);
      return c;
    });
    if (k.feuer && !flammen) flammen = k.feuer.map(k.fremdeFlamme ? () => geliehen : flamme);
    if (k.kern && !kern) {
      const W = bild.naturalWidth, r = Math.round(k.kern[2] * W * 0.8);
      kern = leinwand(r * 2, r * 2);
      const g = kern.getContext('2d'), v = g.createRadialGradient(r, r, r * 0.6, r, r, r);
      g.drawImage(bild, k.kern[0] * W - r, k.kern[1] * bild.naturalHeight - r, 2 * r, 2 * r, 0, 0, 2 * r, 2 * r);
      v.addColorStop(0, '#000'); v.addColorStop(1, '#0000');
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = v; g.fillRect(0, 0, 2 * r, 2 * r);
    }
  }
  const schein = {};
  function licht(cx, x, y, r, farbe, a) {
    let c = schein[farbe];
    if (!c) {
      c = schein[farbe] = leinwand(64, 64);
      const g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      v.addColorStop(0, `rgba(${farbe},1)`); v.addColorStop(0.4, `rgba(${farbe},.35)`); v.addColorStop(1, `rgba(${farbe},0)`);
      g.fillStyle = v; g.fillRect(0, 0, 64, 64);
    }
    cx.globalAlpha = a;
    cx.drawImage(c, x - r, y - r, 2 * r, 2 * r);
  }
  const wurf = (n) => anteil(Math.sin(n * 91.7) * 43758.5);
  // ab und zu: liefert die Sekunden seit dem letzten Auslösen, jede Stelle j mit eigenem Takt um p Sekunden
  const seitdem = (t, j, p) => { const q = p * (0.75 + 0.5 * wurf(j + 0.3)); return anteil(t / q + wurf(j * 7 + 1)) * q; };

  // Effekte, die im Bild sitzen und mit ihm wandern. u: Umrechnung und Takt
  const MALER = {
    schatten(cx, liste, { t, B, X, Y, zu }) {
      liste.forEach(([x, y, r], i) => {
        const R = r * B, f = Math.sin(t * 2.3 + i * 2) + 0.5 * Math.sin(t * 7.7 + i);
        if (zu(x, R * 2)) licht(cx, X(x) + f * R * 0.3, Y(y) - Math.abs(f) * R * 0.12, R * (1.25 + 0.12 * f), '0,0,0', 0.42 + 0.1 * f);
      });
    },
    augen(cx, liste, { k, t, X, Y, zu, laut }) {
      liste.forEach(([x, y], i) => {
        const s = seitdem(t, i + 60, 8), auf = Math.min(1, s * 3, (3.2 - s) * 6) * (laut > 0 || offen ? 0 : 1);
        if (auf <= 0 || !zu(x, 100)) return;
        const lid = Math.abs(s - 1.6) < 0.09 || Math.abs(s - 1.95) < 0.07 ? 0.1 : 1, w = 9 * Math.sin(s * 2.2);
        for (const d of [-34, 34]) {
          cx.globalCompositeOperation = 'lighter';
          licht(cx, X(x) + d + w, Y(y), 62, k.augenFarbe || '255,190,60', 0.5 * auf * lid);
          cx.globalAlpha = auf;
          cx.fillStyle = '#ffe9a0';
          cx.beginPath();
          cx.ellipse(X(x) + d + w, Y(y), 19, 14 * lid, d > 0 ? -0.25 : 0.25, 0, 6.29);
          cx.fill();
          cx.globalCompositeOperation = 'source-over';
          cx.fillStyle = '#1a0d02';
          cx.beginPath();
          cx.ellipse(X(x) + d + w * 1.5, Y(y), 5, 12 * lid, 0, 0, 6.29);
          cx.fill();
        }
      });
    },
    wackler(cx, liste, { k, B, h, t, X, Y, zu, laut }) {
      if (!laut || !stuecke || offen) return;
      liste.forEach(([x, y, b, hoch], i) => {
        const c = stuecke['w' + i];
        if (!c || !zu(x + b / 2, b * B)) return;
        cx.save();
        cx.translate(X(x + b / 2), Y(y + hoch));
        cx.rotate(Math.sin(t * 34 + i) * 0.035 * laut);
        cx.globalAlpha = 1;
        cx.drawImage(c, (-b * B) / 2, -hoch * h, b * B, hoch * h);
        cx.restore();
      });
    },
    feuer(cx, liste, { k, t, B, h, X, Y, zu, spar }) {
      const farbe = k.feuerFarbe || '255,140,50';
      liste.forEach(([x, y, hoch], i) => {
        const H = hoch * h, W = hoch * 0.55 * B, f = 0.5 + 0.28 * Math.sin(t * 7.1 + i * 2) + 0.22 * Math.sin(t * 12.7 + i * 5), wx = Math.sin(t * 1.7 + i * 2) + 0.4 * Math.sin(t * 5.3 + i);
        if (!zu(x, H * 5)) return;
        cx.globalCompositeOperation = 'lighter';
        licht(cx, X(x), Y(y) - H * 0.4, H * (2.8 + 0.4 * f), farbe, 0.24 + 0.26 * f);
        licht(cx, X(x) + wx * H * 1.1, Y(y) - H * (0.9 + 0.5 * f), H * 2.4, farbe, 0.1 + 0.14 * f); // der Schein wandert über die Wand
        if (hoch > 0.05) { // und über den Boden
          cx.save();
          cx.translate(X(x) + wx * H * 0.8, Y(0.8));
          cx.scale(1, 0.22);
          licht(cx, 0, 0, H * (3 + 0.6 * f), farbe, 0.16 + 0.2 * f);
          cx.restore();
        }
        cx.globalCompositeOperation = 'source-over';
        const s = flammen && flammen[i];
        if (s && (s !== geliehen || s.naturalWidth)) for (const v of spar ? [0] : [0, 1]) {
          const w = Math.sin(t * (5.3 + v * 2.1) + i * 1.7 + v * 2);
          cx.save();
          cx.translate(X(x), Y(y));
          cx.transform(1, 0, w * 0.2, 1.15 + 0.28 * Math.sin(t * (8.3 + v) + i + v * 3), 0, 0);
          cx.globalAlpha = v ? 0.55 : 0.9;
          cx.drawImage(s, (-W / 2) * (v ? 0.8 : 1), -H, W * (v ? 0.8 : 1), H);
          cx.restore();
        }
        cx.fillStyle = '#ffc060';
        for (let j = 0; j < (spar ? 3 : 5); j++) { // Funken steigen auf
          const q = anteil(t * 0.45 + wurf(i * 9 + j)), g = 13 * (1 - q) + 3;
          cx.globalAlpha = 0.9 * (1 - q);
          cx.fillRect(X(x) + (wurf(i * 7 + j) - 0.5) * W * 0.6 + Math.sin(t * 2 + j * 3) * 30 * q, Y(y) - H * (0.6 + q * 2), g, g);
        }
      });
    },
    kern(cx, [x, y, r], { k, t, B, X, Y, zu, spar, laut }) {
      if (!zu(x, B * 0.45)) return;
      const R = r * B, p = Math.min(1, 0.5 + 0.5 * Math.sin(t * 1.9) + laut * 0.6), farbe = k.kernFarbe || '60,215,235';
      if (kern) for (const v of [0.45, -0.7]) {
        cx.save();
        cx.translate(X(x), Y(y));
        cx.rotate(t * v);
        cx.globalAlpha = v > 0 ? 0.9 : 0.5;
        cx.drawImage(kern, -R * 0.8, -R * 0.8, R * 1.6, R * 1.6);
        cx.restore();
      }
      cx.globalCompositeOperation = 'lighter';
      licht(cx, X(x), Y(y), R * (3.4 + 0.7 * p), farbe, 0.22 + 0.26 * p);
      licht(cx, X(x), Y(y), R * (0.7 + 0.15 * p), '190,255,255', 0.45 + 0.35 * p);
      const z = Math.floor(t * 9); // Blitze vom Kern zum Ring, neunmal je Sekunde neu
      cx.strokeStyle = `rgb(${farbe})`;
      for (let j = 0; j < (spar ? 3 : 5); j++) {
        const w = wurf(z + j * 31) * 6.283;
        cx.globalAlpha = 0.95 * wurf(z * 3 + j);
        cx.lineWidth = 8;
        cx.beginPath();
        for (let q = 0; q < 6; q++) {
          const a = w + (wurf(z + j * 7 + q * 13) - 0.5) * 0.4, s = R * (0.35 + 0.15 * q);
          cx[q ? 'lineTo' : 'moveTo'](X(x) + Math.cos(a) * s, Y(y) + Math.sin(a) * s);
        }
        cx.stroke();
      }
      const s = anteil(t / 3.4); // Druckwelle über Wand und Boden
      if (s < 0.5) {
        const e = s * 2;
        cx.globalAlpha = 0.75 * (1 - e) ** 1.3;
        cx.lineWidth = 34 * (1 - e) + 5;
        cx.beginPath();
        cx.arc(X(x), Y(y), R * (1.3 + 3.4 * e), 0, 6.29);
        cx.stroke();
        cx.beginPath();
        cx.ellipse(X(x), Y(0.72), R * (1 + 6 * e), R * (0.15 + 1.1 * e), 0, 0, Math.PI);
        cx.stroke();
      }
    },
    rad(cx, liste, { t, B, X, Y, zu }) {
      if (!stuecke || !stuecke.rad) return;
      liste.forEach(([x, y, r], i) => {
        const R = r * B;
        if (!zu(x, R)) return;
        cx.save();
        cx.translate(X(x), Y(y));
        cx.rotate(t * (i % 2 ? -0.7 : 0.22));
        cx.globalAlpha = 1;
        cx.drawImage(stuecke.rad[i], -R, -R, 2 * R, 2 * R);
        cx.restore();
      });
    },
    leucht(cx, liste, { k, t, B, X, Y, zu }) {
      if (offen) return; // die Ritzen der Tür leuchten nur, solange sie zu ist
      cx.globalCompositeOperation = 'lighter';
      liste.forEach(([x, y, r], i) => zu(x, r * B) && licht(cx, X(x), Y(y), r * B * (1 + 0.15 * Math.sin(t * 1.3 + i * 1.9)), k.leuchtFarbe || '70,225,245', 0.4 + 0.35 * Math.sin(t * 1.3 + i * 1.9)));
    },
    puls(cx, linien, { k, t, X, Y, zu, spar }) {
      if (offen) return; // die offene Tür steht davor
      const g = k.pulsGross || 95;
      cx.globalCompositeOperation = 'lighter';
      linien.forEach((l, i) => {
        if (!l.some(([x]) => zu(x, 80))) return;
        for (let j = 0, n = spar ? 7 : 12; j < n; j++) { // Kopf mit Schweif
          const s = (anteil(t / 2.6 + i * 0.37) * 1.35 - j * (0.3 / n)) * (l.length - 1), q = Math.floor(s);
          if (s < 0 || q >= l.length - 1) continue;
          const [a, b] = [l[q], l[q + 1]], v = s - q;
          licht(cx, X(a[0] + (b[0] - a[0]) * v), Y(a[1] + (b[1] - a[1]) * v), g * (1 - (0.53 * j) / n), k.pulsFarbe || '90,235,255', 1 - j / n);
        }
      });
    },
    lampen(cx, liste, { k, t, X, Y, zu }) {
      cx.fillStyle = `rgb(${k.lampenFarbe || '255,190,90'})`;
      liste.forEach(([x, y, b, l], i) => {
        if (!zu(x, 200)) return;
        for (let j = 0; j < 6; j++) if (wurf(Math.floor(t * 3 + wurf(j + i) * 9) + j * 17 + i * 5) > 0.5) (cx.globalAlpha = 0.85), cx.fillRect(X(x + b * wurf(j + i * 3)), Y(y + l * wurf(j * 5 + i)), 17, 10);
      });
    },
    dampf(cx, liste, { t, X, Y, zu, spar }) {
      liste.forEach(([x, y, wohin], i) => {
        const s = seitdem(t, i + 20, 3.6);
        if (s > 2.4 || !zu(x, 500)) return;
        for (let j = 0, n = spar ? 6 : 10; j < n; j++) {
          const v = s - j * (1.1 / n);
          if (v <= 0 || v > 1.3) continue;
          const e = v / 1.3;
          licht(cx, X(x) + wohin * 330 * Math.sqrt(e) + (wurf(j + i) - 0.5) * 60 * e, Y(y) - (wohin ? 90 * e * e : 330 * Math.sqrt(e)), 45 + 130 * e, '205,225,235', 0.6 * (1 - e));
        }
      });
    },
    funken(cx, liste, { t, X, Y, zu, spar }) {
      liste.forEach(([x, y], i) => {
        const s = seitdem(t, i + 40, 5);
        if (s > 1.3 || !zu(x, 300)) return;
        cx.globalCompositeOperation = 'lighter';
        if (s < 0.35) licht(cx, X(x), Y(y), 170, '190,235,255', wurf(Math.floor(t * 22)) * 0.9);
        cx.strokeStyle = '#ffe2a0';
        cx.lineWidth = 7;
        for (let j = 0, n = spar ? 8 : 14; j < n; j++) {
          const v = s - wurf(j) * 0.35, q = (wurf(j * 3 + i) - 0.5) * 560;
          if (v < 0 || v > 0.9) continue;
          const px = X(x) + q * v, py = Y(y) - 160 * v + 1300 * v * v;
          cx.globalAlpha = 1 - v / 0.9;
          cx.beginPath();
          cx.moveTo(px, py);
          cx.lineTo(px - q * 0.04, py - (2600 * v - 160) * 0.035);
          cx.stroke();
        }
      });
    },
    tropfen(cx, liste, { t, X, Y, zu }) {
      liste.forEach(([x, y, boden], i) => {
        const s = seitdem(t, i, 3.6), px = X(x);
        if (!zu(x, 160)) return;
        const weg = Y(boden) - Y(y), v = s - 0.9, faellt = Math.sqrt((2 * weg) / 5200);
        cx.fillStyle = '#cfe6f2';
        cx.strokeStyle = '#cfe6f2';
        if (s < 0.9) { // wächst an der Spitze
          cx.globalAlpha = 0.9;
          cx.beginPath();
          cx.ellipse(px, Y(y) + 8 * s, 9 * s, 15 * s, 0, 0, 6.29);
          cx.fill();
        } else if (v < faellt) {
          cx.globalAlpha = 0.9;
          cx.beginPath();
          cx.ellipse(px, Y(y) + 2600 * v * v, 8, 22, 0, 0, 6.29);
          cx.fill();
        } else if (v < faellt + 1.1) { // Spritzer und Ringe
          const e = (v - faellt) / 1.1;
          for (const d of [0, 0.22]) if (e > d) {
            cx.globalAlpha = 0.75 * (1 - e);
            cx.lineWidth = 6;
            cx.beginPath();
            cx.ellipse(px, Y(boden), 150 * (e - d) + 8, 36 * (e - d) + 2, 0, 0, 6.29);
            cx.stroke();
          }
          if (e < 0.35) for (const q of [-1, -0.3, 0.5, 1]) cx.fillRect(px + q * 190 * e, Y(boden) - 330 * e * (1 - e / 0.35), 9, 9);
        }
      });
    },
    teilchen(cx, { farbe, n, steigt, gross = 14, blatt }, { t, X, Y, zu, spar }) {
      cx.globalCompositeOperation = blatt ? 'source-over' : 'lighter';
      cx.fillStyle = `rgb(${farbe})`;
      for (let j = 0; j < (spar ? n / 2 : n); j++) {
        const q = anteil(t * steigt * (0.6 + 0.8 * wurf(j + 3)) + wurf(j * 11)), x = wurf(j * 5) + 0.012 * Math.sin(t * 1.3 + j * 2), g = gross * (0.6 + 0.8 * wurf(j * 7));
        if (!zu(x, 60)) continue;
        cx.globalAlpha = 0.75 * Math.min(1, q * 6, (1 - q) * 6);
        cx.fillRect(X(x), Y(0.78 * (1 - q)), blatt ? g * 2 : g, blatt ? Math.max(3, g * 1.4 * Math.abs(Math.cos(t * 2 + j))) : g);
      }
    },
    kammer(cx, [x, y, r], { t, B, X, Y, zu }) { // Licht aus der offenen Kammer
      if (!offen || !zu(x, B * 0.5)) return;
      const a = Math.min(1, (performance.now() - offen) / 900), f = a * (0.85 + 0.15 * Math.sin(t * 4));
      cx.globalCompositeOperation = 'lighter';
      licht(cx, X(x), Y(y), r * B * 3.2, '255,205,90', 0.6 * f);
      licht(cx, X(x), Y(y), r * B * 1.2, '255,240,190', 0.6 * f);
      cx.fillStyle = 'rgb(255,215,120)';
      for (let j = 0; j < 7; j++) {
        const w = Math.PI * (0.72 + 0.1 * j) + 0.05 * Math.sin(t + j * 2), l = r * B * 4 * a;
        cx.globalAlpha = 0.09 * f;
        cx.beginPath();
        cx.moveTo(X(x), Y(y));
        cx.lineTo(X(x) + Math.cos(w - 0.07) * l, Y(y) - Math.sin(w - 0.07) * l);
        cx.lineTo(X(x) + Math.cos(w + 0.07) * l, Y(y) - Math.sin(w + 0.07) * l);
        cx.fill();
      }
    },
  };

  // Effekte über die ganze Bühne, einmal je Bild
  const EINMAL = {
    nebel(cx, farbe, { t, H, CW, spar }) {
      for (let j = 0, n = spar ? 5 : 8; j < n; j++) {
        const w = CW * (0.45 + 0.25 * wurf(j)), x = (anteil(wurf(j * 3) + t * 0.012 * (1 + wurf(j * 5)) - strecke * 0.55) * 1.9 - 0.45) * CW;
        cx.save();
        cx.translate(x, H * (0.845 + 0.05 * wurf(j * 7)) + 14 * Math.sin(t * 0.6 + j));
        cx.scale(1, 0.17);
        licht(cx, 0, 0, w, farbe, 0.44 + 0.1 * Math.sin(t * 0.5 + j * 2));
        cx.restore();
      }
    },
    staub(cx, farbe, { t, H, CW, spar }) {
      if (t > naechstes) (rieseln = { x: Math.random() * CW, t }), (naechstes = t + 4 + Math.random() * 5);
      if (!rieseln) return;
      cx.fillStyle = `rgb(${farbe})`;
      for (let j = 0; j < (spar ? 16 : 30); j++) {
        const v = t - rieseln.t - wurf(j) * 0.9, y = 0.42 + 0.27 * v * v;
        if (v < 0 || y > 0.86) continue;
        cx.globalAlpha = 0.6 * (1 - (y - 0.42) / 0.5);
        cx.fillRect(rieseln.x + (wurf(j * 3) - 0.5) * 110 * (1 + v), y * H, 9 + 9 * wurf(j * 9), 14 + 26 * v);
      }
    },
    knochen(cx, _, { t, H, CW }) { // fällt aus der Decke, springt einmal auf und bleibt kurz liegen
      const c = stuecke && stuecke.knochen;
      if (t > knochenAb + 4) knochenAb = t + 6 + Math.random() * 8;
      const v = t - knochenAb;
      if (!c || v < 0) return;
      const x0 = CW * (0.35 + 0.5 * wurf(Math.floor(knochenAb))), fall = 0.72, unten = H * 0.855, oben = H * 0.42;
      let x = x0, y = unten, w = 1.45;
      if (v < fall) (y = oben + (unten - oben) * (v / fall) ** 2), (w = v * 9);
      else if (v < fall + 0.45) { const e = (v - fall) / 0.45; (y = unten - 230 * 4 * e * (1 - e)), (x += 130 * e), (w = 6.48 + e * 1.25); } else (x += 130), (w = 7.73);
      cx.save();
      cx.globalAlpha = Math.min(1, v * 8, (4 - v) * 2);
      cx.translate(x, y);
      cx.rotate(w);
      cx.drawImage(c, -46, -120, 92, 240);
      cx.restore();
    },
    steine(cx, farbe, { H }) {
      const jetzt = performance.now(), oben = H * 0.41, unten = H * 0.865;
      brocken = brocken.filter((p) => jetzt - p.t < 1900);
      for (const p of brocken) {
        const v = (jetzt - p.t) / 1000, fall = 0.75 + 0.15 * wurf(p.z);
        if (v < 0) continue;
        let y = oben + (unten - oben) * (v / fall) ** 2, x = p.x + p.q * Math.min(v, fall);
        if (v > fall) { // springt einmal, dann Staub
          const e = Math.min(1, (v - fall) / 0.4);
          y = unten - 110 * 4 * e * (1 - e) * (0.5 + wurf(p.z + 1));
          x += p.q * e;
          if (v < fall + 0.6) licht(cx, p.x + p.q * fall, unten, 60 + 260 * (v - fall), farbe, 0.4 * (1 - (v - fall) / 0.6));
        }
        cx.save();
        cx.globalAlpha = Math.min(1, (1.9 - v) * 2.5);
        cx.translate(x, y);
        cx.rotate(p.z + v * 5 * (v > fall + 0.4 ? 0 : 1));
        cx.fillStyle = `rgb(${farbe})`;
        cx.strokeStyle = '#0c0a08';
        cx.lineWidth = 7;
        cx.beginPath();
        for (let j = 0; j < 6; j++) { const a = j * 1.047, r = p.g * (0.7 + 0.5 * wurf(p.z + j)); cx[j ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
        cx.closePath();
        cx.stroke();
        cx.fill();
        cx.clip(); // Schattenseite und Lichtkante, sonst wirkt der Brocken flach
        cx.fillStyle = 'rgba(0,0,0,.45)';
        cx.fillRect(-p.g * 2, p.g * 0.1, p.g * 4, p.g * 2);
        cx.fillStyle = 'rgba(255,235,200,.22)';
        cx.fillRect(-p.g * 2, -p.g * 2, p.g * 4, p.g * 1.5);
        cx.restore();
      }
    },
    tiere(cx, anzahl, { t, H, CW, spar }) {
      if (performance.now() - flug > 11000) flug = performance.now() + Math.random() * 5000;
      const v = (performance.now() - flug) / 1000;
      if (v < 0 || v > 4.2) return;
      const z = Math.floor(flug), vonX = CW * (0.45 + 0.35 * wurf(z)), n = spar ? Math.ceil(anzahl * 0.7) : anzahl;
      for (let j = 0; j < n; j++) {
        const s = v - 0.09 * j - 0.4 * wurf(j + z), e = s / 2.6;
        if (e <= 0 || e >= 1) continue;
        const links = wurf(j * 3 + z) < 0.7 ? -1 : 1, w = 0.7 + 0.7 * wurf(j * 5);
        const x = vonX + links * CW * (0.95 * e * (0.6 + 0.7 * wurf(j))) + 60 * Math.sin(s * 5 + j), y = H * (0.5 + 0.1 * Math.sin(Math.min(1, e * 2.4) * Math.PI) - 0.17 * e + 0.05 * wurf(j * 7)) + 34 * Math.sin(s * 9 + j);
        const f = Math.sin(s * 25 + j * 2), S = 62 * w * Math.min(1, 0.4 + e * 3);
        cx.save();
        cx.translate(x, y);
        cx.scale(links * S, S);
        cx.rotate(-0.15);
        cx.globalAlpha = Math.min(1, e * 8, (1 - e) * 6);
        cx.fillStyle = '#17110f';
        cx.strokeStyle = 'rgba(214,150,90,.55)'; // Feuerschein auf der Kante, sonst verschwinden sie vor dem Fels
        cx.lineWidth = 0.07;
        cx.beginPath();
        cx.moveTo(0.18, -0.38); // Ohren, dann Flügel mit Zacken, dann Rumpf
        cx.lineTo(0.1, -0.2);
        cx.quadraticCurveTo(0.7, -0.75 * f - 0.2, 1.5, -0.8 * f);
        cx.quadraticCurveTo(1.1, -0.35 * f + 0.1, 1.05, 0.1 - 0.35 * f);
        cx.quadraticCurveTo(0.75, 0, 0.6, 0.25 - 0.15 * f);
        cx.quadraticCurveTo(0.35, 0.1, 0, 0.5);
        cx.quadraticCurveTo(-0.35, 0.1, -0.6, 0.25 - 0.15 * f);
        cx.quadraticCurveTo(-0.75, 0, -1.05, 0.1 - 0.35 * f);
        cx.quadraticCurveTo(-1.1, -0.35 * f + 0.1, -1.5, -0.8 * f);
        cx.quadraticCurveTo(-0.7, -0.75 * f - 0.2, -0.1, -0.2);
        cx.lineTo(-0.18, -0.38);
        cx.lineTo(0, -0.24);
        cx.closePath();
        cx.fill();
        cx.stroke();
        cx.restore();
      }
    },
  };

  window.HOEHLE = {
    an: false,
    hat: (n) => !!HOEHLEN[n],
    kammer: (n) => !!HOEHLEN[n]?.kammer,
    // Vorab laden und entpacken, damit der Wechsel kein leeres Bild zeigt. Fertig auch, wenn das Bild fehlt
    vorladen: (n) => (HOEHLEN[n] ? laden(n).decode().catch(() => {}) : Promise.resolve()),
    // Nach dem Sieg: die Kammer geht auf
    oeffnen() {
      if (!nr || !HOEHLEN[nr].kammer || offen) return;
      offen = performance.now();
      ebene.classList.add('offen');
      // Kamera näher: läge die Kammer am Bildrand oder draußen, schwenkt die Wand sie weich ins Bild (bevor die Beute fliegt)
      const N = window.NAH || 1, x = HOEHLEN[nr].kammer[0], s = 0.36 + (anteil(x - ort) * BREIT - 0.36) * N;
      if (N > 1 && (s < 0.15 || s > 0.85)) {
        const von = ort, um = anteil(x - 0.5 / BREIT - ort + 0.5) - 0.5, t0 = offen, hier = nr;
        const schwenk = () => { if (nr !== hier || offen !== t0) return; const u = Math.min(1, (performance.now() - t0) / 800); ort = anteil(von + um * u * u * (3 - 2 * u)); stellen(); if (u < 1) requestAnimationFrame(schwenk); };
        requestAnimationFrame(schwenk);
      }
    },
    boden: (CW) => (BODEN * CW * 16) / 9 - 6,
    // n = Nummer des Dungeons, 0 = draußen; letzte = Kammer des Wächters, erst dort kommt das Bild der offenen Schatzkammer dazu
    setzen(n, neu, letzte) {
      n = HOEHLEN[n] ? n : 0;
      if (n && neu) (ort = HOEHLEN[n].start || 0), (seit = performance.now());
      if (neu || n !== nr) (offen = 0), ebene?.classList.remove('offen');
      if (n !== nr) {
        const alt = nr;
        nr = n;
        flammen = kern = wand = rieseln = stuecke = null;
        brocken = [];
        this.an = !!n;
        window.RANDRISS = !n; // drinnen kommen die Gegner aus dem Dunkel statt aus einem Portal
        document.body.classList.toggle('hoehle', !!n);
        if (n) {
          if (!ebene) {
            ebene = Object.assign(document.createElement('div'), { id: 'hoehle', innerHTML: '<b></b>' });
            document.getElementById('stim').before(ebene);
          }
          bild = laden(n);
          if (HOEHLEN[n].fremdeFlamme) geliehen.src ||= 'img/flamme.webp';
          ebene.style.setProperty('--h', `url("${pfad(n)}")`);
          ebene.firstChild.innerHTML = HOEHLEN[n].kammer ? '<i></i>' : '';
          ebene.style.setProperty('--g', HOEHLEN[n].grund);
          ebene.style.backgroundColor = HOEHLEN[n].grund;
        } else {
          bild = null; // draußen: Speicher freigeben
          delete bilder[alt];
          ebene.style.setProperty('--h', 'none');
          ebene.firstChild.innerHTML = '';
        }
      }
      // Kamera näher (window.NAH): um Mech und Fahrlinie vergrößern, wie Figuren und Landschaft
      if (ebene) Object.assign(ebene.style, { transformOrigin: `36% ${BODEN * 100}%`, transform: `scale(${window.NAH || 1})` });
      if (letzte && HOEHLEN[n]?.kammer) ebene.firstChild.firstChild.style.backgroundImage = `url("${pfad(n, '-auf')}")`;
      if (n) stellen(), (flug = performance.now() + (neu ? 1300 : 700)); // neue Kammer: die Fledermäuse fliegen auf
    },
    // Einschlag: Steine bröckeln, Gemaltes wackelt, Augen verschwinden. x in Bühnen-Einheiten
    treffer(x) {
      const jetzt = performance.now(), k = HOEHLEN[nr];
      if (!nr || window.EFFEKTE === 'aus' || jetzt - laerm < 1500) return;
      laerm = jetzt;
      if (!k.steine) return;
      const n = window.EFFEKTE === 'sparsam' ? 4 : 7;
      for (let j = 0; j < n; j++) brocken.push({ t: jetzt + Math.random() * 260, x: x + (Math.random() - 0.5) * 900, g: 16 + Math.random() * 34, z: Math.random() * 100, q: (Math.random() - 0.5) * 160 });
    },
    // d in Bühnen-Einheiten, CW = Breite der Bühne darin
    fahren(d, CW) {
      if (!nr) return;
      ort = anteil(ort + d / CW / BREIT);
      strecke += d / CW;
      stellen();
    },
    // hinter Mech und Gegnern
    malen(cx, CW) {
      if (!nr || !da() || window.EFFEKTE === 'aus') return;
      const k = HOEHLEN[nr];
      try { vorbereiten(k); } catch (e) { flammen ||= []; stuecke ||= {}; } // Bild nicht lesbar: dann fehlen nur die ausgeschnittenen Teile
      cx.save();
      const C = heran(cx, CW), t = performance.now() / 1000, B = BREIT * C, H = (C * 16) / 9, h = HOCH * H, spar = window.EFFEKTE === 'sparsam', L = Math.max(0, 1 - (t - laerm / 1000) / 0.9);
      for (const kopie of [0, 1]) {
        const X = (x) => (x - ort + kopie) * B;
        const u = { k, t, B, h, H, CW: C, spar, laut: L, X, Y: (y) => OBEN * H + y * h, zu: (x, r) => X(x) + r > 0 && X(x) - r < C };
        for (const n in k) if (MALER[n]) MALER[n](cx, k[n], u), (cx.globalCompositeOperation = 'source-over');
      }
      const u = { k, t, B, h, H, CW: C, spar };
      for (const n in k) if (EINMAL[n]) EINMAL[n](cx, k[n], u), (cx.globalCompositeOperation = 'source-over');
      cx.restore();
    },
    // vor Mech und Gegnern, nur oben und ganz unten: der Kampf bleibt frei
    vorn(cx, CW) {
      if (!nr || !stuecke || window.EFFEKTE === 'aus') return;
      const H = (CW * 16) / 9;
      cx.save();
      for (const [art, liste] of [['oben', [[0.15, 0.34], [0.95, 0.27], [1.5, 0.4], [2.2, 0.3]]], ['unten', [[0.5, 0.52], [1.2, 0.38], [1.9, 0.58], [2.5, 0.42]]]]) {
        const c = stuecke[art];
        if (c) for (const [ort0, breit] of liste) { // zieht 1,9-mal so schnell wie die Wand
          const x = (anteil((ort0 - strecke * 1.9 * (window.NAH || 1)) / 3) * 3 - 0.7) * CW, w = breit * CW, g = (w * c.height) / c.width;
          if (x > CW) continue;
          cx.drawImage(c, x, art === 'oben' ? H * 0.2 : H * 0.905, w, art === 'oben' ? Math.min(g, H * 0.24) : g);
        }
      }
      cx.restore();
    },
    // Ganz vorn: Beute fliegt im Bogen aus der offenen Kammer zum Mech (zielX, zielY in Bühnen-Einheiten)
    beute(cx, CW, zielX, zielY) {
      if (!nr || !offen || window.EFFEKTE === 'aus') return;
      const [x, y] = HOEHLEN[nr].kammer, B = BREIT * CW, H = (CW * 16) / 9, s = (performance.now() - offen) / 1000 - 0.8, n = window.EFFEKTE === 'sparsam' ? 14 : 26;
      const vonX = (anteil(x - ort) > 1 / BREIT + 0.2 ? anteil(x - ort) - 1 : anteil(x - ort)) * B, vonY = (OBEN + y * HOCH) * H;
      const N = window.NAH || 1, ax = 0.36 * CW, ay = BODEN * H, qx = ax + (vonX - ax) * N, qy = ay + (vonY - ay) * N; // Kammer steht vergrößert, das Ziel (Mech) nicht noch einmal
      cx.save();
      for (let j = 0; j < n; j++) {
        const u = (s - j * (1.3 / n)) / 0.9;
        if (u <= 0 || u >= 1) continue;
        const e = u * u * (3 - 2 * u), g = 17 + 9 * wurf(j);
        cx.globalAlpha = Math.min(1, u * 8, (1 - u) * 8);
        cx.fillStyle = ['#ffe58a', '#f2b632', '#fff3c4'][j % 3];
        cx.strokeStyle = '#7a4d0c';
        cx.lineWidth = 3;
        cx.beginPath();
        cx.ellipse(qx + (zielX - qx) * e, qy + (zielY - qy) * e - Math.sin(u * Math.PI) * H * (0.06 + 0.07 * wurf(j * 3)), g * Math.max(0.3, Math.abs(Math.cos(u * 9 + j))), g, 0, 0, 6.29);
        cx.fill();
        cx.stroke();
      }
      cx.restore();
    },
    // Ganz vorn: Die Sicht fährt durch das Felsloch des Eingangs hinein
    eingang(cx, CW) {
      if (nr && !da()) seit = performance.now(); // Bild lädt noch
      const u = (performance.now() - seit) / 1900, H = (CW * 16) / 9;
      if (!nr || u >= 1 || !da() || window.EFFEKTE === 'aus' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (!wand) { // Fels aus der Decke des Bildes, abgedunkelt
        wand = leinwand(670, 1191);
        const g = wand.getContext('2d'), W = bild.naturalWidth, s = bild.naturalHeight * 0.16, z = 1191 / 6;
        for (let i = 0; i < 6; i++) { g.save(); g.translate(0, (i + (i % 2)) * z); g.scale(1, i % 2 ? -1 : 1); g.drawImage(bild, i * W * 0.07, 0, (s * 670) / z, s, 0, 0, 670, z + 1); g.restore(); }
        g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, 670, 1191);
      }
      const e = u * u * (3 - 2 * u), m = 1 + 4.2 * e, x = CW * 0.5, y = H * 0.74, loch = () => {
        for (let i = 0; i <= 44; i++) {
          const w = (i / 44) * 6.283, r = 1 + 0.16 * (wurf(i % 44) - 0.5) + (Math.sin(w) < -0.2 && i % 4 === 0 ? -0.16 : 0); // Zacken von oben
          cx[i ? 'lineTo' : 'moveTo'](x + Math.cos(w) * CW * 0.3 * r * m, y + Math.sin(w) * H * 0.15 * r * m);
        }
        cx.closePath();
      };
      cx.save();
      cx.globalAlpha = Math.min(1, (1 - u) / 0.15);
      cx.beginPath();
      cx.rect(-CW, -H, CW * 3, H * 3);
      loch();
      cx.save();
      cx.clip('evenodd');
      const q = 1 + 1.4 * e;
      cx.drawImage(wand, x - x * q, y - y * q, CW * q, H * 1.05 * q);
      cx.restore();
      cx.lineJoin = 'round';
      for (const [b, f] of [[70 * m, 'rgba(0,0,0,.45)'], [26 * m, 'rgba(0,0,0,.7)']]) { cx.beginPath(); loch(); cx.lineWidth = b; cx.strokeStyle = f; cx.stroke(); }
      cx.restore();
    },
  };
})();
