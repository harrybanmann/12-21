import assert from "node:assert/strict";
import { zielSystem, zielPruefen, zielFolge } from "../js/zieldrohne.js";
const st = zielPruefen([3, 99, -1, "x"]);
assert.deepEqual(st.slice(0, 4), [3, 12, 0, 0]);
assert.equal(st.length, 12);
let geld = 10, za = 2;
const leer = zielPruefen(), z = zielSystem({ stand: () => leer, hoechstes: () => za, kosten: (n) => n, bezahlen: (p) => p <= geld && ((geld -= p), true) });
assert.ok(!z.aktiv() && z.ausbau() === 0 && z.marke() === 0 && z.umschalten() === 0.5);
assert.ok(z.kaufen(1) && z.kaufen(1) && !z.kaufen(1), "höchstens erreichtes Zeitalter");
assert.equal(geld, 7);
assert.equal(z.marke(), 0.02);
const g = [{ x: 0.2, maxLeben: 5 }, { x: 0.5, maxLeben: 9 }, { x: 0.8, maxLeben: 7, typ: "elite" }];
assert.deepEqual(zielFolge(g, 0).map((e) => e.x), [0.2, 0.5, 0.8]);
assert.deepEqual(zielFolge(g, 4).map((e) => e.x), [0.5, 0.8, 0.2]);
assert.deepEqual(zielFolge(g, 8).map((e) => e.x), [0.8, 0.5, 0.2]);
console.log("ok");
// Nachtrag: Zielwahl und Mehrfach-Ziel wirken je Stufe
{
  const st = zielPruefen([4, 0, 10]), z = zielSystem({ stand: () => st, hoechstes: () => 12, kosten: () => 1, bezahlen: () => true });
  assert.ok(Math.abs(z.marke() - 0.02) < 1e-9 && Math.abs(z.feuerrate() - 0.03) < 1e-9);
}
