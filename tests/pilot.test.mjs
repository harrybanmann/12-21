// Aufruf: node tests/pilot.test.mjs — Wer sitzt am Steuerpult? (js/pilot.js): Spielstand, Texte, Bilder, Englisch.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import en from "../js/en.js";
import { uebersetzer } from "../js/sprache.js";
import { neuerStand, pruefen } from "../js/speicher.js";

const hier = (p) => fileURLToPath(new URL("../" + p, import.meta.url));
const lesen = (p) => readFileSync(hier(p), "utf8");
// Dieselbe Fassung des Moduls wie das Spiel, sonst hätte der Test einen eigenen Schalter
const V = /js\/main\.js\?v=(\w+)/.exec(lesen("index.html"))[1];
const { MUTTER, BILDER, alsPilot, pilotBild, pilotSetzen, pilotPruefen, pilot } = await import("../js/pilot.js?v=" + V);
const { funkspruch } = await import("../js/bunker.js?v=" + V);

// Spielstand: neu = noch nicht gefragt, alt = Vater und keine Frage mehr, gewählt bleibt gewählt
assert.equal(neuerStand("steinzeit").gemeinsam.pilot, "");
for (const [vorher, nachher] of [[undefined, "vater"], ["", ""], ["mutter", "mutter"], ["vater", "vater"], ["x", "vater"], [7, "vater"]]) {
  const s = JSON.parse(JSON.stringify(neuerStand("steinzeit")));
  if (vorher === undefined) delete s.gemeinsam.pilot;
  else s.gemeinsam.pilot = vorher;
  assert.equal(pruefen(s), null);
  assert.equal(s.gemeinsam.pilot, nachher, "Stand mit pilot = " + JSON.stringify(vorher));
}
for (const datei of ["v174.json"]) {
  const alt = JSON.parse(lesen("tests/staende/" + datei));
  assert.equal(pruefen(alt), null);
  assert.equal(alt.gemeinsam.pilot, "vater", "alter Stand bleibt beim Vater");
}
assert.equal(pilotPruefen(null), "vater");

// Gleiche Werte: Außer dem einen Feld unterscheidet die Stände nichts, und kein Rechen-Modul kennt die Wahl
{
  const uhr = Date.now, t = uhr();
  Date.now = () => t; // sonst liegt manchmal 1 ms zwischen beiden Ständen
  const a = neuerStand("steinzeit"), b = neuerStand("steinzeit");
  Date.now = uhr;
  b.gemeinsam.pilot = "mutter";
  a.zuletztGespeichert = b.zuletztGespeichert = 0;
  delete a.gemeinsam.pilot;
  delete b.gemeinsam.pilot;
  assert.deepEqual(a, b);
  for (const datei of ["kampf.js", "bauteile.js", "wirtschaft.js", "dungeons.js", "rangliste.js"]) {
    if (existsSync(hier("js/" + datei))) assert.ok(!lesen("js/" + datei).includes("pilot"), datei + " darf die Wahl nicht kennen");
  }
}

// Vater: alles bleibt, wie es war
assert.equal(pilot(), "vater");
const quellen = lesen("data/karten.json") + lesen("js/bunker.js") + lesen("js/main.js");
for (const [vater, mutter] of Object.entries(MUTTER)) {
  assert.ok(quellen.includes(JSON.stringify(vater)), "Text des Vaters gibt es nicht mehr: " + vater);
  assert.notEqual(vater, mutter);
  assert.equal(alsPilot(vater), vater);
}
for (const bild of Object.keys(BILDER)) assert.equal(pilotBild(bild), bild);
assert.match(funkspruch(1), /^Ehefrau: /);
assert.match(funkspruch(2), /Papa!/);

// Mutter: ihre Texte, ihre Bilder, und jedes Bild gibt es wirklich (sonst das vorhandene, nie eine Lücke)
pilotSetzen("mutter");
const t = uebersetzer(en);
for (const [vater, mutter] of Object.entries(MUTTER)) {
  assert.equal(alsPilot(vater), mutter);
  assert.ok(Object.hasOwn(en, mutter), "Englisch fehlt: " + mutter);
  assert.ok(!/\b(Papa|Deine Frau|deine Frau|deiner Frau|mein Held)\b/.test(mutter.replace(/Papa (hat gesagt|sagt)/, "")), "noch aus Sicht des Vaters: " + mutter);
}
for (const [vater, mutter] of Object.entries(BILDER)) {
  assert.equal(pilotBild(vater), mutter);
  assert.ok(existsSync(hier(vater)) && existsSync(hier(mutter)), "Bild fehlt: " + mutter);
  // Am Pult gehören zu jedem Bild zwei Tipp-Stellungen (mechSeite in js/artefakt-ui.js hängt -tipp und -tipp-2 an)
  if (vater.includes("/zentrale/")) for (const b of [vater, mutter]) for (const art of ["-tipp", "-tipp-2"]) assert.ok(existsSync(hier(b.replace(".webp", art + ".webp"))), "Tipp-Bild fehlt: " + b + " " + art);
}
assert.equal(pilotBild("bilder/geschichte/z08-3.webp"), "bilder/geschichte/z08-3.webp", "ohne eigenes Bild bleibt das vorhandene");
assert.equal(alsPilot("Weiter"), "Weiter");
assert.match(funkspruch(1), /^Ehemann: „Hallo, mein Schatz/);
assert.match(funkspruch(2), /^Tochter: „Mama!/);
assert.match(funkspruch(12), /^Mann & Tochter: „Mama!/);
assert.equal(funkspruch(0), "Funk still. Bau das Bunker-Quartier aus.");
for (let n = 1; n <= 12; n++) assert.ok(!/[äöüß]/.test(t(funkspruch(n))) && !/Papa|Mama|Ehemann|Tochter/.test(t(funkspruch(n))), "Funk " + n + " nicht ganz englisch: " + t(funkspruch(n)));
for (const s of ["Wer sitzt am Steuerpult?", "Die Mutter", "Der Vater"]) assert.notEqual(t(s), s);
assert.equal(t("Wer sitzt am Steuerpult?"), "Who sits at the controls?");

// Zurück zum Vater, jeder andere Wert auch
pilotSetzen("quatsch");
assert.equal(pilot(), "vater");
assert.match(funkspruch(2), /Papa!/);

// Nur das gewählte Bild wird geladen: Die Bilder der Mutter stehen in keiner Seite und keiner Liste zum Vorladen
for (const datei of ["index.html", "sw.js"]) {
  if (existsSync(hier(datei))) assert.ok(!/mutter-(stehend|hockend)|-pilotin/.test(lesen(datei)), datei + " lädt Bilder der Mutter vor");
}
// Titelbild: Der Start-Bildschirm entsteht, bevor der Spielstand gelesen ist. Deshalb wählt das CSS über data-pilot.
assert.match(lesen("css/style.css"), /html\[data-pilot="mutter"\] #intro\.titelbild \{ background-image: url\(\.\.\/bilder\/ui\/titel-pilotin\.webp\)/);
assert.ok(existsSync(hier("bilder/ui/titel-pilotin.webp")));
// Die Frage baut ihre Karten erst, wenn sie gebraucht wird
assert.ok(!lesen("index.html").includes("pilot-frage"));
assert.ok(lesen("index.html").includes('id="pilot-wahl"'), "Einstellung fehlt");
console.log("pilot: ok");
