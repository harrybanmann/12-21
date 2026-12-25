// Bunker-Roboter: in jedem Raum laeuft jeder seinen Plan im Kreis und veraendert den Raum.
import assert from "node:assert/strict";
import { RAEUME, neueRoboter, neueWelt, probeBild, weiter } from "../js/roboter.js";

assert.equal(RAEUME.length, 12);
// Weniger ist mehr: Roboter nur nach Arbeit
assert.deepEqual(RAEUME.map((r) => r.leute.length), [2, 2, 2, 2, 3, 2, 1, 2, 3, 1, 3, 1]);
RAEUME.forEach((raum, nr) => {
  const welt = neueWelt(raum), leute = neueRoboter(raum);
  const orte = leute.map(() => new Set()), stapel = new Set(), heil = new Set(), leck = new Set();
  for (let i = 0; i < 6000; i++) {
    leute.forEach((r, n) => {
      weiter(r, welt, 0.05);
      orte[n].add(r.ort);
    });
    for (const [k, v] of Object.entries(welt.stapel)) stapel.add(k + v);
    welt.schaden.forEach((v, k) => v === 0 && heil.add(k));
    leck.add(welt.leck);
  }
  leute.forEach((r, n) => assert.equal(orte[n].size, r.plan.length, "Raum " + (nr + 1) + " " + r.art));
  for (const art of Object.keys(raum.ablage || {})) assert.ok(stapel.has(art + 3), "Stapel voll, Raum " + (nr + 1));
  assert.equal(heil.size, (raum.schaden || []).length, "Schaden behoben, Raum " + (nr + 1));
  assert.equal(leck.size, raum.leck ? 2 : 1, "Leck, Raum " + (nr + 1));
  for (const r of leute) for (const s of r.plan) {
    if (s.heilt !== undefined) assert.ok(raum.schaden[s.heilt]);
    // Geschweisst wird nur an Metall (riss), gesaegt und gehaemmert nur an Holz
    if (r.art === "schweisser" && s.heilt !== undefined) assert.equal(raum.schaden[s.heilt][0], "riss", "Raum " + (nr + 1));
  }
});
// Probe mit Einzelbildern: Gang nach Strecke, Schlag in der Reihenfolge 1-2-3-4
const h = (zustand, mehr) => ({ art: "handwerker", zustand, ort: 0, uhr: 6, plan: [{ werk: "hammer", dauer: 6 }], ...mehr });
assert.deepEqual([0, 13 / 6 + 0.01, 13].map((weg) => probeBild(h("gehen", { weg }))), ["gehen-1", "gehen-2", "gehen-1"]);
assert.deepEqual([0, 0.3, 0.4, 0.6, 0.71].map((s) => probeBild(h("arbeit", { uhr: 6 - s }))), ["haemmern-1", "haemmern-2", "haemmern-3", "haemmern-4", "haemmern-1"]);
assert.equal(probeBild({ ...h("gehen"), art: "traeger" }), null);
assert.equal(probeBild(h("fertig")), "gehen-2");
assert.equal(probeBild(h("gehen", { weg: 0, traegt: "kiste" })), "tragen-1");
assert.equal(probeBild(h("fertig", { traegt: "kiste" })), "tragen-2");
console.log("ok");
