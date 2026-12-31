// Tester-Funde 31.12. auf V204: Metall-Felder leer, Geld im Dungeon, Ring am Tech-Knoten blau.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bauplanSystem, neueBauplaene, TECH_PLAENE } from "../js/bauplaene.js";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

const metall = lies("js/main.js").match(/function lookWahlZeichnen[\s\S]*?\n}/)[0];
for (const teil of ['dataset.name = METALLE', '"--kachel"', '"Rahmen: " + METALLE']) assert.ok(metall.includes(teil), teil);

const d = JSON.parse(lies("data/einstellungen.json")).bauplaene;
let offen = [1, 2], geld = 0;
const b = neueBauplaene();
const s = bauplanSystem({ daten: () => d, stand: () => b, zeitalter: () => 3, baum: () => 99, geldJeMinute: () => 5, geldGeben: (n) => (geld += n), zufall: () => 0.99, dungeonsOffen: () => true, skills: { suche: () => offen, bauplan: (i) => (offen = offen.filter((x) => x !== i)) } });
const r = s.dungeon(3, 1); // zufall 0.99 lag über fehlendAnteil: früher gab das Geld
assert.deepEqual([r.skills.length, r.geld, r.doppelt, geld], [2, 0, undefined, 0]);
// gerade nichts zu finden ist nicht „alles gefunden“
assert.deepEqual([s.dungeonLeer(), s.dungeonAlles(), s.dungeonVoll(1), s.dungeonVoll(2)], [true, false, true, true]);
assert.equal(b.dungeon, 2); // 3 Siege, nur 2 Pläne da: nur 2 zählen (Tester 31.12.)
offen = [3];
assert.deepEqual([s.dungeonLeer(), s.dungeonVoll(2)], [false, false]);
const voll = bauplanSystem({ daten: () => d, stand: () => ({ ...b, tech: Array(TECH_PLAENE) }), skills: { alleDa: () => true }, teile: { alleDa: () => true } });
assert.equal(voll.dungeonAlles(), true);

const ring = lies("css/look.css").match(/\/\* Gewählter Knoten[\s\S]*?@media/)[0];
assert.ok(!/#59e4ff|#eaffff/i.test(ring) && ring.includes("--wahl"));
