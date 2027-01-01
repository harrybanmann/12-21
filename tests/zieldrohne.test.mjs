import assert from "node:assert/strict";
import { zielSystem, zielPruefen, ziel2Pruefen, zielFolge } from "../js/zieldrohne.js";
const st = zielPruefen([3, 99, -1, "x"]);
assert.deepEqual(st.slice(0, 4), [3, 12, 0, 0]);
assert.equal(st.length, 12);
let geld = 10;
const leer = ziel2Pruefen(), z = zielSystem({ stand: () => leer, schildStufe: () => 0, kosten: () => 12, bezahlen: (p) => p <= geld && ((geld -= p), true) });
assert.ok(!z.aktiv() && z.ausbau() === 0 && z.marke() === 0 && z.umschalten() === 0.5);
assert.ok(z.kaufen(1, 5));
assert.deepEqual([geld, z.stufe(1), z.evo()], [5, 5, 1]);
assert.ok(Math.abs(z.marke() - 0.01 * (5 / 12)) < 1e-9);
// alle (ohne gesperrte Schild-Hilfe) auf 12: nächste Evo, Wirkung = eine alte Stufe
geld = 1e9;
for (let i = 0; i < 12; i++) z.kaufen(i, 12);
assert.deepEqual([z.evo(), z.stufe(0), z.wert(0), z.wert(9)], [2, 0, 1, 1]);
// Alte Stände verlieren nichts, Voraus-Updates gelten als schon gebaut
for (const alt of [[3, 0, 10, 12, 1, 5, 0, 2, 7, 0, 4, 6], Array(12).fill(12), Array(12).fill(5)]) {
  const x = ziel2Pruefen(undefined, alt, 0), y = zielSystem({ stand: () => x, schildStufe: () => 0 });
  for (let i = 0; i < 12; i++) assert.ok(y.wert(i) >= alt[i], i + " " + alt);
}
assert.equal(ziel2Pruefen(undefined, Array(12).fill(5), 1).evo, 6);
const g = [{ x: 0.2, maxLeben: 5 }, { x: 0.5, maxLeben: 9 }, { x: 0.8, maxLeben: 7, typ: "elite" }];
assert.deepEqual(zielFolge(g, 0).map((e) => e.x), [0.2, 0.5, 0.8]);
assert.deepEqual(zielFolge(g, 4).map((e) => e.x), [0.5, 0.8, 0.2]);
assert.deepEqual(zielFolge(g, 8).map((e) => e.x), [0.8, 0.5, 0.2]);
console.log("ok");
// Nachtrag: Zielwahl und Mehrfach-Ziel wirken je Stufe
{
  const st = ziel2Pruefen(undefined, [4, 0, 10]), z = zielSystem({ stand: () => st, schildStufe: () => 0 });
  assert.ok(Math.abs(z.marke() - 0.02) < 1e-9 && Math.abs(z.feuerrate() - 0.03) < 1e-9);
}

// Harry 28.12.2026: nur noch Kampf. Schwachstelle, Störsignal und Schild-Hilfe stehen auf den Plätzen von Scan, Bauplan-Fund und Geld-Markierung
{
  const { readFileSync } = await import("node:fs"), { ZIEL_UPDATES } = await import("../js/zieldrohne.js"), { schildSystem } = await import("../js/schild.js"), { kampfSystem } = await import("../js/kampf.js"), { ausText, alsText, neuerStand } = await import("../js/speicher.js");
  const lies = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8"), einst = JSON.parse(lies("data/einstellungen.json"));
  assert.deepEqual([3, 8, 9].map((i) => ZIEL_UPDATES[i][0]), ["Schwachstelle", "Störsignal", "Schild-Hilfe"]);
  for (const [i, u] of ZIEL_UPDATES.entries()) readFileSync(new URL("../bilder/drohne/ziel-" + (u[2] || String(i + 1).padStart(2, "0")) + ".webp", import.meta.url)); // jedes Symbol ist da
  assert.ok(!ZIEL_UPDATES.some(([, t]) => /Beute|Geld|Bauplan|Baupläne/.test(t(5))));
  assert.ok(!/zielDrohne\.(geld|plaene|beute)/.test(lies("js/main.js")));
  // Alter Stand: gekaufte Stufen bleiben auf ihrem Platz
  const alt = neuerStand("steinzeit");
  alt.gemeinsam.zieldrohne = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  assert.deepEqual(ausText(alsText(alt)).stand.gemeinsam.zieldrohne, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  let za = 1, schildN = 0;
  const st = ziel2Pruefen(), z = zielSystem({ stand: () => st, schildDa: () => za >= 2, schildStufe: () => schildN, kosten: () => 1, bezahlen: () => true });
  assert.deepEqual([z.sichtbar(9), z.kaufen(9), z.sichtbar(8)], [false, false, true]);
  za = 12;
  assert.deepEqual([z.sichtbar(9), z.gesperrt(9), z.kaufen(9)], [true, true, false]);
  schildN = 1;
  st.evo = 12;
  while (z.kaufen(9));
  assert.equal(st.lv[9], 12);
  const s = schildSystem({ stufe: () => 1, daten: () => einst.schild, schneller: () => z.schild(), hoechstes: () => 2 }).werte();
  assert.ok(Math.abs(s.laden - einst.schild.ladenSekunden * 0.76) < 1e-9 && s.warten === einst.schild.wartenSekunden && s.anteil === einst.schild.anteile[0]);
  // Schwachstelle: nur unter 30 % Leben
  const vollSt = ziel2Pruefen(undefined, Array(12).fill(12), 1), zz = zielSystem({ stand: () => vollSt });
  assert.deepEqual([zz.schwach({ leben: 30, maxLeben: 100 }), zz.schwach({ leben: 29, maxLeben: 100 })], [0, 0.12]);
  // Kampf: gleicher Ablauf mit und ohne Update
  const lauf = (stufen, { bossLeben = 1, kaelte = 0, beuteMal = 1, zeit = 20 } = {}) => {
    Math.random = () => 0.5;
    const z2 = { evo: 1, lv: Array(12).fill(0), alt: stufen }, drohne = zielSystem({ stand: () => z2, schildDa: () => true, schildStufe: () => 1 }), gegner = JSON.parse(lies("data/gegner.json")).steinzeit;
    const seite = { kampf: { stufe: 1, welle: 1, raten: {}, rate: 0 }, traenke: 0 };
    const k = kampfSystem({
      seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner, schaden: () => 0.01, maxLeben: () => 1e6, schlagZeit: () => 1, zeitreisen: () => 0,
      einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1, ziel: () => drohne, beuteMal: () => beuteMal,
      kampfWerte: () => ({ art: "fern", muni: {}, kaelte, krit: 0, kritSchaden: 0, raub: 0, regeneration: 0, magazin: 1e9, nachladen: 0, ablenkung: 0 }), gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {}, gegnerFaktor: () => 1, bossKraft: () => 1,
      faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
    });
    k.bossStarten();
    const boss = k.zustand(true).gegner[0];
    boss.leben = boss.maxLeben * bossLeben;
    const vorher = boss.leben;
    let schuesse = 0;
    for (let i = 0; i < zeit * 20; i++) k.schritt(0.05), (schuesse += k.zustand().effekte.filter((e) => /^gegner/.test(e.art)).length);
    return { boss: vorher - boss.leben, schuesse, stoerung: k.zustand(true).stoerung, beute: boss.beute };
  };
  const mit = (i) => zielPruefen(Array.from({ length: 12 }, (_, n) => (n === i ? 12 : n === 4 ? 1 : 0)));
  const voll = lauf(mit(-1)), schwachVoll = lauf(mit(3)), wenig = lauf(mit(-1), { bossLeben: 0.29 }), schwachWenig = lauf(mit(3), { bossLeben: 0.29 });
  assert.ok(voll.boss > 0 && Math.abs(voll.boss - schwachVoll.boss) < 1e-9, "über 30 % keine Wirkung");
  assert.ok(schwachWenig.boss > wenig.boss * 1.08 && schwachWenig.boss <= wenig.boss * 1.12 + 1e-9, "Schwachstelle " + schwachWenig.boss / wenig.boss);
  const stoer = lauf(mit(8), { zeit: 28 }), ohne = lauf(mit(-1), { zeit: 28 });
  assert.ok(ohne.stoerung === 0 && stoer.stoerung > 0 && stoer.schuesse < ohne.schuesse, "Störsignal " + stoer.schuesse + "/" + ohne.schuesse);
  assert.equal(lauf(mit(8), { kaelte: 0.6, zeit: 28 }).stoerung, lauf(mit(8), { kaelte: 0.5, zeit: 28 }).stoerung, "höchstens halb so schnell");
  assert.ok(Math.abs(lauf(mit(-1), { beuteMal: 1.5 }).beute / voll.beute - 1.5) < 1e-9);
  // Sammel-Drohne: neuer Spieler nach Stufe, alter Spieler nie weniger als vorher, spätere Käufe zählen nicht
  const { drohnenSystem } = await import("../js/drohne.js"), dr = (g) => drohnenSystem({ stand: () => g.drohne, daten: () => einst.drohne });
  const lade = (stufe, ziel, alteForm) => {
    const x = neuerStand("steinzeit");
    x.gemeinsam.zieldrohne = zielPruefen(ziel);
    x.gemeinsam.drohne = alteForm ? { stufe } : { ...x.gemeinsam.drohne, evo: 12, lv: Array(12).fill(12) };
    return ausText(alsText(x)).stand;
  };
  const nah = (x, y) => assert.ok(Math.abs(x - y) < 1e-9, x + " statt " + y);
  const neu = dr(lade(144, Array(12).fill(12)).gemeinsam);
  nah(neu.beute(), 0.143), nah(neu.bauplaene(), 0.4433), nah(neu.geld(), 1.43);
  const altStand = lade(11, Array(12).fill(5), true), a1 = dr(altStand.gemeinsam);
  assert.deepEqual(altStand.gemeinsam.drohne.alt, [5, 5, 5]);
  nah(a1.beute(), 0.1); assert.ok(a1.bauplaene() >= 1.025 * 1.025 - 1 && a1.geld() >= (10 * 1.43) / 143, "nie weniger als vorher");
  altStand.gemeinsam.zieldrohne = Array(12).fill(12); // nach dem ersten Laden gekauft
  assert.deepEqual(ausText(alsText(altStand)).stand.gemeinsam.drohne.alt, [5, 5, 5]);
}

// Harry 30.12.: „Die Ziel Drohne macht auch Nix“ – am Ziel steht der Bonus als Zahl, der Strahl ist kräftig.
{
  const { readFileSync } = await import("node:fs"), h = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8"), m = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
  if (!m.includes("marke: Math.round(100 * zielDrohne.marke())") || !h.includes("s='+'+ZK.marke+' %'") || !h.includes("[[30,.18],[14,.55],[5,1]]")) throw new Error("Ziel-Drohne: Bonus-Zahl oder kräftiger Strahl fehlt");
}

// Alter Spielstand ohne ziel2 (auch mit laufendem Ausbau): wird umgerechnet, nichts geht verloren
{
  const { neuerStand, alsText, ausText } = await import("../js/speicher.js");
  const x = neuerStand("steinzeit");
  delete x.gemeinsam.ziel2;
  x.gemeinsam.zieldrohne = [3, 3, 3, 3, 3, 3, 3, 3, 3, 0, 3, 3];
  x.gemeinsam.drohne = { stufe: 30 };
  x.gemeinsam.ausbauLauf = { ziel: { art: "ziel", i: 0, n: 1, rest: 5, ganz: 10 }, drohne: { art: "drohne", i: 0, n: 2, rest: 5, ganz: 10 } };
  const g = ausText(alsText(x)).stand.gemeinsam;
  assert.deepEqual([g.ziel2.evo, g.ziel2.alt[0], g.ziel2.alt[1], g.drohne.evo, g.drohne.lv[0], g.ausbauLauf], [4, 4, 3, 3, 8, {}]);
}
