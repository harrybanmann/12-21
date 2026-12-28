// Aussehen: Farben je Mech, nur Freigespieltes wählbar, Neonschrift lesbar, Färben wie im Entwurf
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NEON_FARBEN } from "../js/farben.js";
import { faerben, lookNr, rgb, variablen } from "../js/look.js";
const lies = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8"), farben = JSON.parse(lies("data/look.json"));
assert.equal(farben.length, 12);
for (const f of farben) assert.match(f, /^#[0-9a-f]{6}$/);
assert.equal(new Set(NEON_FARBEN.map((f) => f.farbe)).size, 12, "zwölf verschiedene Schriftfarben");

assert.equal(lookNr(0, 5, 3), 3); // wie mein Mech
assert.equal(lookNr(4, 5, 3), 4);
assert.equal(lookNr(6, 5, 3), 3); // nicht freigespielt
assert.equal(lookNr("4", 5, 3), 3);

const hell = (h) => rgb(h).map((x) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
const kontrast = (a, b) => (Math.max(hell(a), hell(b)) + 0.05) / (Math.min(hell(a), hell(b)) + 0.05);
for (let r = 1; r <= 12; r++) {
  const v = variablen(farben, { rahmen: r, schrift: 1 });
  assert.ok(kontrast(v["--stahl-schrift"], v["--stahl"]) >= 4.4, "Schrift auf Blech " + r);
}
let kleinster = 99;
for (let r = 1; r <= 12; r++) for (let s = 1; s <= 12; s++) {
  const v = variablen(farben, { rahmen: r, schrift: s });
  for (const t of ["--neon", "--neon-text"]) kleinster = Math.min(kleinster, kontrast(v[t], v["--stahl-dunkel"]));
}
assert.ok(kleinster >= 4.5, "Schrift zu schwach: " + kleinster.toFixed(2));

const d = faerben(new Uint8ClampedArray([176, 176, 176, 255, 88, 88, 88, 128, 255, 255, 255, 255]), [100, 50, 200]);
assert.deepEqual([...d.slice(0, 8)], [100, 50, 200, 255, 50, 25, 100, 128]);
assert.ok(d[8] > 100 && d[9] > 50 && d[10] > 200 && d[11] === 255);
