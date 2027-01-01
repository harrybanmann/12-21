// Ladeweg: vollständige Vorab-Liste, eine Versionsnummer überall, höchstens ein Neuladen nach einem Update
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { versionBeiRueckkehr, versionPruefen } from "../js/version.js";
const lies = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8"), html = lies("index.html");
const V = /js\/main\.js\?v=(\w+)/.exec(html)[1];

const module = new Set();
const sammeln = (n) => {
  if (module.has(n)) return;
  module.add(n);
  for (const [, m] of lies("js/" + n).matchAll(/(?:from|import)\s+"\.\/([\w-]+\.js)\?v=\w+"/g)) sammeln(m);
};
for (const [, n] of html.matchAll(/<script type="module" src="js\/([\w-]+\.js)/g)) sammeln(n);
assert.deepEqual([...html.matchAll(/modulepreload" href="js\/([\w-]+\.js)/g)].map((m) => m[1]).sort(), [...module].sort(), "Vorab-Liste der Module in index.html stimmt nicht");
const daten = [...lies("js/main.js").matchAll(/json\("(data\/[\w-]+\.json)"\)/g)].map((m) => m[1]);
assert.ok(daten.length > 10);
assert.deepEqual([...html.matchAll(/as="fetch" crossorigin href="(data\/[\w-]+\.json)/g)].map((m) => m[1]).sort(), daten.sort(), "Vorab-Liste der Daten in index.html stimmt nicht");
for (const n of daten) assert.ok(existsSync(new URL("../" + n, import.meta.url)), n);

// Eine andere Nummer lädt dieselbe Datei doppelt (Module laufen dann sogar zweimal)
for (const n of ["index.html", "buehne/index.html", ...readdirSync(new URL("../js", import.meta.url)).filter((f) => f.endsWith(".js")).map((f) => "js/" + f)])
  for (const [t, v] of lies(n).matchAll(/[\w-]+\.(?:js|css|json|html)"? ?\+? ?"?\?v=(\w+)/g)) assert.equal(v, V, n + ": " + t);
assert.match(lies("js/main.js"), new RegExp('fetch\\(pfad \\+ "\\?v=' + V + '"\\)'));

let geladen = 0;
const speicher = {}, merk = { getItem: (k) => speicher[k], setItem: (k, v) => (speicher[k] = v) };
const lauf = (text) => versionPruefen({ holen: async () => ({ text: async () => text }), merk, neuLaden: () => geladen++, seite: "/", meine: "5" });
assert.equal(await lauf('src="js/main.js?v=5"'), false);
assert.equal(await lauf("Fehlerseite"), false);
assert.equal(await lauf('src="js/main.js?v=6"'), true);
assert.equal(await lauf('src="js/main.js?v=6"'), false); // Cache bleibt alt: keine Endlosschleife
assert.equal(await versionPruefen({ holen: async () => { throw new Error("offline"); }, merk, neuLaden: () => geladen++, seite: "/", meine: "5" }), false);
assert.equal(geladen, 1);
// Offene App: beim Zurückkommen wieder prüfen, aber höchstens alle 10 Minuten
{
  let n = 0;
  const t = Date.now(), p = () => ++n;
  versionBeiRueckkehr(t + 5 * 60000, p);
  assert.equal(n, 0);
  versionBeiRueckkehr(t + 11 * 60000, p);
  versionBeiRueckkehr(t + 12 * 60000, p);
  assert.equal(n, 1);
  assert.match(readFileSync(new URL("../js/main.js", import.meta.url), "utf8"), /else tick\(\), versionBeiRueckkehr\(\)/);
}

// Datenschutz: kein fremder Server außer Supabase (Rangliste, Sicherung), Schriften liegen im Spiel
// Ausgenommen: Adresse und Bild der Link-Vorschau, die liest nur WhatsApp und Co., das Spiel lädt sie nicht
for (const n of ["index.html", "buehne/index.html", ...["js", "css", "buehne"].flatMap((o) => readdirSync(new URL("../" + o, import.meta.url)).filter((f) => /\.(js|css)$/.test(f)).map((f) => o + "/" + f))])
  for (const [a] of lies(n).replace(/<a class="menue-kachel" href="https:\/\/(discord\.gg|hblabs1221\.github\.io)\/\w*" target="_blank" rel="noopener">/g, "").replace(/<meta property="og:(url|image)" content="https:\/\/harrybanmann\.github\.io\/12-21\/[^"]*">/g, "").matchAll(/(?:https?|wss?):\/\/[\w.-]+/g)) assert.match(a, /\/\/(www\.w3\.org|\w+\.supabase\.co)$/, n + " ruft " + a);
for (const [, f] of lies("css/schriften.css").matchAll(/url\(\.\.\/([^)]+)\)/g)) assert.ok(existsSync(new URL("../" + f, import.meta.url)), f);
