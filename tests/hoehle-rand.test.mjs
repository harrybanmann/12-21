// Tester 30.12.: Portale ganz im sichtbaren Bild, Höhlen-Leiste und Spruch nicht über der Höhlen-Liste.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const b = lies("buehne/index.html");
assert.match(b, /^const torX=\(\)=>\(window\.SR\|\|CW\)-215,/m);
assert.doesNotMatch(b, /[^.\w]torX(?!\(\)|=)[^\w]/);
assert.match(b, /x=Math\.min\(\(window\.SR\|\|CW\)-h\*\.32,/); // Wächter-Portal
assert.match(b, /\(window\.SR\|\|CW\)-portalH\(o\)\*\.32/); // Portale draußen
assert.match(lies("js/main.js"), /!leiste\.dataset\.satz && imKampf\(\) && waechterAuftritt\(\)/);
assert.match(lies("css/style.css"), /body\.im-menue #dungeon-leiste \{ display: none; \}/);
console.log("ok: Höhle und Portale");
