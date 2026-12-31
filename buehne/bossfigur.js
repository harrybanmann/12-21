// Bosse aus echten Teilen an Gelenken, gemalt ist nur das Sterben (Grafik 1, 30.12.2026). Boss 1 ist das Muster.
// rahmen = [Breite, Höhe, Fußpunkt x, y] aller Bilder. Antrieb sind die Federn aus gelenke() in index.html, hier wird daraus ein Skelett.
window.BFIGUR = (() => {
  const FIGUREN = {
    1: {
      ordner: 'boss/figur-1/', rahmen: [960, 860, 480, 820],
      bild: [125, 220, 675, 705], // so liegt das alte Standbild (Treffer, Mündungen) im Rahmen
      tiefer: 178, // das alte Bild schwebte auf Düsen, diese Figur steht auf dem Boden
      vor: 195, // Halt weiter links, damit sie beim Rückstoß im Bild bleibt
      // Teil, linke obere Ecke. Reihenfolge = von hinten nach vorn. v = Bein links im Bild, h = Bein rechts im Bild
      teile: [
        ['arm-links', 294, 376],
        ['becken', 395, 509],
        ['schenkel-v', 341, 577],
        ['schenkel-h', 507, 556],
        ['fuss-v', 313, 663],
        ['bein-v', 322, 636],
        ['fuss-h', 525, 670],
        ['bein-h', 529, 635],
        ['brust', 345, 228],
        ['guertel', 400, 532],
        ['schlauch', 735, 433],
        ['arm-rechts', 627, 358],
        ['schulter-links', 268, 268],
        ['kiefer', 362, 350],
        ['kopf', 366, 308],
        ['zaehne', 362, 350],
        ['kanone', 148, 476],
        ['faust', 618, 460],
        ['schulter-rechts', 561, 222],
      ],
      rumpf: [485, 550], hals: [470, 415], kiefer: [482, 388], schulterL: [335, 400], ellbogenL: [352, 512], schulterR: [655, 415], ellbogenR: [700, 490],
      beine: { v: [[415, 590], [400, 665], [405, 755], -1], h: [[565, 585], [574, 665], [590, 765], 1] },
      // Waffe: [Teil, ruhende Mündung, Stelle der Mündung in der Haltung, Bereich im alten Standbild als x von, bis, y von, bis, alte Mündung, falls sie woanders lag]
      rohre: [['kanone', [190, 565], 2, [-999, 215, 520, 999]]], auge: [419, 384],
      // Starrer Mech, alles am Gelenk (gemalt ist nur noch das Sterben). Je Angriff [Rumpf, Kopf, Kanone, Faust-Ellbogen, Faust-Schulter]: Raketen, Visier, Brocken im hohen Bogen
      halt: 0.05,
      ziele: [[-0.05, -0.04, -0.06, -0.08, -0.06, 0], [-0.09, -0.1, -0.12, 0.1, 0.14, 0], [0.06, 0.02, 0.78, -0.12, -0.2, 0]],
      hol: [null, [0.05, 0.06, 0.05, -0.06, -0.1, 0], [-0.07, -0.03, -0.24, 0.12, 0.16, 0]],
      // Haltung: [Größe, Versatz, Mündung der Kanone, Visier]. Der Versatz hält die Füße möglichst am Platz
      posen: {
        'tod-1': [1.035, -12, [240, 660], [465, 287]], 'tod-2': [1.035, 8, [200, 690], [405, 470]], 'tod-4': [1.035, -14, [65, 635], [385, 640]],
      },
    },
    2: {
      ordner: 'boss/figur-2/', rahmen: [1050, 770, 525, 730],
      bild: [211, 119, 686, 668], tiefer: 137, vor: 130,
      teile: [
        ['fluegel-links', 424, 112],
        ['fluegel-rechts', 595, 110],
        ['werfer', 328, 152],
        ['becken', 417, 411],
        ['fuss-v', 336, 640],
        ['bein-v', 364, 596],
        ['schenkel-v', 365, 478],
        ['fuss-h', 599, 652],
        ['bein-h', 575, 592],
        ['schenkel-h', 545, 478],
        ['kanone', 222, 367],
        ['brust', 391, 232],
        ['schulter-links', 337, 250],
        ['kopf', 429, 163],
        ['faust', 571, 374],
        ['schulter-rechts', 594, 238],
      ],
      rumpf: [525, 540], hals: [540, 330], schulterL: [395, 350], ellbogenL: [400, 395], schulterR: [690, 350], ellbogenR: [728, 396],
      fluegel: { 'fluegel-links': [[545, 280], 1], 'fluegel-rechts': [[668, 246], -1] }, geschuetze: { werfer: [428, 252] },
      beine: { v: [[470, 535], [420, 600], [425, 690], -1], h: [[590, 530], [632, 612], [660, 690], 1] },
      rohre: [['kanone', [240, 528], 2, [-999, 300, 440, 999], [245, 493]], ['faust', [592, 556], 4, [540, 650, 480, 999], [595, 533]], ['werfer', [344, 200], 5, [-999, 400, -999, 240], [364, 206]]], auge: [480, 318],
      // Starre Rüstung, alles am Gelenk: [Rumpf, Kopf, Kanone links, Ellbogen rechts, Schulter rechts, Werfer]: Säure, Raketen vom Rücken, Kokons fast flach
      halt: 0.05,
      ziele: [[-0.05, -0.04, 0.14, 0.12, 0.06, 0], [-0.06, -0.07, -0.05, -0.04, -0.04, -0.34], [0.04, 0.02, 0.24, 0.2, 0.06, 0]],
      hol: [null, [0.05, 0.03, -0.05, 0.06, 0.05, 0.12], [-0.08, -0.05, -0.3, -0.34, -0.1, 0]],
      // Haltung: [Größe, Versatz, Mündung links, Visier, Mündung rechts, Werfer]
      posen: {
        'tod-1': [1, 0, [306, 640], [543, 196], [656, 678], [394, 158]],
        'tod-2': [1, 0, [285, 672], [470, 394], [590, 672], [330, 284]],
        'tod-4': [1, 0, [140, 615], [413, 599], [540, 694], [300, 416]],
      },
    },
    3: {
      ordner: 'boss/figur-3/', rahmen: [1110, 810, 555, 770],
      bild: [191.5, 177, 727, 682], tiefer: 75, vor: 60,
      // Schwebt: Düsen [x, y] an der Wanne, beim Sterben fällt er um so viel auf den Boden
      duesen: [[688, 738], [822, 688]], fall: 90,
      teile: [
        ['kanone', 222, 352],
        ['becken', 191, 477],
        ['brust', 392, 181],
        ['kopf', 511, 260],
        ['kragen', 473, 367],
        ['faust', 610, 415],
      ],
      rumpf: [640, 585], hals: [595, 430], schulterL: [470, 435], ellbogenL: [470, 435], schulterR: [835, 430], ellbogenR: [835, 430],
      beine: {},
      // Bauchrohr, großes Rohr links; Dauerfeuer (kam im alten Bild aus dem rechten Rohr) jetzt links, Strahl (kam aus dem Visier) jetzt aus dem Bauchrohr
      rohre: [
        ['brust', [413, 548], 5, [340, 440, 500, 999], [411, 559]], ['kanone', [241, 477], 2, [-999, 330, 400, 999], [236.6, 501]],
        ['kanone', [241, 477], 2, [610, 645, 510, 545], [627, 528]], ['brust', [413, 548], 5, [543, 548, 370, 375], [545.5, 372.7]],
        // Harry 31.12.: die rechte Kanone schießt auch selbst (Punkt [675, 527] = ihre Mündung bei [628, 527])
        ['faust', [628, 527], 4, [650, 700, 500, 560], [675, 527]],
      ],
      auge: [558, 372],
      // Fahrzeug aus starren Teilen: alles dreht nur am Gelenk (Harry zu verformten Zwischenbildern: „Komische Animation“), gemalt ist nur der Absturz.
      // Je Angriff [Rumpf, Kopf, Kanone links, Kanone rechts] beim Zielen; minus = Rohr nach unten
      halt: 0.05, // Treffer und Rückstoß heben das Rohr höchstens so weit, auch wenn der Rumpf kippt: es bleibt auf dem Mech
      ziele: [[-0.035, -0.05, -0.36, -0.1], [-0.02, -0.06, -0.34, -0.08], [-0.06, -0.04, 0.09, 0.08]],
      // Haltung: [Größe, Versatz, Mündung links, Visier, Mündung rechts, Bauchrohr, Düsen, falls sie woanders liegen]
      posen: {
        'tod-1': [1, 0, [358, 550], [563, 303], [727, 747], [405, 540]],
        'tod-2': [1, 0, [253, 560], [502, 332], [638, 482], [437, 542], [[760, 638], [873, 558]]],
        'tod-4': [1, 0, [250, 588], [537, 380], [632, 600], [405, 562]],
      },
    },
    4: {
      ordner: 'boss/figur-4/', rahmen: [890, 820, 445, 780],
      bild: [178, 173, 580, 696], tiefer: 169, vor: 165,
      teile: [
        ['antenne', 567, 172],
        ['geschuetz-links', 309, 226],
        ['geschuetz-rechts', 555, 217],
        ['schulter-links', 313, 295],
        ['kanone', 178, 443],
        ['becken', 415, 469],
        ['fuss-v', 296, 691],
        ['schenkel-v', 358, 509],
        ['bein-v', 324, 587],
        ['fuss-h', 589, 687],
        ['schenkel-h', 538, 502],
        ['bein-h', 562, 597],
        ['brust', 384, 268],
        ['kopf', 437, 191],
        ['faust', 599, 435],
        ['schulter-rechts', 581, 287],
      ],
      rumpf: [487, 490], hals: [500, 310], schulterL: [400, 365], ellbogenL: [396, 460], schulterR: [625, 375], ellbogenR: [690, 455],
      geschuetze: { antenne: [578, 290], 'geschuetz-links': [418, 296], 'geschuetz-rechts': [638, 296] },
      // Teile, die sich beim Kämpfen bewegen (Harry 31.12.): [Bild, Versatz x, y zum alten Teil, Breite, Höhe, Bewegung]
      bau: {
        kanone: [['gatling-1', -12, -12, 273, 176, 'dreh']],
        faust: [['saege-blatt', -1, 80, 122, 122, 'blatt'], ['saege-arm', -12, -12, 179, 236]],
        'geschuetz-links': [['geschuetz-links-rohre', -12, -12, 181, 106, 'ruck'], ['geschuetz-links-sockel', -12, -12, 181, 106]],
        'geschuetz-rechts': [['geschuetz-rechts-rohre', -12, -12, 158, 120, 'ruck'], ['geschuetz-rechts-sockel', -12, -12, 158, 120]],
      },
      beine: { v: [[444, 548], [400, 632], [370, 728], -1], h: [[540, 545], [604, 614], [637, 722], 1] },
      // Drehkanone, Säge, Geschütz links, Geschütz rechts
      rohre: [
        ['kanone', [218, 524], 2, [-999, 300, 440, 999], [215, 524.5]], ['faust', [663, 584], 4, [600, 999, 480, 999], [666, 586]],
        ['geschuetz-links', [318, 250], 5, [-999, 400, -999, 330], [318, 250]], ['geschuetz-rechts', [568, 239], 6, [500, 620, -999, 330], [564, 240]],
      ],
      auge: [476, 286],
      // Starrer Mech, alles am Gelenk. Je Angriff [Rumpf, Kopf, Kanone, Säge-Ellbogen, Säge-Schulter, Geschütze]; hol = eigenes Ausholen (Säge weit nach hinten)
      halt: 0.05,
      ziele: [[-0.05, -0.04, -0.4, -0.06, -0.05, 0], [-0.04, -0.08, -0.08, -0.05, -0.04, -0.32], [-0.12, 0.03, 0.12, 0.55, 0.85, 0]],
      hol: [null, null, [0.07, -0.03, -0.05, -0.25, -0.75, 0.05]],
      // Haltung: [Größe, Versatz, Drehkanone, Visier, Säge, Geschütz links, Geschütz rechts]
      posen: {
        'tod-1': [1, 0, [283, 675], [535, 247], [659, 632], [380, 210], [629, 238]],
        'tod-2': [1, 0, [220, 679], [440, 372], [653, 636], [278, 342], [526, 302]],
        'tod-4': [1, 0, [99, 679], [301, 589], [334, 719], [200, 476], [369, 476]],
      },
    },
    5: {
      ordner: 'boss/figur-5/', rahmen: [950, 830, 475, 790],
      bild: [180, 168, 628, 721.5], tiefer: 178, vor: 165,
      teile: [
        ['raketen', 311, 233],
        ['werfer', 570, 228],
        ['schulter-links', 331, 293],
        ['kanone', 176, 403],
        ['becken', 395, 514],
        ['fuss-v', 316, 694],
        ['schenkel-v', 358, 540],
        ['bein-v', 340, 596],
        ['fuss-h', 526, 694],
        ['schenkel-h', 500, 544],
        ['bein-h', 518, 598],
        ['brust', 374, 305],
        ['kopf', 415, 164],
        ['schulter-rechts', 514, 291],
        ['faust', 572, 336],
      ],
      rumpf: [485, 505], hals: [487, 310], schulterL: [410, 350], ellbogenL: [382, 455], schulterR: [590, 385], ellbogenR: [650, 440],
      geschuetze: { raketen: [425, 290], werfer: [655, 310] },
      // Waffen in Schichten (Grafik 2, 31.12.): Rohre federn zurück, Raketen verlassen die Schiene, Werfer leert sich
      bau: {
        kanone: [['kanone-sockel', -12, -12, 282, 263], ['kanone-rohr-oben', -12, -12, 282, 263, 'rohr'], ['kanone-rohr-unten', -12, -12, 282, 263, 'rohr'], ['kanone-manschetten', -12, -12, 282, 263]],
        raketen: [['raketen-halter', -12, -12, 191, 120], ['rakete-1', -12, -12, 191, 120, 'rak'], ['rakete-2', -12, -12, 191, 120, 'rak']],
        werfer: [['werfer-leer', -12, -12, 142, 114, 'leer']],
      },
      beine: { v: [[412, 560], [382, 632], [400, 728], -1], h: [[545, 560], [560, 635], [583, 735], 1] },
      // Zwillingskanone, Raketen, Werfer
      rohre: [
        ['kanone', [196, 559], 2, [-999, 260, 440, 999], [192, 568.5]],
        ['raketen', [322, 256], 4, [-999, 440, -999, 330], [340, 273]], ['werfer', [608, 262], 5, [580, 999, -999, 330], [657, 273]],
      ],
      auge: [480, 296],
      // Starre Rüstung, alles am Gelenk: [Rumpf, Kopf, Kanone, Schild-Ellbogen, Schild-Schulter, Raketen und Werfer]
      halt: 0.05, // Treffer und Rückstoß heben das Rohr höchstens so weit, auch wenn der Rumpf kippt: es bleibt auf dem Mech
      ziele: [[-0.05, -0.04, -0.3, -0.06, -0.05, 0], [-0.03, -0.07, -0.06, 0.12, 0.28, -0.4], [-0.11, 0.02, -0.16, -0.12, -0.1, 0]],
      hol: [null, null, [0.07, -0.03, 0.14, 0.05, 0.12, 0]],
      // Haltung: [Größe, Versatz, Kanone, Visier, Raketen, Werfer]
      posen: {
        'tod-1': [1, 0, [293, 718], [535, 262], [380, 219], [685, 266]],
        'tod-2': [1, 0, [218, 712], [460, 380], [310, 324], [605, 285]],
        'tod-4': [1, 0, [118, 693], [370, 670], [254, 498], [423, 480]],
      },
    },
  };
  const S = Math.sin, still = () => window.EFFEKTE === 'aus' || matchMedia('(prefers-reduced-motion: reduce)').matches, grenze = (v, a, b) => Math.max(a, Math.min(b, v));
  // Abbildungen als [a, b, c, d, e, f] wie bei canvas.transform
  const mal = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
  const punktMit = (A, [x, y]) => [A[0] * x + A[2] * y + A[4], A[1] * x + A[3] * y + A[5]];
  const schieb = (x, y) => [1, 0, 0, 1, x, y];
  const dreh = ([x, y], w) => { const c = Math.cos(w), s = S(w); return [c, s, -s, c, x - x * c + y * s, y - x * s - y * c]; };
  // Knochen von p0-p1 nach q0-q1: drehen und nur in Längsrichtung strecken (Bein kommt beim Einknicken auf uns zu)
  const knochen = (p0, p1, q0, q1) => {
    const a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), b = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]), k = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) / Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    return mal(schieb(...q0), mal(dreh([0, 0], b), mal([k, 0, 0, 1, 0, 0], mal(dreh([0, 0], -a), schieb(-p0[0], -p0[1])))));
  };
  const lade = (F) => { if (!F.im) { F.im = {}; for (const n of [...F.teile.map((t) => t[0]), ...Object.keys(F.posen), ...Object.values(F.bau || {}).flat().map((t) => t[0]), ...(Object.values(F.bau || {}).flat().some((t) => t[5] === 'dreh') ? ['gatling-2', 'gatling-3'] : [])]) F.im[n] = Object.assign(new Image(), { src: F.ordner + n + '.webp' }); } return F.im; };
  const da = (f) => { const F = FIGUREN[f.boss]; return !!F && Object.values(lade(F)).every((i) => i.complete && i.naturalWidth); };

  const schwebe = (f) => (FIGUREN[f.boss].duesen && !still() ? 9 * S((f.t || 0) * 0.13) : 0);
  const SCHRITT = 40; // halbe Schrittweite im Rahmen
  // Skelett aus den Federn: Becken senkt sich, Füße bleiben stehen, Knie gehen nach außen
  function skelett(f) {
    const F = FIGUREN[f.boss], ruhig = still(), t = ruhig ? 0 : f.t || 0, j = (n) => (ruhig || !f.g ? { a: 0, d: 0 } : f.g[n]), p = f.fig || {}, Q = j('S'), W = j('W'), A = j('A'), K = j('K'), [zS, zK, zL, zR, sR, zG] = (!ruhig && p.ziel) || [0, 0, 0, 0, 0, 0], Wa = F.halt ? F.halt * Math.tanh(W.a / F.halt) - 0.8 * grenze(Q.a / 460, -0.13, 0.13) : W.a;
    const atem = ruhig ? 0 : S(t * 0.2), lande = ruhig ? 0 : 30 * Math.exp(-(p.lande ?? 99) * 0.28), tief = ruhig ? 0 : grenze(9 + 5 * atem - Q.d * 0.4 + lande, 0, 38), quer = ruhig ? 0 : 9 * S(t * 0.1) + grenze(Q.a * 0.1, -7, 7);
    const w = ruhig || F.duesen ? 0 : p.wk || 0, B = schieb(quer * (1 - w), schwebe(f) + tief + w * (5 + 5 * S((p.gang || 0) * 2))), R = mal(B, dreh(F.rumpf, grenze(Q.a / 460, -0.13, 0.13) + (ruhig ? 0 : 0.013 * S(t * 0.1 + 0.6)) + zS)), heb = -4 * atem, nach = (weit, spaet) => (ruhig ? 0 : weit * 0.6 * S(t * 0.1 + 0.6 - spaet)); // Kopf und Arme folgen dem Rumpf etwas später
    const kopf = mal(mal(R, schieb(0, heb * 0.6)), dreh(F.hals, grenze(K.a * 0.9, -0.24, 0.2) + nach(0.03, 0.3) + zK)), nachL = nach(0.03, 0.5), armL = mal(mal(R, schieb(0, heb)), dreh(F.schulterL, Wa * 0.6 + zL * 0.3)), armR = mal(mal(R, schieb(0, heb)), dreh(F.schulterR, A.a * 0.7 + sR));
    const kanone = mal(mal(armL, schieb(W.d * 0.35, 0)), dreh(F.ellbogenL, Wa * 0.6 + zL * 0.7 + nachL)), wF = zR + A.a * 0.8 + (ruhig ? 0 : 0.04 * S(t * 0.2 - 0.9)), faust = mal(armR, dreh(F.ellbogenR, wF)), kiefer = F.kiefer && mal(kopf, dreh(F.kiefer, -(p.maul || 0)));
    const L = { becken: B, guertel: B, brust: R, kragen: R, schlauch: mal(armR, dreh(F.ellbogenR, wF * 0.6)), 'arm-links': armL, 'arm-rechts': armR, 'schulter-links': mal(mal(R, schieb(0, heb * 1.6)), dreh(F.schulterL, W.a * 0.25)), 'schulter-rechts': mal(mal(R, schieb(0, heb * 1.6)), dreh(F.schulterR, A.a * 0.25 + sR)), kopf, kiefer, zaehne: kiefer, kanone, faust };
    for (const n in F.fluegel) { const [w0, seite] = F.fluegel[n]; L[n] = mal(mal(R, schieb(0, heb)), dreh(w0, seite * (ruhig ? 0 : 0.045 * S(t * 0.2 - 0.7) + grenze(Q.a / 500, -0.1, 0.1) + 0.12 * w * S((p.gang || 0) * 2)))); }
    for (const n in F.geschuetze) L[n] = mal(mal(R, schieb(0, heb * 1.4)), dreh(F.geschuetze[n], W.a * 0.2 + (n === 'antenne' ? 0 : zG)));
    for (const n in F.beine) {
      const phase = (p.gang || 0) + (n === 'v' ? 0 : Math.PI), vor = SCHRITT * w * Math.cos(phase), hoch = 32 * w * Math.max(0, S(phase)); // hebt den Fuß beim Vorsetzen, am Boden wandert er mit der Straße
      const [h, k, a, aussen] = F.beine[n], H = punktMit(B, h), A2 = [a[0] + vor, a[1] - hoch], u = (k[1] - h[1]) / (a[1] - h[1]), knie = [k[0] + (H[0] - h[0]) * (1 - u) + vor * u - hoch * 0.6 + aussen * Math.min(16, tief * 0.55), k[1] + (H[1] - h[1]) * (1 - u) - hoch * u];
      L['schenkel-' + n] = knochen(h, k, H, knie); L['bein-' + n] = knochen(k, a, knie, A2); L['fuss-' + n] = schieb(vor, -hoch);
    }
    return L;
  }

  // Gemalt ist nur das Sterben: Haltung und Dauer in Takten zu 70 ms
  const STURZ = [['tod-1', 9], ['tod-2', 17]]; // liegt genau beim großen Knall
  const ausListe = (L, t) => (L.find((q) => (t -= q[1]) < 0) || [''])[0];
  const setze = (p, z) => { if (z !== p.n) (p.vor = p.n), (p.n = z), (p.seit = 0), (p.T = 3.2); };
  // Stellen einer Haltung in der Reihenfolge der posen ab Eintrag 2 (Rohre und Visier), im Stand aus den Gelenken
  const stellen = (F, n) => (n ? F.posen[n].slice(2) : [2, 3, 4, 5, 6].map((i) => (i === 3 ? F.auge : F.rohre.find((r) => r[2] === i)?.[1]))).slice(0, F.duesen ? 4 : 5);
  // Dieselben Stellen in zwei Haltungen; die Fußlinie bleibt stehen
  const paare = (b, von, nach) => { const F = FIGUREN[b], A = stellen(F, von), B = stellen(F, nach), [, , fx, fy] = F.rahmen; return [...A.map((p, i) => p && B[i] && [p[0], p[1], B[i][0], B[i][1]]).filter(Boolean), ...[-180, 0, 180].map((x) => [fx + x, fy, fx + x, fy])]; };
  // Läuft gerade ein Übergang (samt Auspendeln)? Dann { Q: Fluss, T: Dauer, w: Weg, etwas über 1 beim Nachschwingen, a: alte Haltung }
  const wechsel = (f) => { const p = f.fig; if (!p || p.vor === undefined || p.seit >= 2.6 * p.T || still()) return null; const U = window.UEBERGANG, k = 'b' + f.boss, Q = U && (U.fluss(k, p.vor, p.n) || U.grob(k, p.vor, p.n, paare(f.boss, p.vor, p.n))); return Q && { Q, T: p.T, w: UEBERGANG.schwung(p.seit, p.T, Q.zuviel), a: p.vor }; };
  // Eigenleben gemalter Haltungen: der Körper neigt sich über den Füßen und atmet, Rohre und Kopf federn mit Rückstoß und Treffern nach.
  // Im Stand machen das die Gelenke, deshalb wächst die Kraft beim Übergang von 0 auf 1
  function regung(f, u) {
    const p = f.fig || {}, F = FIGUREN[f.boss], kraft = still() ? 0 : grenze(u ? (u.a ? 1 - u.w : 0) + (p.n ? u.w : 0) : p.n ? 1 : 0, 0, 1);
    if (!kraft) return { kipp: 0, atem: 0, zug: [] };
    const t = f.t || 0, tot = !(f.hp > 0), j = (n) => (!tot && f.g?.[n]) || { a: 0, d: 0 }, A = stellen(F, p.n), V = u && stellen(F, u.a), leben = tot ? 0 : kraft;
    const feder = { 2: ['W', 1, 0.9], 3: ['K', 0.6, 0.3], 4: ['A', 1, 1.2], 5: ['W', 0.5, 0.6], 6: ['W', 0.5, 0.7] };
    const zug = A.map((b, i) => {
      if (!b) return null;
      const a = V?.[i] || b, w = u ? u.w : 1, [n, k, spaet] = feder[i + 2], J = j(n);
      return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, kraft * grenze(J.d * 0.6 * k + (n === 'K' ? J.a * 60 : 0), -26, 26) + leben * 4 * S(t * 0.1 - spaet), kraft * grenze(-J.a * 90 * k, -26, 26) + leben * 6 * S(t * 0.2 - spaet)];
    }).filter(Boolean);
    return { kipp: leben * (0.02 * S(t * 0.1 + 0.6)) + kraft * grenze(j('S').a / 700, -0.05, 0.05), atem: leben * 0.011 * S(t * 0.2), zug };
  }
  // Nur Gelenke: erst leicht gegen die Richtung ausholen, dann gefedert aufs Ziel, nach dem letzten Schuss langsam zurück
  function zielen(f, p, nr, dt) {
    const { ziele: Z, hol } = FIGUREN[f.boss], feuert = f.q || (f.nr > 0 && f.cy < 5), aus = !feuert && f.cy > 27 && f.cy <= 34, hin = feuert ? Z[(nr + 2) % 3] : f.cy > 34 ? Z[nr] : aus ? hol?.[nr] || Z[nr].map((w) => -0.2 * w) : [0, 0, 0, 0, 0, 0];
    p.ziel ||= [0, 0, 0, 0, 0, 0]; p.zv ||= [0, 0, 0, 0, 0, 0];
    const k = feuert || f.cy > 34 ? 0.13 : aus && hol?.[nr] ? 0.12 : 0.05;
    p.ziel.forEach((w, i) => { p.zv[i] += dt * (k * ((hin[i] || 0) - w) - 1.8 * Math.sqrt(k) * p.zv[i]); p.ziel[i] += dt * p.zv[i]; });
  }
  function schritt(f, dt) {
    const p = (f.fig ||= { n: '', seit: 9, maul: 0 }), nr = (f.nr || 0) % 3, frost = f.st === 7 && f.stt > 0;
    if (frost) return;
    p.seit += dt;
    p.leer ||= {};
    for (const k in p.leer) p.leer[k] -= dt;
    for (const e of f.fx || []) if (e.t > 0 && e.k === 'lenk') p.leer[e.m[0] > 0 ? 'werfer' : e.m[1] < 150 ? 'rakete-1' : 'rakete-2'] = 14; // Waffe bleibt kurz leer
    p.sw = (p.sw || 0) + dt * ((f.fx || []).some((e) => e.k === 'saege' && e.t > 0) ? 0.9 : 0.18); // Sägeblatt läuft immer, beim Wurf schnell
    p.wk = (p.wk || 0) + ((f.v > 0.5 ? 1 : 0) - (p.wk || 0)) * Math.min(1, dt * 0.3); p.gang = (p.gang || 0) + ((f.v || 0) * dt * Math.PI) / (2 * SCHRITT * 1.39);
    if (f.da) p.lande = (p.lande ?? 0) + dt;
    const wut = (f.wu || 0) > 0.8, laser = f.sh > 0 && nr === 2, auf = wut ? 0.16 : laser ? 0.13 : 0.012 + 0.012 * S((f.t || 0) * 0.2);
    p.maul += (auf - p.maul) * Math.min(1, dt * 0.35);
    f.krit = 0; setze(p, ''); if (!still()) zielen(f, p, nr, dt); // Rückstoß und Treffer federn schon in den Gelenken
  }
  // Sterben: wankt, geht auf ein Knie, liegt ab dem großen Knall und wird dunkel
  function tod(f, dt) {
    const p = (f.fig ||= { n: '', seit: 9, maul: 0 });
    p.seit += dt; f.tl = 0;
    if (f.bang) f.kx = 0;
    p.fall = f.bang ? 1 : Math.min(1, f.dead / 20) ** 2; // schwebende Bosse stürzen ab
    setze(p, f.bang ? 'tod-4' : still() ? '' : ausListe(STURZ, f.dead) || 'tod-2');
  }

  // Punkt des alten Standbilds (ab Auge) dorthin, wo diese Stelle gerade ist. q = Lage des Standbilds in der Bühne
  function punkt(f, q, x, y) {
    const u = f.hp > 0 && wechsel(f), b = ort(f, q, x, y, f.fig?.n);
    const a = u ? ort(f, q, x, y, u.a) : b, P = u ? [a[0] + (b[0] - a[0]) * u.w, a[1] + (b[1] - a[1]) * u.w] : b, R = f.hp > 0 && regung(f, u);
    if (!R || (!R.kipp && !R.zug.length)) return P;
    const { bild: [bx, by, bw, bh], rahmen: [, , , fy] } = FIGUREN[f.boss], kx = q[2] / bw, ky = q[3] / bh, X = (P[0] - q[0]) / kx + bx, Y = (P[1] - q[1]) / ky + by, d = window.UEBERGANG?.gezogen(R.zug, X, Y) || [0, 0]; // ohne die Datei zieht auch niemand am Bild
    return [P[0] + (d[0] + R.kipp * (fy - Y)) * kx, P[1] + (d[1] + R.atem * (fy - Y)) * ky];
  }
  function ort(f, q, x, y, n) {
    const F = FIGUREN[f.boss], [bx, by, bw, bh] = F.bild, kx = q[2] / bw, ky = q[3] / bh, P = [(x - q[0]) / kx + bx, (y - q[1]) / ky + by], [, , fx, fy] = F.rahmen, rohr = F.rohre.find(([, , , [x0, x1, y0, y1]]) => P[0] > x0 && P[0] < x1 && P[1] > y0 && P[1] < y1);
    const weit = (i) => (P[i] - (rohr[4] || rohr[1])[i]) * 0.8;
    let Q = P;
    if (!(f.hp > 0)) Q = P;
    else if (n) { const [k, dx, , au] = F.posen[n], m = rohr && F.posen[n][rohr[2]], r = [(au[0] - fx) * k + fx - F.auge[0], (au[1] - fy) * k + fy - F.auge[1]]; Q = rohr ? [fx + (m[0] - fx) * k + dx + weit(0), fy + (m[1] - fy) * k + weit(1)] : [P[0] + r[0] + dx, P[1] + r[1]]; Q[1] += schwebe(f); }
    else if (rohr?.[4]) Q = punktMit(skelett(f)[rohr[0]], [rohr[1][0] + weit(0), rohr[1][1] + weit(1)]);
    else { const L = skelett(f); Q = punktMit(P[0] < 370 && P[1] > 470 ? L.kanone : P[0] > 640 && P[1] > 470 ? L.faust : P[0] > 360 && P[0] < 505 && P[1] < 460 ? L.kopf : P[1] < 560 ? L.brust : L.becken, P); }
    return [(Q[0] - bx) * kx + q[0], (Q[1] - by) * ky + q[1]];
  }

  let C = null, K = null;
  // X, Y = linke obere Ecke des alten Standbilds, farbe = [r, g, b, Deckkraft], hell = Aufhellen beim Treffer, dichte = Gerätepunkte je Bühnen-Einheit
  function malen(cx, f, q, X, Y, farbe, hell, dichte) {
    const F = FIGUREN[f.boss], im = lade(F), p = f.fig || { n: '', seit: 9 }, k = q[2] / F.bild[2], s = k * dichte, RX = 70, [rb, rh, fx, fy] = F.rahmen, B = rb + 2 * RX, H = rh + 20 + (F.fall ? F.fall + 20 : 0);
    if (p.n === 'tod-4') (farbe = [0.05, 0.04, 0.04, Math.min(0.55, 0.15 + p.seit * 0.03)]), (hell = 0); // liegt: Lichter gehen aus
    C ||= document.createElement('canvas');
    if (C.width !== Math.ceil(B * s) || C.height !== Math.ceil(H * s)) (C.width = Math.ceil(B * s)), (C.height = Math.ceil(H * s));
    const g = C.getContext('2d'), grund = () => g.setTransform(s, 0, 0, s, RX * s, 0);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, C.width, C.height);
    const flammen = (D) => { // hinter der Figur, gehen beim Sterben aus
      const kraft = Math.max(0, 1 - (p.fall || 0) * 5), ruhig = still();
      if (kraft > 0.02) D.forEach(([x, y], i) => {
        const l = (78 + (ruhig ? 0 : 9 * S(f.t * 1.9 + i * 2) + 5 * S(f.t * 3.3 + i))) * kraft;
        for (const [b, h, c] of [[33, 1, '#f07a1c'], [25, 0.8, '#ffb63a'], [15, 0.58, '#fff0b0']]) {
          g.fillStyle = c; g.beginPath(); g.moveTo(x - b, y - 12); g.quadraticCurveTo(x - b * 0.9, y + l * h * 0.45, x + 14, y + l * h); g.quadraticCurveTo(x + b * 1.1, y + l * h * 0.4, x + b, y - 12); g.fill();
        }
      });
    };
    const ruhig = still(), feder = ruhig ? 0 : 0.045 * Math.exp(-p.seit * 0.45) * S(p.seit * 0.9), stoss = ruhig ? 0 : grenze((f.kx || 0) * 0.35, -8, 14);
    const feuert = (k, x = 0, nach = 0) => f.hp > 0 && (f.fx || []).find((e) => e.k === k && e.t > -nach && (!x || Math.sign(e.m[0]) === x));
    const glieder = (h, grund) => { const L = skelett(f); for (const [t, x, y] of F.teile) {
        grund(); h.transform(...L[t]);
        if (!F.bau?.[t]) { h.drawImage(im[t], x, y); continue; }
        for (const [n, dx, dy, w, hh, art] of F.bau[t]) {
          const X = x + dx, Y = y + dy;
          if (art === 'blatt') { h.save(); h.translate(X + w / 2, Y + hh / 2); h.rotate(ruhig ? 0 : -(p.sw || 0)); h.drawImage(im[n], -w / 2, -hh / 2, w, hh); h.restore(); }
          else if (art === 'rohr') { const e = !ruhig && (f.fx || []).find((e) => e.t > 0 && (e.k === 'granate' || e.k === 'kugel') && (e.m[1] < 590) === n.includes('oben')), d = e ? 10 * Math.min(1, e.t / e.mx) : 0; h.drawImage(im[n], X + d, Y - 0.29 * d, w, hh); }
          else if (art === 'rak') { if (!(p.leer?.[n] > 0)) h.drawImage(im[n], X, Y, w, hh); }
          else if (art === 'leer') { if (p.leer?.werfer > 0) h.drawImage(im[n], X, Y, w, hh); else h.drawImage(im[t], x, y); }
          else if (art === 'dreh') h.drawImage(im[!ruhig && feuert('schuss', 0, 2) /* Pause zwischen zwei Schüssen überbrücken */ ? 'gatling-' + (1 + (Math.floor(f.t * 1.5) % 3)) : n], X, Y, w, hh);
          else { const e = art === 'ruck' && !ruhig && feuert('kugel', n.includes('links') ? -1 : 1); /* jede Kanone nur bei ihrem eigenen Schuss */ h.drawImage(im[n], X + (e ? 22 * Math.min(1, e.t / e.mx) : 0), Y, w, hh); }
        }
      } };
    // Lage einer Haltung im Rahmen: [Größe quer, Größe hoch, x, y]; die Gelenke bringen ihre Lage selbst mit
    const lage = (n) => { if (!n) return [1, 1, 0, 0]; const [m, dx] = F.posen[n]; return [m * (1 + feder * 0.6), m * (1 - feder), dx + stoss, schwebe(f) * (1 - (p.fall || 0)) + (F.fall || 0) * (p.fall || 0)]; };
    const u = wechsel(f), R = regung(f, u), stelle = ([kx, ky, x, y]) => { grund(); g.translate(fx + x, fy + y); g.transform(1, 0, -R.kipp, 1, 0, 0); g.scale(kx, ky * (1 - R.atem)); g.translate(-fx, -fy); };
    const duesen = (n) => (n && F.posen[n][6]) || F.duesen, zwischen = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w);
    const eins = (n) => {
      if (n) { stelle(lage(n)); if (F.duesen) flammen(duesen(n)); g.drawImage(im[n], 0, 0); return; }
      if (F.duesen) { grund(); g.transform(...skelett(f).becken); flammen(F.duesen); }
      glieder(g, grund);
    };
    const ueber = (u) => {
      const Z = [-RX, 0, B, H];
      const bild = (n) => {
        if (n) return { im: im[n], x: 0, y: 0, w: im[n].naturalWidth, h: im[n].naturalHeight };
        K ||= document.createElement('canvas'); K.width = C.width; K.height = C.height;
        const h = K.getContext('2d'); glieder(h, () => h.setTransform(s, 0, 0, s, RX * s, 0));
        return { im: K, x: -RX, y: 0, w: C.width / s, h: C.height / s, lebt: 1 };
      };
      const c = UEBERGANG.malen(u.Q, u.w, bild(u.a), bild(p.n), Z, s, R.zug);
      if (!c) return false;
      stelle(zwischen(lage(u.a), lage(p.n), u.w)); if (F.duesen) flammen(duesen(u.a).map((d, i) => zwischen(d, duesen(p.n)[i] || d, u.w)));
      g.drawImage(c, -RX, 0, B, H);
      return true;
    };
    const ruht = !u && p.n && R.zug.length && window.UEBERGANG?.halt('b' + f.boss);
    if (!(u || ruht) || !ueber(u || { Q: ruht, w: 1, a: p.n })) eins(p.n);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
    if (farbe[3] > 0.01) { g.globalAlpha = farbe[3]; g.fillStyle = `rgb(${farbe.slice(0, 3).map((v) => Math.round(v * 255))})`; g.fillRect(0, 0, C.width, C.height); }
    if (hell > 0.01) { g.globalAlpha = Math.min(0.3, hell * 0.35); g.fillStyle = '#ffe2b0'; g.fillRect(0, 0, C.width, C.height); }
    g.globalAlpha = 1;
    cx.drawImage(C, X - (F.bild[0] + RX) * k, Y - F.bild[1] * k, C.width / dichte, C.height / dichte);
  }
  if (FIGUREN[window.ZA]) lade(FIGUREN[window.ZA]); // diese Datei kommt nach dem ersten stand(): Boss des laufenden Zeitalters gleich holen
  return { FIGUREN, hol: (b) => FIGUREN[b] && lade(FIGUREN[b]), da, schritt, tod, punkt, malen, skelett, punktMit, vor: (b) => FIGUREN[b]?.vor || 0, tiefer: (b) => FIGUREN[b]?.tiefer || 0 };
})();
