import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KLAENGE, klang, platz, GEGNER } from "../js/ton-kampf.js";
import { TOENE } from "../js/ton.js";

test("alle Mech-Waffen und Schussarten haben einen Klang", () => {
  for (const n of Object.keys(TOENE).filter((x) => /^(schuss|waffe\d+)$/.test(x))) assert.ok(KLAENGE[n], n);
  for (const a of "schuss laser strahl blitz rail bolzen plasma magma kugel granate stein rakete torpedo harpune stachel gift brand cluster saege lenk bombe ring disk kristall frost void".split(" "))
    for (const w of ["gegner", "boss1", "boss12"]) assert.ok(klang(w + "-schuss-" + a), w + a);
  assert.ok(klang("zerstoerer-schuss"));
});
test("unbekannte Namen: kein Klang, kein Fehler", () => {
  for (const n of ["gibtsnicht", "gegner-schuss-quatsch", "gegner-schuss", "toString", "constructor"]) assert.equal(klang(n), null, n);
});
test("höchstens 8 Töne, 3 von Gegnern, der leiseste weicht", () => {
  const g = (laut) => ({ laut, gegner: true }), m = (laut) => ({ laut, gegner: false });
  assert.equal(platz([g(1), g(1)], 0.5, true), null);
  const leise = g(0.2);
  assert.equal(platz([g(1), leise, g(1)], 0.5, true), leise);
  assert.equal(platz([g(1), g(1), g(1)], 0.5, true), false);
  assert.equal(platz([g(1), g(1), g(1)], 0.5, false), null);
  assert.equal(platz(Array.from({ length: 8 }, () => m(1)), 0.5, false), false);
  assert.ok(GEGNER.test("boss4-schuss-saege") && GEGNER.test("elite-treffer") && !GEGNER.test("boss-tod"));
});
test("jede Ton-Gruppe der Rezepte liegt in kampf.json", () => {
  const wo = JSON.parse(readFileSync(new URL("../ton/kampf.json", import.meta.url), "utf8"));
  const arten = "schuss laser strahl blitz rail bolzen plasma magma kugel granate stein rakete torpedo harpune stachel gift brand cluster saege lenk bombe ring disk kristall frost void".split(" ");
  for (const r of [...Object.values(KLAENGE), ...arten.map((a) => klang("gegner-schuss-" + a))]) for (const [g] of r.slice(2)) assert.ok(wo[g]?.length, g);
});
