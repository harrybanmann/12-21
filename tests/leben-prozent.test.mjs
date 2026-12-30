// Harry 30.12.: Leben in Prozent, Balken besser animiert.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lies = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8");
const js = lies("js/artefakt-ui.js"), css = lies("css/mech-anzeige.css");
assert.ok(js.includes('txt(q("#ma-zahl b"), zaehl("leben", Math.max(0, Math.min(100, m * 100)), takt) + " %")'));
assert.ok(!js.includes("#ma-zahl small"), "keine große Zahl mehr");
assert.ok(js.includes('<u id="bossrest"></u><i id="bossbalken"></i>') && js.includes('q("#bossrest").style.width'));
for (const re of [/#ma \.ma-b u \{[^}]*transition: transform \.8s \.45s/, /#boss-knopf \.bal u \{[^}]*transition: width \.8s \.45s/, /reduce\) \{ #boss-knopf[^}]*transition: none/]) assert.match(css, re);
console.log("ok: Leben in Prozent");
