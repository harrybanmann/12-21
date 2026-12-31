// Alle Ausbau-Leitern haben 12 Stufen (31.12.2026); alte Stände werden genau einmal umgerechnet.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const ablage = new Map();
globalThis.localStorage = { getItem: (k) => ablage.get(k) ?? null, setItem: (k, v) => ablage.set(k, String(v)), removeItem: (k) => ablage.delete(k) };
const s = await import("../js/speicher.js");
const json = (p) => JSON.parse(readFileSync(new URL("../" + p, import.meta.url)));
for (const u of json("data/upgrades.json")) assert.equal(u.maxStufe, 12, u.id);
const farm = json("data/farm.json").farm;
assert.equal(farm.rechner.length, 12);
assert.equal(farm.energie.length, 12);
assert.equal(farm.teilKosten.maxStufe, 12);
const schild = json("data/einstellungen.json").schild;
assert.deepEqual([schild.anteile.length, schild.preise.length, schild.abZeitalter.length], [12, 12, 12]);

const alt = s.neuerStand("steinzeit");
alt.version = 22;
alt.gemeinsam.schild = 11;
Object.assign(alt.seiten.gut.upgrades, { faustkeil: 1, sammler: 3, keule: 10, fell: 15, tempo: 120 });
alt.seiten.gut.farm = { rechner: { laptop: 2 }, teile: { netzteil: 16, kuehlung: 1, internet: 20, regale: 16 }, strom: 2, letzter: 0 };
const neu = s.ausText(JSON.stringify(alt)).stand;
const soll = { faustkeil: 2, sammler: 4, keule: 12, fell: 18, tempo: 144 };
for (const [k, v] of Object.entries(soll)) assert.equal(neu.seiten.gut.upgrades[k], v, k);
assert.deepEqual(neu.seiten.gut.farm.teile, { netzteil: 12, kuehlung: 1, internet: 12, regale: 10 });
assert.equal(neu.seiten.gut.farm.strom, 7);
assert.equal(neu.gemeinsam.schild, 12);
const nochmal = s.ausText(s.alsText(neu)).stand; // zweites Laden ändert nichts
assert.deepEqual(nochmal.seiten.gut.upgrades, neu.seiten.gut.upgrades);
assert.deepEqual(nochmal.seiten.gut.farm.teile, neu.seiten.gut.farm.teile);
assert.equal(nochmal.seiten.gut.farm.strom, 7);
// neuer Stand: 5 Stufen bleiben 5, Schild 11 bleibt 11
const frisch = s.neuerStand("steinzeit");
frisch.seiten.gut.upgrades.keule = 5;
frisch.gemeinsam.schild = 11;
const f = s.ausText(s.alsText(frisch)).stand;
assert.equal(f.seiten.gut.upgrades.keule, 5);
assert.equal(f.gemeinsam.schild, 11);
console.log("zwoelf ok");
