// Prüfung 30.12., Funde 16 und 17: Wartende Gegner stehen still und sind nicht zu treffen; feste Maße der Höhle wachsen nicht doppelt.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const b = lies("buehne/index.html");
const step = b.split("\n").find((l) => l.startsWith("function foeStep("));
assert.ok(step.indexOf("if(drin(f)&&!f.pt&&!f.kr)return;") > step.indexOf("f.ru*="), "erst die Uhren, dann aussteigen");
assert.match(b, /if\(f\.hp>0&&!unter\(f\)&&zuSehen\(f\)&&!\(b\.tr/);
const h = lies("buehne/hoehle.js");
const heran = new Function("window", "BODEN", h.match(/const heran = .*?return CW \* N; \};/)[0] + " return heran;")({ NAH: 1.45 }, 0.8);
const weg = [];
const C = heran({ translate: (x, y) => weg.push(x, y), scale: () => assert.fail("nur verschieben") }, 1000);
assert.equal(C, 1450);
// ein Punkt bei Anteil (0,36 | Boden) bleibt an seinem Platz
assert.ok(Math.abs(0.36 * C + weg[0] - 360) < 1e-9 && Math.abs((0.8 * C * 16) / 9 + weg[1] - (0.8 * 1000 * 16) / 9) < 1e-9);
assert.ok(h.indexOf("const k = HOEHLEN[nr];\n      try { vorbereiten(k)") > 0, "k steht vor vorbereiten");
console.log("ok: Höhlen-Maße und wartende Gegner");
