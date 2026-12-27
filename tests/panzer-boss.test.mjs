// Panzerplatten senken beim Zeitalter-Boss auch die Grenze je Treffer (4 % des Lebens)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const lies = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url), "utf8"));
const einst = lies("einstellungen"), gegner = lies("gegner").steinzeit;
function ersterTreffer(panzer) {
  const seite = { kampf: { stufe: 99, welle: 1, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner, schaden: () => 1e-6, maxLeben: () => 1, panzer: () => panzer, schlagZeit: () => 1,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  k.bossStarten();
  for (let i = 0; i < 600; i++) {
    k.schritt(0.05);
    const leben = k.zustand(true).spielerLeben;
    if (leben < 1) return 1 - leben;
  }
}
const ohne = ersterTreffer(0), mit = ersterTreffer(0.3);
assert.ok(Math.abs(ohne - einst.kampf.boss.trefferHoechstens) < 1e-9, "ohne Platten " + ohne);
assert.ok(Math.abs(mit - ohne * 0.7) < 1e-9, "mit Platten " + mit);
assert.match(readFileSync(new URL("../js/main.js", import.meta.url), "utf8"), /panzer: \(\) => summe\("panzer"\)/);
console.log("panzer-boss ok");
