// Lädt die Kampf-Bühne nicht, liegt eine fremde Seite im Rahmen und jeder Zugriff wirft: Das Spiel läuft weiter und lädt sie neu.
import assert from "node:assert/strict";
let takt, geladen = 0, hoeren = {};
const fremd = new Proxy({}, { get() { throw new Error("SecurityError"); }, set() { throw new Error("SecurityError"); } });
const rahmen = { setAttribute() {}, remove() {}, addEventListener: (n, f) => (hoeren[n] = f), contentWindow: fremd, set src(v) { geladen++; this.pfad = v; }, get src() { return this.pfad; } };
globalThis.window = {};
globalThis.document = { hidden: false, createElement: () => rahmen };
globalThis.setInterval = (f) => ((takt = f), { unref() {} });
const { buehneStarten, buehneZeigen, buehnenFenster } = await import("../js/buehne.js");
let fertig = 0;
buehneStarten({ prepend() {}, classList: { add() {}, remove() {} } }, () => fertig++);
assert.equal(geladen, 1);
hoeren.load();
assert.equal(buehnenFenster(), undefined);
buehneZeigen({ gegner: [], effekte: [] }, {}); // wirft nicht
takt();
assert.deepEqual([geladen, fertig], [2, 0], "fremde Seite: neu laden");
rahmen.contentWindow = { document: { readyState: "loading" }, location: { href: "x" } };
takt();
assert.equal(geladen, 2, "lädt noch: warten");
rahmen.contentWindow = { document: { readyState: "complete" }, location: { href: "x" } };
takt();
assert.equal(geladen, 3, "Fehlerseite vom eigenen Server: neu laden");
rahmen.contentWindow = { BUEHNE: {}, document: { readyState: "complete" }, location: { href: "x" } };
hoeren.load();
takt();
assert.deepEqual([geladen, fertig], [3, 1]);
process.exit(0); // buehneStarten wartet sonst 8 s
