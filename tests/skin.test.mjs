// Nachtliste 14: Skin-Wahl übersteht das Speichern, Unsinn wird 0.
import assert from "node:assert/strict";
import { alsText, ausText, neuerStand } from "../js/speicher.js";
const s = neuerStand("steinzeit");
for (const [rein, raus] of [[3, 3], [13, 0], ["x", 0], [undefined, 0]]) {
  s.gemeinsam.figur.skin = rein;
  assert.equal(ausText(alsText(s)).stand.gemeinsam.figur.skin, raus, String(rein));
}
console.log("ok");
