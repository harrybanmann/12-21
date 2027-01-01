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
const m = neuerMech(), b = bauteilSystem({ stand: () => m, guthaben: () => geld, bezahlen: (n) => (geld >= n ? ((geld -= n), true) : false), rabatt: () => 0, plaene: () => 144, muniPlaene: () => 12 });
assert.deepEqual(b.bauen(0, 12), { gebaut: 1, evo: 0 });
assert.equal(b.level(0), 2);
geld = 3e6; // WUCHS 1.6 (25.12.): mehr Startgeld, sonst keine Evo
const vorher = b.wert(0, 12);
assert.deepEqual(b.bauen(null, 12), { gebaut: 131, evo: 2 });
assert.equal(b.wert(0), vorher); // Level 12 = Level 1 der nächsten Evo
geld = 1e33;
for (let i = 0; i < 20; i++) b.bauen(null, 12);
assert.equal(b.evo(), 12);
assert.equal(b.plan(null, 12).length, 0);
assert.equal(MUNITION.length, BAUTEILE.length);
// Munition: Level 1 wirkt wie vor V141, gesperrte Evos kosten nichts, Level bleiben bei der nächsten Evo
{
  let g = 0;
  const m = neuerMech(), b = bauteilSystem({ stand: () => m, guthaben: () => g, bezahlen: (n) => (g >= n ? ((g -= n), true) : false), rabatt: () => 0, plaene: () => 144, muniPlaene: () => 12 });
  assert.deepEqual(MUNITION.map((_, i) => b.munition(i, 1).werte), MUNITION.map((x) => x.werte));
  assert.equal(b.muniBauen(0), 0);
  g = 1e30;
  assert.equal(b.muniBauen(1), 0); // noch gesperrt
  assert.equal(b.muniBauen(0, undefined, 1728), 1728); // 12 Upgrades × 12 Level × 12 Evos
  assert.equal(b.muniPreis(0), 0);
  assert.ok(Math.abs(b.munition().werte.stoss - 0.031) < 1e-9);
  b.bauen(null, 12);
  assert.equal(b.evo(), 2);
  assert.ok(Math.abs(b.muniSchaden() - 0.055) < 1e-9);
  assert.equal(b.munition(3, 12).werte.weitere, 1);
  assert.deepEqual(mechPruefen({ evo: 2, lv: m.lv }).muni, Array(12).fill(1)); // alter Stand ohne Munition
}
console.log("ok");
