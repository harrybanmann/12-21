// Prüft Bauteile, Evo-Wechsel, Kosten und das Ergänzen alter Spielstände.
import assert from "node:assert/strict";
import { bauteilSystem, neuerMech, mechPruefen, MUNITION, BAUTEILE } from "../js/bauteile.js";
import { neuerStand, pruefen } from "../js/speicher.js";
const alt = neuerStand("steinzeit");
delete alt.gemeinsam.mech;
assert.equal(pruefen(alt), null);
assert.deepEqual(alt.gemeinsam.mech, neuerMech());
assert.deepEqual(mechPruefen({ evo: 99, lv: [0, 13, "x"] }).lv.slice(0, 3), [1, 12, 1]);
let geld = 1000;
const m = neuerMech(), b = bauteilSystem({ stand: () => m, guthaben: () => geld, bezahlen: (n) => (geld >= n ? ((geld -= n), true) : false), rabatt: () => 0, plaene: () => 144 });
assert.deepEqual(b.bauen(0, 12), { gebaut: 1, evo: 0 });
assert.equal(b.level(0), 2);
geld = 1e6;
const vorher = b.wert(0, 12);
assert.deepEqual(b.bauen(null, 12), { gebaut: 131, evo: 2 });
assert.equal(b.wert(0), vorher); // Level 12 = Level 1 der nächsten Evo
geld = 1e30;
for (let i = 0; i < 20; i++) b.bauen(null, 12);
assert.equal(b.evo(), 12);
assert.equal(b.plan(null, 12).length, 0);
assert.equal(MUNITION.length, BAUTEILE.length);
console.log("ok");
