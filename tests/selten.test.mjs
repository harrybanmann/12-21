import assert from "node:assert/strict";
import { GOLD, goldBeute } from "../js/neu.js";
assert.deepEqual([0, 0.59, 0.6, 0.8, 0.95].map(goldBeute), ["geld", "geld", "doppelt", "plan", "lager"]);
assert.ok(GOLD.dauer === 12000 && GOLD.lohn === 20 && GOLD.pause[0] === 180000 && GOLD.pause[1] === 360000);
console.log("ok");
