// Opus-Prüfung 24.12.: Truhe ab 10 Aufgaben, Energie-Tempo bis 16 Minuten überlebt das Neuladen.
import assert from "node:assert/strict";
import { TRUHE_AB } from "../js/taeglich.js";
import { neuerStand, ausText, alsText } from "../js/speicher.js";
assert.equal(TRUHE_AB, 10);
const s = neuerStand("steinzeit");
s.gemeinsam.energie = { wert: 50, letzter: Date.now(), tempoBis: Date.now() + 941000 };
const r = ausText(alsText(s));
assert.ok(!r.fehler && r.stand.gemeinsam.energie.tempoBis - Date.now() > 930000);
console.log("ok");
