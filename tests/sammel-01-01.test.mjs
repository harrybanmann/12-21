// Sammelliste 01.01.2027: ruhige Geld-Anzeige und eine Farbe je Wirkung
import assert from "node:assert/strict";
import { zahlFest } from "../js/format.js";
import { wirkungFarbe } from "../js/farben.js";
import { BAUTEILE } from "../js/bauteile.js";
for (const [n, t] of [[0, "0"], [7, "7,0"], [77.7, "77,7"], [99.99, "100"], [117, "117"], [1000, "1,00K"], [1810, "1,81K"], [10100, "10,10K"], [999999, "1,00M"]]) assert.equal(zahlFest(n), t);
const farben = BAUTEILE.map(([, was]) => wirkungFarbe(was));
assert.ok(farben.every(Boolean), "jede Wirkung hat eine Farbe");
assert.equal(new Set(farben).size, 12, "und jede eine andere: " + farben);
