// Aufruf: node tests/kreuzer-himmel.test.mjs — Schlachtkreuzer hinten am Himmel ab Level 8 (Harry 30.12.2026).
import assert from "node:assert/strict";
import { kreuzerHinten } from "../js/buehne.js";
const kr = [{ kreuzer: true, leben: 1 }];
const da = (stufe, gegner = [], o = {}, z = {}) => kreuzerHinten({ stufe, gegner, ...z }, o);
for (const s of [8, 9, 18, 88, 89]) assert.ok(da(s), "Level " + s);
for (const s of [1, 7, 11, 17, 91, 98, 99]) assert.ok(!da(s), "Level " + s);
assert.ok(da(10, kr) && da(90, kr), "auf 10 bis der echte Kreuzer da ist");
assert.ok(!da(10), "Kreuzer zerstört: weg");
assert.ok(!da(100, kr), "Endboss-Level");
assert.ok(!da(8, [], { dungeon: {} }) && !da(8, [], {}, { boss: true }) && !da(8, [], {}, { kosmos: true }));
console.log("ok kreuzer-himmel");
