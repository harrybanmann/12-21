// Der besiegte Boss muss sofort als tot gelten, sonst wechselt die Welt vor seiner Explosion (Fehler seit V155).
import assert from "node:assert";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const buehne = lies("buehne/index.html"), main = lies("js/main.js");
assert.ok(buehne.includes("if(!f.boss&&TM-f.sterb<(f.hw&&f.hw<100?4:12))continue"), "Boss wartet nicht auf die Kugel");
assert.ok(/siegFenster = setTimeout\(/.test(main), "Sieg-Fenster kommt erst nach der Explosion");
assert.ok(main.includes("kartenGeladen() && !siegLaeuft() && kartenPruefen("), "Story-Karte wartet auch");

// Bauplan vom Boss: erst zeigen, wenn Explosion, Sieg-Fenster und Story-Karte vorbei sind
{
  const kopf = main.match(/function beuteZeigen\([\s\S]*?\n  \}\n/)[0];
  let laeuft = true, uhr = [], gezeigt = 0, story = false, karte = false;
  const zeige = new Function("document", "$", "siegLaeuft", "kartenOffen", "setTimeout", "gezeigt", "storyPruefen", kopf + "gezeigt(); } return beuteZeigen;")({ hidden: false }, () => ({}), () => laeuft, () => karte, (f) => uhr.push(f), () => gezeigt++, () => !laeuft && story && (karte = true));
  zeige({ boss: true, x: 0.5 }, "bild", {}, "plan");
  uhr.shift()();
  assert.equal(gezeigt, 0, "wartet, solange der Sieg läuft");
  laeuft = false;
  uhr.shift()();
  assert.equal(gezeigt, 1, "danach genau einmal");
  zeige({ x: 0.5 }, "bild", {}, "plan");
  assert.equal(gezeigt, 2, "normale Gegner sofort");
  laeuft = true;
  zeige({ x: 0.5 }, "bild", {}, "plan");
  assert.equal(gezeigt, 2, "Pläne fürs neue Zeitalter warten auch");
  zeige({ x: 0.5 }, "bild", {}, "geld");
  assert.equal(gezeigt, 3, "Geld fällt sofort");
  // Fenster gerade zu, Story-Karte steht noch aus: der Bauplan wartet auf sie
  laeuft = false;
  story = true;
  uhr.shift()();
  assert.equal(gezeigt, 3, "nicht zwischen Fenster und Story-Karte");
  story = karte = false;
  uhr.shift()();
  assert.equal(gezeigt, 4);
}
// Kampf-Hinweise ersetzen einander, andere Meldungen bleiben stehen
{
  const code = main.match(/let meldungen = \[\], kampfMeldung[\s\S]*?\n\}\n/)[0] + main.match(/function kurzMeldung\([\s\S]*?\n\}\n/)[0];
  const feld = { hidden: true };
  const { kampfHinweis, kurzMeldung } = new Function("$", "setTimeout", "clearTimeout", "let meldungZeit; const sagen = () => {};" + code + "return { kampfHinweis, kurzMeldung };")(() => feld, () => 0, () => {});
  kurzMeldung("Erfolg");
  kampfHinweis("Phase 2");
  kampfHinweis("Phase 3");
  assert.equal(feld.textContent, "Erfolg\nPhase 3");
}
console.log("ok boss-tod");
