// Reihenfolge von „Auto-Kauf“: billigstes zuerst nach Preis × Gewicht, nicht ausgerüstete Raketen erst, wenn alles andere voll ist
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
const naechster = Function(main.match(/const naechsterKauf = [\s\S]*?\n}\);/)[0] + "return naechsterKauf")();
const x = (jetzt, gewicht = 1, spaet = false) => ({ jetzt, gewicht, spaet });
const a = x(50), b = x(20), lager = x(1, 2, true), voll = x(Infinity);
assert.equal(naechster([a, lager, b, voll]), b);
assert.equal(naechster([voll, lager]), lager);
assert.equal(naechster([lager, a]), a);
assert.equal(naechster([voll, voll]).jetzt, Infinity);
assert.ok(!(naechster([])?.jetzt <= 5));

// Neuer Spieler (Tester 28.12.): Die Rakete kostet je Level 150 und bekam alles Geld, die Waffe blieb auf Stufe 1
const { gewicht, rakete } = Function(main.match(/const KAUF_GEWICHT = .*/)[0] + "return { gewicht: KAUF_GEWICHT, rakete: RAKETE_GEWICHT }")();
const upgrades = JSON.parse(readFileSync(new URL("../data/upgrades.json", import.meta.url), "utf8"));
for (const w of Object.keys(gewicht)) assert.ok(JSON.stringify(upgrades).includes(`"wirkung":"${w}"`), "Wirkung gibt es: " + w);
const waffe = { ...x(150, gewicht.schaden), n: 0 }, ausdauer = { ...x(150, gewicht.leben), n: 0 }, spreng = { ...x(150, rakete), n: 0 };
for (let i = 0; i < 6; i++) {
  const k = naechster([spreng, ausdauer, waffe]);
  k.n++;
  if (k !== spreng) k.jetzt *= 1.395; // wie die Waffe: 150, 209, 292, 407
}
assert.deepEqual([waffe.n, ausdauer.n, spreng.n], [3, 3, 0]);
console.log("kauf-reihenfolge ok");
