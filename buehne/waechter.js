// Eigene Wächter der Höhlen (Harry 28.12.2026: „passt“ zu den Konzeptbildern): gemalte Einzelteile an Gelenken.
// Leben, Schaden und Takt kommen weiter aus js/kampf.js. Fehlt eine Figur oder lädt sie noch, kämpft der bisherige Wächter.
(() => {
  // Neue Figur: Bilder nach waechter/<name>/<bild>.webp, hier ein Eintrag. Alle Stellen in Punkten der Vorlage (größte Seite 900), Ursprung links oben.
  //   gross    Höhe in Mech-Höhen     hoch, mitte   Fußlinie und Mitte in der Vorlage     auge   [Teil, [x, y], Radius, 'r,g,b'] glimmt, im Dunkeln zuerst zu sehen
  //   teile    in Mal-Reihenfolge: n Name, b Bild, an Eltern-Teil, g Gelenk in der Vorlage, p dasselbe Gelenk im Bild (Punkte des Bildes), r Ruhe-Drehung, k Größe, fern = hinteres Glied, dunkler
  //            bein: Takt im Schritt (0 bis 1); mit knie und fuss (Stellen in der Vorlage) beugt es sich, rad: dreht sich
  //            rollt: Radius eines Rads, das sich mit der Strecke dreht
  //   schritt, hub  Schrittweite und Fußhöhe; ohne schritt fährt die Figur und rumpelt nur, schwebt: Höhe über dem Boden, in der sie auf und ab treibt
  //   art      Teile mit bekanntem Namen bewegen sich von allein (ART), der Eintrag am Teil geht vor
  //            stoss: Rückstoß in Punkten, sx: Stauchung eines schräg gesehenen Rads
  //   qs       Angriffe wie in GD, m = [[Teil, [x, y]]], v = Ausholen in Takten, hol und los = { Teil: Drehung } beim Ausholen und beim Schuss; spin dreht ein Rad
  const FIGUREN = {
    1: {
      name: 'knochenbrecher', gross: 1.35, hoch: 878, breit: 900, mitte: 540, schritt: 70, hub: 40,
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
        { k: 'cluster', stil: 'brocken', n: 1, i: 1, v: 6, z: 1.1, d: 0.045, c: '255,120,40', m: [['uarmV', [500, 560]]], hol: { armV: 0.3, uarmV: 0.5, obenV: 0.1, untenV: 0.25, torso: 0.05 }, los: { armV: -0.35, uarmV: -0.4, obenV: 0.5, untenV: -0.4, torso: -0.08 } },
        { k: 'rakete', stil: 'fels', n: 3, i: 5, v: 4, z: 0.8, d: 0.015, c: '255,150,60', m: [['uarmH', [60, 500]]], hol: { uarmH: 0.12, obenH: 0.45, untenH: -0.45 }, los: { uarmH: 0.2, obenH: -0.3, untenH: 0.3 } },
      ],
    },
    3: {
      name: 'muenzzaehler', gross: 1.25, hoch: 795, breit: 900, mitte: 560, schritt: 46, hub: 26,
      auge: [['kopf', [489, 72], 60, '90,235,225']],
      teile: [
        { n: 'bein4', b: 'bein', an: 'kasten', g: [589, 547], p: [131, 39], k: 0.88, fern: 2, bein: 0, fuss: [540, 754] },
        { n: 'bein3', b: 'bein', an: 'kasten', g: [393, 556], p: [131, 39], k: 0.93, fern: 1, bein: 0.5, fuss: [341, 775] },
        { n: 'untenA', b: 'backe-unten', an: 'arm', g: [147, 538], p: [131, 22] },
        { n: 'arm', b: 'arm', an: 'kasten', g: [364, 378], p: [286, 50], r: -0.34, atmet: 0.03 },
        { n: 'obenA', b: 'backe-oben', an: 'arm', g: [147, 536], p: [147, 70] },
        { n: 'rohr2', b: 'kanone', an: 'kasten', g: [276, 375], p: [170, 45], stoss: 26 },
        { n: 'rohr1', b: 'kanone', an: 'kasten', g: [276, 291], p: [170, 45], stoss: 26 },
        { n: 'kopf', b: 'kopf', an: 'kasten', g: [555, 160], p: [105, 160] },
        { n: 'kasten', b: 'kasten', g: [560, 640], p: [322, 514] },
        { n: 'handrad', b: 'handrad', an: 'kasten', g: [330, 393], p: [94, 97], sx: 0.86, rad: -1 },
        { n: 'zahnrad', b: 'zahnrad', an: 'kasten', g: [764, 301], p: [60, 61], sx: 0.9, rad: 1.4 },
        { n: 'bein2', b: 'bein', an: 'kasten', g: [828, 543], p: [131, 39], k: 0.95, bein: 0.5, fuss: [775, 766] },
        { n: 'bein1', b: 'bein', an: 'kasten', g: [697, 557], p: [131, 39], bein: 0, fuss: [641, 792] },
      ],
      bruell: { arm: 0.5, obenA: 0.4, untenA: -0.4 },
      qs: [
        { k: 'schuss', stil: 'muenze', n: 6, i: 2.5, v: 5, z: 0.9, d: 0.0075, c: '255,215,90', spin: 1, m: [['rohr1', [112, 293]], ['rohr2', [112, 377]]], los: { kasten: 0.012 } },
        { k: 'granate', n: 1, i: 1, v: 6, z: 0.9, d: 0.045, c: '255,190,80', spin: 0.4, m: [['arm', [40, 560]]], hol: { arm: 0.6, obenA: -0.15, untenA: 0.15 }, los: { arm: -0.3, obenA: 0.5, untenA: -0.5 } },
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
      qs: [
        { k: 'laser', n: 6, i: 2.5, v: 5, z: 0.9, d: 0.015, c: '90,235,255', m: [['gewehrH', [14, 334]], ['gewehrV', [407, 442]]], hol: { armV: 0.1, uarmV: 0.4 }, los: { uarmV: 0.12, uarmH: 0.08 } },
        { k: 'strahl', n: 1, i: 1, v: 8, z: 0.9, d: 0.09, c: '90,235,255', m: [['torso', [360, 234]]], hol: { torso: 0.07, armV: -0.3, armH: 0.35, greifarm: 0.4, werkzeug: 0.4 }, los: { torso: -0.06 } },
      ],
    },
  };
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
  let warten = 0;
  // Haltung: je Teil eine Matrix, Vorlage nach Vorlage
  function haltung(f) {
    const F = FIGUREN[f.hw], M = {}, H = f.hz || NIX, t = f.t, w = f.wk, S = Math.sin, k = f.kx / 9, br = f.br || 0;
    const wipp = F.schwebt ? -F.schwebt * (1 + 0.45 * S(t * 0.3)) : F.schritt ? (0.5 - 0.5 * Math.cos(2 * f.gg)) * 9 * w + 3 * S(t * 0.5) * (1 - w) : 2.5 * S(t * 13) * w + 1.2 * S(t * 5);
    for (const q of F.folge) {
      let a = (H[q.n] || 0) + (q.atmet || 0) * S(t * 0.42 + (q.fern ? 0.9 : 0)), dx = 0, dy = 0;
      if (q.schwingt) a += q.schwingt * S(f.gg + (q.fern ? Math.PI : 0)) * w;
      if (!q.an) (a += 0.03 * S(f.gg) * w + 0.035 * k + br * 0.05 * S(t * 9)), (dx = 9 * k), (dy = wipp);
      if (q.kopf) a += -0.05 * k + br * (0.16 + 0.05 * S(t * 11));
      if (q.rad) a = f.dreh * q.rad;
      if (q.rollt) a = f.x / (q.rollt * mass(F) * 0.75);
      if (q.bein !== undefined) {
        const [vx, vy] = fuss(f.gg / (2 * Math.PI) + q.bein, F.schritt * w, F.hub * w);
        const h = mal(M[q.an] || um(0, [0, 0]), ...q.g);
        if (q.knie) {
          const [o, u] = knie(h, [q.knie[0] + h[0] - q.g[0], q.knie[1] + h[1] - q.g[1]], [q.fuss[0] + h[0] - q.g[0], q.fuss[1] + h[1] - q.g[1]], [q.fuss[0] + vx, q.fuss[1] + vy]);
          M[q.n] = um(o, q.g, h[0] - q.g[0], h[1] - q.g[1]);
          M[q.n + 'u'] = verkettet(M[q.n], um(u, q.knie));
        } else M[q.n] = um(Math.atan2(-vx, q.fuss[1] - q.g[1]), q.g, h[0] - q.g[0], h[1] - q.g[1] + vy);
        continue;
      }
      if (M[q.n]) continue; // Unterschenkel: schon beim Oberschenkel gerechnet
      if (q.stoss) dx += q.stoss * (f.rk || 0);
      const d = um(a, q.g, dx, dy);
      if (q.sx) (d[0] *= q.sx), (d[2] *= q.sx), (d[4] = q.g[0] - q.sx * (Math.cos(a) * q.g[0] - Math.sin(a) * q.g[1])); // schräg gesehenes Rad: erst drehen, dann schmaler
      M[q.n] = q.an ? verkettet(M[q.an], d) : d;
    }
    return M;
  }
  const mass = (F) => (F.gross * MECH) / F.hoch;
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
  const TON = { 3: 'rgba(120,220,255,.4)', 5: 'rgba(110,220,40,.4)', 7: 'rgba(166,224,255,.62)', 10: 'rgba(255,110,20,.36)' };
  const ok = (i) => i && i.complete && i.naturalWidth;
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
      for (const q of F.teile) F.bilder[q.b] ||= Object.assign(new Image(), { src: `waechter/${F.name}/${q.b}.webp` });
    }
    return F;
  }
  window.HWAECHTER = {
    FIGUREN, haltung,
    laden,
    // Nummer der Figur, wenn alles geladen ist, sonst 0
    bereit: (n) => { const F = laden(n); return F && Object.values(F.bilder).every(ok) ? n : 0; },
    // Einträge für die Tabellen der Bühne; za = 'h' + Nummer, Bauart 3
    eintrag(n) {
      const F = FIGUREN[n], m = mass(F), h = F.hoch * m, b = F.breit * m;
      return { za: id(n), gd: { w: b, h, ox: -F.mitte * m, oy: -h, b: b * 0.42, x: 0, q: F.qs[0], qs: F.qs }, te: { e: [0, -h * 0.85], c: 0 }, bild: F.bilder[F.teile.find((q) => !q.an).b] };
    },
    weite: (f) => ((FIGUREN[f.hw].schritt || 60) * mass(FIGUREN[f.hw])) * 0.75,
    // Stelle eines Teils in Gegner-Einheiten ab Fuß; mit Zahlen wie bei allen Gegnern (Zielpunkt)
    punkt(f, teil, xy) {
      const F = FIGUREN[f.hw], m = mass(F);
      if (typeof teil === 'number') return [teil, xy];
      const p = mal(haltung(f)[teil], ...xy);
      return [(p[0] - F.mitte) * m, (p[1] - F.hoch) * m];
    },
    schuss(f) { f.rk = 1; },
    // Der Wächter tritt aus dem Dunkel der Höhle, nicht vom Bildrand. So lange wartet der Kampf (js/main.js), Leben und Schaden bleiben gleich
    auftritt(f, stop) {
      f.stop = stop;
      if (window.EFFEKTE === 'aus') return void ((f.x = stop), (f.da = 1), (f.dk = 0), (f.ein = 1));
      f.x = stop + 560; f.v = 26; f.ein = 0;
      warten = performance.now() + 1900;
    },
    wartet: () => performance.now() < warten,
    // Auftritt: kommt schwarz aus dem Dunkel, nur die Augen leuchten; am Platz brüllt er einmal. gebruell() macht Staub und Steine
    schritt(f, dt, gebruell) {
      const F = FIGUREN[f.hw], w = F.qs[(f.wi || 0) % F.qs.length], hz = (f.hz ||= {}), aus = f.q ? +(f.q.i === 0) : ladung(f);
      const fern = Math.max(0, Math.min(1, (f.x - f.stop - 40) / 420));
      f.dk = Math.min(f.dk ?? 1, fern);
      if (!f.da && fern < 0.05) (f.da = 1), (f.br = 1), (f.cd = Math.max(f.cd, 24)), gebruell?.(f);
      f.ein = Math.min(1, (f.ein ?? 1) + dt / 14);
      f.br = Math.max(0, (f.br || 0) - dt / 26);
      f.rk = (f.rk || 0) * Math.pow(0.8, dt);
      f.dreh = (f.dreh || 0) + dt * (0.03 + 0.35 * aus * (w.spin || 0));
      for (const q of F.teile) {
        const ziel = (w.hol?.[q.n] || 0) * aus + (w.los?.[q.n] || 0) * f.rk + (F.bruell?.[q.n] || 0) * f.br;
        hz[q.n] = (hz[q.n] || 0) + (ziel - (hz[q.n] || 0)) * Math.min(1, dt * (f.rk > 0.5 ? 0.8 : 0.3));
      }
    },
    malen(cx, f, radial) {
      const F = FIGUREN[f.hw], m = mass(F), M = haltung(f), dunkel = Math.min(0.94, f.dk || 0), l = ladung(f), ein = Math.max(0, ((f.ein ?? 1) - 0.35) / 0.65); // die Augen zuerst
      const ton = f.stt > 0 && TON[f.st] ? TON[f.st] : f.hit > 0 ? 'rgba(255,236,204,.26)' : '';
      cx.save(); cx.translate(f.x, f.y); cx.scale(m, m); cx.translate(-F.mitte, -F.hoch);
      for (const q of F.teile) {
        const im = F.bilder[q.b];
        cx.save(); cx.transform(...M[q.n]); cx.translate(...q.g); cx.rotate(q.r || 0); cx.scale((q.k || 1) * (q.spiegel ? -1 : 1), q.k || 1);
        cx.globalAlpha = ein;
        cx.drawImage(ton ? gefaerbt(im, ton) : im, -q.p[0], -q.p[1]);
        if (q.fern) cx.drawImage(gefaerbt(im, q.fern > 1 ? 'rgba(20,18,24,.45)' : 'rgba(8,8,14,.2)'), -q.p[0], -q.p[1]);
        if (dunkel > 0.02) (cx.globalAlpha = dunkel * ein), cx.drawImage(gefaerbt(im, 'rgb(6,6,10)'), -q.p[0], -q.p[1]), (cx.globalAlpha = 1);
        cx.restore();
      }
      cx.globalCompositeOperation = 'lighter';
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
      const F = FIGUREN[f.hw], m = mass(F), M = haltung(f);
      return F.teile.map((q) => {
        const im = F.bilder[q.b], c = Math.cos(q.r || 0), s = Math.sin(q.r || 0), k = q.k || 1, x = (im.naturalWidth / 2 - q.p[0]) * k * (q.spiegel ? -1 : 1), y = (im.naturalHeight / 2 - q.p[1]) * k;
        const p = mal(M[q.n], q.g[0] + x * c - y * s, q.g[1] + x * s + y * c);
        return { im, x: (p[0] - F.mitte) * m, y: (p[1] - F.hoch) * m, r: Math.atan2(M[q.n][1], M[q.n][0]) + (q.r || 0), k: k * m };
      });
    },
  };
})();
