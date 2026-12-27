// Lebende Bunker-Raeume (Animations-Chat, Harry 25.12.): der Raum bewegt sich, jeder Roboter hat eine Aufgabe, die man im Raum sieht.
// Alle Masse in Prozent: Orte vom quadratischen Raumbild, Ausschnitte vom Roboterbild.
const G = 720, P = G / 100; // innere Aufloesung, 1 Prozent in Pixeln
const TEMPO = 12; // Prozent je Sekunde
const zufall = (a, b) => a + Math.random() * (b - a);

// fuss = Fuss-Spalten (leer: Ketten oder Flug); arm = bewegtes Stueck, dreh = Schulter; spitze = Werkzeugspitze
const FIGUR = {
  schweisser: { bild: 3, gross: 0.21, fuss: [[6, 33], [35, 64]], dreh: [50, 57], arm: [[57, 52], [68, 36], [100, 36], [100, 68], [66, 68]], spitze: [90, 46] },
  schrauber: { bild: 2, gross: 0.21, fuss: [[15, 37], [39, 63]], dreh: [64, 49], arm: [[63, 45], [75, 34], [63, 14], [64, 5], [86, 5], [95, 32], [100, 55], [100, 69], [83, 69], [77, 55], [68, 58], [63, 52]], spitze: [90, 58] },
  zaehler: { bild: 5, gross: 0.21, fuss: [[6, 34], [38, 67]], dreh: [18, 55], arm: [[35, 46], [56, 46], [58, 60], [50, 66], [35, 68]], spitze: [50, 52] },
  // Traeger und Handwerker: eigene Posen von Grafik (haende, gebueckt, lappen), gleicher Massstab
  traeger: { bild: "haende", posen: true, gross: 0.21, fuss: [[10, 50], [50, 90]], spitze: [92, 55] },
  handwerker: { bild: "haende", posen: true, gross: 0.21, fuss: [[10, 50], [50, 90]], spitze: [118, 58] }, // Werkzeug wird in die Hand gezeichnet
  flieger: { bild: 7, gross: 0.16, fuss: [], spitze: [88, 70] },
};

// Ein Ort: [x, y der Fuesse, Blick 1 = rechts, Sekunden, was dabei passiert]
const O = (x, y, blick, dauer, mehr) => ({ x, y, blick, dauer, ...mehr });
// Traeger: holen und ablegen
const trage = (ding, von, nach) => [O(von[0], von[1], von[2], 1.6, { nimmt: ding, buecken: true }), O(nach[0], nach[1], nach[2], 1.4, { legt: ding, buecken: true })];
const flick = (x, y, blick, heilt) => O(x, y, blick, 6, { heilt }); // Schweissen: nur an Metall
// Handwerker mit Werkzeug: Standplatz ergibt sich aus der Stelle, an der gearbeitet wird
const mach = (werk, [x, y], blick, heilt) => O(x - blick * 12, y + 8, blick, 6, { werk, heilt });
const dreh = (x, y, blick) => O(x, y, blick, 5);
const putz = (x, y, blick, staub) => O(x, y, blick, 3.5, { staub });
const rohr = (x, y, blick) => O(x, y, blick, 5, { leck: true });

// Je Raum (Reihenfolge wie MODULE in bunker.js): Lampe, Luefter [x,y,r], Anzeigen [x,y], Bildschirme [x,y,b,h],
// schaden = was zu reparieren ist, leck = Rohrbruch, ablage = wohin Getragenes kommt, leute = Roboter mit ihren Orten
export const RAEUME = [
  { // 1 Quartier
    lampe: [50, 34], luefter: [[23, 37.6, 3.6]], led: [[27.4, 40.4]], tee: [46, 61.5],
    ablage: { kiste: [[75, 84], [83, 84], [79, 78]], teller: [[50, 64.5], [55.5, 64.5], [61, 64.5]] },
    schaden: [["decke", 17, 76], ["brett", 47, 83]],
    leute: [
      ["handwerker", [mach("bett", [17, 76], -1, 0), mach("hammer", [47, 83], 1, 1)]],
      ["traeger", [...trage("kiste", [86, 93, 1], [67, 88, 1]), ...trage("teller", [86, 93, 1], [69, 93, -1])]],
    ],
  },
  { // 2 Energie
    lampe: [50, 34], luefter: [[22.5, 37.5, 3.4]], led: [[75.5, 46], [72, 55], [33, 62]], schirme: [[69, 47, 6, 3.6]], dampf: [[9, 56]], leck: [13, 43],
    schaden: [["riss", 10, 61]],
    leute: [
      ["schrauber", [dreh(41, 91, -1), dreh(46, 85, -1)]],
      ["flieger", [rohr(28, 52, -1), flick(16, 66, -1, 0)]],
    ],
  },
  { // 3 Vorratslager
    lampe: [50, 33], luefter: [[23, 37, 3.4]], led: [[26.5, 40]],
    ablage: { kiste: [[47, 84], [55, 84], [51, 78]] },
    leute: [
      ["traeger", trage("kiste", [86, 94, 1], [38, 90, 1])],
      ["zaehler", [O(20, 89, 1, 5), O(68, 88, 1, 5)]],
    ],
  },
  { // 4 Sicherheit
    lampe: [50, 25], luefter: [[20, 35, 2.8]], led: [[29, 42], [38, 43]], alarm: [64, 32],
    ablage: { kiste: [[62, 83], [70, 83], [66, 77]] },
    schaden: [["fleck", 30, 72]],
    leute: [
      ["handwerker", [mach("oel", [34, 80], -1), mach("tuch", [30, 72], -1, 0)]],
      ["traeger", trage("kiste", [88, 93, 1], [62, 88, 1])],
    ],
  },
  { // 5 Arbeitsplatz
    lampe: [65, 36], luefter: [[10, 58, 4]], band: [[44, 55], [23, 85]],
    ablage: { kiste: [[9, 95], [17, 96], [13, 89]] },
    schaden: [["holz", 62, 86], ["brett", 40, 88]],
    leute: [
      ["schrauber", [dreh(30, 91, -1), dreh(27, 96, -1)]],
      ["handwerker", [mach("saege", [62, 86], 1, 0), mach("hammer", [40, 88], -1, 1)]],
      ["traeger", trage("kiste", [90, 93, 1], [74, 96, -1])],
    ],
  },
  { // 6 Firma
    lampe: [50, 35], luefter: [[18, 34, 2.6]], led: [[39, 59], [44, 59], [58, 55]], schirme: [[36, 61, 7, 3.5]],
    leute: [
      ["handwerker", [mach("schraube", [55, 82], 1), mach("schraube", [40, 80], -1)]],
      ["zaehler", [O(34, 89, -1, 5), O(30, 80, -1, 5)]],
    ],
  },
  { // 7 Tresor
    lampe: [50, 34], glitzer: [[5, 80], [9, 84], [63, 74], [68, 76], [89, 74], [93, 84], [25, 83]],
    ablage: { gold: [[55, 88], [63, 88], [59, 84.5]] },
    leute: [
      ["traeger", trage("gold", [18, 94, -1], [46, 92, 1])],
    ],
  },
  { // 8 Handels-Terminal
    lampe: [50, 33], luefter: [[14, 50, 2.2]], led: [[33, 76], [68, 70]],
    schirme: [[5.5, 55, 10, 6], [17, 55, 9, 6], [32, 44, 11, 8], [31, 54, 11, 7], [45, 54, 11, 7], [59, 44, 11, 8], [59, 54, 11, 7]],
    leute: [
      ["zaehler", [O(20, 90, 1, 5), O(40, 89, 1, 5)]],
      ["handwerker", [mach("schraube", [74, 80], 1), mach("schraube", [30, 78], -1)]],
    ],
  },
  { // 9 Mining-Rack
    lampe: [50, 33], luefter: [[23.5, 37, 4], [76, 38, 4], [37.5, 68, 2.4], [45, 68, 2.4], [64, 64, 3]],
    led: [[23, 48], [27, 52], [23, 57], [73, 48], [78, 54], [74, 60], [55, 46], [62, 46]], leck: [12, 52],
    schaden: [["riss", 24, 69]],
    leute: [
      ["handwerker", [mach("schraube", [45, 80], 1), mach("schraube", [66, 78], 1)]],
      ["zaehler", [O(22, 92, 1, 5), O(82, 91, -1, 5)]],
      ["flieger", [rohr(26, 62, -1), flick(30, 74, -1, 0)]],
    ],
  },
  { // 10 Missions-Zentrale
    lampe: [50, 32], luefter: [[76, 57, 2.4]], led: [[10, 56], [15, 56], [44, 46], [58, 52], [52, 43]],
    ablage: { akte: [[41, 66], [50, 65], [59, 67]] },
    leute: [
      ["traeger", trage("akte", [88, 95, 1], [70, 95, -1])],
    ],
  },
  { // 11 Auto-Sammler
    lampe: [50, 34], luefter: [[23.5, 37.5, 3.6]], led: [[21, 80], [26, 76], [13, 70]], glitzer: [[36, 76], [34, 84], [64, 82], [72, 80]],
    ablage: { kiste: [[88, 92], [96, 92], [92, 86]] },
    schaden: [["riss", 72, 85]],
    leute: [
      ["handwerker", [mach("oel", [13, 78], -1), mach("oel", [42, 78], 1)]],
      ["schweisser", [flick(62, 93, 1, 0), dreh(54, 93, 1)]],
      ["traeger", trage("kiste", [46, 96, -1], [80, 94, 1])],
    ],
  },
  { // 12 Dungeon-Kommando
    lampe: [50, 32], luefter: [[76, 37, 3.6], [22, 37, 3]], led: [[20, 63], [33, 66], [52, 63], [72, 62], [78, 66]], radar: [50.5, 49, 11],
    schirme: [[18, 45, 11, 6], [72, 45, 11, 6], [8, 55, 7, 5]],
    schaden: [["fleck", 38, 75], ["fleck", 68, 72]],
    leute: [
      ["handwerker", [mach("tuch", [38, 75], -1, 0), mach("schraube", [44, 76], 1), mach("tuch", [68, 72], -1, 1)]],
    ],
  },
];

export const neueWelt = (raum) => ({ stapel: Object.fromEntries(Object.keys(raum.ablage || {}).map((k) => [k, 0])), schaden: (raum.schaden || []).map(() => 1), leck: !!raum.leck });
export const neueRoboter = (raum) =>
  raum.leute.map(([art, plan], nr) => ({ art, plan, nr, ort: 0, x: plan[0].x, y: plan[0].y, blick: plan[0].blick, zustand: "arbeit", uhr: plan[0].dauer + nr * 0.7, traegt: null }));

// Ein Schritt Ablauf: gehen -> arbeit (veraendert die Welt) -> fertig -> naechster Ort
export function weiter(r, welt, dt) {
  const s = r.plan[r.ort];
  if (r.zustand === "gehen") {
    const dx = s.x - r.x, dy = s.y - r.y, weg = Math.hypot(dx, dy);
    // weich anfahren und abbremsen (nie gleichfoermiges Tempo)
    r.lauf = (r.lauf || 0) + dt;
    const k = TEMPO * dt * Math.max(0.25, Math.min(1, r.lauf / 0.35, weg / (TEMPO * 0.35)));
    if (weg <= k) Object.assign(r, { x: s.x, y: s.y, blick: s.blick, zustand: "arbeit", uhr: s.dauer, lauf: 0 });
    else {
      r.weg = (r.weg || 0) + k; // fuer den Gang: Bild nach Strecke, nicht nach Zeit
      r.x += (dx / weg) * k;
      r.y += (dy / weg) * k;
      if (Math.abs(dx) > 1) r.blick = Math.sign(dx);
    }
    return;
  }
  r.uhr -= dt;
  if (r.zustand === "arbeit") {
    if (s.heilt !== undefined) welt.schaden[s.heilt] = Math.max(0, welt.schaden[s.heilt] - dt / (s.dauer * 0.9));
    if (r.uhr > 0) return;
    if (s.nimmt) r.traegt = s.nimmt;
    if (s.legt) {
      r.traegt = null;
      welt.stapel[s.legt] = (welt.stapel[s.legt] % 3) + 1; // voll: abgeraeumt, neue Runde
    }
    if (s.leck) welt.leck = false;
    Object.assign(r, { zustand: "fertig", uhr: s.heilt !== undefined || s.leck ? 0.9 : 0.25 });
  } else if (r.uhr <= 0) {
    Object.assign(r, { zustand: "gehen", ort: (r.ort + 1) % r.plan.length });
    // der naechste Schaden taucht auf, waehrend woanders gearbeitet wird
    const n = r.plan[r.ort];
    if (n.heilt !== undefined) welt.schaden[n.heilt] = 1;
    if (Math.abs(n.x - r.x) > 1) r.blick = Math.sign(n.x - r.x); // sonst ein Bild lang rueckwaerts
    if (r.art === "flieger" && r.ort === r.plan.length - 1 && r.plan.some((o) => o.leck)) welt.leck = true;
  }
}

function vieleck(g, punkte, w, h) {
  punkte.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"]((x / 100) * w, (y / 100) * h));
  g.closePath();
}

function kiste(g, im, x, y, breite) {
  if (im?.naturalWidth) g.drawImage(im, x - breite / 2, y - (breite * im.height) / im.width, breite, (breite * im.height) / im.width);
}

function teller(g, x, y) {
  g.lineWidth = 2;
  g.strokeStyle = "#3d3226";
  g.fillStyle = "#e9e2d0";
  g.beginPath();
  g.ellipse(x, y, 17, 6, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = "#b4573a";
  g.beginPath();
  g.ellipse(x, y - 3, 8, 4, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
}

function gold(g, x, y) {
  g.lineWidth = 2;
  g.strokeStyle = "#5a3d06";
  for (const [dx, dy] of [[-17, 0], [17, 0], [0, -13]]) {
    g.fillStyle = dy ? "#ffd75a" : "#e8b02c";
    g.beginPath();
    vieleck(g, [[x + dx - 17, y + dy], [x + dx - 11, y + dy - 13], [x + dx + 11, y + dy - 13], [x + dx + 17, y + dy]], 100, 100);
    g.fill();
    g.stroke();
  }
}

function akte(g, x, y) {
  g.lineWidth = 2;
  g.strokeStyle = "#4a3b22";
  g.fillStyle = "#c99a4e";
  g.fillRect(x - 20, y - 9, 40, 11);
  g.strokeRect(x - 20, y - 9, 40, 11);
  g.fillStyle = "#f1ead6";
  g.fillRect(x - 15, y - 13, 26, 5);
}

function ding(g, art, im, x, y, breite) {
  if (art === "kiste") kiste(g, im, x, y, breite);
  else ({ teller, gold, akte })[art](g, x, y - 6);
}

function glanz(g, x, y, rad, farbe) {
  const v = g.createRadialGradient(x, y, 0, x, y, rad);
  v.addColorStop(0, farbe);
  v.addColorStop(1, "rgba(0,0,0,0)");
  g.globalCompositeOperation = "lighter";
  g.fillStyle = v;
  g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  g.globalCompositeOperation = "source-over";
}

// Der Raum selbst: Lampe, Luefter, Anzeigen, Bildschirme, Radar, Band, Staub, Dampf
function raumLeben(g, raum, t, dt, teile) {
  const flackern = t % 24 > 23.9; // Harry 26.12.: Flackern nervt, nur noch alle 24 Sekunden kurz
  const lx = (raum.lampe[0] + Math.sin(t * 0.9) * 0.5) * P, ly = raum.lampe[1] * P;
  if (flackern) {
    g.fillStyle = "rgba(10,8,4,.3)";
    g.fillRect(0, 0, G, G);
  } else glanz(g, lx, ly + 20, 150 + Math.sin(t * 2.1) * 12, "rgba(255,205,120,.22)");
  for (let i = 0; i < 14; i++) {
    g.fillStyle = `rgba(255,232,180,${0.25 + 0.25 * Math.sin(t * 1.7 + i)})`;
    const u = (t * 0.03 + i * 0.137) % 1;
    g.fillRect(lx + Math.sin(t * 0.4 + i * 2.3) * (25 + u * 80), ly + u * 190, 3, 3);
  }
  (raum.schirme || []).forEach(([x, y, b, h], i) => {
    const X = x * P, Y = y * P, B = b * P, H = h * P;
    g.fillStyle = `rgba(6,30,34,${0.75 + 0.05 * Math.sin(t * 9 + i)})`;
    g.fillRect(X, Y, B, H);
    g.strokeStyle = i % 3 === 2 ? "#ff8a5c" : "#63ffd9";
    g.lineWidth = 2;
    g.beginPath();
    for (let k = 0; k <= 10; k++) {
      const n = k + Math.floor(t * 3) + i * 7;
      g[k ? "lineTo" : "moveTo"](X + (k / 10) * B, Y + H * (0.5 + 0.32 * Math.sin(n * 1.3) * Math.sin(n * 0.4)));
    }
    g.stroke();
    g.fillStyle = "rgba(120,255,230,.12)";
    g.fillRect(X, Y + ((t * 30 + i * 17) % H), B, 3);
  });
  if (raum.radar) {
    const [x, y, r] = raum.radar;
    g.save();
    g.translate(x * P, y * P);
    g.scale(1, 0.62);
    g.rotate(t * 1.8);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = `rgba(110,255,240,${0.3 - i * 0.035})`;
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, r * P, -(i + 1) * 0.12, -i * 0.12);
      g.fill();
    }
    g.restore();
    glanz(g, (x + 5) * P, (y - 2) * P, 10, `rgba(255,90,80,${0.5 + 0.5 * Math.sin(t * 5)})`);
  }
  for (const [x, y, r] of raum.luefter || []) {
    const R = r * P;
    g.save();
    g.translate(x * P, y * P);
    g.fillStyle = "#1b2024";
    g.beginPath();
    g.arc(0, 0, R, 0, Math.PI * 2);
    g.fill();
    g.rotate(t * 7);
    g.fillStyle = "#8a949c";
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2);
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, R * 0.86, 0, 0.8);
      g.fill();
    }
    g.strokeStyle = "#566068";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(0, 0, R, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
  (raum.led || []).forEach(([x, y], i) => {
    if (Math.sin(t * (3 + (i % 3)) + i * 2) < -0.4) return;
    const farbe = ["#6dff7a", "#ffb038", "#5cd8ff"][i % 3];
    g.fillStyle = farbe;
    g.fillRect(x * P - 3, y * P - 3, 6, 6);
    glanz(g, x * P, y * P, 16, farbe + "88");
  });
  if (raum.alarm) {
    const hell = Math.max(0, Math.sin(t * 4));
    glanz(g, raum.alarm[0] * P, raum.alarm[1] * P, 40 + hell * 70, `rgba(255,40,30,${0.25 + hell * 0.5})`);
  }
  if (raum.band) {
    const [[ax, ay], [bx, by]] = raum.band;
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.12 + i / 6) % 1;
      g.fillStyle = i % 2 ? "#d9a441" : "#9aa3ab";
      g.strokeStyle = "#2c2318";
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse((ax + (bx - ax) * u) * P, (ay + (by - ay) * u) * P, 8 + u * 4, 5 + u * 3, -0.5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
  }
  (raum.glitzer || []).forEach(([x, y], i) => {
    const s = Math.sin(t * 2.3 + i * 1.9);
    if (s < 0.8) return;
    const l = (s - 0.8) * 60;
    g.strokeStyle = "#fff6c0";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x * P - l, y * P);
    g.lineTo(x * P + l, y * P);
    g.moveTo(x * P, y * P - l);
    g.lineTo(x * P, y * P + l);
    g.stroke();
  });
  for (const [x, y] of raum.dampf || []) if (Math.random() < dt * 8) teile.push({ art: "dampf", x: x * P, y: y * P, vx: zufall(-6, 10), vy: zufall(-30, -16), leben: 1.3, r: 6 });
  if (raum.tee && Math.random() < dt * 3) teile.push({ art: "dampf", x: raum.tee[0] * P, y: raum.tee[1] * P, vx: zufall(-3, 3), vy: -16, leben: 1.2, r: 3 });
}

// Riss als Zickzack um den Punkt; rest 1 = ganz offen
const zickzack = (x, y) => [[-4, -2], [-2.5, -3], [-1.8, -1.2], [-0.6, -2], [0.4, 0], [2, -0.6], [2.8, 1.2], [4.2, 0.6]].map(([a, b]) => [x + a, y + b]);

function holzstueck(g, x, y, breite, winkel) {
  g.save();
  g.translate(x, y);
  g.rotate(winkel);
  g.fillStyle = "#b98a4e";
  g.strokeStyle = "#3f2a12";
  g.lineWidth = 3;
  g.fillRect(-breite / 2, -8, breite, 16);
  g.strokeRect(-breite / 2, -8, breite, 16);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(-breite / 2 + 6, -2);
  g.lineTo(breite / 2 - 8, 1);
  g.stroke();
  g.restore();
}

// Was kaputt oder unfertig ist: rest 1 = noch alles zu tun, 0 = fertig
const SCHADEN = {
  riss(g, x, y, rest, t) {
    if (rest <= 0) return;
    const punkte = zickzack(x / P, y / P), n = Math.max(2, Math.ceil(punkte.length * rest));
    for (const [farbe, dick] of [["#3a0d00", 4.5], [`rgba(255,${120 + 80 * Math.sin(t * 6)},40,1)`, 1.8]]) {
      g.strokeStyle = farbe;
      g.lineWidth = dick;
      g.beginPath();
      punkte.slice(0, n).forEach(([a, b], k) => g[k ? "lineTo" : "moveTo"](a * P, b * P));
      g.stroke();
    }
  },
  // losses Brett: haengt schief, wird gerade genagelt
  brett(g, x, y, rest) {
    holzstueck(g, x - 18, y, 36, -0.1 * rest);
    holzstueck(g, x + 18, y + 16 * rest, 36, 0.6 * rest);
  },
  // Brett auf dem Bock: wird durchgesaegt
  holz(g, x, y, rest) {
    g.strokeStyle = "#4a3418";
    g.lineWidth = 5;
    g.beginPath();
    for (const dx of [-26, 26]) {
      g.moveTo(x + dx - 9, y + 44);
      g.lineTo(x + dx, y + 8);
      g.lineTo(x + dx + 9, y + 44);
    }
    g.stroke();
    if (rest > 0.04) {
      holzstueck(g, x, y, 92, 0);
      g.strokeStyle = "#2a1a08";
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(x, y - 8);
      g.lineTo(x, y - 8 + 16 * (1 - rest));
      g.stroke();
    } else {
      holzstueck(g, x - 27, y, 45, 0);
      holzstueck(g, x + 30, y + 6, 45, 0.3);
    }
  },
  // zerwuehlte Decke auf dem Bett: wird glatt gezogen
  decke(g, x, y, rest) {
    if (rest <= 0) return;
    const h = 8 + 20 * rest;
    g.globalAlpha = Math.min(1, rest * 3);
    g.fillStyle = "#b9603f";
    g.strokeStyle = "#3f1f12";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x - 62, y + 8);
    g.quadraticCurveTo(x - 46, y - h, x - 24, y - 4);
    g.quadraticCurveTo(x - 4, y - h * 1.3, x + 16, y - 2);
    g.quadraticCurveTo(x + 40, y - h, x + 60, y + 10);
    g.quadraticCurveTo(x, y + 20, x - 62, y + 8);
    g.fill();
    g.stroke();
    g.globalAlpha = 1;
  },
  // Rost, Staub, Fingerabdruecke: wird weggewischt
  fleck(g, x, y, rest) {
    g.fillStyle = `rgba(78,44,20,${0.7 * rest})`;
    for (const [a, b, r] of [[0, 0, 17], [16, 9, 11], [-14, 11, 9], [8, -13, 7], [-19, -6, 5]]) {
      g.beginPath();
      g.arc(x + a, y + b, r, 0, Math.PI * 2);
      g.fill();
    }
  },
};

function schaeden(g, raum, welt, t, dt, teile) {
  welt.schaden.forEach((rest, i) => {
    const [art, x, y] = raum.schaden[i];
    SCHADEN[art](g, x * P, y * P, rest, t);
  });
  if (!welt.leck) return;
  const [x, y] = raum.leck;
  glanz(g, x * P, y * P, 18, "rgba(255,90,40,.6)");
  if (Math.random() < dt * 22) teile.push({ art: "dampf", x: x * P, y: y * P, vx: zufall(20, 60), vy: zufall(10, 45), leben: 0.9, r: 4 });
  if (Math.random() < dt * 3) teile.push({ art: "tropfen", x: x * P, y: y * P, vx: 0, vy: 20, leben: 0.8 });
}

// Takt je Werkzeug, auch fuer die Effekte
const takt = (werk, t) => (t * { hammer: 2.2, saege: 1.8, tuch: 1.3, bett: 0.8, schraube: 2.5, oel: 0.5 }[werk]) % 1;

// Werkzeug in der Hand (Ursprung = Hand), s = Robotergroesse
function werkzeug(g, werk, t, s, ruht, decke) {
  const p = ruht ? 0 : takt(werk, t), w = Math.sin(p * Math.PI * 2);
  g.lineWidth = 2.5;
  g.strokeStyle = "#1d1a16";
  const teil = (farbe, x, y, b, h) => {
    g.fillStyle = farbe;
    g.fillRect(x, y, b, h);
    g.strokeRect(x, y, b, h);
  };
  if (werk === "hammer") {
    g.rotate(p < 0.7 ? -1.3 * (p / 0.7) : -1.3 + 1.6 * ((p - 0.7) / 0.3)); // langsam ausholen, schnell zuschlagen
    teil("#a9743c", -4, -s * 0.035, s * 0.3, s * 0.055);
    teil("#8b939b", s * 0.24, -s * 0.1, s * 0.11, s * 0.18);
  } else if (werk === "saege") {
    g.translate(w * s * 0.1, s * 0.02);
    g.rotate(0.25);
    teil("#a9743c", -s * 0.06, -s * 0.06, s * 0.1, s * 0.11);
    g.fillStyle = "#c9d0d6";
    g.beginPath();
    g.moveTo(s * 0.04, -s * 0.05);
    g.lineTo(s * 0.34, -s * 0.02);
    g.lineTo(s * 0.34, s * 0.03);
    for (let i = 8; i >= 0; i--) g.lineTo(s * (0.04 + i * 0.0375), s * (i % 2 ? 0.075 : 0.045));
    g.closePath();
    g.fill();
    g.stroke();
  } else if (werk === "bett" && decke?.naturalWidth) {
    g.translate(s * 0.08 + Math.cos(p * Math.PI * 2) * s * 0.07, w * s * 0.06);
    g.drawImage(decke, -s * 0.12, -s * 0.1, s * 0.34, s * 0.19);
  } else if (werk === "tuch" || werk === "bett") {
    g.translate(s * 0.08 + Math.cos(p * Math.PI * 2) * s * 0.07, w * s * 0.06);
    g.fillStyle = werk === "bett" ? "#b9603f" : "#e8e1c8";
    g.beginPath();
    g.moveTo(-s * 0.07, -s * 0.05);
    g.lineTo(s * 0.09, -s * 0.07);
    g.lineTo(s * 0.11, s * 0.06);
    g.lineTo(s * 0.02, s * 0.03);
    g.lineTo(-s * 0.06, s * 0.08);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (werk === "schraube") {
    g.translate(w * s * 0.008, 0);
    teil(p < 0.5 ? "#d8452e" : "#b83520", -s * 0.04, -s * 0.045, s * 0.13, s * 0.085);
    teil("#c9d0d6", s * 0.09, -s * 0.016, s * 0.17, s * 0.03);
  } else {
    g.rotate(0.25 + w * 0.12); // Oelkanne
    teil("#3f7f6c", -s * 0.04, -s * 0.07, s * 0.14, s * 0.13);
    g.fillStyle = "#c9d0d6";
    g.beginPath();
    g.moveTo(s * 0.1, -s * 0.05);
    g.lineTo(s * 0.3, -s * 0.085);
    g.lineTo(s * 0.3, -s * 0.06);
    g.lineTo(s * 0.1, s * 0.01);
    g.closePath();
    g.fill();
    g.stroke();
  }
}

// Einzelbilder (640x680, Sohlen y=660, Koerper 500 hoch, Mitte x=270): [Name, Sekunden] je Schlag
const SCHLAG = [["haemmern-1", 0.22], ["haemmern-2", 0.16], ["haemmern-3", 0.07], ["haemmern-4", 0.25]];
const GANG_WEG = 13; // Raum-Prozent je Doppelschritt
export function probeBild(r) {
  if (r.art !== "handwerker") return null;
  const art = r.traegt ? "tragen-" : "gehen-"; // traegt: Kiste ist im Bild
  if (r.zustand === "gehen") return art + (1 + (Math.floor(((r.weg || 0) / GANG_WEG) * 6) % 6));
  const s = r.plan[r.ort];
  if (r.zustand !== "arbeit" || s.werk !== "hammer") return art + "2"; // steht: kein Bildwechsel auf die alte Figur
  let p = (s.dauer - r.uhr) % SCHLAG.reduce((a, [, d]) => a + d, 0);
  return SCHLAG.find(([, d]) => (p -= d) < 0)?.[0] || "haemmern-4";
}

function figur(g, r, t, bilder) {
  r.probe = !!bilder.probe && r.art === "handwerker";
  const name = r.probe && probeBild(r), bild = name && bilder[name];
  if (bild) {
    const hoehe = G * (0.21 + (r.y - 90) * 0.002), m = hoehe / 500, X = r.x * P, Y = r.y * P;
    g.fillStyle = "rgba(20,12,4,.38)";
    g.beginPath();
    g.ellipse(X, Y - 2, 150 * m, hoehe * 0.05, 0, 0, Math.PI * 2);
    g.fill();
    g.save();
    g.translate(X, Y);
    g.scale(r.blick, 1);
    g.drawImage(bild, -270 * m, -660 * m, 640 * m, 680 * m);
    g.restore();
    return [X + r.blick * 140 * m, Y - 30 * m, hoehe]; // Hammerkopf beim Treffer
  }
  const f = FIGUR[r.art], s = r.plan[r.ort];
  const tief = f.posen && r.zustand === "arbeit" && s.buecken && Math.sin(Math.PI * Math.min(1, 1 - r.uhr / s.dauer)) > 0.4;
  const im = tief ? bilder.gebueckt : f.posen && r.zustand === "arbeit" && s.werk === "tuch" ? bilder.lappen : bilder[f.bild];
  const voll = G * (r.art === "flieger" ? f.gross : f.gross + (r.y - 90) * 0.002);
  const hoehe = voll * (tief ? im.height / 512 || 1 : 1), breite = (hoehe * im.width) / im.height;
  const geht = r.zustand === "gehen", arbeitet = r.zustand === "arbeit", fliegt = r.art === "flieger";
  const schritt = geht ? t * 9 : 0;
  const hub = fliegt ? Math.sin(t * 4) * 6 : geht ? Math.abs(Math.sin(schritt)) * hoehe * (f.fuss.length ? 0.025 : 0.012) : 0;
  const X = r.x * P, Y = r.y * P;
  // vor dem Losgehen kurz ausholen (in die Knie), nach dem Ankommen nachfedern
  const holt = r.zustand === "fertig" && r.uhr < 0.25 && !fliegt ? Math.sin(Math.PI * (1 - Math.max(0, r.uhr) / 0.25)) : 0;
  const seit = arbeitet ? s.dauer - r.uhr : 9, feder = seit < 0.45 && !fliegt ? Math.sin(seit * 16) * (1 - seit / 0.45) : 0;
  const buecken = arbeitet && s.buecken && !f.posen ? Math.sin(Math.PI * Math.min(1, 1 - r.uhr / s.dauer)) : 0;

  g.fillStyle = fliegt ? "rgba(20,12,4,.22)" : "rgba(20,12,4,.38)";
  g.beginPath();
  g.ellipse(X, fliegt ? 80 * P : Y - 2, breite * (fliegt ? 0.22 : 0.36), hoehe * 0.05, 0, 0, Math.PI * 2);
  g.fill();

  g.save();
  g.translate(X, Y - (fliegt ? hub : 0));
  g.scale(r.blick, 1);
  g.rotate(fliegt ? (geht ? 0.14 : Math.sin(t * 2) * 0.05) : buecken * 0.3 + (arbeitet && !s.buecken ? 0.045 : geht ? Math.sin(schritt) * 0.03 : 0));
  g.scale(1, 1 - buecken * 0.08 - holt * 0.07 - feder * 0.05);
  g.translate(-breite / 2, -hoehe);

  f.fuss.forEach(([a, b], i) => {
    const heben = geht ? Math.max(0, Math.sin(schritt + i * Math.PI)) * hoehe * 0.075 : 0;
    const vor = geht ? Math.cos(schritt + i * Math.PI) * breite * 0.05 : 0;
    g.drawImage(im, (a / 100) * im.width, im.height * 0.83, ((b - a) / 100) * im.width, im.height * 0.17,
      (a / 100) * breite + vor, hoehe * 0.83 - heben, ((b - a) / 100) * breite, hoehe * 0.17);
  });
  if (!fliegt) g.translate(0, -hub);

  // Werkzeugarm: nur beim Arbeiten eigenes Stueck
  let winkel = 0, dx = 0, dy = 0;
  if (arbeitet && r.art === "schrauber") {
    const p = (t * 1.4) % 1; // langsam festziehen, schnell zurueck
    winkel = p < 0.75 ? -0.3 + (p / 0.75) * 0.65 : 0.35 - ((p - 0.75) / 0.25) * 0.65;
  } else if (arbeitet && r.art === "schweisser") winkel = Math.sin(t * 2.6) * 0.09 + Math.sin(t * 31) * 0.012;
  else if (arbeitet && r.art === "zaehler") {
    dx = Math.sin(t * 17) * breite * 0.025;
    dy = Math.sin(t * 2.1) * hoehe * 0.025;
  }
  const armLos = arbeitet && !!f.arm, ausschneiden = armLos && r.art !== "zaehler"; // beim Zaehlen liegt die Hand nur darueber
  g.save();
  g.beginPath();
  g.rect(-breite, -hoehe, breite * 3, hoehe * 3);
  for (const [a, b] of f.fuss) vieleck(g, [[a, 85], [b, 85], [b, 101], [a, 101]], breite, hoehe);
  if (ausschneiden) vieleck(g, f.arm, breite, hoehe);
  if (fliegt) g.rect(0, 0, breite, hoehe * 0.11); // Rotor kommt einzeln
  g.clip("evenodd");
  g.drawImage(im, 0, 0, breite, hoehe);
  g.restore();
  if (armLos) {
    const px = (f.dreh[0] / 100) * breite, py = (f.dreh[1] / 100) * hoehe;
    g.save();
    g.translate(px + dx, py + dy);
    g.rotate(winkel);
    g.translate(-px, -py);
    g.beginPath();
    vieleck(g, f.arm, breite, hoehe);
    g.clip();
    g.drawImage(im, 0, 0, breite, hoehe);
    g.restore();
  }
  if (fliegt) {
    const mitte = breite * 0.61, k = Math.max(0.12, Math.abs(Math.cos(t * 23)));
    g.drawImage(im, 0, 0, im.width, im.height * 0.11, mitte - mitte * k, 0, breite * k, hoehe * 0.11);
  }
  if (r.art === "handwerker") {
    g.save();
    g.translate(breite * 0.95, hoehe * 0.56);
    if (!(arbeitet && s.werk === "tuch")) werkzeug(g, s.werk || r.werk, t, hoehe, !arbeitet, bilder.decke); // beim Putzen haelt die Pose den Lappen
    g.restore();
    if (s.werk) r.werk = s.werk;
  }
  if (r.traegt) {
    const hx = breite * 0.82, hy = hoehe * (0.78 - (arbeitet ? buecken * 0.1 : 0));
    ding(g, r.traegt, bilder.kiste, hx, r.traegt === "kiste" ? hy : hy - 10, breite * 0.55);
  }
  g.restore();
  const [sx, sy] = f.spitze;
  return [X + r.blick * ((sx / 100) * breite - breite / 2), Y - hoehe + (sy / 100) * hoehe, hoehe];
}

function arbeitsEffekte(g, raum, r, t, dt, [x, y, h], teile, leise) {
  const s = r.plan[r.ort];
  if (s.werk) {
    const p = takt(s.werk, t);
    const neu = (art, farbe, vx, vy, leben) => teile.push({ art, farbe, x: x + zufall(-6, 6), y, vx, vy, leben, r: 4 });
    if (leise) return;
    const treffer = r.probe ? probeBild(r) === "haemmern-4" && !r.traf : p < dt * 2.2;
    r.traf = r.probe && probeBild(r) === "haemmern-4"; // Funken genau beim Schlagbild
    if (s.werk === "hammer" && treffer) {
      for (let i = 0; i < 7; i++) neu("span", "#c99a5c", zufall(-110, 110), zufall(-150, -30), zufall(0.3, 0.6));
      teile.push({ art: "schlag", x, y, vx: 0, vy: 0, leben: 0.15 });
    } else if (s.werk === "saege" && Math.random() < dt * 30) neu("span", "#e0b878", zufall(-20, 20), zufall(10, 60), zufall(0.4, 0.8));
    else if (s.werk === "oel" && Math.random() < dt * 4) neu("span", "#c58a1e", 0, 30, 0.45);
    else if ((s.werk === "tuch" || s.werk === "bett") && Math.random() < dt * 5) neu("dampf", null, zufall(-25, 25), zufall(-25, 5), 0.9);
    else if (s.werk === "schraube" && Math.random() < dt * 3) teile.push({ art: "schlag", x, y, vx: 0, vy: 0, leben: 0.12 });
  } else if (s.heilt !== undefined || s.leck) {
    if (s.leck) {
      // Schweissstrahl vom Flieger zum Rohr
      g.strokeStyle = "rgba(130,220,255,.85)";
      g.lineWidth = 3 + Math.random() * 3;
      g.beginPath();
      g.moveTo(r.x * P - 36, r.y * P - 46);
      g.lineTo(raum.leck[0] * P, raum.leck[1] * P);
      g.stroke();
      [x, y] = [raum.leck[0] * P, raum.leck[1] * P];
    } else if (Math.sin(t * 2.6) <= -0.5) return; // Schweissen in Stoessen
    glanz(g, x, y, h * (0.16 + Math.random() * 0.1), "rgba(190,225,255,.95)");
    if (!leise && Math.random() < dt * 60) teile.push({ art: "funke", x, y, vx: zufall(-130, 130), vy: zufall(-170, 20), leben: zufall(0.25, 0.6) });
    if (!leise && Math.random() < dt * 6) teile.push({ art: "dampf", x, y: y - 4, vx: zufall(-8, 8), vy: zufall(-34, -18), leben: 1.3, r: 6 });
  } else if (s.staub) {
    if (!leise && Math.random() < dt * 14) teile.push({ art: "dampf", x: s.staub[0] * P + zufall(-30, 30), y: s.staub[1] * P + zufall(-10, 10), vx: zufall(-30, 30), vy: zufall(-20, 8), leben: 1, r: 5 });
  } else if (r.art === "schrauber") {
    const p = (t * 1.4) % 1;
    if (p <= 0.66 || p >= 0.8) return;
    g.strokeStyle = "#ffe9a8"; // Ruck: kurze Striche an der Backe
    g.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      const a = -0.9 + i * 0.6;
      g.beginPath();
      g.moveTo(x + r.blick * Math.cos(a) * h * 0.08, y + Math.sin(a) * h * 0.08);
      g.lineTo(x + r.blick * Math.cos(a) * h * 0.14, y + Math.sin(a) * h * 0.14);
      g.stroke();
    }
  } else if (r.art === "zaehler" && Math.random() < dt * 0.7) {
    teile.push({ art: "haken", x: x + r.blick * zufall(30, 80), y: y - zufall(20, 110), vx: 0, vy: -14, leben: 1.2 });
  }
}

function teilchen(g, teile, dt) {
  for (let i = teile.length - 1; i >= 0; i--) {
    const p = teile[i];
    if ((p.leben -= dt) <= 0) {
      teile.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.art === "funke") {
      p.vy += 520 * dt;
      g.strokeStyle = p.leben > 0.3 ? "#fff3b0" : "#ff9b30";
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
      g.stroke();
    } else if (p.art === "span") {
      p.vy += 420 * dt;
      g.fillStyle = p.farbe;
      g.fillRect(p.x - 2.5, p.y - 2, 5, 4);
    } else if (p.art === "schlag") {
      g.strokeStyle = "#fff3c4";
      g.lineWidth = 2.5;
      g.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI * (0.1 + i * 0.2);
        g.moveTo(p.x + Math.cos(a) * 8, p.y + Math.sin(a) * 8);
        g.lineTo(p.x + Math.cos(a) * 17, p.y + Math.sin(a) * 17);
      }
      g.stroke();
    } else if (p.art === "dampf") {
      g.fillStyle = `rgba(225,222,212,${Math.min(0.3, p.leben * 0.3)})`;
      g.beginPath();
      g.arc(p.x, p.y, p.r + (1.3 - p.leben) * p.r * 2, 0, Math.PI * 2);
      g.fill();
    } else if (p.art === "tropfen") {
      p.vy += 700 * dt;
      g.fillStyle = "#9fd8ff";
      g.fillRect(p.x - 2, p.y, 4, 9);
    } else {
      g.globalAlpha = Math.min(1, p.leben * 2);
      g.strokeStyle = "#7dff9a";
      g.lineWidth = 5;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(p.x - 9, p.y);
      g.lineTo(p.x - 2, p.y + 8);
      g.lineTo(p.x + 11, p.y - 9);
      g.stroke();
      g.globalAlpha = 1;
      g.lineCap = "butt";
    }
  }
}

export function roboterStarten(flaeche, nr) {
  // Raum 1: Einzelbild-Roboter, von Harry abgenommen (25.12.)
  const probe = nr === 0;
  let raum = RAEUME[nr];
  if (probe) {
    // Nur Vorhandenes aus dem Raumbild, nichts dazugemalt (Harry 25.12.): Stuhlbein links, Stuhlbein rechts, Bettpfosten.
    // Hammerkopf im Bild trifft am Boden, 6 vor den Fuessen. Orte mit 0 Sekunden = Weg um den Tisch herum.
    // Kiste: am Regal genommen, unters Bett gestellt (leere ablage: nichts bleibt dazugemalt liegen).
    const hau = (x, y, blick) => O(x, y, blick, 4, { werk: "hammer" }), ueber = (blick) => O(47, 94, blick, 0);
    const nimm = O(75, 87, 1, 1, { nimmt: "kiste" }), stell = O(24, 89, -1, 1, { legt: "kiste" });
    raum = { ...raum, schaden: [], ablage: { kiste: [] }, leute: [["handwerker", [hau(30, 84, 1), ueber(1), hau(64, 88, -1), nimm, ueber(-1), stell]]] };
  }
  const c = document.createElement("canvas");
  c.width = c.height = G;
  c.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  flaeche.append(c);
  const g = c.getContext("2d"), teile = [], welt = neueWelt(raum), leute = neueRoboter(raum), bilder = {};
  for (const n of [...leute.map((r) => FIGUR[r.art].bild), "gebueckt", "lappen"]) (bilder[n] = new Image()).src = "bilder/bunker/roboter-" + (n > 0 ? "0" : "") + n + ".webp";
  if (probe) {
    bilder.probe = true;
    for (const n of ["gehen-1", "gehen-2", "gehen-3", "gehen-4", "gehen-5", "gehen-6", "tragen-1", "tragen-2", "tragen-3", "tragen-4", "tragen-5", "tragen-6", ...SCHLAG.map(([n]) => n)]) (bilder[n] = new Image()).src = "bilder/bunker/roboter-" + n + ".webp";
  }
  for (const n of ["kiste", "decke"]) (bilder[n] = new Image()).src = "bilder/bunker/" + n + ".webp";
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let vorher = 0, lief = false;
  const bild = (jetzt) => {
    if (c.isConnected) lief = true;
    else if (lief) return; // Raum geschlossen oder neu gezeichnet
    requestAnimationFrame(bild);
    if (!c.offsetParent || jetzt - vorher < (window.EFFEKTE === "aus" ? 80 : 33)) return; // Akku: bei „aus“ nur etwa 12 Bilder je Sekunde
    const dt = Math.min(0.1, (jetzt - vorher) / 1000 || 0), t = ruhig ? 0 : jetzt / 1000, leise = window.EFFEKTE === "aus";
    vorher = jetzt;
    g.clearRect(0, 0, G, G);
    if (!ruhig) {
      for (const r of leute) weiter(r, welt, dt);
      raumLeben(g, raum, t, dt, teile);
    }
    schaeden(g, raum, welt, t, ruhig || leise ? 0 : dt, teile);
    if (Object.values(bilder).some((b) => b !== true && (!b.complete || !b.width))) return;
    // Dinge im Raum und Roboter von hinten nach vorn
    const dinge = leute.map((r) => ({
      y: r.art === "flieger" ? 200 : r.y,
      mal: () => {
        const spitze = figur(g, r, t, bilder);
        if (r.zustand === "arbeit" && !ruhig) arbeitsEffekte(g, raum, r, t, dt, spitze, teile, leise);
        const s = r.plan[r.ort];
        if (r.zustand === "fertig" && !r.gemeldet && (s.heilt !== undefined || s.leck))
          teile.push({ art: "haken", x: spitze[0], y: spitze[1] - spitze[2] * 0.55, vx: 0, vy: -22, leben: 1.1 });
        r.gemeldet = r.zustand === "fertig";
      },
    }));
    for (const [art, n] of Object.entries(welt.stapel))
      raum.ablage[art].slice(0, n).forEach(([x, y]) => dinge.push({ y: art === "teller" || art === "akte" ? y + 16 : y, mal: () => ding(g, art, bilder.kiste, x * P, art === "kiste" ? y * P : y * P + 6, 8.5 * P) }));
    dinge.sort((a, b) => a.y - b.y).forEach((d) => d.mal());
    teilchen(g, teile, dt);
  };
  requestAnimationFrame(bild);
}
