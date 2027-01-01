// Aussehen: Metall und Farben je Mech, nur Freigespieltes wählbar, alle Schriften lesbar, alle Teile vorhanden
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { NEON_FARBEN } from "../js/farben.js";
import { lookNr, rgb, variablen } from "../js/look.js";
const lies = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8"), farben = JSON.parse(lies("data/look.json"));
assert.equal(farben.length, 12);
for (const f of farben) assert.match(f, /^#[0-9a-f]{6}$/);
assert.equal(new Set(NEON_FARBEN.map((f) => f.farbe)).size, 12, "zwölf verschiedene Lampenfarben");

assert.equal(lookNr(0, 5, 3), 3); // wie mein Mech
assert.equal(lookNr(4, 5, 3), 4);
assert.equal(lookNr(6, 5, 3), 3); // nicht freigespielt
assert.equal(lookNr("4", 5, 3), 3);
assert.equal(lookNr(17, 5, 3), 17); // Metall 5 mit Mech 5
assert.equal(lookNr(18, 5, 3), 3); // Metall 6 noch nicht
assert.equal(lookNr(0, 5, 0), 0); // Lampe des Mechs

const hell = (h) => rgb(h).map((x) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
const kontrast = (a, b) => (Math.max(hell(a), hell(b)) + 0.05) / (Math.min(hell(a), hell(b)) + 0.05);
// Alle Teile, die js/look.js lädt, liegen für jeden Mech bereit, und die Regeln benutzen keine anderen
const teile = JSON.parse(lies("js/look.js").match(/const TEILE = (\[.*?\])/)[1]), css = lies("css/look.css") + lies("css/look-kampf.css");
// Gemalte Zusatzteile gibt es erst für einen Teil der Mechs
const gemalt = Object.fromEntries([...lies("js/look.js").match(/const GEMALT = \{(.*?)\};/)[1].matchAll(/(\d+): (\[.*?\])/g)].map(([, nr, l]) => [nr, JSON.parse(l)]));
for (const [nr, l] of Object.entries(gemalt)) for (const t of l) assert.ok(existsSync(new URL(`../bilder/look/metall/${nr}/${t}.webp`, import.meta.url)), `Teil fehlt: ${nr}/${t}`);
for (const [, t] of css.matchAll(/--teil-([a-z]+)/g)) assert.ok(teile.includes(t) || Object.values(gemalt).flat().includes(t), "unbekanntes Teil " + t);
for (let r = 1; r <= 24; r++) { // 13 bis 24: neutrale Metalle
  for (const t of teile) assert.ok(existsSync(new URL(`../bilder/look/metall/${r}/${t}.webp`, import.meta.url)), `Teil fehlt: ${r}/${t}`);
  const v = variablen({ rahmen: r, schrift: 0 }), boden = v["--grund-oben"].match(/#[0-9a-f]{6}/)[0]; // hellste Stelle des Bodens
  for (const t of ["--creme", "--leise", "--lampe"]) for (const grund of [boden, v["--stahl-dunkel"]]) assert.ok(kontrast(v[t], grund) >= 4.5, `${t} zu schwach, Evo ${r}`);
  assert.ok(kontrast(v["--stahl-schrift"], v["--stahl"]) >= 3, "große Schrift auf der Kante " + r);
  assert.equal(variablen({ rahmen: r, schrift: 3 })["--lampe"], NEON_FARBEN[2].farbe); // gewählte Farbe färbt nur die Lampe
  assert.equal(variablen({ rahmen: r, schrift: 3 })["--neon"], v["--creme"]);
}
// Eigene Namen dürfen in den Spielseiten nicht schon anders belegt sein („--kante“ war dort ein Schatten, die Ränder verschwanden)
for (const name of Object.keys(variablen({ rahmen: 1, schrift: 0 })))
  for (const datei of ["css/style.css", "css/artefakt-ui.css", "css/holo-b.css", "css/zentrale.css", "css/mech-anzeige.css"]) assert.ok(!new RegExp("(^|[;{\\s])" + name + "\\s*:").test(lies(datei)), `${name} ist in ${datei} schon belegt`);
// Handy quer, Tech-Baum: Kopf und Baum rollen gemeinsam, die Forschen-Leiste liegt nie über den Knoten (Tester 29.12.2026)
{
  const quer = lies("css/look.css").split("@media (max-height: 560px) {")[1].split("\n}")[0];
  assert.match(quer, /#toben \{[^}]*overflow-y: auto/);
  assert.doesNotMatch(quer, /#t-ab[^}]*sticky/, "Leiste klebt nicht mehr über dem Baum");
  assert.match(lies("css/artefakt-ui.css"), /#toben\{display:contents\}/, "hochkant bleibt alles wie es war");
  assert.match(lies("js/artefakt-ui.js"), /<div id="toben"><div id="tkopf">[\s\S]*<\/div><\/div><\/div>" \+\n\s*ausbauHtml\("t", \[\]\)/);
}
// Dunkle Metalle: Schließen-Knopf aufgehellt, alle anderen unverändert
{
  const { variablen } = await import("../js/look.js");
  for (let r = 1; r <= 24; r++) assert.equal(variablen({ rahmen: r, schrift: 0 })["--x-hell"] !== "none", [13, 23, 24].includes(r), "Rahmen " + r);
}
