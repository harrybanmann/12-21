// Texte (28.12.2026): Zahlen und Namen, die ein Spieler liest, müssen zum Code passen.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { btcJeTag, neueRigs, rigSchritt } from "../js/rigs.js";

const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const main = lies("js/main.js"), upgrades = JSON.parse(lies("data/upgrades.json"));

// Boss-Treffer sind gedeckelt, darum gilt der Text nur für Level und Dungeons.
const panzer = upgrades.find((u) => u.id === "panzer");
assert.equal(panzer.text, "−" + (panzer.wertProStufe * 100).toFixed(2).replace(".", ",") + " % erlittener Schaden in Leveln und Dungeons");

// Familie zählt nur in der Pause, genau das steht im Rig-Shop.
const jetzt = 1e12, rig = () => ({ ...neueRigs(), stufen: [1, ...Array(11).fill(0)], familie: 12 });
const offen = rigSchritt({ ...rig(), letzter: jetzt - 60000 }, jetzt), zu = rigSchritt({ ...rig(), letzter: jetzt - 120000 }, jetzt);
assert.ok(Math.abs(offen - btcJeTag({ ...rig(), familie: 0 }) / 1440) < 1e-12);
assert.ok(Math.abs(zu - btcJeTag(rig()) / 720) < 1e-12);
assert.match(main, /3 % mehr Bitcoin, solange das Spiel zu ist/);

// Dungeons öffnen mit Zeitalter 3, nicht mit der Zeitreise. „Trading“ hat keine Seite, also keine Meldung.
assert.doesNotMatch(main, /Die Dungeons öffnen sich/);
assert.match(main, /const freiListe = .*n !== "trading"/);
assert.match(main, /n !== "tiere" && n !== "trading" && !frei\(n\)/);
assert.doesNotMatch(lies("data/zeitalter.json"), /ZA-\d|und abgelaufen/);
console.log("texte-28-12: gut");
