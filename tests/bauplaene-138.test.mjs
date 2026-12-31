// Aufruf: node tests/bauplaene-138.test.mjs — Baupläne für Mech und Tech-Baum, alte Spielstände (TASK-202).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bauplaenePruefen, bauplanSystem, neueBauplaene, techSuche, TECH_PLAENE } from "../js/bauplaene.js";
import { bauteilSystem, neuerMech } from "../js/bauteile.js";
import { forschungSystem, neueForschung } from "../js/forschung.js";
import { neuerStand, pruefen } from "../js/speicher.js";
const d = JSON.parse(readFileSync(new URL("../data/einstellungen.json", import.meta.url))).bauplaene;
d.dungeonGeldJeTag = 48; // prüft die Geld-Stufe nach der Tagesgrenze; im Spiel steht sie seit 30.12. auf 0
let b = neueBauplaene(), za = 1, baum = 0, geld = 0;
const s = bauplanSystem({ daten: () => d, stand: () => b, zeitalter: () => za, baum: () => baum, geldJeMinute: () => 5, geldGeben: (n) => (geld += n), skills: { suche: () => [], bauplan() {} } });

// Mech: Startpaket, Level erst wenn geschafft, Boss = nächstes Zeitalter, zusammen 144; Wiederholen bringt nichts
const mech = (z, w) => (s.mechSchritt(z, w), b.mech);
assert.deepEqual([mech(1, 1), mech(1, 10), mech(1, 11), mech(1, 60), mech(1, 61), mech(1, 90), mech(1, 91), mech(1, 100), mech(2, 1)], [6, 6, 7, 11, 12, 14, 15, 15, 18]);
assert.equal(mech(1, 100), 18);
assert.equal(s.fundort(6), "Zeitalter 1, Level 10");
assert.equal(s.fundort(14), "Zeitalter 1, Level 90");
assert.equal(s.fundort(15), "Boss von Zeitalter 1");
assert.equal(s.fundort(18), "Zeitalter 2, Level 10");
for (let z = 2; z <= 12; z++) assert.ok(mech(z, 61) >= 12 * z, "Evo " + z + " ist nach Level 60 komplett");
assert.equal(mech(13, 1), 144);

// Tech: nur der offene Baum in erreichten Zeitaltern, nie blockiert, am Ende alle, danach nur Geld
za = 1;
for (let i = 0; i < 300; i++) s.belohnung(1);
assert.equal(s.tech(), 12);
assert.ok(b.tech.every((x) => x.startsWith("0-")));
baum = 1; // Baum 1 fertig, aber Zeitalter 2 noch nicht erreicht
s.belohnung(50);
assert.equal(s.tech(), 12);
za = 12;
for (let i = 0; i < 300; i++) s.belohnung(1);
assert.equal(s.tech(), 24);
for (baum = 2; baum < 12; baum++) for (let i = 0; i < 300; i++) s.belohnung(1);
assert.equal(s.tech(), TECH_PLAENE); // jedes Feld braucht seinen Plan
geld = 0;
assert.deepEqual(s.boss(2), { neu: [], skills: [], teile: [], geld: 20, doppelt: true });
assert.equal(geld, 20); // je Boss 1 Tech und 1 Fähigkeit

// Menge: nach Zeit, höchstens 60 Sekunden je Sieg; Dungeons 12 am Tag, dann 48-mal Geld
b = neueBauplaene();
baum = 0;
const zahl = (r) => r.neu.length + r.geld / 5;
let n = 0;
for (let i = 0; i < 40000; i++) n += zahl(s.sieg(6, 1));
assert.ok(Math.abs(n / ((40000 * 6) / 3600) / d.jeStunde - 1) < 0.25, "Funde je Stunde " + n / ((40000 * 6) / 3600));
const off = zahl(s.offline(12 * 3600, 1));
assert.ok(Math.abs(off - 12 * d.jeStunde) < 1e-9);
b = neueBauplaene();
baum = 12;
s.dungeon(3, 5);
assert.equal(b.dungeon, 0); // ohne Fund zählt kein Sieg
Object.assign(b, { tag: 5, dungeon: 12 });
assert.equal(s.dungeon(70, 5).geld, 240); // Tageslimit voll: Geld-Stufe (im Spiel 0)
assert.deepEqual([s.dungeonLeer(), s.dungeonVoll(5), s.dungeonVoll(6)], [true, true, true]);
baum = 0;
s.dungeon(1, 6);
assert.equal(b.dungeon, 1);
s.dungeon(1, 5); // Uhr zurückgestellt
assert.equal(b.dungeon, 2);

// Mech bauen nur mit Bauplan; in Evo 1 wirkt ein Teil ohne Bauplan nicht, später bleibt die alte Wirkung
let plaene = 6;
const m = neuerMech(), t = bauteilSystem({ stand: () => m, guthaben: () => 1e30, bezahlen: () => true, rabatt: () => 0, plaene: () => plaene });
assert.equal(t.wert(6), 0);
assert.ok(t.wert(5) > 0);
assert.equal(t.bauen(6, 12).gebaut, 0);
assert.deepEqual(t.bauen(null, 12), { gebaut: 66, evo: 0 });
plaene = 12;
assert.deepEqual(t.bauen(null, 12), { gebaut: 66, evo: 2 });
assert.ok(t.wert(6) > 0);
assert.equal(t.baubar(), 0);
assert.equal(t.plan(null, 12).length, 0);

// Tech: Bauplan schaltet frei, Geld levelt
let kasse = 10000; // 12 Stufen mit Verdopplung: 4095
const f = neueForschung(), da = new Set(["0-0"]), fo = forschungSystem({ stand: () => f, hatPlan: (z, k) => da.has(z + "-" + k), kosten: () => 1, guthaben: () => kasse, bezahlen: (n) => kasse >= n && ((kasse -= n), true) });
assert.equal(fo.forschen(0, 0, 12), 12);
assert.equal(fo.forschen(0, 1, 12), 0);
assert.equal(fo.moeglich(), 0);
da.add("0-1");
assert.equal(fo.forschen(0, 1, 12), 12);

// Alte Stände
const alt = (evo, lv, zeit, stufen, durch) => {
  const x = neuerStand("steinzeit");
  delete x.gemeinsam.bauplaene;
  Object.assign(x.gemeinsam.mech, { evo, lv: Array(12).fill(lv) });
  x.gemeinsam.forschung.za = zeit;
  for (const [z, k, w] of stufen) x.gemeinsam.forschung.stufen[z][k] = w;
  x.gemeinsam.perma.durchlaeufe = durch;
  const mechVorher = structuredClone(x.gemeinsam.mech), forschungVorher = structuredClone(x.gemeinsam.forschung);
  assert.equal(pruefen(x), null);
  assert.deepEqual([x.gemeinsam.mech, x.gemeinsam.forschung], [mechVorher, forschungVorher]);
  const einmal = JSON.stringify(x.gemeinsam.bauplaene);
  assert.equal(pruefen(x), null);
  assert.equal(JSON.stringify(x.gemeinsam.bauplaene), einmal); // zweimal laden ändert nichts
  return x.gemeinsam.bauplaene;
};
assert.deepEqual(alt(1, 3, 1, [], 0), { ...neueBauplaene(), mech: 12 });
const mitte = alt(5, 4, 5, [[0, 0, 12], [0, 2, 3], [4, 0, 1]], 0);
assert.equal(mitte.mech, 60);
assert.ok(mitte.tech.includes("0-2") && mitte.tech.includes("4-0"));
assert.equal(mitte.tech.length, 3 + 4);
assert.equal(alt(12, 12, 12, [], 3).tech.length, 1 + 12);
assert.deepEqual(pruefen(neuerStand("steinzeit")), null);
assert.deepEqual(bauplaenePruefen({ mech: 999, tech: ["0-8", "99-1", "x", "1-0"] }, neuerMech(), neueForschung(), 0), { mech: 144, tech: ["0-0", "0-8", "1-0"], skill: 0, nachholen: 0, tag: 0, dungeon: 0 });
assert.ok(techSuche([], 0).length === 1);
console.log("ok");
