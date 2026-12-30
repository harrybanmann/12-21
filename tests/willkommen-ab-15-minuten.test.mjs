// Harry 30.12.: "Willkommen zurück" erst nach 15 Minuten weg; darunter still gutschreiben.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lies = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8");
assert.equal(JSON.parse(lies("data/einstellungen.json")).offline.meldungAbSekunden, 900);
const main = lies("js/main.js"), a = main.indexOf("if (pause) {"), pause = main.slice(a, main.indexOf("} else {\n    gutschreiben(proSekunde()", a));
const frage = pause.indexOf("if (sekunden >= off.meldungAbSekunden) offlineMeldung(");
assert.ok(frage > 0, "nur das Fenster hängt an der Grenze");
assert.ok(pause.indexOf("gutschreiben(menge)") < frage && pause.indexOf("offlineBeute(gezaehlt") < frage && pause.indexOf("sichern();") > frage, "erst gutschreiben, immer speichern");
console.log("ok: Willkommen erst ab 15 Minuten");
