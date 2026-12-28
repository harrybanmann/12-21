// Ladefolge beim ersten Start: Welt und Mech, dann Gegner, dann erst Effekte und Symbole. Kein Intro-Video für den Papierkorb.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const bilder = [], fenster = { BUEHNE: { stand() {}, fertig: () => true }, Image: class { set src(x) { queueMicrotask(() => this.onload()); } } };
globalThis.Image = class { set src(x) { bilder.push(this), (this.q = x); } };
globalThis.window = {};
globalThis.document = { hidden: true, createElement: () => ({ setAttribute() {}, addEventListener() {}, contentWindow: fenster }) };
const { buehneStarten, buehneZeigen, nachGegnern, nachStart } = await import("../js/buehne.js");
let start = false, gegner = false;
nachStart.then(() => (start = true));
nachGegnern.then(() => (gegner = true));
const warten = () => new Promise((r) => setTimeout(r, 5));
buehneStarten({ prepend() {}, classList: { add() {}, remove() {} } }, () => {});
buehneZeigen({ stufe: 1, effekte: [], gegner: [], spielerLeben: 1, maxLeben: 1 }, { za: 1, evo: 1, zeitreisen: 0, raketen: [] });
await warten();
assert.ok(start && !gegner && bilder.some((b) => b.q.includes("gegner3-z1g")));
bilder.slice(1).forEach((b) => b.onload());
await warten();
assert.equal(gegner, false);
bilder[0].onerror(); // auch ein fehlendes Bild hält den Rest nicht auf
await warten();
assert.equal(gegner, true);
const lies = (n) => readFileSync(new URL("../js/" + n, import.meta.url), "utf8");
for (const n of ["anim.js", "anim-dungeon.js", "main.js"]) assert.doesNotMatch(lies(n), /nachStart/, n);
assert.match(lies("intro.js"), /nachStart\.then\(\(\) => !laeuft && fetch/);
console.log("ok lade-folge");
process.exit(0); // der 20-Sekunden-Wecker läuft noch
