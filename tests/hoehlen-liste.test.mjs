// Die Höhlen-Liste rollt beim Öffnen und beim Wählen zur gewählten Höhle, nachdem alle Texte stehen (sie ändern die Höhe)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const quelle = readFileSync(new URL("../js/main.js", import.meta.url), "utf8").match(/function dungeonsZeichnen\(\) \{[\s\S]*?\n\}\n/)[0];
let sichtbar = false, bilder = [];
globalThis.requestAnimationFrame = (f) => bilder.push(f);
const bild = () => ((sichtbar = true), bilder.splice(0).forEach((f) => f())); // das Fenster geht nach dem Zeichnen auf, dann kommt das nächste Bild
const gerollt = [], box = {
  kinder: [], scrollTop: 0, offsetParent: {},
  replaceChildren() { this.kinder = []; },
  append(k) { this.kinder.push(k); },
  querySelector() { return this.kinder.find((k) => k.gewaehlt); },
};
const felder = { "dungeon-liste": box }, $ = (id) => (felder[id] ??= {});
const neu = (nr, klick) => ({ dataset: {}, klick, setAttribute(_, an) { this.gewaehlt = an; }, scrollIntoView(o) { assert.equal(o.block, "nearest"); assert.ok(sichtbar && $("dungeon-info").textContent, "erst im sichtbaren Fenster und nach den Texten"); gerollt.push(this.dataset.tor); } });
const offen = [1, 2, 3, 4, 5].map((n) => ({ zeitalter: n, name: "Höhle " + n }));
const zeichnen = new Function("$", "offeneDungeons", "bildKachel", "dungeons", "zeitalterVon", "daten", "bauplaene", "tagHeute", "dungeonLohn", "hoehleLaden", "dungeonLauf",
  'let dungeonWahl = "";' + quelle + "return dungeonsZeichnen;")($, () => offen, (o) => neu(0, o.klick), { schluessel: () => 3, stufe: () => 1 }, (z) => ({ nummer: z }), { dungeons: { sets: offen } },
  { dungeonVoll: () => false, dungeonGrenze: () => 6 }, () => 1, () => "Geld", () => {}, () => {});
zeichnen(), bild();
assert.deepEqual(gerollt, [5], "beim Öffnen: die neueste ist gewählt und zu sehen");
box.kinder[1].klick(), bild();
sichtbar = false;
zeichnen(), bild();
assert.deepEqual(gerollt, [5, 2, 2], "nach dem Antippen und beim nächsten Öffnen: die angetippte");
offen.length = 0;
zeichnen(), bild(); // keine Höhle offen: nichts zu rollen, kein Fehler
assert.equal(gerollt.length, 3);
console.log("ok");
