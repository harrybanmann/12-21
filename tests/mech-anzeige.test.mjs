// Kampf ohne Knöpfe (Harry 28.12.2026): Die Mech-Anzeige und die Raketen-Zeichen sind nicht antippbar.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const js = readFileSync(new URL("../js/artefakt-ui.js", import.meta.url), "utf8"), css = readFileSync(new URL("../css/mech-anzeige.css", import.meta.url), "utf8");
const anzeige = js.slice(js.indexOf("export function kampfAnzeige"));
const ma = anzeige.slice(anzeige.indexOf('<div id="ma">'), anzeige.indexOf("let lebenVorher"));
assert.ok(ma.length > 200 && !ma.includes("<button"));
assert.ok(!/id="(skills|auto)"/.test(anzeige), "keine Fähigkeiten-Knöpfe, kein AUTO");
assert.ok(/#ma \{[^}]*pointer-events: none/.test(css));
assert.ok(!/data-art/.test(anzeige + css), "nur noch das Cockpit");
assert.ok(/--akzent:.*--rahmen:/.test(css), "Farben als Variablen");
// Zahlen für Spieler mit Komma: jedes toFixed in einer Textzeile tauscht den Punkt
for (const z of js.split("\n").filter((z) => /txt\(.*toFixed\(/.test(z)))
  assert.equal(z.match(/toFixed\(/g).length, z.match(/toFixed\(\d\)\)?\.replace\("\.", ","\)/g)?.length, "Punkt statt Komma: " + z.trim().slice(0, 80));
console.log("ok");
