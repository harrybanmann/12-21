// Hologramm der Kommandozentrale: Umriss-Rechnung, jeder Platz hat seinen Teil, ohne Netz-Bild, bei „Effekte aus“ ruhig
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { holoHtml, kanten, TEIL } from "../js/zentrale-holo.js";
import { PLAETZE } from "../js/zentrale.js";
const b = 20, d = new Uint8ClampedArray(b * b * 4);
assert.ok(!kanten(d, b, b).some((x) => x)); // leeres Bild: kein Umriss, js wartet dann weiter
for (let y = 5; y < 15; y++) for (let x = 5; x < 15; x++) d.set([90, 90, 90, 255], (y * b + x) * 4);
const k = kanten(d, b, b);
assert.ok(k[10 * b + 5] > 150 && k[10 * b + 10] < 60 && k[10 * b + 10] > 0 && k[2 * b + 2] === 0); // Rand hell, Fläche zart, außen nichts
for (const { nr } of PLAETZE) assert.ok(TEIL[nr] || nr === 6, "Platz " + nr); // 6 = Schild, dort leuchtet die Kuppel
assert.doesNotMatch(holoHtml, /url\(|<img/);
const css = readFileSync(new URL("../css/zentrale-holo.css", import.meta.url), "utf8");
for (const z of css.split("\n").filter((z) => /animation:(?!none)/.test(z))) assert.match(z, /data-effekte=(aus|voll)\]/, z);
assert.match(css, /pointer-events:none/);
// Die Zeile am Hologramm beginnt nie links vom Bildrand, egal wie lang sie ist
const maß = (wo, was) => +new RegExp("(?:^|\\n)" + wo + "\\{[^}]*[{;]" + was + ":(-?\\d+)px").exec(css)[1];
assert.ok(maß("#zholo", "left") + maß("\\.zh-wert", "left") >= 2);
assert.match(css, /\n\.zh-wert\{[^}]*width:max-content/);
assert.doesNotMatch(css, /\n\.zh-wert\{[^}]*[{;]right:/); // feste Breite: mittig gesetzt ragt lange Schrift links hinaus
console.log("ok");
