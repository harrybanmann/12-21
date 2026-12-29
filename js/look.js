// Aussehen der Oberfläche (Harry 29.12.2026, nach der Website): gemaltes Metall je Mech, cremefarbene Schrift, eine Lampe als einziger Glanz.
// Die Teile liegen fertig in bilder/look/metall/<evo>/. Geladen werden nur die des gewählten Mechs. Als CSS-Variablen wirken sie auch in den Schatten-Bereichen (css/look.css).
import { NEON_FARBEN } from "./farben.js?v=194";
import { nachStart } from "./buehne.js?v=194";
const TEILE = ["knopf", "kachel", "schild", "cockpit", "traeger", "rund", "griff", "schliessen", "rahmen", "balken"];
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
];
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => "#" + c.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
const mal = (h, t) => hex(rgb(h).map((x) => x * t));
const verlauf = (h, a, b) => `linear-gradient(${mal(h, a)}, ${mal(h, b)})`;
const hell = (h) => rgb(h).reduce((s, x, i) => s + (x / 255) ** 2.2 * [0.2126, 0.7152, 0.0722][i], 0);

// Gewählt 1 bis 12 zählt nur, wenn der Mech schon freigespielt ist. 0 oder zu hoch = wie der getragene Mech.
export const lookNr = (wahl, evo, getragen) => (Number.isInteger(wahl) && wahl >= 1 && wahl <= evo ? wahl : getragen);

// schrift 0 = Lampe des Mechs, sonst die gewählte Neonfarbe. Sie färbt nur Lampe, Auswahl und Balken, nie das Metall oder die Schrift.
export function variablen({ rahmen, schrift }) {
  const [creme, leise, lampe, kante, boden] = METALL[rahmen - 1];
  return {
    "--creme": creme,
    "--neon": creme,
    "--neon-text": creme,
    "--leise": leise,
    "--lampe": schrift ? NEON_FARBEN[schrift - 1].farbe : lampe,
    "--metall": kante,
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
const spaeter = () => Promise.race([nachStart, new Promise((ok) => addEventListener("click", (e) => e.target.closest?.("#leiste, #kopf") && ok(), true))]);
let rest;

// Erst laden, dann einsetzen: So bleibt beim Wechsel des Mechs das alte Metall stehen, bis das neue da ist
const laden = (evo, teil) =>
  new Promise((ja, nein) => {
    const b = new Image(), adresse = new URL(`../bilder/look/metall/${evo}/${teil}.webp${new URL(import.meta.url).search}`, import.meta.url).href;
    b.onload = () => ja(adresse);
    b.onerror = nein;
    b.src = adresse;
  });

let jetzt = "", gezeigt = 0;
// Darf bei jedem Bild aufgerufen werden: ohne neue Wahl passiert nichts.
export function lookAnwenden(wahl) {
  const { rahmen } = wahl, neu = rahmen + "/" + wahl.schrift, wurzel = document.documentElement;
  if (neu === jetzt) return;
  jetzt = neu;
  for (const [k, v] of Object.entries(variablen(wahl))) wurzel.style.setProperty(k, v);
  if (gezeigt === rahmen) return;
  gezeigt = rahmen;
  for (const t of TEILE)
    (SOFORT.includes(t) ? Promise.resolve() : (rest ??= spaeter())).then(() => gezeigt === rahmen && laden(rahmen, t)).then(
      (u) => u && gezeigt === rahmen && wurzel.style.setProperty("--teil-" + t, `url("${u}")`),
      () => gezeigt === rahmen && (gezeigt = 0), // ohne Netz bleibt der einfache Rand aus css/look.css, die nächste Wahl versucht es neu
    );
}
