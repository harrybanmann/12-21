// Bühne: Beim Wechsel des Zeitalters bleiben nur die Gegner- und Trümmerbilder des laufenden im Speicher.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const html = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const zeile = (anfang) => { const z = html.split("\n").filter((l) => l.startsWith(anfang)); assert.equal(z.length, 1, anfang); return z[0]; };

const fim = zeile("let FOES=[]").match(/const FIM=.*$/)[0];
const { FIM, FT, ST, TEILBILD, fremdeWeg } = vm.runInNewContext(
  `${fim}\nconst FT={},ST={},TEILBILD={};${zeile("function fremdeWeg(")}\n({FIM,FT,ST,TEILBILD,fremdeWeg})`, { Image: class {} });
for (const n of ["1", "1a", "1e", "2", "2b", "12", "12g"]) { void FIM[n]; FT[n + "|0"] = ST[n + "|0"] = TEILBILD[n + "|0"] = {}; }
const kreuzer = (FIM.kr = {}), hoehle = (FIM.h101 = {}), zwei = FIM["2b"];
fremdeWeg(2);
assert.deepEqual(Object.keys(FIM).sort(), ["2", "2b", "h101", "kr"]);
for (const o of [FT, ST, TEILBILD]) assert.deepEqual(Object.keys(o).sort(), ["2b|0", "2|0"]);
assert.ok(FIM.kr === kreuzer && FIM.h101 === hoehle && FIM["2b"] === zwei);
// Zurück in ein früheres Zeitalter: Das Bild wird neu geholt
assert.equal(FIM["1a"].src, "img/gegner3-z1a.webp");
// Geleert wird erst, wenn kein Gegner und kein Trümmerteil mehr gemalt wird
const wechsel = zeile("  const k=o.za+'|'+o.boss;if(k!==SK_)");
assert.ok(wechsel.indexOf("fremdeWeg(o.za)") > Math.max(wechsel.indexOf("FOES=[]"), wechsel.indexOf("TRUEMMER=[]"), wechsel.indexOf("raeumen()")));
console.log("ok: Bühnen-Speicher");
