// Kommandozentrale: Hologramm des aktuellen Mechs über dem Pult (Harry 28.12.2026). Der Umriss wird aus #mechbild gerechnet,
// es gibt kein eigenes Bild. Aufrufer ist malen() in js/artefakt-ui.js. Bewegung und Farben stehen in css/zentrale-holo.css.
const FARBE = "#52e5ff"; // Holo-Blau für jeden Mech (Harry 28.12.: „das holo sollte in holo blau sein“), wie --zh in css/zentrale-holo.css
const B = 288, H = 246; // Umriss in Bildpunkten, gleiche Form wie #mechbild
export const holoHtml = `<i id="zholo" aria-hidden="true"><i class="zh-kegel"></i><i class="zh-ring a"><i></i></i><i class="zh-ring b"><i></i></i><canvas class="zh-bild" width="${B}" height="${H}"></canvas><canvas class="zh-an" width="${B}" height="${H}"></canvas><i class="zh-scan"></i><svg class="zh-linien" viewBox="0 0 100 85.4"></svg><b class="zh-wert"><small></small><span></span></b></i>`;

// Welcher Teil leuchtet zu welchem Platz: Mitte x, y und Radius x, y als Anteil vom Bild. Ohne Eintrag leuchtet der ganze Mech.
export const TEIL = { 0: [0.48, 0.85, 0.5, 0.2], 1: [0.5, 0.61, 0.17, 0.15], 2: [0.09, 0.12, 0.14, 0.16], 5: [0.84, 0.17, 0.17, 0.17], 7: [0.79, 0.59, 0.27, 0.15], 8: [0.21, 0.46, 0.2, 0.3] };
// Feine Linien vom Wert oben zu Waffe, Schild und Sammel-Drohne (Prozent der Breite)
const LINIEN = { 7: "M62 -2L88 14V46", 6: "M50 -2V6", 2: "M38 -2L18 4L12 7" };
const KUPPEL = "M8 78A44 74 0 0 1 96 78";

// Kanten finden (Sobel): innen feine Linien, außen der Umriss. Liefert je Bildpunkt eine Deckkraft von 0 bis 255.
export function kanten(d, b, h) {
  const hell = new Float32Array(b * h), aus = new Uint8ClampedArray(b * h);
  for (let i = 0; i < hell.length; i++) hell[i] = ((d[i * 4] * 0.3 + d[i * 4 + 1] * 0.6 + d[i * 4 + 2] * 0.1) * 0.55 + 115) * (d[i * 4 + 3] / 255);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < b - 1; x++) {
      const i = y * b + x, o = i - b, u = i + b;
      const gx = hell[o + 1] + 2 * hell[i + 1] + hell[u + 1] - hell[o - 1] - 2 * hell[i - 1] - hell[u - 1];
      const gy = hell[u - 1] + 2 * hell[u] + hell[u + 1] - hell[o - 1] - 2 * hell[o] - hell[o + 1];
      aus[i] = Math.max(0, Math.hypot(gx, gy) - 40) * 1.15 + (d[i * 4 + 3] > 60 ? 38 : 0); // leichte Füllung, damit der Mech Masse hat
    }
  return aus;
}

const roh = Object.assign(globalThis.document?.createElement("canvas") || {}, { width: B, height: H });
function umriss(q, farbe) {
  const c = roh.getContext("2d", { willReadFrequently: true });
  c.clearRect(0, 0, B, H);
  c.drawImage(q("#mechbild"), 0, 0, B, H);
  const bild = c.getImageData(0, 0, B, H), k = kanten(bild.data, B, H), [r, g, b] = [1, 3, 5].map((i) => parseInt(farbe.slice(i, i + 2), 16));
  if (!k.some((x) => x)) return false; // Mech noch nicht geladen
  for (const [ziel, weiss, mal] of [[".zh-bild", 0.4, 1], [".zh-an", 0.75, 1.6]]) {
    k.forEach((a, i) => bild.data.set([r + (255 - r) * weiss, g + (255 - g) * weiss, b + (255 - b) * weiss, a * mal], i * 4));
    q(ziel).getContext("2d").putImageData(bild, 0, 0);
  }
  return true;
}
// Die Drohnen stehen im Spiel als eigene Bilder neben dem Mech, im Hologramm als kleine Zeichen
const drohne = (x, y, nr) => `<path class="zh-teil" data-t="${nr}" d="M${x - 6} ${y}l4 -3h4l4 3l-4 3h-4zM${x - 9} ${y - 4}h6M${x + 3} ${y - 4}h6"/>`;

let evo = 0, versuche = 0, naechster = 0, gewaehlt = -2, dran = 0, wechsel = 0, zuletzt = "", gemessen = null;
// Bei jedem gemalten Bild der Zentrale. platz = offener Platz oder -1. werte = [{ nr, name, wert }], nur was es wirklich gibt.
export function holoTakt(q, { ansicht, platz, werte, jetzt }) {
  const holo = q("#zholo"), ruhig = window.EFFEKTE === "aus" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (evo !== ansicht) (evo = ansicht), (versuche = 5), (naechster = 0);
  if (versuche && jetzt >= naechster) {
    // Beim Mech-Wechsel malt #mechbild kurz noch den alten Mech, deshalb mehrmals
    if (umriss(q, FARBE)) versuche--, holo.classList.add("da");
    naechster = jetzt + 600;
  }
  // Wenig Höhe (Auswahl offen auf kleinen Handys): kleiner statt oben abgeschnitten
  // Gemessen nur bei neuer Größe, nicht bei jedem Bild (Akku)
  const buehne = q("#buehne");
  if (gemessen !== buehne) {
    gemessen = buehne;
    new ResizeObserver(() => {
      const s = Math.max(0.55, Math.min(1, (buehne.offsetHeight - 122) / 172)).toFixed(2);
      if (holo.dataset.s !== s) holo.style.scale = holo.dataset.s = s;
    }).observe(buehne);
  }
  if (gewaehlt !== platz) {
    gewaehlt = platz;
    holo.classList.toggle("an", platz >= 0);
    const [x, y, rx, ry] = TEIL[platz] || [0.5, 0.5, 9, 9];
    [x, y, rx, ry].forEach((v, i) => holo.style.setProperty("--t" + i, v * 100 + "%"));
    wechsel = 0;
  }
  if (!werte.length) return;
  const fest = werte.findIndex((w) => w.nr === platz);
  if (fest >= 0) dran = fest;
  else if (ruhig || platz >= 0) dran = 0;
  else if (jetzt >= wechsel) (dran = wechsel ? dran + 1 : 0), (wechsel = jetzt + (window.EFFEKTE === "voll" ? 2600 : 4000));
  dran %= werte.length;
  const w = werte[dran], da = werte.map((x) => x.nr).join(), neu = [w.nr, w.wert, platz, da].join("|");
  if (neu === zuletzt) return;
  zuletzt = neu;
  q(".zh-wert small").textContent = w.name;
  q(".zh-wert span").textContent = w.wert;
  q(".zh-linien").innerHTML = (da.split(",").includes("6") ? `<path class="zh-teil kuppel" data-t="6" d="${KUPPEL}"/>` : "") + (da.split(",").includes("2") ? drohne(12, 10, 2) : "") + (da.split(",").includes("5") ? drohne(88, 12, 5) : "") + Object.entries(LINIEN).filter(([nr]) => da.split(",").includes(nr)).map(([nr, d]) => `<path data-l="${nr}" d="${d}"/>`).join("");
  for (const e of q(".zh-linien").children) e.classList.toggle("an", e.dataset.t === String(platz) || (e.dataset.l === String(w.nr) && (platz < 0 || w.nr === platz)));
}
