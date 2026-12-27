// „Max kaufen“: billigstes zuerst, nicht ausgerüstete Raketen erst, wenn alles andere voll ist
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
const naechster = Function(main.match(/const naechsterKauf = [\s\S]*?\n}\);/)[0] + "return naechsterKauf")();
const a = { jetzt: 50 }, b = { jetzt: 20 }, lager = { jetzt: 1, spaet: true }, voll = { jetzt: Infinity };
assert.equal(naechster([a, lager, b, voll]), b);
assert.equal(naechster([voll, lager]), lager);
assert.equal(naechster([lager, a]), a);
assert.equal(naechster([voll, voll]).jetzt, Infinity);
assert.ok(!(naechster([])?.jetzt <= 5));
console.log("max-kaufen ok");
