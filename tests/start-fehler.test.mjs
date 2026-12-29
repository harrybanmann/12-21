// Prüfung 29.12., Fund 9 bis 11: Menüs bei schlechtem Netz, alte Crash-Meldungen, Fehler im ersten Takt
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mock } from "node:test";
const lies = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8"), haupt = lies("js/main.js");
mock.timers.enable({ apis: ["setTimeout"] });

// 9: erst mit fertigem CSS zeigen, bei Fehler genau einmal neu anfordern, nach 4 Sekunden trotzdem zeigen
{
  const zeigen = new Function(lies("js/artefakt-ui.js").match(/function zeigenWennGeladen[\s\S]*?\n\}/)[0] + "return zeigenWennGeladen")();
  const bau = (letzte) => {
    const links = ["a.css?v=1", "b.css?v=1"].map((href) => Object.assign(new EventTarget(), { href })), tafel = { hidden: true };
    zeigen({ querySelectorAll: () => links }, tafel, letzte);
    return { links, tafel };
  };
  for (const letzte of [false, true]) {
    const { links, tafel } = bau(letzte);
    links[letzte ? 0 : 1].dispatchEvent(new Event("load"));
    assert.equal(tafel.hidden, true);
    links[letzte ? 1 : 0].dispatchEvent(new Event("load"));
    assert.equal(tafel.hidden, false);
  }
  const { links, tafel } = bau();
  links[0].dispatchEvent(new Event("error")), links[0].dispatchEvent(new Event("error"));
  assert.deepEqual([links[0].href, links[1].href, tafel.hidden], ["a.css?v=1&neu", "b.css?v=1", true]);
  mock.timers.tick(4000);
  assert.equal(tafel.hidden, false);
  assert.equal(lies("js/artefakt-ui.js").match(/zeigenWennGeladen\(schatten/g).length, 3); // Definition, Seiten, Kampf-Anzeige
}

// 10: der alte BTC-Markt meldet und ändert nichts mehr, das Feld bleibt im Spielstand
assert.doesNotMatch(lies("js/farm.js") + haupt, /Bitcoin-Crash|imCrash|marktSchritt/);
assert.match(lies("js/speicher.js"), /seite\.btcMarkt = \{/);

// 11: wirft der erste Takt, läuft der Takt trotzdem und die Meldung steht da, bis es wieder klappt
{
  const teil = haupt.match(/  setInterval\(tick, 150\);[\s\S]*?\n  \}\n/)[0], feld = { hidden: true };
  let kaputt = true, takte = 0;
  const lauf = () => new Function("tick", "setInterval", "$", "ladeFehler", teil)(
    () => { if (kaputt) throw new Error("x"); }, () => takte++, () => feld, () => (feld.hidden = false));
  lauf();
  assert.deepEqual([takte, feld.hidden], [1, false]);
  kaputt = false;
  mock.timers.tick(1000);
  assert.equal(feld.hidden, true);
  lauf();
  assert.deepEqual([takte, feld.hidden], [2, true]);
}
console.log("ok start-fehler");
