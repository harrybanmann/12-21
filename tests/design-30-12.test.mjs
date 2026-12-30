// Abgenommen 30.12.: Auswahl und Tech-Leitungen folgen dem Rahmen (kein Blau bei Gold), Metall-Felder zeigen den gemalten Rahmen mit Namen.
import assert from "node:assert";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
assert.match(lies("js/look.js"), /"--wahl": /);
assert.match(lies("css/look.css"), /\.pl\.wahl, \.kl\.wahl, \.mu12\.wahl\) \{ border-color: var\(--wahl/);
assert.match(lies("js/artefakt-ui.js"), /dataset\.name = METALLE\[i - 1\]/);
for (let i = 1; i <= 12; i++) readFileSync(new URL(`../bilder/look/metall/${i + 12}/kachel.webp`, import.meta.url));
console.log("ok design-30-12");
