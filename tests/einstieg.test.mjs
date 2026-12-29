// Aufruf: node tests/einstieg.test.mjs — geführter Einstieg: Reihenfolge, Abhaken, Neustart, alte Stände
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { abhaken, dran, einstiegPruefen, kastenOrt, neuerEinstieg, vonVorn, zeigen } from "../js/einstieg.js";
import { neuerStand, pruefen } from "../js/speicher.js";
const w = { waffe: 0, truhe: 0, geld: false, voll: false };
const liste = [
  { id: "waffe", stand: () => w.waffe, bereit: () => w.geld },
  { id: "truhe", stand: () => w.truhe, bereit: () => w.voll },
  { id: "zeit", bereit: () => true },
];
let e = neuerEinstieg();
assert.equal(dran(liste.slice(0, 2), e), null); // nichts dran: kein Hinweis
w.voll = true;
assert.equal(dran(liste, e).id, "truhe");
w.geld = true;
assert.equal(dran(liste, e, "truhe").id, "truhe"); // springt nicht mitten im Schritt
assert.equal(dran(liste, e).id, "waffe");
assert.ok(!abhaken(liste, e));
w.waffe = 3;
assert.ok(abhaken(liste, e) && !abhaken(liste, e));
assert.deepEqual(e.fertig, ["waffe"]);
w.waffe = 0; // einmal erledigt bleibt erledigt
assert.equal(dran(liste, e).id, "truhe");
// Neustart im Menü: Was man schon hat, zählt nicht
w.waffe = 7;
e = vonVorn(liste);
assert.ok(!abhaken(liste, e));
assert.equal(dran(liste, e).id, "waffe");
w.waffe = 8;
assert.ok(abhaken(liste, e));
// Kasten nie auf dem Ziel und nie aus dem Bild
for (const top of [0, 50, 300, 420, 700, 760]) {
  const r = { top, height: 44, bottom: top + 44 }, k = kastenOrt(r, 812, 90);
  assert.ok(k >= 0 && k + 90 <= 812 && (k + 90 <= r.top || k >= r.bottom), String(top));
}
// Ziel im Fenster: Kasten neben dem Fenster, sonst neben dem Knopf
const knopf = { top: 500, height: 44, bottom: 544 };
assert.equal(kastenOrt(knopf, 812, 90, { top: 200, bottom: 600 }), 98);
assert.equal(kastenOrt(knopf, 812, 90, { top: 80, bottom: 600 }), 612);
assert.equal(kastenOrt(knopf, 812, 90, { top: 40, bottom: 790 }), kastenOrt(knopf, 812, 90));
assert.equal(kastenOrt({ top: 466, height: 60, bottom: 526 }, 390, 90), 288); // Ziel unter dem Bildrand: Kasten bleibt sichtbar
// Ziel in der unteren Leiste, Kommandozentrale offen: Kasten sitzt auf der Bühne, die Kachel-Reihen darunter bleiben frei (Tester 29.12.2026)
assert.equal(kastenOrt({ top: 700, height: 52, bottom: 752 }, 760, 90, { top: 430, bottom: 760 }), 328);
assert.match(readFileSync(new URL("../js/einstieg.js", import.meta.url), "utf8"), /feldVon\(ziel\)\?\.getBoundingClientRect\(\) \?\? unterBuehne\(ziel\)/);
// Kein Ziel (anderes Fenster offen): Kasten weg, kein Fehler im Takt
for (const z of [null, undefined, false]) {
  const k = { hidden: false };
  zeigen(k, z);
  assert.equal(k.hidden, true);
}
// Kaputte Werte im Spielstand
assert.deepEqual(einstiegPruefen({ fertig: ["a", "a", 3, null], basis: { a: 2, b: "x" } }), { fertig: ["a"], basis: { a: 2 } });
for (const x of [undefined, null, 5, "x", { fertig: 1, basis: 2 }]) assert.deepEqual(einstiegPruefen(x), { fertig: [], basis: {} });
// Neuer Stand startet mit der Geschichte, ein alter ohne das Fach zeigt nichts
assert.equal(neuerStand("steinzeit").gemeinsam.einfuehrung, 0);
const alt = JSON.parse(readFileSync(new URL("./staende/v174.json", import.meta.url), "utf8"));
delete alt.gemeinsam.einfuehrung;
assert.equal((pruefen(alt) || alt).gemeinsam.einfuehrung, 4);
assert.deepEqual(alt.gemeinsam.einstieg, { fertig: [], basis: {} });
// Jeder Schritt in main.js hat einen eigenen Namen und einen Text
const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8"), block = main.slice(main.indexOf("const EINSTIEG = ["), main.indexOf("let hinweisAb = 0;"));
const ids = [...block.matchAll(/(?:id: |einstiegUpgrade\()"([a-z]+)"/g)].map((m) => m[1]);
assert.deepEqual(ids, ["waffe", "ausdauer", "bauteil", "rakete", "zurueck", "truhe", "boss", "zeitalter", "dungeons", "energie"]);
