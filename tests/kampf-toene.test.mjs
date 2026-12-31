// Kampf-Töne: Die Bühne meldet Schuss, Treffer, Zerstörung und Raketen-Einschlag erst, wenn sie zu sehen sind.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const zeile = (anfang) => { const z = html.split("\n").filter((l) => l.startsWith(anfang)); assert.equal(z.length, 1, anfang); return z[0]; };
const klangCode = zeile("let KLS=0,KETT=0;const klang") + "\n" + zeile("const wer=") + "\n";
// Alles Übrige in den Zeilen (Funken, Rauch, Maße) ist hier egal: unbekannte Namen tun nichts
const nichts = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : nichts), apply: () => nichts, set: () => true });
function welt(ergebnis, werte, code = "") {
  const gehoert = [], w = { TM: 100, CW: 1000, document: { hidden: false }, window: {}, Math, Object, ...werte };
  w.KLANG = w.window.KLANG = (n) => gehoert.push(n);
  const alles = new Proxy(w, { has: () => true, get: (_, k) => (k === Symbol.unscopables ? undefined : k in w ? w[k] : nichts), set: (_, k, v) => ((w[k] = v), true) });
  return { w, gehoert, f: new Function("alles", "with(alles){" + klangCode + code + "\nreturn " + ergebnis + "}")(alles) };
}

// klang: still im Hintergrund, nach Pause, ohne Empfänger; ein Fehler im Ton bleibt folgenlos
{
  const { w, gehoert, f } = welt("({klang,pause:t=>KLS=t})", {});
  f.klang("a");
  w.document.hidden = true; f.klang("b"); w.document.hidden = false;
  f.pause(115); f.klang("c");
  w.TM = 115; f.klang("d");
  assert.deepEqual(gehoert, ["a", "d"]);
  w.KLANG = w.window.KLANG = () => { throw new Error("unbekannter Ton"); };
  f.klang("e");
  w.window.KLANG = undefined; f.klang("f");
}
// Rakete: Name nach Typ, Zünder mit Wartezeit erst beim Knall, ohne gewählte Rakete „rucksack“
{
  const { w, gehoert, f } = welt("impact", { G_WAIT: { 8: 5 }, impact2() {} }, zeile("function impact(r){"));
  w.window.RAKNAME = w.RAKNAME = ["spreng", "panzer"];
  f({ n: 0, k: 2 });
  f({ n: 1, k: 8 });
  f({ n: 1, k: 8, armed: 1 });
  f({ k: 1 });
  assert.deepEqual(gehoert, ["rakete-spreng", "rakete-panzer", "rakete-rucksack"]);
  assert.ok(html.includes("DL.push({...at,n:r.n,") && html.includes("n:d.n,k:d.k") && html.includes("RK.push({n:r.n,f:r.f,o,k:'s'"), "Typ geht auf dem Weg nicht verloren");
}
// Schuss je Art und Boss, der Zerstörer meldet erst beim Start der Rakete
{
  const teil = html.match(/function bossFeuer\(f,w,i\)\{[^\n]*?\*\/(klang\([^;]+\);)/)[1];
  const { gehoert, f } = welt("((f,w)=>{" + teil + "})", {});
  f({ boss: 4 }, { k: "saege" });
  f({ s: 0, elite: true }, { k: "laser" });
  assert.deepEqual(gehoert, ["boss4-schuss-saege", "gegner-schuss-laser"]);
  assert.ok(html.includes("if(b.v<SRV)continue;b.an=1;klang('zerstoerer-schuss')"));
}
// Zerstörung: einmal je Gegner, nicht außerhalb des Bildes; Treffer je Klasse
{
  const teil = html.match(/if\(!f\.dead&&f\.x<CW\)klang\(.+?:''\)\);?/)[0];
  const { gehoert, f } = welt("((f)=>{" + teil + "})", {});
  for (const g of [{ s: 0 }, { s: 3 }, { s: 1, elite: true }, { kr: 1, s: 2 }, { boss: 2 }]) f({ x: 500, dead: 0, ...g });
  f({ x: 1200, dead: 0, s: 0 });
  f({ x: 500, dead: 1, s: 0 });
  assert.deepEqual(gehoert, ["gegner-tod", "gegner-tod-gross", "gegner-tod-gross", "zerstoerer-tod", "boss-tod"]);
  const t = welt("[" + "{},{elite:true},{kr:1},{boss:1}".replace(/\{[^}]*\}/g, "wer($&)") + "]", {});
  assert.deepEqual([...t.f], ["gegner", "elite", "zerstoerer", "boss"]);
}
// Schritt beim Aufsetzen des Fußes, Kette alle 10 Takte (0,7 s) für alle Fahrzeuge zusammen; Flieger und Stehende nie
{
  const teil = zeile(" if(f.x<CW&&f.wk>.3&&!f.heim){if(gang===1)");
  const { w, gehoert, f } = welt("((f,geh,g0)=>{const gang=f.gang??f.s;" + teil + "})", { PI: Math.PI });
  const g = (s, mehr) => ({ s, x: 500, wk: 1, gg: 3.2, ...mehr });
  f(g(0), true, 0);
  f(g(3), true, 1);
  f(g(2), true, 0);
  f(g(0, { x: 1200 }), true, 0);
  f(g(0, { wk: 0.1 }), true, 0);
  assert.deepEqual(gehoert.splice(0), ["gegner-schritt"]);
  f(g(0, { gang: 2 }), true, 0); // Höhlen-Gegner: die Bauart zählt, nicht die Klasse
  f(g(1), false, 0);
  f(g(1), true, 0);
  f(g(1), true, 0);
  w.TM += 10;
  f(g(1), true, 0);
  assert.deepEqual(gehoert, ["gegner-kette", "gegner-kette"]);
}
console.log("ok kampf-toene");
// Boss zerfällt: beide Sterbe-Abläufe (alter und neuer Bosskörper) melden den großen Knall
assert.equal(html.split("f.bang=1;klang('boss-zerfall')").length - 1, 2);
