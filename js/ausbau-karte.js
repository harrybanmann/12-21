// Ausbau-Fenster nach dem Bauteile-Muster (Harry 01.01.2027: „so sollen alle Menüs aussehen“): Kacheln mit grünem Pfeil, Name,
// vorher › nachher, zwölf Stufen und ein Metall-Knopf. Immer nur eine Stufe. Aussehen: css/ausbau-karte.css.
import { fehlen } from "./antwort.js?v=219";
import { restKurz } from "./bauzeit.js?v=219";
import { wirkungFarbe } from "./farben.js?v=219";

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

// „Leben, Stufe 7“: die Wirkung groß und in ihrer Farbe, auch der Balken daneben
export function wirkungZeigen(zeile, was, stufe) {
  const [text] = zeile.children, neu = was + "|" + stufe;
  if (text.dataset.t === neu) return;
  text.dataset.t = neu;
  text.replaceChildren(Object.assign(document.createElement("b"), { textContent: was }), ", Stufe " + stufe);
  zeile.style.setProperty("--w", wirkungFarbe(was) || "inherit");
}

export const karteHtml = (id, kacheln, klasse = "") =>
  `<div class="ab" id="${id}-ab"><div class="ab-regal">${kacheln.map((k) => `<button class="ab-k ${klasse}" type="button" aria-label="${k.name}"><i style="background:${k.bild}"></i><b></b></button>`).join("")}</div>` +
  '<div class="ab-kopf"><b></b><span><span></span> <em></em></span></div><div class="ab-zeile"><span></span><div aria-hidden="true">' + "<i></i>".repeat(12) + '</div></div><p class="ab-info"></p>' +
  `<button class="ab-bau" id="${id}bauen" type="button"><span></span><small></small></button></div>`;

// waehlen(i) beim Antippen einer Kachel, kaufen() beim Knopf. kacheln darf leer sein
export function karte(box, { waehlen, kaufen, neu }) {
  const [regal, kopf, zeile, info, bau] = box.children;
  [...regal.children].forEach((k, i) => k.addEventListener("click", () => (waehlen?.(i), neu())));
  bau.addEventListener("click", () => (kaufen(), neu()));
  const setzen = (e, t) => e.textContent !== t && (e.textContent = t);
  return {
    // info = Text oder [jetzt, danach], zusatz = weitere Sätze
    // d: { kacheln: [{ text, up, zu, fertig, weg }], wahl, name, was, stufe, wert, nachher, info, grund, preis, geld, zeit, lauf,
    //      knopf statt „Ausbauen“, zeile und balken statt „was, Stufe n“, wenn es mehr als zwölf Stufen gibt; ohne zeit gibt es keine Wartezeit,
    //      fehlt = eigener Satz bei zu wenig Geld (Bitcoin, Perma-Punkte) }
    zeigen(d, zahl) {
      d.kacheln.forEach((k, i) => {
        const e = regal.children[i];
        setzen(e.lastChild, k.text);
        for (const c of ["up", "zu", "fertig"]) e.classList.toggle(c, !!k[c] && !(c === "up" && d.lauf)); // kein Pfeil, solange in der Kategorie gebaut wird (Harry 01.01.2027)
        e.hidden = !!k.weg;
        e.classList.toggle("wahl", i === d.wahl);
        e.setAttribute("aria-pressed", i === d.wahl);
      });
      const geht = !d.grund, teuer = geht && d.geld < d.preis;
      setzen(kopf.firstChild, d.name);
      setzen(kopf.lastChild.firstChild, d.wert);
      setzen(kopf.lastChild.lastChild, geht && d.nachher ? "› " + d.nachher : "");
      d.zeile ? setzen(zeile.firstChild, d.zeile) : wirkungZeigen(zeile, d.was, d.stufe);
      const an = d.balken ?? d.stufe;
      [...zeile.lastChild.children].forEach((s, i) => (s.className = i < an ? "an" : geht && i === an ? "neu" : ""));
      // Jedes Stück ein eigenes Element, sonst kennt js/sprache.js den zusammengesetzten Satz nicht (Tester 01.01.2027: halb deutsch)
      const [jetzt, danach] = [].concat(d.info || ""), stuecke = [jetzt, danach && (jetzt ? " › " : "› "), danach, ...[].concat(d.zusatz || "").filter(Boolean).flatMap((z, i) => [(jetzt || danach || i) && " · ", z])].filter(Boolean), alles = stuecke.join("|");
      if (info.dataset.t !== alles) (info.dataset.t = alles), info.replaceChildren(...stuecke.map((t) => {
        if (/^\W+$/.test(t)) return t;
        const s = Object.assign(document.createElement("span"), { textContent: t }), farbe = (t === jetzt || t === danach) && !t.includes(", ") && wirkungFarbe(t); // Aufzählungen nennen mehrere Wirkungen
        if (farbe) s.style.color = farbe, s.style.fontWeight = 700;
        return s;
      }));
      const l = laufText(d.lauf, d.art, d.i);
      setzen(bau.firstChild, l?.hier || geht ? d.knopf || "Ausbauen" : d.grund);
      setzen(bau.lastChild, l?.hier ? l.text : !geht ? "" : [zahl(d.preis), l ? l.text : teuer ? d.fehlt || fehlen(d.preis, d.geld) : d.zeit && "Bauzeit " + restKurz(d.zeit)].filter(Boolean).join(" · ")); // der Preis steht immer da (Harry 01.01.2027)
      bau.classList.toggle("arm", !geht || teuer || !!l);
      knopfUhr(bau, l);
    },
  };
}
