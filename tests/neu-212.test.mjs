// Aufruf: node tests/neu-212.test.mjs — NEW-Funktionen: abschaltbar, Ziele und Boss-Bericht stimmen.
import assert from "node:assert/strict";
const lager = {};
globalThis.localStorage = { getItem: (k) => lager[k] ?? null, setItem: (k, v) => (lager[k] = String(v)) };
const { bossRat, neuAn, neuSchalten, ziele, medaille, medailleMerken, satz, satzMerken, kartenPruefen, kartenOffen } = await import("../js/neu.js");

assert.ok(neuAn("boss"));
neuSchalten("boss", false);
assert.ok(!neuAn("boss") && neuAn("ziel"));
neuSchalten("boss", true);
assert.ok(neuAn("boss"));
assert.deepEqual(ziele(0, 0), []);
assert.equal(ziele(2, 1, true)[0].text, "Tages-Truhe bereit"); // die Truhe geht vor
assert.deepEqual(ziele(2, 1).map((z) => z.fenster), ["mech-fenster", "tech-fenster"]);
assert.match(bossRat({ leben: 25, maxLeben: 100, zeitUm: true }), /Schaden: Du brauchst mindestens 1,4-mal/);
assert.match(bossRat({ leben: 1, maxLeben: 1000 }), /Dir fehlte Leben/);
assert.match(bossRat({ leben: 60, maxLeben: 100, dauer: 20 }), /Dir fehlte Schaden/); // 20 s für 40 %: auch mit mehr Leben wäre die Zeit um
assert.match(bossRat({ leben: 30, maxLeben: 100, dauer: 10, begrenzt: true }), /Dir fehlte Schaden/); // Treffer-Grenze griff: mehr Leben hilft nicht
assert.deepEqual([medaille(5, 30), medaille(15, 30), medaille(29, 30)], [3, 2, 1]);
medailleMerken(2, 25, 30); medailleMerken(2, 8, 30); medailleMerken(2, 28, 30);
assert.equal(JSON.parse(lager["the-game-medaillen"])[2], 3);
assert.equal(satz(1), null);
satzMerken(1, [0, 12]);
assert.deepEqual(satz(1), [0, 12]);
lager["the-game-saetze"] = "kaputt";
assert.equal(satz(1), null);
kartenPruefen(5); // erster Start: nur merken, keine alten Karten
assert.ok(!kartenOffen());
assert.equal(JSON.parse(lager["the-game-karten"]).bis, 5);
kartenPruefen(3); // Zeitreise zurück: schon gesehen
assert.ok(!kartenOffen());
