// Uhr-Tricks (Balancing-Prüfung V168): Dividenden höchstens 24 Std., Perma-Splitter nicht durch Zurückstellen.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { farmSystem } from "../js/farm.js";
const d = JSON.parse(readFileSync(new URL("../data/farm.json", import.meta.url)));
let geld = 0, jetzt = 0;
const wert = d.trading.werte.find((w) => w.art === "ruhig").id;
const s = { trading: { kurse: {}, positionen: [{ wert, richtung: "long", einsatz: 100, einstieg: 100 }], letzter: 0, dividendeLetzter: 1 }, farm: { rechner: {}, teile: {} }, btcMarkt: { faktor: 1, crashBis: 0, vorCrash: 1, letzter: 0 } };
const f = farmSystem({ daten: () => d, seite: () => s, zeitalterNummer: () => 1, tech: () => 0, jetzt: () => jetzt, guthaben: () => geld, btcOffen: () => false, gutschreiben: (n) => (geld += n), tagesEinkommen: () => 1e9, btcVerteilt: () => 0, maxBtc: () => 21e6, eventStunden: () => 0 });
jetzt = 365 * 86400000;
f.schritt(jetzt);
assert(Math.abs(geld - 100 * d.trading.dividendeProStunde * 24) < 1e-9, "ein Jahr zählt wie 24 Stunden: " + geld);
const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
assert(!main.includes("splitterTag === heute") && main.includes("r.splitterTag >= heute"));
console.log("uhr-v168 ok");
