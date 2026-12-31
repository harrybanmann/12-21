// Schutzschild (Harry 28.12.2026: ab Zeitalter 2): 12 Stufen für Geld, frei mit dem Bauplan vom ersten Boss.
// Gespeichert: stand.gemeinsam.schild = Stufe 0 bis 12. Zahlen stehen in data/einstellungen.json unter „schild“.
export const SCHILD_STUFEN = 12;
export const schildPruefen = (roh) => Math.min(SCHILD_STUFEN, Math.max(0, Math.floor(Number(roh)) || 0));

export function schildSystem(api) {
  const n = () => api.stufe(), d = () => api.daten();
  const ab = () => d().abZeitalter[n()]; // Zeitalter, das die nächste Stufe braucht
  const system = {
    stufe: n,
    fertig: () => n() >= SCHILD_STUFEN,
    hatPlan: () => api.hoechstes() >= d().abZeitalter[0], // Boss 1 gibt ihn sicher, so haben ihn auch alte Spielstände
    ab,
    abStufe: (i) => d().abZeitalter[i],
    preis: () => d().preise[n()] || 0,
    anteil: (stufe = n()) => (stufe > 0 ? d().anteile[stufe - 1] : 0), // vom Leben des Mechs
    offen: () => !system.fertig() && api.hoechstes() >= ab(),
    baubar: () => system.offen() && api.guthaben() >= system.preis(),
    kaufen() {
      if (!system.offen() || !api.bezahlen(system.preis())) return false;
      api.setzen(n() + 1);
      return true;
    },
    // für js/kampf.js; schneller = Schild-Hilfe der Ziel-Drohne, die Wartezeit bleibt immer gleich
    werte: () => ({ stufe: n(), anteil: system.anteil(), warten: d().wartenSekunden, laden: d().ladenSekunden * (1 - (api.schneller?.() || 0)) }),
  };
  return system;
}
