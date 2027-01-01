// Nachtliste 22: Oberwelt des Bunkers. Läuft von selbst: Gegner des Zeitalters (klein) greifen von beiden Seiten an,
// der Geschützturm in der Mitte dreht sich zum Ziel und schießt (Harry 25.12.).
// Ausschnitte [x, Breite, Höhe] aus buehne/img/gegner3-zNN.webp: Fahrzeug und Flieger (die stehen dort in einem Stück), wie GD in buehne/index.html.
const G = [[[294,392,297],[690,262,241]],[[278,385,302],[667,313,220]],[[306,383,296],[693,320,191]],[[240,381,295],[625,256,217]],[[289,384,288],[677,304,239]],[[329,396,319],[729,318,201]],[[299,391,305],[694,307,177]],[[366,385,266],[755,318,201]],[[334,399,194],[737,291,233]],[[311,367,365],[682,329,348]],[[278,398,231],[680,306,220]],[[302,396,286],[702,306,225]]];
// Rohrspitze im Ausschnitt [quer, hoch] als Anteil: Fahrzeug, Flieger
const ROHR = [[[.21,.14],[.02,.79]],[[.02,.17],[.16,.9]],[[.16,.13],[.08,.81]],[[.01,.2],[.02,.89]],[[.02,.08],[.18,.91]],[[.08,.15],[.02,.89]],[[.23,.12],[.12,.75]],[[.09,.06],[.27,.92]],[[.13,.2],[.01,.86]],[[.45,.32],[.26,.79]],[[.04,.23],[.02,.8]],[[.04,.21],[.02,.93]]];
const zwei = (n) => String(n).padStart(2, "0");
// Mehr Gegner je Welle, je höher die Mech-Evo ist.
import { mauern } from "./mauer.js?v=220";
import { hintergrund } from "./hintergrund.js?v=220";
import { goldBeute } from "./bunker-beute.js?v=220";
export const wellenGroesse = (evo) => 5 + Math.min(12, Math.max(1, evo));
// Harry 27.12.: schneller schießen, mehr Action. Sekunden bis zur nächsten Salve
// Jede 2. Welle, ab der ersten, ist ein Raubzug (Harry 27.12., FRAGE-206): ein Dieb will ans Gold, der Turm holt ihn herunter. Nur Anzeige, kostet nichts.
export const istRaubzug = (welle) => welle % 2 === 1;
// Harry 27.12.: Gegner greifen aus der Ferne an, jeder dritte Angriff ist eine Rakete; auch der Turm feuert Raketen
export const angriffsArt = (nr, flieger) => (nr % 3 === 0 ? "rakete" : flieger ? "kugel" : "kanone");
export const raketenPause = (geschuetz) => 2.2 - 0.08 * geschuetz;
export const feuerPause = (geschuetz, schnell) => (0.36 - 0.015 * geschuetz) * schnell;

// Harry 25.12.: nur modern. Bilder 1-3 zeigen Holz und Armbrust, darum Stufe 1-12 auf Bild 4-12.
// Mitte je Zeitalter.
const MITTE_BIS = 12;
export const mitteBild = (za) => "bilder/bunker/oberwelt-mitte-z" + zwei(Math.min(MITTE_BIS, Math.max(1, za))) + ".webp";
// Harry 29.12.: Der Bunker selbst wird mit der Geschütz-Stufe besser. Neue Stufe: bunker-stufe-NN.webp ablegen und hier eintragen.
export const AUSBAU = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
// Fehlt ein Stufenbild, gilt das nächstkleinere; darunter null = der Bunker des Zeitalters
export const ausbauStufe = (stufe) => AUSBAU.findLast((s) => s <= stufe);
// Feste Waffen auf dem Bunkerbild (Bildpixel, 1280 breit), nur fürs Auge: links die Rohrwaffe mit dem Laufstück, das zurückstößt
// [x, y, Breite, Höhe], rechts die Rohre des Raketenwerfers (ab Stufe 5). Mit farbe schießt sie Strahlen. Neue Stufe: eine Zeile je Bild.
const WERFER = [[864, 294], [878, 293], [864, 312], [879, 312]], WERFER_STEIL = [[860, 288], [874, 287], [861, 308], [876, 305]];
const ZWILLING = { typ: "gatling", rohre: [[351, 311], [364, 323]], lauf: [346, 303, 56, 28] };
export const FEST = {
  3: { typ: "gatling", rohre: [[352, 320]], lauf: [348, 310, 54, 22], schuesse: 4, pause: 1.5, werfer: [] },
  4: { ...ZWILLING, schuesse: 6, pause: 1.4, werfer: [] },
  5: { ...ZWILLING, schuesse: 6, pause: 1.3, werfer: [[887, 262], [895, 285]] },
  6: { ...ZWILLING, schuesse: 8, pause: 1.3, werfer: WERFER },
  7: { typ: "gatling", rohre: [[355, 313]], lauf: [343, 298, 58, 32], schuesse: 12, pause: 1.2, werfer: WERFER },
  8: { typ: "schiene", farbe: "#8fb4ff", dick: 5, rohre: [[318, 316]], lauf: [309, 288, 80, 54], schuesse: 1, pause: 1.1, werfer: WERFER },
  9: { typ: "laser", farbe: "#4ce6ff", dick: 4, rohre: [[359, 319]], lauf: [347, 299, 40, 40], schuesse: 1, pause: 1, werfer: WERFER_STEIL },
  10: { typ: "laser", farbe: "#4ce6ff", dick: 6, rohre: [[346, 314]], lauf: [329, 286, 49, 56], schuesse: 1, pause: 1, werfer: WERFER_STEIL },
  11: { typ: "laser", farbe: "#4ce6ff", dick: 7, rohre: [[346, 314]], lauf: [329, 286, 49, 56], schuesse: 1, pause: 0.95, werfer: WERFER_STEIL },
  12: { typ: "laser", farbe: "#5fb8ff", dick: 5, rohre: [[343, 312]], lauf: [334, 296, 50, 28], schuesse: 1, pause: 0.9, werfer: WERFER },
};
export const ausbauBild = (stufe) => {
  const n = ausbauStufe(stufe);
  return n ? "bilder/bunker/bunker-stufe-" + zwei(n) + ".webp" : null;
};
export const wehrBild = (stufe) => Math.max(1, stufe);
// Schussart je Turm-Stufe (so sehen die Rohre auf den Bildern aus); "+r" = dazu eine Rakete
const ART = ["kugel", "kugel", "gatling", "kanone", "kanone", "gatling+r", "kanone+r", "schiene", "laser", "laser", "laser+r", "laser"]; // Harry 25.12.: Laser-Tuerme schiessen Strahlen, keine Kugeln
// Ein Eintrag je Rohr: [quer, laengs] zur Muendungsmitte (4-fach Bildpixel, aus lauf-000), bei Lasern dazu die Strahldicke (= Rohrdurchmesser).
// Mehrere Rohre feuern als Salve 1-2-3-4, leicht versetzt (Harry 25.12.).
export const ROHRE = {
  2: [[-27, 0], [32, 0]],
  7: [[-23, 0], [30, 0]],
  8: [[0, 0, 7]],
  9: [[-62, -29, 4], [-30, 0, 4], [9, -29, 4], [34, 0, 4]],
  10: [[0, 0, 10]],
  11: [[0, 0, 10], [54, -63, 3.5]],
  12: [[-40, -24, 4.5], [-17, 0, 4.5], [15, -24, 4.5], [38, 0, 4.5]],
};
// Jede Waffe hat ihre eigene Strahlfarbe, alle Rohre einer Waffe dieselbe (Harry 25.12.)
export const STRAHLFARBE = { 8: "#cfe9ff", 9: "#4ce6ff", 10: "#5dff7a", 11: "#b46bff", 12: "#ffd23f" };
export const VERSATZ = 0.06; // Sekunden zwischen zwei Rohren einer Salve
// Minigun-Laeufe drehen (Harry 25.12.): Drehbilder lauf-WWW-p0/p1/p2.webp, je 20 Grad weiter
export const DREHBILDER = [3, 6];
export const schussArt = (stufe) => ART[Math.min(12, Math.max(1, stufe)) - 1];
// Maße aus bilder/bunker/turm.json: Breite, Höhe, Drehpunkt, Mündung (Bildpixel), Maßstab, Kragenmitte
const TURM = [[150,72,53,43,149,22,1,53],[160,78,64,46,159,20,1,64],[155,81,54,48,154,29,1,54],[180,81,58,48,179,29,1,58],[172,93,58,55,171,39,1,58],[167,88,67,52,166,37,1,67],[182,87,75,52,181,35,1,75],[185,90,66,54,184,38,1,66],[171,91,63,54,170,32,1,63],[171,92,68,55,170,40,1,68],[179,107,74,64,178,53,1,74],[200,121,81,72,199,55,0.92,81]];
// Seite (-1 links, 1 rechts) und Neigung (positiv = nach unten) vom Drehpunkt zum Ziel; der Kragen begrenzt die Neigung
export const zielWinkel = (dx, dy) => ({ seite: dx < 0 ? -1 : 1, neigung: Math.max(-0.6, Math.min(0.6, Math.atan2(dy, Math.abs(dx) || 1))) });
const STRAHL = 0.26; // Sekunden: schiesst heraus, steht, laeuft zum Ziel hin aus
const LADEN = 0.09; // Glut an der Muendung, bevor der Strahl kommt
const typ0 = (art) => art.replace("+r", "");
const DREHKRANZ = 141; // Unterkante des Turms in der 640x360-Fläche, Kragenmitte auf x = 320

// Turm aus Einzelteilen (Harry 25.12.: Sockel steht, das Geschuetz dreht sich auf der Platte und nur es geht hoch und runter).
// Masse: bilder/bunker/turm-NN-teile/*.json, Bilder 4-fach.
const DREH = [416, 309];
// Muendung je Ansicht und Stufe (aus den JSON-Dateien). Neue Stufe: Ordner turm-NN-teile + eine Zeile hier.
// Alle 12 Stufen abgenommen (Harry 25.12.).
export const TEILE = {
  1: { "000": [795, 309], "022": [802, 368], "045": [722, 434], "068": [627, 455], "090": [416, 486], "112": [205, 455], "135": [110, 434], "158": [30, 368], "180": [37, 309] },
  2: { "000": [794, 309], "022": [753, 391], "045": [712, 447], "068": [603, 456], "090": [416, 423], "112": [229, 456], "135": [120, 447], "158": [79, 391], "180": [38, 309] },
  3: { "000": [797, 309], "022": [795, 368], "045": [747, 437], "068": [670, 474], "090": [415, 441], "112": [162, 474], "135": [85, 437], "158": [37, 368], "180": [35, 309] },
  4: { "000": [795, 309], "022": [736, 373], "045": [708, 425], "068": [626, 465], "090": [416, 497], "112": [206, 465], "135": [124, 425], "158": [96, 373], "180": [37, 309] },
  5: { "000": [795, 309], "022": [735, 380], "045": [687, 435], "068": [604, 449], "090": [415, 476], "112": [228, 449], "135": [145, 435], "158": [97, 380], "180": [37, 309] },
  6: { "000": [793, 309], "022": [782, 399], "045": [754, 461], "068": [669, 485], "090": [416, 461], "112": [163, 485], "135": [78, 461], "158": [50, 399], "180": [39, 309] },
  8: { "000": [795, 309], "022": [767, 403], "045": [738, 443], "068": [636, 480], "090": [416, 462], "112": [196, 480], "135": [94, 443], "158": [65, 403], "180": [37, 309] },
  9: { "000": [797, 309], "022": [755, 374], "045": [727, 415], "068": [633, 451], "090": [416, 436], "112": [199, 451], "135": [105, 415], "158": [77, 374], "180": [35, 309] },
  10: { "000": [793, 309], "022": [700, 377], "045": [672, 413], "068": [626, 427], "090": [414, 455], "112": [206, 427], "135": [160, 413], "158": [132, 377], "180": [39, 309] },
  11: { "000": [796, 309], "022": [683, 386], "045": [657, 423], "068": [621, 456], "090": [417, 428], "112": [211, 456], "135": [175, 423], "158": [149, 386], "180": [36, 309] },
  7: { "000": [796, 309], "022": [685, 378], "045": [671, 418], "068": [607, 451], "090": [416, 452], "112": [225, 451], "135": [161, 418], "158": [147, 378], "180": [36, 309] },
  12: { "000": [793, 309], "022": [741, 397], "045": [704, 424], "068": [626, 457], "090": [416, 437], "112": [206, 457], "135": [128, 424], "158": [91, 397], "180": [39, 309] },
};
const WINKEL = Object.keys(TEILE[1]).sort(); // 9 Ansichten in 22,5-Grad-Schritten
export const ansicht = (gier) => WINKEL[Math.round(Math.min(180, Math.max(0, gier)) / 22.5)];
// Drehen auf der Platte als gedaempfte Feder: faehrt weich an und bremst weich ab (gier in Grad, 0 = rechts, 180 = links)
export function dreheZu(turm, ziel, dt) {
  for (; dt > 1e-9; dt -= 1 / 60) {
    const h = Math.min(1 / 60, dt);
    turm.gv += ((ziel - turm.gier) * 36 - turm.gv * 12) * h; // ca. 0,6 s fuer eine halbe Drehung
    turm.gier += turm.gv * h;
  }
}
const bilder = {};
const bild = (src) => bilder[src] || (bilder[src] = Object.assign(new Image(), { src }));
const sanft = (ist, soll, dt, tempo) => ist + (soll - ist) * Math.min(1, dt * tempo);

export function oberwelt(canvas, werte) {
  const c = canvas.getContext("2d"), BODEN = 300;
  let gegner = [], schuesse = [], salve = [], blitze = [], funken = [], rauch = [], raketeIn = 1, offen = 0, pause = 0, takt = 0, feuer = 0, alt = 0, laeuft = false, nr = 0;
  const turm = { seite: 1, neigung: 0, ruck: 0, ziel: null, gier: 0, gv: 0, dreh: 0, tempo: 0, rohr: 0 };
  const stufe = (w) => Math.min(12, wehrBild(w.geschuetz));
  const einzeln = (w) => !!TEILE[stufe(w)]; // Harry 25.12.: alle 12 Stufen abgenommen
  const drehpunkt = (w) => {
    if (einzeln(w)) return [320, DREHKRANZ - (500 - DREH[1]) / 4];
    const [, h, px, py, , , mal, mitteX] = TURM[stufe(w) - 1];
    return [320 + (px - mitteX) * mal * turm.seite, DREHKRANZ - (h - py) * mal];
  };
  const umgebung = hintergrund();
  const fest = { schuss: 0.5, rakete: 1.5, ruck: 0 };
  let wall = null; // Mauer nur in der Probe (werte().mauerStufe)
  let raub = null, wellen = 0; // sichtbarer Überfall: { betrag, text, titel, t, dieb }
  const beute = goldBeute(c, bild, BODEN);
  const muendung = (w, [quer, laengs] = [0, 0]) => {
    if (einzeln(w)) {
      const [x, y] = drehpunkt(w), l = (TEILE[stufe(w)]["000"][0] - DREH[0] + laengs) / 4 - turm.ruck, n = turm.neigung;
      return [x + (l * Math.cos(n) - (quer / 4) * Math.sin(n)) * turm.seite, y + l * Math.sin(n) + (quer / 4) * Math.cos(n)];
    }
    const [, , px, py, mx, my, mal] = TURM[stufe(w) - 1], [x, y] = drehpunkt(w), n = turm.neigung;
    const dx = (mx - px - turm.ruck) * mal, dy = (my - py) * mal;
    return [x + (dx * Math.cos(n) - dy * Math.sin(n)) * turm.seite, y + dx * Math.sin(n) + dy * Math.cos(n)];
  };
  const mitte = (g) => [g.x, g.dieb ? g.y - 25 : BODEN - (g.art ? 108 : 32)];
  const mass = (g, za) => {
    const [x, b, h] = G[za - 1][g.art], hoch = g.art ? 50 : 62;
    return { x, b, h, hoch, breit: (hoch * b) / h };
  };
  // Ein Schuss auf die Mauerfront oder, ohne Mauer, auf den Bunker; Flieger kommen von oben
  function angriff(g, w) {
    const typ = g.rest > 0 ? "kugel" : angriffsArt(++g.nr, g.art), { hoch, breit } = mass(g, w.za), [quer, hoehe] = ROHR[w.za - 1][g.art];
    if (typ === "kugel") g.rest = g.rest > 0 ? g.rest - 1 : 2; // Feuerstoß aus drei Schüssen
    g.lad = typ === "kugel" && g.rest > 0 ? 0.1 : 1.3 + Math.random() * 1.2;
    const oben = BODEN - (g.art ? 95 : 0) - hoch, dach = typ === "rakete" && !g.art; // Fahrzeuge starten Raketen vom Dach
    const x = dach ? g.x : g.x + g.seite * (quer - 0.5) * breit, y = oben + (dach ? 0 : hoehe * hoch);
    if (typ !== "kugel" || g.rest === 2) g.zu = [320 + g.seite * (50 + Math.random() * 140), w.mauerStufe ? 254 + Math.random() * 28 : 200 + Math.random() * 60];
    g.stoss = typ === "kugel" ? 1.5 : 5;
    blitze.push({ x, y, t: 0, r: typ === "kugel" ? 7 : 13, farbe: "#ff7a3c" });
    schuesse.push({ typ, feind: true, seite: g.seite, zu: g.zu, x, y, v: typ === "rakete" ? 50 : typ === "kanone" ? 330 : 420, rx: -g.seite * 40, ry: dach ? -170 : 0 });
  }
  // Überfall, der wirklich passiert ist (Offline-Rechnung): Flieger holt Gold aus dem Bunker oder wird abgeschossen
  function raubSchritt(dt, w) {
    raub.t += dt;
    if (raub.t > 1.6 && !raub.dieb) gegner.push((raub.dieb = { art: 1, dieb: true, seite: 1, x: 700, y: 90, halt: 0, leben: 5, tot: 0, hieb: 0, sicher: raub.betrag < 0 }));
    const g = raub.dieb;
    if (g && !g.tot) {
      const holt = !g.beute, abwehr = raub.betrag > 0, zx = abwehr ? 520 : holt ? 372 : -90, zy = abwehr ? 110 : holt ? 205 : 70, dx = zx - g.x, dy = zy - g.y, d = Math.hypot(dx, dy), k = Math.min(d, Math.max(30, Math.min(holt ? 170 : 210, d * 2)) * dt);
      if (d > 3) (g.x += (dx / d) * k), (g.y += (dy / d) * k);
      else if (holt && !abwehr && (g.greift = (g.greift || 0) + dt) > 0.7) (g.beute = true), spritzen(g.x, g.y, "#ffd23f", 14);
      else if (!holt) g.tot = 1;
      if (abwehr && raub.t > 2.6) (turm.ziel = g), (g.leben = Math.min(g.leben, 1.5)); // der Turm holt den Dieb herunter
    }
    if (raub.t > 9) (raub = null), (pause = 0.9);
  }
  function raubMalen() {
    const g = raub.dieb, u = raub.t;
    if (g && g.beute && !g.tot) for (const [x, y] of [[-9, 6], [0, 9], [9, 6], [-4, 1], [5, 1]]) beute.muenze(g.x + x, g.y + y, 9, u + x);
    c.save();
    c.textAlign = "center";
    c.lineJoin = "round";
    const schreiben = (text, y, gross, farbe, deck) => {
      (c.globalAlpha = Math.max(0, Math.min(1, deck))), (c.font = "700 " + gross + "px Rajdhani, Inter, sans-serif");
      (c.lineWidth = 6), (c.strokeStyle = "#1a0b06"), c.strokeText(text, 320, y), (c.fillStyle = farbe), c.fillText(text, 320, y);
    };
    if (u < 2.4) schreiben(raub.titel || "ÜBERFALL!", 52, 40, "#ff6a4d", Math.min(u * 5, (2.4 - u) * 3));
    if (u < 2.4 && raub.betrag > 0) schreiben("Dein Geschütz wehrt das ab", 92, 26, "#ffe27a", Math.min(u * 5, (2.4 - u) * 3));
    if (u > 5) schreiben(raub.text, 52, 28, raub.betrag < 0 ? "#ff8a6a" : "#ffe27a", Math.min((u - 5) * 4, (9 - u) * 2));
    c.restore();
  }
  function schritt(dt, w) {
    if (!raub && !offen && !gegner.length && (pause -= dt) <= 0) {
      (offen = wellenGroesse(w.evo)), (pause = 0.9);
      if (istRaubzug(++wellen)) raub = { betrag: 1, text: "Raubzug abgewehrt!", titel: "RAUBZUG!", t: 0, dieb: null };
    }
    if (raub) raubSchritt(dt, w);
    beute.schritt(dt, w.drohne || 0);
    if (offen && (takt -= dt) <= 0) {
      const seite = nr++ % 2 ? -1 : 1;
      // Steht eine feste Rohrwaffe da, kommt von links immer wieder ein Flieger, sonst hätte sie oft kein Ziel
      const fehlt = seite < 0 && FEST[ausbauStufe(stufe(w))] && !gegner.some((g) => g.seite < 0 && g.art && !g.tot && !g.dieb);
      const art = fehlt || Math.random() < 0.3 ? 1 : 0;
      offen--, (takt = 0.32);
      // ganz von außen; bleibt am Rand stehen und schießt von dort (die Mauer reicht 210 weit)
      gegner.push({ art, seite, x: 320 + seite * 390, halt: 320 + seite * (art ? 236 + Math.random() * 50 : 266 + Math.random() * 24), leben: (2 + Math.random() * 2) * (w.mauerStufe ? 5 : 1), tot: 0, nr: Math.floor(Math.random() * 3), rest: 0, lad: Math.random() * 0.8, stoss: 0 });
    }
    if (w.mauerStufe) {
      wall ??= mauern(c, bild, BODEN);
      wall.schritt(dt, w.mauerStufe);
    }
    for (const g of gegner) {
      if (g.dieb && !g.tot) continue; // fliegt eigene Bahn, siehe raubSchritt
      g.stoss = sanft(g.stoss || 0, 0, dt, 8);
      if (!g.tot && !g.dieb && Math.abs(g.x - g.halt) < 6 && (g.lad -= dt) <= 0) angriff(g, w);
      if (g.tot) g.tot += dt;
      else g.x += Math.sign(g.halt - g.x) * Math.min(Math.abs(g.halt - g.x), Math.max(12, Math.min(75 + 25 * g.art, Math.abs(g.halt - g.x) * 1.6)) * dt); // bremst weich ab
    }
    // Ziel halten, bis es stirbt: so schwenkt der Turm nicht dauernd hin und her
    if (!turm.ziel || turm.ziel.tot || !gegner.includes(turm.ziel)) turm.ziel = gegner.filter((g) => !g.tot && !g.sicher && Math.abs(g.x - 320) < 300).sort((a, b) => Math.abs(a.x - 320) - Math.abs(b.x - 320))[0] || null;
    const art = schussArt(stufe(w)), z = turm.ziel;
    turm.ruck = sanft(turm.ruck, 0, dt, 9);
    turm.tempo = sanft(turm.tempo, z ? 420 : 0, dt, z ? 8 : 2.5); // Walze laeuft an und trudelt aus
    turm.dreh = (turm.dreh + turm.tempo * dt) % 100000;
    if (z) {
      const [px, py] = drehpunkt(w), [zx, zy] = mitte(z), soll = zielWinkel(zx - px, zy - py);
      let dreht = false;
      if (einzeln(w)) {
        const gier = soll.seite > 0 ? 0 : 180;
        dreheZu(turm, gier, dt);
        dreht = Math.abs(turm.gier - gier) > 6;
        turm.seite = turm.gier < 90 ? 1 : -1;
      } else turm.seite = sanft(turm.seite, soll.seite, dt, 9);
      if (einzeln(w)) soll.neigung = Math.min(0.42, soll.neigung); // Rohr nicht ins Dach tauchen
      turm.neigung = sanft(turm.neigung, dreht ? 0 : soll.neigung, dt, 7); // beim Drehen liegt das Rohr waagerecht
      if ((feuer -= dt) <= 0 && !dreht && Math.abs(turm.seite - soll.seite) < 0.12 && Math.abs(turm.neigung - soll.neigung) < 0.12) {
        const schnell = art.startsWith("gatling") ? 0.45 : art.startsWith("kanone") || art.startsWith("plasma") ? 1.35 : 1;
        feuer = feuerPause(w.geschuetz, schnell);
        const rohre = (einzeln(w) && ROHRE[stufe(w)]) || [[0, 0]];
        const laser = /laser|schiene/.test(art);
        const kraft = (0.8 + w.geschuetz * 0.12) * schnell; // öfter, dafür je Schuss etwas schwächer
        feuer = Math.max(feuer, rohre.length * VERSATZ + (laser ? LADEN + 0.16 : 0.08)); // Pause nach der Salve
        rohre.forEach((rohr, i) => salve.push({ rohr, i, n: rohre.length, warte: i * VERSATZ + (laser ? LADEN : 0), ziel: z, kraft: kraft / rohre.length, typ: art.replace("+r", ""), laser }));
      }
    } else turm.neigung = sanft(turm.neigung, 0, dt, 3);
    // Raketen des Turms: steigen aus dem Dach, jede sucht sich einen Gegner
    const ziele = gegner.filter((g) => !g.tot && !g.dieb && Math.abs(g.x - 320) < 320);
    if ((raketeIn -= dt) <= 0 && ziele.length) {
      raketeIn = raketenPause(w.geschuetz);
      for (let i = art.endsWith("+r") ? 3 : 2; i--; ) salve.push({ typ: "rakete", warte: i * 0.14, dx: i * 12 - 8, ziel: ziele[Math.floor(Math.random() * ziele.length)], kraft: 1.2 + w.geschuetz * 0.12 });
    }
    festSchritt(dt, FEST[ausbauStufe(stufe(w))]);
    for (const a of salve) {
      if ((a.warte -= dt) > 0) continue;
      if (a.typ === "rakete") {
        const [px, py] = drehpunkt(w), [x, y] = a.von || [px + a.dx, py - 16];
        blitze.push({ x, y, t: 0, r: 13 });
        schuesse.push({ typ: "rakete", x, y, ziel: a.ziel, kraft: a.kraft, v: 60, rx: a.von ? 170 : Math.sign(a.ziel.x - 320) * 50 + a.dx * 3, ry: a.von ? -110 : -190 });
        continue;
      }
      const [x, y] = a.von || muendung(w, a.rohr), farbe = a.farbe || STRAHLFARBE[stufe(w)] || "#4ce6ff", dick = a.dick || a.rohr?.[2] || 6;
      (a.von ? fest : turm).ruck = a.typ === "gatling" ? 5 : a.typ === "kanone" ? 16 : 11; // jeder Schuss der Salve stoesst einzeln zurueck
      if (a.laser) {
        const [zx, zy] = mitte(a.ziel);
        schuesse.push({ typ: a.typ, x, y, zx, zy: zy + (a.i - (a.n - 1) / 2) * 9, t: 0, farbe, dick }); // am Ziel leicht versetzt, damit man jeden Strahl sieht
        blitze.push({ x, y, t: 0, r: dick + 2, farbe });
        spritzen(zx, schuesse.at(-1).zy, farbe, 7 + dick);
        treffer(a.ziel, a.kraft);
      } else {
        blitze.push({ x, y, t: 0, r: a.typ === "kanone" ? 16 : 10, blau: a.typ === "plasma" });
        schuesse.push({ typ: a.typ, x, y, ziel: a.ziel, kraft: a.kraft, v: a.typ === "plasma" ? 330 : a.typ === "kanone" ? 430 : 620 });
      }
    }
    salve = salve.filter((a) => a.warte > 0);
    for (const s of schuesse) {
      if (s.t !== undefined) {
        s.weg = (s.t += dt) > STRAHL;
        continue;
      }
      const [zx, zy] = s.feind ? s.zu : mitte(s.ziel), dx = zx - s.x, dy = zy - s.y, d = Math.hypot(dx, dy) || 1;
      if (s.typ === "rakete") {
        // steigt erst, kippt dann ins Ziel und wird schneller
        s.v = Math.min(520, s.v + 520 * dt);
        s.rx = sanft(s.rx, (dx / d) * s.v, dt, 5);
        s.ry = sanft(s.ry, (dy / d) * s.v, dt, 5);
        if (rauch.length < 120) rauch.push({ x: s.x + Math.random() * 4 - 2, y: s.y + Math.random() * 4 - 2, t: Math.random() * 0.12 });
      } else (s.rx = (dx / d) * s.v), (s.ry = (dy / d) * s.v);
      if (d <= Math.max(14, Math.hypot(s.rx, s.ry) * dt)) {
        s.weg = true;
        blitze.push({ x: zx, y: zy, t: 0, r: s.typ === "kanone" || s.typ === "rakete" ? 24 : 9, blau: s.typ === "plasma" });
        spritzen(zx, zy, s.typ === "plasma" ? "#5adcff" : "#ffb84a", s.typ === "kanone" || s.typ === "rakete" ? 16 : 7);
        if (!s.feind) treffer(s.ziel, s.kraft);
        else if (s.typ !== "kugel" && w.mauerStufe) wall.treffer(s.seite, BODEN - zy, zx);
      } else (s.x += s.rx * dt), (s.y += s.ry * dt);
    }
    schuesse = schuesse.filter((s) => !s.weg);
    for (const r of rauch) (r.t += dt), (r.y -= 10 * dt);
    rauch = rauch.filter((r) => r.t < 0.55);
    for (const b of blitze) b.t += dt;
    blitze = blitze.filter((b) => b.t < 0.18);
    for (const p of funken) (p.t += dt), (p.vy += 420 * dt), (p.x += p.vx * dt), (p.y += p.vy * dt);
    funken = funken.filter((p) => p.t < p.ende);
    gegner = gegner.filter((g) => g.tot < 0.35);
  }
  // Feste Waffen: stehen still, darum schießt das Rohr nur auf Flieger von links und der Werfer nur nach rechts. Kraft 0 = kein Schaden.
  function festSchritt(dt, f) {
    fest.ruck = sanft(fest.ruck, 0, dt, 9);
    if (!f) return;
    const ziel = (seite, art) => gegner.filter((g) => !g.tot && !g.dieb && g.seite === seite && g.x > 0 && g.x < 640 && (g.art || !art));
    const [flieger] = ziel(-1, 1), rechts = ziel(1, 0), halb = ([x, y]) => [x / 2, y / 2];
    if ((fest.schuss -= dt) <= 0 && flieger) {
      fest.schuss = f.pause;
      const laser = !!f.farbe;
      for (let i = 0; i < f.schuesse; i++) salve.push({ typ: f.typ, laser, von: halb(f.rohre[i % f.rohre.length]), farbe: f.farbe, dick: f.dick, i: 0, n: 1, warte: laser ? LADEN : i * 0.07, ziel: flieger, kraft: 0 });
    }
    if ((fest.rakete -= dt) <= 0 && rechts.length) {
      fest.rakete = 3.2;
      f.werfer.forEach((rohr, i) => salve.push({ typ: "rakete", von: halb(rohr), warte: i * 0.13, ziel: rechts[i % rechts.length], kraft: 0 }));
    }
  }
  // Ausgebauter Bunker; das Laufstück rutscht beim Schuss hinter das Gehäuse
  function bunkerMalen(img, f) {
    if (!f || fest.ruck < 0.3) return c.drawImage(img, 0, 0, 640, 360);
    const [x, y, b, h] = f.lauf, mal = img.naturalWidth / 1280;
    c.drawImage(img, x * mal, y * mal, b * mal, h * mal, x / 2 + fest.ruck * 0.35, y / 2, b / 2, h / 2);
    c.save();
    c.beginPath(), c.rect(0, 0, 640, 360), c.rect(x / 2, y / 2, b / 2, h / 2), c.clip("evenodd");
    c.drawImage(img, 0, 0, 640, 360);
    c.restore();
  }
  // Funken am Einschlag
  function spritzen(x, y, farbe, n) {
    for (let i = 0; i < n && funken.length < 90; i++) {
      const w = Math.random() * 6.28, v = 60 + Math.random() * 180;
      funken.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 80, t: 0, ende: 0.2 + Math.random() * 0.3, farbe });
    }
  }
  // weicher Lichtfleck: weisser Kern, farbiger Rand, laeuft ins Nichts aus
  function glut(x, y, radius, farbe, deck) {
    if (radius <= 0 || deck <= 0) return;
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.25, farbe);
    g.addColorStop(1, farbe + "00");
    (c.globalAlpha = Math.min(1, deck)), (c.fillStyle = g);
    c.beginPath(), c.arc(x, y, radius, 0, 6.29), c.fill();
  }
  function raketeMalen(s, t) {
    c.save();
    c.translate(s.x, s.y);
    c.rotate(Math.atan2(s.ry, s.rx));
    const flamme = 10 + Math.sin(t / 18 + s.x) * 3;
    for (const [farbe, l, b] of [["#ff8a2a", flamme, 3], ["#fff0b0", flamme * 0.5, 1.6]]) (c.fillStyle = farbe), c.beginPath(), c.moveTo(-7, -b), c.lineTo(-7 - l, 0), c.lineTo(-7, b), c.fill();
    (c.fillStyle = s.feind ? "#5a4a48" : "#dfe6ea"), c.fillRect(-7, -2.5, 12, 5);
    (c.fillStyle = s.feind ? "#e0402c" : "#2f9fd6"), c.beginPath(), c.moveTo(5, -2.5), c.lineTo(10, 0), c.lineTo(5, 2.5), c.fill();
    c.beginPath(), c.moveTo(-7, -2.5), c.lineTo(-10, -5.5), c.lineTo(-3, -2.5), c.moveTo(-7, 2.5), c.lineTo(-10, 5.5), c.lineTo(-3, 2.5), c.fill();
    c.restore();
  }
  function strahlMalen(s) {
    const u = s.t / STRAHL, kopf = Math.min(1, u / 0.18), schwanz = Math.max(0, (u - 0.5) / 0.5), voll = 1 - schwanz * schwanz;
    const punkt = (p) => [s.x + (s.zx - s.x) * p, s.y + (s.zy - s.y) * p], [ax, ay] = punkt(schwanz * 0.85), [bx, by] = punkt(kopf);
    const flimmer = 1 + 0.12 * Math.sin(s.t * 90);
    for (const [mal, farbe, deck] of [[4, s.farbe, 0.1], [2.2, s.farbe, 0.28], [1.1, s.farbe, 0.9], [0.45, "#fff", 1]]) {
      (c.lineWidth = s.dick * mal * voll * flimmer), (c.strokeStyle = farbe), (c.globalAlpha = deck * Math.min(1, voll * 1.6));
      c.beginPath(), c.moveTo(ax, ay), c.lineTo(bx, by), c.stroke();
    }
    for (let i = 0; i < 5; i++) { // Lichtperlen, die den Strahl entlanglaufen
      const [px, py] = punkt(Math.min(kopf, (i / 5 + s.t * 5) % 1));
      glut(px, py, s.dick * 1.1 * voll, s.farbe, 0.8 * voll);
    }
    glut(s.x, s.y, s.dick * 4.5 * (1 - u), s.farbe, 1 - u); // Muendungsblitz
    if (u < 0.45) { // Blitzstern an der Muendung
      const l = s.dick * 5 * (1 - u / 0.45);
      (c.strokeStyle = "#fff"), (c.lineWidth = 1.5), (c.globalAlpha = 1 - u / 0.45);
      for (const [dx, dy] of [[1, 0], [0, 1], [0.6, 0.6], [0.6, -0.6]]) c.beginPath(), c.moveTo(s.x - dx * l, s.y - dy * l), c.lineTo(s.x + dx * l, s.y + dy * l), c.stroke();
    }
    if (kopf === 1) { // Einschlag: Glut und Ring
      glut(s.zx, s.zy, s.dick * 3.5 * voll * flimmer, s.farbe, voll);
      (c.strokeStyle = s.farbe), (c.lineWidth = 2 * (1 - u)), (c.globalAlpha = 1 - u);
      c.beginPath(), c.arc(s.zx, s.zy, s.dick * (1 + u * 5), 0, 6.29), c.stroke();
    }
  }
  function treffer(g, kraft) {
    g.blitz = 0.12;
    if (g.tot || g.sicher || (g.leben -= kraft) > 0) return;
    g.tot = 0.001;
    beute.fallen(...mitte(g), g.dieb ? 9 : 2 + Math.floor(Math.random() * 2));
  }
  function teileMalen(n) {
    const v = ansicht(turm.gier), teil = (name) => bild("bilder/bunker/turm-" + zwei(n) + "-teile/" + name + ".webp");
    const phasen = DREHBILDER.includes(n) ? ["-p0", "-p1", "-p2"] : [""]; // hoechstens 21 Bilder je Sekunde
    const stueck = [teil("sockel"), teil("lafette-" + v), teil("geschuetz-" + v), teil("lauf-" + v + phasen[Math.floor(turm.dreh / 20) % phasen.length])];
    for (const k of WINKEL) teil("lafette-" + k), teil("geschuetz-" + k), phasen.forEach((p) => teil("lauf-" + k + p)); // alle Ansichten vorab, sonst fehlt der Turm kurz beim ersten Drehen
    if (stueck.some((i) => !i.complete || !i.naturalWidth)) return;
    const [sockel, lafette, geschuetz, lauf] = stueck, [mx, my] = TEILE[n][v];
    const lang = Math.hypot(mx - DREH[0], my - DREH[1]), zurueck = (turm.ruck * 4) / lang; // Rueckstoss: nur der Lauf, zur Drehachse hin
    // Neigen: Geschuetz und Lauf um den Zapfen; links gespiegelt, von vorn nur ein paar Pixel schieben
    const rohr = (img, x, y) => {
      c.save();
      c.translate(DREH[0], DREH[1] + (v === "090" ? turm.neigung * 30 : 0));
      if (v !== "090") c.rotate(turm.neigung * (v > "090" ? -1 : 1));
      c.drawImage(img, x - DREH[0], y - DREH[1]);
      c.restore();
    };
    c.save();
    c.translate(320, DREHKRANZ);
    c.scale(0.25, 0.25);
    c.translate(-DREH[0], -500);
    c.drawImage(sockel, 0, 0);
    c.drawImage(lafette, 0, 0);
    const rueck = () => rohr(lauf, (DREH[0] - mx) * zurueck, (DREH[1] - my) * zurueck);
    if (v === "000" || v === "180") rueck(), rohr(geschuetz, 0, 0);
    else rohr(geschuetz, 0, 0), rueck();
    c.restore();
  }
  function turmMalen(w) {
    if (einzeln(w)) return teileMalen(stufe(w));
    const n = stufe(w), [b, h, px, py, , , mal, mitteX] = TURM[n - 1], img = bild("bilder/bunker/turm-" + zwei(n) + ".webp");
    if (!img.complete || !img.naturalWidth) return;
    const kragen = Math.round(h * 0.78);
    const breit = Math.abs(turm.seite) < 0.15 ? 0.15 * Math.sign(turm.seite || 1) : turm.seite; // beim Umdrehen nie ganz flach
    c.save();
    c.translate(320, DREHKRANZ);
    c.scale(breit * mal, mal); // gespiegelt um die Kragenmitte
    // Drehkragen (untere 22 %) steht still
    c.drawImage(img, 0, kragen, b, h - kragen, -mitteX, kragen - h, b, h - kragen);
    c.translate(px - mitteX, py - h);
    c.rotate(turm.neigung);
    c.drawImage(img, 0, 0, b, kragen + 2, -px - turm.ruck, -py, b, kragen + 2);
    c.restore();
  }
  function malen(w, t) {
    const grund = bild(mitteBild(w.za));
    c.clearRect(0, 0, 640, 360);
    if (grund.complete && grund.naturalWidth) c.drawImage(window.EFFEKTE === "aus" ? grund : umgebung(grund, Math.min(MITTE_BIS, w.za), t / 1000), 0, 0, 640, 360);
    const ausbau = ausbauBild(stufe(w)), img = ausbau && bild(ausbau);
    const bunker = img && img.complete && img.naturalWidth && (() => bunkerMalen(img, FEST[ausbauStufe(stufe(w))]));
    if (w.mauerStufe && wall) wall.hinten(grund, bunker);
    else if (bunker) bunker();
    turmMalen(w);
    if (w.mauerStufe && wall) wall.malen();
    const blatt = bild("buehne/img/gegner3-z" + zwei(w.za) + ".webp");
    for (const g of gegner) {
      const { x, b, h, hoch, breit } = mass(g, w.za), faehrt = g.dieb || Math.abs(g.halt - g.x) > 1;
      // Flieger schweben deutlich höher, Fahrzeuge rumpeln nur beim Fahren
      const huepf = g.dieb ? BODEN - g.y + (g.tot ? -g.tot * 90 : Math.sin(t / 200) * 3) : g.tot ? -g.tot * 60 : g.art ? 95 + Math.sin(t / 260 + g.halt) * 7 : faehrt ? Math.abs(Math.sin(t / 90 + g.x / 12)) * 2 : 0;
      g.blitz = Math.max(0, (g.blitz || 0) - 0.05);
      c.save();
      c.globalAlpha = g.tot ? Math.max(0, 1 - g.tot / 0.35) : 1;
      c.translate(g.x + g.seite * (g.blitz * 30 + (g.stoss || 0)), BODEN - huepf);
      if (g.seite < 0 && !g.dieb) c.scale(-1, 1); // Bild schaut nach links: links kommende spiegeln
      if (blatt.complete && blatt.naturalWidth) c.drawImage(blatt, x, 0, b, h, -breit / 2, -hoch, breit, hoch);
      c.restore();
    }
    if (w.mauerStufe && wall) wall.funken();
    beute.malen(t);
    if (raub) raubMalen();
    c.save();
    c.lineCap = "round";
    c.fillStyle = "#cfd3d6";
    for (const r of rauch) (c.globalAlpha = 0.26 * (1 - r.t / 0.55)), c.beginPath(), c.arc(r.x, r.y, 2.5 + r.t * 13, 0, 6.29), c.fill();
    c.globalAlpha = 1;
    for (const s of schuesse) {
      if (s.t !== undefined) {
        c.globalCompositeOperation = "lighter";
        strahlMalen(s);
        (c.globalAlpha = 1), (c.globalCompositeOperation = "source-over");
        continue;
      }
      if (s.typ === "rakete") {
        raketeMalen(s, t);
        continue;
      }
      const d = Math.hypot(s.rx || 1, s.ry || 0), lang = s.typ === "kanone" ? 8 : 14;
      c.strokeStyle = s.typ === "plasma" ? "#5fe0ff" : s.feind ? "#ff8a4a" : "#ffd66b";
      c.lineWidth = s.typ === "plasma" ? 10 : s.typ === "kanone" ? 7 : 3;
      c.beginPath(), c.moveTo(s.x, s.y), c.lineTo(s.x - ((s.rx || 0) / d) * (s.typ === "plasma" ? 1 : lang), s.y - ((s.ry || 0) / d) * (s.typ === "plasma" ? 1 : lang)), c.stroke();
    }
    c.globalCompositeOperation = "lighter";
    for (const b of blitze) {
      const u = b.t / 0.18;
      glut(b.x, b.y, b.r * (1 + u * 1.2), b.farbe || (b.blau ? "#5adcff" : "#ffbe50"), 1 - u);
    }
    for (const p of funken) { // Funken als kurze Striche
      (c.strokeStyle = p.farbe), (c.lineWidth = 2.2), (c.globalAlpha = 1 - p.t / p.ende);
      c.beginPath(), c.moveTo(p.x, p.y), c.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03), c.stroke();
    }
    for (const a of salve) if (a.laser && a.warte < LADEN) { // Glut sammelt sich an jeder Muendung
      const [x, y] = a.von || muendung(werte(), a.rohr), v = 1 - a.warte / LADEN;
      glut(x, y, (a.dick || a.rohr?.[2] || 6) * 2.5 * v, a.farbe || STRAHLFARBE[stufe(werte())] || "#4ce6ff", v);
    }
    c.globalAlpha = 1;
    c.restore();
  }
  // Weggescrollt (ein Raum ist offen): anhalten, beim Zurückscrollen weiter. Der letzte Eintrag zählt.
  let imBild = true;
  if (globalThis.IntersectionObserver)
    new IntersectionObserver((e) => {
      imBild = e.at(-1).isIntersecting;
      if (imBild && !laeuft) (laeuft = true), requestAnimationFrame(bildlauf);
    }).observe(canvas);
  function bildlauf(t) {
    // Akku: nur solange sichtbar, etwa 25 Bilder je Sekunde; bei Effekte „aus“ ein Standbild.
    if (!imBild || !canvas.offsetParent || document.hidden) return void (laeuft = false);
    if (window.EFFEKTE !== "aus") requestAnimationFrame(bildlauf);
    else laeuft = false;
    const w = werte();
    if (t - alt < (einzeln(w) ? 15 : 39)) return; // Turm aus Teilen: volle Bildrate, sonst ruckelt das Drehen
    const dt = Math.min(0.1, (t - alt) / 1000);
    alt = t;
    if (window.EFFEKTE !== "aus") schritt(dt, w);
    malen(w, t);
  }
  return (ueberfall) => {
    // ueberfall = { betrag, text }: einmal vorspielen, sobald die Seite offen ist
    if (ueberfall && !raub && window.EFFEKTE !== "aus") (raub = { ...ueberfall, t: 0, dieb: null }), (gegner = []), (schuesse = []), (salve = []), (turm.ziel = null), (offen = 8);
    if (laeuft) return;
    laeuft = true;
    requestAnimationFrame(bildlauf);
    if (window.EFFEKTE === "aus") setTimeout(() => ((alt = 0), requestAnimationFrame(bildlauf)), 600); // Bilder nachladen
  };
}
