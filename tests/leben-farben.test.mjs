// Lebens-Anzeige: je 12 Farben, Start Weiß auf Grün, Unbekanntes aus alten Ständen fällt auf den Start zurück
import assert from "node:assert/strict";
import { LEBEN_SCHRIFT, LEBEN_FLUESSIG, lebenFarbe } from "../js/farben.js";
for (const l of [LEBEN_SCHRIFT, LEBEN_FLUESSIG]) assert.equal(new Set(l.map((e) => e[1])).size, 12);
assert.equal(lebenFarbe(undefined, LEBEN_SCHRIFT), "#fff");
assert.equal(lebenFarbe("url(x)", LEBEN_FLUESSIG), "#2fd97f");
assert.equal(lebenFarbe("#ec4899", LEBEN_FLUESSIG), "#ec4899");
console.log("ok");
