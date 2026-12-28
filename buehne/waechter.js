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
  //   qs       Angriffe wie in GD, m = [[Teil, [x, y]]], v = Ausholen in Takten, hol und los = { Teil: Drehung } beim Ausholen und beim Schuss; spin dreht ein Rad
  const FIGUREN = {};
  // Grundbewegung nach dem Namen des Bildes, damit eine neue Figur ohne eigene Bewegungen auskommt
  const ART = { kopf: { kopf: 1, atmet: 0.025 }, oberarm: { atmet: 0.03, schwingt: 0.12 }, unterarm: { atmet: 0.04 }, gewehr: { atmet: 0.012 }, schulter: { atmet: 0.015 }, saegeblatt: { rad: -9 }, zahnrad: { rad: 1 }, zahnraeder: { rad: 1 }, tuch: { atmet: 0.08 }, kamera: { atmet: 0.12 }, bohrer: { atmet: 0.01 } };
  const MECH = 469 / 0.75; // Höhe des Mechs in den Einheiten der Gegner
  const id = (n) => 'h' + n, zu = (a, b, x) => ((x = Math.max(0, Math.min(1, (x - a) / (b - a)))), x * x * (3 - 2 * x));
  const mal = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const verkettet = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], ...mal(a, b[4], b[5])];
  // Drehung um eine Stelle der Vorlage, danach Verschiebung
  const um = (w, [x, y], dx = 0, dy = 0) => { const c = Math.cos(w), s = Math.sin(w); return [c, s, -s, c, x - c * x + s * y + dx, y - s * x - c * y + dy]; };
  // Ein Knie: Fuß gibt das Ziel vor, heraus kommen die Drehungen von Oberschenkel und Unterschenkel
  function knie(h, k, a, z, sinn) {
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
  // Haltung: je Teil eine Matrix, Vorlage nach Vorlage
  function haltung(f) {
    const F = FIGUREN[f.hw], M = {}, H = f.hz || NIX, t = f.t, w = f.wk, S = Math.sin, k = f.kx / 9, br = f.br || 0;
    const wipp = F.schwebt ? -F.schwebt * (1 + 0.45 * S(t * 0.3)) : F.schritt ? (0.5 - 0.5 * Math.cos(2 * f.gg)) * 9 * w + 3 * S(t * 0.5) * (1 - w) : 2.5 * S(t * 13) * w + 1.2 * S(t * 5);
    for (const q of F.teile) {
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
          const [o, u] = knie(h, [q.knie[0] + h[0] - q.g[0], q.knie[1] + h[1] - q.g[1]], [q.fuss[0] + h[0] - q.g[0], q.fuss[1] + h[1] - q.g[1]], [q.fuss[0] + vx, q.fuss[1] + vy], q.sinn || 1);
          M[q.n] = um(o, q.g, h[0] - q.g[0], h[1] - q.g[1]);
          M[q.n + 'u'] = verkettet(M[q.n], um(u, q.knie));
        } else M[q.n] = um(Math.atan2(-vx, q.fuss[1] - q.g[1]), q.g, h[0] - q.g[0], h[1] - q.g[1] + vy);
        continue;
      }
      if (M[q.n]) continue; // Unterschenkel: schon beim Oberschenkel gerechnet
      const d = um(a, q.g, dx, dy);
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
    // Auftritt: kommt schwarz aus dem Dunkel, nur die Augen leuchten; am Platz brüllt er einmal. gebruell() macht Staub und Steine
    schritt(f, dt, gebruell) {
      const F = FIGUREN[f.hw], w = F.qs[(f.wi || 0) % F.qs.length], hz = (f.hz ||= {}), aus = f.q ? +(f.q.i === 0) : ladung(f);
      const fern = Math.max(0, Math.min(1, (f.x - f.stop - 40) / 420));
      f.dk = Math.min(f.dk ?? 1, fern);
      if (!f.da && fern < 0.05) (f.da = 1), (f.br = 1), (f.cd = Math.max(f.cd, 24)), gebruell?.(f);
      f.br = Math.max(0, (f.br || 0) - dt / 26);
      f.rk = (f.rk || 0) * Math.pow(0.8, dt);
      f.dreh = (f.dreh || 0) + dt * (0.03 + 0.35 * aus * (w.spin || 0));
      for (const q of F.teile) {
        const ziel = (w.hol?.[q.n] || 0) * aus + (w.los?.[q.n] || 0) * f.rk + (F.bruell?.[q.n] || 0) * f.br;
        hz[q.n] = (hz[q.n] || 0) + (ziel - (hz[q.n] || 0)) * Math.min(1, dt * (f.rk > 0.5 ? 0.8 : 0.3));
      }
    },
    malen(cx, f, radial) {
      const F = FIGUREN[f.hw], m = mass(F), M = haltung(f), dunkel = Math.min(0.94, f.dk || 0), l = ladung(f);
      const ton = f.stt > 0 && TON[f.st] ? TON[f.st] : f.hit > 0 ? 'rgba(255,236,204,.26)' : '';
      cx.save(); cx.translate(f.x, f.y); cx.scale(m, m); cx.translate(-F.mitte, -F.hoch);
      for (const q of F.teile) {
        const im = F.bilder[q.b];
        cx.save(); cx.transform(...M[q.n]); cx.translate(...q.g); cx.rotate(q.r || 0); cx.scale((q.k || 1) * (q.spiegel ? -1 : 1), q.k || 1);
        cx.drawImage(ton ? gefaerbt(im, ton) : im, -q.p[0], -q.p[1]);
        if (q.fern) (cx.globalAlpha = 1), cx.drawImage(gefaerbt(im, 'rgba(8,8,14,.38)'), -q.p[0], -q.p[1]);
        if (dunkel > 0.02) (cx.globalAlpha = dunkel), cx.drawImage(gefaerbt(im, 'rgb(6,6,10)'), -q.p[0], -q.p[1]), (cx.globalAlpha = 1);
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
