// Harry 30.12.: "durch leuchten statt durch einen roten Punkt sichtbar".
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const css = (n) => readFileSync(new URL("../css/" + n, import.meta.url), "utf8");
assert.ok(!css("zentrale.css").includes(".platz.neu::after"), "kein Punkt an den Plätzen");
assert.ok(!/\.kachel-punkt \{[^}]*#e8475a/.test(css("style.css")), "kein Punkt an den Kacheln");
const h = css("holo-b.css"), block = h.slice(h.indexOf(".platz.neu::after,"));
for (const s of [".platz.neu::after", ":is(.tr, .tab).neu::before", ".kachel .kachel-punkt", "#leiste .rund[data-n]", '[data-id="held"]']) assert.ok(block.includes(s), s);
assert.match(block, /box-shadow: [^;]+ !important/, "sonst schluckt die Holo-Regel den Schein");
assert.match(block, /prefers-reduced-motion: reduce[\s\S]*animation: none/);
console.log("ok: Leuchten statt Punkt");
