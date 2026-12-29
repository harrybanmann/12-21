// Balancing 29.12.2026: Offline bringt 100 % wie aktives Spielen (TASK-199). Das beste Kampf-Tempo gilt darum nur in dem
// Zeitalter, in dem es gemessen wurde: Aufstieg, Zeitalter-Auswahl und Zeitreise setzen es zurück.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { umtauschen, zeitalterWechseln, zurueckAufAnfang } from "../js/geld.js";
const zeitalter = JSON.parse(readFileSync(new URL("../data/zeitalter.json", import.meta.url), "utf8"));
const [z1, z2] = zeitalter;
// Stand aus der Messung: Ende Zeitalter 1, Level 93, 167,69 Feuerstein je Sekunde
const seite = () => ({ zeitalter: z1.id, waehrungen: { [z1.waehrung.id]: 842056 }, bestTempo: 167.69, kampf: { index: 0, rate: 152.39, raten: {}, stufe: 93, welle: 1 } });

// Aufstieg (main.js aufsteigen ruft umtauschen mit dem Kurs des neuen Zeitalters)
let s = seite();
assert.equal(umtauschen(s, z1.waehrung.id, z2.waehrung.id, z2.umtauschVonVorher), 842056 * z2.umtauschVonVorher);
assert.equal(s.bestTempo, 0, "nach dem Aufstieg zählt das Tempo des alten Zeitalters nicht mehr");

// Zeitalter-Auswahl: zurück ins alte Zeitalter und wieder hin
s = seite();
zeitalterWechseln(s, z1, z2, false);
assert.equal(s.bestTempo, 0);
assert.equal(s.zaKampf[z1.nummer].rate, 152.39, "der Kampf-Stand des alten Zeitalters bleibt, mit seinem gemessenen Tempo");
s.bestTempo = 3;
zeitalterWechseln(s, z2, z1, true);
assert.equal(s.bestTempo, 0);
assert.equal(s.kampf.rate, 152.39, "zurück im alten Zeitalter zählt wieder dessen Tempo");

// Zeitreise aus einem späten Zeitalter
s = { ...seite(), zeitalter: z2.id, waehrungen: { [z2.waehrung.id]: 5 }, bestTempo: 1e9 };
zurueckAufAnfang(s, z2.waehrung.id, z1);
assert.equal(s.bestTempo, 0);

// Gleiche Währung: nichts ändert sich
s = seite();
umtauschen(s, z1.waehrung.id, z1.waehrung.id, 1);
assert.equal(s.bestTempo, 167.69);
console.log("offline-tempo-zeitalter: ok");
