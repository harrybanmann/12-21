// Bühne: Ein fehlendes Mech-Bild hält das Spiel nicht auf, ein Fehler beim Zeichnen hält die Bühne nicht an.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const html = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const zeile = (anfang) => { const z = html.split("\n").filter((l) => l.trimStart().startsWith(anfang)); assert.equal(z.length, 1, anfang); return z[0]; };

// Bild laden: Fehler zählt als „weg“ und wird einmal gemeldet; kommt es später doch, ist es da
{
  const meldungen = [];
  const { mechBild } = vm.runInNewContext(zeile("function mechBild(") + ";({ mechBild })", { Image: class {}, console: { warn: (t) => meldungen.push(t) } });
  let da = 0;
  const b = mechBild("s/evo2/b0.webp", () => da++);
  assert.equal(b.weg, undefined);
  for (let i = 0; i < 5; i++) b.onerror();
  assert.equal(b.weg, 1);
  assert.equal(meldungen.length, 1);
  b.onload();
  assert.deepEqual([b.weg, da], [0, 1]);
  // „fertig“: erst nicht, mit gemeldetem Fehler ja
  const lauf = { IM: {}, KI: {}, EVO: "evo2", ok: (i) => i && i.gut, kBild: () => 0, window: {} };
  const fertig = vm.runInNewContext("({" + zeile("fertig:nr=>").replace(/,\s*\/\/.*$/, "") + "}).fertig", lauf);
  for (const k of ["b0", "gun-up", "gun-lo", "gun-bk"]) lauf.IM["evo2-" + k] = { gut: 1 };
  lauf.KI.evo2 = {};
  assert.equal(!!fertig(2), false);
  lauf.KI.evo2.weg = 1;
  assert.equal(fertig(2), true);
  lauf.IM["evo2-b0"] = {};
  assert.equal(fertig(2), false);
  lauf.IM["evo2-b0"].weg = 1;
  assert.equal(fertig(2), true);
  assert.equal(fertig(3), false);
}
// Zeichen-Schleife
{
  const teil = html.slice(html.indexOf("const GEMELDET="), html.indexOf("requestAnimationFrame(loop);\nfunction setDrive"));
  const meldungen = [], folge = [], n = { step: 0, draw: 0, zahlen: 0, melden: 0, flicken: 0 };
  let kaputt = {};
  const tun = (k) => () => { n[k]++; if (kaputt[k]) throw new Error(kaputt[k]); };
  const welt = { window: {}, console: { error: (...a) => meldungen.push(a) }, requestAnimationFrame: (f) => folge.push(f), takt: () => 30, last: 0, TM: 0, KLS: 0, CW: 100, AIR: 1, HXY: 1, cx: 0, cx_: { setTransform: () => n.flicken++ }, cv: { width: 50 }, sparen() {}, zoomSchritt() {}, step: tun("step"), draw: tun("draw"), zahlen: tun("zahlen"), melden: tun("melden") };
  welt.BFEHLER = (e) => welt.window.BFEHLER(e);
  vm.createContext(welt);
  vm.runInContext(teil, welt);
  let t = 0;
  const bild = () => { t += 40; vm.runInContext("loop(" + t + ")", welt); };
  bild();
  assert.deepEqual(n, { step: 1, draw: 1, zahlen: 1, melden: 1, flicken: 0 });
  kaputt = { draw: "a" };
  for (let i = 0; i < 100; i++) bild();
  assert.equal(folge.length, 101); // läuft weiter
  assert.deepEqual([n.step, n.draw, n.melden], [101, 101, 101]);
  assert.equal(meldungen.length, 1); // ohne Fluten
  assert.deepEqual([welt.AIR, welt.HXY, welt.cx === welt.cx_], [0, null, true]);
  kaputt = {};
  bild(); bild();
  assert.equal(n.flicken, 100); // nach jedem Fehler genau einmal zurückgesetzt, danach nie mehr
  assert.equal(n.zahlen, 3);
  for (let i = 0; i < 50; i++) { kaputt = { step: "neu " + i }; bild(); }
  assert.equal(meldungen.length, 20);
  assert.equal(n.draw, 153); // Rechnen kaputt: gezeichnet wird trotzdem
}
