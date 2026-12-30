// Tester 30.12.: Die Tages-Belohnung geht nicht mitten im Einstieg auf (nicht bei sichtbarem Tipp, nicht in den ersten 5 Minuten).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const js = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
const z = js.slice(js.indexOf("function loginAnbieten("), js.indexOf("loginGezeigt = heute;"));
assert.ok(z.includes("(einstiegOffen() && (einstiegId || performance.now() < 3e5))"));
console.log("ok: Tages-Belohnung erst nach dem Einstieg");
