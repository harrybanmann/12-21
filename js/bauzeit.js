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

// Ausbau von Tech-Baum, Drohnen und Schild (Harry 01.01.2027). Immer nur einer, gespeichert in stand.gemeinsam.ausbauLauf,
// damit eine Zeitreise den bezahlten Ausbau nicht löscht: { art, i, n, rest, ganz }. i = Platz, beim Tech-Baum [Baum, Knoten].
const AUSBAU_ARTEN = ["tech", "drohne", "ziel", "schild"];
export const ausbauDauer = (liste, von, n) => Array.from({ length: n }, (_, k) => bauzeit(liste, von + k)).reduce((a, b) => a + b, 0);
export function ausbauPruefen(roh, hoechstens = 14655) {
  const zahlen = [].concat(roh?.i ?? 0), n = Number(roh?.n), rest = Number(roh?.rest);
  if (!AUSBAU_ARTEN.includes(roh?.art) || !(n >= 1 && n <= 12) || !(rest > 0) || zahlen.length !== (roh.art === "tech" ? 2 : 1) || !zahlen.every((x) => Number.isInteger(x) && x >= 0 && x < 100)) return null;
  return { art: roh.art, i: roh.i, n: Math.floor(n), rest: Math.min(hoechstens, rest), ganz: Math.min(hoechstens, Math.max(rest, Number(roh.ganz) || 0)) };
}
// Zeit um: die bezahlten Stufen gutschreiben
export function ausbauBuchen(g, { art, i, n }) {
  if (art === "schild") g.schild = Math.min(12, g.schild + n);
  if (art === "drohne") g.drohne.stufe = Math.min(144, g.drohne.stufe + n);
  if (art === "ziel" && i in g.zieldrohne) g.zieldrohne[i] = Math.min(12, g.zieldrohne[i] + n);
  if (art === "tech" && g.forschung.stufen[i[0]]?.[i[1]] >= 0) g.forschung.stufen[i[0]][i[1]] = Math.min(12, g.forschung.stufen[i[0]][i[1]] + n);
}

// Platz auf der Kachel ist knapp: „5 s“, „4:00“, „1:59:59“
export function restKurz(sekunden) {
  const s = Math.max(1, Math.ceil(sekunden)), zwei = (n) => String(n).padStart(2, "0");
  if (s < 60) return s + " s";
  return s < 3600 ? Math.floor(s / 60) + ":" + zwei(s % 60) : Math.floor(s / 3600) + ":" + zwei(Math.floor(s / 60) % 60) + ":" + zwei(s % 60);
}
