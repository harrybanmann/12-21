// Harry 01.01.2027: Der Punkt zeigt den ganzen Weg bis zur Neuigkeit oder Belohnung und geht danach weg.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const q = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
const bau = q.match(/const menuePunkte = (\(\) => \{[\s\S]*?\n\});/)[1];
const punkte = (gesehen, tag, mehr = {}) => {
  const an = {}, knopf = (id) => ({ classList: { toggle: (_, w) => (an[id] = w) }, querySelector: () => knopf("reiter") });
  const w = { stand: { gemeinsam: { einstellungen: { gesehen }, login: {}, einfuehrung: 1 } }, NEUSTE: () => 5, testModus: false, raffer: false, loginTag: () => tag, tagHeute: () => 1, $: knopf, ...mehr };
  new Function(...Object.keys(w), "return " + bau)(...Object.values(w))();
  return ["menue-knopf", "reiter", "neuigkeiten-knopf", "login-knopf"].map((id) => +an[id]).join("");
};
assert.equal(punkte(4, 0), "1110", "Neuigkeit: Zahnrad, Reiter, Kachel");
assert.equal(punkte(undefined, 3), "1111");
assert.equal(punkte(5, 3), "1101", "Belohnung der 12-Tage-Serie");
assert.equal(punkte(5, 0), "0000", "alles gesehen und abgeholt");
assert.equal(punkte(5, 3, { testModus: true }), "0000", "im Test-Modus gibt es keine Tagesbelohnung");
console.log("punkte: ok");
