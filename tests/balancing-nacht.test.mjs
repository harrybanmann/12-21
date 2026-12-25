// Balancing 25.12.: Forschung verdoppelt je Stufe, vier Felder ab Zeitalter 1, Drohne behält ihre Preiskurve.
import assert from "node:assert/strict";
import { forschungSystem, neueForschung, KNOTEN } from "../js/forschung.js";
import { bauteilSystem, neuerMech } from "../js/bauteile.js";
const f = neueForschung();
let kasse = 3000 * 7; // Stufen 1 bis 3
const fo = forschungSystem({ stand: () => f, hoechstes: () => 1, hatPlan: () => true, kosten: () => 3000, guthaben: () => kasse, bezahlen: (p) => p <= kasse && ((kasse -= p), true) });
assert.equal(fo.kaufbar(0, 0, Infinity), 3);
assert.equal(fo.forschen(0, 0, Infinity), 3);
assert.equal(kasse, 0);
assert.equal(fo.kosten(0, 0), 24000);
assert.ok([5, 10, 11].every((k) => !fo.gesperrt(k)), "ab Zeitalter 1 da");
assert.equal(fo.knoten(9).name, "Boss-Jäger"); // Zeitreise heißt das Feld erst ab Zeitalter 12
assert.ok(KNOTEN[9].wirkt.bossSchaden && KNOTEN[10].wirkt.nachladen);
const m = neuerMech(), bt = bauteilSystem({ stand: () => m, rabatt: () => 0, plaene: () => 999, muniPlaene: () => 999, guthaben: () => 0, bezahlen: () => false });
assert.ok(bt.kosten(12, 3) / bt.basisKosten(12, 3) > 3, "Bauteile steiler als Drohne");
console.log("ok");
