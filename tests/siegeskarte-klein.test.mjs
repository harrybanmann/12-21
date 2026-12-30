// Tester 30.12.: Beute-Kacheln über dem Text bei 320x568. Und: kein roter Punkt an "Ziele".
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const css = (n) => readFileSync(new URL("../css/" + n, import.meta.url), "utf8");
assert.match(css("look-kampf.css"), /#gross\[data-art=aufstieg\] \.gf-feld \{ max-height: calc\(100% - 242px/);
assert.ok(!/#zielrechts\.neu::after\{[^}]*background:var\(--ro\)/.test(css("artefakt-ui.css")));
assert.ok(css("holo-b.css").includes("#zielrechts.neu:not(#_)::after,"));
console.log("ok: Siegeskarte klein, Ziele leuchtet");
