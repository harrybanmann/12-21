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

// Platz auf der Kachel ist knapp: „5 s“, „4:00“, „1:59:59“
export function restKurz(sekunden) {
  const s = Math.max(1, Math.ceil(sekunden)), zwei = (n) => String(n).padStart(2, "0");
  if (s < 60) return s + " s";
  return s < 3600 ? Math.floor(s / 60) + ":" + zwei(s % 60) : Math.floor(s / 3600) + ":" + zwei(Math.floor(s / 60) % 60) + ":" + zwei(s % 60);
}
