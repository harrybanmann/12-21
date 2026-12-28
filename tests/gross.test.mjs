// Aufruf: node tests/gross.test.mjs — große Fenster: Boss-Rest, Bilder vorhanden.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
const { aufstiegBild, bossRest, bossText, grossBild, niederlageBild } = await import("../js/gross.js");
const wurzel = new URL("../", import.meta.url);

assert.equal(bossRest({ leben: 25, maxLeben: 100 }), 25);
assert.equal(bossRest({ leben: 1, maxLeben: 1000 }), 1);
assert.equal(bossRest({ leben: 5, maxLeben: 4 }), 100);
assert.equal(bossText({ leben: 40, maxLeben: 100 }), "Noch 40 % Leben");
assert.equal(bossText({ leben: 40, maxLeben: 100, best: 0.312 }), "Noch 40 % Leben (Bestwert 31 %)");
for (let n = 1; n <= 12; n++) for (const x of [aufstiegBild(Math.max(2, n)), niederlageBild(n)]) assert.ok(existsSync(new URL(x, wurzel)), "Bild fehlt: " + x);
for (const art of ["geschafft", "zeitreise"]) assert.ok(existsSync(new URL(grossBild(art), wurzel)), "Bild fehlt: " + art);
console.log("gross ok");

// Story-Karte und Baupläne warten, bis das große Fenster zu ist
assert.match(readFileSync(new URL("../js/main.js", import.meta.url), "utf8"), /siegLaeuft = \(\) => [^;]*!\$\("gross"\)\.hidden;/);
