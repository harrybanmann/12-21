// Turm aus Teilen: dreht sich in neun Ansichten auf der Platte, weich und ohne ueber das Ende hinaus sichtbar zu schwingen
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { ansicht, dreheZu, TEILE, DREHBILDER, ROHRE, STRAHLFARBE } from "../js/oberwelt.js";

assert.deepEqual([-3, 0, 20, 45, 66, 90, 150, 183].map(ansicht), ["000", "000", "022", "045", "068", "090", "158", "180"]);
const turm = { gier: 0, gv: 0 }, folge = [];
for (let i = 0; i < 60; i++) dreheZu(turm, 180, 1 / 40), folge.push(ansicht(turm.gier));
assert.deepEqual([...new Set(folge)], ["000", "022", "045", "068", "090", "112", "135", "158", "180"]);
assert.ok(Math.abs(turm.gier - 180) < 2);
dreheZu(turm, 0, 5); // Ruckler: bleibt stabil
assert.ok(Math.abs(turm.gier) < 1);
// jede Stufe hat alle 4 Teile in allen 9 Ansichten
for (const n of Object.keys(TEILE)) {
  const ordner = new URL("../bilder/bunker/turm-" + n.padStart(2, "0") + "-teile/", import.meta.url);
  assert.ok(existsSync(new URL("sockel.webp", ordner)));
  for (const v of Object.keys(TEILE[n])) for (const t of ["lafette", "geschuetz", "lauf"]) assert.ok(existsSync(new URL(t + "-" + v + ".webp", ordner)), n + " " + t + v);
}
// Minigun-Stufen: 3 Drehbilder je Ansicht
for (const n of DREHBILDER) for (const v of Object.keys(TEILE[n])) for (const p of [0, 1, 2])
  assert.ok(existsSync(new URL("../bilder/bunker/turm-" + String(n).padStart(2, "0") + "-teile/lauf-" + v + "-p" + p + ".webp", import.meta.url)), n + " " + v + " p" + p);
// Laser-Tuerme: ein Strahl je Rohr, jeder mit eigener Farbe
assert.equal(new Set(Object.values(STRAHLFARBE)).size, 5, "jede Waffe eigene Farbe");
for (const n of [9, 12]) assert.equal(new Set(ROHRE[n].map((r) => r[2])).size, 1, "gleiche Dicke " + n);
assert.deepEqual([9, 11, 12].map((n) => ROHRE[n].length), [4, 2, 4]);
console.log("ok");
