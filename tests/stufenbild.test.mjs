// Aufruf: node tests/stufenbild.test.mjs — Bild je Stufe: nie ein Bild, das es nicht gibt.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
const V = readFileSync(new URL("../index.html", import.meta.url), "utf8").match(/main\.js\?v=(\d+)/)[1];
const { DA, stufenBild } = await import("../js/stufenbild.js?v=" + V);
const W = "bilder/ui/werkstatt.webp", R = "bilder/bunker/raum-03.webp";

// Nichts da: immer das heutige Bild
for (const s of [0, 1, 6, 12, 99, -3, NaN, undefined]) assert.equal(stufenBild(W, s, []), W);
// Lücken: das nächstkleinere vorhandene, darunter das heutige
const da = ["werkstatt-01", "werkstatt-06", "werkstatt-12", "raum-03-06"];
assert.equal(stufenBild(W, 1, da), "bilder/ui/werkstatt-01.webp");
assert.equal(stufenBild(W, 5, da), "bilder/ui/werkstatt-01.webp");
assert.equal(stufenBild(W, 6, da), "bilder/ui/werkstatt-06.webp");
assert.equal(stufenBild(W, 11, da), "bilder/ui/werkstatt-06.webp");
assert.equal(stufenBild(W, 12, da), "bilder/ui/werkstatt-12.webp");
assert.equal(stufenBild(W, 40, da), "bilder/ui/werkstatt-12.webp");
assert.equal(stufenBild(W, 0, da), W);
assert.equal(stufenBild(R, 5, da), R);
assert.equal(stufenBild(R, 9, da), "bilder/bunker/raum-03-06.webp");
assert.equal(stufenBild("bilder/bunker/raum-04.webp", 9, da), "bilder/bunker/raum-04.webp"); // anderer Raum bleibt beim heutigen

// Die echte Liste: jeder Eintrag hat eine Datei, und jede Stufe von Werkstatt und 12 Räumen führt zu einer vorhandenen Datei
const ordner = (n) => (n.startsWith("werkstatt-") ? "bilder/ui/" : n.startsWith("pult-") ? "bilder/zentrale/" : "bilder/bunker/");
for (const n of DA) {
  assert.match(n, /^(werkstatt|pult|raum-(0[1-9]|1[0-2]))-(0[1-9]|1[0-2])$/, n);
  assert.ok(existsSync(new URL("../" + ordner(n) + n + ".webp", import.meta.url)), "Datei fehlt: " + n);
}
const heute = [W, "bilder/zentrale/pult.webp", ...Array.from({ length: 12 }, (_, i) => "bilder/bunker/raum-" + String(i + 1).padStart(2, "0") + ".webp")];
for (const h of heute) for (let s = 0; s <= 12; s++) assert.ok(existsSync(new URL("../" + stufenBild(h, s), import.meta.url)), h + " Stufe " + s);
// Umgekehrt: kein Raum-Stufenbild liegt da und fehlt in der Liste
for (const f of readdirSync(new URL("../bilder/bunker/", import.meta.url))) if (/^raum-\d\d-\d\d\.webp$/.test(f)) assert.ok(DA.includes(f.slice(0, -5)), "fehlt in DA: " + f);
console.log("stufenbild: ok");
