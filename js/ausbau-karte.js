// Ausbau-Fenster nach dem Bauteile-Muster (Harry 01.01.2027: „so sollen alle Menüs aussehen“): Kacheln mit grünem Pfeil, Name,
// vorher › nachher, zwölf Stufen, ×1/×12/MAX und ein Metall-Knopf. Aussehen: css/ausbau-karte.css.
import { fehlen } from "./antwort.js?v=215";
import { restKurz } from "./bauzeit.js?v=215";

const MENGEN = [1, 12, 0]; // 0 = MAX
// So viele Stufen reichen Wunsch, Grenze und Geld. Mindestens eine, damit der Preis der nächsten dasteht.
export function soviel(menge, grenze, geld, preisVon) {
  let n = 0, preis = 0;
  for (const bis = Math.min(menge || 12, grenze); n < bis; n++) {
    const p = preisVon(n);
    if (n && preis + p > geld) break;
    preis += p;
  }
  return { n, preis };
}

// Läuft gerade etwas: Text für den Knopf und der Fortschritt. null = frei
export function laufText(lauf, art, i = 0) {
  if (!lauf) return null;
  const hier = lauf.art === art && String(lauf.i) === String(i);
  return { hier, text: (hier ? "Läuft · " : "Erst fertig warten · ") + restKurz(lauf.rest), anteil: hier && lauf.ganz ? Math.round(100 * (1 - lauf.rest / lauf.ganz)) : 0 };
}
export function knopfUhr(knopf, l) {
  knopf.classList.toggle("laeuft", !!l?.hier);
  knopf.style.setProperty("--f", (l?.anteil || 0) + "%");
}

export const karteHtml = (id, kacheln, klasse = "") =>
  `<div class="ab" id="${id}-ab"><div class="ab-regal">${kacheln.map((k) => `<button class="ab-k ${klasse}" type="button" aria-label="${k.name}"><i style="background:${k.bild}"></i><b></b></button>`).join("")}</div>` +
  '<div class="ab-kopf"><b></b><span><span></span> <em></em></span></div><div class="ab-zeile"><span></span><div aria-hidden="true">' + "<i></i>".repeat(12) + '</div></div><p class="ab-info"></p>' +
  `<div class="ab-unten">${["×1", "×12", "MAX"].map((t) => `<button class="mal ab-mal" type="button">${t}</button>`).join("")}<button class="ab-bau" id="${id}bauen" type="button"><span></span><small></small></button></div></div>`;

// waehlen(i) beim Antippen einer Kachel, kaufen(menge) beim Knopf
export function karte(box, { waehlen, kaufen, neu }) {
  const [regal, kopf, zeile, info, unten] = box.children, mal = [...unten.children].slice(0, 3), bau = unten.lastChild;
  let menge = 1;
  [...regal.children].forEach((k, i) => k.addEventListener("click", () => (waehlen?.(i), neu())));
  mal.forEach((m, i) => m.addEventListener("click", () => ((menge = MENGEN[i]), neu())));
  bau.addEventListener("click", () => kaufen(menge));
  const setzen = (e, t) => e.textContent !== t && (e.textContent = t);
  return {
    menge: () => menge,
    // d: { kacheln: [{ text, up, zu, fertig, weg }], wahl, name, was, stufe, n, wert, nachher, info, grund, preis, geld, zeit, lauf,
    //      zeile und balken statt „was, Stufe n“, wenn es mehr als zwölf Stufen gibt; ohne zeit gibt es keine Wartezeit }
    zeigen(d, zahl) {
      d.kacheln.forEach((k, i) => {
        const e = regal.children[i];
        setzen(e.lastChild, k.text);
        for (const c of ["up", "zu", "fertig"]) e.classList.toggle(c, !!k[c]);
        e.hidden = !!k.weg;
        e.classList.toggle("wahl", i === d.wahl);
        e.setAttribute("aria-pressed", i === d.wahl);
      });
      const geht = !d.grund, teuer = geht && d.geld < d.preis;
      setzen(kopf.firstChild, d.name);
      setzen(kopf.lastChild.firstChild, d.wert);
      setzen(kopf.lastChild.lastChild, geht && d.nachher ? "› " + d.nachher : "");
      setzen(zeile.firstChild, d.zeile || d.was + ", Stufe " + d.stufe);
      const an = d.balken ?? d.stufe;
      [...zeile.lastChild.children].forEach((s, i) => (s.className = i < an ? "an" : geht && i < an + d.n ? "neu" : ""));
      setzen(info, d.info || "");
      mal.forEach((m, i) => m.setAttribute("aria-pressed", MENGEN[i] === menge));
      const l = laufText(d.lauf, d.art, d.i);
      setzen(bau.firstChild, l?.hier || geht ? "Ausbauen" : d.grund);
      setzen(bau.lastChild, l && (l.hier || geht) ? l.text : !geht ? "" : teuer ? fehlen(d.preis, d.geld) : zahl(d.preis) + (d.zeit ? " · Bauzeit " + restKurz(d.zeit) : ""));
      bau.classList.toggle("arm", !geht || teuer || !!l);
      knopfUhr(bau, l);
    },
  };
}
