// Nachtliste 22: Geschütz/Mauer senken den Überfall, Wellen wachsen mit der Evo, Stand überlebt das Speichern.
import assert from "node:assert/strict";
import { bunkerSystem } from "../js/bunker.js";
import { wellenGroesse, wehrBild, schussArt, zielWinkel, mitteBild } from "../js/oberwelt.js";
import { alsText, ausText, neuerStand } from "../js/speicher.js";
const stand = Array(12).fill(0); stand[0] = stand[3] = 1;
const sys = (wehr) => bunkerSystem({ stand: () => stand, wehr: () => wehr });
const lange = 40 * 3600;
const ohne = sys([0, 0]).ueberfall(1000, lange, 1, () => 0.99), mit = sys([0, 12]).ueberfall(1000, lange, 1, () => 0.99);
assert.ok(mit < 0 && mit > ohne);
assert.ok(sys([12, 0]).ueberfall(1000, lange, 1, () => 0.3) > 0, "Geschütz wehrt ab");
assert.ok(wellenGroesse(12) > wellenGroesse(1));
const s = neuerStand("steinzeit");
s.gemeinsam.wehr = [3, 99];
assert.deepEqual(ausText(alsText(s)).stand.gemeinsam.wehr, [3, 12]);
delete s.gemeinsam.wehr;
assert.deepEqual(ausText(alsText(s)).stand.gemeinsam.wehr, [0, 0], "alter Stand");
assert.equal(wehrBild(0), 1);
assert.equal(wehrBild(12), 12);
// Turm: dreht zur richtigen Seite, Neigung bleibt begrenzt, jede Stufe hat eine Schussart
assert.deepEqual(zielWinkel(-100, 0), { seite: -1, neigung: 0 });
assert.equal(zielWinkel(100, 900).neigung, 0.6);
assert.equal(zielWinkel(100, -900).neigung, -0.6);
assert.equal(schussArt(0), schussArt(1));
for (let i = 1; i <= 12; i++) assert.match(schussArt(i), /^(kugel|gatling|kanone|schiene|laser|plasma)(\+r)?$/);
console.log("ok");

assert.match(mitteBild(3), /mitte-z03\.webp$/);
assert.match(mitteBild(11), /mitte-z11\.webp$/);
