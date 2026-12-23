// Aufruf: node tests/bedienung-135.test.mjs — Zahlenformat (Q69), Zeitalter-Auswahl (Q48), Block/Ausweichen raus (TASK-016).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { zahl } from "../js/format.js";
import { abwehrErstatten, zeitalterWechseln, zurueckAufAnfang } from "../js/geld.js";
import { neuerStand, pruefen } from "../js/speicher.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));

assert.deepEqual(
  [999, 1000, 1250, 125430, 999999, 1e6, 2.5e9, 3e12, 1e15, 1e18, 1e93].map(zahl),
  ["999", "1K", "1,25K", "125,43K", "1M", "1M", "2,5B", "3T", "1aa", "1ab", "1ba"],
);

const za = json("zeitalter").zeitalter || json("zeitalter"), [z1, , z3] = za;
const st = neuerStand(z3.id), s = st.seiten.gut;
s.waehrungen = { [z3.waehrung.id]: 700 };
s.kampf = { index: 0, rate: 9, raten: { normal: 2 }, stufe: 40, welle: 1 };
zeitalterWechseln(s, z3, z1, true); // zurück zum Farmen: Level 99, der Boss wartet
assert.deepEqual([s.zeitalter, s.kampf.stufe, s.kampf.bossWartet, s.waehrungen[z1.waehrung.id]], [z1.id, 99, true, 700]);
assert.equal(pruefen(st), null); // Speichern und Laden behält den anderen Stand
s.kampf.stufe = 90;
zeitalterWechseln(s, z1, z3, false);
assert.deepEqual([s.kampf.stufe, s.kampf.rate, s.waehrungen[z3.waehrung.id], s.zaKampf[1].stufe], [40, 9, 700, 90]);
zurueckAufAnfang(s, z3.waehrung.id, z1);
assert.equal(s.zaKampf, undefined);

// Ausgegebenes Geld kommt genau einmal zurück.
s.upgrades.block = 2;
s.upgrades.ausweichen = 1;
for (let i = 0; i < 2; i++) abwehrErstatten(s, z1.waehrung.id);
assert.equal(s.waehrungen[z1.waehrung.id], 700 + 200 + 250 + 200);
assert.ok(!json("upgrades").some((u) => ["block", "ausweichen"].includes(u.wirkung)));
console.log("ok");
