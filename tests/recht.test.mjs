// Impressum/Datenschutz: ohne echte Angaben unsichtbar, mit Angaben vollständig
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { VERANTWORTLICH, rechtBereit, rechtText } from "../js/recht.js";

assert.equal(rechtBereit({ name: "", anschrift: "" }), false);
assert.equal(rechtBereit({ name: "A B", anschrift: " " }), false);
assert.equal(rechtBereit({ name: "A B", anschrift: "Weg 1" }), true);
const t = rechtText({ name: "A B", anschrift: "Weg 1" }, false);
assert.ok(t.includes("A B") && t.includes("Weg 1") && !t.some((z) => z.startsWith("Online-Sicherung")));
assert.ok(rechtText(VERANTWORTLICH, true).some((z) => z.startsWith("Online-Sicherung")));
assert.ok(rechtBereit(), "Name und Anschrift sind eingetragen");
assert.match(readFileSync(new URL("../index.html", import.meta.url), "utf8"), /id="recht-knopf"[^>]*hidden/);
