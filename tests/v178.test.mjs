import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bauplanSystem, neueBauplaene } from "../js/bauplaene.js";
import { farmSystem } from "../js/farm.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));

// Dungeon-Liste verspricht nur Baupläne, die es noch gibt
const d = json("einstellungen").bauplaene, b = neueBauplaene();
let offen = [1];
const p = bauplanSystem({ daten: () => d, stand: () => b, zeitalter: () => 12, baum: () => 12, geldJeMinute: () => 5, geldGeben() {}, skills: { suche: () => offen, bauplan() {} } });
assert.equal(p.dungeonNurGeld(1), false);
offen = [];
assert.equal(p.dungeonNurGeld(1), true);
offen = [1];
p.dungeon(d.dungeonJeTag, 1);
assert.equal(p.dungeonNurGeld(1), true); // heute genug
assert.equal(p.dungeonNurGeld(2), false);

// Alle 21 Mio. ₿ verteilt: kein Ertrag und keine Stromkosten
let geld = 1e9, btc = 21e6, jetzt = 0;
const s = { trading: { kurse: {}, positionen: [], letzter: 0, dividendeLetzter: 0 }, farm: { rechner: {}, teile: {}, strom: 0, letzter: 0 }, btcMarkt: { faktor: 1, crashBis: 0, vorCrash: 1, letzter: 0 }, btc: { menge: 0 } };
const f = farmSystem({ daten: () => json("farm"), seite: () => s, zeitalterNummer: () => 12, tech: () => 0, jetzt: () => jetzt, guthaben: () => geld, btcOffen: () => true, bezahlen: (n) => ((geld -= n), true), gutschreiben() {}, meldung() {}, btcVerteilt: () => btc, maxBtc: () => 21e6, btcGeben() {}, eventStunden: () => 0 });
s.farm.rechner[json("farm").farm.rechner[0].id] = 1;
f.schritt(1000);
const vorher = geld;
f.schritt(3601000);
assert.equal(f.allesVerteilt(), true);
assert.equal(geld, vorher);
const erster = f.rechnerListe()[0];
assert.match(f.rechnerKaufen(erster), /21 Mio/); // Kauf brächte nichts und kostet darum nichts
assert.match(f.energieKaufen(1), /21 Mio/);
assert.equal(geld, vorher);
btc = 0;
f.schritt(7201000);
assert.ok(geld < vorher);
console.log("ok");
