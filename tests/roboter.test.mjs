// Bunker-Roboter: in jedem Raum laeuft jeder seinen Plan im Kreis, Lampe zuckt selten
import assert from "node:assert/strict";
import { RAEUME, neueRoboter, probeBild, weiter, zuckt, bandPunkt } from "../js/roboter.js";

assert.equal(RAEUME.length, 12);
RAEUME.forEach((raum, nr) => {
  const leute = neueRoboter(raum), orte = leute.map(() => new Set());
  for (let i = 0; i < 4000; i++) leute.forEach((r, n) => {
    weiter(r, 0.05);
    orte[n].add(r.ort);
    assert.ok(r.x >= 0 && r.x <= 100 && r.y >= 80 && r.y <= 94.5, "auf dem Boden, Raum " + (nr + 1));
  });
  leute.forEach((r, n) => assert.equal(orte[n].size, r.plan.length, "Raum " + (nr + 1)));
  // Kiste: erst nehmen, dann stellen
  for (const plan of raum.leute) assert.equal(plan.filter((s) => s.nimmt).length, plan.filter((s) => s.legt).length);
});
const h = (zustand, mehr) => ({ zustand, ort: 0, uhr: 6, plan: [{ werk: "hammer", dauer: 6 }], ...mehr });
assert.deepEqual([0, 13 / 6 + 0.01, 13].map((weg) => probeBild(h("gehen", { weg }))), ["gehen-1", "gehen-2", "gehen-1"]);
assert.deepEqual([0, 0.3, 0.4, 0.6, 0.71].map((s) => probeBild(h("arbeit", { uhr: 6 - s }))), ["haemmern-1", "haemmern-2", "haemmern-3", "haemmern-4", "haemmern-1"]);
assert.equal(probeBild(h("fertig", { traegt: "kiste" })), "tragen-2");
let dunkel = 0;
for (let t = 0; t < 100; t += 0.01) dunkel += zuckt(t) ? 0.01 : 0;
assert.ok(dunkel > 0.1 && dunkel < 0.4, "in 100 Sekunden zusammen unter 0,4 s dunkel: " + dunkel);
const eck = RAEUME[4].band.eck;
assert.deepEqual(bandPunkt(eck, 0, 0).slice(0, 2), eck[0]);
assert.ok(bandPunkt(eck, 1, 0)[2] > bandPunkt(eck, 0, 0)[2], "unten breiter");
console.log("ok");
