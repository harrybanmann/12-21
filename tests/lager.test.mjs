// Raketen-Lager: bei Werkstatt 0 so viele Schüsse wie früher, bei 12 höchstens alle 12 Sekunden (Rest wird Schaden); Stufe wird gespeichert.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { faehigkeitenSystem, raketenPruefen } from "../js/faehigkeiten.js";
const daten = JSON.parse(readFileSync(new URL("../data/faehigkeiten.json", import.meta.url)));
const selten = JSON.parse(readFileSync(new URL("../data/waffen.json", import.meta.url))).seltenheiten;
const system = (seite) => faehigkeitenSystem({ daten: () => daten, seltenheiten: () => selten, seite: () => seite, level: () => 1, angriffPlaetze: () => 0, bezahlen: () => true, grundSchaden: () => 1, werkstattKosten: (n) => n, hoechstes: () => 12 });
const lauf = (werkstatt) => {
  const seite = { faehigkeiten: { punkte: 0, sammlung: [], ausgeruestet: [] } }, f = system(seite);
  f.raketen().stufe[0] = 0;
  f.raketen().an = [0];
  for (let i = 0; i < werkstatt; i++) assert.ok(f.werkstattKaufen());
  let n = 0;
  const kampf = { ziele: () => [{ leben: 1e6 }], treffen: () => n++, heilen() {}, zeigen() {} };
  for (let t = 0; t < 3600; t += 0.5) f.schritt(0.5, kampf);
  return { n, f, seite };
};
const a = lauf(0), b = lauf(12);
// Harry 01.01. abends: höchstens 1 Minute je Rakete (ohne Werkstatt 60 s, mit Werkstatt 12 44 s); dazu das volle Lager vom Start
assert.ok(Math.abs(a.n - (1 + 3600 / 59.84)) <= 2, "Werkstatt 0: " + a.n);
assert.ok(Math.abs(b.n - (3 + 3600 / 44)) <= 2, "Werkstatt 12: " + b.n);
assert.equal(b.f.werkstatt().plaetze, 3);
assert.equal(raketenPruefen(JSON.parse(JSON.stringify(b.seite.faehigkeiten.raketen || b.f.raketen()))).werkstatt, 12);
b.f.lagerFuellen();
assert.equal(b.f.rest(0).vorrat, 3);
// Offline füllt sich das Lager bis oben, nicht weiter; der Tech-Knoten macht es größer
Object.assign(b.f.raketen(), { vorrat: { 0: 0 }, bau: {} });
assert.equal(b.f.nachholen(100), 2);
assert.equal(b.f.nachholen(8 * 3600), 1);
assert.equal(b.f.rest(0).vorrat, 3);
assert.equal(b.f.nachholen(8 * 3600), 0);
console.log("ok");
