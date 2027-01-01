// Fusion: beide Raketen angelegt → eine neue Rakete mit 2 Stück, zusammen 15 % mehr Schaden je Zeit als die zwei einzeln.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { faehigkeitenSystem } from "../js/faehigkeiten.js";
const daten = JSON.parse(readFileSync(new URL("../data/faehigkeiten.json", import.meta.url)));
const selten = JSON.parse(readFileSync(new URL("../data/waffen.json", import.meta.url))).seltenheiten;
assert.equal(daten.fusion.flatMap((f) => f.paar).sort((a, b) => a - b).join(), "0,1,2,3,4,5,6,7,8,9,10,11");
for (const f of daten.fusion) {
  const einzeln = f.paar.reduce((x, i) => x + daten.aktiv[i].wert / daten.aktiv[i].abklingen, 0);
  if (f.paar[0] === 8) continue; // Schutzschirm: Reparatur macht keinen Schaden, laut Tabelle 0,5
  assert.ok(Math.abs((2 * f.wert) / f.abklingen / einzeln - 1.15) < 0.04, f.name + " " + ((2 * f.wert) / f.abklingen / einzeln).toFixed(2));
}
const seite = { faehigkeiten: { punkte: 0, sammlung: [], ausgeruestet: [] } };
const f = faehigkeitenSystem({ flug: 0, daten: () => daten, seltenheiten: () => selten, seite: () => seite, level: () => 1, angriffPlaetze: () => 1, bezahlen: () => true, grundSchaden: () => 100 });
for (const i of [0, 2]) f.raketen().stufe[i] = 0;
f.raketen().an = [0, 2];
assert.deepEqual(f.feuernd(), [0]);
assert.equal(f.fusion(2).name, "Napalm-Rakete");
const ziele = [{ leben: 1e6 }, { leben: 1e6 }], schaden = [0, 0];
const kampf = { ziele: () => ziele, treffen: (m, _, g) => (schaden[ziele.indexOf(g)] += m), heilen() {}, zeigen() {} };
for (let t = 0; t < 5; t += 0.5) f.schritt(0.5, kampf);
assert.deepEqual(schaden.map(Math.round), [117, 59]); // 2 Stück × 400 × 44/300, Nachbar halb, alles als Brand
f.raketen().an = [0];
assert.equal(f.fusion(0), null);
console.log("ok");
