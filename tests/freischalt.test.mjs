// Aufruf: node tests/freischalt.test.mjs — nichts heißt oder kostet nach einem System, das noch nicht freigeschaltet ist.
import assert from "node:assert/strict";
import fs from "node:fs";
import { KNOTEN, anzeige } from "../js/forschung.js";
import { MODULE, AB, bunkerSystem } from "../js/bunker.js";
const frei = JSON.parse(fs.readFileSync(new URL("../data/einstellungen.json", import.meta.url))).freischalten;
const AB_ZA = [[/mining|bitcoin|strom/i, frei.bitcoin.zeitalter], [/trading|handels/i, frei.bitcoin.zeitalter], [/zeitreise/i, 12], [/dungeon/i, 3]];
for (let za = 1; za <= 12; za++) {
  for (let k = 0; k < KNOTEN.length; k++) {
    const a = anzeige(k, za), text = [a.name, a.text, a.dazu].join(" ");
    for (const [wort, ab] of AB_ZA) assert.ok(za >= ab || !wort.test(text), `ZA ${za}: Feld ${k} zeigt „${text}“`);
  }
  const stand = Array(12).fill(0), b = bunkerSystem({ stand: () => stand, wehr: () => [0, 0], hoechstes: () => za, kosten: () => 1, bezahlen: () => true });
  MODULE.forEach((m, i) => AB_ZA.forEach(([wort, ab]) => wort.test(m[1]) && za < ab && i !== 11 && assert.ok(!b.darf(i) && !b.kaufen(i), `ZA ${za}: ${m[1]} kaufbar`)));
}
assert.equal(anzeige(11, 12).name, "Mining");
assert.equal(AB[8], frei.bitcoin.zeitalter);
console.log("ok");
