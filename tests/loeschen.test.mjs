// Aufruf: node tests/loeschen.test.mjs — „Alles löschen“ mit Ranglisten-Eintrag und Online-Stand
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { allesLoeschen } from "../js/loeschen.js";

const el = (tag) => ({ tag, kinder: [], hoerer: {}, append(...k) { this.kinder.push(...k); }, addEventListener(n, f) { this.hoerer[n] = f; } });
function spiel({ da = ["Ranglisten-Eintrag", "Online-Stand"], rangliste = true } = {}) {
  const s = { folge: [], gemeldet: [], kaputt: new Set(), bauen: null, tore: null };
  const fern = ["Ranglisten-Eintrag", "Online-Stand"].map((name) => ({
    name, da: () => da.includes(name),
    loeschen: async () => {
      if (s.warten) await s.warten;
      if (s.kaputt.has(name)) throw s.fehler || new TypeError("Load failed");
      s.folge.push(name);
    },
  }));
  allesLoeschen({ fern, rangliste, el, zeigen: (b) => (s.bauen = b), offen: (b) => s.bauen === b, schliessen: () => (s.bauen = null), neu: () => s.folge.push("Gerät"), melden: (t) => s.gemeldet.push(t), mail: "a@b.c", mailen() {} });
  s.text = () => s.bauen().zeilen.filter(Boolean).map((z) => (typeof z === "string" ? z : z.kinder[1])).join("\n");
  s.haken = (name) => {
    const z = s.bauen().zeilen.find((x) => x && x.tag === "label" && x.kinder[1].includes(name));
    z.kinder[0].checked = true;
    z.kinder[0].hoerer.change();
  };
  s.tippen = async (text) => {
    const k = s.bauen().knoepfe.find((x) => x && x.text === text);
    assert.ok(k, text);
    k.aktion();
    if (k.zu) s.bauen = null; // wie main.js
    await new Promise((ok) => setTimeout(ok, 1));
  };
  return s;
}
const JA = "Ja, alles löschen";

// Ohne Haken bleibt auf den Servern alles, und nichts ist vorher angekreuzt
let s = spiel();
assert.ok(s.bauen().zeilen.filter((z) => z && z.tag).every((z) => z.kinder[0].checked === false));
assert.match(s.text(), /Website-Daten[\s\S]*nicht mehr selbst löschen[\s\S]*a@b\.c/);
await s.tippen(JA);
assert.deepEqual(s.folge, ["Gerät"]);

// Nur anbieten, was es gibt
s = spiel({ da: ["Online-Stand"], rangliste: false });
assert.ok(!/Rangliste/.test(s.text()) && /Auch löschen: Online-Stand/.test(s.text()));
s = spiel({ da: [] });
assert.ok(!/Auch löschen|endgültig/.test(s.text()));
assert.match(s.text(), /a@b\.c/); // wer die Browser-Daten schon gelöscht hat, braucht den Weg über die Mail

// Beides: erst die Server, dann das Gerät. Der Haken übersteht neues Zeichnen
s = spiel();
s.haken("Ranglisten-Eintrag");
s.haken("Online-Stand");
assert.equal(s.bauen().zeilen.find((z) => z.tag).kinder[0].checked, true);
await s.tippen(JA);
assert.deepEqual(s.folge, ["Ranglisten-Eintrag", "Online-Stand", "Gerät"]);

// Kein Netz: Gerät bleibt, klare Meldung, der zweite Versuch löscht nur noch den Rest
s = spiel();
s.haken("Ranglisten-Eintrag");
s.haken("Online-Stand");
s.kaputt.add("Online-Stand");
await s.tippen(JA);
assert.deepEqual(s.folge, ["Ranglisten-Eintrag"]);
assert.match(s.text(), /Nicht gelöscht: Online-Stand \(keine Verbindung\)\.\nSchon gelöscht: Ranglisten-Eintrag\.\n.*auf diesem Gerät ist noch da/);
await s.tippen("Nochmal versuchen");
assert.ok(!s.folge.includes("Gerät"));
s.kaputt.clear();
await s.tippen("Nochmal versuchen");
assert.deepEqual(s.folge, ["Ranglisten-Eintrag", "Online-Stand", "Gerät"]);

// Danach selbst entscheiden: nur das Gerät, oder abbrechen. Eine Meldung vom Server steht im Text
for (const [knopf, folge] of [["Nur auf diesem Gerät löschen", ["Gerät"]], ["Abbrechen", []]]) {
  s = spiel();
  s.haken("Online-Stand");
  s.kaputt.add("Online-Stand");
  s.fehler = Object.assign(new Error("Gerade zu viele Anfragen."), { art: "bremse" });
  await s.tippen(JA);
  assert.match(s.text(), /Online-Stand \(Gerade zu viele Anfragen\)\./);
  await s.tippen(knopf);
  assert.deepEqual(s.folge, folge);
}

// Anmeldung zum Eintrag verloren: „nochmal“ hilft nicht, das steht da und der Knopf fehlt
s = spiel();
s.haken("Ranglisten-Eintrag");
s.kaputt.add("Ranglisten-Eintrag");
s.fehler = Object.assign(new Error("Schreib uns."), { art: "verloren" });
await s.tippen(JA);
assert.match(s.text(), /Nicht gelöscht: Ranglisten-Eintrag \(Schreib uns\)/);
assert.ok(!/später noch/.test(s.text()) && !s.bauen().knoepfe.some((k) => k && k.text === "Nochmal versuchen"));
await s.tippen("Nur auf diesem Gerät löschen");
assert.deepEqual(s.folge, ["Gerät"]);

// Während es läuft: keine Knöpfe. Fenster geschlossen: das Gerät wird nicht mehr gelöscht
s = spiel();
s.haken("Online-Stand");
let weiter;
s.warten = new Promise((ok) => (weiter = ok));
await s.tippen(JA);
assert.deepEqual(s.bauen().knoepfe, []);
s.bauen = null;
weiter();
await new Promise((ok) => setTimeout(ok, 1));
assert.deepEqual(s.folge, ["Online-Stand"]);
assert.match(s.gemeldet[0], /Gelöscht: Online-Stand\. .*noch da/);

// Eingehängt: beide Dienste melden sich an
const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
assert.match(main, /name: "Online-Stand", da: \(\) => !!dienst\.daten\(\)\.code, loeschen: dienst\.loeschen/);
assert.match(main, /name: "Ranglisten-Eintrag", da: \(\) => !!dienst\.daten\(\)\.ja, loeschen: dienst\.loeschen/);
console.log("loeschen ok");
