// Kommandozentrale: die zwei Greifarme (Harry 29.12.2026: „schnell drehen und an dem Punkt wo sie hin müssen langsamer werden und schweißen“).
// Schnell ausschwenken, weich abbremsen, dicht an der Stelle kriechen, dann arbeiten: schweißen, schrauben, schleifen, hämmern, prüfen.
// Beide Arme gleichzeitig mit verschiedenen Werkzeugen. armTakt() läuft bei jedem gemalten Bild der Zentrale. Jede Bewegung beginnt
// bei der Haltung, die der Arm gerade hat: Schnelles Antippen kann nichts springen lassen.
import { einrasten } from "./zentrale-effekte.js?v=199";

// Oberarm und Unterarm je 100 lang, bis zur Spitze des mittleren Fingers noch 71 (greifer-koerper.webp, 272 Punkte mal 0,268)
export const ARM = 100, GREIFER = 71;
// Haltung: [Schlitten nach unten, Oberarm, Unterarm, Greifer, Zange zu]. Winkel jeweils zum Teil davor, in Grad, wie in css/zentrale.css
export const RUHE = [0, -62, 74, 62, 0];
const GRAD = 180 / Math.PI;
export function armWinkel(dx, dy, neigung = 35) {
  const g = neigung / GRAD, hx = dx - GREIFER * Math.cos(g), hy = dy - GREIFER * Math.sin(g), weit = Math.min(2 * ARM - 1, Math.hypot(hx, hy));
  const richtung = Math.atan2(hy, hx), knick = Math.acos(weit / 2 / ARM);
  return [(richtung - knick) * GRAD, 2 * knick * GRAD, neigung - (richtung + knick) * GRAD];
}
// Schulter so wenig wie möglich absenken, dann die Neigung, bei der der Arm den Punkt wirklich erreicht. dx, dy von der Schulter aus
export function griff(dx, dy) {
  for (let tief = 0; tief < 320; tief += 4)
    for (const neigung of [35, 45, 25, 55, 15, 65]) {
      const g = neigung / GRAD, weit = Math.hypot(dx - GREIFER * Math.cos(g), dy - tief - GREIFER * Math.sin(g));
      if (weit > 55 && weit < 188) return { tief, neigung };
    }
  return null;
}

// Wo die Arme an welchem Platz anfassen, als Anteil von #mechbild. Der erste Arm steht vorn. An den Drohnen arbeitet nur der nähere.
export const STELLEN = { 0: { l: [0.34, 0.83], r: [0.64, 0.84] }, 1: { r: [0.53, 0.6], l: [0.46, 0.62] }, 8: { l: [0.2, 0.46], r: [0.26, 0.4] }, 6: { r: [0.58, 0.44], l: [0.44, 0.45] }, 7: { r: [0.66, 0.6], l: [0.54, 0.6] }, 2: { l: "#zd-beute" }, 5: { r: "#zd-kampf" } };

export const DAUER = { greifen: 340, hin: 420, ran: 280, arbeit: 800, weg: 200, heim: 560, versatz: 260 };
// Welche Arbeit zu welchem Teil passt (Reihenfolge wie BAUTEILE). Die zwei Arme nehmen nie dieselbe, und es wechselt bei jedem Mal
export const ARBEITEN = [
  ["schweissen", "scannen", "schrauben"], ["scannen", "schrauben", "schweissen"], ["schweissen", "haemmern", "schleifen"], ["haemmern", "schrauben", "schleifen"],
  ["schrauben", "schleifen", "scannen"], ["scannen", "schweissen", "schrauben"], ["schrauben", "schweissen", "haemmern"], ["schrauben", "haemmern", "schleifen"],
  ["haemmern", "scannen", "schweissen"], ["schweissen", "schrauben", "scannen"], ["schrauben", "schleifen", "haemmern"], ["schweissen", "scannen", "schleifen"],
];
let gewaehlt = -1, einsaetze = 0;
export const teilMerken = (i) => (gewaehlt = i);
export function werkzeuge(teil, n) {
  const l = ARBEITEN[teil] || ["schrauben", "schweissen", "scannen", "schleifen", "haemmern"];
  return [l[n % l.length], l[(n + 1) % l.length]];
}

// Schnell los, lang und weich aus: Die höchste Geschwindigkeit liegt im ersten Viertel
const schwung = (u) => 1 - (1 - u) ** 4 * (1 + 4 * u);
const weich = (u) => u * u * (3 - 2 * u);
const HIN = [0, 0, 0.1, 0.18, 0], HEIM = [0.18, 0.12, 0.06, 0, 0], ZUGLEICH = [0, 0, 0, 0, 0];
const SEITEN = ["l", "r"];
const arme = { l: { h: [...RUHE], roll: 1, werk: "", lauf: null }, r: { h: [...RUHE], roll: 1, werk: "", lauf: null } };
let uhr = 0, vorher = 0, aktiv = null, wunsch = null, ruheAb = 0, ruheArm = "l";
const kind = (q, s, w) => q(".arm." + s).querySelector(w);
const menge = () => (window.EFFEKTE === "voll" ? 1 : 0.5);

// Die Gelenke laufen nacheinander los und kommen nacheinander an. rollen: Das Handgelenk dreht sich unterwegs einmal um sich
function* fahren(s, ziel, dauer, { folge = HIN, kurve = schwung, rollen = false } = {}) {
  const a = arme[s], von = [...a.h], start = uhr, rest = 1 - Math.max(...folge);
  for (let u = 0; u < 1; ) {
    u = Math.min(1, (uhr - start) / dauer);
    a.h = von.map((w, i) => w + (ziel[i] - w) * kurve(Math.max(0, Math.min(1, (u - folge[i]) / rest))));
    a.roll = rollen ? Math.cos(2 * Math.PI * kurve(u)) : 1;
    yield;
  }
}
function* warten(dauer) {
  for (const ende = uhr + dauer; uhr < ende; ) yield;
}
const heim = (s) => fahren(s, RUHE, DAUER.heim, { folge: HEIM, kurve: weich });

// ---------- Effekte: alles hängt an der Bühne und räumt sich selbst weg ----------
function stueck(q, klasse, x, y) {
  const e = document.createElement("i");
  e.className = klasse;
  e.style.left = x + "px";
  e.style.top = y + "px";
  q("#buehne").append(e);
  return e;
}
const spielen = (e, bilder, o) => ((e.animate(bilder, o).onfinish = () => e.remove()), e);
// Funke mit Schwerkraft, prallt am Boden ab. w: Richtung im Bogenmaß, v: Punkte je Sekunde
export function funkenbahn(x, y, w, v, boden, dauer = 0.65) {
  let px = x, py = y, vx = Math.cos(w) * v, vy = Math.sin(w) * v;
  const bahn = [[0, 0, w]], dt = dauer / 13;
  for (let i = 0; i < 13; i++) {
    vy += 520 * dt;
    px += vx * dt;
    py += vy * dt;
    if (py > boden && vy > 0) (py = boden), (vy *= -0.42), (vx *= 0.7);
    bahn.push([px - x, py - y, Math.atan2(vy, vx)]);
  }
  return bahn;
}
const funke = (q, x, y, w, v, boden, art = "") =>
  spielen(stueck(q, "ze-funke " + art, x, y), funkenbahn(x, y, w, v, boden).map(([a, b, d], i) => ({ opacity: i < 9 ? 1 : (13 - i) / 4, transform: `translate(${a.toFixed(1)}px,${b.toFixed(1)}px) rotate(${d.toFixed(2)}rad) scaleX(${(1.25 - i / 16).toFixed(2)})` })), { duration: 650 });
const ring = (q, x, y, gross = 0.8) => spielen(stueck(q, "ze-ring", x, y), [{ opacity: 1, transform: "scale(.12)" }, { opacity: 0, transform: `scale(${gross})` }], { duration: 280, easing: "ease-out" });
const blitz = (q, x, y) => spielen(stueck(q, "ze-blitz", x, y), [{ opacity: 1, transform: "scale(.4)" }, { opacity: 0.85, transform: "none", offset: 0.3 }, { opacity: 0, transform: "scale(.6)" }], { duration: 180 });
// Das Licht am Werkzeug und der Schein, der Mech und Halle mit beleuchtet. Jeder Arm hat seins
function licht(q, s, art, x = 0, y = 0, hell = 0) {
  const e = q(s === "l" ? "#zschweiss" : "#zschweiss2"), h = q(s === "l" ? "#zhalle" : "#zhalle2");
  e.hidden = !art || art === "scannen";
  h.hidden = !art;
  if (!art) return;
  e.className = "zschweiss " + art;
  h.className = "zhalle " + art;
  (e.style.left = h.style.left = x + "px"), (e.style.top = h.style.top = y + "px");
  e.style.opacity = hell;
  h.style.opacity = hell * 0.85;
}

// Die fünf Arbeiten: je Bild wohin die Spitze geht, wie sich das Handgelenk dreht, Licht und Funken
function* arbeiten(q, s, art, am, x, y, boden) {
  const a = arme[s], start = uhr, dauer = DAUER.arbeit, raus = s === "l" ? Math.PI * 1.12 : -Math.PI * 0.12;
  let naechster = 0, schlag = 0, naht = null, linie = null;
  if (art === "schweissen") naht = stueck(q, "ze-naht", x - 13, y);
  if (art === "scannen") linie = stueck(q, "ze-scan", x, y);
  while (uhr - start < dauer) {
    const t = uhr - start, u = t / dauer, rand = Math.min(1, t / 130, (dauer - t) / 130);
    let dx = 0, dy = 0, zurueck = 0, hell = 0.65 + Math.random() * 0.35;
    a.roll = 1;
    if (art === "schweissen") {
      dx = (-13 + 26 * u) * rand;
      dy = 1.6 * Math.sin(t / 22) * rand;
      naht.style.width = (26 * u).toFixed(1) + "px";
      if (t >= naechster) {
        for (let i = 0; i < 2; i++) funke(q, x + dx, y + dy, -Math.PI * (0.1 + Math.random() * 0.8), 60 + Math.random() * 130, boden, "weiss");
        naechster += 45 / menge();
      }
    } else if (art === "schrauben") {
      zurueck = 3 * Math.abs(Math.sin(t / 55)) * rand;
      a.roll = Math.cos((t / 38) * rand);
      hell = 0.5 + 0.2 * Math.random();
      if (t >= naechster) funke(q, x, y, Math.random() * 2 * Math.PI, 45 + Math.random() * 50, boden), (naechster += 90 / menge());
    } else if (art === "schleifen") {
      dx = 10 * Math.sin(t / 60) * rand;
      if (t >= naechster) {
        for (let i = 0; i < 3; i++) funke(q, x + dx, y, raus + (Math.random() - 0.5) * 0.5, 170 + Math.random() * 130, boden);
        naechster += 40 / menge();
      }
    } else if (art === "haemmern") {
      // drei Schläge: langsam ausholen, hart zuschlagen
      const p = ((t * 3) / dauer) % 1;
      zurueck = p < 0.72 ? 19 * weich(p / 0.72) : 19 * (1 - ((p - 0.72) / 0.28) ** 2);
      hell = schlag && p < 0.3 ? 1 - p * 3 : 0.12;
      if (p > 0.95 && schlag < Math.ceil((t * 3) / dauer)) {
        schlag++;
        ring(q, x, y), blitz(q, x, y);
        for (let i = 0; i < 9 * menge(); i++) funke(q, x, y, -Math.PI * Math.random(), 80 + Math.random() * 110, boden);
      }
    } else {
      zurueck = 30 * rand;
      dy = 14 * Math.sin(t / 90) * rand;
      hell = 0.55;
      linie.style.top = y + 26 * Math.sin((u * 3 - 0.5) * Math.PI) + "px";
    }
    a.h = [...am(zurueck, dx, dy), art === "haemmern" ? 0 : 6];
    licht(q, s, art, x + (art === "schweissen" || art === "schleifen" ? dx : 0), y + (art === "schweissen" ? dy : 0), hell);
    yield;
  }
  licht(q, s, "");
  a.roll = 1;
  if (naht) {
    // Die Naht glüht nach: weiß, orange, dunkelrot, weg
    naht.style.width = "26px";
    spielen(naht, [{ background: "#fff", boxShadow: "0 0 8px 3px #ffd36a" }, { background: "#ff9a2a", boxShadow: "0 0 6px 2px #ff6a00", offset: 0.35 }, { background: "#8a2b12", boxShadow: "0 0 2px #ff3a00", offset: 0.75 }, { background: "#8a2b12", opacity: 0 }], { duration: 1500 });
  }
  linie?.remove();
  if (art === "scannen") ring(q, x, y, 1.1);
}

const aufraeumen = (q, s) => {
  licht(q, s, "");
  arme[s].werk = "";
  arme[s].roll = 1;
  kind(q, s, ".teil").style.opacity = 0;
};

// Ein Arm: (Teil holen) hinschwenken, herankriechen, arbeiten, lösen, heim
function* einsatz(q, s, job, werk, versatz, bringt) {
  const { nr } = job, ort = STELLEN[nr][s], arm = q(".arm." + s), m = q("#mechbild"), d = typeof ort === "string" ? q(ort) : null;
  if (d?.hidden) return;
  const x = (d ? d.offsetLeft + d.offsetWidth * (s === "l" ? 0.35 : 0.65) : m.offsetLeft + ort[0] * m.offsetWidth) + versatz[0];
  const y = (d ? d.offsetTop + d.offsetHeight * 0.4 : m.offsetTop + ort[1] * m.offsetHeight) + versatz[1];
  const dx = s === "l" ? x - arm.offsetLeft : arm.offsetLeft - x, dy = y - arm.offsetTop, g = griff(dx, dy);
  if (!g) return;
  d?.classList.add("fest"); // die Drohne hält still, solange an ihr gearbeitet wird
  // Haltung mit der Spitze „zurueck“ Punkte vor dem Ziel, um (px, py) auf der Bühne verschoben
  const am = (zurueck, px = 0, py = 0) => {
    const w = g.neigung / GRAD;
    return [g.tief, ...armWinkel(dx + (s === "l" ? px : -px) - zurueck * Math.cos(w), dy + py - g.tief - zurueck * Math.sin(w), g.neigung)];
  };
  const schluss = { folge: ZUGLEICH, kurve: weich };
  if (bringt) {
    // Zur Ablage neben dem eigenen Sockel, zupacken: Das Teil hängt sichtbar in der Zange
    const last = kind(q, s, ".teil"), von = job.bild >= 0 ? q("#regal")?.children?.[job.bild]?.firstChild : q(`[data-nr="${nr}"] .pb`);
    yield* fahren(s, [70, 28, 62, 20, 0], DAUER.greifen * 0.75, { rollen: true });
    last.replaceChildren?.();
    if (job.bild >= 0 && von?.cloneNode) last.append(von.cloneNode(true)), (last.style.background = "none"), (last.style.width = "34px");
    else if (von) (last.style.background = von.style.background), (last.style.width = von.offsetWidth + "px");
    last.style.opacity = 1;
    yield* fahren(s, [70, 28, 62, 20, 22], DAUER.greifen * 0.25, schluss);
    yield* fahren(s, [...am(34), 22], DAUER.hin);
    yield* fahren(s, [...am(0), 22], DAUER.ran, schluss);
    last.style.opacity = 0;
    einrasten({ buehne: q("#buehne"), mech: m, x, y, starten: (e, b, o) => ((e.animate(b, o).onfinish = () => e.classList.contains("weg") && e.remove())) });
    arme[s].werk = werk;
  } else {
    arme[s].werk = werk;
    yield* fahren(s, [...am(30), 6], DAUER.hin, { rollen: true });
    yield* fahren(s, [...am(0), 6], DAUER.ran, schluss);
  }
  yield* arbeiten(q, s, werk, am, x, y, m.offsetTop + m.offsetHeight - 6);
  yield* fahren(s, [...am(22), 0], DAUER.weg, schluss);
  arme[s].werk = "";
  d?.classList.remove("fest");
  yield* heim(s);
}
// Ohne Auftrag bewegt sich ab und zu ein Arm ein wenig, immer abwechselnd
function* leerlauf(s) {
  yield* fahren(s, [6, -54, 82, 48, 0], 2200, { kurve: weich });
  yield* fahren(s, [6, -54, 82, 48, 16], 500, { kurve: weich });
  yield* fahren(s, [6, -54, 82, 48, 0], 600, { kurve: weich });
  yield* fahren(s, RUHE, 2200, { folge: HEIM, kurve: weich });
}
const draussen = (s) => arme[s].h.some((w, i) => Math.abs(w - RUHE[i]) > 0.01);
const heimschicken = (q, s) => (aufraeumen(q, s), (arme[s].lauf = draussen(s) ? heim(s) : null));

// Beide Arme zugleich, der zweite kurz danach, mit anderem Werkzeug und etwas daneben
function losschicken(q, job) {
  aktiv = job;
  const werk = werkzeuge(job.bild, einsaetze++), beteiligt = Object.keys(STELLEN[job.nr]);
  for (const s of SEITEN) if (!beteiligt.includes(s)) heimschicken(q, s);
  beteiligt.forEach((s, i) => {
    aufraeumen(q, s);
    const versatz = i && typeof STELLEN[job.nr][s] !== "string" ? [s === "l" ? -20 : 20, -12] : [0, 0];
    arme[s].lauf = (function* () {
      if (i) yield* warten(DAUER.versatz);
      yield* einsatz(q, s, job, werk[i], versatz, job.teil && !i);
      if (draussen(s)) yield* heim(s); // der neue Punkt ist nicht erreichbar
    })();
  });
}

// nr = Platz oder -1 (Auswahl zu). teil: Es wurde gerade ausgebaut, der erste Arm bringt es mit. Gemerkt wird immer nur der letzte Wunsch.
export function armAuftrag(q, nr, teil = false) {
  if (!STELLEN[nr]) {
    if (aktiv) SEITEN.forEach((s) => heimschicken(q, s));
    return void (aktiv = wunsch = null);
  }
  const neu = { nr, teil, ort: STELLEN[nr], bild: nr === 0 ? gewaehlt : -1 };
  // Läuft schon genau dieser Einsatz, wird er zu Ende gespielt. Nur ein Ausbau kommt danach noch mit dem Teil dran
  if (aktiv?.nr === nr && aktiv.ort === neu.ort) return void (wunsch = teil && !aktiv.teil ? neu : wunsch);
  // Ein anderes Ziel: sofort aus der jetzigen Haltung dorthin schwenken
  aktiv = null;
  wunsch = neu;
}
export const armArbeitet = (nr) => aktiv?.nr === nr;

export function armTakt(q, jetzt) {
  const ruhig = window.EFFEKTE === "aus" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  uhr += Math.min(60, Math.max(0, jetzt - vorher)); // nach einer Pause der Seite geht es dort weiter, wo der Arm stand
  vorher = jetzt;
  if (ruhig) {
    if (aktiv || SEITEN.some((s) => arme[s].lauf || draussen(s))) SEITEN.forEach((s) => aufraeumen(q, s));
    for (const s of SEITEN) Object.assign(arme[s], { lauf: null, h: [...RUHE] });
    aktiv = wunsch = null;
  } else {
    if (wunsch && (!aktiv || (!arme.l.lauf && !arme.r.lauf))) {
      const job = wunsch;
      wunsch = null;
      losschicken(q, job);
    }
    for (const s of SEITEN) if (arme[s].lauf && arme[s].lauf.next().done) (arme[s].lauf = null), aufraeumen(q, s);
    if (!arme.l.lauf && !arme.r.lauf) {
      if (aktiv) (aktiv = null), (ruheAb = uhr + (window.EFFEKTE === "voll" ? 3500 : 8000));
      else if (!wunsch && uhr >= ruheAb) {
        arme[ruheArm].lauf = leerlauf(ruheArm);
        ruheArm = ruheArm === "l" ? "r" : "l";
        ruheAb = uhr + 9000;
      }
    }
  }
  for (const s of SEITEN) {
    const { h, roll, werk } = arme[s], arm = q(".arm." + s), text = h.map((w) => w.toFixed(2)).join() + roll.toFixed(2) + werk;
    if (arm.dataset.h === text) continue;
    arm.dataset.h = text;
    arm.dataset.w = werk;
    arm.style.translate = `0 ${h[0].toFixed(2)}px`;
    [".oa", ".ua", ".gr"].forEach((g, i) => (arm.querySelector(g).style.transform = `rotate(${h[i + 1].toFixed(2)}deg)` + (i === 2 && roll !== 1 ? ` scale(1,${roll.toFixed(2)})` : "")));
    arm.querySelector(".bo").style.transform = `rotate(${h[4].toFixed(2)}deg)`;
    arm.querySelector(".bu").style.transform = `rotate(${(-h[4]).toFixed(2)}deg)`;
  }
}
