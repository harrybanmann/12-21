// Dungeons sind Höhlen (Harry 28.12.2026: „Alle sollen Höhlen sein“): vom Eingang bis zum Wächter kein Himmel, kein Gang, keine Außenwelt.
// Wer in der Liste fehlt, hat noch kein Bild und behält Gang und Welt.
// Die Höhle ist eine eigene Ebene, die beim Fahren endlos mitläuft. Licht und Rieseln malt die Bühne im selben Bild wie den Mech, deshalb verrutscht nichts.
(() => {
  // OBEN, HOCH in Bühnenhöhen; BREIT = ein Bild in Bühnenbreiten (4:3 auf 9:16); BODEN = Fahrlinie
  const OBEN = 0.4, HOCH = 0.6, BREIT = (HOCH * 16 / 9) * (4 / 3), BODEN = 0.875;
  // Neue Höhle: Bild nach img/hoehle-NN.webp (2560 x 1920, seitlich nahtlos), Kachel nach bilder/ui/dungeon-NN.webp, hier eine Zeile. Pflicht ist nur grund.
  // Stellen in Bildanteilen, Farben als 'r,g,b':
  //   grund     Farbe über der Decke
  //   start     wo die Fahrt im Bild beginnt (0 bis 1); bis zum Wächter rückt das Bild um rund ein Viertel weiter
  //   feuer     [x, y, Höhe] Fuß einer gemalten Flamme; feuerFarbe
  //   leucht    [x, y, Radius] ruhig pulsierendes Licht; leuchtFarbe
  //   lampen    [x, y, Breite, Höhe] Feld mit blinkenden Lämpchen; lampenFarbe
  //   kern      [x, y, Radius] drehender Energie-Kern mit Blitzen; kernFarbe
  //   teilchen  { farbe, n, steigt, gross, blatt } steigt: Bildhöhen je Sekunde, negativ = fällt; blatt = taumelndes Papier
  //   staub     Farbe, dann rieselt ab und zu Staub von der Decke
  //   kammer    [x, y, Radius] verschlossene Kammer; nach dem Sieg blendet img/hoehle-NN-auf.webp ein, Licht strahlt heraus, Beute fliegt zum Mech
  const HOEHLEN = {
    1: { grund: '#0b0908', staub: '196,170,130', start: 0.12, feuer: [[0.029, 0.425, 0.085], [0.069, 0.425, 0.085], [0.227, 0.462, 0.075], [0.88, 0.457, 0.075], [0.154, 0.698, 0.08], [0.952, 0.698, 0.08], [0.476, 0.587, 0.045], [0.621, 0.592, 0.045]] },
    12: { grund: '#060b11', staub: '130,160,180', start: 0.2, kern: [0.547, 0.452, 0.077], leucht: [[0.208, 0.105, 0.05], [0.887, 0.095, 0.06], [0.811, 0.217, 0.035], [0.283, 0.37, 0.035]],
      lampenFarbe: '111,245,255', lampen: [[0.141, 0.44, 0.03, 0.15], [0.186, 0.45, 0.022, 0.15], [0.221, 0.46, 0.022, 0.15], [0.85, 0.46, 0.022, 0.15], [0.884, 0.45, 0.022, 0.15], [0.924, 0.44, 0.03, 0.15]] },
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

  let nr = 0, ort = 0, ebene = null, bild = null, flammen = null, kern = null, wand = null, seit = 0, rieseln = null, naechstes = 3, offen = 0;
  const bilder = {}, leinwand = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const stellen = () => (ebene.firstChild.style.transform = `translate3d(${-ort * 50}%,0,0)`);
  const pfad = (n, art = '') => `img/hoehle-${String(n).padStart(2, '0')}${art}.webp`, laden = (n) => (bilder[n] ||= Object.assign(new Image(), { src: pfad(n) }));
  const da = () => bild && bild.complete && bild.naturalWidth > 0;

  // Nur die hellen, warmen Bildpunkte der gemalten Flamme, damit sie sich ohne den Fels dahinter bewegt
  function flamme([x, y, h]) {
    const W = bild.naturalWidth, H = bild.naturalHeight, b = h * 0.55, c = leinwand(Math.round(b * W / 2), Math.round(h * H / 2)), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(bild, (x - b / 2) * W, (y - h) * H, b * W, h * H, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) p[i + 3] = 255 * Math.max(0, Math.min(1, (p[i] - 190) / 45)) * Math.max(0, Math.min(1, (p[i] - p[i + 2] - 70) / 50));
    g.putImageData(d, 0, 0);
    return c;
  }
  function vorbereiten(k) {
    if (k.feuer && !flammen) flammen = k.feuer.map(flamme);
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

  window.HOEHLE = {
    an: false,
    hat: (n) => !!HOEHLEN[n],
    kammer: (n) => !!HOEHLEN[n]?.kammer,
    // Nach dem Sieg: die Kammer geht auf
    oeffnen() {
      if (!nr || !HOEHLEN[nr].kammer || offen) return;
      offen = performance.now();
      ebene.classList.add('offen');
    },
    boden: (CW) => (BODEN * CW * 16) / 9 - 6,
    // n = Nummer des Dungeons, 0 = draußen
    setzen(n, neu) {
      n = HOEHLEN[n] ? n : 0;
      if (n && neu) (ort = HOEHLEN[n].start || 0), (seit = performance.now());
      if (neu || n !== nr) (offen = 0), ebene?.classList.remove('offen');
      if (n !== nr) {
        nr = n;
        flammen = kern = wand = rieseln = null;
        this.an = !!n;
        window.RANDRISS = !n; // drinnen kommen die Gegner aus dem Dunkel statt aus einem Portal
        document.body.classList.toggle('hoehle', !!n);
        if (n) {
          if (!ebene) {
            ebene = Object.assign(document.createElement('div'), { id: 'hoehle', innerHTML: '<b></b>' });
            document.getElementById('stim').before(ebene);
          }
          bild = laden(n);
          ebene.style.setProperty('--h', `url("${pfad(n)}")`);
          ebene.firstChild.innerHTML = HOEHLEN[n].kammer ? '<i></i>' : '';
          if (HOEHLEN[n].kammer) ebene.firstChild.firstChild.style.backgroundImage = `url("${pfad(n, '-auf')}")`;
          ebene.style.setProperty('--g', HOEHLEN[n].grund);
          ebene.style.backgroundColor = HOEHLEN[n].grund;
        }
      }
      if (n) stellen();
    },
    // d in Bühnen-Einheiten, CW = Breite der Bühne darin
    fahren(d, CW) {
      if (!nr) return;
      ort = anteil(ort + d / CW / BREIT);
      stellen();
    },
    // hinter Mech und Gegnern
    malen(cx, CW) {
      if (!nr || !da() || window.EFFEKTE === 'aus') return;
      const k = HOEHLEN[nr], t = performance.now() / 1000, B = BREIT * CW, h = (HOCH * CW * 16) / 9, o = (OBEN * CW * 16) / 9, spar = window.EFFEKTE === 'sparsam', Y = (y) => o + y * h;
      try { vorbereiten(k); } catch (e) { flammen ||= []; } // Bild nicht lesbar: dann flackert nur der Schein
      cx.save();
      for (const kopie of [0, 1]) {
        const X = (x) => (x - ort + kopie) * B, zu = (x, r) => X(x) + r > 0 && X(x) - r < CW;
        (k.feuer || []).forEach(([x, y, hoch], i) => {
          const H = hoch * h, W = hoch * 0.55 * B, f = 0.5 + 0.28 * Math.sin(t * 7.1 + i * 2) + 0.22 * Math.sin(t * 12.7 + i * 5);
          if (!zu(x, H * 3)) return;
          cx.globalCompositeOperation = 'lighter';
          licht(cx, X(x), Y(y) - H * 0.4, H * (2.6 + 0.3 * f), k.feuerFarbe || '255,140,50', 0.2 + 0.2 * f);
          cx.globalCompositeOperation = 'source-over';
          const s = flammen && flammen[i];
          if (s) for (const v of spar ? [0] : [0, 1]) {
            const w = Math.sin(t * (5.3 + v * 2.1) + i * 1.7 + v * 2);
            cx.save();
            cx.translate(X(x), Y(y));
            cx.transform(1, 0, w * 0.12, 1.12 + 0.2 * Math.sin(t * (8.3 + v) + i + v * 3), 0, 0);
            cx.globalAlpha = v ? 0.55 : 0.9;
            cx.drawImage(s, (-W / 2) * (v ? 0.8 : 1), -H, W * (v ? 0.8 : 1), H);
            cx.restore();
          }
          cx.fillStyle = '#ffc060';
          for (let j = 0; j < (spar ? 2 : 4); j++) { // Funken steigen auf
            const u = anteil(t * 0.45 + wurf(i * 9 + j)), g = 7 * (1 - u) + 2;
            cx.globalAlpha = 0.9 * (1 - u);
            cx.fillRect(X(x) + (wurf(i * 7 + j) - 0.5) * W * 0.6 + Math.sin(t * 2 + j * 3) * 16 * u, Y(y) - H * (0.6 + u * 1.5), g, g);
          }
        });
        if (k.kern && zu(k.kern[0], B * 0.35)) {
          const [x, y, r] = k.kern, R = r * B, p = 0.5 + 0.5 * Math.sin(t * 1.9);
          if (kern) for (const v of [0.22, -0.34]) {
            cx.save();
            cx.translate(X(x), Y(y));
            cx.rotate(t * v);
            cx.globalCompositeOperation = 'source-over';
            cx.globalAlpha = v > 0 ? 0.9 : 0.5;
            cx.drawImage(kern, -R * 0.8, -R * 0.8, R * 1.6, R * 1.6);
            cx.restore();
          }
          cx.globalCompositeOperation = 'lighter';
          licht(cx, X(x), Y(y), R * (3.4 + 0.5 * p), k.kernFarbe || '60,215,235', 0.24 + 0.22 * p);
          licht(cx, X(x), Y(y), R * (0.7 + 0.12 * p), '190,255,255', 0.5 + 0.3 * p);
          const z = Math.floor(t * 9); // Blitze vom Kern zum Ring, neunmal je Sekunde neu
          cx.strokeStyle = '#c9ffff';
          for (let j = 0; j < (spar ? 2 : 4); j++) {
            const w = wurf(z + j * 31) * 6.283;
            cx.globalAlpha = 0.75 * wurf(z * 3 + j);
            cx.lineWidth = 5;
            cx.beginPath();
            for (let q = 0; q < 6; q++) {
              const a = w + (wurf(z + j * 7 + q * 13) - 0.5) * 0.4, s = R * (0.35 + 0.13 * q);
              cx[q ? 'lineTo' : 'moveTo'](X(x) + Math.cos(a) * s, Y(y) + Math.sin(a) * s);
            }
            cx.stroke();
          }
        }
        cx.globalCompositeOperation = 'lighter';
        (k.leucht || []).forEach(([x, y, r], i) => zu(x, r * B) && licht(cx, X(x), Y(y), r * B, k.leuchtFarbe || '70,225,245', 0.35 + 0.25 * Math.sin(t * 1.3 + i * 1.9)));
        cx.fillStyle = `rgb(${k.lampenFarbe || '255,190,90'})`;
        (k.lampen || []).forEach(([x, y, b, l], i) => {
          if (!zu(x, 200)) return;
          for (let j = 0; j < 5; j++) if (wurf(Math.floor(t * 3 + wurf(j + i) * 9) + j * 17 + i * 5) > 0.5) (cx.globalAlpha = 0.8), cx.fillRect(X(x + b * wurf(j + i * 3)), Y(y + l * wurf(j * 5 + i)), 11, 7);
        });
        if (k.teilchen) {
          const { farbe, n, steigt, gross = 8, blatt } = k.teilchen;
          cx.globalCompositeOperation = blatt ? 'source-over' : 'lighter';
          cx.fillStyle = `rgb(${farbe})`;
          for (let j = 0; j < (spar ? n / 2 : n); j++) {
            const u = anteil(t * steigt * (0.6 + 0.8 * wurf(j + 3)) + wurf(j * 11)), x = wurf(j * 5) + 0.012 * Math.sin(t * 1.3 + j * 2), g = gross * (0.6 + 0.8 * wurf(j * 7));
            if (!zu(x, 60)) continue;
            cx.globalAlpha = 0.75 * Math.min(1, u * 6, (1 - u) * 6);
            cx.fillRect(X(x), Y(0.78 * (1 - u)), blatt ? g * 2 : g, blatt ? Math.max(2, g * 1.4 * Math.abs(Math.cos(t * 2 + j))) : g);
          }
        }
        if (k.kammer && offen && zu(k.kammer[0], B * 0.5)) { // Licht aus der offenen Kammer
          const [x, y, r] = k.kammer, a = Math.min(1, (performance.now() - offen) / 900), f = a * (0.85 + 0.15 * Math.sin(t * 4));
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
        }
        if (k.staub && rieseln && zu(rieseln.x, 80)) { // ab und zu rieselt etwas Staub von der Decke
          const u = t - rieseln.t;
          cx.globalCompositeOperation = 'source-over';
          for (let j = 0; j < (spar ? 14 : 26); j++) {
            const v = u - wurf(j) * 0.9, y = 0.04 + 0.42 * v * v;
            if (v < 0 || y > 0.72) continue;
            cx.globalAlpha = 0.55 * (1 - y);
            cx.fillStyle = `rgb(${k.staub})`;
            cx.fillRect(X(rieseln.x) + (wurf(j * 3) - 0.5) * 70 * (1 + v), Y(y), 5 + 5 * wurf(j * 9), 9 + 14 * v);
          }
        }
      }
      if (t > naechstes) (rieseln = { x: anteil(ort + Math.random() / BREIT), t }), (naechstes = t + 5 + Math.random() * 6);
      cx.restore();
    },
    // Ganz vorn: Beute fliegt im Bogen aus der offenen Kammer zum Mech (zielX, zielY in Bühnen-Einheiten)
    beute(cx, CW, zielX, zielY) {
      if (!nr || !offen || window.EFFEKTE === 'aus') return;
      const [x, y] = HOEHLEN[nr].kammer, B = BREIT * CW, H = (CW * 16) / 9, s = (performance.now() - offen) / 1000 - 0.8, n = window.EFFEKTE === 'sparsam' ? 14 : 26;
      const vonX = (anteil(x - ort) > 1 / BREIT + 0.2 ? anteil(x - ort) - 1 : anteil(x - ort)) * B, vonY = (OBEN + y * HOCH) * H;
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
        cx.ellipse(vonX + (zielX - vonX) * e, vonY + (zielY - vonY) * e - Math.sin(u * Math.PI) * H * (0.06 + 0.07 * wurf(j * 3)), g * Math.max(0.3, Math.abs(Math.cos(u * 9 + j))), g, 0, 0, 6.29);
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
