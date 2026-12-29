import assert from "node:assert/strict";
import { PUNKTE, karteHtml, naechster } from "../js/bauteil-ansicht.js";
import { BAUTEILE } from "../js/bauteile.js";
import { guete, teilKlein, teilZeigen } from "../js/teil-bild.js";
assert.equal(PUNKTE.length, BAUTEILE.length);
assert.equal(karteHtml.split('class="pl"').length - 1, BAUTEILE.length);
// Ein Tipp auf den Mech wählt das Teil dort, alle Stellen haben genug Abstand für einen Daumen. Weit daneben wählt nichts.
const r = { left: 90, top: 120, width: 280, height: 239 }, p = PUNKTE.map(([x, y]) => [r.left + x * r.width, r.top + y * r.height]);
p.forEach(([x, y], i) => {
  assert.equal(naechster(x + 6, y - 6, r), i);
  p.forEach(([a, b], j) => j > i && assert.ok(Math.hypot(a - x, b - y) >= 30, `${i} und ${j} zu nah`));
});
assert.equal(naechster(0, 0, r), -1);
// Bild je Stufe
assert.deepEqual([1, 4, 5, 8, 9, 12].map(guete), [1, 1, 2, 2, 3, 3]);
const e = { className: "", style: { setProperty(k, v) { this[k] = v; } } };
teilZeigen(e, 7, 12, false);
assert.equal(e.className, "tb t7 g3 voll");
teilZeigen(e, 0, 1, true);
assert.equal(e.className, "tb t0 g1 zu");
assert.equal(teilKlein(2, 9, 28).split(", ")[0], "url(bilder/bauteile/stufe-3.webp) -56px -56px/84px 336px no-repeat");
console.log("Bauteile ok");
