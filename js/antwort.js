// Knöpfe antworten (Harry 28.12.2026): Grau sagt warum, Wackeln heißt „geht nicht“, Ladekreis und Haken beim Speichern, „Kopiert“ im Knopf.
// „Effekte aus“ und „weniger Bewegung“: kein Wackeln, kein Kreisen, die Texte bleiben. Alles wird auch vorgelesen.
import { zahl } from "./format.js?v=230";
import { ruhig } from "./tipp.js?v=230";
import { restKurz } from "./bauzeit.js?v=230";

// Harry 01.01.: im grauen Knopf steht auch, wann das Geld reicht (js/main.js meldet das Einkommen je Sekunde)
let proSek = () => 0;
export const einkommenMelden = (f) => (proSek = f);
export function fehlen(preis, da, geld = true) {
  const s = geld && proSek() > 0 ? (preis - da) / proSek() : Infinity;
  return "Dir fehlen " + zahl(Math.ceil(preis - da)) + (s < 360000 ? " · in " + restKurz(s) : "");
}

// Für Vorlese-Hilfen: der Bereich steht immer da, sonst wird der erste Text verschluckt
let ohr;
export function sagen(text) {
  if (!ohr) {
    ohr = Object.assign(document.createElement("div"), { className: "nur-vorlesen" });
    ohr.setAttribute("role", "status");
    document.body.append(ohr);
  }
  ohr.textContent = "";
  setTimeout(() => (ohr.textContent = text), 50); // auch derselbe Satz wird so noch einmal gelesen
}

export function wackeln(e) {
  if (!ruhig()) e?.animate([0, -6, 5, -4, 2, 0].map((x) => ({ translate: x + "px" })), { duration: 280, easing: "ease-out" });
}

// Grau mit Grund, "" macht den Knopf wieder normal. Nicht „disabled“: das schluckt den Tipp und wird oft nicht vorgelesen.
export function grau(b, grund) {
  let s = b.querySelector(":scope > .warum");
  b.classList.toggle("grau", !!grund);
  if (!grund) return b.removeAttribute("aria-disabled"), s?.remove();
  b.setAttribute("aria-disabled", "true");
  if (!s) b.append((s = Object.assign(document.createElement("small"), { className: "warum" })));
  if (s.textContent !== grund) s.textContent = grund;
}

// Ein Tipp auf einen grauen Knopf tut nichts außer wackeln und den Grund vorlesen.
// „arm“ sind die grauen Knöpfe der neuen Seiten; die melden den Grund danach selbst.
if (typeof document !== "undefined") addEventListener("click", (e) => {
  const b = e.composedPath().find((n) => n.tagName === "BUTTON");
  if (!b) return;
  if (b.dataset.stand) return e.stopImmediatePropagation(); // zeigt gerade Kreis, Haken oder „Kopiert“
  if (b.classList.contains("arm")) return wackeln(b);
  if (!b.classList.contains("grau")) return;
  e.stopImmediatePropagation();
  wackeln(b);
  sagen(b.querySelector(".warum").textContent);
}, true);

// Der Knopf zeigt kurz etwas anderes und springt dann zurück
function zeigen(b, stand, text) {
  if (!b.vorher) {
    b.vorher = [...b.childNodes];
    b.style.minWidth = b.offsetWidth + "px"; // der Knopf soll nicht springen
  }
  b.dataset.stand = stand;
  const zeichen = document.createElement("i");
  zeichen.setAttribute("aria-hidden", "true");
  b.replaceChildren(zeichen, text);
  if (stand !== "laeuft") sagen(text);
}
const warten = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function zurueck(b, ms) {
  await warten(ms);
  b.replaceChildren(...b.vorher);
  b.vorher = null;
  b.style.minWidth = "";
  delete b.dataset.stand;
}

// Speichern: tun() gibt true zurück, wenn wirklich gespeichert ist, sonst den Satz für den Fehler
export async function speichernZeigen(b, tun, gut = "Gespeichert") {
  if (b.dataset.stand) return;
  zeigen(b, "laeuft", "Speichert …");
  const [erg] = await Promise.all([Promise.resolve().then(tun).catch(() => "Nicht gespeichert. Bitte versuch es noch einmal."), warten(350)]); // kürzer sähe der Kreis wie ein Flackern aus
  zeigen(b, erg === true ? "gut" : "fehler", erg === true ? gut : erg || "Nicht gespeichert. Bitte versuch es noch einmal.");
  await zurueck(b, erg === true ? 1400 : 4000);
  return erg === true;
}

export async function kopieren(b, text, sonst = "Kopieren geht hier nicht") {
  if (b.dataset.stand) return;
  let ok = true;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    ok = false;
  }
  zeigen(b, ok ? "gut" : "fehler", ok ? "Kopiert" : sonst);
  await zurueck(b, ok ? 1400 : 4000);
  return ok;
}
