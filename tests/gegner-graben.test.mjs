// Tester 30.12.: grabende Gegner tauchten rechts außerhalb des Bildes auf und liefen erst herein.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const b = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const grabX = new Function(b.split("\n").find((l) => l.startsWith("const grabX=")) + "return grabX")();
assert.equal(grabX({ x: 2170, ort: 1400 }, 1848), 1698, "Hügel beginnt im Bild und wandert noch zum Platz");
assert.equal(grabX({ x: 2170, ort: 1760 }, 1848), 1760, "nie links am Platz vorbei");
assert.equal(grabX({ x: 1500, ort: 1400 }, 1848), 1500, "wer schon im Bild ist, bleibt");
assert.ok(b.includes("if(!f.hw)f.x=grabX(f,window.SR||CW)"), "Gräber nutzen grabX");
console.log("ok: Gräber tauchen im Bild auf");
