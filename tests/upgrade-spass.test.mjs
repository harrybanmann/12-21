// Upgrades ohne Tipp-Arbeit (Harry 31.12.2026): Halten kauft immer schneller, Auto kauft im Takt, jede 10. Stufe wird gefeiert
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const main = lies("js/main.js");
const { HALTEN, AUTO_TAKT, SPRUNG, haltePause, istSprung } = Function(
  [/const HALTEN = .*/, /const haltePause = .*/, /const istSprung = .*/].map((r) => main.match(r)[0]).join("\n") + "\nreturn { HALTEN, AUTO_TAKT, SPRUNG, haltePause, istSprung }",
)();

// Halten: erst warten (ein kurzer Tipp öffnet weiter das Info-Fenster), dann wird jede Pause kürzer, aber nie unter die Grenze
assert.ok(HALTEN.warten >= 250, "kurzer Tipp darf nichts kaufen");
assert.equal(haltePause(0), HALTEN.start);
for (let n = 1; n < 60; n++) assert.ok(haltePause(n) <= haltePause(n - 1) && haltePause(n) >= HALTEN.min, "Pause " + n);
assert.equal(haltePause(60), HALTEN.min);
assert.ok(HALTEN.min >= 40, "schneller als 25 Käufe je Sekunde hört und sieht man nicht mehr");

// Sprung: jede zwölfte Stufe, nie Stufe 0
assert.equal(SPRUNG, 12);
assert.deepEqual([0, 1, 11, 12, 13, 24, 144, 145].map((s) => istSprung(s)), [false, false, false, true, false, true, true, false]);

// Auto: höchstens ein Kauf je Takt, über dieselbe Reihenfolge wie „Max kaufen“, und nur wenn der Schalter an ist
assert.ok(AUTO_TAKT >= 150, "der Spieltakt läuft alle 150 ms");
const auto = main.match(/function autoKaufen\(jetzt\) \{[\s\S]*?\n\}/)[0];
assert.match(auto, /if \(document\.hidden \|\| !autoArt\(\) \|\| jetzt - autoZuletzt < AUTO_TAKT\) return;/);
// Balancing: frei ab Level 10 in Zeitalter 1, danach für immer; gesperrt kauft und schaltet er nicht
const frei = (hoechstes, level) => Function("hoechstes", "seite", main.match(/const AUTO_AB_LEVEL = .*/)[0] + "\n" + main.match(/const autoFrei = .*/)[0] + "\nreturn autoFrei()")(() => hoechstes, () => ({ level }));
assert.deepEqual([frei(1, 9), frei(1, 10), frei(2, 1), frei(12, 3)], [false, true, true, true]);
assert.match(main, /const autoArt = \(\) => \(autoFrei\(\) && stand\.gemeinsam\.einstellungen\.autoKauf\) \|\| "";/);
assert.match(main, /function autoSchalten\(art\) \{\n  if \(!autoFrei\(\)\) return;/);
assert.match(auto, /autoArt\(\) === "stark" \? staerksterKauf\(kaufListe\(\)\) : naechsterKauf\(kaufListe\(\)\)/);
assert.match(auto, /x\.jetzt <= guthaben\(\)/);
assert.match(main, /storyPruefen\(\);\n  const jetzt = Date\.now\(\);\n  autoKaufen\(jetzt\);/, "läuft im Spieltakt");

// Der Schalter steht im Fenster und wandert mit in die Kommandozentrale; Halten hängt an der Upgrade-Liste
assert.match(lies("index.html"), /id="auto-kaufen"[^>]*aria-pressed="false"/);
assert.match(main, /fremd: \{ waffe: \[\$\("upgrades"\), \$\("max-kaufen"\), \$\("auto-kaufen"\), \$\("auto-stark"\)\]/);
assert.match(main, /haltenEinrichten\(\$\("upgrades"\)\)/);
assert.match(lies("js/tipp.js"), /export function funken\(/);
// „Stärkstes“ (Harry 31.12.: „Stärkste was am meisten bringt aber dazu muss man online sein“): meiste Kampfkraft fürs Geld,
// auch wenn man darauf sparen muss; bringt keins etwas, geht es wie bei „Max kaufen“ weiter
const staerkster = Function("naechsterKauf", main.match(/const NEBENBEI = .*/)[0] + "\n" + main.match(/function staerksterKauf[\s\S]*?\n\}/)[0].replace("gewinn = kraftGewinn", "gewinn") + "\nreturn staerksterKauf")((l) => l.at(-1));
const kauf = (id, jetzt, bringt) => ({ u: { id, bringt }, jetzt }), bringt = (u) => u.bringt, rakete = { jetzt: 90 };
const waffe = kauf("waffe", 100, 50), leben = kauf("leben", 100, 10), teuer = kauf("teuer", 1e6, 1e6), beute = kauf("beute", 11, 0), voll = kauf("voll", Infinity, 99);
assert.equal(staerkster([leben, waffe, beute, voll, rakete], bringt), waffe);
const teureRakete = { jetzt: 2e5 }, lagerRakete = { jetzt: 1, spaet: true };
assert.equal(staerkster([waffe, teuer, teureRakete, lagerRakete], bringt), teuer, "auf das Stärkste wird gespart");
// Balancing: ohne Kampfkraft, aber höchstens ein Zehntel des Ziels: das billigste davon zuerst, sonst wird Beute nie gekauft
const billig = kauf("beute", 10, 0);
assert.equal(staerkster([waffe, billig, rakete], bringt), billig);
assert.equal(staerkster([teuer, rakete, beute], bringt), beute);
assert.equal(staerkster([teuer, rakete], bringt), rakete, "Raketen-Level ebenso");
assert.equal(staerkster([beute, voll, rakete], bringt), rakete);
assert.match(auto, /if \(document\.hidden \|\|/, "nur solange das Spiel zu sehen ist");
console.log("upgrade-spass ok");
