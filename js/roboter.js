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
// Arbeiten des Gelenk-Bots (siehe unten). ziel = wohin die Hand mit dem Lappen greift: [vor, hoch] in Pixeln ab der Schulter
const wisch = (x, y, blick, vor, hoch, dauer = 5.5) => O(x, y, blick, dauer, { werk: "wischen", ziel: [vor, hoch] });
const GRUEN = "110,255,120", ROT = "255,70,50", WARM = "255,190,90", BLAU = "90,215,255";

// Reihenfolge wie MODULE in bunker.js. rad = [x, y, rx, ry, Drehung/s], licht = [x, y, Radius, Farbe, Takt],
// schirm = [x, y, b, h], blinken = Feld mit kleinen Lampen, kerze = Flamme, glanz = Gold
export const RAEUME = [
  { // 1 Quartier: Plan von Harry abgenommen (25.12.)
    lampe: [50, 33], licht: [[26.5, 39.5, 2.2, GRUEN, 1.6]],
    dunst: [[45.6, 63.4], [54.6, 62.6]], // Tee und Suppe dampfen
    // Harry 29.12.2026: „kisten tragen soll der nur wenn es auch sinn macht im raum“. Im Quartier trägt und hämmert keiner:
    // ein Bot hält die Stube in Ordnung. Bett glattstreichen, Stuhl abwischen, Regal abstauben, Vorratskisten abwischen
    glieder: true,
    leute: [[O(28, 81, -1, 5, { werk: "bett" }), wisch(43, 88, 1, 162, 28), O(53, 91.5, 1, 0), O(67, 84, 1, 5.5, { werk: "stauben" }), wisch(67, 84, 1, 160, -25, 4.5), O(50, 92, -1, 0)]],
  },
  { // 2 Energie
    lampe: [50, 36], rad: [[7.9, 74, 2.8, 2.8, 9]], beben: [0, 57, 47.5, 23], dampf: [[13, 42]],
    fluss: [["255,205,100", 1, [17, 46], [30, 45.5], [52, 45.5], [55, 48], [57, 50]]], funken: [[92.5, 62.5, 4.5]], // Strom läuft durchs Rohr, am Trafo schlägt es über
    licht: [[26.3, 39.4, 2.2, GRUEN, 1.6], [75, 47.9, 2.6, GRUEN, 2.3], [70.5, 48.4, 3.5, GRUEN, 0.7]],
    leute: [[hau(54, 90, -1), schau(66, 88, 1), nimm(62, 87, 1), stell(86, 92, 1)]],
  },
  { // 3 Vorratslager
    lampe: [50, 32.5], licht: [[26.5, 39.4, 2.2, GRUEN, 1.6]], tropfen: [[14.8, 79.6, 82]],
    leute: [[nimm(64, 87, 1), stell(27, 91, -1)], [hau(83, 93, 1), schau(46, 89, 1)]],
  },
  { // 4 Sicherheit
    lampe: [50, 26], licht: [[28.5, 42.7, 2, GRUEN, 1.4], [38.5, 43.8, 2, ROT, 1.4], [63.5, 33.5, 11, ROT, 0.55]],
    leute: [[hau(50, 91, -1), nimm(57, 87, 1), stell(86, 92, 1), schau(66, 90, -1)]],
  },
  { // 5 Arbeitsplatz
    lampe: [65, 36], rad: [[9.6, 56.6, 3.5, 3.75, 1.6]], davor: [[12.2, 57.2, 1.8, 3.8]], kerze: [[70, 61.6]], licht: [[70.5, 55.6, 4, WARM, 0.3]],
    band: { eck: [[38.7, 54.6], [45.8, 54.6], [35.3, 77], [23.6, 77]], brocken: [[27.3, 76.4], [28.2, 77.9], [33.8, 68.6], [31.8, 69.7]], auswurf: [41.6, 50.4, 54.5], kiste: [27, 87.4] },
    leute: [[hau(41, 92.5, -1), nimm(84, 91, 1), stell(12, 92.5, -1)], [schau(58, 90, -1), hau(80, 93, 1)]],
  },
  { // 6 Firma
    lampe: [50, 34], kerze: [[67, 62.6]], licht: [[43, 57, 2.6, WARM, 1.1]],
    leute: [[hau(37, 92.5, -1), schau(46, 90, -1), nimm(84, 92, 1), stell(25, 94, -1)]],
  },
  { // 7 Tresor
    lampe: [50, 34], glanz: [[4, 74], [8, 80], [25, 80], [34, 78], [62, 72], [66, 75], [86, 70], [94, 72], [96, 81]],
    leute: [[nimm(78, 91, 1), stell(46, 92, -1), schau(56, 87, -1)]],
  },
  { // 8 Handels-Terminal
    lampe: [50, 34], rad: [[14.1, 51, 2, 2, 8]], licht: [[33, 72.3, 2.6, GRUEN, 2]],
    schirm: [[31.5, 43.5, 11.5, 7], [30.6, 53.4, 11.6, 7.2], [44, 53.4, 12, 7.2], [57.8, 53.4, 11.4, 7.2], [57.6, 44.2, 10.8, 6.8], [44, 47.4, 5, 3.6], [51, 47.4, 5, 3.6], [6.5, 56, 9, 6], [17, 56, 9, 6], [18.8, 48.5, 6.2, 4.6]],
    leute: [[schau(36, 88, 1), nimm(88, 91, 1), stell(14, 92, -1)]],
  },
  { // 9 Mining-Rack
    lampe: [50, 34], rad: [[23.7, 37, 3.1, 3.1, 8], [76, 37.8, 3.75, 3.75, -7], [36.6, 65.8, 2.1, 2.1, 13], [45, 65.8, 2.1, 2.1, -12], [63.9, 64.2, 2.3, 2.3, 12], [55.6, 72.8, 2.55, 2.55, 11], [44.9, 73.1, 2.15, 2.15, 13]],
    blinken: [[22, 47.5, 7.5, 20], [73, 47.5, 7, 22], [33, 53.5, 14, 6], [52, 43.5, 15, 6]],
    leute: [[schau(40, 88, 1), nimm(88, 91, 1), stell(12, 92, -1)], [hau(66, 93, 1), schau(30, 90, -1)]],
  },
  { // 10 Missions-Zentrale
    lampe: [50, 32.5], wirbel: [[73.1, 56.8, 2.3, 10]], licht: [[41, 42, 5, WARM, 0.3], [58.5, 41.5, 5, WARM, 0.23], [41, 52.4, 4, WARM, 0.27], [7, 55.6, 1.8, WARM, 1.2], [6, 60, 1.8, WARM, 1.7]], // Tischlüfter: Flügel und Gitter sind eine Malschicht, darum dreht nur ein Schatten hinter dem Gitter
    leute: [[nimm(86, 92, 1), stell(14, 92, -1), schau(24, 91, 1)]],
  },
  { // 11 Auto-Sammler
    lampe: [50, 34], rad: [[23.7, 37, 3.1, 3.1, 8]], glanz: [[33, 84], [37, 73], [42, 90], [30, 86]],
    licht: [[23.7, 83, 4, GRUEN, 1], [19, 75.3, 2.2, GRUEN, 1.6], [60.5, 42, 4, WARM, 0.3], [62.5, 53.5, 4, WARM, 0.24]],
    leute: [[hau(54, 92, 1), nimm(52, 90, -1), stell(86, 93, 1)], [schau(28, 93, -1), schau(46, 90, -1)]],
  },
  { // 12 Dungeon-Kommando
    lampe: [50, 33.5], kalt: true, rad: [[76.8, 37.2, 3.6, 3.6, 8]], radar: [50, 48, 8.6],
    kurve: [[71, 46.5, 11, 5], [76.3, 55.2, 4.6, 3.2]], zeilen: [[34, 41, 6, 13]], blinken: [[17, 55, 10, 9]], // Messkurven, Datenzeilen, Lampen am Pult
    schirm: [[32.6, 38.6, 34.6, 18.6], [17.6, 45.6, 11.4, 6.8], [70.6, 45.6, 12, 6.8], [7.5, 54.4, 7, 5.6], [76, 54.8, 5.2, 4], [31.6, 60.6, 8, 3], [47, 60.8, 6.4, 3.6]],
    licht: [[27, 55.6, 1.8, WARM, 1.3], [73, 62.6, 1.8, WARM, 1.9], [77, 62.6, 1.8, WARM, 1.1], [19.5, 62.6, 2, BLAU, 0.8]],
    leute: [[schau(34, 88, 1), nimm(84, 91, 1), stell(14, 91, -1), schau(76, 88, 1)]],
  },
];

// Vom ersten Bild an sichtbar beschäftigt (Harry 29.12.2026: „die stehen eine Weile still“): wer hämmern kann, hämmert
// sofort, die anderen sind schon unterwegs zum nächsten Ort
export const neueRoboter = (raum) =>
  raum.leute.map((plan, nr) => {
    const h = plan.findIndex((o) => o.werk === "hammer"), ort = h < 0 ? 1 % plan.length : h, ziel = plan[ort], von = h < 0 ? plan[0] : ziel;
    const blick = Math.sign(ziel.x - von.x) || ziel.blick;
    return { plan, ort, x: von.x, y: von.y, blick, zustand: h < 0 ? "gehen" : "arbeit", uhr: h < 0 ? 0 : ziel.dauer - nr * 0.2, traegt: (h < 0 && von.nimmt) || null };
  });

// Ein Schritt Ablauf: gehen -> arbeit -> fertig -> naechster Ort
export function weiter(r, dt) {
  const s = r.plan[r.ort];
  if (r.zustand === "gehen") {
    const dx = s.x - r.x, dy = s.y - r.y, weg = Math.hypot(dx, dy);
    r.lauf = (r.lauf || 0) + dt; // weich anfahren und abbremsen
    const k = TEMPO * dt * Math.max(0.25, Math.min(1, r.lauf / 0.35, weg / (TEMPO * 0.35)));
    if (weg <= k && s.dauer === 0) return void Object.assign(r, { x: s.x, y: s.y, ort: (r.ort + 1) % r.plan.length }); // Wegpunkt: ohne Halt weiter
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
// Ein verlorenes Bild wird noch fuenfmal geholt (nach 1, 2, 4, 8, 16 Sekunden), sonst fehlt es bis zum Neuladen der Seite
export function bild(n) {
  if (bilder[n]) return bilder[n];
  const i = (bilder[n] = new Image()), src = "bilder/bunker/" + n + ".webp";
  let mal = 0;
  i.onerror = () => mal < 5 && setTimeout(() => (i.src = src), 1000 * 2 ** mal++);
  i.src = src;
  return i;
}
const da = (i) => i.complete && i.naturalWidth > 0;
const POSEN = [1, 2, 3, 4, 5, 6].flatMap((n) => ["gehen-" + n, "tragen-" + n]).concat(SCHLAG.map(([n]) => n));
export const posenDa = () => POSEN.map((n) => bild("roboter-" + n)).every(da);

// Raumfarben auf ein Bild legen: entsaettigt, abgedunkelt, hell zur Lampe hin. stark < 1 = hinteres Glied, dunkler
function toenen(g, B, H, lampeVorn, kalt, stark = 1) {
  const d = g.getImageData(0, 0, B, H), p = d.data, grund = kalt ? [0.4, 0.5, 0.52] : [0.54, 0.48, 0.41], hell = kalt ? [0.34, 0.36, 0.33] : [0.42, 0.33, 0.19];
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const r = p[i], gr = p[i + 1], b = p[i + 2];
    if (gr > 170 && b > 190 && r < 180) continue; // Augen leuchten weiter
    const x = ((i / 4) % B) / B, y = ((i / 4 / B) | 0) / H;
    const zurLampe = Math.max(0, Math.min(1, (lampeVorn ? x : 1 - x) * 1.2 - 0.1)) * (1 - y * 0.55), grau = 0.3 * r + 0.59 * gr + 0.11 * b;
    for (let k = 0; k < 3; k++) p[i + k] = (p[i + k] * 0.68 + grau * 0.32) * (grund[k] + hell[k] * zurLampe) * stark + 6;
  }
  g.putImageData(d, 0, 0);
}
// Einzelbild in Raumfarben: entsaettigt, abgedunkelt, hell zur Lampe hin; halbe Aufloesung = so weich wie das Gemaelde
export function robot(name, lampeVorn, kalt) {
  return (fertig[name + lampeVorn + !!kalt] ??= (() => {
    const c = neu(320, 340), g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(bild("roboter-" + name), 0, 0, 320, 340);
    toenen(g, 320, 340, lampeVorn, kalt);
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
  g.drawImage(typeof name === "string" ? riss(name) : name, ...auf);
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

// Stufenbilder (Raum ab Level 6 und 12) haben andere Moebel: eigene Stellen je Bild, der Rest gilt vom Grundraum weiter
// (Entscheidung 29.12.2026: Stellen im Code setzen statt neu malen). Wo sich im Bild nichts drehen laesst, lebt Licht oder ein Bildschirm.
const FEUER = "255,120,40", LILA = "200,120,255", KURSE = [[9.5, 26.3, 20, 2.6], [37.5, 26.3, 25, 2.6], [67.5, 26.3, 23.5, 2.6]];
export const STUFEN = {
  "raum-02-12": { // Ring-Reaktor in der Mitte, Rechner an der Wand, alter Motor steht kleiner links
    rad: [], beben: null, schirm: [[67.8, 33.8, 19.6, 10.2]], blinken: [[8.5, 46, 9, 22], [19, 46, 9.5, 22], [30.5, 46, 8.5, 24], [41, 46, 8.5, 16]],
    licht: [[26.3, 39.4, 2.2, GRUEN, 1.6], [50, 68, 15, BLAU, 0.9], [57.5, 49.5, 7, BLAU, 1.9]],
    leute: [[hau(27, 93, 1), schau(73, 90, -1), nimm(84, 91, 1), stell(22, 92, -1)]],
  },
  "raum-03-06": { tropfen: [[13.3, 76.5, 80]], leute: [[nimm(60, 88, 1), stell(32, 91, -1)], [hau(72, 94, 1), schau(46, 89, 1)]] }, // Leiter rechts, Gemuesekisten links
  "raum-03-12": { // Glas-Kuehlschrank, Tresortuer, Greifarm an der Decke
    tropfen: [[18.7, 71.8, 75.6]], licht: [[26.5, 39.4, 2.2, GRUEN, 1.6], [56, 65, 7, BLAU, 0.5], [79.5, 54.5, 1.8, BLAU, 1.4], [72.3, 61, 1.5, GRUEN, 1.1]],
    leute: [[nimm(66, 88, 1), stell(27, 91, -1)], [hau(74, 94, 1), schau(46, 89, 1)]],
  },
  "raum-04-12": { // Kameras leuchten blau, Radar-Schirm rechts, Bodenplatte unter dem Geschuetz
    schirm: [[68.5, 43.5, 17.5, 12.5]],
    licht: [[26.5, 43.5, 2, BLAU, 1.4], [38, 44, 2, BLAU, 1.4], [63.5, 33.5, 11, ROT, 0.55], [50, 71.5, 4, BLAU, 0.8], [62.5, 67.5, 4, BLAU, 0.6], [8, 62, 4, BLAU, 0.7], [39, 49.3, 3, BLAU, 1.1]],
    leute: [[hau(56, 92, -1), nimm(64, 86, 1), stell(86, 93, 1), schau(70, 90, -1)]],
  },
  "raum-05-06": { // zwei Baender, das Rad sitzt tiefer
    rad: [], davor: [], // das Schwungrad steht schräg im Bild und lässt sich nicht sauber drehen, die Bänder laufen
    band: { eck: [[35.5, 61.5], [43.5, 61.5], [35.5, 79], [23.5, 79]], brocken: [[27.4, 76.5], [30.3, 73.3], [32, 69.6], [34.5, 66.3]], auswurf: [37.5, 58.5, 62.5], kiste: [27.5, 88] },
  },
  "raum-05-12": { // Schmelzofen, Pruef-Tor, Goldbarren auf dem Band
    rad: [], davor: [], kerze: [[69.7, 61.6]], dampf: [[26.5, 47]],
    licht: [[18, 50, 9, FEUER, 2.6], [42.5, 49, 6, BLAU, 1.3], [5, 65, 5, ROT, 1.7], [70.5, 55, 4, WARM, 0.3]],
    band: { eck: [[39.8, 55.5], [45.5, 55.5], [35.5, 79.5], [23.5, 79.5]], brocken: [[31.2, 74.5], [33, 71.4], [34.8, 68.2], [37.2, 63.8]], auswurf: [42, 49, 55], kiste: [29.5, 80] },
    leute: [[hau(44, 93, -1), nimm(84, 91, 1), stell(14, 93, -1)], [schau(58, 90, -1), hau(80, 93, 1)]],
  },
  "raum-06-06": { leute: [[hau(42, 93, 1), schau(44, 88, -1), nimm(86, 92, 1), stell(36, 94, -1)]] }, // Hubwagen links unten
  "raum-06-12": { // Drohnen am Boden, Gelaende-Hologramm auf dem Tisch, zwei Bildschirme
    kerze: [], schirm: [[4, 41.5, 11, 8], [45.5, 42, 11.5, 7.5]],
    licht: [[65.5, 66.5, 5, BLAU, 1.2], [66, 58, 10, BLAU, 0.5], [36.5, 88.5, 4, BLAU, 0.9], [96, 89.5, 4, BLAU, 1.1], [43, 57, 2.6, WARM, 1.1], [40.5, 61.3, 2, BLAU, 0.8]],
    leute: [[hau(47, 94, 1), schau(47, 89, -1), nimm(85, 92, 1), stell(24, 94, -1)]],
  },
  "raum-07-06": { // Saecke auf Paletten vorn
    glanz: [[21, 76.5], [27, 78.5], [34.5, 76], [74.5, 79], [81.5, 78], [72, 61.5], [8, 70], [62, 72], [90, 70], [94, 77]],
    leute: [[nimm(60, 93, 1), stell(46, 92, -1), schau(52, 86, -1)]],
  },
  "raum-07-12": { // Bitcoin-Hologramm, rote Alarmlampen, Muenze in der Vitrine
    glanz: [[11, 79.5], [13, 80.5], [92, 79], [62, 72], [9, 62], [90, 70], [75.5, 55.5]],
    licht: [[15, 37.5, 6, ROT, 1.2], [79.5, 37.5, 6, ROT, 1.2], [6.5, 52, 4, ROT, 0.9], [50, 39.5, 11, BLAU, 0.7], [50, 77.5, 5, BLAU, 1.4], [75.5, 55.5, 6, WARM, 0.5], [88.5, 57, 6, BLAU, 0.4]],
    leute: [[nimm(74, 91, 1), stell(36, 92, -1), schau(28, 89, 1)]],
  },
  "raum-08-06": { dampf: [[81.5, 61]], schirm: [...RAEUME[7].schirm, ...KURSE] }, // Kaffee dampft, Kurs-Leiste unter der Decke
  "raum-08-12": { // runder Tisch mit Fuessen, Weltkarte, kein Luefter mehr
    rad: [], dampf: [[88, 56]], schirm: [...RAEUME[7].schirm.slice(0, 9), [65.5, 36.5, 24.5, 15.5], ...KURSE],
    licht: [[40.5, 72.5, 5, BLAU, 0.8], [70, 73, 5, BLAU, 0.6], [27, 63.5, 4, BLAU, 1], [74, 62, 4, WARM, 0.5], [33, 77, 2.6, BLAU, 2]],
    leute: [[schau(40, 91, 1), nimm(88, 92, 1), stell(14, 93, -1)]],
  },
  "raum-09-06": { // nur noch die zwei grossen Luefter, sechs Schraenke
    rad: [[23.6, 37.1, 3.85, 3.85, 8], [76.3, 37.4, 3.9, 3.9, -7]], blinken: [[21.5, 48, 8, 22], [32, 48, 8, 22], [42, 47, 8, 22], [52, 47, 8, 24], [62.5, 52, 8, 20], [73, 48, 8, 22]],
    leute: [[schau(40, 90, 1), nimm(88, 92, 1), stell(12, 93, -1)], [hau(62, 94, 1), schau(36, 91, -1)]],
  },
  "raum-09-12": { // Plasma-Saeule in der Mitte, Kuehltanks daneben
    rad: [[23.7, 37, 3.3, 3.3, 8], [76, 37.8, 3.9, 3.9, -7]], blinken: [[21.5, 48, 8, 24], [70.5, 48, 9, 24], [90, 46, 9, 30]],
    licht: [[50, 57, 12, BLAU, 1.5], [50, 75.5, 3, BLAU, 2.2], [37, 68, 6, GRUEN, 0.6], [63, 68, 6, GRUEN, 0.7], [2.5, 72, 6, BLAU, 0.5]],
    leute: [[schau(27, 91, 1), nimm(88, 92, 1), stell(12, 93, -1)], [hau(62, 94, 1), schau(42, 93, -1)]],
  },
  "raum-10-06": { radar: [50, 49.8, 6], licht: [[41.5, 52.6, 4, WARM, 0.27], [7, 55.6, 1.8, WARM, 1.2], [6, 60, 1.8, WARM, 1.7]] }, // Radar-Roehre an der Wand
  "raum-10-12": { // Erdkugel-Hologramm, Bildschirm-Wand, lila Reaktor
    licht: [[50, 56, 10, BLAU, 0.8], [50, 66.5, 4, BLAU, 1.6], [84.5, 53.5, 7, LILA, 1.3], [7, 55.6, 1.8, WARM, 1.2], [6, 60, 1.8, WARM, 1.7]],
    schirm: [[31.5, 38, 9.5, 6.5], [59.5, 38, 9.5, 6.5], [31.5, 45.5, 9.5, 7], [59.5, 45.5, 9.5, 7], [31.5, 53.5, 9.5, 6.5], [59.5, 53.5, 9.5, 6.5], [70, 41, 7, 4.5], [70, 47.5, 6, 5]],
  },
  "raum-11-06": { // Drohne haengt, wo der Luefter war; Ketten-Roboter auf der Ladeplatte
    rad: [], licht: [...RAEUME[10].licht, [1.5, 45.5, 3, GRUEN, 1.3]], glanz: [[33, 72.5], [36, 71.5], [31, 83.5], [34, 84.5], [38, 90.5], [30, 90]],
    leute: [[hau(48, 94, 1), nimm(50, 91, -1), stell(88, 94, 1)], [schau(24, 94, -1), schau(47, 92, -1)]],
  },
  "raum-11-12": { // Saugstrahl, Band, Drohnen in der Luft
    rad: [[23.7, 37, 3.15, 3.15, 8]], schirm: [[44, 40, 11.5, 4]], glanz: [[34, 71.5], [31, 83.5], [34, 84.5], [38, 90.5], [30, 90], [76, 75.5]],
    licht: [[37.5, 45, 9, BLAU, 0.9], [37.5, 63, 4, BLAU, 1.8], [8.5, 44, 3, BLAU, 2.4], [62, 41.5, 3, BLAU, 2.1], [73, 34, 2.5, BLAU, 2.6], [85, 34, 2.5, BLAU, 2.3], [23, 82, 4, BLAU, 1], [60.5, 71, 3, FEUER, 1.1]],
    leute: [[hau(48, 94, 1), nimm(50, 91, -1), stell(88, 94, 1)], [schau(24, 94, -1), schau(47, 92, -1)]],
  },
  "raum-12-12": { // runde Konsole mit Fuessen, Gelaende-Hologramm, mehr Bildschirme
    schirm: [[32.6, 38.6, 34.6, 18.6], [17.6, 45, 5.6, 5.6], [24.5, 45, 5.6, 5.6], [70, 45, 5.6, 5.6], [76.5, 45, 6, 5.6], [16.5, 54, 7, 6], [24.5, 53.5, 7, 6.5], [68.5, 54, 7, 6.5], [76.5, 54.5, 7, 6.5], [7.5, 54.4, 7, 5.6]],
    licht: [[50, 53, 9, BLAU, 0.7], [50, 65.5, 4, BLAU, 1.5], [53.5, 77.5, 2, BLAU, 1.1], [19, 78.5, 1.5, BLAU, 0.9], [81.5, 78.5, 1.5, BLAU, 0.9]],
    leute: [[schau(38, 91, 1), nimm(88, 92, 1), stell(10, 92, -1), schau(72, 92, -1)]],
  },
};
// Stufe 3 steht nah am Grundraum, Stufe 9 ist auf Stufe 6 gemalt: nur eintragen, was im Bild anders liegt
Object.assign(STUFEN, {
  "raum-02-11": { ...STUFEN["raum-02-09"], beben: null, schirm: [], blinken: [] }, // Motor klein, sonst wackeln die Schränke mit
  "raum-01-09": { schirm: [[36.5, 37.5, 27, 15.5]] }, // Bildschirm an der Wand
  "raum-02-03": { // blaue Pumpe rechts
    leute: [[hau(54, 91, -1), schau(62, 89, 1), nimm(60, 93, 1), stell(86, 94, 1)]],
  },
  "raum-02-09": { schirm: [[89.5, 42.5, 10.5, 9.5]], blinken: [[22, 43, 10, 10], [34, 43, 13, 19], [48.5, 43, 13, 35]] }, // Akku-Wand
  "raum-03-09": { ...STUFEN["raum-03-06"], licht: [...RAEUME[2].licht, [95, 52, 8, LILA, 0.4]] }, // Pflanzlicht rechts
  "raum-04-09": { schirm: [[3.5, 39.5, 8.5, 7]] },
  "raum-05-09": { ...STUFEN["raum-05-06"], licht: [...RAEUME[4].licht, [32, 48, 7, BLAU, 1.3]] }, // Pruef-Tor ueber dem Band
  "raum-06-03": { // Funkgeraet auf dem Tisch statt Laterne, Kisten und Seil links
    kerze: [], licht: [...RAEUME[5].licht, [66, 62, 2.6, WARM, 1.1]],
    leute: [[hau(42, 90, 1), schau(46, 87, -1), nimm(84, 93, 1), stell(48, 94, -1)]],
  },
  "raum-06-09": { // Tischlampe statt Laterne, drei Bildschirme
    ...STUFEN["raum-06-06"], kerze: [], schirm: [[46.5, 39.5, 7.5, 6], [55.5, 39, 13, 8.5], [47, 47, 6, 4]], licht: [...RAEUME[5].licht, [61.5, 55.5, 4, WARM, 0.3]],
  },
  "raum-07-03": { // Goldwagen links, Saecke rechts
    glanz: [[4, 74], [8, 80], [27, 78], [30, 75], [62, 72], [66, 75], [75, 76], [78, 80.5], [88, 65], [95, 75]],
    leute: [[nimm(58, 93, 1), stell(46, 92, -1), schau(50, 86, -1)]],
  },
  "raum-07-09": { ...STUFEN["raum-07-06"], licht: [[19, 37.5, 5, ROT, 1.2], [80, 37.5, 5, ROT, 1.2], [3.5, 32, 4, ROT, 0.9]] }, // Alarmlampen
  "raum-08-09": { // Weltkarte und Konsole statt der vielen Bildschirme
    dampf: [], schirm: [[31, 37, 38.5, 19.5], ...KURSE],
    licht: [[30, 63, 3, BLAU, 0.9], [52, 61.5, 3, BLAU, 0.7], [72, 62.5, 3, BLAU, 1.1], [33, 72.3, 2.6, GRUEN, 2]],
  },
  "raum-09-09": { ...STUFEN["raum-09-06"], licht: [[14, 77, 4, BLAU, 0.8], [85.5, 73, 3, BLAU, 1], [41, 72.5, 3, BLAU, 1.4], [58, 77, 3, BLAU, 1.2]] }, // Wasserkuehlung
  "raum-10-09": { ...STUFEN["raum-10-06"], licht: [...STUFEN["raum-10-06"].licht, [50, 69.5, 12, BLAU, 0.5]] }, // Leuchttisch
  "raum-11-03": { // zweiter Roboter steht gemalt rechts, Ladeplatte daneben
    licht: [...RAEUME[10].licht, [98, 57.5, 3, GRUEN, 1.1], [93, 84.5, 4, FEUER, 0.9]],
    leute: [[hau(50, 93, -1), nimm(50, 90, 1), stell(84, 94, 1)], [schau(28, 93, -1), schau(46, 90, -1)]],
  },
  "raum-11-09": STUFEN["raum-11-06"],
  "raum-12-09": { leute: [[schau(34, 88, 1), nimm(86, 92, 1), stell(14, 92, -1), schau(74, 92, 1)]] }, // runder Tisch mit Fuessen
});
// Bewegung je Stufenbild für Quartier, Energie und Kommandostand (Probe 29.12.2026): was im Bild neu dazukam, lebt auch
const dazu = (datei, mehr) => (STUFEN[datei] = { ...STUFEN[datei], ...mehr });
const STEHLAMPE = [93.5, 54.5, 7, WARM, 0.35];
dazu("raum-01-06", { licht: [...RAEUME[0].licht, STEHLAMPE] });
dazu("raum-01-09", { licht: [...RAEUME[0].licht, STEHLAMPE], holo: [[36.5, 37.5, 27, 15.5, "200,240,255", 0.6]] }); // Bildschirm flimmert
dazu("raum-01-12", { licht: [...RAEUME[0].licht, STEHLAMPE, [77, 32, 4, WARM, 0.5]], schirm: [[0, 45, 4.5, 11]], holo: [[42, 37, 16, 20, "255,232,170", 0.25]] }); // Sonne im Fenster
dazu("raum-02-03", { fluss: [["255,205,100", 1, [14, 52], [18, 49.5], [50, 49.5], [53, 52], [54, 58]]], funken: [[95, 62, 4.5]] });
dazu("raum-02-06", { fluss: [], funken: [[94, 62.8, 4.5]], blinken: [[76, 47.5, 8, 5.5]] });
dazu("raum-02-09", { fluss: [], funken: [[93.7, 62.8, 4.5]], kurve: [[90.5, 43.5, 9, 7.5]] });
dazu("raum-02-12", { fluss: [], funken: [], ring: [[50, 68, 11.5, 12.5, "150,220,255", 1.6]], holo: [[53.5, 42, 8, 15]], kurve: [[68, 34, 18.5, 9, "150,230,255"]] }); // Reaktor
dazu("raum-12-09", { blinken: [[17, 54, 8, 5]] });
dazu("raum-12-12", { kurve: [[70.2, 46, 5, 4.5], [18, 46, 5, 4.5]], zeilen: [[34, 41, 5, 8]], blinken: [[20, 62, 12, 6]], holo: [[41.5, 47, 17, 13]], ring: [[50, 65.5, 4, 1.6, "150,230,255", 2.2]] }); // Gelände-Hologramm
dazu("raum-03-03", { tropfen: [[13.3, 75.8, 78]] });
dazu("raum-09-03", { blinken: [[22, 47.5, 7.5, 20], [73, 47.5, 7, 12], [33, 53.5, 14, 6], [52, 43.5, 15, 6]] }); // vor dem rechten Schrank steht jetzt ein Gestell
dazu("raum-09-09", { blinken: [[21.5, 48, 8, 11], [32, 48, 8, 11], [42, 47, 8, 12], [52, 47, 8, 12], [62.5, 52, 8, 9], [73, 48, 8, 12]] }); // unten stehen Gestelle mit Schläuchen davor
// Lüfter je Stufenbild einzeln vermessen: die Bilder sind neu gemalt und sitzen nicht pixelgleich
dazu("raum-09-03", { rad: [[23.7, 37.4, 3.75, 3.75, 8], [76, 37.8, 3.75, 3.75, -7], [36.6, 65.8, 2.1, 2.1, 13], [44.9, 65.8, 2.1, 2.1, -12], [44.9, 73.1, 2.15, 2.15, 13]] }); // zwei Stellen ohne freien Lüfter gestrichen
dazu("raum-10-03", { wirbel: [[73.2, 56.5, 2.3, 10]] });
dazu("raum-10-06", { wirbel: [[73.2, 56.8, 2.3, 10]] });
dazu("raum-10-09", { wirbel: [[73.4, 56.8, 2.3, 10]] });
dazu("raum-10-12", { wirbel: [[73, 56.7, 2.3, 10]] });
dazu("raum-12-09", { rad: [[76.7, 37.3, 3.6, 3.6, 8]] });
// Räume 3, 4 und 6 bis 9 (Abnahme 29.12.2026; 5, 10 und 11 passen noch nicht): je Bild zwei bis drei Bewegungen, die man sieht, nur auf Gemaltem
const EIS = "150,225,255", ALARM = "255,80,60", HELL = "255,240,200";
const rohr = (farbe, tempo, ...weg) => [farbe, tempo, ...weg];
// 3 Vorratslager: Wasser steigt in den Standgläsern, Gläser glänzen
const glas = (...x) => x.map((v) => rohr(EIS, 0.35, [v, 73.5], [v, 57]));
const DOSEN = [[33, 54.5], [43, 48], [53, 57.5], [59, 48], [76, 55], [91, 45]];
dazu("raum-03", { fluss: glas(5.9), glanz: DOSEN });
dazu("raum-03-03", { fluss: glas(5.9, 13.4), glanz: DOSEN });
dazu("raum-03-06", { fluss: glas(5.9, 14.3), glanz: [[34, 46], [46, 45], [53, 56], [58, 56], [72, 55], [90, 60]] });
dazu("raum-03-09", { fluss: glas(5.9, 14.3), holo: [[88.5, 42, 11.5, 26, "225,150,255", 0.5]], blinken: [[26, 54, 3, 7]] }); // Pflanzlicht, Anzeige an der Kühltür
dazu("raum-03-12", { fluss: glas(5.9, 14.3), holo: [[52, 55, 7.5, 18, EIS, 0.6]], blinken: [[38, 40, 6, 33]] }); // Glaskühlschrank, Lämpchen an den Regalen
// 4 Sicherheit: die Alarmleuchte dreht sich, Strom läuft zu ihr, Monitore leben
const RUNDUM = [63.7, 33.6, 3.2, 1.8, ALARM, 4.5], ZULEITUNG = rohr(ALARM, 0.8, [31, 33.8], [61, 33.8]);
dazu("raum-04", { ring: [RUNDUM], fluss: [ZULEITUNG] });
dazu("raum-04-03", { ring: [RUNDUM], fluss: [ZULEITUNG] });
dazu("raum-04-06", { ring: [RUNDUM], fluss: [ZULEITUNG], kurve: [[5.5, 41, 6, 5, EIS]] });
dazu("raum-04-09", { ring: [RUNDUM], fluss: [ZULEITUNG, rohr(ALARM, 1.6, [40, 42.3], [92, 36.8])], zeilen: [[4.5, 40.5, 7, 5]] });
dazu("raum-04-12", { ring: [RUNDUM], radar: [77.2, 50.2, 5.6], zeilen: [[80.5, 45, 4.5, 9]], holo: [[1, 39, 4.5, 8]] });
// 6 Firma: die Funktürme und Stecknadeln auf der Karte blitzen auf, Funkgerät blinkt (keine Linien darüber, Harry-Abnahme 29.12.2026)
const TUERME = [[20.3, 42.3], [27.7, 47.3], [40.6, 41.3], [18.6, 53], [33.5, 52.5]];
const NADELN = [[20.2, 42], [28, 47], [40.5, 41.5], [40.5, 47.8], [24.5, 54.5], [33, 51.5]];
const FUNKGERAET = [36, 58, 10, 6];
dazu("raum-06", { glanz: TUERME, blinken: [FUNKGERAET] });
dazu("raum-06-03", { glanz: TUERME, blinken: [FUNKGERAET, [58, 59, 13, 6]] });
dazu("raum-06-06", { glanz: NADELN, blinken: [FUNKGERAET] });
dazu("raum-06-09", { glanz: NADELN, blinken: [FUNKGERAET], kurve: [[47.3, 47.3, 5.6, 3.4]], zeilen: [[56.5, 40, 11, 7]] });
dazu("raum-06-12", { holo: [[56, 52, 21, 12]], ring: [[65.5, 66.5, 4.6, 1.5, EIS, 2.4]], zeilen: [[5, 41.5, 9.5, 6.5], [46.5, 42, 10, 6]], blinken: [FUNKGERAET] });
// 7 Tresor: Licht kreist auf dem Handrad, Zählmaschine rechnet, Laser pulsen
const handrad = (y) => [31, y, 3.4, 4, HELL, 1.3];
dazu("raum-07", { ring: [handrad(57.3)] });
dazu("raum-07-03", { ring: [handrad(57.3)] });
dazu("raum-07-06", { ring: [handrad(56.6)], zeilen: [[77.5, 55, 6, 2.6, "150,255,160"]], blinken: [[77, 57.5, 10, 4]] });
dazu("raum-07-09", { ring: [handrad(56.6)], zeilen: [[77.5, 55, 6, 2.6, "150,255,160"]], fluss: [rohr(ALARM, 1.5, [20.3, 34], [63, 57.5], [68.8, 68.3], [38.5, 76.5]), rohr(ALARM, 1.5, [75.3, 33.8], [37.8, 63.5])] });
dazu("raum-07-12", { holo: [[41.5, 33, 17, 16], [70.5, 47, 9, 15, HELL, 0.6]], ring: [[50, 39.3, 10, 9.6, EIS, 1.5]], fluss: [rohr(ALARM, 1.3, [40.8, 48], [59, 63.5]), rohr(ALARM, 1.3, [59, 48], [40.8, 63.5])] });
// 8 Handels-Terminal: Kurse laufen über die Schirme, Rechner blinken
const RECHNER = [31.3, 68.5, 4, 9];
const KURVEN = [[32, 44, 10.5, 6, "120,255,160"], [44.8, 54, 10.6, 6, "120,255,160", 1.3], [58.5, 44.8, 9.4, 5.6, "255,110,90", 0.8]];
const DATEN = [[31.5, 54, 10, 6], [58.8, 54, 9.6, 6]];
dazu("raum-08", { kurve: KURVEN, zeilen: DATEN, blinken: [RECHNER] });
dazu("raum-08-03", { kurve: KURVEN, zeilen: [...DATEN, [7, 38, 11, 7]], blinken: [RECHNER] });
dazu("raum-08-06", { kurve: [...KURVEN, [37.5, 26.3, 23, 2.2, "120,255,160", 1.6]], zeilen: DATEN, blinken: [RECHNER] });
dazu("raum-08-09", { kurve: [[38, 26.3, 23, 2.2, "120,255,160", 1.6], [18.8, 62.2, 4.4, 2.6]], blinken: [[33, 41, 34, 13], RECHNER], zeilen: [[33, 41, 7, 8]] }); // Weltkarte
dazu("raum-08-12", { kurve: [KURVEN[0], KURVEN[2]], zeilen: DATEN, blinken: [[67.5, 39, 21, 12]], ring: [[50, 92, 29, 5.5, EIS, 1.2]] }); // Lichtkreis am Boden
// 9 Mining-Rack: Lüfter und Lampen laufen schon; dazu Strom in den Kabeln, Kühlwasser, Plasma
const KABEL = [rohr("120,255,150", 0.7, [11, 83.3], [50, 83.3]), rohr("120,255,150", 0.7, [87, 83.3], [50, 83.3])];
dazu("raum-09", { fluss: KABEL });
dazu("raum-09-03", { fluss: KABEL });
dazu("raum-09-06", { fluss: KABEL });
dazu("raum-09-09", { fluss: [rohr(EIS, 0.8, [13, 87.8], [48, 87.8]), rohr(EIS, 0.8, [86, 87.8], [60, 87.8])], ring: [[60, 39.5, 4, 4.3, ALARM, 0.8]] }); // Kühlkreis, Manometer
dazu("raum-09-12", { holo: [[46, 46, 8, 25, EIS, 1.6]], ring: [[50, 58, 6.5, 2.2, EIS, 3]], fluss: [rohr("120,255,190", 0.7, [62, 55], [62.5, 45], [87, 43.8], [99, 41])] });
// 11 Auto-Sammler nach Harrys bestätigtem Plan (29.12.2026): wenige mechanische Bewegungen je Stufe,
// Hochsaugen wie in Stufe 12 nur dort, wo ein Rohr die Münzen nimmt (6, 9)
const ZUM_ROHR = [35.5, 72.5, 40.8, 60.3, 6];
// teile: [Name, x, y, Breite, Höhe, Drehpunkt x, y, Winkel, Hub in %, Takt, Rotoren]
// Rotoren: [Mitte x, y, halbe Breite, halbe Höhe] als Anteil am Teil
const ARM = (n) => [n, 18.62, 59, 9, 11.12, 19.33, 59.65, -0.2, 0, 1.6];
const DROHNE = (n) => [n, 9.25, 32.5, 22.62, 11, 20.5, 37, 0.015, 0.7, 2.2];
dazu("raum-11", { teile: [ARM("11-arm")], blitz: [[35, 71]] });
dazu("raum-11-03", { teile: [ARM("11-03-arm")], blitz: [[35, 71]], blinken: [[96.5, 56.5, 3.5, 9]] });
const ROTOREN = [[0.212, 0.141, 0.182, 0.042], [0.718, 0.114, 0.175, 0.042], [0.815, 0.284, 0.152, 0.042]];
dazu("raum-11-06", { rad: [], teile_rotor: { "11-06-drohne": ROTOREN }, teile: [DROHNE("11-06-drohne")], sog: [ZUM_ROHR], blinken: [[0, 45, 3, 8]] });
dazu("raum-11-09", { teile_rotor: { "11-09-drohne": ROTOREN }, rad: [[4.6, 26.6, 2.5, 4.6, 1.6]], teile: [DROHNE("11-09-drohne")], sog: [ZUM_ROHR], blinken: [[0, 45, 3, 8]] });
// Stufe 12: der Saugstrahl zieht Münzen aus den Körben nach oben
dazu("raum-11-12", { teile: [["11-12-drohne", 0, 38.62, 17.12, 8.75, 9, 42, 0.02, 0.7, 2.2], ["11-12-arm", 52.88, 51, 9.12, 11.12, 60.67, 51.7, 0.16, 0, 1.4]], holo: [[33.5, 26, 8.5, 41, EIS, 1.8]], funken: [[57, 66, 2.4]], ring: [[37.6, 73, 5.5, 1.6, EIS, 2.5]], zeilen: [[44.5, 40.5, 10, 3.2]], muenzen: [[35.5, 72, 36.5, 29, 0], [40, 72, 39, 29, 0], [33, 86, 37, 66, 6]] });
// Zwischenstufen ohne eigenen Eintrag nehmen die Stellen der Stufe davor (3, 6, 9, 12), Stufe 2 die des Grundraums.
// Nicht bis zum nächsten Eintrag weitersuchen: raum-02-06 hat absichtlich keinen.
const davor = (datei) => datei?.replace(/-(\d\d)$/, (_, s) => (s < 3 ? "" : "-" + String(s - (s % 3)).padStart(2, "0")));
export const raumVon = (nr, datei) => ({ ...RAEUME[nr], ...(STUFEN[datei] || STUFEN[davor(datei)]) });
// Zwischenstufen, deren Möbel anders stehen als auf der Stufe darunter (Tester 30.12.2026: Anzeigen schwebten an der Wand).
// Alle Angaben in Prozent des quadratischen Ausschnitts, den das Spiel zeigt.
const wie = (datei, mehr) => (STUFEN[datei] = { ...STUFEN[davor(datei)], ...mehr });
const ohne = (nr, datei, weg) => Object.fromEntries(["schirm", "kurve", "zeilen"].map((k) => [k, (raumVon(nr, datei)[k] || []).filter((q) => !weg(q))]));
for (const d of ["raum-04-10", "raum-04-11"]) wie(d, { schirm: [[0, 39, 3.6, 10]], zeilen: [[0, 40, 3.4, 8]], radar: [77.2, 50.2, 5.6] });
wie("raum-06-10", { schirm: [[0, 31, 5.8, 9], [61.5, 62, 6, 4.5]], kurve: [], zeilen: [] });
wie("raum-06-11", { schirm: [[0, 31, 5.8, 9]], kurve: [], zeilen: [], holo: [[55, 54, 23, 13]] });
for (const d of ["raum-08-04", "raum-08-05"]) wie(d, ohne(7, d, (q) => q[0] === 7 && q[1] === 38)); // Pinnwand
wie("raum-08-08", ohne(7, "raum-08-08", (q) => q[1] > 40 && q[1] < 50 && q[0] > 30)); // obere Reihe: dort hängt die Karte
wie("raum-08-11", { schirm: [[32, 43, 11, 8.5], [57, 43, 11, 8.5], [44, 53, 12, 7], [65, 36, 25, 17], [9.5, 26.3, 20, 2.6], [37.5, 26.3, 25, 2.6], [67.5, 26.3, 23.5, 2.6]], zeilen: [[33, 44, 9, 6]], blinken: [[31, 44, 38, 15], [31.3, 68.5, 4, 9]] });
wie("raum-12-08", ohne(11, "raum-12-08", (q) => q[0] >= 75 && q[1] > 54)); // rechts unten ist nur Wand

// ───── Gelenk-Bot (Harry 30.12.2026 zum Quartier: „bewegungne sehen noch sehr schlecht animiert aus“) ─────
// Der Bot besteht aus acht gemalten Teilen von Grafik 1 und wird in jedem Bild neu aus Gelenkwinkeln gesetzt. So läuft die
// Bewegung mit der vollen Bildrate statt mit fünf Standbildern je Sekunde. Maße im Rahmen 640 x 680, Fuß bei 270/660.
// an = Gelenk, an dem das Teil hängt; ab = Gelenk für das nächste Teil (Pixel im Teilbild). Winkel 0 = hängt nach unten, minus = nach vorn
const TEILE = {
  kopf: { an: [115, 200] }, rumpf: { an: [79, 200], hals: [115, 30], schulter: [64, 78] },
  oberarm: { an: [27, 28], ab: [21, 115] }, "unterarm-hand": { an: [22, 15] }, "unterarm-lappen": { an: [23, 15] }, "unterarm-wedel": { an: [43, 15] },
  oberschenkel: { an: [19, 25], ab: [24, 113] }, "unterschenkel-fuss": { an: [36, 18] },
};
const ARMMASS = 0.95, BEINMASS = 0.72, SCHENKEL = [0.75, 0.28], HUEFTE = [236, 519], OBER = 83, UNTER = 103; // OBER, UNTER: Armlängen bis Ellbogen und bis Hand
export const teileDa = () => Object.keys(TEILE).map((n) => bild("roboter-teil-" + n)).every(da);
const teilBild = (name, vorn, kalt, hinten) => (fertig["t" + name + vorn + !!kalt + !!hinten] ??= (() => {
  const im = bild("roboter-teil-" + name), c = neu(im.naturalWidth, im.naturalHeight), g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(im, 0, 0);
  toenen(g, c.width, c.height, vorn, kalt, hinten ? 0.66 : 1);
  return c;
})());
// Schulter- und Ellbogenwinkel, mit denen die Hand den Punkt (vor, hoch) ab der Schulter erreicht; der Ellbogen bleibt unten
export function greif(vor, hoch) {
  const d = Math.max(30, Math.min(OBER + UNTER - 2, Math.hypot(vor, hoch))), zu = Math.atan2(-vor, -hoch);
  const a = Math.acos((OBER * OBER + d * d - UNTER * UNTER) / (2 * OBER * d)), b = Math.acos((UNTER * UNTER + d * d - OBER * OBER) / (2 * UNTER * d));
  return [zu + a, -(a + b)];
}
// Wohin die Glieder gerade wollen. gehen: Beine und Arme schwingen nach der Strecke, nicht nach der Zeit (kein Rutschen)
function sollPose(r) {
  const s = r.plan[r.ort], u = s.dauer - r.uhr, steh = [0, 0];
  if (r.zustand === "gehen") {
    const f = ((r.weg || 0) / GANG_WEG) * 2 * Math.PI, a = Math.sin(f), c = Math.cos(f);
    return { hand: "unterarm-hand", lean: 0.05, dx: 0, dy: -5 * Math.abs(c), kopf: 0.02 * a, arm1: [-0.45 * a, -0.45], arm2: [0.45 * a, -0.4], bein1: [0.56 * a, 0.9 * Math.max(0, -c)], bein2: [-0.56 * a, 0.9 * Math.max(0, c)] };
  }
  if (r.zustand === "arbeit" && s.werk === "wischen") { // die Hand kreist über die Stelle, der Körper geht verzögert mit
    const k = u * 4.6, z = Math.sin(k), nach = Math.sin(k - 0.6);
    return { hand: "unterarm-lappen", lean: 0.11 + 0.035 * nach, dx: 3 * nach, dy: 0, kopf: 0.06 + 0.03 * Math.sin(k - 0.3), arm1: greif(s.ziel[0] + 16 * z, s.ziel[1] + 22 * Math.sin(2 * k + 0.5)), arm2: [0.25 - 0.08 * z, -0.5], bein1: steh, bein2: steh };
  }
  if (r.zustand === "arbeit" && s.werk === "stauben") { // der Arm fährt langsam am Regal entlang, der Wedel wedelt schnell
    const k = u * 1.7, fein = Math.sin(u * 11);
    return { hand: "unterarm-wedel", lean: -0.03, dx: 0, dy: -3 + 2 * Math.sin(k), kopf: -0.14 + 0.03 * Math.sin(k), arm1: [-1.9 + 0.22 * Math.sin(k), 0.6 + 0.26 * fein], arm2: [0.2, -0.4], bein1: steh, bein2: steh };
  }
  if (r.zustand === "arbeit" && s.werk === "bett") { // vorgebeugt, beide Hände streichen abwechselnd über das Bett
    const k = u * 3.4;
    return { hand: "unterarm-hand", lean: 0.2 + 0.02 * Math.sin(k), dx: 0, dy: 4, kopf: 0.1, arm1: greif(135 + 26 * Math.sin(k), -55), arm2: greif(135 + 26 * Math.sin(k + 2.4), -55), bein1: steh, bein2: steh };
  }
  return { hand: "unterarm-hand", lean: 0.02, dx: 0, dy: 0, kopf: 0, arm1: [0.1, -0.3], arm2: [0.2, -0.3], bein1: steh, bein2: steh };
}
// Die Glieder gleiten zum Soll, zweimal hintereinander geglättet: sie fahren weich an und bremsen weich ab, kein Sprung und kein
// Ruck beim Wechsel zwischen Gehen, Arbeiten und Stehen. Umdrehen bleibt ein Schnitt: weich gedreht wäre der Bot kurz papierdünn
export function gliederPose(r, dt) {
  const soll = sollPose(r), k = r.pose ? 1 - Math.exp(-dt * 13) : 1, nach = (alt, neu) => {
    for (const n in neu) alt[n] = typeof neu[n] === "number" ? zwischen(alt[n] ?? neu[n], neu[n], k) : Array.isArray(neu[n]) ? neu[n].map((v, i) => zwischen(alt[n]?.[i] ?? v, v, k)) : neu[n];
    return alt;
  };
  r.pose = nach(r.pose || {}, nach((r.vorPose ??= {}), soll));
  return r.pose;
}
function figur(g, p, vorn, kalt) {
  const T = (name, hinten, sx = 1, sy = sx) => (g.scale(sx, sy), g.drawImage(teilBild(name, vorn, kalt, hinten), -TEILE[name].an[0], -TEILE[name].an[1]));
  const kette = (x, y, [w1, w2], ober, unter, [sx, sy], m, hinten) => { // zwei Glieder an einem Gelenk: das untere zuerst, das obere liegt darüber
    const o = TEILE[ober];
    g.save(), g.translate(x, y), g.rotate(w1);
    g.save(), g.translate((o.ab[0] - o.an[0]) * sx, (o.ab[1] - o.an[1]) * sy), g.rotate(w2), T(unter, hinten, m), g.restore();
    T(ober, hinten, sx, sy), g.restore();
  };
  const R = TEILE.rumpf, sx = R.schulter[0] - R.an[0], sy = R.schulter[1] - R.an[1];
  const amRumpf = (tun) => (g.save(), g.translate(HUEFTE[0] + p.dx, HUEFTE[1] + p.dy), g.rotate(p.lean), tun(), g.restore());
  amRumpf(() => kette(sx + 34, sy - 4, p.arm2, "oberarm", "unterarm-hand", [ARMMASS, ARMMASS], ARMMASS, true));
  kette(HUEFTE[0] + 72, HUEFTE[1] - 4, p.bein2, "oberschenkel", "unterschenkel-fuss", SCHENKEL, BEINMASS, true);
  amRumpf(() => {
    g.save(), T("rumpf"), g.restore();
    g.translate(R.hals[0] - R.an[0], R.hals[1] - R.an[1]), g.rotate(p.kopf), T("kopf");
  });
  kette(HUEFTE[0], HUEFTE[1], p.bein1, "oberschenkel", "unterschenkel-fuss", SCHENKEL, BEINMASS);
  amRumpf(() => kette(sx, sy, p.arm1, "oberarm", p.hand, [ARMMASS, ARMMASS], ARMMASS));
}
// Malt den Gelenk-Bot mit den Füßen auf X, Y: erst in ein kleines eigenes Bild (halbe Auflösung wie die gemalten Posen), davon Schatten und Figur
export function gliederMalen(g, r, dt, X, Y, hoehe, lampeX, kalt) {
  const p = gliederPose(r, dt), c = (r.cv ??= neu(320, 340)), cg = c.getContext("2d"), s = (r.sch ??= neu(160, 170)), sg = s.getContext("2d");
  cg.setTransform(0.5, 0, 0, 0.5, 0, 0), cg.clearRect(0, 0, 640, 680), figur(cg, p, (lampeX - X) * r.blick > 0, kalt);
  sg.globalCompositeOperation = "copy", sg.drawImage(c, 0, 0, 160, 170), sg.globalCompositeOperation = "source-in", sg.fillStyle = "#1a1008", sg.fillRect(0, 0, 160, 170);
  const m = hoehe / 500, auf = [-270 * m, -660 * m, 640 * m, 680 * m];
  bodenSchatten(g, s, X, Y, hoehe, r.blick, lampeX, m, auf);
  g.save(), g.translate(X, Y), g.scale(r.blick, 1), g.drawImage(c, ...auf), g.restore();
}

export function roboterStarten(flaeche, nr, datei) {
  const raum = raumVon(nr, datei), c = neu(G, G), g = c.getContext("2d");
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
    for (const [x, y, r, v] of raum.wirbel || []) { // drei Flügel-Schatten kreisen, das gemalte Gitter bleibt stehen
      g.fillStyle = "rgba(15,18,20,.3)";
      for (let k = 0; k < 3; k++) g.beginPath(), g.moveTo(x * P, y * P), g.arc(x * P, y * P, r * P, t * v + k * 2.094, t * v + k * 2.094 + 0.9), g.fill();
    }
    for (const [name, x, y, b, h, px, py, dreh, hub, takt] of raum.teile || []) { // gemaltes Teil bewegt sich, dahinter nachgemalter Grund
      const teil = bild("teil-" + name), grund = bild("grund-" + name);
      if (!da(teil) || !da(grund)) continue;
      const s = Math.sin(t * takt);
      g.drawImage(grund, x * P, y * P, b * P, h * P);
      g.save();
      g.translate(px * P, py * P), g.rotate(dreh * s), g.translate(-px * P, -py * P);
      const rotor = raum.teile_rotor?.[name] || [], oben = (y + hub * s) * P;
      g.save();
      if (rotor.length) { // die gemalten Blätter ausschneiden und sich drehend neu malen
        g.beginPath(), g.rect(0, 0, G, G);
        for (const [cx, cy, rx, ry] of rotor) g.rect((x + (cx - rx) * b) * P, oben + (cy - ry) * h * P, 2 * rx * b * P, 2 * ry * h * P);
        g.clip("evenodd");
      }
      g.drawImage(teil, x * P, oben, b * P, h * P);
      g.restore();
      rotor.forEach(([cx, cy, rx, ry], i) => {
        const weit = 0.2 + 0.8 * Math.abs(Math.cos(t * 23 + i * 2)), mx = (x + cx * b) * P, hoch = 2 * ry * h * P;
        g.drawImage(teil, (cx - rx) * teil.width, (cy - ry) * teil.height, 2 * rx * teil.width, 2 * ry * teil.height, mx - rx * b * P * weit, oben + (cy - ry) * h * P, 2 * rx * b * P * weit, hoch);
        g.fillStyle = "rgba(40,36,30,0.18)", g.beginPath(), g.ellipse(mx, oben + cy * h * P, rx * b * P, hoch * 0.6, 0, 0, 7), g.fill();
      });
      g.restore();
    }
    for (const [x, y] of raum.blitz || []) schein(g, x * P, y * P, 40, "255,215,120", Math.max(0, Math.sin(t * 1.6)) ** 8 * 0.9); // der Greifer greift zu
    (raum.davor || []).forEach(([x, y, b, h], i) => g.drawImage(ausschnitt("davor" + i, x, y, b, h), x * P, y * P)); // steht vor dem Rad und dreht nicht mit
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
  // Bewegung, die man wirklich sieht (Harry 29.12.2026: „schöne Animation“). Nur Licht auf dem, was schon gemalt ist:
  // kurve = Messkurve läuft über einen Bildschirm, zeilen = Daten rollen, fluss = Licht wandert durch ein Rohr,
  // funken = Überschlag, holo = Streifen ziehen durch ein Hologramm, ring = Licht kreist, dunst = Dampf über Tasse
  const wuerfel = (n) => ((n = Math.sin(n * 12.9898) * 43758.5453), n - Math.floor(n));
  function leben(t) {
    const hell = () => (g.globalCompositeOperation = "lighter");
    g.save();
    g.lineCap = g.lineJoin = "round";
    for (const [x, y, b, h, farbe = "120,255,240", tempo = 1] of raum.kurve || []) {
      hell(), (g.strokeStyle = `rgba(${farbe},.8)`), (g.lineWidth = 2), g.beginPath();
      for (let i = 0; i <= 20; i++) {
        const u = i / 20, w = u * 9 - t * 2.4 * tempo;
        g.lineTo((x + u * b) * P, (y + h * (0.5 + 0.34 * Math.sin(w) * Math.sin(w * 0.37 + x))) * P);
      }
      g.stroke();
    }
    for (const [x, y, b, h, farbe = "120,255,240"] of raum.zeilen || []) {
      hell(), (g.fillStyle = `rgba(${farbe},.42)`);
      const s = t * 1.3;
      for (let i = 0; i < 6; i++) {
        const n = Math.floor(s) + i, v = (n - s + 1) / 6;
        g.fillRect(x * P, (y + v * h) * P, b * P * (0.35 + 0.65 * wuerfel(n)), 2);
      }
    }
    for (const [farbe, tempo, ...weg] of raum.fluss || []) {
      const lang = weg.slice(1).map(([x, y], i) => Math.hypot(x - weg[i][0], y - weg[i][1])), ganz = lang.reduce((a, b) => a + b, 0);
      for (let k = 0; k < 4; k++) {
        let d = (t * tempo * 9 + (k * ganz) / 4) % ganz, i = 0;
        while (d > lang[i]) d -= lang[i++];
        const u = d / lang[i];
        schein(g, zwischen(weg[i][0], weg[i + 1][0], u) * P, zwischen(weg[i][1], weg[i + 1][1], u) * P, 11, farbe, 0.85);
      }
    }
    for (const [x, y, pause] of raum.funken || []) {
      const seit = (t + x) % pause, nr = Math.floor((t + x) / pause);
      if (seit > 0.45) continue;
      const u = seit / 0.45;
      schein(g, x * P, y * P, 34 * (1 - u * 0.6), "190,225,255", 0.9 * (1 - u));
      hell(), (g.fillStyle = `rgba(255,240,190,${1 - u})`);
      for (let k = 0; k < 7; k++) {
        const w = wuerfel(nr * 7 + k) * 6.28, weit = (14 + wuerfel(nr + k * 3) * 30) * u;
        g.fillRect(x * P + Math.cos(w) * weit, y * P + Math.sin(w) * weit * 0.7 + u * u * 26, 2.5, 2.5);
      }
    }
    for (const [x, y, b, h, farbe = "110,220,255", tempo = 1] of raum.holo || []) {
      g.save();
      g.beginPath(), g.rect(x * P, y * P, b * P, h * P), g.clip();
      hell(), (g.fillStyle = `rgba(${farbe},${0.05 + 0.04 * Math.sin(t * 11 * tempo)})`), g.fillRect(x * P, y * P, b * P, h * P);
      for (let k = 0; k < 2; k++) {
        const oben = (y + h * (1 - ((t * 0.3 * tempo + k / 2) % 1)) - h * 0.07) * P, v = g.createLinearGradient(0, oben, 0, oben + h * P * 0.14);
        v.addColorStop(0, `rgba(${farbe},0)`), v.addColorStop(0.5, `rgba(${farbe},.34)`), v.addColorStop(1, `rgba(${farbe},0)`);
        g.fillStyle = v;
        g.fillRect(x * P, oben, b * P, h * P * 0.14);
      }
      g.restore();
    }
    for (const [x, y, rx, ry, farbe, v] of raum.ring || [])
      for (let k = 0; k < 9; k++) { // drei Lichter mit kurzem Schweif
        const w = t * v + Math.floor(k / 3) * 2.094 - (k % 3) * 0.16;
        schein(g, (x + Math.cos(w) * rx) * P, (y + Math.sin(w) * ry) * P, 15 - (k % 3) * 3, farbe, 0.8 - (k % 3) * 0.25);
      }
    const muenze = (x, y, k, gross = 1) => {
      g.globalCompositeOperation = "source-over";
      g.fillStyle = "#f2c14e", (g.strokeStyle = "#5a3a10"), (g.lineWidth = 1.6), g.beginPath();
      g.ellipse(x, y, (2 + 6 * Math.abs(Math.cos(t * 7 + k * 2))) * gross, 7 * gross, 0, 0, 6.29), g.fill(), g.stroke();
      hell(), schein(g, x, y, 16 * gross, "255,215,120", 0.35);
      g.globalCompositeOperation = "source-over";
    };
    for (const [x0, y0, x1, y1, hoch] of raum.muenzen || []) // Münzen steigen im Saugstrahl (Stufe 12)
      for (let k = 0; k < 3; k++) {
        const u = (t * 0.55 + k / 3 + x0 * 0.13) % 1;
        muenze(zwischen(x0, x1, u) * P, (zwischen(y0, y1, u) - Math.sin(u * Math.PI) * hoch) * P, k);
      }
    for (const [x0, y0, x1, y1, breit] of raum.sog || []) { // Strahl vom Korb zum Ziel, die Münzen steigen darin
      const lang = Math.hypot(x1 - x0, y1 - y0), nx = (y0 - y1) / lang / 2, ny = (x1 - x0) / lang / 2;
      const v = g.createLinearGradient(x0 * P, y0 * P, x1 * P, y1 * P);
      v.addColorStop(0, `rgba(${EIS},.5)`), v.addColorStop(1, `rgba(${EIS},.15)`);
      hell(), (g.fillStyle = v), g.beginPath();
      g.moveTo((x0 + nx * breit) * P, (y0 + ny * breit) * P), g.lineTo((x1 + nx * 1.6) * P, (y1 + ny * 1.6) * P);
      g.lineTo((x1 - nx * 1.6) * P, (y1 - ny * 1.6) * P), g.lineTo((x0 - nx * breit) * P, (y0 - ny * breit) * P), g.fill();
      schein(g, x1 * P, y1 * P, 24 + Math.sin(t * 6) * 5, EIS, 0.7);
      for (let k = 0; k < 5; k++) {
        const u = (t * 0.6 + k / 5) % 1, quer = Math.sin(k * 7 + u * 9) * (1 - u) * breit * 0.3;
        muenze((zwischen(x0, x1, u) + nx * quer) * P, (zwischen(y0, y1, u) + ny * quer) * P, k, 1.15 - u * 0.45);
      }
    }
    for (const [x, y] of raum.dunst || [])
      for (let k = 0; k < 4; k++) {
        const u = (t * 0.3 + k / 4) % 1;
        hell(), (g.fillStyle = `rgba(255,246,228,${0.42 * Math.sin(u * Math.PI)})`);
        g.beginPath(), g.arc(x * P + Math.sin(t * 1.6 + k * 2.1 + u * 5) * 7 * u, y * P - u * 54, 4 + u * 9, 0, 6.29), g.fill();
      }
    g.restore();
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
    if (!c.offsetParent) return void setTimeout(requestAnimationFrame, 500, lauf); // Bunker zu: nicht in jedem Bild nachsehen
    requestAnimationFrame(lauf);
    const leise = window.EFFEKTE === "aus";
    if (jetzt - vorher < (leise ? 80 : 33)) return; // Akku: bei „aus“ nur etwa 12 Bilder je Sekunde
    const dt = Math.min(0.1, (jetzt - vorher) / 1000 || 0), t = ruhig ? 0 : jetzt / 1000;
    vorher = jetzt;
    if (!da(hinten)) return;
    const figuren = raum.glieder ? teileDa() : posenDa(); // fehlt noch eine Figur, lebt der Raum schon ohne Roboter
    g.clearRect(0, 0, G, G);
    if (!ruhig && figuren) for (const r of leute) weiter(r, dt);
    maschinen(t);
    lichter(t);
    if (!ruhig && !leise) leben(t); // bei „Effekte aus“ bleibt der Raum ruhig
    for (const r of figuren ? [...leute].sort((a, b) => a.y - b.y) : []) {
      if (raum.glieder) { gliederMalen(g, r, dt, r.x * P, r.y * P, G * (0.21 + (r.y - 90) * 0.002), lx, raum.kalt); continue; }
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
