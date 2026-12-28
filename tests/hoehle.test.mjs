// Aufruf: node tests/hoehle.test.mjs — Dungeons als Höhlen (Harry 28.12.2026): Bilder da, Stellen im Bild, endloses Mitlaufen ohne Sprung.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
await import("../buehne/hoehle.js");
const { HOEHLEN, BREIT, OBEN, HOCH, BODEN, anteil } = globalThis.HOEHLETEST;
for (const [n, k] of Object.entries(HOEHLEN)) {
  assert.ok(existsSync(new URL(`../buehne/img/hoehle-${n.padStart(2, "0")}.webp`, import.meta.url)), n);
  for (const [x, y] of [...(k.feuer || []), ...(k.leucht || []), ...(k.lampen || []), ...(k.kern ? [k.kern] : [])]) assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1);
}
assert.ok(BREIT > 1); // zwei Bilder nebeneinander decken die Bühne an jeder Stelle
assert.ok(Math.abs(OBEN + HOCH - 1) < 1e-9);
assert.ok((BODEN - OBEN) / HOCH > 0.75); // gefahren wird auf dem gemalten Boden
assert.deepEqual([anteil(1.25), anteil(-0.25), anteil(0)], [0.25, 0.75, 0]);
const b = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
for (const s of ["HOEHLE.setzen(", "HOEHLE.fahren(", "HOEHLE.malen(", "HOEHLE.eingang(", "window.RANDRISS=!window.HOEHLE?.an"]) assert.ok(b.includes(s), s);
