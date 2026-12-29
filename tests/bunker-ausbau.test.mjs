// Bunker-Ausbau: fehlende Stufe nimmt das nächstkleinere Bild, jedes eingetragene Bild ist da
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { AUSBAU, ausbauBild, FEST } from "../js/oberwelt.js";
for (let s = 1; s <= 12; s++) {
  const n = Math.max(0, ...AUSBAU.filter((a) => a <= s));
  assert.equal(ausbauBild(s), n ? "bilder/bunker/bunker-stufe-" + String(n).padStart(2, "0") + ".webp" : null, "Stufe " + s);
}
assert.deepEqual(AUSBAU, [...AUSBAU].sort((a, b) => a - b), "aufsteigend, sonst stimmt die Auswahl nicht");
for (const n of AUSBAU) assert.ok(existsSync(new URL("../" + ausbauBild(n), import.meta.url)), "Bild fehlt: " + n);
for (const n in FEST) assert.ok(AUSBAU.includes(+n), "feste Waffen ohne Bunkerbild: " + n);
// mit Mauer: der Ausbau verdrängt den Bunker des Zeitalters
const gemalt = [], ctx = { drawImage: (b) => gemalt.push(b), fillRect() {} };
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const { mauern } = await import("../js/mauer.js");
const fertig = (src) => ({ src, complete: true, naturalWidth: 1280 }), wall = mauern(ctx, fertig, 300), neu = fertig("neu");
wall.schritt(0.02, 5);
wall.hinten(fertig("z03"), () => ctx.drawImage(neu));
assert.equal(gemalt.at(-1), neu);
wall.hinten(fertig("z03"), false);
assert.notEqual(gemalt.at(-1), neu, "lädt es noch, bleibt der Bunker des Zeitalters");
console.log("ok");
