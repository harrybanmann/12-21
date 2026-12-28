// Zeitmaschine und Mining gingen seit V180 nicht auf, sobald ein Bauplan da war: teilZustand kannte api nicht.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const s = readFileSync(new URL("../js/artefakt-ui.js", import.meta.url), "utf8");
const teil = (a) => { const i = s.indexOf(a); return s.slice(i, s.indexOf(a.startsWith("const") ? "\n" : "\n}\n", i) + 2); };
const f = new Function("fehlen", teil("const preisOder = ") + teil("function teilZustand(") + "return teilZustand")((a, b) => "fehlen " + (a - b));
const api = (q, geld) => ({ zahl: String, guthaben: () => geld, teile: { besteQ: () => q, level: () => 3, baubar: () => q >= 0, fertig: () => false, fehltPlan: () => q < 0, kosten: () => 50, prozent: () => 1.5 } });
assert.equal(f(api(2, 80), "zm-kern").klein, "50");
assert.equal(f(api(2, 20), "zm-kern").klein, "fehlen 30");
assert.equal(f(api(-1, 80), "zm-kern").klein, "🔒 Bauplan fehlt");
console.log("ok teil-zustand");
