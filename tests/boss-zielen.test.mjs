// Harry 30.12.: beim Boss schoss der Mech nur auf die Beine.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const b = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
let n = 0;
const stellen = [[0, -500], [50, -300], [-60, -120]];
const bossZiel = new Function("rnd", "bossO", "bossP", b.split("\n").find((l) => l.startsWith("const bossZiel=")) + "return bossZiel")(
  (a) => a, () => stellen[n++ % 3], (f, x, y) => [f.x + x, f.y + y]);
const f = { x: 1500, y: 1000 };
assert.deepEqual(bossZiel(f, "lo", 1), [1500, 500], "Kopf");
assert.deepEqual(bossZiel(f, "up", 1), [1550, 700], "die zweite Waffe nimmt eine andere Stelle");
assert.deepEqual(bossZiel(f, "lo", 1), [1500, 500], "bleibt kurz drauf");
assert.deepEqual(bossZiel(f, "lo", 20), [1440, 880], "dann wechselt sie");
assert.ok(b.includes("const P=f.boss?bossZiel(f,k,dt):"), "die Rohre zielen auf die Boss-Stelle");
assert.ok(b.includes("p:IV()/6.4,o:zo});"), "das Geschoss fliegt bis zur Stelle");
console.log("ok: Schüsse verteilen sich über den Boss");
