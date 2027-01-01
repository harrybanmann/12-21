// Kommando-Zentrale (Harry 28.12.2026): ein Ort für alles am Mech. Plätze rund um den Mech, eine Linie zeigt auf das Körperteil,
// Antippen öffnet die Auswahl darunter. Die Seiten selbst (Kaufen, Preise) stehen weiter in mechSeite (js/artefakt-ui.js).
// Punkte von Grafik 2 (mech-plaetze.json, 28.12.2026), ein Satz passt auf alle zwölf Mechs.
// nr = Nummer der Seite dort; ziel = Punkt am Mech in Anteilen von #mechbild; satz = der Vater beim ersten Öffnen
import { andocken, KONTAKT } from "./zentrale-effekte.js?v=230";
import { armArbeitet, armAuftrag } from "./zentrale-arme.js?v=230";
export const PLAETZE = [
  { nr: 0, name: "Bauteile", ziel: [0.478, 0.834], satz: "Hier baue ich ihn aus. Fang mit einem Teil an, das leuchtet." },
  { nr: 1, name: "Munition", ziel: [0.5, 0.611], satz: "Neue Munition. Die alte wirkt schwächer weiter." },
  { nr: 8, name: "Raketen", ziel: [0.203, 0.462], satz: "Such dir aus, was in den Rucksack kommt." },
  { nr: 6, name: "Schild", ziel: [0.582, 0.442], satz: "Ohne Schild geht jeder Treffer direkt ans Leben." },
  { nr: 2, name: "Sammel-Drohne", ziel: null, satz: "Sie holt Geld und Baupläne vom Boden." },
  { nr: 5, name: "Ziel-Drohne", ziel: null, satz: "Sie zeigt dem Mech, wen er zuerst treffen soll." },
  { nr: 7, name: "Waffe und Werte", ziel: [0.723, 0.6] },
];
const NEBEN = { 3: "Aussehen", 4: "Alle Werte" };
const DROHNE = { 2: "#zd-beute", 5: "#zd-kampf" };
const DROHNEN_ORT = { 2: [0.071, 0.1, 0.169], 5: [0.835, 0.166, 0.225] }; // Mitte x, y und Breite: so berühren sie keinen Mech
const platz = (nr) => PLAETZE.find((p) => p.nr === nr);
const ruhig = () => window.EFFEKTE === "aus" || matchMedia("(prefers-reduced-motion: reduce)").matches;
export const titelVon = (nr) => platz(nr)?.name || NEBEN[nr];

// Orte in Punkten des jeweiligen Bildes (Pult 127 × 187, Hebebühne 285 × 121), abgelesen aus den Bildern von Grafik 1
// Stellen im Bild des Pults (bilder/zentrale/pult.webp, 581 x 900 mal 0,188): ein Bildschirm, die roten Hebel, rote Lämpchen, eine rote Taste
const MONITORE = [[85, 61, 6, 10]];
const LEDS = [[69, 70], [77, 73], [63, 77, 1]];
const LAMPEN = [[16, 80], [86, 104], [198, 104], [268, 80]];
export const buehneHtml = '<b id="zname" class="h">Kommandozentrale</b>' + [0, 1, 2].map((i) => `<i class="zkegel n${i}" style="--i:${i}"></i>`).join("") + '<i class="zschiene l"></i><i class="zschiene r"></i><i class="zkabel a"></i><i class="zkabel b"></i>' + [0, 1, 2].map((i) => `<i class="zdampf n${i}" style="--i:${i}"></i>`).join("") + '<i id="pult">' + MONITORE.map(([x, y, w, h], i) => `<i class="zmon" style="--i:${i};left:${x}px;top:${y}px;width:${w}px;height:${h}px"></i>`).join("") + LEDS.map(([x, y, w], i) => `<i class="zled${w ? " w" : ""}" style="--i:${i};left:${x}px;top:${y}px"></i>`).join("") + '<i class="ztaste"></i></i><i id="plattform">' + LAMPEN.map(([x, y], i) => `<i class="zlampe" style="--i:${i};left:${x}px;top:${y}px"></i>`).join("") + '</i><svg id="zlinien" aria-hidden="true"></svg><i id="zd-beute" class="zd" hidden></i><i id="zd-kampf" class="zd" hidden></i><i id="zschweiss" class="zschweiss" hidden></i><i id="zschweiss2" class="zschweiss" hidden></i><i id="zhalle" class="zhalle" hidden></i><i id="zhalle2" class="zhalle" hidden></i>' + ['l', 'r'].map((s) => `<i class="arm ${s}"><i class="sl"></i><i class="oa"><i class="ua"><i class="gr"><i class="teil"></i><i class="bo"></i><i class="bu"></i></i></i></i></i>`).join("") + '<button id="farbe" type="button" data-nr="3" aria-label="Aussehen"><i class="pb"></i><small></small></button>';
export const platzHtml = () => '<div id="plaetze">' + PLAETZE.map((p) => `<button class="platz" type="button" data-nr="${p.nr}"><i class="pb"></i><b>${p.name}</b><small></small></button>`).join("") + "</div>";

// Was der Spieler schon gesehen hat: Sätze des Vaters und aufgegangene Plätze. Nur auf diesem Gerät, geht es verloren, kommt der Satz noch einmal.
const merk = () => {
  try {
    return { satz: [], offen: null, ...JSON.parse(localStorage.getItem("the-game-zentrale")) };
  } catch {
    return { satz: [], offen: null };
  }
};
const merken = (m) => {
  try {
    localStorage.setItem("the-game-zentrale", JSON.stringify(m));
  } catch {} // privater Modus: ohne Gedächtnis
};
export function vaterSatz(nr) {
  const m = merk(), text = platz(nr)?.satz;
  if (!text || m.satz.includes(nr)) return "";
  merken({ ...m, satz: [...m.satz, nr] });
  return text;
}
// Welche Plätze seit dem letzten Mal aufgegangen sind (beim allerersten Mal keiner)
export function neuOffen(offen) {
  const m = merk(), neu = m.offen ? offen.filter((nr) => !m.offen.includes(nr)) : [];
  if (!m.offen || neu.length) merken({ ...m, offen });
  return neu;
}

// offsetLeft statt getBoundingClientRect, weil die Tafel gezoomt ist
function punkt(q, nr) {
  const m = q("#mechbild"), d = DROHNE[nr] && q(DROHNE[nr]);
  if (d) return [d.offsetLeft + d.offsetWidth / 2, d.offsetTop + d.offsetHeight / 2];
  const [x, y] = platz(nr)?.ziel || [0.5, 0.3];
  return [m.offsetLeft + x * m.offsetWidth, m.offsetTop + y * m.offsetHeight];
}

export function linienZeichnen(q) {
  const b = q("#buehne"), svg = q("#zlinien");
  if (!b.offsetWidth) return;
  const m = q("#mechbild");
  for (const [nr, [x, y, w]] of Object.entries(DROHNEN_ORT)) {
    const breit = w * m.offsetWidth, hoch = breit * 0.81;
    Object.assign(q(DROHNE[nr]).style, { width: breit + "px", height: hoch + "px", left: m.offsetLeft + x * m.offsetWidth - breit / 2 + "px", top: m.offsetTop + y * m.offsetHeight - hoch / 2 + "px" });
  }
  svg.setAttribute("viewBox", `0 0 ${b.offsetWidth} ${b.offsetHeight}`);
  const an = svg.querySelector("g.an")?.dataset.l; // Neuzeichnen nach Größenwechsel darf die gewählte Linie nicht löschen
  svg.innerHTML = PLAETZE.map((p, i) => {
    // Die Linie beginnt unten an der Bühne, über der Kachel. Zwei Kacheln je Spalte: leicht versetzt.
    const k = q(`[data-nr="${p.nr}"]`), breit = i === 6, x = breit ? b.offsetWidth * 0.93 : k.offsetLeft + k.offsetWidth * (i < 3 ? 0.4 : 0.6), y = b.offsetHeight, [zx, zy] = punkt(q, p.nr);
    if (DROHNE[p.nr] && q(DROHNE[p.nr]).hidden) return "";
    return `<g data-l="${p.nr}"><path pathLength="1" d="M${x} ${y}V${y - 14}L${zx} ${zy}"/><path class="lauf" pathLength="1" d="M${x} ${y}V${y - 14}L${zx} ${zy}"/><circle cx="${zx}" cy="${zy}" r="3"/></g>`;
  }).join("");
  if (an) svg.querySelector(`[data-l="${an}"]`)?.classList.add("an");
}

// Ausrüsten: Zahlen und Licht antworten sofort, Drohnen kommen angeflogen, danach bringt ein Greifarm das Teil (js/zentrale-arme.js).
// Ein Tipp auf die Bühne springt ans Ende. Der Mech bleibt stehen, nur das Licht antwortet.
let laufend = [];
export function ueberspringen() {
  const n = laufend.length;
  for (const a of laufend.splice(0)) a.finish();
  return n > 0;
}
function starten(e, bilder, o) {
  const a = e.animate(bilder, o);
  laufend.push(a);
  a.onfinish = () => {
    laufend = laufend.filter((x) => x !== a);
    if (e.classList.contains("weg")) e.remove();
  };
  return a;
}
// Die Zahlen oben antworten auf den Ausbau: Sie zählen schon hoch (js/tipp.js), hier leuchten sie dazu kurz auf
const zahlPuls = (q) => {
  for (const id of ["#dps", "#kk2"]) starten(q(id), [{ scale: 1, filter: "brightness(1)" }, { scale: 1.22, filter: "brightness(1.8)", offset: 0.3 }, { scale: 1, filter: "brightness(1)" }], { duration: 520, delay: 460 });
};

// Ketten je Evo: [Unterkante, Mitte, Breite] als Anteil von #mechbild, im Browser aus dem gemalten Bild gemessen (unterste Zeile mit Deckkraft über 60).
// Harry 28.12.: „Alle mechs stehen nicht auf der Plattform“. css/zentrale.css stellt damit jede Kette auf dieselbe Linie der Plattform.
export const KETTE = { 1: [0.984, 0.502, 0.837], 2: [0.990, 0.477, 0.836], 3: [0.990, 0.477, 0.838], 4: [0.990, 0.477, 0.837], 5: [0.990, 0.477, 0.837], 6: [0.990, 0.477, 0.837], 7: [0.990, 0.477, 0.837], 8: [0.990, 0.477, 0.836], 9: [0.990, 0.477, 0.836], 10: [0.990, 0.480, 0.830], 11: [0.990, 0.481, 0.828], 12: [0.990, 0.491, 0.848] };
export function aufstellen(q, evo) {
  const [u, x, w] = KETTE[evo] || KETTE[1], s = q("#buehne").style;
  s.setProperty("--ku", u), s.setProperty("--kx", x), s.setProperty("--kw", w);
}

// Hebebühne: Beim Öffnen fährt sie den Mech von unten herauf, die Scheinwerfer gehen nacheinander an (css/zentrale.css, Klasse „auf“).
const TIEF = 150; // so tief liegt die Bühne ganz unter dem Rand
// Die Punkte der Plätze (#zlinien) sitzen am Mech und fahren mit
const hub = (q, bilder, o) => ["#plattform", "#mechbild", "#zlinien"].map((id) => starten(q(id), bilder, o));
let zuletztAuf = 0;
export function auffahren(q) {
  const b = q("#buehne");
  if (Date.now() - zuletztAuf < 1500) return; // die Seite meldet sich beim Öffnen manchmal zweimal
  b.classList.remove("auf");
  void b.offsetWidth; // Scheinwerfer von vorn
  b.classList.add("auf");
  if (ruhig() || !b.getClientRects().length) return;
  zuletztAuf = Date.now();
  ueberspringen();
  hub(q, [{ transform: `translateY(${TIEF}px)` }, { transform: "translateY(-3px)", offset: 0.86 }, { transform: "none" }], { duration: 760, easing: "cubic-bezier(.2,.7,.3,1)" });
}
// Anderer Mech (Aussehen, neue Evo): Der alte fährt hinunter, unten wird getauscht, der neue fährt herauf.
// tun() läuft genau einmal, auch ohne Bewegung und wenn ein Tipp sie überspringt.
export function wechseln(q, tun) {
  const b = q("#buehne");
  if (ruhig() || !b.getClientRects().length) return tun();
  ueberspringen();
  let getan = false;
  const einmal = () => getan || ((getan = true), tun());
  const [a] = hub(q, [{ transform: "none" }, { transform: `translateY(${TIEF}px)`, offset: 0.4 }, { transform: `translateY(${TIEF}px)`, offset: 0.52 }, { transform: "translateY(-3px)", offset: 0.93 }, { transform: "none" }], { duration: 980, easing: "ease-in-out" });
  const fertig = a.onfinish;
  a.onfinish = () => (fertig(), einmal());
  setTimeout(einmal, 450); // unten angekommen
  starten(q("#mechbild"), [{ filter: "brightness(1)" }, { filter: "brightness(1.7)", offset: 0.3 }, { filter: "brightness(1)" }], { duration: 380, delay: 900 });
}
export function ausruesten(q, nr) {
  ueberspringen();
  const b = q("#buehne");
  if (ruhig() || !b.getClientRects().length) return;
  zahlPuls(q);
  const antwort = (delay) => starten(q("#mechbild"), [{ filter: "brightness(1)" }, { filter: "brightness(1.7)", offset: 0.25 }, { filter: "brightness(1)" }], { duration: 380, delay });
  // Hält gerade ein Arm die Drohne, fliegt sie nicht weg
  const fliegt = DROHNE[nr] && !armArbeitet(nr);
  if (fliegt) andocken({ drohne: q(DROHNE[nr]), seite: nr === 2 ? -1 : 1, starten });
  antwort(fliegt ? KONTAKT : 0);
  armAuftrag(q, nr, true);
}
