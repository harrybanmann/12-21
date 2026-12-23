// TASK-196: alter Stand wird gesichert und umgestellt, Mech-Teile, Perma-Punkte zurück, Fähigkeit nur einmal, Dungeon-Beute.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as speicher from "../js/speicher.js";
import { bauteilSystem, neuerMech, mechPruefen } from "../js/bauteile.js";
import { permaSystem } from "../js/perma.js";
import { teileSystem } from "../js/teile.js";
import { dungeonSystem } from "../js/dungeons.js";
import { faehigkeitenSystem } from "../js/faehigkeiten.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url), "utf8"));

const fach = new Map();
let voll = false;
globalThis.localStorage = { getItem: (k) => fach.get(k) ?? null, setItem: (k, v) => { if (voll) throw new Error("voll"); fach.set(k, v); }, removeItem: (k) => fach.delete(k) };

const alt = () => {
  const s = speicher.neuerStand("steinzeit");
  s.version = 21;
  s.aktiveSeite = "boese";
  s.seiten.boese = structuredClone(s.seiten.gut);
  Object.assign(s.seiten.gut, { waffen: { waffe: { id: "keule", seltenheit: 1 } }, lager: [{ id: "x", anzahl: 3 }], sets: { sammlung: [{ z: "steinzeit" }], an: {} } });
  s.seiten.gut.btc = { menge: 2, kasse: 3, upgrades: { waffe: 4 }, letzterRueckfluss: 0 };
  s.seiten.gut.tiere.sammlung = [{ nr: 1, id: "wolf", seltenheit: 2, sterne: 0 }];
  s.seiten.gut.faehigkeiten = { punkte: 0, v2: true, sammlung: [{ id: "a", q: 0 }, { id: "a", q: 1 }, { id: "b", q: 0 }], ausgeruestet: ["a@0", "b@0", "a@1"] };
  s.gemeinsam.mech = { evo: 2, lv: [12, 3, ...Array(10).fill(1)] };
  return JSON.stringify(s);
};
{
  const text = alt();
  fach.set("the-game-spielstand", text);
  const s = speicher.laden();
  assert.deepEqual(speicher.mechUmbau(), { gesichert: true });
  assert.equal(speicher.vorUmbauText(130), text); // unverändert
  for (const k of ["waffen", "ruestung", "schmuck", "lager", "sets", "schmiede"]) assert.equal(k in s.seiten.gut, false);
  assert.deepEqual(s.seiten.gut.btc, { menge: 5 });
  assert.equal(s.seiten.gut.tiere.sammlung.length, 1);
  assert.ok(s.seiten.boese);
  assert.equal(s.aktiveSeite, "gut");
  assert.deepEqual(s.gemeinsam.mech, { evo: 2, lv: [12, 4, ...Array(10).fill(2)] });
  assert.deepEqual(s.seiten.gut.faehigkeiten.ausgeruestet, ["b@0", "a@1"]);
  // Zweites Laden: kein zweites Startmaterial
  fach.set("the-game-spielstand", JSON.stringify(s));
  assert.deepEqual(speicher.laden().gemeinsam.mech, s.gemeinsam.mech);
  // Import eines alten Stands stellt ebenfalls um
  assert.equal(speicher.ausText(text).stand.gemeinsam.mech.lv[1], 4);
}
{
  // Speicher voll: alter Text bleibt am alten Platz und ist als Datei erreichbar
  fach.clear();
  const text = alt();
  fach.set("the-game-spielstand", text);
  voll = true;
  speicher.laden();
  assert.deepEqual(speicher.mechUmbau(), { gesichert: false });
  assert.equal(speicher.vorUmbauText(130), text);
  voll = false;
}
{
  // Mech-Teile: gratis, nie über Level 12, Evo steigt, am Ende -1
  const m = neuerMech(), b = bauteilSystem({ stand: () => m, guthaben: () => 0, bezahlen: () => false, rabatt: () => 0 });
  let n = 0;
  while (b.gratis() >= 0) n++;
  assert.equal(n, 12 * 132);
  assert.ok(b.fertig());
  assert.deepEqual(mechPruefen({ evo: 1, lv: Array(12).fill(12) }), { evo: 2, lv: Array(12).fill(1) });
}
{
  // Perma: alles aus ausgeblendeten Knoten zurück, Folge-Knoten erreichbar
  const st = { punkte: 1, stufen: { "p-eier": 3, "p-rabatt": 2 } }, p = permaSystem({ daten: () => json("perma"), permaStand: () => st });
  assert.equal(p.erstatten(), 6);
  assert.equal(p.erstatten(), 0);
  assert.deepEqual(st, { punkte: 7, stufen: { "p-rabatt": 2 } });
  st.stufen["p-schluessel"] = 1;
  for (const a of p.aeste()) {
    const sichtbar = a.knoten.filter((k) => !k.aus);
    for (const k of sichtbar) st.stufen[k.id] = 1;
    for (const k of sichtbar) assert.ok(p.offen(a.id, a.knoten.indexOf(k)), k.id);
  }
  assert.equal(p.offen("begleiter", 2), true);
}
{
  const g = { teile: { anzahl: { "zm-antenne": [5, ...Array(11).fill(0)] } } }, t = teileSystem({ daten: () => json("teile"), stand: () => ({ gemeinsam: g }) });
  assert.equal(t.alle().filter((x) => x.gruppe === "zeit").length, 11);
  // FRAGE-145: alte Teile wirken sofort wieder.
  assert.ok(t.bonus("mechTeile") > 0);
  assert.equal(t.bonus("energieTempo"), 0);
  g.teile.anzahl["zm-kondensator"] = [1, ...Array(11).fill(0)];
  assert.ok(t.bonus("energieTempo") > 0);
  assert.equal(g.teile.anzahl["zm-antenne"][0], 5); // Besitz bleibt
}
{
  const s = { dungeons: { schluessel: 20, stufe: {} } };
  const d = dungeonSystem({ daten: () => json("dungeons"), seite: () => s, spieler: () => ({ schaden: 1e30, leben: 1e30 }), gegnerBasis: () => ({ leben: 1, schaden: 1 }), teilGlueck: () => 0, gratis: () => ({ frei: 0 }) });
  const teile = Array.from({ length: 10 }, () => d.kaempfen("steinzeit").teile);
  assert.deepEqual(teile.slice(0, 9), Array(9).fill(1));
  assert.ok(teile[9] > 1);
}
{
  const st = speicher.neuerStand("steinzeit"), l = json("faehigkeiten").liste;
  st.seiten.gut.faehigkeiten = { punkte: 0, v2: true, sammlung: [0, 1].map((q) => ({ id: l[0].id, q, level: 1, sterne: 0, kopien: 0 })), ausgeruestet: [] };
  const f = faehigkeitenSystem({ daten: () => json("faehigkeiten"), seite: () => st.seiten.gut, seltenheiten: () => json("waffen").seltenheiten, zeitalterNummer: () => 12, level: () => 99, seitenName: () => "gut" });
  f.ausruesten(l[0].id + "@0");
  f.ausruesten(l[0].id + "@1");
  assert.deepEqual(st.seiten.gut.faehigkeiten.ausgeruestet, [l[0].id + "@1"]);
}
console.log("ok");
