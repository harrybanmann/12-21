// Aufruf: node tests/start-140.test.mjs — Einführung, Statistik, Ton-Werte, Neuigkeiten (TASK-201 Paket 6).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { neuerStand, pruefen } from "../js/speicher.js";
import { TOENE, lautstaerke, tonWerte } from "../js/ton.js";
import { mechLevel } from "../js/statistik.js";

// Neuer Stand: Geschichte steht an und bleibt nach dem Laden stehen
const neu = neuerStand("steinzeit"), kopie = JSON.parse(JSON.stringify(neu));
assert.equal(pruefen(kopie), null);
assert.equal(kopie.gemeinsam.einfuehrung, 0);
assert.deepEqual(kopie.gemeinsam.statistik, neu.gemeinsam.statistik);
assert.equal(kopie.gemeinsam.syndikat.clanId, null);

// Alter Stand: keine Einführung, bekannte Werte eingetragen, zweites Laden ändert nichts
const alt = neuerStand("steinzeit");
for (const k of ["einfuehrung", "statistik", "syndikat"]) delete alt.gemeinsam[k];
alt.gemeinsam.perma.durchlaeufe = 2;
alt.gemeinsam.forschung.za = 4;
alt.seiten.gut.btc.menge = 0.5;
alt.seiten.gut.dungeons.stufe = { steinzeit: 3, bronze: 1 };
assert.equal(pruefen(alt), null);
assert.equal(alt.gemeinsam.einfuehrung, 4);
assert.deepEqual([alt.gemeinsam.statistik.bosse, alt.gemeinsam.statistik.dungeons, alt.gemeinsam.statistik.krit, alt.gemeinsam.statistik.btc], [27, 2, 0, 0.5]);
Object.assign(alt.gemeinsam.statistik, { gegner: 12, krit: 3.5, bossZeit: 9.2 });
alt.gemeinsam.syndikat.clanId = "x";
const wieder = JSON.parse(JSON.stringify(alt));
assert.equal(pruefen(wieder), null);
assert.deepEqual(wieder.gemeinsam, JSON.parse(JSON.stringify(alt.gemeinsam)));
assert.equal(mechLevel({ evo: 2, lv: [3, ...Array(11).fill(1)] }), 134);

// Regler begrenzt, Stumm geht vor
assert.deepEqual(tonWerte({ fx: 500, musik: "x", aus: 1 }), { fx: 100, musik: 25, fxAus: false, musikAus: false, aus: false, vibration: true });
assert.deepEqual(lautstaerke(tonWerte({ aus: true })), { fx: 0, musik: 0 });
assert.deepEqual(lautstaerke(tonWerte({ fx: 40, musikAus: true })), { fx: 0.4, musik: 0 });
for (const [name, [abstand, ...noten]] of Object.entries(TOENE)) assert.ok(abstand > 0 && noten.every((n) => n.length === 6 && n[1] > 0 && n[2] > 0 && n[3] > 0), name);

// Neueste Meldung gehört zur Version, die geladen wird
const version = +readFileSync(new URL("../index.html", import.meta.url), "utf8").match(/main\.js\?v=(\d+)/)[1];
assert.ok(JSON.parse(readFileSync(new URL("../data/neuigkeiten.json", import.meta.url)))[0].version <= version);
console.log("ok");
