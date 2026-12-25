// Dungeon-Gegner geben keine Welt-Beute (sonst mehr Schlüssel als Eintritt).
import assert from "node:assert/strict";
import fs from "node:fs";
assert.match(fs.readFileSync(new URL("../js/kampf.js", import.meta.url), "utf8"), /g\.dungeon = true/);
assert.match(fs.readFileSync(new URL("../js/main.js", import.meta.url), "utf8"), /function weltBeute\(gegner\) \{\n  if \(gegner\.dungeon\) return;/);
console.log("ok");
