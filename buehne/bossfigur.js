// Bosse aus echten Teilen an Gelenken, dazu gemalte Haltungen für die Angriffe (Grafik 1, 30.12.2026). Boss 1 ist das Muster.
// Maß aller Bilder: Rahmen 960 x 860, Fußpunkt 480/820. Antrieb sind die Federn aus gelenke() in index.html, hier wird daraus ein Skelett.
window.BFIGUR = (() => {
  const FIGUREN = {
    1: {
      ordner: 'boss/figur-1/',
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
      rohr: [190, 565], auge: [419, 384],
      // Haltung: [Größe, Versatz, Mündung der Kanone, Visier]. Der Versatz hält die Füße möglichst am Platz
      posen: {
        'angriff-a-1': [1.035, 0, [150, 305], [387, 415]], 'angriff-a-2': [1.035, 10, [45, 460], [385, 415]], 'angriff-a-3': [1.035, 100, [60, 355], [400, 393]], 'angriff-a-4': [1.035, 0, [165, 660], [392, 423]],
        'angriff-b-1': [1.035, -8, [250, 590], [394, 420]], 'angriff-b-2': [1.035, 0, [125, 595], [355, 411]], 'angriff-b-3': [1.035, 0, [130, 565], [374, 407]], 'angriff-b-4': [1.035, -5, [240, 725], [374, 432]],
        'angriff-c-1': [1.035, -30, [250, 730], [440, 480]], 'angriff-c-2': [1.035, 0, [148, 269], [468, 332]], 'angriff-c-3': [1.035, 0, [115, 541], [408, 465]], 'angriff-c-4': [1.035, -8, [188, 662], [410, 402]],
        'treffer-1': [1.035, 70, [175, 310], [508, 285]], 'treffer-2': [1.035, 0, [175, 575], [396, 410]],
        'tod-1': [1.035, -12, [240, 660], [465, 287]], 'tod-2': [1.035, 8, [200, 690], [405, 470]], 'tod-4': [1.035, -14, [65, 635], [385, 640]],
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
  const lade = (F) => { if (!F.im) { F.im = {}; for (const n of [...F.teile.map((t) => t[0]), ...Object.keys(F.posen)]) F.im[n] = Object.assign(new Image(), { src: F.ordner + n + '.webp' }); } return F.im; };
  Object.values(FIGUREN).forEach(lade); // schon beim Start holen, sonst steht im ersten Kampf noch die alte Figur
  const da = (f) => { const F = FIGUREN[f.boss]; return !!F && Object.values(lade(F)).every((i) => i.complete && i.naturalWidth); };

  const SCHRITT = 40; // halbe Schrittweite im Rahmen
  // Skelett aus den Federn: Becken senkt sich, Füße bleiben stehen, Knie gehen nach außen
  function skelett(f) {
    const F = FIGUREN[f.boss], ruhig = still(), t = ruhig ? 0 : f.t || 0, j = (n) => (ruhig || !f.g ? { a: 0, d: 0 } : f.g[n]), p = f.fig || {}, Q = j('S'), W = j('W'), A = j('A'), K = j('K');
    const atem = ruhig ? 0 : S(t * 0.2), lande = ruhig ? 0 : 30 * Math.exp(-(p.lande ?? 99) * 0.28), tief = ruhig ? 0 : grenze(7 + 2 * atem - Q.d * 0.4 + lande, 0, 38), quer = ruhig ? 0 : 6 * S(t * 0.1) + grenze(Q.a * 0.1, -7, 7);
    const w = ruhig ? 0 : p.wk || 0, B = schieb(quer * (1 - w), tief + w * (5 + 5 * S((p.gang || 0) * 2))), R = mal(B, dreh(F.rumpf, grenze(Q.a / 460, -0.13, 0.13) + 0.012 * S(t * 0.1 + 0.6))), heb = -2.5 * atem;
    const kopf = mal(mal(R, schieb(0, heb * 0.6)), dreh(F.hals, grenze(K.a * 0.9, -0.24, 0.2))), armL = mal(mal(R, schieb(0, heb)), dreh(F.schulterL, W.a * 0.6)), armR = mal(mal(R, schieb(0, heb)), dreh(F.schulterR, A.a * 0.7));
    const kanone = mal(mal(armL, schieb(W.d * 0.35, 0)), dreh(F.ellbogenL, W.a * 0.6)), wF = A.a * 0.8 + (ruhig ? 0 : 0.03 * S(t * 0.2 - 0.9)), faust = mal(armR, dreh(F.ellbogenR, wF)), kiefer = mal(kopf, dreh(F.kiefer, -(p.maul || 0)));
    const L = { becken: B, guertel: B, brust: R, schlauch: mal(armR, dreh(F.ellbogenR, wF * 0.6)), 'arm-links': armL, 'arm-rechts': armR, 'schulter-links': mal(mal(R, schieb(0, heb * 1.6)), dreh(F.schulterL, W.a * 0.25)), 'schulter-rechts': mal(mal(R, schieb(0, heb * 1.6)), dreh(F.schulterR, A.a * 0.25)), kopf, kiefer, zaehne: kiefer, kanone, faust };
    for (const n in F.beine) {
      const phase = (p.gang || 0) + (n === 'v' ? 0 : Math.PI), vor = SCHRITT * w * Math.cos(phase), hoch = 32 * w * Math.max(0, S(phase)); // hebt den Fuß beim Vorsetzen, am Boden wandert er mit der Straße
      const [h, k, a, aussen] = F.beine[n], H = punktMit(B, h), A2 = [a[0] + vor, a[1] - hoch], u = (k[1] - h[1]) / (a[1] - h[1]), knie = [k[0] + (H[0] - h[0]) * (1 - u) + vor * u - hoch * 0.6 + aussen * Math.min(16, tief * 0.55), k[1] + (H[1] - h[1]) * (1 - u) - hoch * u];
      L['schenkel-' + n] = knochen(h, k, H, knie); L['bein-' + n] = knochen(k, a, knie, A2); L['fuss-' + n] = schieb(vor, -hoch);
    }
    return L;
  }

  // Welche Haltung wann (Takte zu 70 ms). holt = beim Aufladen, feuert = je Zeit seit dem ersten Schuss, nach = danach bis zum Stehen
  const ANGRIFF = [
    { holt: ['angriff-a-1', 'angriff-a-2'], feuert: [['angriff-a-2', 99]], nach: [['angriff-a-2', 2], ['angriff-a-3', 6], ['angriff-a-4', 8]] },
    { holt: ['angriff-b-1', 'angriff-b-2'], feuert: [['angriff-b-2', 2.5], ['angriff-b-3', 99]], nach: [['angriff-b-3', 3], ['angriff-b-4', 9]] },
    { holt: ['angriff-c-1', 'angriff-c-2'], feuert: [['angriff-c-2', 2], ['angriff-c-3', 3.5], ['angriff-c-2', 99]], nach: [['angriff-c-2', 2], ['angriff-c-3', 6], ['angriff-c-4', 8]] },
  ];
  const TREFFER = [['treffer-1', 3], ['treffer-2', 6]], STURZ = [['tod-1', 9], ['tod-2', 17]]; // liegt genau beim großen Knall
  const ausListe = (L, t) => (L.find((q) => (t -= q[1]) < 0) || [''])[0];
  const setze = (p, z) => { if (z !== p.n) (p.n = z), (p.seit = 0); };
  function schritt(f, dt) {
    const p = (f.fig ||= { n: '', seit: 9, maul: 0, pause: 0 }), nr = (f.nr || 0) % 3, frost = f.st === 7 && f.stt > 0;
    if (frost) return;
    p.seit += dt; p.pause -= dt;
    p.wk = (p.wk || 0) + ((f.v > 0.5 ? 1 : 0) - (p.wk || 0)) * Math.min(1, dt * 0.3); p.gang = (p.gang || 0) + ((f.v || 0) * dt * Math.PI) / (2 * SCHRITT * 1.39);
    if (f.da) p.lande = (p.lande ?? 0) + dt;
    const wut = (f.wu || 0) > 0.8, laser = f.sh > 0 && nr === 2, auf = wut ? 0.16 : laser ? 0.13 : 0.012 + 0.012 * S((f.t || 0) * 0.2);
    p.maul += (auf - p.maul) * Math.min(1, dt * 0.35);
    let z = '';
    if (f.q) (p.art = (nr + 2) % 3), (p.uhr = 0), (z = ausListe(ANGRIFF[p.art].feuert, f.q.t));
    else if (p.uhr !== undefined && !(z = ausListe(ANGRIFF[p.art].nach, (p.uhr += dt)))) p.uhr = undefined;
    if (z || f.cy > 28) p.zuckt = undefined;
    if (!z && f.cy > 28) z = ANGRIFF[nr].holt[f.cy > 40 ? 1 : 0];
    if (!z && f.krit && p.pause <= 0) (p.zuckt = 0), (p.pause = 70); // kritischer Treffer, höchstens alle 5 s
    f.krit = 0;
    if (!z && p.zuckt !== undefined && !(z = ausListe(TREFFER, (p.zuckt += dt)))) p.zuckt = undefined;
    if (f.v > 0) (z = ''), (p.uhr = p.zuckt = undefined); // geht noch
    setze(p, still() ? '' : z);
  }
  // Sterben: wankt, geht auf ein Knie, liegt ab dem großen Knall und wird dunkel
  function tod(f, dt) {
    const p = (f.fig ||= { n: '', seit: 9, maul: 0 });
    p.seit += dt; f.tl = 0;
    if (f.bang) f.kx = 0;
    setze(p, f.bang ? 'tod-4' : still() ? '' : ausListe(STURZ, f.dead) || 'tod-2');
  }

  // Punkt des alten Standbilds (ab Auge) dorthin, wo diese Stelle gerade ist. q = Lage des Standbilds in der Bühne
  function punkt(f, q, x, y) {
    const F = FIGUREN[f.boss], [bx, by, bw, bh] = F.bild, kx = q[2] / bw, ky = q[3] / bh, P = [(x - q[0]) / kx + bx, (y - q[1]) / ky + by], n = f.fig?.n, rohr = P[0] < 215 && P[1] > 520;
    let Q = P;
    if (!(f.hp > 0)) Q = P;
    else if (n) { const [k, dx, m, au] = F.posen[n], r = [(au[0] - 480) * k + 480 - F.auge[0], (au[1] - 820) * k + 820 - F.auge[1]]; Q = rohr ? [480 + (m[0] - 480) * k + dx + (P[0] - F.rohr[0]) * 0.8, 820 + (m[1] - 820) * k + (P[1] - F.rohr[1]) * 0.8] : [P[0] + r[0] + dx, P[1] + r[1]]; }
    else { const L = skelett(f); Q = punktMit(P[0] < 370 && P[1] > 470 ? L.kanone : P[0] > 640 && P[1] > 470 ? L.faust : P[0] > 360 && P[0] < 505 && P[1] < 460 ? L.kopf : P[1] < 560 ? L.brust : L.becken, P); }
    return [(Q[0] - bx) * kx + q[0], (Q[1] - by) * ky + q[1]];
  }

  let C = null;
  // X, Y = linke obere Ecke des alten Standbilds, farbe = [r, g, b, Deckkraft], hell = Aufhellen beim Treffer, dichte = Gerätepunkte je Bühnen-Einheit
  function malen(cx, f, q, X, Y, farbe, hell, dichte) {
    const F = FIGUREN[f.boss], im = lade(F), p = f.fig || { n: '', seit: 9 }, k = q[2] / F.bild[2], s = k * dichte, RX = 70, B = 960 + 2 * RX, H = 880;
    if (p.n === 'tod-4') (farbe = [0.05, 0.04, 0.04, Math.min(0.55, 0.15 + p.seit * 0.03)]), (hell = 0); // liegt: Lichter gehen aus
    C ||= document.createElement('canvas');
    if (C.width !== Math.ceil(B * s) || C.height !== Math.ceil(H * s)) (C.width = Math.ceil(B * s)), (C.height = Math.ceil(H * s));
    const g = C.getContext('2d'), grund = () => g.setTransform(s, 0, 0, s, RX * s, 0);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, C.width, C.height);
    const eins = (n) => {
      grund();
      if (!n) { const L = skelett(f); for (const [t, x, y] of F.teile) { grund(); g.transform(...L[t]); g.drawImage(im[t], x, y); } return; }
      const [m, dx] = F.posen[n], ruhig = still(), feder = ruhig ? 0 : 0.028 * Math.exp(-p.seit * 0.45) * Math.cos(p.seit * 0.9), stoss = ruhig ? 0 : grenze((f.kx || 0) * 0.35, -8, 14);
      g.translate(480 + dx + stoss, 820); g.scale(m * (1 + feder * 0.6), m * (1 - feder + (ruhig ? 0 : 0.004 * S(f.t * 0.38)))); g.drawImage(im[n], -480, -820);
    };
    eins(p.n); // harter Schnitt, die Feder federt ihn ab: beim Überblenden sähe man zwei Figuren
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
    if (farbe[3] > 0.01) { g.globalAlpha = farbe[3]; g.fillStyle = `rgb(${farbe.slice(0, 3).map((v) => Math.round(v * 255))})`; g.fillRect(0, 0, C.width, C.height); }
    if (hell > 0.01) { g.globalAlpha = Math.min(0.6, hell * 0.55); g.fillStyle = '#fff'; g.fillRect(0, 0, C.width, C.height); }
    g.globalAlpha = 1;
    cx.drawImage(C, X - (F.bild[0] + RX) * k, Y - F.bild[1] * k, C.width / dichte, C.height / dichte);
  }
  return { FIGUREN, da, schritt, tod, punkt, malen, skelett, punktMit, vor: (b) => FIGUREN[b]?.vor || 0, tiefer: (b) => FIGUREN[b]?.tiefer || 0 };
})();
