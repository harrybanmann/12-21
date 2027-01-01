// Aufruf: node tests/zielraum.test.mjs — Testraum der Ziel-Drohne: alle Bilder da, im Menü eingehängt.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
for (const p of ["bilder/zentrale/hintergrund.webp", "bilder/zieldrohne/scheibe-stand.webp", "bilder/zieldrohne/scheibe-schwebt.webp", ...Array.from({ length: 12 }, (_, i) => "buehne/s/zieldrohne/" + String(i + 1).padStart(2, "0") + ".webp")])
  assert.ok(existsSync(new URL("../" + p, import.meta.url)), p);
assert.match(lies("js/artefakt-ui.js"), /zielRaum\(zraum,/);
assert.match(lies("js/artefakt-ui.js"), /if \(tab === 5\) s\.prepend\(zraum\)/, "Testraum oben statt der Werkstatt");
console.log("zielraum: ok");
