import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fensterWache } from "../js/fenster.js";
const m = new Map();
const ablage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
const alt = fensterWache(ablage), neu = fensterWache(ablage);
alt.nehmen();
assert.ok(alt.meins());
neu.nehmen();
assert.deepEqual([alt.meins(), neu.meins()], [false, true]); // genau eins speichert
alt.nehmen(); // altes neu geladen
assert.deepEqual([alt.meins(), neu.meins()], [true, false]);
// Speicher voll: das neue Fenster darf trotzdem speichern
const voll = fensterWache({ ...ablage, setItem: () => { throw new Error("voll"); } });
voll.nehmen();
assert.ok(voll.meins());
assert.ok(fensterWache({ getItem() { throw new Error("gesperrt"); } }).meins());
// Zurückgestellte Uhr: der Abstand zählt in beide Richtungen
assert.match(readFileSync(new URL("../js/main.js", import.meta.url), "utf8"), /Math\.abs\(jetzt - letztesSpeichern\)/);
console.log("ok");
