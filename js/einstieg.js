// Geführter Einstieg (Schaltzentrale 28.12.2026): immer nur ein Schritt, genau dann, wenn er dran ist. Der Kampf läuft weiter.
// Ein Schritt: { id, text, bereit(), stand(), ziel() }. Fertig ist er, sobald stand() größer ist als beim Beginn (basis),
// oder sobald er mit fertigMelden als erledigt eingetragen wurde.
export const neuerEinstieg = () => ({ fertig: [], basis: {} });
export function einstiegPruefen(roh) {
  const r = roh && typeof roh === "object" ? roh : {}, basis = {};
  for (const [k, v] of Object.entries(r.basis && typeof r.basis === "object" ? r.basis : {})) if (Number.isFinite(v)) basis[k] = v;
  return { fertig: Array.isArray(r.fertig) ? [...new Set(r.fertig.filter((x) => typeof x === "string"))] : [], basis };
}
// Trägt erledigte Schritte ein. Gibt true zurück, wenn etwas dazukam.
export function abhaken(schritte, e) {
  const neu = schritte.filter((s) => !e.fertig.includes(s.id) && s.stand && s.stand() > (e.basis[s.id] || 0));
  e.fertig.push(...neu.map((s) => s.id));
  return neu.length > 0;
}
// Der gezeigte Schritt bleibt, solange er geht. Sonst der erste, der jetzt dran ist.
export function dran(schritte, e, aktuell) {
  const geht = schritte.filter((s) => !e.fertig.includes(s.id) && s.bereit());
  return geht.find((s) => s.id === aktuell) || geht[0] || null;
}
// Von vorn: Was schon da ist, zählt nicht als erledigt
export const vonVorn = (schritte) => ({ fertig: [], basis: Object.fromEntries(schritte.filter((s) => s.stand).map((s) => [s.id, s.stand()])) });
// Kasten über oder unter das Ziel, nie darauf. Liegt das Ziel in einem Fenster oder in der Auswahl der Kommandozentrale (feld),
// dann daneben, damit dessen Text und die anderen Knöpfe frei bleiben (Tester 29.12.2026: Kasten lag über Titel und Bauteil-Reihen).
export const kastenOrt = (r, hoehe, kasten, feld, rand = 12) => {
  if (feld && feld.top - rand - kasten >= rand) return feld.top - rand - kasten;
  if (feld && feld.bottom + rand + kasten <= hoehe - rand) return feld.bottom + rand;
  const oben = r.top - rand - kasten, unten = hoehe - kasten - rand; // nie unter den Bildrand, auch wenn das Ziel dort liegt (Handy gedreht)
  return Math.min(unten, r.top + r.height / 2 > hoehe / 2 && oben >= rand ? oben : r.bottom + rand);
};

let licht = null, zuletzt = null;
const versteckt = () => {
  if (licht) licht.hidden = true;
  zuletzt = null;
};
// Fenster oder Auswahl, in der das Ziel liegt. Die Kacheln „Waffe und Werte“ stecken von außen in der Auswahl (slot), darum auch dort suchen.
const feldVon = (ziel) => {
  for (let e = ziel; e; e = e.parentElement) if (e.assignedSlot) return e.assignedSlot.closest("#auswahl");
  return ziel.closest("#info .karte") || ziel.closest("#auswahl");
};
// Ziel in der unteren Leiste, Kommandozentrale offen: Kasten auf die Bühne statt über die untere Kachel-Reihe (Tester 29.12.2026, Tages-Truhe)
const unterBuehne = (ziel) => {
  const b = ziel.closest("#leiste") && document.querySelector("#mech-fenster:not([hidden]) .effekt-wirt")?.shadowRoot?.querySelector("#buehne")?.getBoundingClientRect();
  return b && b.height ? { top: b.bottom, bottom: innerHeight } : null;
};
// Liegt die Mitte des Ziels offen, also nicht aus seiner Liste herausgerollt?
const zuSehen = (ziel, r) => {
  const t = ziel.getRootNode().elementFromPoint?.(r.left + r.width / 2, r.top + r.height / 2);
  return !!t && (t === ziel || ziel.contains(t));
};
// Leuchtender Rahmen um das Ziel, der Rest wird leicht dunkler. Fängt keine Tipps ab.
export function zeigen(kasten, ziel) {
  const r = ziel ? ziel.getBoundingClientRect() : null; // ziel ist auch mal false: anderes Fenster offen
  if (!r || !r.width || !r.height) {
    kasten.hidden = true;
    return versteckt();
  }
  if (!licht) {
    licht = document.createElement("div");
    licht.id = "einstieg-licht";
    licht.setAttribute("aria-hidden", "true");
    kasten.before(licht);
  }
  if (zuletzt !== ziel) {
    zuletzt = ziel;
    // In der Kommandozentrale nur rollen, wenn das Ziel wirklich verdeckt ist: sonst rutscht die Liste bei jedem neuen Ziel
    // unter dem Finger weg und der Tipp trifft ein anderes Teil (Tester 29.12.2026)
    if (r.top < 0 || r.bottom > innerHeight || ziel.closest(".karte") || (ziel.getRootNode() !== document && !zuSehen(ziel, r))) ziel.scrollIntoView({ block: "nearest" });
    return zeigen(kasten, ziel);
  }
  licht.hidden = kasten.hidden = false;
  Object.assign(licht.style, { left: r.left - 4 + "px", top: r.top - 4 + "px", width: r.width + 8 + "px", height: r.height + 8 + "px" });
  // Im Kampf fester Platz (css/style.css, .kampfbild): darüber kommen kurze Meldungen, darunter liegen Lebensbalken und Raketen
  const oben = !document.querySelector(".fenster:not([hidden])");
  kasten.classList.toggle("kampfbild", oben);
  kasten.style.top = oben ? "" : kastenOrt(r, innerHeight, kasten.offsetHeight, feldVon(ziel)?.getBoundingClientRect() ?? unterBuehne(ziel)) + "px";
}
