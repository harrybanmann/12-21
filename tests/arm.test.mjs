// Gelenkarm (buehne/index.html): Ruhelage wie im Original, Oberarm hebt zuerst, Waffe schwenkt danach aufs Ziel, runter umgekehrt, hinterer Arm folgt
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const quelle = html.slice(html.indexOf("const feder=()=>"), html.indexOf("let ARMZ="));
const ARM = Object.fromEntries([...html.matchAll(/(evo\d+):\{(s:\[[^}]*d:\[[^\]]*\])\}/g)].map((m) => [m[1], JSON.parse("{" + m[2].replace(/(\w):/g, '"$1":') + "}")]));
assert.deepEqual(Object.keys(ARM), Array.from({ length: 12 }, (_, i) => "evo" + (i + 1)));
const { AW, armSchritt, armZiel } = new Function("ARM", "EVO", "S", "bx", "by", quelle + "return{AW,armSchritt,armZiel}")(ARM, "evo1", 1, (x) => x, (y) => y);
const grad = (x) => (x * 180) / Math.PI;
const lauf = (ziel, n = 120) => Array.from({ length: n }, () => (armSchritt(0.25, ziel), AW.map((a) => ({ s: a.s, g: a.g }))));
const halb = (weg, arm, k) => { const a = weg[0][arm][k], b = weg.at(-1)[arm][k]; return weg.findIndex((p) => Math.abs(p[arm][k] - a) > Math.abs(b - a) / 2); };

lauf([0, 0]);
assert.ok(AW.every((a) => Math.abs(a.g) < 0.01 && a.s < -0.1), "geradeaus: Waffe waagerecht, Ellbogen leicht vor");

const ziel = [-0.8, -0.76], hoch = lauf(ziel);
assert.ok(halb(hoch, 0, "g") > halb(hoch, 0, "s") + 3, "hoch: Waffe folgt dem Oberarm");
assert.ok(halb(hoch, 1, "g") > halb(hoch, 0, "g") + 2, "hinterer Arm folgt dem vorderen");
const ueber = grad(ziel[0] - Math.min(...hoch.map((p) => p[0].g)));
assert.ok(ueber > 1 && ueber < 7, "federt leicht nach: " + ueber);
AW.forEach((a, i) => assert.ok(Math.abs(a.g - ziel[i]) < 0.02, "steht am Ende auf dem Ziel"));

const runter = lauf([0, 0]);
assert.ok(halb(runter, 0, "s") > halb(runter, 0, "g") + 1, "runter: erst die Waffe, dann der Oberarm");

for (const w of armZiel([900, -300])) assert.ok(w < -0.3 && w >= -1, "Ziel oben");
for (const evo of Object.keys(ARM)) for (const w of new Function("ARM", "EVO", "S", "bx", "by", quelle + "return armZiel")(ARM, evo, 1, (x) => x, (y) => y)([900, -300])) assert.ok(w < -0.3 && w >= -1, "Ziel oben " + evo);
assert.deepEqual(armZiel([900, 600]).map(Math.abs), [0, 0], "Ziel unten: Waffe bleibt gerade");

for (let i = 0; i < 40; i++) armSchritt(3, null); // grosse Zeitschritte (Ruckler) bleiben stabil
assert.ok(AW.every((a) => Math.abs(a.s) < 0.01 && Math.abs(a.g) < 0.01 && Math.abs(a.e) < 0.01), "Ruhe wie im Original");
console.log("ok", { ueber: +ueber.toFixed(1) });
