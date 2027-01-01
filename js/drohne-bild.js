import "./bunker-bild.js?v=225";
// Sammel-Drohne gezeichnet wie in der abgenommenen Vorschau (TASK-210, 23.12.2026): Düsen-Glut, Neigung, Lichtspur.
const B = 184, H = 150;
// Neuer Satz (Abnahme drohnen-satz-1, 30.12.2026): Düsen statt Rotoren, das Bild bleibt ganz. Je Drohne die Mündungen in Bild-Pixeln.
const DUESEN = [
  [[114, 129], [72, 117]],
  [[110, 120], [68, 115]],
  [[115, 118], [70, 118], [35, 95]],
  [[111, 126], [66, 115]],
  [[117, 124], [64, 115]],
  [[107, 127], [18, 71]],
  [[109, 121], [25, 75]],
  [[106, 126], [44, 64]],
  [[112, 125], [18, 68]],
  [[111, 124], [25, 57]],
  [[109, 126], [21, 57]],
  [[109, 131], [27, 64]],
];
function antrieb(g, duesen, t) {
  g.globalCompositeOperation = "lighter";
  duesen.forEach(([x, y], i) => {
    const r = 13 + 3 * Math.sin(t * 14 + i * 1.7), v = g.createRadialGradient(x, y, 0, x, y, r);
    v.addColorStop(0, "rgba(255,150,90,.65)"); v.addColorStop(1, "rgba(255,80,60,0)");
    g.fillStyle = v; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  });
}

// Zeichnet die Drohne mit Mitte (x,y). m = Bildschirm-Pixel je Bild-Pixel
function drohne(g, n, x, y, m, t, neigung, haltung) {
  g.save();
  g.translate(x, y + Math.sin(t * 4.5) * 8 * m);
  g.rotate(neigung);
  g.scale(m, m);
  g.imageSmoothingQuality = "high";
  g.translate(-B / 2, -H / 2);
  g.drawImage(roh[n], 0, 0, B, H, 0, 0, B, H);
  if (haltung > 0) { g.globalAlpha = haltung; g.drawImage(roh[n], B, 0, B, H, 0, 0, B, H); g.globalAlpha = 1; }
  antrieb(g, DUESEN[n], t);
  g.restore();
}

// Arbeit sichtbar (Animations-Chat): beim Greifen zieht ein Strahl die Beute hoch, im Stand sucht sie ab und zu den Boden ab
function strahl(g, x, y, unten, t, greift) {
  const zyklus = (t % 5) / 5;
  if (!greift && zyklus > 0.25) return;
  const hell = greift ? 1 : 0.55 * Math.sin((zyklus / 0.25) * Math.PI);
  const mitte = x + (greift ? 0 : Math.sin((zyklus / 0.25) * Math.PI * 2) * 12), weit = greift ? 15 : 10;
  const v = g.createLinearGradient(0, y, 0, unten);
  v.addColorStop(0, `rgba(110,225,255,${0.6 * hell})`);
  v.addColorStop(1, "rgba(110,225,255,0)");
  g.fillStyle = v;
  g.beginPath();
  g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.lineTo(mitte + weit, unten); g.lineTo(mitte - weit, unten);
  g.fill();
}
const roh = [];
function laden(n) {
  if (roh[n] !== undefined) return;
  roh[n] = null;
  const i = new Image();
  i.onload = () => (roh[n] = i);
  i.src = `bilder/sammler/${n + 1}.webp`;
}
// Leinwand liegt ueber dem Kasten der Drohne (62×50) mit Rand fuer Mast, Schein und Spur
export function drohneMalen(kasten) {
  const c = document.createElement("canvas"), RX = 60, RY = 30, W = 62 + 2 * RX, Hh = 50 + 2 * RY, S = Math.min(2, devicePixelRatio || 1);
  c.width = W * S; c.height = Hh * S;
  c.style.cssText = `position:absolute;left:${-RX}px;top:${-RY}px;width:${W}px;height:${Hh}px;pointer-events:none`;
  kasten.append(c);
  const g = c.getContext("2d");
  let haltung = 0, spur = [], neigung = 0, vorher = 0, altX = null;
  const bild = (jetzt) => {
    // Hinter Menü oder Story-Karte nicht malen (Akku); altX leer, sonst zöge sie danach eine Spur vom alten Platz
    if (window.VERDECKT) return (altX = null), void setTimeout(requestAnimationFrame, 50, bild);
    requestAnimationFrame(bild);
    const n = +kasten.dataset.nr || 0;
    laden(n);
    if (!roh[n] || !kasten.offsetParent || jetzt - vorher * 1000 < (window.EFFEKTE === "voll" ? 15 : 30)) return; // Akku: 30 Bilder je Sekunde
    const t = jetzt / 1000, dt = Math.min(0.05, t - vorher) || 0.016;
    vorher = t;
    const m = new DOMMatrix(getComputedStyle(kasten).transform), x = m.m41, y = m.m42;
    const k = m.a || 1; // Drohne ist verkleinert: Wege in ihrem eigenen Mass
    const vx = altX === null ? 0 : (x - altX.x) / dt, vy = altX === null ? 0 : (y - altX.y) / dt;
    altX = { x, y };
    neigung += (Math.max(-0.3, Math.min(0.3, vx / 550)) - neigung) * Math.min(1, dt * 9);
    if (Math.hypot(vx, vy) > 30) spur.push({ x, y, t });
    spur = spur.filter((q) => t - q.t < 0.28);
    g.setTransform(S, 0, 0, S, 0, 0);
    g.clearRect(0, 0, W, Hh);
    const mx = RX + 31, my = RY + 25;
    g.globalCompositeOperation = "lighter"; g.lineCap = "round";
    for (let i = 1; i < spur.length; i++) {
      const a = spur[i - 1], b = spur[i], st = 1 - (t - b.t) / 0.28;
      g.strokeStyle = `rgba(70,215,255,${st * 0.65})`; g.lineWidth = 1 + st * 4.5;
      g.beginPath(); g.moveTo(mx + (a.x - x) / k, my + (a.y - y) / k); g.lineTo(mx + (b.x - x) / k, my + (b.y - y) / k); g.stroke();
    }
    g.globalCompositeOperation = "source-over";
    const greift = kasten.dataset.strahl === "1";
    haltung += ((kasten.dataset.haltung === "1" ? 1 : 0) - haltung) * Math.min(1, dt * 12);
    if (window.EFFEKTE !== "aus" && (greift || Math.hypot(vx, vy) < 30)) strahl(g, mx, my + 12, Hh, t, greift);
    drohne(g, n, mx, my, 62 / B, t, neigung, haltung < 0.02 ? 0 : haltung);
    // Geld im Greifer hängt etwas nach
    (kasten.last || []).forEach((s, i) => {
      if (!s.bild.naturalWidth) return;
      const h = 15 * (s.bild.naturalHeight / s.bild.naturalWidth);
      g.save(); g.translate(mx, my); g.rotate(neigung * 1.5 + 0.05 * Math.sin(t * 5));
      g.drawImage(s.bild, 1 + (i % 3) * 7, 17 - Math.floor(i / 3) * 5 + Math.sin(t * 4.5) * 2.7, 15, h); g.restore();
    });
  };
  requestAnimationFrame(bild);
}
