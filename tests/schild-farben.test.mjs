// Ausbau-Schild: Original plus 12 Farben, jede mit Bild, Schrift lesbar, Unbekanntes aus alten Ständen fällt auf Gelb zurück
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { kontrast, SCHILDER, SCHILD_SCHRIFT, schildTeile, schildWahl, schriftGeht, schriftWahl } from "../js/farben.js";
assert.equal(SCHILDER.length, 13);
SCHILDER.slice(1).forEach((s, i) => {
  assert.ok(existsSync(new URL(`../bilder/look/schild-${String(i + 1).padStart(2, "0")}.webp`, import.meta.url)), s.name);
  assert.ok(kontrast(s.flaeche, s.schrift) >= 4.5, s.name);
});
for (const w of [undefined, -1, 13, "3", 1.5, "url(x)"]) assert.equal(schildWahl(w), 0);
assert.equal(schildWahl(12), 12);
// Schriftfarbe: jedes Schild hat Auswahl, Unlesbares und Unbekanntes wird die passende Schrift
SCHILDER.forEach((s, n) => assert.ok(SCHILD_SCHRIFT.filter((_, i) => schriftGeht(i, n)).length >= 4, s.name));
assert.equal(schriftWahl(1, 0), 0, "Weiß auf Gelb");
assert.equal(schriftWahl(1, 10), 1, "Weiß auf Schwarz");
for (const w of [undefined, -1, 13, "3", 1.5]) assert.equal(schriftWahl(w, 0), 0);
console.log("ok");
// Umgedreht (Harry 01.01.2027): Fläche und Wort getauscht, lesbar, mit eigenem Bild und genug Schrift-Farben
SCHILDER.forEach((s, n) => {
  const [a, b] = [schildTeile(n, false), schildTeile(n, true)];
  assert.deepEqual([b.flaeche, b.schrift], [a.schrift, a.flaeche], s.name);
  assert.ok(existsSync(new URL(`../bilder/look/schild-${String(n).padStart(2, "0")}-um.webp`, import.meta.url)), s.name);
  assert.ok(SCHILD_SCHRIFT.filter((_, i) => schriftGeht(i, n, true)).length >= 4, s.name);
});
assert.equal(schriftWahl(1, 0, true), 1, "Weiß auf umgedrehtem Gelb");
