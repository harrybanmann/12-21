// Harry 31.12.2026: ein Raketentyp je Zeitalter
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { faehigkeitenSystem } from "../js/faehigkeiten.js";

const daten = JSON.parse(readFileSync(new URL("../data/faehigkeiten.json", import.meta.url)));
const seite = { faehigkeiten: {} };
let za = 1;
const f = faehigkeitenSystem({ daten: () => daten, seite: () => seite, level: () => 1, angriffPlaetze: () => 0, hoechstes: () => za });
const neu = () => f.suche(za).filter((i) => i < 12 && f.raketen().stufe[i] < 0);
assert.deepEqual(neu(), []); // Zeitalter 1: nur die Start-Rakete
za = 2;
assert.ok(neu().length);
f.bauplan(neu()[0]);
assert.deepEqual(neu(), []);
assert.equal(f.raketen().stufe.slice(0, 12).filter((x) => x >= 0).length, 2);
console.log("ok");
