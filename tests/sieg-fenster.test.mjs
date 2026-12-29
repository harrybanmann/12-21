// Das Sieg-Fenster kommt 3,4 Sekunden nach dem Boss, aber nicht mehr nach einer Zeitreise oder mit einem anderen Spielstand.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const quelle = readFileSync(new URL("../js/main.js", import.meta.url), "utf8").match(/const fenster = aufsteigen\(gegner\);[\s\S]*?\}, 3400\);\n    \}/)[0];
const lauf = (dazwischen) => {
  let offen = 0, spaeter, w = { seite: {}, reise: 0 };
  new Function("aufsteigen", "gegner", "seite", "zeitreisen", "setTimeout", "heimfahrtStarten", "zeitalter", "let siegFenster;" + quelle)(() => () => offen++, {}, () => w.seite, () => w.reise, (f) => (spaeter = f), () => false, () => ({ nummer: 2 }));
  assert.equal(offen, 0);
  dazwischen(w);
  spaeter();
  return offen;
};
assert.equal(lauf(() => {}), 1);
assert.equal(lauf((w) => w.reise++), 0);
assert.equal(lauf((w) => (w.seite = {})), 0);
