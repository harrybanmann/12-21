// Munition: 12 Upgrades × 12 Level × 12 Evos, alte Stände ohne Verlust (balancing-munition.md).
import assert from "node:assert/strict";
import { bauteilSystem, neuerMech, mechPruefen } from "../js/bauteile.js";
import { neuerStand, pruefen } from "../js/speicher.js";
let m = neuerMech(), geld = 1e9;
const b = bauteilSystem({ stand: () => m, guthaben: () => geld, bezahlen: (n) => geld >= n && ((geld -= n), true), rabatt: () => 0, plaene: () => 144, muniPlaene: () => 12 });
assert.equal(b.muniPreis(0), 1);
assert.equal(b.muniBauen(0, 0, 100), 12);
assert.equal(b.muniStand(0).lv[0], 12);
assert.equal(b.muniBauen(0, undefined, 132), 132);
assert.deepEqual([b.muniStand(0).evo, b.muniStand(0).lv[0]], [2, 0]);
// Endstärke wie früher: Level 12
assert.equal(b.muniBauen(0, undefined, 1e5), 1728 - 144);
assert.ok(b.muniStand(0).fertig && b.muniLevel(0) === 12 && Math.abs(b.muniProzent(0) - 5.5) < 1e-9);
// ganze Munition kostet so viel wie die alten elf Level (Rundung je Kauf)
const alt = Array.from({ length: 11 }, (_, l) => b.kosten(l + 1, 1)).reduce((a, x) => a + x, 0);
assert.ok(Math.abs((1e9 - geld) / alt - 1) < 0.03, String((1e9 - geld) / alt));
// alte Level: nie schwächer
for (let L = 1; L <= 12; L++) {
  const u = mechPruefen({ muni: Array(12).fill(L) });
  assert.equal(u.muni[0], L);
}
// laufender alter Ausbau wird gutgeschrieben
const s = neuerStand("steinzeit");
delete s.gemeinsam.mech.muniUp;
s.gemeinsam.mech.muni[0] = 3;
s.gemeinsam.ausbauLauf = { muni: { art: "muni", i: 0, n: 1, rest: 5, ganz: 5 } };
assert.equal(pruefen(s), null);
assert.equal(s.gemeinsam.mech.muni[0], 4);
console.log("ok muni");
