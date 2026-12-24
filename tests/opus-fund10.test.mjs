// Endboss-Sperre gilt je Durchlauf, nicht für immer (sonst ab der 3. Zeitreise keine Perma-Punkte).
import assert from "node:assert/strict";
import { alsText, ausText, endbossSchon, neuerStand } from "../js/speicher.js";
const s = neuerStand("steinzeit"), seite = s.seiten.gut;
assert.equal(endbossSchon(seite, 0), false);
seite.endbossBesiegt = true; seite.endbossRunde = 0;
assert.equal(endbossSchon(seite, 0), true);
assert.equal(endbossSchon(seite, 1), false, "nach der Zeitreise wieder offen");
assert.equal(endbossSchon({ endbossBesiegt: true }, 0), true, "alter Stand im ersten Durchlauf");
assert.equal(endbossSchon({ endbossBesiegt: true }, 2), false);
assert.equal(ausText(alsText(s)).stand.seiten.gut.endbossRunde, 0, "überlebt das Speichern");
console.log("ok");
