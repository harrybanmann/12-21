// V176 (27.12.2026): Funde der Tester und Profil
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as speicher from "../js/speicher.js";
import { statistikPruefen } from "../js/statistik.js";
const lies = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8"), main = lies("js/main.js");

// Profil übersteht Sichern und Laden, kaputte Werte fallen auf den Standard
const stand = speicher.neuerStand("steinzeit");
Object.assign(stand.gemeinsam.figur, { name: "Test", avatar: 3, titel: "bosse", geschlecht: "d" });
let neu = speicher.ausText(speicher.alsText(stand)).stand.gemeinsam;
assert.deepEqual([neu.figur.name, neu.figur.avatar, neu.figur.titel, neu.figur.geschlecht], ["Test", 3, "bosse", "d"]);
Object.assign(stand.gemeinsam.figur, { avatar: 99, titel: 5 });
neu = speicher.ausText(speicher.alsText(stand)).stand.gemeinsam;
assert.deepEqual([neu.figur.avatar, neu.figur.titel], [0, ""]);

// Alte Stände ohne den Zähler: 0 statt „keine Zahl“
const alt = structuredClone(stand);
delete alt.gemeinsam.statistik.abgewehrt;
assert.equal(statistikPruefen(alt.gemeinsam.statistik, alt).abgewehrt, 0);

// Medaillen nur außerhalb von Test-Modus und Zeitraffer
assert.match(main, /if \(!tagGesperrt\(\)\) medailleMerken\(/);
// Titel gibt es nur zu echten Erfolgs-Reihen
const reihen = JSON.parse(lies("data/einstellungen.json")).erfolge.liste.map((r) => r.id);
for (const id of main.match(/const TITEL = \{(.*)\};/)[1].matchAll(/(\w+): "/g)) assert.ok(reihen.includes(id[1]), id[1]);
console.log("ok");
