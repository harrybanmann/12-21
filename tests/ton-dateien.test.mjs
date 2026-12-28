import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { DATEIEN, MUSIK, musikStueck } from "../js/ton.js";

test("Musik passt zur Szene", () => {
  assert.equal(musikStueck(), "kampf1");
  assert.equal(musikStueck({ zeitalter: 6 }), "kampf1");
  assert.equal(musikStueck({ zeitalter: 7 }), "kampf2");
  assert.equal(musikStueck({ zeitalter: 7, boss: true }), "boss");
  assert.equal(musikStueck({ zeitalter: 7, boss: true, bunker: true }), "bunker");
});
test("jede Tondatei ist da, alles zusammen höchstens 5 MB", () => {
  const ordner = new URL("../ton/", import.meta.url);
  for (const n of [...Object.keys(MUSIK), ...Object.values(DATEIEN).flatMap(([, ...d]) => d)]) assert.ok(existsSync(new URL(n + ".m4a", ordner)), n);
  assert.ok(readdirSync(ordner).reduce((s, f) => s + statSync(new URL(f, ordner)).size, 0) <= 5e6);
  for (const [a, von, bis] of Object.values(MUSIK)) assert.ok(a <= von && von < bis);
});
test("das Spiel lädt aus ton/", () => assert.match(readFileSync(new URL("../js/main.js", import.meta.url), "utf8"), /tonSystem\(tonEinst, "ton\/"\)/));
