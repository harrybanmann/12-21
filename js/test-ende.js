// Release ohne Test-Werkzeuge: Lief beim Umstieg noch der Test-Modus oder der Zeitraffer, liegt der echte Stand in deren
// Sicherung. Er kommt hier einmal zurück, vor speicher.laden(), das ihn wie jeden Stand prüft. Danach sind die Schalter weg.
import { geldUmstellen } from "./geld.js?v=209";
const STAND = "the-game-spielstand", SCHALTER = "the-game-testmodus", RAFFER = "the-game-echter-test";

export function testEnde(ablage, zeitalter) {
  if (!ablage) return;
  try {
    ablage.removeItem(RAFFER + "-protokoll"); // zuerst, das macht Platz
    if (ablage.getItem(RAFFER)) {
      const echt = ablage.getItem(RAFFER + "-sicherung");
      if (echt) ablage.setItem(STAND, echt);
      else if (echt === "") ablage.removeItem(STAND); // vor dem Test gab es noch keinen Stand
    } else if (ablage.getItem(SCHALTER) === "an") testModusEnde(ablage, zeitalter);
    for (const s of [RAFFER, RAFFER + "-sicherung", SCHALTER, SCHALTER + "-sicherung"]) ablage.removeItem(s);
  } catch {
    /* Speicher voll: Schalter und Sicherung bleiben, der nächste Start versucht es wieder */
  }
}

function testModusEnde(ablage, zeitalter) {
  const text = ablage.getItem(SCHALTER + "-sicherung");
  if (!text) return;
  let neu;
  try {
    const alt = JSON.parse(text);
    neu = JSON.stringify(alt.spiel ? alt : teilZurueck(JSON.parse(ablage.getItem(STAND)), alt, zeitalter));
  } catch {
    ablage.setItem("the-game-spielstand-unlesbar-" + Date.now(), text); // im Menü als Datei zu haben
    return;
  }
  ablage.setItem(STAND, neu);
}

// Sicherungen von vor dem 24.12.2026 enthalten nur die Vorräte und Käufe, nicht den ganzen Stand.
function teilZurueck(stand, sicher, zeitalter) {
  for (const [name, s] of Object.entries(stand.seiten)) {
    const alt = s && sicher[name];
    if (!alt) continue;
    geldUmstellen(Object.assign(alt, { zeitalter: s.zeitalter, waehrungen: alt.w, ...alt.kauf }), zeitalter);
    s.waehrungen = { ...alt.w };
    s.faehigkeiten.punkte = alt.fp;
    if (alt.raketen) s.faehigkeiten.raketen = alt.raketen;
    s.btc.menge = alt.btc;
    s.dungeons.schluessel = alt.schluessel;
    s.traenke = alt.traenke;
    if (alt.kauf) Object.assign(s, alt.kauf);
  }
  const g = stand.gemeinsam;
  if (sicher.stufen) g.forschung.stufen = sicher.stufen;
  for (const k of ["teile", "drohne", "bunker", "mech", "taeglich", "bauplaene"]) if (sicher[k]) g[k] = sicher[k];
  // Sicherungen vor V126 kennen nur die alten Tech-Punkte.
  if ("forschung" in sicher) g.forschung.punkte = sicher.forschung;
  else g.tech.punkte = sicher.tech;
  return stand;
}
