// Aussehen der Oberfläche (Harry 28.12.2026): Rahmen, Schrift und Schild haben je zwölf Farben, eine je Mech.
// Die Blechfarben stehen in data/look.json, die Neonfarben für Schrift und Schild in js/farben.js.
// Hier werden die grauen Metallteile eingefärbt und als CSS-Variablen an die Seite gehängt. Sie wirken auch in den Schatten-Bereichen (css/look.css).
import { NEON_FARBEN } from "./farben.js?v=192";
import { nachStart } from "./buehne.js?v=192";
const TEILE = ["knopf", "kachel", "schild", "cockpit", "rund", "griff", "schliessen", "rahmen", "balken"], DUNKEL = [9, 14, 19];
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => "#" + c.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
export const mische = (a, b, t) => hex(rgb(a).map((x, i) => x + (rgb(b)[i] - x) * t));

const hell = (h) => rgb(h).reduce((s, x, i) => s + (x / 255) ** 2.2 * [0.2126, 0.7152, 0.0722][i], 0);

// Gewählt 1 bis 12 zählt nur, wenn der Mech schon freigespielt ist. 0 oder zu hoch = wie der getragene Mech.
export const lookNr = (wahl, evo, getragen) => (Number.isInteger(wahl) && wahl >= 1 && wahl <= evo ? wahl : getragen);

// Graues Metall mal Farbe, helle Kanten laufen nach Weiß
export function faerben(d, farbe) {
  for (let i = 0; i < d.length; i += 4) {
    const y = d[i] / 176;
    for (let k = 0; k < 3; k++) d[i + k] = y < 1 ? farbe[k] * y : farbe[k] + (255 - farbe[k]) * Math.min(1, (y - 1) / 0.62) * 0.75;
  }
  return d;
}

const kontrast = (a, b) => (Math.max(hell(a), hell(b)) + 0.05) / (Math.min(hell(a), hell(b)) + 0.05);

// Alle Farben als CSS-Variablen. Längere Texte sind ruhiger: die Neonfarbe halb nach Hellgrau gemischt.
export function variablen(bleche, { rahmen, schrift }) {
  const stahl = bleche[rahmen - 1], dunkel = mische(hex(DUNKEL), stahl, 0.17);
  let neon = NEON_FARBEN[schrift - 1].farbe;
  while (kontrast(neon, dunkel) < 5) neon = mische(neon, "#ffffff", 0.06); // Rubin, Violett und Saphir sind als Schrift sonst zu dunkel
  return {
    "--stahl": stahl,
    "--stahl-dunkel": dunkel,
    "--stahl-tief": mische(hex(DUNKEL), stahl, 0.08),
    // Text direkt auf dem Blech: dunkel oder hell, was besser lesbar ist
    "--stahl-schrift": hell(stahl) > 0.19 ? "#12161a" : "#f6f0e2",
    "--neon": neon,
    "--neon-text": mische(neon, "#e6edf3", 0.65),
  };
}

// Beim Start sieht man nur diese Teile. Der Rest kommt, sobald die Bühne steht oder jemand ein Menü öffnet
const SOFORT = ["knopf", "kachel", "schild", "cockpit"];
const spaeter = () => Promise.race([nachStart, new Promise((ok) => addEventListener("click", (e) => e.target.closest?.("#leiste, #kopf") && ok(), true))]);
let rest;

const bilder = {}, adressen = {};
const bild = (n) =>
  (bilder[n] ??= new Promise((ja, nein) => {
    const b = new Image();
    b.onload = () => ja(b);
    b.onerror = () => (delete bilder[n], nein());
    b.src = new URL("../bilder/look/" + n + ".webp" + new URL(import.meta.url).search, import.meta.url);
  }));

async function teilMalen(name, farbe) {
  const [stahl, rost] = await Promise.all([bild(name + "-stahl"), bild(name + "-rost")]);
  const c = document.createElement("canvas");
  c.width = stahl.width;
  c.height = stahl.height;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(stahl, 0, 0);
  const p = g.getImageData(0, 0, c.width, c.height);
  faerben(p.data, farbe);
  g.putImageData(p, 0, 0);
  g.drawImage(rost, 0, 0);
  const b = await new Promise((ja) => c.toBlob(ja));
  c.width = 0; // gibt den Speicher auf dem iPhone sofort frei
  return URL.createObjectURL(b);
}

let jetzt = "", gemalt = 0;
// Darf bei jedem Bild aufgerufen werden: ohne neue Wahl passiert nichts.
export function lookAnwenden(bleche, wahl) {
  const { rahmen } = wahl, neu = rahmen + "/" + wahl.schrift, wurzel = document.documentElement;
  if (neu === jetzt) return;
  jetzt = neu;
  for (const [k, v] of Object.entries(variablen(bleche, wahl))) wurzel.style.setProperty(k, v);
  if (gemalt === rahmen) return;
  gemalt = rahmen;
  for (const t of TEILE)
    (SOFORT.includes(t) ? Promise.resolve() : (rest ??= spaeter())).then(() => gemalt === rahmen && teilMalen(t, rgb(bleche[rahmen - 1]))).then(
      (u) => {
        if (!u) return;
        if (gemalt !== rahmen) return URL.revokeObjectURL(u); // inzwischen eine andere Farbe gewählt
        const alt = adressen[t];
        adressen[t] = u;
        wurzel.style.setProperty("--teil-" + t, `url("${u}")`);
        if (alt) setTimeout(() => URL.revokeObjectURL(alt), 2000);
      },
      () => gemalt === rahmen && (gemalt = 0), // ohne Netz bleibt der einfache Rand aus css/look.css, die nächste Wahl versucht es neu
    );
}
