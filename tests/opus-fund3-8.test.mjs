// Opus-Prüfung 24.12.: zwei Sicherungen im Wechsel, voller Speicher wird gemeldet.
import assert from "node:assert/strict";
const lager = new Map();
let voll = false;
globalThis.localStorage = { getItem: (k) => lager.get(k) ?? null, setItem: (k, v) => { if (voll) throw new Error("voll"); lager.set(k, String(v)); }, removeItem: (k) => lager.delete(k) };
const { sichern } = await import("../js/speicher.js");
const k = "the-game-spielstand-sicherung";
assert.equal(sichern({ a: 1 }), true);
assert.equal(sichern({ a: 2 }), true);
assert.equal(lager.get(k), '{"a":2}');
assert.equal(lager.get(k + "-2"), '{"a":1}');
voll = true;
assert.equal(sichern({ a: 3 }), false);
assert.equal(lager.get(k), '{"a":2}');
console.log("ok");
