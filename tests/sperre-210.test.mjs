import assert from "node:assert/strict";
import { forschungSystem, forschungPruefen, neueForschung, KNOTEN } from "../js/forschung.js";
let st = neueForschung(), za = 3;
const f = forschungSystem({ stand: () => st, hoechstes: () => za, hatPlan: () => true, kosten: () => 1, guthaben: () => 0, bezahlen: () => true });
st.stufen[0] = KNOTEN.map((k) => (k.ab > za ? 0 : 12));
assert.equal(f.baum(), 1); // verdeckte Knoten halten den nächsten Baum nicht auf
za = 12;
assert.equal(f.baum(), 1); // geht nicht wieder zu
st = forschungPruefen(JSON.parse(JSON.stringify(st)));
assert.equal(f.baum(), 1);
console.log("ok");

// Verdeckte Knoten: unsichtbar, ohne Bauplan-Suche, Kette läuft an ihnen vorbei; später in fertigen Bäumen ohne Bauplan kaufbar
{
  const { techSuche } = await import("../js/bauplaene.js");
  const alle = []; for (let i = 0; i < 20; i++) alle.push(...techSuche(alle, 0, 1));
  assert.deepEqual([5, 9, 10, 11].filter((k) => alle.includes("0-" + k)), []);
  assert.ok(alle.includes("0-8")); // Bunker hängt jetzt an Feuerrate
  let z = 1;
  const s = neueForschung(), g = forschungSystem({ stand: () => s, hoechstes: () => z, hatPlan: () => false, kosten: () => 1, guthaben: () => 99, bezahlen: () => true });
  s.stufen[0] = KNOTEN.map((k) => (k.ab ? 0 : 12)); s.za = 12; g.baum();
  assert.ok(!g.sichtbar(0, 11));
  z = 12;
  assert.ok(g.sichtbar(0, 11) && g.kaufbar(0, 10, 1) === 1);
}
