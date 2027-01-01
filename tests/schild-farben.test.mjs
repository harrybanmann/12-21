// Ausbau-Schild: Original plus 12 Farben, jede mit Bild, Schrift lesbar, Unbekanntes aus alten Ständen fällt auf Gelb zurück
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { SCHILDER, schildWahl } from "../js/farben.js";
assert.equal(SCHILDER.length, 13);
const hell = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((w) => (w <= 0.04045 ? w / 12.92 : ((w + 0.055) / 1.055) ** 2.4)).reduce((s, w, i) => s + w * [0.2126, 0.7152, 0.0722][i], 0);
SCHILDER.slice(1).forEach((s, i) => {
  assert.ok(existsSync(new URL(`../bilder/look/schild-${String(i + 1).padStart(2, "0")}.webp`, import.meta.url)), s.name);
  const [a, b] = [hell(s.fleck.match(/#\w{6}/)[0]), hell(s.schrift)].sort((x, y) => y - x);
  assert.ok((a + 0.05) / (b + 0.05) >= 4.5, s.name);
});
for (const w of [undefined, -1, 13, "3", 1.5, "url(x)"]) assert.equal(schildWahl(w), 0);
assert.equal(schildWahl(12), 12);
console.log("ok");
