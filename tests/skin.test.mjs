// Nachtliste 14: Skin-Wahl übersteht das Speichern, Unsinn wird 0.
import assert from "node:assert/strict";
import { alsText, ausText, neuerStand } from "../js/speicher.js";
const s = neuerStand("steinzeit");
for (const [rein, raus] of [[3, 3], [13, 0], ["x", 0], [undefined, 0]]) {
  s.gemeinsam.figur.skin = rein;
  assert.equal(ausText(alsText(s)).stand.gemeinsam.figur.skin, raus, String(rein));
}
console.log("ok");
// Schildfarbe: gleiches Muster, nur erreichte Evos zählen, zwölf verschiedene Farben
import { NEON_FARBEN, neonFarbe } from "../js/farben.js";
for (const [rein, raus] of [[3, 3], [13, 0], ["x", 0], [undefined, 0]]) {
  s.gemeinsam.figur.schildFarbe = rein;
  assert.equal(ausText(alsText(s)).stand.gemeinsam.figur.schildFarbe, raus, String(rein));
}
assert.equal(new Set(NEON_FARBEN.map((f) => f.farbe)).size, 12);
assert.equal(neonFarbe(0, 5, 5).name, "Saphir");
assert.equal(neonFarbe(3, 5, 5).name, "Rubin");
assert.equal(neonFarbe(9, 5, 2).name, "Limette", "noch nicht erreicht: Farbe des gezeigten Mechs");
