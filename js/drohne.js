// Sammel-Drohne (FRAGE-163, FRAGE-165): 12 Drohnen mit je 12 Leveln für Geld, zusammen Stufe 1 bis 144. Immer nur eine ist im Bild.
// Zahlen stehen in data/einstellungen.json unter „drohne“.
export const DROHNEN = 12;
export const drohnePruefen = (roh) => ({ stufe: Math.min(144, Math.max(1, Math.floor(Number(roh && roh.stufe)) || 1)) });

export function drohnenSystem(api) {
  const s = () => api.stand(), d = () => api.daten();
  const preis = (stufe) => (stufe >= 120 ? 20 : 1) * d().preisMal * api.kosten((stufe % 12) + 1, Math.floor(stufe / 12) + 1); // ab Stufe 121 ×20 (Langzeit 24.12.)
  // Stufen, die jetzt zu kaufen sind: Jede neue Drohne braucht ihren Bauplan.
  const plan = (menge) => Array.from({ length: menge }, (_, k) => s().stufe + k).filter((x) => x < 144 && Math.floor(x / 12) < api.plaene());
  return {
    nr: () => Math.floor((s().stufe - 1) / 12), // 0 bis 11
    level: () => ((s().stufe - 1) % 12) + 1,
    fertig: () => s().stufe >= 144,
    plaene: () => api.plaene(),
    geld: (mehr = 0) => d().geldJeStufe * (s().stufe - 1 + mehr),
    bauplaene: (mehr = 0) => d().plaeneJeStufe * (s().stufe - 1 + mehr),
    kaufbar: (menge) => plan(menge).length,
    preis: (menge) => plan(menge).reduce((a, x) => a + preis(x), 0),
    // Baut, solange Geld und Bauplan reichen. Gibt die Zahl der gebauten Level zurück.
    bauen(menge) {
      let n = 0;
      for (const x of plan(menge)) {
        if (!api.bezahlen(preis(x))) break;
        s().stufe = x + 1;
        n++;
      }
      return n;
    },
  };
}
