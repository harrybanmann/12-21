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

// Schilder: jedes Bild aus css/look-kampf.css liegt da, jedes Zeichen im Code hat eine Regel, die Datei wird geladen
{
  const css = readFileSync(new URL("../css/look-kampf.css", import.meta.url), "utf8"), main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
  for (const [, x] of css.matchAll(/url\(\.\.\/([^)]+)\)/g)) assert.ok(existsSync(new URL(x, wurzel)), "Bild fehlt: " + x);
  for (const z of ["geld", "plan", "btc", "tech", "schild", "drohnen", "waffe", "mech"]) assert.ok(main.includes('"' + z + '"') && css.includes(".gt-zeichen." + z), z);
  assert.match(readFileSync(new URL("../index.html", import.meta.url), "utf8"), /look\.css[^]*look-kampf\.css/);
}
