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

// Nachtliste 3: alle 12 Felder ab Zeitalter 1; in früher fertigen Bäumen sind die 4 neuen ohne Bauplan kaufbar
{
  const { techSuche } = await import("../js/bauplaene.js");
  const alle = []; for (let i = 0; i < 20; i++) alle.push(...techSuche(alle, 0, 1));
  assert.equal(alle.length, 11); // FRAGE-181: Zeitreise erst ab Zeitalter 12
  const s = neueForschung(), g = forschungSystem({ stand: () => s, hoechstes: () => 2, hatPlan: () => false, kosten: () => 1, guthaben: () => 99, bezahlen: () => true });
  s.stufen[0] = KNOTEN.map((k) => (k.neu ? 0 : 12)); s.za = 2; s.frei = 1;
  assert.ok([5, 9, 10, 11].some((k) => g.kaufbar(0, k, 1) === 1));
}
// Alter Stand ohne „frei“: ein bis auf die 4 neuen Felder fertiger Baum 1 bleibt fertig
{
  const roh = neueForschung();
  roh.stufen[0] = KNOTEN.map((k) => (k.neu ? 0 : 12));
  delete roh.frei;
  const s = forschungPruefen(roh), g = forschungSystem({ stand: () => s, hoechstes: () => 2, hatPlan: () => true, kosten: () => 1, guthaben: () => 0, bezahlen: () => true });
  assert.equal(g.baum(), 1);
}
