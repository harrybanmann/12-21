// Englisch: kein Text ohne Übersetzung, Platzhalter stimmen, zusammengesetzte Texte und Zahlen kommen richtig an
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import en from "../js/en.js";
import { uebersetzer } from "../js/sprache.js";
const t = uebersetzer(en);

const texte = JSON.parse(execFileSync(process.execPath, ["--expose-internals", fileURLToPath(new URL("./texte.mjs", import.meta.url))], { encoding: "utf8", maxBuffer: 1e8 }));
assert.ok(texte.length > 1700);
// Schriftarten, Kennungen, Pfade: keine Anzeige
const TECHNIK = /^[a-zäöü]+(,[a-zäöü]+){6,}$|^\(\^|^HEAD$|^&neu$|^12:21-online|^\d+ |^#|system-ui|Rajdhani|^[a-z]+[A-Z]\w*$|^[\w-]+\/[\w{]|^(KMBT|EM|BUTTON|IMG|Enter|NONE|POST|SHA-256|Text|de-DE)$|^(sb_|\/|resolution|Bearer|application|var\(|linear-gradient|scaleX|[a-z]+\+r|0123)|contain$|no-repeat|^(scaleY|inset|radial-gradient)\(|^50% |^ ?src="|^<img |[Tt]ap to start$|^Message to Mech|^Camera \d|^polygon\(|@gmail|rest\/v1/;
assert.deepEqual(texte.filter(([k]) => !(k in en) && !TECHNIK.test(k)).map(([k, ort]) => ort + ": " + k), [], "Diese Texte fehlen in js/en.js");

const loecher = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
for (const [de, e] of Object.entries(en)) {
  assert.equal(loecher(e), loecher(de), "Platzhalter: " + de);
  assert.ok(e.trim(), de);
  assert.doesNotMatch(e, /[ÄÖÜäöüß„]|\d,\d(?!\d\d)|\b(und|nicht|Zeitalter|Stufe|Bauplan|Baupläne)\b/, "Noch Deutsch: " + e);
}

for (const [de, e] of [
  ["Zeitalter 3", "Era 3"],
  ["Dir fehlen 1,5M", "Missing 1.5M"],
  ["1 Std. 27 Min. 05 Sek.", "1h 27m 05s"],
  ["3 Min. 09 Sek.", "3m 09s"],
  ["12 Sek.", "12s"],
  ["Boss von Zeitalter 4", "Era 4 boss"],
  ["Stufe 3/12", "Tier 3/12"],
  ["Fundort: Dungeons ab Zeitalter 3, Boss von Zeitalter 4 und Tages-Belohnungen.", "Found in: Dungeons (Era 3+), Era 4 boss and Daily rewards."],
  ["+0,5 %", "+0.5%"],
  ["+24 % Schaden", "+24% damage"],
  ["Krit-Chance 100 % (max.)", "Crit chance 100% (max.)"],
  ["Leben / Rüstung 3,35aa / 40 %", "Health / armor 3.35aa / 40%"],
  ["+1T Schaden im Kampf je Stufe.", "+1T damage in battle per tier."],
  ["+45,72B Aktienanteile pro Sekunde je Stufe.", "+45.72B Shares per second per tier."],
  ["Erfolg: Bitcoin verdient 1/12, +1 % Geld für immer", "Achievement: Bitcoin earned 1/12, +1% Money forever"],
  ["Spreng-Rakete macht mehr Schaden. Wirkt nur, wenn sie angelegt ist.", "Blast Missile deals more damage. Only works while equipped."],
  ["Fusion mit Brand-Rakete (aktiv): Napalm-Rakete, 2 Stück. Feuerwalze: alle getroffenen Gegner brennen 4 Sekunden.", "Fusion with Incendiary Missile (active): Napalm Missile, 2 of them. Wall of fire: all enemies hit burn for 4 seconds."],
  ["Story-Karten: Beim ersten Betreten eines Zeitalters kurze Karten mit Bild. Der Kampf wartet.", "Story Cards: Short picture cards the first time you enter an era. The battle waits."],
  ["−5 % Strom je Stufe, Qualität 12, Level 12/12, +55 % Leistung", "−5% power per tier, Quality 12, Level 12/12, +55% output"],
  ["Rangliste: Löschst du die Website-Daten im Browser, kannst du deinen Eintrag danach nicht mehr selbst löschen. Dann schreib uns deinen Spielnamen an a.b@gmail.com.", "Leaderboard: if you clear the website data in your browser, you can no longer delete your entry yourself. In that case, send us your player name at a.b@gmail.com."],
  ["7 Mech-Ausbauten bezahlbar ›", "7 Mech upgrades affordable ›"],
  ["Mehrfach-Ziel 0/12 · weitere Ziele ab Stufe 6, +0,3 % Feuerrate (ab Stufe 1)", "Multi-target 0/12 · more targets at tier 6, +0.3% Fire rate (tier 1+)"],
  ["🔒 Bauplan fehlt. Fundort: Boss von Zeitalter 1", "🔒 No blueprint. Found in: Era 1 boss"],
  ["+0 % Schaden · Raketen-Platz: Baum 2", "+0% damage · Missile slot: Tree 2"],
  ["Energie-Schub: 2 Min. lang läuft der Kampf ×2, zusätzlich zum Tempo-Knopf oben rechts. Er wirkt nur, solange das Spiel offen ist, und die Zeit läuft auch in der Pause ab.", "Energy Boost: the battle runs at ×2 for 2 min, on top of the speed button at the top right. It only works while the game is open, and the time keeps running during pauses."],
  ["Raketen-Werkstatt, Stufe 0 von 12: Jeder Ausbau macht deine Raketen 9 Sekunden schneller fertig, 1 liegt je Sorte auf Vorrat. Ausbauen für 1,5M", "Missile Workshop, tier 0 of 12: each upgrade makes your missiles finish 9 seconds faster, 1 of each type in stock. Upgrade for 1.5M"],
  ["Bauzeit 2,5 Sek.", "Build time 2.5s"],
  ["Mining +7,5 %", "Mining +7.5%"],
  ["Die Uhr war verstellt: 2 Std. 05 Min. 09 Sek. Offline-Zeit zählen nicht noch einmal.", "Your clock was changed: 2h 05m 09s of offline time won't count twice."],
  ["Störsignal 0/12 · alle Gegner schießen 0,5 % langsamer (ab Stufe 1)", "Jamming Signal 0/12 · all enemies fire 0.5% slower (tier 1+)"],
  ["Schwachstelle 3/12 · +3 % Schaden aufs Ziel unter 30 % Leben", "Weak Spot 3/12 · +3% damage to targets below 30% health"],
  ["Schild-Hilfe 2/12 · Schutzschild lädt in 4 % weniger Zeit", "Shield Assist 2/12 · Shield recharges in 4% less time"],
  ["Hält 10 % des Lebens (1,5M) aus. Nächste Stufe: 12 % des Lebens (1,8M), ab Zeitalter 3", "Absorbs 10% of health (1.5M). Next tier: 12% of health (1.8M), Era 3+"],
  ["Stufe 1 hält 10 % des Lebens (99) aus", "Tier 1 absorbs 10% of health (99)"],
  ["Geld +5 %, Beute +5 %, Baupläne aus Dungeons +5 %. Nächste: Boss Zeitalter 2", "Money +5%, Loot +5%, Blueprints from dungeons +5%. Next: Era 2 boss"],
  ["Neu: Bauplan Schutzschild. Baue ihn in der Kommandozentrale am Platz „Schild“.", "New: Shield blueprint. Build it in the Command Center, in the “Shield” slot."],
  ["Neu: Dungeons, Handel und Mining", "New: Dungeons, Trading and Mining"], // Name mit „und“ in einer Aufzählung
  ["Geschlüpft: Solide – Lama", "Hatched: Solid – Lama"],
  ["Evo 2 erreicht · Solide", "Evo 2 reached · Solid"],
  ["Evo 2 · Level 3/12", "Evo 2 · Level 3/12"],
  ["3 angelegt", "3 equipped"],
  ["noch keine", "none yet"],
  ["Das ist ein neues Zeitalter. Die Gegner sind stärker und es gibt anderes Geld. Ab Zeitalter 3 kommen die Dungeons dazu.", "This is a new era. Enemies are stronger and there's a different currency. Dungeons unlock in Era 3."],
  ["Goldstandard-Bruch (1914\u2060–\u20601971)", "End of the Gold Standard (1914\u2060–\u20601971)"],
  ["konservativ", "careful"], // Bot-Namen sind Schlüssel in handel.js, texte.mjs sieht sie nicht
  ["ausgewogen", "balanced"],
  ["aggressiv", "aggressive"],
  ["2 Baupläne", "2 blueprints"],
  ["8,8aa Aktienanteile", "8.8aa Shares"],
  ["Geld +143 %, Baupläne aus Dungeons +35,75 %, fertig", "Money +143%, Blueprints from dungeons +35.75%, done"],
  ["★ Beste Abwehr-Combo: Nebel-Rakete + Reparatur-Rakete = Schutzschirm-Rakete.", "★ Best Defense combo: Fog Missile + Repair Missile = Shield Missile."],
  ["🖥 Frau & Tochter: „Papa! Ich habe deinen Mech mit den dicken Kanonen gemalt. Das Bild hängt jetzt direkt über meinem Bett!“", "🖥 Wife & daughter: “Daddy! I painted your Mech with the big cannons. The picture is hanging right above my bed now!”"],
  ["Boss-Medaillen: Gold, Silber oder Bronze je Zeitalter, je schneller der Boss fällt. Nur Ehre.", "Boss medals: Gold, silver or bronze for each era, depending on how fast the boss falls. Just for glory."],
  ["Strom 40 %", "Power 40%"],
  ["+2 % weniger Stromkosten, −0,3 % Nachladezeit", "+2% lower power costs, −0.3% Reload time"], // Tech-Baum
  ["12:21", "12:21"],
  ["1,234", "1,234"],
  ["[12:21] Version 179 | Zeitalter 3", "[12:21] Version 179 | Zeitalter 3"],
  ["24 Std. (Höchstzeit) · Überfall abgewehrt: +38,59B", "24 h (max time) · Raid repelled: +38.59B"], // der Punkt-Trenner nimmt das „·“ weg
  ["3 Std. 20 Min. · Überfall: −46,26B", "3 h 20 min · Raid: −46.26B"],
]) assert.equal(t(de), e);
assert.equal(t("Kein Eintrag für diesen Satz"), "Kein Eintrag für diesen Satz"); // fehlt etwas, bleibt Deutsch
for (const e of Object.values(en)) if (!(e in en) && !/\{/.test(e)) assert.equal(t(e), e, "Englisch wird nochmal übersetzt: " + e);

// Auf Deutsch läuft nichts davon, und der Spielstand kennt keine übersetzten Texte
assert.doesNotMatch(readFileSync(new URL("../js/speicher.js", import.meta.url), "utf8"), /sprache\.js/);

// sprache.js wartet beim Laden auf en.js. Importiert sie ein anderes Modul, startet anim-belohnung.js vor anim.js und stürzt ab
{
  const { readdirSync, readFileSync } = await import("node:fs");
  const js = new URL("../js/", import.meta.url);
  const wer = readdirSync(js).filter((f) => f.endsWith(".js") && /from "\.\/sprache\.js/.test(readFileSync(new URL(f, js), "utf8")));
  if (wer.join() !== "main.js") throw new Error("Nur main.js darf sprache.js importieren, gefunden: " + wer);
}

// Hauptleiste: fünf gleich breite Knöpfe, auch mit „Time Travel“ (Harry 28.12.). Alle anderen Knöpfe misst tests/knopf-breiten.js im Browser
{
  const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
  assert.match(css, /html body #leiste\{grid-auto-columns:minmax\(0,1fr\)\}/);
  assert.match(css, /html\[lang=en\] body #leiste \.rund:last-child \.rund-name\{font-size:11px;letter-spacing:0\}/);
  assert.ok(t("Zeitreise").length <= 11 && t("Dir fehlen 1,5M").length <= "Dir fehlen 1,5M".length);
}
