// Lebende Bunker-Raeume (Harry 26./27.12.: "die passen ja garnicht ins bild", Flackern deutlich seltener).
// Grundsatz: nichts dazumalen. Es bewegen sich nur Ausschnitte aus dem Raumbild selbst (Luefter, Raeder, Band),
// dazu Licht. Der Roboter wird ins Raumlicht umgefaerbt und wirft Schatten von der Lampe weg.
// Alle Orte in Prozent des sichtbaren Quadrats (Mitte des Raumbilds). Ohne ctx.filter, das kann das iPhone nicht.
const G = 720, P = G / 100;
const TEMPO = 12; // Prozent je Sekunde
const GANG_WEG = 13; // Prozent je Doppelschritt
const zufall = (a, b) => a + Math.random() * (b - a);
const zwischen = (a, b, t) => a + (b - a) * t;

// Ein Ort: [x, y der Fuesse, Blick 1 = rechts, Sekunden]
const O = (x, y, blick, dauer, mehr) => ({ x, y, blick, dauer, ...mehr });
const hau = (x, y, blick) => O(x, y, blick, 4, { werk: "hammer" }); // Hammerkopf trifft 6 vor den Fuessen am Boden
const nimm = (x, y, blick) => O(x, y, blick, 1, { nimmt: "kiste" }), stell = (x, y, blick) => O(x, y, blick, 1, { legt: "kiste" });
const schau = (x, y, blick) => O(x, y, blick, 3.5);
const GRUEN = "110,255,120", ROT = "255,70,50", WARM = "255,190,90", BLAU = "90,215,255";

// Reihenfolge wie MODULE in bunker.js. rad = [x, y, rx, ry, Drehung/s], licht = [x, y, Radius, Farbe, Takt],
// schirm = [x, y, b, h], blinken = Feld mit kleinen Lampen, kerze = Flamme, glanz = Gold
export const RAEUME = [
  { // 1 Quartier: Plan von Harry abgenommen (25.12.)
    lampe: [50, 33], licht: [[26.5, 39.5, 2.2, GRUEN, 1.6]],
    leute: [[hau(30, 84, 1), O(47, 94, 1, 0), hau(64, 88, -1), nimm(75, 87, 1), O(47, 94, -1, 0), stell(24, 89, -1)]],
  },
  { // 2 Energie
    lampe: [50, 36], rad: [[7.8, 73.8, 2.9, 3.4, 9]], beben: [0, 57, 47.5, 23], dampf: [[13, 42]],
    licht: [[26.3, 39.4, 2.2, GRUEN, 1.6], [75, 47.9, 2.6, GRUEN, 2.3], [70.5, 48.4, 3.5, GRUEN, 0.7]],
    leute: [[hau(54, 90, -1), schau(66, 88, 1), nimm(62, 87, 1), stell(86, 92, 1)]],
  },
  { // 3 Vorratslager
    lampe: [50, 32.5], licht: [[26.5, 39.4, 2.2, GRUEN, 1.6]], tropfen: [[14, 76.5, 84]],
    leute: [[nimm(64, 87, 1), stell(27, 91, -1)], [hau(83, 93, 1), schau(46, 89, 1)]],
  },
  { // 4 Sicherheit
    lampe: [50, 26], licht: [[28.5, 42.7, 2, GRUEN, 1.4], [38.5, 43.8, 2, ROT, 1.4], [63.5, 33.5, 11, ROT, 0.55]],
    leute: [[hau(50, 91, -1), nimm(57, 87, 1), stell(86, 92, 1), schau(66, 90, -1)]],
  },
  { // 5 Arbeitsplatz
    lampe: [65, 36], rad: [[10, 56.4, 4.3, 4.1, 1.6]], kerze: [[70, 61.6]], licht: [[70.5, 55.6, 4, WARM, 0.3]],
    band: { eck: [[38.7, 54.6], [45.8, 54.6], [35.3, 77], [23.6, 77]], brocken: [[27.3, 76.4], [28.2, 77.9], [33.8, 68.6], [31.8, 69.7]], auswurf: [41.6, 50.4, 54.5], kiste: [27, 87.4] },
    leute: [[hau(41, 92.5, -1), nimm(84, 91, 1), stell(12, 92.5, -1)], [schau(58, 90, -1), hau(80, 93, 1)]],
  },
  { // 6 Firma
    lampe: [50, 34], kerze: [[67, 62.6]], licht: [[43, 57, 2.6, WARM, 1.1], [89.5, 57, 1.5, WARM, 0.9]],
    leute: [[hau(37, 92.5, -1), schau(46, 90, -1), nimm(84, 92, 1), stell(25, 94, -1)]],
  },
  { // 7 Tresor
    lampe: [50, 34], glanz: [[4, 74], [8, 80], [25, 80], [34, 78], [62, 72], [66, 75], [86, 70], [94, 72], [96, 81]],
    leute: [[nimm(78, 91, 1), stell(46, 92, -1), schau(56, 87, -1)]],
  },
  { // 8 Handels-Terminal
    lampe: [50, 34], rad: [[13.8, 51, 1.9, 2.1, 8]], licht: [[33, 72.3, 2.6, GRUEN, 2]],
    schirm: [[31.5, 43.5, 11.5, 7], [30.6, 53.4, 11.6, 7.2], [44, 53.4, 12, 7.2], [57.8, 53.4, 11.4, 7.2], [57.6, 44.2, 10.8, 6.8], [44, 47.4, 5, 3.6], [51, 47.4, 5, 3.6], [6.5, 56, 9, 6], [17, 56, 9, 6], [18.8, 48.5, 6.2, 4.6]],
    leute: [[schau(36, 88, 1), nimm(88, 91, 1), stell(14, 92, -1)]],
  },
  { // 9 Mining-Rack
    lampe: [50, 34], rad: [[23.5, 37, 3.3, 3.5, 8], [75.6, 37.4, 3.6, 3.8, -7], [36.8, 65.4, 2.4, 2.5, 13], [45, 65.4, 2.4, 2.5, -12], [63.8, 64.4, 2.6, 2.7, 12], [55.4, 72.6, 2.3, 2.4, 11], [45, 73, 2, 2.1, 13]],
    blinken: [[22, 47.5, 7.5, 20], [73, 47.5, 7, 22], [33, 53.5, 14, 6], [52, 43.5, 15, 6]],
    leute: [[schau(40, 88, 1), nimm(88, 91, 1), stell(12, 92, -1)], [hau(66, 93, 1), schau(30, 90, -1)]],
  },
  { // 10 Missions-Zentrale
    lampe: [50, 32.5], rad: [[73.1, 56.8, 2, 2.2, 10]], licht: [[41, 42, 5, WARM, 0.3], [58.5, 41.5, 5, WARM, 0.23], [41, 52.4, 4, WARM, 0.27], [7, 55.6, 1.8, WARM, 1.2], [6, 60, 1.8, WARM, 1.7]],
    leute: [[nimm(86, 92, 1), stell(14, 92, -1), schau(24, 91, 1)]],
  },
  { // 11 Auto-Sammler
    lampe: [50, 34], rad: [[23.8, 36.9, 2.9, 3.1, 8]], glanz: [[33, 84], [37, 73], [42, 90], [30, 86]],
    licht: [[23.7, 83, 4, GRUEN, 1], [19, 75.3, 2.2, GRUEN, 1.6], [60.5, 42, 4, WARM, 0.3], [62.5, 53.5, 4, WARM, 0.24]],
    leute: [[hau(54, 92, 1), nimm(52, 90, -1), stell(86, 93, 1)], [schau(28, 93, -1), schau(46, 90, -1)]],
  },
  { // 12 Dungeon-Kommando
    lampe: [50, 33.5], kalt: true, rad: [[77.5, 37, 3.1, 3.3, 8]], radar: [50, 48, 8.6],
    schirm: [[32.6, 38.6, 34.6, 18.6], [17.6, 45.6, 11.4, 6.8], [70.6, 45.6, 12, 6.8], [7.5, 54.4, 7, 5.6], [76, 54.8, 5.2, 4], [31.6, 60.6, 8, 3], [47, 60.8, 6.4, 3.6]],
    licht: [[27, 55.6, 1.8, WARM, 1.3], [73, 62.6, 1.8, WARM, 1.9], [77, 62.6, 1.8, WARM, 1.1], [19.5, 62.6, 2, BLAU, 0.8]],
    leute: [[schau(34, 88, 1), nimm(84, 91, 1), stell(14, 91, -1), schau(76, 88, 1)]],
  },
];

export const neueRoboter = (raum) =>
  raum.leute.map((plan, nr) => ({ plan, ort: 0, x: plan[0].x, y: plan[0].y, blick: plan[0].blick, zustand: "arbeit", uhr: plan[0].dauer + nr * 0.7, traegt: null }));

// Ein Schritt Ablauf: gehen -> arbeit -> fertig -> naechster Ort
export function weiter(r, dt) {
  const s = r.plan[r.ort];
  if (r.zustand === "gehen") {
    const dx = s.x - r.x, dy = s.y - r.y, weg = Math.hypot(dx, dy);
    r.lauf = (r.lauf || 0) + dt; // weich anfahren und abbremsen
    const k = TEMPO * dt * Math.max(0.25, Math.min(1, r.lauf / 0.35, weg / (TEMPO * 0.35)));
    if (weg <= k) return void Object.assign(r, { x: s.x, y: s.y, blick: s.blick, zustand: "arbeit", uhr: s.dauer, lauf: 0 });
    r.weg = (r.weg || 0) + k; // Gangbild nach Strecke, nicht nach Zeit
    r.x += (dx / weg) * k;
    r.y += (dy / weg) * k;
    if (Math.abs(dx) > 1) r.blick = Math.sign(dx);
    return;
  }
  if ((r.uhr -= dt) > 0) return;
  if (r.zustand === "arbeit") {
    if (s.nimmt) r.traegt = s.nimmt;
    if (s.legt) r.traegt = null;
    Object.assign(r, { zustand: "fertig", uhr: 0.25 });
  } else {
    Object.assign(r, { zustand: "gehen", ort: (r.ort + 1) % r.plan.length });
    const n = r.plan[r.ort];
    if (Math.abs(n.x - r.x) > 1) r.blick = Math.sign(n.x - r.x); // sonst ein Bild lang rueckwaerts
  }
}

const SCHLAG = [["haemmern-1", 0.22], ["haemmern-2", 0.16], ["haemmern-3", 0.07], ["haemmern-4", 0.25]];
export const gangBild = (weg, traegt) => (traegt ? "tragen-" : "gehen-") + (1 + (Math.floor(((weg || 0) / GANG_WEG) * 6) % 6));
export function probeBild(r) {
  if (r.zustand === "gehen") return gangBild(r.weg, r.traegt);
  const s = r.plan[r.ort];
  if (r.zustand !== "arbeit" || s.werk !== "hammer") return (r.traegt ? "tragen-" : "gehen-") + "2";
  let p = (s.dauer - r.uhr) % SCHLAG.reduce((a, [, d]) => a + d, 0);
  return SCHLAG.find(([, d]) => (p -= d) < 0)?.[0] || "haemmern-4";
}

// u 0 = oben, 1 = unten; quer 0..1. Unten naeher am Auge, darum dort schneller und breiter
export function bandPunkt([a, b, c, d], u, quer) {
  const v = 0.6 * u + 0.4 * u * u, x1 = zwischen(a[0], d[0], v), x2 = zwischen(b[0], c[0], v);
  return [zwischen(x1, x2, quer), zwischen(a[1], d[1], v), x2 - x1];
}

const neu = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
const bilder = {}, fertig = {};
const bild = (n) => (bilder[n] ??= Object.assign(new Image(), { src: "bilder/bunker/" + n + ".webp" }));
const da = (i) => i.complete && i.naturalWidth > 0;
const POSEN = [1, 2, 3, 4, 5, 6].flatMap((n) => ["gehen-" + n, "tragen-" + n]).concat(SCHLAG.map(([n]) => n));
export const posenDa = () => POSEN.map((n) => bild("roboter-" + n)).every(da);

// Einzelbild in Raumfarben: entsaettigt, abgedunkelt, hell zur Lampe hin; halbe Aufloesung = so weich wie das Gemaelde
export function robot(name, lampeVorn, kalt) {
  return (fertig[name + lampeVorn + !!kalt] ??= (() => {
    const c = neu(320, 340), g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(bild("roboter-" + name), 0, 0, 320, 340);
    const d = g.getImageData(0, 0, 320, 340), p = d.data, grund = kalt ? [0.4, 0.5, 0.52] : [0.54, 0.48, 0.41], hell = kalt ? [0.34, 0.36, 0.33] : [0.42, 0.33, 0.19];
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      const r = p[i], gr = p[i + 1], b = p[i + 2];
      if (gr > 170 && b > 190 && r < 180) continue; // Augen leuchten weiter
      const x = ((i / 4) % 320) / 320, y = ((i / 1280) | 0) / 340;
      const zurLampe = Math.max(0, Math.min(1, (lampeVorn ? x : 1 - x) * 1.2 - 0.1)) * (1 - y * 0.55), grau = 0.3 * r + 0.59 * gr + 0.11 * b;
      for (let k = 0; k < 3; k++) p[i + k] = (p[i + k] * 0.68 + grau * 0.32) * (grund[k] + hell[k] * zurLampe) + 6;
    }
    g.putImageData(d, 0, 0);
    return c;
  })());
}
const riss = (name) => (fertig["s" + name] ??= (() => {
  const c = neu(160, 170), g = c.getContext("2d");
  g.drawImage(bild("roboter-" + name), 0, 0, 160, 170);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "#1a1008";
  g.fillRect(0, 0, 160, 170);
  return c;
})());

// Roboter mit den Fuessen auf X, Y (Pixel); gibt den Hammerkopf zurueck
export function roboterMalen(g, name, X, Y, hoehe, blick, lampeX, kalt, inLuft) {
  const m = hoehe / 500, auf = [-270 * m, -660 * m, 640 * m, 680 * m];
  if (!inLuft) bodenSchatten(g, name, X, Y, hoehe, blick, lampeX, m, auf);
  g.save();
  g.translate(X, Y);
  g.scale(blick, 1);
  g.drawImage(robot(name, (lampeX - X) * blick > 0, kalt), ...auf);
  g.restore();
  return [X + blick * 140 * m, Y - 30 * m];
}
function bodenSchatten(g, name, X, Y, hoehe, blick, lampeX, m, auf) {
  g.save();
  g.translate(X, Y - 2);
  g.scale(blick, 1);
  g.transform(1, 0, blick * Math.max(-1.3, Math.min(1.3, (lampeX - X) / (hoehe * 1.4))), 0.3, 0, 0); // Schatten faellt von der Lampe weg
  g.globalAlpha = 0.32;
  g.drawImage(riss(name), ...auf);
  g.restore();
  g.save();
  g.translate(X, Y - 2);
  g.scale(1, 0.2);
  const kern = g.createRadialGradient(0, 0, 0, 0, 0, 120 * m);
  kern.addColorStop(0, "rgba(12,8,4,.6)");
  kern.addColorStop(1, "rgba(12,8,4,0)");
  g.fillStyle = kern;
  g.fillRect(-120 * m, -120 * m, 240 * m, 240 * m);
  g.restore();
}

function schein(g, x, y, r, farbe, deck) {
  if (deck <= 0) return;
  const v = g.createRadialGradient(x, y, 0, x, y, r);
  v.addColorStop(0, `rgba(${farbe},${deck})`);
  v.addColorStop(1, `rgba(${farbe},0)`);
  g.globalCompositeOperation = "lighter";
  g.fillStyle = v;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalCompositeOperation = "source-over";
}

// Lampe zuckt nur etwa alle 50 Sekunden zweimal ganz kurz (Harry 26.12.: Flackern nervt)
export const zuckt = (t) => (t %= 50) > 49 && (t < 49.07 || (t > 49.16 && t < 49.22));

export function roboterStarten(flaeche, nr, datei) {
  const raum = RAEUME[nr], c = neu(G, G), g = c.getContext("2d");
  c.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  flaeche.append(c);
  const hinten = bild(datei || "raum-" + String(nr + 1).padStart(2, "0")), leute = neueRoboter(raum), teile = [];
  const lx = raum.lampe[0] * P, ly = raum.lampe[1] * P;
  // Rechteck aus dem Raumbild (Prozent) als eigene kleine Tafel, auf Wunsch rund ausgeschnitten
  const tafeln = {};
  const ausschnitt = (k, x, y, b, h, rund) => (tafeln[k] ??= (() => {
    const t = neu(Math.ceil(b * P), Math.ceil(h * P)), q = t.getContext("2d"), H = hinten.naturalHeight, e = H / 100;
    if (rund) q.beginPath(), q.ellipse(t.width / 2, t.height / 2, t.width / 2, t.height / 2, 0, 0, 6.29), q.clip();
    q.drawImage(hinten, (hinten.naturalWidth - H) / 2 + x * e, y * e, b * e, h * e, 0, 0, t.width, t.height);
    return t;
  })());
  const brocken = Array.from({ length: 9 }, (_, i) => ({ u: i / 9, quer: zufall(0.22, 0.78) }));

  function maschinen(t) {
    if (raum.beben) {
      const [x, y, b, h] = raum.beben;
      g.drawImage(ausschnitt("beben", x, y, b, h), x * P + Math.sin(t * 43) * 0.7, y * P + Math.sin(t * 57) * 0.6);
    }
    (raum.rad || []).forEach(([x, y, rx, ry, v], i) => {
      const s = ausschnitt("rad" + i, x - rx, y - ry, rx * 2, ry * 2, true);
      g.save();
      g.translate(x * P, y * P);
      g.scale(rx / ry, 1), g.rotate(t * v), g.scale(ry / rx, 1);
      g.drawImage(s, -s.width / 2, -s.height / 2);
      g.restore();
    });
    if (raum.band) {
      const { eck, auswurf, kiste, brocken: art } = raum.band;
      const stueck = (i, x, y, r) => g.drawImage(ausschnitt("b" + (i % art.length), art[i % art.length][0] - 0.8, art[i % art.length][1] - 0.8, 1.6, 1.6, true), x * P - r, y * P - r, r * 2, r * 2);
      g.lineWidth = 2.5;
      for (let i = 0; i < 9; i++) {
        const u = (t * 0.11 + i / 9) % 1, [x1, y] = bandPunkt(eck, u, 0.05), [x2] = bandPunkt(eck, u, 0.95);
        for (const [dy, farbe] of [[0, "rgba(10,8,6,.32)"], [2.5, "rgba(190,170,140,.12)"]]) g.strokeStyle = farbe, g.beginPath(), g.moveTo(x1 * P, y * P + dy), g.lineTo(x2 * P, y * P + dy), g.stroke();
      }
      brocken.forEach((b, i) => {
        const [x, y, breit] = bandPunkt(eck, (t * 0.11 + b.u) % 1, b.quer), r = breit * P * 0.065;
        g.fillStyle = "rgba(8,6,4,.45)";
        g.beginPath(), g.ellipse(x * P + 1, y * P + r * 0.6, r * 1.1, r * 0.5, 0, 0, 6.29), g.fill();
        stueck(i, x, y, r);
      });
      for (let i = 0; i < 5; i++) {
        const u = (t * 1.5 + i / 5) % 1, v = (t * 1.1 + i / 5) % 1;
        stueck(i, auswurf[0] + Math.sin(i * 9) * 0.7 + u * 0.6, zwischen(auswurf[1], auswurf[2], u * u), 2.6);
        if (i < 3) stueck(i, kiste[0] + Math.sin(i * 7) * 2.5, zwischen(79, kiste[1], v * v), 5);
      }
    }
  }
  function lichter(t) {
    if (zuckt(t)) g.fillStyle = "rgba(8,6,4,.16)", g.fillRect(0, 0, G, G);
    else schein(g, lx, ly + 14, 185 + Math.sin(t * 1.3) * 5, "255,196,110", 0.13 + Math.sin(t * 1.3) * 0.012);
    for (let i = 0; i < 24; i++) { // Staub im Lichtkegel
      const u = (t * 0.02 + i * 0.173) % 1;
      g.fillStyle = `rgba(255,226,170,${Math.sin(u * Math.PI) * 0.3})`;
      g.fillRect(lx + Math.sin(t * 0.3 + i * 2.3) * (22 + u * 130), ly + 16 + u * 300, 1.8, 1.8);
    }
    for (const [x, y, r, farbe, takt] of raum.licht || []) schein(g, x * P, y * P, r * P, farbe, 0.3 + 0.25 * Math.sin(t * takt * 2 + x));
    for (const [x, y] of raum.kerze || []) {
      const f = Math.sin(t * 5.1) * 0.5 + Math.sin(t * 8.3) * 0.3;
      schein(g, x * P + f, y * P, 46 + f * 4, "255,170,70", 0.34 + f * 0.05);
    }
    (raum.schirm || []).forEach(([x, y, b, h], i) => {
      g.save();
      g.beginPath(), g.rect(x * P, y * P, b * P, h * P), g.clip();
      g.globalCompositeOperation = "lighter";
      g.fillStyle = `rgba(70,220,230,${0.05 + 0.03 * Math.sin(t * 1.9 + i * 2)})`;
      g.fillRect(x * P, y * P, b * P, h * P);
      const sx = (x + ((t * 0.16 + i * 0.37) % 1.3) * b) * P, v = g.createLinearGradient(sx - b * P * 0.35, 0, sx, 0); // Leuchtspur zieht durchs Bild
      v.addColorStop(0, "rgba(90,240,235,0)");
      v.addColorStop(1, "rgba(120,255,240,.26)");
      g.fillStyle = v;
      g.fillRect(sx - b * P * 0.35, y * P, b * P * 0.35, h * P);
      g.restore();
    });
    if (raum.radar) {
      const [x, y, r] = raum.radar;
      g.save();
      g.globalCompositeOperation = "lighter";
      g.translate(x * P, y * P), g.rotate(t * 1.1);
      for (let i = 0; i < 14; i++) g.fillStyle = `rgba(130,255,245,${0.2 * (1 - i / 14)})`, g.beginPath(), g.moveTo(0, 0), g.arc(0, 0, r * P, -(i + 1) * 0.07, -i * 0.07), g.fill();
      g.restore();
      for (const [a, w] of [[4, 0.8], [6, 2.9], [5, 4.6]]) { // Ziele leuchten auf, wenn der Strahl sie streift
        const seit = (((t * 1.1 - w) % 6.283) + 6.283) % 6.283;
        schein(g, (x + Math.cos(w) * a) * P, (y + Math.sin(w) * a) * P, 11, "255,120,90", 0.9 * Math.max(0, 1 - seit / 3));
      }
    }
    (raum.blinken || []).forEach(([x, y, b, h], k) => {
      for (let i = 0; i < 16; i++) {
        const z = Math.sin(i * 12.9 + k * 7.7) * 43758.5, a = z - Math.floor(z), w = Math.sin(i * 78.2 + k * 3.1) * 12543.1, d = w - Math.floor(w);
        schein(g, (x + a * b) * P, (y + d * h) * P, 5, i % 3 ? GRUEN : k % 2 ? BLAU : WARM, Math.sin(t * (1 + d * 3) + i * 2) > 0.2 ? 0.55 : 0);
      }
    });
    (raum.glanz || []).forEach(([x, y], i) => {
      const s = Math.sin(t * 1.1 + i * 2.4);
      if (s > 0.86) schein(g, x * P, y * P, 16 * (s - 0.86) * 7, "255,240,170", (s - 0.86) * 6);
    });
  }
  function teilchen(dt, leise) {
    if (!leise) {
      for (const [x, y] of raum.dampf || []) if (Math.random() < dt * 5) teile.push({ x: x * P, y: y * P, vx: zufall(3, 14), vy: zufall(-26, -14), leben: 1.4, voll: 1.4 });
      for (const [x, y, boden] of raum.tropfen || []) if (Math.random() < dt * 0.7) teile.push({ x: x * P, y: y * P, vx: 0, vy: 0, leben: 2, tropfen: boden * P });
    }
    for (let i = teile.length - 1; i >= 0; i--) {
      const p = teile[i];
      if ((p.leben -= dt) <= 0 || (p.tropfen && p.y > p.tropfen)) {
        teile.splice(i, 1);
        continue;
      }
      if (p.span) p.vy += 380 * dt;
      if (p.tropfen) p.vy += 500 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      g.fillStyle = p.span ? "#8a6a42" : p.tropfen ? "rgba(170,200,205,.7)" : `rgba(160,146,124,${(p.leben / p.voll) * 0.2})`;
      if (p.span || p.tropfen) g.fillRect(p.x, p.y, p.span ? 4 : 2, p.span ? 2.5 : 6);
      else g.beginPath(), g.arc(p.x, p.y, 4 + (p.voll - p.leben) * 14, 0, 6.29), g.fill();
    }
  }

  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let vorher = 0, lief = false;
  const lauf = (jetzt) => {
    if (c.isConnected) lief = true;
    else if (lief) return; // Raum geschlossen oder neu gezeichnet
    requestAnimationFrame(lauf);
    const leise = window.EFFEKTE === "aus";
    if (!c.offsetParent || jetzt - vorher < (leise ? 80 : 33)) return; // Akku: bei „aus“ nur etwa 12 Bilder je Sekunde
    const dt = Math.min(0.1, (jetzt - vorher) / 1000 || 0), t = ruhig ? 0 : jetzt / 1000;
    vorher = jetzt;
    if (!posenDa() || !da(hinten)) return;
    g.clearRect(0, 0, G, G);
    if (!ruhig) for (const r of leute) weiter(r, dt);
    maschinen(t);
    lichter(t);
    for (const r of [...leute].sort((a, b) => a.y - b.y)) {
      const name = probeBild(r), [hx, hy] = roboterMalen(g, name, r.x * P, r.y * P, G * (0.21 + (r.y - 90) * 0.002), r.blick, lx, raum.kalt);
      const schlag = name === "haemmern-4";
      if (schlag && !r.traf && !ruhig && !leise) {
        for (let i = 0; i < 6; i++) teile.push({ x: hx, y: hy, vx: zufall(-70, 70), vy: zufall(-110, -30), leben: zufall(0.25, 0.5), span: true });
        for (let i = 0; i < 3; i++) teile.push({ x: hx + zufall(-6, 6), y: hy, vx: zufall(-18, 18), vy: zufall(-14, -2), leben: 0.7, voll: 0.7 });
      }
      r.traf = schlag;
    }
    teilchen(dt, ruhig || leise);
  };
  requestAnimationFrame(lauf);
}
