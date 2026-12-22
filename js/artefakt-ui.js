// Seiten aus dem Artefakt „Hintergründe und Mech“ (Harry 22.12.2026). Jede Seite liegt in einem Schatten-Bereich,
// damit sich ihre Namen und Farben nicht mit css/style.css mischen. Entwurfsbreite 405, wird auf die Fensterbreite skaliert.
import { KNOTEN } from "./forschung.js?v=126";

export const ZEITALTER_NAMEN = ["Steinzeit", "Tauschhandel", "Bronzezeit", "Lydien", "Rom", "Mittelalter", "Handel", "Kolonien", "Banken", "Industrie", "Fiat", "Bitcoin"];

function seiteBauen(fenster, html) {
  const karte = fenster.querySelector(".karte");
  karte.classList.add("artefakt");
  const wirt = document.createElement("div");
  karte.replaceChildren(wirt);
  const schatten = wirt.attachShadow({ mode: "open" });
  schatten.innerHTML = '<link rel="stylesheet" href="css/artefakt-ui.css?v=126"><div class="uhtml einzeln" hidden>' + html + "</div>";
  const tafel = schatten.querySelector(".uhtml");
  schatten.querySelector("link").addEventListener("load", () => (tafel.hidden = false));
  new ResizeObserver(() => karte.clientWidth && (tafel.style.zoom = karte.clientWidth / 405)).observe(karte);
  return (s) => schatten.querySelector(s);
}
const txt = (e, t) => {
  if (e.textContent !== t) e.textContent = t;
};
const mal12 = (f) => Array.from({ length: 12 }, (_, i) => f(i)).join("");

export function techSeite(fenster, api) {
  const fo = api.forschung;
  const q = seiteBauen(
    fenster,
    '<section id="tech-seite"><div id="tkopf"><span class="ik" style="--i:0"></span><span><b class="go" id="tpunkte"></b><small>Jeden Tag um 0:00 Uhr 2 neue</small></span><span id="tstand"></span></div>' +
      '<div id="treiter" role="tablist">' + mal12((i) => `<button class="tr" role="tab" type="button" aria-label="Zeitalter ${i + 1}"><i style="background-position:${-22 * i}px 0"></i><span>${i + 1}</span></button>`) + "</div>" +
      '<div id="tbaum"><svg id="tlinien" viewBox="0 0 405 482" aria-hidden="true">' +
      KNOTEN.map((k, i) => k.vor.map((v) => `<path data-v="${v}" data-n="${i}" d="M${KNOTEN[v].x} ${KNOTEN[v].y - 10}L${k.x} ${k.y + (KNOTEN[v].x === k.x ? 45 : -10)}"/>`).join("")).join("") +
      "</svg>" + KNOTEN.map((k, i) => `<button class="kt" type="button" style="left:${k.x}px;top:${k.y}px"><i style="background-position:${-66 * i}px 0"></i><span>${k.name}</span><b></b></button>`).join("") + "</div>" +
      '<div id="tkarte"><div><span class="h" id="tname"></span><br><span class="mu" id="tinfo"></span></div><button class="mal" type="button">×1</button><button class="mal" type="button">×12</button><button class="mal" type="button">MAX</button><button class="kn" id="forschen" type="button">Forschen<small id="tkosten"></small></button></div></section>',
  );
  let za = null, wahl = 0, menge = 0;
  const MENGEN = [1, 12, Infinity];
  const reiter = [...q("#treiter").children], knoten = [...q("#tbaum").querySelectorAll(".kt")], mengen = [...q("#tkarte").querySelectorAll(".mal")];
  function zeichnen() {
    if (za === null) za = api.zeitalterNummer() - 1;
    const k = KNOTEN[wahl], st = fo.stufe(za, wahl), n = fo.kaufbar(za, wahl, MENGEN[menge]), p = fo.punkte();
    txt(q("#tpunkte"), p + (p === 1 ? " Forschungspunkt" : " Forschungspunkte"));
    txt(q("#tstand"), ZEITALTER_NAMEN[za] + " " + fo.summe(za) + "/144");
    reiter.forEach((b, i) => {
      b.setAttribute("aria-selected", i === za);
      b.classList.toggle("zu", !fo.offen(i));
    });
    knoten.forEach((b, i) => {
      const s = fo.stufe(za, i);
      b.hidden = !fo.sichtbar(za, i);
      txt(b.lastElementChild, s + "/12");
      b.classList.toggle("leer", !s);
      b.classList.toggle("wahl", i === wahl);
      b.setAttribute("aria-pressed", i === wahl);
    });
    for (const l of q("#tlinien").querySelectorAll("path")) {
      const i = +l.dataset.n;
      l.style.display = fo.stufe(za, +l.dataset.v) > 0 && fo.sichtbar(za, i) ? "" : "none";
      l.classList.toggle("an", fo.stufe(za, i) > 0);
    }
    txt(q("#tname"), k.name + " " + st + "/12");
    txt(q("#tinfo"), k.ohne || "+" + k.prozent * st + " % " + k.text);
    txt(q("#tkosten"), st >= 12 ? "Fertig" : n ? n + (n === 1 ? " Punkt" : " Punkte") : "Keine Punkte");
    mengen.forEach((m, i) => m.setAttribute("aria-pressed", i === menge));
  }
  reiter.forEach((b, i) =>
    b.addEventListener("click", () => {
      if (!fo.offen(i)) return api.meldung("Kommt mit Zeitalter " + (i + 1));
      za = i;
      wahl = 0;
      zeichnen();
    }),
  );
  knoten.forEach((b, i) => b.addEventListener("click", () => ((wahl = i), zeichnen())));
  mengen.forEach((b, i) => b.addEventListener("click", () => ((menge = i), zeichnen())));
  q("#forschen").addEventListener("click", () => {
    if (fo.stufe(za, wahl) >= 12) return api.meldung("Schon auf Stufe 12");
    const n = fo.forschen(za, wahl, MENGEN[menge]);
    if (!n) return api.meldung("Keine Punkte. Um 0:00 Uhr gibt es 2 neue");
    const k = KNOTEN[wahl];
    zeichnen();
    api.geaendert();
    api.meldung(k.ohne || k.name + " +" + k.prozent * n + " %");
  });
  return zeichnen;
}
