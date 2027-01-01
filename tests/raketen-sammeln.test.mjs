// „Sammeln“: Raketen füllen das Lager und feuern erst auf Elite, Turm-Wächter und Boss.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { faehigkeitenSystem, raketenPruefen } from "../js/faehigkeiten.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const daten = json("faehigkeiten"), seite = { faehigkeiten: { punkte: 0, sammlung: [], ausgeruestet: [] } };
const f = faehigkeitenSystem({ daten: () => daten, seltenheiten: () => json("waffen").seltenheiten, seite: () => seite, level: () => 1, angriffPlaetze: () => 0, bezahlen: () => true, grundSchaden: () => 100, flug: 0, hoechstes: () => 12 });
let schuss = 0;
const kampf = (typ) => ({ ziele: () => [{ typ, leben: 1e9 }], zeigen: () => schuss++, treffen() {}, heilen() {}, voll: () => false });
f.sammelnSchalten();
for (let i = 0; i < 20; i++) f.schritt(1, kampf("normal"));
assert.equal(schuss, 0);
f.schritt(1, kampf("elite"));
assert.equal(schuss, 1);
assert.equal(raketenPruefen(f.raketen()).sammeln, true);
console.log("ok sammeln");
