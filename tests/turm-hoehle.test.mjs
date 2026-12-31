// Opus-Durchlauf 31.12.: aus dem Endlos-Turm kam man in keine Höhle.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
const lauf = main.match(/function dungeonLauf[\s\S]*?\n}/)[0];
assert.ok(lauf.indexOf("kosmosUmschalten(false)") > 0 && lauf.indexOf("kosmosUmschalten(false)") < lauf.indexOf("kampf.dungeon("));
