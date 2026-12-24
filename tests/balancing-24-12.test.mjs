// Aufruf: node tests/balancing-24-12.test.mjs — Grenzen mit Geld zurück, Evo 11 doppelt, Bunker-Zusatz.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ueberErstatten } from "../js/geld.js";
import { bunkerSystem } from "../js/bunker.js";

const liste = JSON.parse(readFileSync(new URL("../data/upgrades.json", import.meta.url)));
assert.deepEqual(Object.fromEntries(liste.filter((u) => u.grenze).map((u) => [u.id, u.grenze])), { tempo: 20, krit: 30, raub: 40 });
const t = liste.find((u) => u.id === "tempo"), preis = (s) => Math.ceil(t.grundKosten * Math.pow(t.kostenFaktor, s));
const seite = { upgrades: { tempo: 22, krit: 5 }, waehrungen: { a: 1 } };
ueberErstatten(seite, "a", liste);
ueberErstatten(seite, "a", liste); // nur einmal
assert.equal(seite.waehrungen.a, 1 + preis(20) + preis(21));
assert.deepEqual(seite.upgrades, { tempo: 20, krit: 5 });
const stufen = Array(12).fill(0);
stufen[2] = 12;
const b = bunkerSystem({ stand: () => stufen });
assert.ok(Math.abs(b.offlinePlus() - 0.06) < 1e-9 && b.bossPlus() === 0);
