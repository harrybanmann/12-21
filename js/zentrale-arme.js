// Kommandozentrale: die zwei Greifarme (Harry 28.12.2026: „langsamer und schöner … einer nach dem anderem und nicht bei zusammen“).
// Ein Arm fährt ruhig zum Teil am Mech, arbeitet dort, fährt zurück, erst dann kommt der andere. armTakt() läuft bei jedem
// gemalten Bild der Zentrale. Jede Bewegung beginnt bei der Haltung, die der Arm gerade hat: Schnelles Antippen kann nichts springen lassen.
import { einrasten, KONTAKT } from "./zentrale-effekte.js?v=199";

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

export const DAUER = { hin: 2200, bringen: 1400, ran: 500, arbeit: 1600, weg: 450, heim: 2000, pause: 250 };
const weich = (u) => u * u * u * (u * (u * 6 - 15) + 10); // steht an beiden Enden still, auch in der Beschleunigung
const haltung = { l: [...RUHE], r: [...RUHE] };
let uhr = 0, vorher = 0, lauf = null, aktiv = null, wunsch = null, ruheAb = 0, ruheArm = "l", heimweg = false;

// Die Gelenke laufen nacheinander los und kommen nacheinander an. folge: Verzögerung je Gelenk als Anteil der Zeit
const HIN = [0, 0, 0.14, 0.28, 0.1], HEIM = [0.28, 0.22, 0.12, 0, 0];
function* fahren(s, ziel, dauer, folge = HIN) {
  const von = [...haltung[s]], start = uhr, rest = 1 - Math.max(...folge);
  for (let u = 0; u < 1; ) {
    u = Math.min(1, (uhr - start) / dauer);
    haltung[s] = von.map((a, i) => a + (ziel[i] - a) * weich(Math.max(0, Math.min(1, (u - folge[i]) / rest))));
    yield s;
  }
}
function* warten(dauer) {
  for (const ende = uhr + dauer; uhr < ende; ) yield "";
}
const heim = (s) => fahren(s, RUHE, DAUER.heim, HEIM);

const kind = (q, s, w) => q(".arm." + s).querySelector(w);
function funken(q, x, y, wie) {
  const e = document.createElement("i"), w = (Math.random() * 1.5 + 0.8) * Math.PI, v = wie === "schweissen" ? 34 + Math.random() * 30 : 12 + Math.random() * 14;
  e.className = "ze-funke";
  e.style.left = x + "px";
  e.style.top = y + "px";
  q("#buehne").append(e);
  const bild = (u) => ({ opacity: u < 1 ? 1 : 0, transform: `translate(${(Math.cos(w) * v * u).toFixed(1)}px,${(Math.sin(w) * v * u + 46 * u * u).toFixed(1)}px) rotate(${w.toFixed(2)}rad) scaleX(${1 - 0.5 * u})` });
  e.animate([0, 0.35, 0.7, 1].map(bild), { duration: 420 }).onfinish = () => e.remove();
}
const licht = (q, an, x = 0, y = 0, art = "") => {
  const e = q("#zschweiss");
  e.hidden = !an;
  if (an) (e.className = art), (e.style.left = x + "px"), (e.style.top = y + "px"), (e.style.opacity = art === "schrauben" ? 0.55 : 0.55 + Math.random() * 0.45);
};
const aufraeumen = (q) => {
  licht(q, false);
  for (const s of ["l", "r"]) kind(q, s, ".teil").style.opacity = 0;
  for (const id of ["#zd-beute", "#zd-kampf"]) q(id).classList.remove("fest");
};

// Ein Arm: hin, ansetzen, arbeiten, lösen, heim
function* einsatz(q, s, { nr, teil }, wie) {
  const ort = STELLEN[nr][s], arm = q(".arm." + s), m = q("#mechbild"), d = typeof ort === "string" ? q(ort) : null;
  if (d?.hidden) return;
  d?.classList.add("fest"); // die Drohne hält still, solange an ihr gearbeitet wird
  const x = d ? d.offsetLeft + d.offsetWidth * (s === "l" ? 0.35 : 0.65) : m.offsetLeft + ort[0] * m.offsetWidth, y = d ? d.offsetTop + d.offsetHeight * 0.4 : m.offsetTop + ort[1] * m.offsetHeight;
  const dx = s === "l" ? x - arm.offsetLeft : arm.offsetLeft - x, dy = y - arm.offsetTop, g = griff(dx, dy);
  if (!g) return;
  for (const a of draussen()) if (a !== s) yield* fahren(a, RUHE, DAUER.bringen, HEIM); // nie zwei Arme zugleich
  const am = (zurueck, kipp = 0) => {
    const w = (g.neigung + kipp) / GRAD;
    return [g.tief, ...armWinkel(dx - zurueck * Math.cos(w), dy - g.tief - zurueck * Math.sin(w), g.neigung + kipp)];
  };
  const last = kind(q, s, ".teil"), traegt = teil && wie === "schrauben";
  if (traegt) {
    const von = q(`[data-nr="${nr}"] .pb`);
    last.style.background = von.style.background;
    last.style.width = von.offsetWidth + "px";
    last.style.opacity = 1;
  }
  const zu = traegt ? 22 : 14;
  yield* fahren(s, [...am(22), zu], traegt ? DAUER.bringen : DAUER.hin);
  yield* fahren(s, [...am(0), zu], DAUER.ran, [0, 0, 0, 0, 0]);
  if (traegt) {
    last.style.opacity = 0;
    einrasten({ buehne: q("#buehne"), mech: m, x, y, starten: (e, b, o) => ((e.animate(b, o).onfinish = () => e.classList.contains("weg") && e.remove())) });
  }
  // Arbeiten: Die Spitze bleibt auf dem Punkt, der Arm dahinter wiegt sich. Schrauben: Die Zange greift nach
  const start = uhr, voll = window.EFFEKTE === "voll";
  let naechster = 0;
  while (uhr - start < DAUER.arbeit) {
    const t = uhr - start, rand = Math.min(1, t / 250, (DAUER.arbeit - t) / 250), schraubt = wie === "schrauben";
    haltung[s] = [...am(0, (schraubt ? 7 : 3) * rand * Math.sin(t / (schraubt ? 120 : 210))), zu + (schraubt ? 7 * rand * Math.sin(t / 120) : 0)];
    licht(q, true, x, y, wie);
    if (t >= naechster) funken(q, x, y, wie), (naechster += (schraubt ? 2 : 1) * (voll ? 55 : 120));
    yield s;
  }
  licht(q, false);
  yield* fahren(s, [...am(18), 0], DAUER.weg, [0, 0, 0, 0, 0]);
  yield* heim(s);
}
function* programm(q, job) {
  for (const [i, s] of Object.keys(STELLEN[job.nr]).entries()) {
    if (i) yield* warten(DAUER.pause);
    if (wunsch) return; // inzwischen wurde ausgebaut: gleich noch einmal, diesmal mit dem Teil
    yield* einsatz(q, s, job, i ? "schweissen" : "schrauben");
  }
  yield* heimholen(); // ein Arm, den ein neuer Auftrag unterwegs erwischt hat und der den neuen Punkt nicht erreicht
}
// Ohne Auftrag bewegt sich ab und zu ein Arm ein wenig, immer abwechselnd
function* leerlauf() {
  const s = ruheArm;
  ruheArm = s === "l" ? "r" : "l";
  yield* fahren(s, [6, -54, 82, 48, 0], 2200);
  yield* fahren(s, [6, -54, 82, 48, 16], 500);
  yield* fahren(s, [6, -54, 82, 48, 0], 600);
  yield* fahren(s, RUHE, 2200, HEIM);
}
const draussen = () => ["l", "r"].filter((s) => haltung[s].some((w, i) => Math.abs(w - RUHE[i]) > 0.01));
function* heimholen() {
  for (const s of draussen()) yield* heim(s);
}

// nr = Platz oder -1 (Auswahl zu). teil: Es wurde gerade ausgebaut, der erste Arm bringt es mit. Gemerkt wird immer nur der letzte Wunsch.
export function armAuftrag(q, nr, teil = false) {
  const neu = STELLEN[nr] ? { nr, teil, ort: STELLEN[nr], ab: teil && typeof Object.values(STELLEN[nr])[0] === "string" ? uhr + KONTAKT * 2 : 0 } : null;
  // Beim Umbau am Mech hat jedes Bauteil seinen eigenen Punkt: Der Arm schwenkt sofort dorthin, statt erst fertig zu arbeiten
  if (teil && aktiv?.nr === nr && aktiv.ort !== neu?.ort) return void (aufraeumen(q), (wunsch = neu), (lauf = aktiv = null));
  if (neu && aktiv?.nr === nr) {
    if (teil && !aktiv.teil) wunsch = neu;
    return;
  }
  if (!neu && !aktiv) return void (wunsch = null);
  wunsch = neu;
  if (lauf && !heimweg) aufraeumen(q), (aktiv = null), (heimweg = true), (lauf = heimholen()); // schon auf dem Heimweg: ruhig weiter
}
export const armArbeitet = (nr) => aktiv?.nr === nr;

export function armTakt(q, jetzt) {
  const ruhig = window.EFFEKTE === "aus" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  uhr += Math.min(60, Math.max(0, jetzt - vorher)); // nach einer Pause der Seite geht es dort weiter, wo der Arm stand
  vorher = jetzt;
  if (ruhig) {
    if (lauf || draussen().length) aufraeumen(q);
    lauf = aktiv = wunsch = null;
    heimweg = false;
    haltung.l = [...RUHE];
    haltung.r = [...RUHE];
  } else {
    if (lauf?.next().done !== false) {
      if (lauf) (ruheAb = uhr + (window.EFFEKTE === "voll" ? 3500 : 8000)), aufraeumen(q);
      lauf = aktiv = null;
      heimweg = false;
      if (wunsch && uhr >= wunsch.ab) (aktiv = wunsch), (wunsch = null), (lauf = programm(q, aktiv));
      else if (!wunsch && uhr >= ruheAb) lauf = leerlauf();
    }
  }
  for (const s of ["l", "r"]) {
    const h = haltung[s], arm = q(".arm." + s), text = h.map((w) => w.toFixed(2)).join();
    if (arm.dataset.h === text) continue;
    arm.dataset.h = text;
    arm.style.translate = `0 ${h[0].toFixed(2)}px`;
    [".oa", ".ua", ".gr"].forEach((g, i) => (arm.querySelector(g).style.transform = `rotate(${h[i + 1].toFixed(2)}deg)`));
    arm.querySelector(".bo").style.transform = `rotate(${h[4].toFixed(2)}deg)`;
    arm.querySelector(".bu").style.transform = `rotate(${(-h[4]).toFixed(2)}deg)`;
  }
}
