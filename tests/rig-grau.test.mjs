// Prüfung 30.12., Fund 18: Rig-Shop zieht graue Knöpfe beim Aktualisieren nach; die Probe-Stufe wird immer zurückgesetzt.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const js = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
assert.match(js, /if \(!\$\("rigs-fenster"\)\.hidden\) rigsGrau\(\);/);
const fn = js.slice(js.indexOf("function rigsGrau()"), js.indexOf("function rigsZeichnen()"));
const knoepfe = [{ dataset: { preis: "5" } }, { dataset: { preis: "0" } }], gesagt = [];
new Function("$", "seite", "grau", "btc", fn + "rigsGrau()")(() => ({ querySelectorAll: () => knoepfe }), () => ({ btc: { menge: 2 } }), (b, t) => gesagt.push(t), String);
assert.deepEqual(gesagt, ["Dir fehlen ₿ 3", ""]);
assert.match(js, /\} finally \{\s*liste\[u\.id\] = alt;/);
console.log("ok: Rig-Shop grau und Probe-Stufe");
