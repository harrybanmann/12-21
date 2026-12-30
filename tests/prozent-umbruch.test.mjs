// Bau 2, 30.12.: „%“ rutschte allein in die nächste Zeile. Vor % steht ein geschütztes Leerzeichen, Englisch findet die Texte weiter.
import assert from "node:assert/strict";
import { MODULE, WEHR } from "../js/bunker.js";
import { uebersetzer } from "../js/sprache.js";
import EN from "../js/en.js";
const texte = [...WEHR.map((w) => w[1](3)), ...MODULE.map((m) => m[2](12))];
for (const t of texte) assert.ok(!t.includes(" %"), t);
const u = uebersetzer(EN);
for (const t of texte) assert.equal(u(t), u(t.replace(/\u00a0/g, " ")), t);
console.log("ok: kein % allein in der Zeile");
