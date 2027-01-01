import { mechPruefen, muniBuchen } from "./bauteile.js?v=232";
import { raketeBuchen } from "./faehigkeiten.js?v=232";

// Wartezeit je Geld-Upgrade-Stufe (Harry 31.12.2026). Gespeichert sind die Restsekunden je Upgrade (seite.upgradeLauf),
// sie laufen mit derselben uhr-geschützten Zeit wie das Offline-Geld. Die Zeiten stehen in data/einstellungen.json „bauzeit“.

// stufe = jetzige Stufe; jeder 12er-Block (Zeitalter) beginnt wieder vorn
export const bauzeit = (liste, stufe) => liste[stufe % liste.length];

// Zieht die vergangene Zeit ab, gibt die fertigen Upgrades zurück
export function bauSchritt(lauf, sekunden) {
  const fertig = [];
  for (const id of Object.keys(lauf)) if ((lauf[id] -= sekunden) <= 0) delete lauf[id], fertig.push(id);
  return fertig;
}

// Gespeicherte Werte: nur bekannte Upgrades, nie länger als die längste Wartezeit
export const bauPruefen = (roh, ids, hoechstens = 7200) =>
  Object.fromEntries(Object.entries(roh && typeof roh === "object" ? roh : {}).filter(([id, s]) => ids.includes(id) && Number(s) > 0).map(([id, s]) => [id, Math.min(hoechstens, Number(s))]));

// Jeder Ausbau außer „Waffe und Werte“ (Harry 01.01.2027: „ohne Ausnahme“). Je Kategorie läuft einer, verschiedene Kategorien laufen gleichzeitig
// (Harry: „Eine Kategorie hat Wartezeit, nicht alle zusammen eine“). Gespeichert in stand.gemeinsam.ausbauLauf = { Kategorie: Ausbau },
// damit eine Zeitreise den bezahlten Ausbau nicht löscht. Ausbau = { art, i, n, rest, ganz }, immer eine Stufe. i = Platz, beim Tech-Baum und Perma-Baum [Baum, Knoten], bei Raketen [Rakete, Upgrade], bei Munition [Munition, Upgrade],
// bei Farm und Teilen der Name. n > 1 gibt es nur noch aus Ständen von V215.
const AUSBAU_ARTEN = ["tech", "drohne", "ziel", "schild", "teil", "muni", "rakete", "werkstatt", "bunker", "wehr", "firma", "farm", "teile", "rig", "perma"], MIT_NAME = ["farm", "teile"];
// Kategorie = ein Ausbau-Fenster: Raketen mit ihrer Werkstatt, Bunker mit Verteidigung, Mining mit seinen Teilen
const KATEGORIE = { werkstatt: "rakete", wehr: "bunker", farm: "mining" };
export const kategorie = (art, i) => (art === "teile" ? (String(i).startsWith("zm-") ? "zeitmaschine" : "mining") : KATEGORIE[art] || art);
export const RIG_EXTRA = ["strom", "familie", "signal"]; // i 12 bis 14 bei "rig", davor die zwölf Rechner
export const ausbauDauer = (liste, von, n) => Array.from({ length: n }, (_, k) => bauzeit(liste, von + k)).reduce((a, b) => a + b, 0);
// Bis V216 lief nur ein Ausbau für alle zusammen: { art, … } statt { Kategorie: { art, … } }
export function ausbauPruefen(roh) {
  const gut = {};
  for (const x of roh?.art ? [roh] : Object.values(roh && typeof roh === "object" ? roh : {})) {
    const a = einPruefen(x);
    if (a) gut[kategorie(a.art, a.i)] ||= a;
  }
  return gut;
}
function einPruefen(roh, hoechstens = 14655) {
  const zahlen = [].concat(roh?.i ?? 0), n = Number(roh?.n), rest = Number(roh?.rest);
  if (!AUSBAU_ARTEN.includes(roh?.art) || !(n >= 1 && n <= 12) || !(rest > 0)) return null;
  if (MIT_NAME.includes(roh.art) ? typeof roh.i !== "string" || !/^[a-z][\w-]{0,39}$/i.test(roh.i) : zahlen.length !== (["tech", "perma", "rakete", "muni"].includes(roh.art) ? 2 : 1) || !zahlen.every((x) => Number.isInteger(x) && x >= 0 && x < 100)) return null;
  return { art: roh.art, i: roh.i, n: Math.floor(n), rest: Math.min(hoechstens, rest), ganz: Math.min(hoechstens, Math.max(rest, Number(roh.ganz) || 0)) };
}
// Zeit um: die bezahlten Stufen gutschreiben. s = die Seite des Spielstands (Raketen, Firma, Farm)
export function ausbauBuchen(g, { art, i, n }, s) {
  const bis12 = (l) => l && i in l && (l[i] = Math.min(12, l[i] + n));
  if (art === "teil") bis12(g.mech.lv), (g.mech = mechPruefen(g.mech)); // alle zwölf auf 12: nächste Evo
  if (art === "muni" && Array.isArray(i)) muniBuchen(g.mech, i, n);
  if (art === "bunker") bis12(g.bunker);
  if (art === "wehr") bis12(g.wehr);
  const r = s?.faehigkeiten?.raketen;
  if (art === "rakete" && Array.isArray(i)) raketeBuchen(r, i, n);
  if (art === "werkstatt" && r) r.werkstatt = Math.min(12, (r.werkstatt || 0) + 1);
  if (art === "firma") s.haushalt.firma += 1;
  if (art === "farm") s.farm.teile[i] = (s.farm.teile[i] || 0) + 1;
  if (art === "teile" && g.teile?.stufe?.[i] >= 0) {
    if (g.teile.stufe[i] % 12 === 11) delete g.teile.plan?.[i]; // der Bauplan der nächsten Qualität ist verbraucht
    g.teile.stufe[i] = Math.min(143, g.teile.stufe[i] + 1);
  }
  if (art === "rig" && g.rigs) {
    if (i < 12) g.rigs.stufen[i] = Math.min(144, g.rigs.stufen[i] + 1);
    else if (RIG_EXTRA[i - 12]) g.rigs[RIG_EXTRA[i - 12]] = Math.min(12, g.rigs[RIG_EXTRA[i - 12]] + 1);
  }
  if (art === "perma" && g.perma?.baum?.[i[0]]?.[i[1]] >= 0) g.perma.baum[i[0]][i[1]] = Math.min(12, g.perma.baum[i[0]][i[1]] + 1);
  if (art === "schild") g.schild = Math.min(12, g.schild + n);
  if (art === "drohne" && i in g.drohne.lv) g.drohne.lv[i] = Math.min(12, g.drohne.lv[i] + n);
  if (art === "ziel" && i in g.ziel2.lv) g.ziel2.lv[i] = Math.min(12, g.ziel2.lv[i] + n);
  if (art === "tech" && g.forschung.stufen[i[0]]?.[i[1]] >= 0) g.forschung.stufen[i[0]][i[1]] = Math.min(12, g.forschung.stufen[i[0]][i[1]] + n);
}

// Platz auf der Kachel ist knapp: „5 s“, „4:00“, „1:59:59“
export function restKurz(sekunden) {
  const s = Math.max(1, Math.ceil(sekunden)), zwei = (n) => String(n).padStart(2, "0");
  if (s < 60) return s + " s";
  return s < 3600 ? Math.floor(s / 60) + ":" + zwei(s % 60) : Math.floor(s / 3600) + ":" + zwei(Math.floor(s / 60) % 60) + ":" + zwei(s % 60);
}
