import assert from "node:assert/strict";
import { neueRigs, preis, kaufen, btcJeTag, stromAnteil, boni, rigsPruefen, rigSchritt } from "../js/rigs.js";

const s = neueRigs();
assert.equal(btcJeTag(s), 0);
assert.equal(kaufen(s, 0, "rig", 0), 0); // erster Platz gratis, auch ohne Geld
assert.equal(btcJeTag(s), 0.01);
assert.equal(preis(s, "rig", 1).toFixed(2), "0.20"); // zweiter Platz
assert.equal(kaufen(s, 0.1, "rig", 1), null);
assert.equal(Math.round(preis({ ...s, stufen: [143] }, "rig", 0) / 1000), 32); // teuerste Stufe
s.stufen = Array(12).fill(144);
assert.equal(preis(s, "rig", 0), null);
assert.equal(stromAnteil(s), 1 / 12); // zu wenig Strom: alles anteilig
while (preis(s, "strom") !== null) kaufen(s, Infinity, "strom");
assert.equal(stromAnteil(s), 1);
let fam = 0, sig = 0;
while (preis(s, "familie") !== null) fam += kaufen(s, Infinity, "familie");
while (preis(s, "signal") !== null) sig += kaufen(s, Infinity, "signal");
assert.deepEqual([Math.round(fam), Math.round(sig)], [2657, 795]);
assert.deepEqual(boni(s), { zeitreise: 0.05 * 12, krit: 0.12, feuerrate: 0.24 });
assert.deepEqual(rigsPruefen(JSON.parse(JSON.stringify(s))), s);
assert.deepEqual(rigsPruefen({ strom: 99, familie: -3 }).strom, 12);
const t = rigsPruefen();
t.stufen[0] = 1; t.familie = 10;
assert.equal(rigSchritt(t, 1000), 0); // erster Aufruf setzt nur die Uhr
assert.ok(Math.abs(rigSchritt(t, 1000 + 1000) - 0.01 / 86400) < 1e-12); // im Spiel ohne Familie
assert.equal(rigSchritt(t, 2000 + 2 * 86400000).toFixed(3), "0.013"); // offline höchstens 24 Std., mit Familie
console.log("ok");
