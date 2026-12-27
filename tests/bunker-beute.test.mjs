// Drohne sammelt alles Gold ein, auch vom Rand
import assert from "node:assert/strict";
import { goldBeute } from "../js/bunker-beute.js";
import { feuerPause } from "../js/oberwelt.js";
const b = goldBeute({}, () => ({}), 300);
b.fallen(-30, 200, 5), b.fallen(630, 200, 5), b.fallen(320, 200, 90);
assert.equal(b.gold.length, 40, "Obergrenze");
for (let i = 0; i < 900; i++) b.schritt(0.033, 0);
assert.equal(b.gold.length, 0, "nach 30 Sekunden alles eingesammelt");
for (const [g, art] of [[0, 1], [12, 0.45]]) assert.ok(feuerPause(g, art) < (0.6 - 0.03 * g) * art && feuerPause(g, art) > 0.05);
console.log("ok");
