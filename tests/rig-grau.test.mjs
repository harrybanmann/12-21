// Prüfung 30.12., Fund 18: Rig-Shop zieht graue Knöpfe beim Aktualisieren nach; die Probe-Stufe wird immer zurückgesetzt.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const js = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
assert.match(js, /if \(!\$\("rigs-fenster"\)\.hidden\) rigsZeichnen\(\);/); // zieht nur die Zahlen der stehenden Karte nach
assert.match(js, /if \(!gKarte\) \{/);
assert.match(js, /\} finally \{\s*liste\[u\.id\] = alt;/);
console.log("ok: Rig-Shop grau und Probe-Stufe");
