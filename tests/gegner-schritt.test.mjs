// Prüfung 30.12., Funde 13 bis 15: Portal-Gegner bleiben stehen, Schrittweite je Figur, Texturen bleiben bei gemischten Wellen.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const b = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8").split("\n");
const zeile = (a) => b.find((l) => l.startsWith(a));
const step = zeile("function foeStep(");
assert.ok(step.replace(/\/\*.*?\*\//g, "").split("//")[0].includes("if(fest(f)&&!unter(f))f.stop=(f.heim??=f.x)+(f.schritt||0);"), "steht hinter einem Kommentar");
const weite = new Function("HWAECHTER", "GEGNER", zeile("const weite=") + "return weite");
const w = weite({ weite: () => 9 }, { weite: (f) => (f.za === "1a" ? 61 : 0) });
assert.deepEqual([w({ za: "1a", s: 0 }), w({ za: "1b", s: 1 }), w({ za: 8, s: 1 }), w({ za: 3, s: 1 }), w({ za: 3, s: 0 }), w({ hw: 5 })], [61, 34, 28, 44, 34, 9]);
const mesh = b.join("\n");
assert.match(mesh, /const Z=parseInt\(f\.za\)\|\|0;if\(B\.za!==Z\)/);
assert.match(mesh, /const n=f\.za\+'\|'\+f\.s\+'\|'/);
console.log("ok: Gegner-Schritt und Texturen");
