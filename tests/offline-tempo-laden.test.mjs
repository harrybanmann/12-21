// Balancing 29.12.2026: Alte Spielstände tragen nach einem Aufstieg noch das beste Tempo des alten Zeitalters.
// Beim ersten Laden wird es einmal auf das jetzt gemessene Tempo begrenzt. Sonst ändert sich nichts.
import assert from "node:assert/strict";
import { neuerStand, pruefen } from "../js/speicher.js";

const alt = () => {
  const s = neuerStand("muscheln"), g = s.seiten.gut;
  delete g.tempoV; // Stand von vor der Korrektur
  Object.assign(g, { level: 56, xp: 1234, gesamtVerdient: 869485, bestTempo: 167.69 }); // Messung: Tempo aus Zeitalter 1
  g.waehrungen.muschel = 170578;
  g.kampf = { index: 0, rate: 1.33, raten: { xp: 2.14 }, stufe: 5, welle: 1 };
  return s;
};
let s = alt();
assert.equal(pruefen(s), null);
let g = s.seiten.gut;
assert.equal(g.bestTempo, 1.33, "das alte Tempo ist weg, es zählt das jetzt gemessene");
assert.deepEqual([g.level, g.xp, g.gesamtVerdient, g.waehrungen.muschel, g.kampf.stufe, g.kampf.rate], [56, 1234, 869485, 170578, 5, 1.33], "Geld und Fortschritt bleiben");

// Nur einmal: ein später ehrlich gemessenes bestes Tempo bleibt beim nächsten Laden
g.bestTempo = 9;
assert.equal(pruefen(JSON.parse(JSON.stringify(s))), null);
s = JSON.parse(JSON.stringify(s));
pruefen(s);
assert.equal(s.seiten.gut.bestTempo, 9);

// Ein kleineres bestes Tempo wird nie angehoben, ein neues Spiel ist schon markiert
s = alt();
s.seiten.gut.bestTempo = 0.5;
pruefen(s);
assert.equal(s.seiten.gut.bestTempo, 0.5);
assert.equal(neuerStand("steinzeit").seiten.gut.tempoV, 1);
console.log("offline-tempo-laden: ok");
