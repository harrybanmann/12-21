// Kino-Look (Harry 28.12.2026, Probe): Leuchten, Lichtstrahlen und Farbstimmung für eine Welt.
// Licht der Welt wird einmal beim Laden gemalt und fährt dann als fertiges Bild mit. Je Bild kommen nur ein paar fertige Lichtflecke an Schüssen und Portal dazu.
// Der Mech leuchtet nicht (Harry 26.12.: „Der mech soll nicht leuchten“), keine Schwebepunkte (Harry 26.12.).
(() => {
  // Fenster im Weltbild (2560 × 1920), am Bild abgelesen: [links, oben, rechts, unten]
  const WELTEN = {
    'z10-s2': {
      fenster: [[99,1321,120,1379],[58,1254,73,1278],[268,1335,307,1421],[340,1316,427,1480],[468,1335,512,1433],[577,1335,612,1430],[804,1288,816,1308],[836,1290,848,1312],[880,1298,893,1318],[804,1331,818,1351],[938,1250,958,1290],[985,1252,1005,1294],[1037,1253,1059,1298],[1096,1253,1119,1299],[1177,1250,1208,1302],[1249,1250,1280,1302],[1249,1389,1278,1422],[1322,1250,1352,1302],[1394,1250,1424,1300],[1320,1162,1343,1179],[1353,1162,1375,1179],[1384,1162,1406,1179],[1322,1389,1354,1422],[1396,1389,1424,1422],[1708,1189,1727,1207],[1792,1188,1810,1219],[1830,1188,1850,1219],[1880,1185,1894,1216],[1910,1185,1923,1216],[1690,1297,1720,1330],[1626,1370,1663,1422],[1751,1370,1790,1422],[1843,1368,1872,1422],[1902,1357,1927,1407],[1952,1350,1974,1399],[1801,1278,1870,1303],[1905,1273,1964,1297],[2401,1237,2422,1282]],
      strahl: [[288,1378,40],[384,1400,80],[490,1384,42],[594,1384,34],[1645,1396,36],[1770,1396,38],[1858,1396,30]], // Licht fällt hier aus dem Fenster auf den Boden: [x, y, Breite]
      feuer: [2387, 1418],
      tag: 'contrast(1.12) saturate(1.28) sepia(.14)',
      nacht: 'contrast(1.18) saturate(1.15)',
    },
  };
  // Alle anderen Welten: Stimmung, Strahlen, Dunst und Schein, aber noch keine leuchtenden Fenster (die werden je Bild von Hand abgelesen)
  const SONST = { tag: 'contrast(1.08) saturate(1.15) sepia(.1)', nacht: 'contrast(1.14) saturate(1.12)' };
  const B = 1280, H = 960, K = B / 2560;
  const leinwand = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  // Weichzeichnen ohne ctx.filter (fehlt in Safari): schrittweise verkleinern, dann groß ziehen
  const weich = (q, teil) => {
    let c = q;
    for (let t = 1; t < teil; t *= 2) {
      const n = leinwand(Math.ceil(c.width / 2), Math.ceil(c.height / 2));
      n.getContext('2d').drawImage(c, 0, 0, n.width, n.height);
      c = n;
    }
    return c;
  };
  const fleck = (g, x, y, rx, ry, farbe, a) => {
    g.save();
    g.translate(x, y);
    g.scale(1, ry / rx);
    const v = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    v.addColorStop(0, `rgba(${farbe},${a})`);
    v.addColorStop(0.4, `rgba(${farbe},${a * 0.4})`);
    v.addColorStop(1, `rgba(${farbe},0)`);
    g.fillStyle = v;
    g.fillRect(-rx, -rx, 2 * rx, 2 * rx);
    g.restore();
  };

  // Licht-Bild der Welt: helle Fenster, Schein darum, Strahlen auf den Boden, Schmiedefeuer
  function weltLicht(bild, w, nacht) {
    const roh = leinwand(B, H), g = roh.getContext('2d', { willReadFrequently: true });
    g.drawImage(bild, 0, 0, B, H);
    const licht = leinwand(B, H), l = licht.getContext('2d');
    const [r, gr, b, a] = nacht ? [255, 206, 122, 235] : [255, 246, 214, 90];
    for (const f of w.fenster) {
      const [x0, y0, x1, y1] = f.map((v) => Math.round(v * K)), d = g.getImageData(x0, y0, x1 - x0, y1 - y0), p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const hell = (p[i] + p[i + 1] + p[i + 2]) / 3, glas = p[i] - p[i + 2] < 28 && hell > 30; // Ziegel und Gitter bleiben, nur das Glas leuchtet
        p.set([r, gr, b, glas ? a : 0], i);
      }
      l.putImageData(d, x0, y0);
    }
    if (!nacht) {
      // Tag: Sonne glitzert auf dem Wasser
      const y0 = 560, d = g.getImageData(0, y0, B, 80), p = d.data;
      for (let i = 0; i < p.length; i += 4) p.set([255, 250, 228, p[i + 2] > 205 && p[i] > 190 ? 150 : 0], i);
      const t = leinwand(B, 80);
      t.getContext('2d').putImageData(d, 0, 0);
      l.drawImage(t, 0, y0);
    }
    const fertig = leinwand(B, H), o = fertig.getContext('2d');
    if (nacht)
      for (const [x, y, br] of w.strahl) {
        // Strahl schräg nach unten, am Rand weich, weil er klein gemalt und groß gezogen wird
        const s = leinwand(80, 80), q = s.getContext('2d'), v = q.createLinearGradient(0, 8, 0, 76);
        v.addColorStop(0, 'rgba(255,200,115,.5)');
        v.addColorStop(1, 'rgba(255,170,80,0)');
        q.fillStyle = v;
        q.beginPath();
        q.moveTo(30, 8);
        q.lineTo(50, 8);
        q.lineTo(74, 76);
        q.lineTo(20, 76);
        q.fill();
        const k = br * K / 20;
        o.drawImage(weich(s, 4), x * K - 40 * k, y * K - 8 * k, 80 * k, 80 * k * 1.25);
      }
    o.globalCompositeOperation = 'lighter';
    for (const [teil, st] of nacht ? [[16, 1], [8, 0.8], [4, 0.6]] : [[8, 0.8], [4, 0.5]]) {
      o.globalAlpha = st;
      o.drawImage(weich(licht, teil), 0, 0, B, H);
    }
    o.globalAlpha = 1;
    o.globalCompositeOperation = 'source-over';
    o.drawImage(licht, 0, 0);
    o.globalCompositeOperation = 'lighter';
    const [fx, fy] = w.feuer.map((v) => v * K);
    fleck(o, fx, fy, nacht ? 150 : 80, nacht ? 95 : 50, '255,120,40', nacht ? 0.75 : 0.4);
    fleck(o, fx, fy + 50, nacht ? 190 : 0.1, 26, '255,130,50', 0.4);
    return fertig;
  }

  // Sonnenstrahlen als ein kleines Bild; zwei davon wechseln sich langsam ab
  function strahlen(saat) {
    const c = leinwand(108, 192), g = c.getContext('2d'), zufall = () => (saat = (saat * 9301 + 49297) % 233280) / 233280;
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const w = 0.5 + i * 0.13 + zufall() * 0.08, br = 0.018 + zufall() * 0.04, v = g.createRadialGradient(-12, 22, 10, -12, 22, 200);
      v.addColorStop(0, 'rgba(255,224,160,.42)');
      v.addColorStop(0.55, 'rgba(255,214,150,.2)');
      v.addColorStop(1, 'rgba(255,210,150,0)');
      g.fillStyle = v;
      g.beginPath();
      g.moveTo(-12, 22);
      g.lineTo(-12 + Math.cos(w - br) * 260, 22 + Math.sin(w - br) * 260);
      g.lineTo(-12 + Math.cos(w + br) * 260, 22 + Math.sin(w + br) * 260);
      g.fill();
    }
    return weich(c, 2);
  }
  // Dunst: ein Streifen, der sich nahtlos wiederholt
  function dunst(farbe) {
    const c = leinwand(256, 64), g = c.getContext('2d');
    let saat = 7;
    const zufall = () => (saat = (saat * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 26; i++) {
      const x = zufall() * 256, y = 22 + zufall() * 26, r = 18 + zufall() * 22, a = 0.1 + zufall() * 0.12;
      for (const dx of [-256, 0, 256]) fleck(g, x + dx, y, r, r * 0.5, farbe, a);
    }
    return c;
  }

  const stil = document.createElement('style');
  stil.textContent = `#kino,#kino>*{position:absolute;inset:0;pointer-events:none}#kino{overflow:hidden}
#kino .stimmung{background:linear-gradient(#ffb0592e,#ffc98a24 42%,#0000 62%,#0b3a4a38)}
#kino.nacht .stimmung{background:linear-gradient(#0a1c6647,#1b2f8026 38%,#ff8a3c1f 62%,#0000 74%,#04102a47)}
#kino .strahl{background:0 0/100% 100% no-repeat;animation:kino-a 11s steps(110) infinite alternate;will-change:opacity,transform}
#kino .strahl+.strahl{animation-direction:alternate-reverse}#kino.nacht .strahl{display:none}
#kino .dunst{inset:58% auto 14% 0;width:400%;background:0 0/25% 100% repeat-x;animation:kino-d 70s steps(840) infinite;will-change:transform}
@keyframes kino-a{from{opacity:.35;transform:translateX(-1.5%)}to{opacity:1;transform:translateX(1.5%)}}@keyframes kino-d{to{transform:translateX(-25%)}}
body.ruht #kino>*{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){#kino>*{animation:none!important}}`;
  document.head.append(stil);

  const flecke = {}, bilder = {}, url = (c) => `url(${c.toDataURL()})`;
  const lichtfleck = (farbe) => {
    if (!flecke[farbe]) {
      const c = (flecke[farbe] = leinwand(96, 96));
      fleck(c.getContext('2d'), 48, 48, 48, 48, farbe, 1);
    }
    return flecke[farbe];
  };
  let da = '', ebene = null, weltEbene = null, farbe = '';
  // Die Bühne setzt ihren Filter bei jeder neuen Welt oder Tageszeit selbst: was nicht von hier stammt, ist der neue Grundwert
  function faerben() {
    for (const k of ['.wl', '.wu', '.wh']) {
      const e = document.querySelector('.weit ' + k), f = e.style.filter;
      if (e.kinoFarbe === farbe && e.kinoGesetzt === f) continue;
      if (e.kinoGesetzt !== f) e.kinoRoh = f;
      e.style.filter = `${e.kinoRoh} ${farbe}`.trim();
      e.kinoGesetzt = e.style.filter;
      e.kinoFarbe = farbe;
    }
  }
  const wl = () => document.querySelector('.weit .wl');
  function weg() {
    ebene?.remove();
    weltEbene?.remove();
    ebene = weltEbene = null;
    farbe = '';
    da = '';
  }
  // Welt oder Tageszeit neu: Schichten bauen
  function bauen(name, nacht) {
    const w = WELTEN[name] || SONST, welt = wl(), bild = bilder[name];
    ebene = Object.assign(document.createElement('div'), { id: 'kino', className: nacht ? 'nacht' : '' });
    ebene.innerHTML = '<div class="strahl"></div><div class="strahl"></div><div class="dunst"></div><div class="stimmung"></div>';
    const [s1, s2, d] = ebene.children;
    if (!nacht) (s1.style.backgroundImage = url(strahlen(3))), (s2.style.backgroundImage = url(strahlen(11)));
    d.style.backgroundImage = url(dunst(nacht ? '255,190,130' : '255,232,196'));
    d.style.opacity = nacht ? 0.42 : 0.6;
    document.getElementById('stim').before(ebene); // vor der Welt, hinter Mech, Gegnern und Zahlen
    if (w.fenster) {
      weltEbene = document.createElement('div');
      const a = welt.style, z = weltEbene.style;
      for (const k of ['top', 'width', 'height', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat']) z[k] = a[k];
      z.backgroundImage = url(weltLicht(bild, w, nacht));
      welt.parentNode.append(weltEbene); // ans Ende: die Bühne zählt ihre Ebenen ab
    }
    // Farbe: der Filter der Welt wird nur erweitert, es kommt keine Ebene dazu
    farbe = nacht ? w.nacht : w.tag;
  }
  const an = () => !window.HOEHLE?.an && window.KINO_AN !== false && window.EFFEKTE !== 'aus'; // Einstellung „Effekte aus“ schaltet ihn ab
  let muendung = 0, muendungOrt = null;
  // passt die Schicht noch zur Welt?
  function schichten() {
    const welt = wl(), D = document.body.dataset, name = /z\d+-s\d/.exec(welt?.style.backgroundImage)?.[0], nacht = D.zeit === '3', soll = an() && name ? name + nacht : '';
    if (soll !== da) {
      weg();
      if (!soll) return;
      if (WELTEN[name]) {
        const b = (bilder[name] ||= Object.assign(new Image(), { src: /url\("?(.+?)"?\)/.exec(welt.style.backgroundImage)[1] }));
        if (!b.complete || !b.naturalWidth) return;
      }
      bauen(name, nacht);
      da = soll;
    }
    if (weltEbene) weltEbene.style.transform = welt.style.transform;
  }
  window.KINO = {
    // je Bild vor dem Zeichnen
    pruefen() {
      schichten();
      if (wl()) faerben();
    },
    // Schein hinter den Portalen: [x, y, Höhe, offen 0–1]
    portale(cx, liste) {
      if (!da) return;
      cx.save();
      cx.globalCompositeOperation = 'lighter';
      for (const [x, y, h, offen] of liste)
        if (offen > 0) {
          cx.globalAlpha = 0.5 * offen;
          cx.drawImage(lichtfleck('255,80,40'), x - h * 0.75, y - h * 0.75, h * 1.5, h * 1.5);
          cx.globalAlpha = 0.4 * offen;
          cx.drawImage(lichtfleck('255,80,40'), x - h * 1.1, y + h * 0.32, h * 1.8, h * 0.3); // auf dem Boden davor
        }
      cx.restore();
    },
    // Schein um Schüsse und am Lauf; am Lauf steigt und fällt er langsam, damit nichts flackert
    schuesse(cx, kugeln, feuer, farbe, ort) {
      if (!da) return;
      cx.save();
      cx.globalCompositeOperation = 'lighter';
      cx.globalAlpha = 0.55;
      let lx = -999, ly = -999;
      for (const b of kugeln) {
        if (b.d > 0 || Math.abs(b.x - lx) + Math.abs(b.y - ly) < 60) continue; // dichte Salve: ein Schein reicht für mehrere Schüsse
        cx.drawImage(lichtfleck(farbe(b.e)), (lx = b.x) - 105, (ly = b.y) - 55, 210, 110);
      }
      const f = feuer.find((x) => !(x.d > 0));
      muendung += ((f ? 1 : 0) - muendung) * 0.12;
      if (f) muendungOrt = [...ort(f), farbe(f.e)];
      if (muendungOrt && muendung > 0.02) {
        const [x, y, c] = muendungOrt;
        cx.globalAlpha = 0.5 * muendung;
        cx.drawImage(lichtfleck(c), x - 130, y - 190, 420, 380);
      }
      cx.restore();
    },
  };
})();
