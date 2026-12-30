// Tester 30.12.: NEW-Hinweis weder im Bosskampf noch über dem Höhlen-Siegfeld, auf kleinen Handys beides kleiner.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const aufruf = lies("js/main.js").split("\n").find((l) => l.includes('zielZeigen($("arena")'));
assert.match(aufruf, /kampf\.zustand\(\)\.boss \|\| !\$\("beute-streifen"\)\.hidden \? \[\]/);
assert.match(lies("css/style.css"), /@media \(max-height: 620px\) \{ #beute-streifen \{[^\n]*\.neu-zeile/);
assert.match(aufruf, /\$\("pilot-frage"\)/); // nicht über „Wer sitzt am Steuerpult?“
console.log("ok: Hinweis auf kleinen Handys");
