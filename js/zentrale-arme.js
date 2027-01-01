// Kommandozentrale: die zwei Greifarme (Harry 29.12.2026: „Animationen zu schlecht und Arme bewegen sich unnatürlich“, darum neu gebaut).
// Gemalte Teile mit festen Längen. Nicht die Gelenke werden verstellt, sondern die Werkzeugspitze fährt eine Bahn, die Winkel folgen daraus
// (Umkehr-Kinematik). Der Ellbogen knickt immer nach derselben Seite, weich los, weich an, leicht nachschwingend.
// Links der Greifer (bringt das Teil und zieht fest), rechts der Schweißkopf. Einer nach dem anderen (Harry 28.12.2026). armTakt() läuft bei jedem gemalten Bild.
import { einrasten } from "./zentrale-effekte.js?v=220";

// Schulter–Ellbogen und Ellbogen–Handgelenk, gleicher Maßstab wie in css/zentrale.css (Bildpunkte mal 0,1157)
export const ARM = 100, UNTERARM = 91.4;
// Spitze vom Handgelenk aus: Länge und Winkel. Der Schweißkopf hat seine Düse unter der Achse
export const WERKZEUG = { l: { l: 72, a: 0 }, r: { l: 72.7, a: 9.35 } };
export const ARBEIT = { l: "schrauben", r: "schweissen" };
// Haltung in Ruhe: [Schlitten nach unten, Oberarm, Unterarm, Handgelenk, Zange zu]. Winkel jeweils zum Teil davor, in Grad
export const RUHE = [0, -82, 125, 42, -8];
const GRAD = 180 / Math.PI;
export function armWinkel(dx, dy, neigung, { l, a }) {
  const g = (neigung + a) / GRAD, hx = dx - l * Math.cos(g), hy = dy - l * Math.sin(g);
  const weit = Math.max(30, Math.min(ARM + UNTERARM - 1, Math.hypot(hx, hy)));
  const knick = Math.acos((weit * weit - ARM * ARM - UNTERARM * UNTERARM) / (2 * ARM * UNTERARM));
  const schulter = Math.atan2(hy, hx) - Math.atan2(UNTERARM * Math.sin(knick), ARM + UNTERARM * Math.cos(knick));
  return [schulter * GRAD, knick * GRAD, neigung - (schulter + knick) * GRAD];
}
// Wo die Spitze bei diesen Gelenkwinkeln steht, als Fahrziel [x, y, Neigung, Schlitten, Zange]
function spitzeBei([tief, s, e, h, zange], { l, a }) {
  const o = s / GRAD, u = (s + e) / GRAD, g = (s + e + h + a) / GRAD;
  return [ARM * Math.cos(o) + UNTERARM * Math.cos(u) + l * Math.cos(g), tief + ARM * Math.sin(o) + UNTERARM * Math.sin(u) + l * Math.sin(g), s + e + h, tief, zange];
}
// Schulter so wenig wie möglich absenken, dann die Neigung, bei der der Arm den Punkt wirklich erreicht. dx, dy von der Schulter aus
// Rechts steht der Mech nah an der Wand: Dort hält der Arm mehr Abstand (sonst klappt er zusammen) und greift dafür steiler von oben
const GRIFF = { l: { nah: 55, neigungen: [35, 45, 25, 55, 15, 65] }, r: { nah: 112, neigungen: [35, 45, 55, 65, 75, 85, 25, 15] } };
export function griff(dx, dy, { l, a } = WERKZEUG.l, { nah, neigungen } = GRIFF.l) {
  for (let tief = 0; tief < 320; tief += 4)
    for (const neigung of neigungen) {
      const g = (neigung + a) / GRAD, weit = Math.hypot(dx - l * Math.cos(g), dy - tief - l * Math.sin(g));
      if (weit > nah && weit < 186) return { tief, neigung };
    }
  return null;
}

// Wo die Arme an welchem Platz anfassen, als Anteil von #mechbild. Der erste Arm steht vorn. An den Drohnen arbeitet nur der nähere.
export const STELLEN = { 0: { l: [0.34, 0.83], r: [0.64, 0.84] }, 1: { r: [0.53, 0.6], l: [0.46, 0.62] }, 8: { l: [0.2, 0.46], r: [0.26, 0.4] }, 6: { r: [0.58, 0.44], l: [0.44, 0.45] }, 7: { r: [0.66, 0.6], l: [0.54, 0.6] }, 2: { l: "#zd-beute" }, 5: { r: "#zd-kampf" } };

export const DAUER = { arbeit: 460, nach: 180 };
let gewaehlt = -1;
export const teilMerken = (i) => (gewaehlt = i);

// Ruckfrei: Geschwindigkeit und Beschleunigung sind an beiden Enden null
const weich = (u) => u * u * u * (10 - 15 * u + 6 * u * u);
const SEITEN = ["l", "r"];
const RUHEZIEL = { l: spitzeBei(RUHE, WERKZEUG.l), r: spitzeBei(RUHE, WERKZEUG.r) };
const arme = { l: { p: [...RUHEZIEL.l], werk: "" }, r: { p: [...RUHEZIEL.r], werk: "" } };
let uhr = 0, vorher = 0, lauf = null, aktiv = null, wunsch = null, ruheAb = 0, ruheArm = "l";
const kind = (q, s, w) => q(".arm." + s).querySelector(w);
const menge = () => (window.EFFEKTE === "voll" ? 1 : 0.5);

// Handgelenk von der Schulter aus als [Abstand, Richtung]. So führt der Weg im Bogen um die Schulter herum, nie durch sie hindurch:
// Kein Gelenk reißt herum
function polar([x, y, neigung, tief], { l, a }) {
  const g = (neigung + a) / GRAD, hx = x - l * Math.cos(g), hy = y - tief - l * Math.sin(g);
  return [Math.hypot(hx, hy), Math.atan2(hy, hx)];
}
// Weich zum Ziel und kurz nachschwingen. Weiter Weg, mehr Zeit
function* fahren(s, ziel, { dauer, nach = true } = {}) {
  const a = arme[s], werkzeug = WERKZEUG[s], von = [...a.p], start = uhr, dx = ziel[0] - von[0], dy = ziel[1] - von[1], weg = Math.hypot(dx, dy);
  const [r0, w0] = polar(von, werkzeug), [r1, w1] = polar(ziel, werkzeug);
  dauer ??= 240 + weg * 1.1;
  for (let u = 0; u < 1; ) {
    u = Math.min(1, (uhr - start) / dauer);
    const k = weich(u), p = von.map((w, i) => w + (ziel[i] - w) * k);
    const r = r0 + (r1 - r0) * k, w = w0 + (w1 - w0) * k, g = (p[2] + werkzeug.a) / GRAD;
    p[0] = r * Math.cos(w) + werkzeug.l * Math.cos(g);
    p[1] = p[3] + r * Math.sin(w) + werkzeug.l * Math.sin(g);
    a.p = p;
    yield;
  }
  if (!nach || weg < 20) return;
  const aus = Math.min(5, weg * 0.04);
  for (let t = 0; t < DAUER.nach; t = uhr - start - dauer) {
    const x = aus * (t / 45) * Math.exp(-t / 45) * Math.sin(t / 28) * (1 - t / DAUER.nach);
    a.p = [ziel[0] + (dx / weg) * x, ziel[1] + (dy / weg) * x, ziel[2], ziel[3], ziel[4]];
    yield;
  }
  a.p = [...ziel];
}
function* warten(dauer) {
  for (const ende = uhr + dauer; uhr < ende; ) yield;
}
const heim = (s) => fahren(s, RUHEZIEL[s], {});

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
  h.style.opacity = hell * 0.5;
}

// Arbeiten: festziehen (Greifer dreht am Handgelenk) und schweißen. am() gibt das Fahrziel mit der Spitze am Punkt
function* arbeiten(q, s, art, am, x, y, boden) {
  const a = arme[s], start = uhr, dauer = DAUER.arbeit;
  let naechster = 0, naht = null;
  if (art === "schweissen") naht = a.naht = stueck(q, "ze-naht", x - 13, y);
  while (uhr - start < dauer) {
    const t = uhr - start, u = t / dauer, rand = weich(Math.max(0, Math.min(1, t / 150, (dauer - t) / 150)));
    if (art === "schweissen") {
      const dx = (-13 + 26 * u) * rand, dy = 1.2 * Math.sin(t / 30) * rand;
      a.p = am(0, dx, dy);
      naht.style.width = (26 * u).toFixed(1) + "px";
      if (t >= naechster) {
        for (let i = 0; i < 2; i++) funke(q, x + dx, y + dy, -Math.PI * (0.1 + Math.random() * 0.8), 60 + Math.random() * 130, boden, "weiss");
        naechster += 45 / menge();
      }
      licht(q, s, art, x + dx, y + dy, 0.65 + Math.random() * 0.35);
    } else {
      const dreh = Math.sin(t / 55) * rand;
      a.p = am(2 * Math.abs(dreh));
      a.p[2] += 9 * dreh;
      a.p[4] = -16 + 3 * rand;
      if (t >= naechster) funke(q, x, y, Math.random() * 2 * Math.PI, 45 + Math.random() * 50, boden), (naechster += 100 / menge());
      licht(q, s, art, x, y, 0.45 + 0.2 * Math.random());
    }
    yield;
  }
  licht(q, s, "");
  a.p = am(0);
  if (naht) {
    // Die Naht glüht nach: weiß, orange, dunkelrot, weg
    a.naht = null; // ab jetzt räumt sie sich selbst weg
    naht.style.width = "26px";
    spielen(naht, [{ background: "#fff", boxShadow: "0 0 8px 3px #ffd36a" }, { background: "#ff9a2a", boxShadow: "0 0 6px 2px #ff6a00", offset: 0.35 }, { background: "#8a2b12", boxShadow: "0 0 2px #ff3a00", offset: 0.75 }, { background: "#8a2b12", opacity: 0 }], { duration: 1500 });
  }
}

const aufraeumen = (q, s) => {
  licht(q, s, "");
  arme[s].werk = "";
  kind(q, s, ".teil").style.opacity = 0;
  // Abbruch mitten im Einsatz: halbe Naht weg, Drohne fliegt wieder
  arme[s].naht?.remove();
  arme[s].naht = null;
  for (const d of ["#zd-beute", "#zd-kampf"]) q(d)?.classList.remove("fest");
};

// Ein Arm: (Teil holen) hinfahren, ansetzen, arbeiten, lösen, heim
function* einsatz(q, s, job, versatz, bringt) {
  const { nr } = job, ort = STELLEN[nr][s], arm = q(".arm." + s), m = q("#mechbild"), d = typeof ort === "string" ? q(ort) : null;
  if (d?.hidden) return;
  const x = (d ? d.offsetLeft + d.offsetWidth * (s === "l" ? 0.35 : 0.65) : m.offsetLeft + ort[0] * m.offsetWidth) + versatz[0];
  const y = (d ? d.offsetTop + d.offsetHeight * 0.4 : m.offsetTop + ort[1] * m.offsetHeight) + versatz[1];
  const dx = s === "l" ? x - arm.offsetLeft : arm.offsetLeft - x, dy = y - arm.offsetTop, werkzeug = WERKZEUG[s], g = griff(dx, dy, werkzeug, GRIFF[s]);
  if (!g) return;
  d?.classList.add("fest"); // die Drohne hält still, solange an ihr gearbeitet wird
  // Fahrziel mit der Spitze „zurueck“ Punkte vor dem Ziel, um (px, py) auf der Bühne verschoben
  const zange = s === "l" ? -16 : RUHE[4];
  const am = (zurueck, px = 0, py = 0) => {
    const w = (g.neigung + werkzeug.a) / GRAD;
    return [dx + (s === "l" ? px : -px) - zurueck * Math.cos(w), dy + py - zurueck * Math.sin(w), g.neigung, g.tief, zange];
  };
  const werk = ARBEIT[s];
  if (bringt) {
    // Zur Ablage neben dem eigenen Sockel, zupacken: Das Teil hängt sichtbar in der Zange
    const last = kind(q, s, ".teil"), von = job.bild >= 0 ? q("#regal")?.children?.[job.bild]?.firstChild : q(`[data-nr="${nr}"] .pb`);
    const ablage = spitzeBei([70, 28, 62, 20, -30], werkzeug);
    yield* fahren(s, ablage, { dauer: 300, nach: false });
    last.replaceChildren?.();
    if (job.bild >= 0 && von?.cloneNode) last.append(von.cloneNode(true)), (last.style.background = "none"), (last.style.width = "34px");
    else if (von) (last.style.background = von.style.background), (last.style.width = von.offsetWidth + "px");
    last.style.opacity = 1;
    yield* fahren(s, [...ablage.slice(0, 4), -16], { dauer: 100 });
    yield* fahren(s, am(26));
    yield* fahren(s, am(0), { dauer: 180, nach: false });
    last.style.opacity = 0;
    einrasten({ buehne: q("#buehne"), mech: m, x, y, starten: (e, b, o) => ((e.animate(b, o).onfinish = () => e.classList.contains("weg") && e.remove())) });
  } else {
    yield* fahren(s, am(24));
    yield* fahren(s, am(0), { dauer: 170, nach: false });
  }
  arme[s].werk = werk;
  yield* warten(60);
  yield* arbeiten(q, s, werk, am, x, y, m.offsetTop + m.offsetHeight - 6);
  arme[s].werk = "";
  yield* fahren(s, am(22), { dauer: 150, nach: false });
  d?.classList.remove("fest");
  yield* heim(s);
}
// Ohne Auftrag bewegt sich ab und zu ein Arm ein wenig, immer abwechselnd
function* leerlauf(s) {
  const wink = spitzeBei([6, -76, 119, 46, RUHE[4]], WERKZEUG[s]);
  yield* fahren(s, wink, { dauer: 2200, nach: false });
  yield* fahren(s, [...wink.slice(0, 4), 8], { dauer: 500 });
  yield* fahren(s, wink, { dauer: 600 });
  yield* fahren(s, RUHEZIEL[s], { dauer: 2200, nach: false });
}
const draussen = (s) => arme[s].p.some((w, i) => Math.abs(w - RUHEZIEL[s][i]) > 0.01);
function* heimholen() {
  for (const s of SEITEN) if (draussen(s)) yield* heim(s);
}

// Erst der eine Arm, dann der andere. Wer von einem abgebrochenen Einsatz noch draußen ist, fährt vorher heim. Ein Teil bringt immer der Greifer (links)
function* programm(q, job) {
  const seiten = Object.keys(STELLEN[job.nr]);
  if (job.teil) seiten.sort();
  for (const [i, s] of seiten.entries()) {
    for (const a of SEITEN) if (a !== s && draussen(a)) yield* heim(a);
    const versatz = i && typeof STELLEN[job.nr][s] !== "string" ? [s === "l" ? -20 : 20, -12] : [0, 0];
    yield* einsatz(q, s, job, versatz, job.teil && s === "l");
  }
  yield* heimholen(); // ein neuer Punkt war nicht erreichbar
}

// nr = Platz oder -1 (Auswahl zu). teil: Es wurde gerade ausgebaut, der erste Arm bringt es mit. Gemerkt wird immer nur der letzte Wunsch.
export function armAuftrag(q, nr, teil = false) {
  if (!STELLEN[nr]) {
    if (aktiv) SEITEN.forEach((s) => aufraeumen(q, s)), (lauf = heimholen());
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
    if (lauf || SEITEN.some(draussen)) SEITEN.forEach((s) => aufraeumen(q, s));
    for (const s of SEITEN) arme[s].p = [...RUHEZIEL[s]];
    lauf = aktiv = wunsch = null;
  } else {
    if (wunsch) {
      // sofort los, aus der Haltung, die die Arme gerade haben
      if (!aktiv || !lauf) {
        SEITEN.forEach((s) => aufraeumen(q, s));
        (aktiv = wunsch), (wunsch = null), (lauf = programm(q, aktiv));
      }
    }
    if (lauf?.next().done) {
      SEITEN.forEach((s) => aufraeumen(q, s));
      lauf = null;
      if (aktiv) (aktiv = null), (ruheAb = uhr + (window.EFFEKTE === "voll" ? 3500 : 8000));
    }
    if (!lauf && !wunsch && uhr >= ruheAb) {
      lauf = leerlauf(ruheArm);
      ruheArm = ruheArm === "l" ? "r" : "l";
      ruheAb = uhr + 9000;
    }
  }
  for (const s of SEITEN) {
    const { p: [x, y, neigung, tief, zange], werk } = arme[s], arm = q(".arm." + s);
    // In Ruhe genau die Ruhewinkel, sonst aus der Spitze zurückgerechnet
    const h = draussen(s) ? [tief, ...armWinkel(x, y - tief, neigung, WERKZEUG[s]), zange] : RUHE;
    const text = h.map((w) => w.toFixed(2)).join() + werk;
    if (arm.dataset.h === text) continue;
    arm.dataset.h = text;
    arm.dataset.w = werk;
    arm.style.translate = `0 ${h[0].toFixed(2)}px`;
    [".oa", ".ua", ".gr"].forEach((g, i) => (arm.querySelector(g).style.transform = `rotate(${h[i + 1].toFixed(2)}deg)`));
    arm.querySelector(".bo").style.transform = `rotate(${h[4].toFixed(2)}deg)`;
    arm.querySelector(".bu").style.transform = `rotate(${(-h[4]).toFixed(2)}deg)`;
  }
}
