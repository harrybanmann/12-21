// Aussehen der Oberfläche (Harry 29.12.2026, nach der Website): gemaltes Metall je Mech, cremefarbene Schrift, eine Lampe als einziger Glanz.
// Die Teile liegen fertig in bilder/look/metall/<evo>/. Geladen werden nur die des gewählten Mechs. Als CSS-Variablen wirken sie auch in den Schatten-Bereichen (css/look.css).
import { NEON_FARBEN } from "./farben.js?v=232";
import { nachStart } from "./buehne.js?v=232";
const TEILE = ["knopf", "kachel", "schild", "cockpit", "traeger", "rund", "griff", "schliessen", "rahmen", "balken"];
// Gemalte Zusatzteile: bisher für Mech 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11 und 12 da
const GEMALT = { 1: ["reiter", "kopf"], 2: ["reiter", "kopf"], 3: ["reiter", "kopf"], 4: ["reiter", "kopf"], 5: ["reiter", "kopf"], 6: ["reiter", "kopf"], 7: ["reiter", "kopf"], 8: ["reiter", "kopf"], 9: ["reiter", "kopf"], 10: ["reiter", "kopf"], 11: ["reiter", "kopf"], 12: ["reiter", "kopf"], 13: ["reiter", "kopf"], 14: ["reiter", "kopf"], 15: ["reiter", "kopf"], 16: ["reiter", "kopf"], 17: ["reiter", "kopf"], 18: ["reiter", "kopf"], 19: ["reiter", "kopf"], 20: ["reiter", "kopf"], 21: ["reiter", "kopf"], 22: ["reiter", "kopf"], 23: ["reiter", "kopf"], 24: ["reiter", "kopf"] };
// Je Mech: Schrift, leise Schrift, Licht der Lampe, Kante, Bodenton
const METALL = [
  ["#f6ead2", "#cdbfa6", "#ffbf5e", "#6d5a4a", "#37322c"], // Rost
  ["#f1eeda", "#c3c6a8", "#a9e2f5", "#5d6844", "#30342a"], // Oliv
  ["#f7e9dd", "#d3bcb2", "#ff8f7d", "#7a3a38", "#33292a"], // Rot
  ["#efeaf6", "#c2bbd2", "#6fe9e2", "#5b4784", "#2c2a35"], // Violett
  ["#eef0ee", "#b9c3d2", "#a8dcff", "#41639a", "#292e38"], // Blau
  ["#f6ecd2", "#cfc19c", "#ffe3a6", "#7c6a43", "#353023"], // Wüste
  ["#f3f0ea", "#c3c5c6", "#ffa552", "#7b8086", "#2e3032"], // Silber
  ["#eef6f6", "#b3cbd4", "#9af2ff", "#4f8398", "#26323a"], // Eis
  ["#f0f0dc", "#bfcaae", "#a2ff8c", "#557a3e", "#2b3228"], // Grün
  ["#f5ead0", "#cbbf9f", "#7fd2ff", "#8a6a30", "#292b2f"], // Schwarz-Gold
  ["#f8e8da", "#d2bcae", "#ff9a55", "#6a4438", "#312826"], // Lava
  ["#faf4e8", "#d2c8b8", "#9ad8ff", "#8f8064", "#38342f"], // Perle
  // 13 bis 24: neutrale Metalle, Metall n erst mit Mech n
  ["#eceae6", "#bcb8b1", "#ffb45c", "#4a4440", "#262423"], // Gusseisen
  ["#eef1f4", "#bdc5cd", "#bfe2ff", "#6f7881", "#2b2f33"], // Stahl
  ["#f4f7f8", "#c6ced2", "#c4f0ff", "#9aa4a9", "#303437"], // Edelstahl
  ["#f7f8f8", "#cdd1d2", "#d6ecff", "#b0b4b6", "#34373a"], // Aluminium
  ["#fbeadc", "#d9bca6", "#ffc08a", "#8a5233", "#332620"], // Kupfer
  ["#f7ecd6", "#d2c09c", "#ffd48a", "#7a5c2e", "#2f2a1e"], // Bronze
  ["#fbf2d2", "#d8c998", "#ffe08a", "#a8893f", "#332e1f"], // Messing
  ["#fff3cc", "#e0cb90", "#ffd766", "#b8912e", "#342c1a"], // Gold
  ["#f6fbff", "#c5d4e0", "#a8e6ff", "#8fa3b3", "#262c33"], // Chrom
  ["#f4efe8", "#c9bfb3", "#ffd2a8", "#837a70", "#302d2a"], // Titan
  ["#e9ebee", "#b2b7bf", "#c9d6e6", "#565b63", "#212327"], // Wolfram
  ["#eef0f2", "#b7bcc4", "#dfe6ee", "#4a4f57", "#202226"], // Carbon
];
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => "#" + c.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
const mal = (h, t) => hex(rgb(h).map((x) => Math.min(255, x * t)));
const verlauf = (h, a, b) => `linear-gradient(${mal(h, a)}, ${mal(h, b)})`;
const hell = (h) => rgb(h).reduce((s, x, i) => s + (x / 255) ** 2.2 * [0.2126, 0.7152, 0.0722][i], 0);

// Gewählt 1 bis 12 zählt nur, wenn der Mech schon freigespielt ist. 0 oder zu hoch = wie der getragene Mech.
export const lookNr = (wahl, evo, getragen) => (Number.isInteger(wahl) && wahl >= 1 && (wahl > 12 ? wahl - 12 : wahl) <= evo ? wahl : getragen);
export const METALLE = ["Gusseisen", "Stahl", "Edelstahl", "Aluminium", "Kupfer", "Bronze", "Messing", "Gold", "Chrom", "Titan", "Wolfram", "Carbon"];
export const metallFarbe = (n) => verlauf(METALL[n + 11][3], 1.35, 0.7);

// schrift 0 = Lampe des Mechs, sonst die gewählte Neonfarbe. Sie färbt nur Lampe, Auswahl und Balken, nie das Metall oder die Schrift.
const misch = (a, b, t) => hex(rgb(a).map((x, i) => x + (rgb(b)[i] - x) * t));
export function variablen({ rahmen, schrift, ton }) {
  let [creme, leise, lampe, kante, boden] = METALL[rahmen - 1];
  if (ton) (lampe = misch(ton, "#ffffff", 0.3)), (kante = misch(ton, "#000000", 0.35)), (boden = misch("#17171b", ton, 0.16));
  return {
    "--creme": creme,
    "--neon": creme,
    "--neon-text": creme,
    "--leise": leise,
    "--lampe": schrift ? NEON_FARBEN[schrift - 1].farbe : lampe,
    "--metall": kante,
    "--wahl": mal(kante, 1.6),
    // Gusseisen, Wolfram, Carbon: Schließen-Knopf aufhellen, sonst ist das X dunkel auf dunkel
    "--x-hell": [13, 23, 24].includes(rahmen) ? "brightness(2.4)" : "none",
    "--stahl": kante,
    "--stahl-dunkel": mal(boden, 0.6),
    "--stahl-tief": mal(boden, 0.49),
    // Text direkt auf der Kantenfarbe: dunkel oder hell, was besser lesbar ist
    "--stahl-schrift": hell(kante) > 0.19 ? "#12161a" : "#fff8ea",
    "--grund": verlauf(boden, 0.9, 0.6),
    "--grund-oben": verlauf(boden, 1, 0.69),
    "--grund-unten": verlauf(boden, 0.76, 0.49),
  };
}

// Beim Start sieht man nur diese Teile. Der Rest kommt, sobald die Bühne steht oder jemand ein Menü öffnet
const SOFORT = ["knopf", "kachel", "cockpit"];
let restDarf = false, rest;
const spaeter = () => (rest ??= Promise.race([nachStart, new Promise((ok) => addEventListener("click", (e) => e.target.closest?.("#leiste, #kopf") && ok(), true))]).then(() => (restDarf = true)));

let jetzt = "", gezeigt = "", lauf = 0, unterwegs = [];
const da = new Map(); // Teil -> Bild des gezeigten Mechs. Das Bild wird festgehalten, damit der Browser es nicht neu entpackt
// Umfärben in die gewählte Farbe: Helligkeit und Rost bleiben, nur der Farbton wechselt
const getoent = new Map(); // shortcut: gefärbte Bilder bleiben bis zum Neuladen, bei 13 Farben wenige MB
const toenen = async (b, ton) => {
  const c = Object.assign(document.createElement("canvas"), { width: b.naturalWidth, height: b.naturalHeight }), g = c.getContext("2d");
  g.drawImage(b, 0, 0);
  g.globalCompositeOperation = "color";
  g.fillStyle = ton;
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "destination-in";
  g.drawImage(b, 0, 0);
  const neu = new Image();
  neu.src = URL.createObjectURL(await new Promise((ok) => c.toBlob(ok)));
  await neu.decode();
  return neu;
};
const laden = async (evo, teil, ton) => {
  const key = evo + teil + ton;
  if (getoent.has(key)) return [teil, getoent.get(key)];
  const b = new Image();
  unterwegs.push(b);
  b.src = new URL(`../bilder/look/metall/${evo}/${teil}.webp${new URL(import.meta.url).search}`, import.meta.url).href;
  await b.decode();
  if (!ton) return [teil, b];
  const neu = await toenen(b, ton);
  getoent.set(key, neu);
  return [teil, neu];
};

// Ein geladenes Bild fehlt als CSS-Hintergrund trotzdem noch ein Bild lang. Darum wird es vor dem Wechsel einmal unsichtbar klein gezeichnet
let probe;
const vorzeichnen = async (teile) => {
  if (!probe) {
    probe = document.createElement("i");
    probe.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;pointer-events:none;z-index:-1";
    document.body.append(probe);
  }
  probe.style.backgroundImage = teile.map(([, b]) => `url("${b.src}")`).join();
  for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
  return teile;
};

// Darf bei jedem Bild aufgerufen werden: ohne neue Wahl passiert nichts.
// Wechselt der Mech, bleibt das alte Aussehen ganz stehen, bis alle neuen Teile da sind. Farben und Metall wechseln dann in einem Zug.
export function lookAnwenden(wahl) {
  const { rahmen, ton = "" } = wahl, satz = rahmen + ton, neu = satz + "/" + wahl.schrift, stil = document.documentElement.style;
  if (neu === jetzt) return;
  jetzt = neu;
  const nr = ++lauf, wechsel = gezeigt && gezeigt !== satz;
  for (const b of unterwegs) if (!b.complete) b.src = ""; // was noch zu einer alten Wahl lädt, bricht ab
  unterwegs = [];
  const farben = () => {
    for (const [k, v] of Object.entries(variablen(wahl))) stil.setProperty(k, v);
    gezeigt = satz;
  };
  const einsetzen = (teile) => {
    if (nr !== lauf) return;
    if (gezeigt !== satz) farben(), da.clear();
    // Ohne eigene Zusatzteile nehmen Kopfzeile und Reiter Schild und Knopf desselben Mechs
    for (const [t, ersatz] of [["reiter", "knopf"], ["kopf", "schild"]]) if (!GEMALT[rahmen]) stil.setProperty("--teil-" + t, `var(--teil-${ersatz})`);
    for (const [t, b] of teile) da.set(t, b), stil.setProperty("--teil-" + t, `url("${b.src}")`);
  };
  // Ohne Netz bleibt das alte Aussehen (beim Start der einfache Rand aus css/look.css), nach 10 Sekunden der nächste Versuch
  const nochmal = () => nr === lauf && setTimeout(() => nr === lauf && (jetzt = ""), 10000);
  const holen = (teile) => Promise.all(teile.map((t) => laden(rahmen, t, ton))).then((teile) => (nr === lauf && wechsel ? vorzeichnen(teile) : teile)).then(einsetzen);
  if (!wechsel) farben();
  const fehlt = TEILE.concat(GEMALT[rahmen] || []).filter((t) => wechsel || !da.has(t));
  if (wechsel && da.size > SOFORT.length) return void holen(fehlt).catch(nochmal);
  const zuerst = fehlt.filter((t) => SOFORT.includes(t) || restDarf), dann = fehlt.filter((t) => !zuerst.includes(t));
  // Beim allerersten Start erscheint jedes Teil, sobald es da ist
  const erst = wechsel ? holen(zuerst) : Promise.all(zuerst.map((t) => holen([t])));
  erst.then(() => dann.length && spaeter().then(() => nr === lauf && holen(dann))).catch(nochmal);
}
