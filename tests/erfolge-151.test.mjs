import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { erfolgePruefen, erfolgeSystem } from "../js/erfolge.js";
import { FARBEN, farbePruefen, rgb } from "../js/farben.js";
const d = JSON.parse(readFileSync(new URL("../data/einstellungen.json", import.meta.url))).erfolge;
assert.equal(d.liste.length, 12);
for (const r of d.liste) assert.ok(r.ziele.length === 12 && r.ziele.every((z, i) => !i || z > r.ziele[i - 1]), r.id);
for (const a of ["geld", "schaden", "btc"]) assert.equal(d.liste.filter((r) => r.art === a).length, 4);
const werte = {}, st = erfolgePruefen(null), e = erfolgeSystem({ stand: () => st, daten: () => d, wert: (id) => werte[id] || 0 });
assert.equal(e.pruefen().length, 0);
werte.bosse = 450;
assert.equal(e.pruefen().length, 5);
assert.equal(e.pruefen().length, 0); // nichts doppelt
werte.bosse = 0;
e.pruefen();
assert.equal(e.anzahl(), 5); // bleibt für immer
assert.ok(Math.abs(e.bonus("schaden") - 0.05) < 1e-9 && e.bonus("geld") === 0);
for (const r of d.liste) werte[r.id] = 1e9;
e.pruefen();
assert.equal(e.anzahl(), 144);
assert.deepEqual(erfolgePruefen({ bosse: 99, btc: "x" }), { bosse: 12, btc: 0 });
assert.equal(FARBEN.length, 12);
for (const [, p, a] of FARBEN) assert.ok(farbePruefen([p, a]));
assert.equal(farbePruefen(["red", "#000000"]), null);
assert.deepEqual(rgb("#ff8000"), [255, 128, 0]);
console.log("ok");
