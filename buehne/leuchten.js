// Leucht-Effekte der Mechs Evo 2 bis 12 (Harry 25.12.: jeder ausser Evo 1). Aus bis zur Abnahme (window.LEUCHTEN).
// Die Leuchtstreifen kommen aus dem Mech-Bild selbst: Punkte in der Lichtfarbe leuchten nach, dadurch sitzt alles genau.
(() => {
  // je Evo: Lichtfarbe und welche Bildpunkte als Licht zaehlen
  const cyan = (r, g, b) => b > 185 && g > 165 && r < 185 && b - r > 60;
  const rot = (r, g, b) => r > 205 && g < 125 && b < 125;
  const orange = (r, g, b) => r > 220 && g > 95 && g < 215 && b < 130;
  const gruen = (r, g, b) => g > 190 && r < 215 && b < 150 && g - b > 70;
  const lampe = (r, g, b) => r > 225 && g > 215 && b > 150;
  const EVOS = {
    2: ['90,220,255', cyan], 3: ['255,70,60', rot], 4: ['90,230,255', (r, g, b) => cyan(r, g, b) || (b > 215 && r > 140 && g < 120)],
    5: ['90,200,255', cyan], 6: ['255,225,150', lampe], 7: ['255,150,40', orange], 8: ['150,235,255', (r, g, b) => b > 235 && g > 225 && r < 185],
    9: ['140,255,60', gruen], 10: ['80,200,255', cyan], 11: ['255,110,30', orange], 12: ['120,230,255', cyan],
  };
  const masken = new WeakMap();
  // Maske: nur die Licht-Punkte, dazu zwei weichgezeichnete Stufen (verkleinern und wieder gross ziehen)
  function maske(bild, evo) {
    if (masken.has(bild)) return masken.get(bild);
    const w = 482, h = 436, neu = (a, b) => Object.assign(document.createElement('canvas'), { width: a, height: b });
    const scharf = neu(w, h), g = scharf.getContext('2d', { willReadFrequently: true });
    g.drawImage(bild, 0, 0, w, h);
    let d;
    try { d = g.getImageData(0, 0, w, h); } catch (e) { console.warn('Leuchten: Bild nicht lesbar', e); masken.set(bild, null); return null; }
    const p = d.data, passt = EVOS[evo][1], roh = p.slice();
    for (let i = 0; i < p.length; i += 4) if (p[i + 3] < 200 || !passt(p[i], p[i + 1], p[i + 2])) p[i + 3] = 0;
    g.putImageData(d, 0, 0);
    // Neon-Kante: undurchsichtige Punkte mit durchsichtigem Nachbarn (Aussen- und Innenkontur)
    const kante = neu(w, h), kg = kante.getContext('2d'), kd = kg.createImageData(w, h), punkte = [];
    const [cr, cg, cb] = EVOS[evo][0].split(',').map(Number);
    const leer = (x, y) => x < 0 || y < 0 || x >= w || y >= h || roh[(y * w + x) * 4 + 3] < 90;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (roh[i + 3] < 220 || !(leer(x - 3, y) || leer(x + 3, y) || leer(x, y - 3) || leer(x, y + 3))) continue;
      kd.data.set([cr, cg, cb, 255], i);
      if ((x + y) % 5 === 0) punkte.push([x, y]);
    }
    kg.putImageData(kd, 0, 0);
    const klein = (quelle, teil) => {
      const c = neu(w / teil, h / teil);
      c.getContext('2d').drawImage(quelle, 0, 0, c.width, c.height);
      return c;
    };
    const m = { scharf, weich: klein(scharf, 4), kante, halo: klein(kante, 3), weit: klein(kante, 8), punkte };
    masken.set(bild, m);
    return m;
  }
  const puls = (TM) => (window.EFFEKTE === 'aus' ? 1 : 0.82 + 0.18 * Math.sin(TM * 0.9));
  const staerke = () => 0.7 + 0.3 * (window.LICHT || 0); // am Tag etwas schwaecher
  window.leuchtStreifen = (cx, bild, evo, x, y, w, h, TM) => {
    if (!EVOS[evo]) return;
    const m = maske(bild, evo);
    if (!m) return;
    const { scharf, weich, kante, halo, weit, punkte } = m, k = puls(TM) * staerke(), sx = w / 482, sy = h / 436;
    cx.save();
    cx.globalCompositeOperation = 'lighter';
    const malen = (bild, a) => ((cx.globalAlpha = Math.min(1, a * k)), cx.drawImage(bild, x, y, w, h));
    malen(scharf, 1), malen(weich, 1); // Lampen im Bild
    malen(weit, 1), malen(weit, 1), malen(halo, 1), malen(halo, 0.8), malen(kante, 0.95); // Neonroehre
    if (window.EFFEKTE !== 'aus') {
      const zeit = performance.now() / 1000;
      // heller Lichtlauf, der an den Linien entlangwandert
      cx.save();
      cx.beginPath();
      cx.rect(x + (((zeit * 0.45) % 1.4) - 0.2) * w, y, w * 0.16, h);
      cx.clip();
      malen(halo, 1), malen(kante, 1), malen(kante, 1);
      cx.restore();
      blitze(cx, punkte, zeit, x, y, sx, sy, EVOS[evo][0]);
    }
    cx.restore();
  };
  // kleine Blitze zwischen zwei nahen Kanten-Punkten, alle paar Zehntel ein neuer
  let zuck = [], naechster = 0;
  function blitze(cx, punkte, zeit, x, y, sx, sy, farbe) {
    if (zeit >= naechster && punkte.length > 1) {
      naechster = zeit + 0.25 + Math.random() * 0.8;
      const a = punkte[Math.floor(Math.random() * punkte.length)];
      const nah = punkte.filter((p) => { const d = Math.hypot(p[0] - a[0], p[1] - a[1]); return d > 30 && d < 110; });
      if (nah.length) {
        const b = nah[Math.floor(Math.random() * nah.length)], weg = [];
        for (let i = 0; i <= 7; i++) {
          const t = i / 7, streu = i && i < 7 ? 22 : 0;
          weg.push([a[0] + (b[0] - a[0]) * t + (Math.random() - 0.5) * streu, a[1] + (b[1] - a[1]) * t + (Math.random() - 0.5) * streu]);
        }
        zuck.push({ weg, bis: zeit + 0.18 });
      }
    }
    zuck = zuck.filter((z) => z.bis > zeit);
    cx.lineJoin = cx.lineCap = 'round';
    for (const z of zuck) {
      for (const [breit, stil, a] of [[9, 'rgb(' + farbe + ')', 0.35], [3.5, 'rgb(' + farbe + ')', 1], [1.4, '#fff', 1]]) {
        cx.globalAlpha = a;
        cx.strokeStyle = stil;
        cx.lineWidth = breit * sx;
        cx.beginPath();
        z.weg.forEach(([px, py], i) => (i ? cx.lineTo : cx.moveTo).call(cx, x + px * sx, y + py * sy));
        cx.stroke();
      }
    }
  }
  // Augen-Schein (dreht mit dem Kopf) und Lichtfleck unter den Ketten
  window.mechLeuchten = (o, { evo, dre, dreh, kopf, face, bx, by, S, TM, boden }) => {
    if (!EVOS[evo]) return;
    const farbe = EVOS[evo][0], k = puls(TM) * staerke();
    const fleck = (x, y, rx, ry, a) => {
      const g = o.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, 'rgba(' + farbe + ',1)');
      g.addColorStop(1, 'rgba(' + farbe + ',0)');
      o.save();
      o.translate(x, y);
      o.scale(1, ry / rx);
      o.globalAlpha = a * k;
      o.fillStyle = g;
      o.beginPath();
      o.arc(0, 0, rx, 0, 6.29);
      o.fill();
      o.restore();
    };
    o.save();
    o.globalCompositeOperation = 'lighter';
    fleck(bx(262), boden - 6 * S, 230 * S, 52 * S, 0.75);
    dre(250, 326, dreh);
    dre(285, 190, kopf);
    fleck(bx(face[0] + face[2] / 2), by(face[1] + face[3] / 2), 66 * S, 66 * S, 0.7);
    o.restore();
  };
})();
