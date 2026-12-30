// Tester 30.12.: Quer lag der Einstiegs-Tipp über dem Kampfbild.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("../css/look.css", import.meta.url), "utf8");
assert.match(css, /orientation: landscape\) and \(max-height: 500px\) and \(min-width: 760px\) \{\s*html\[data-pilot\] body #einfuehrung\.kampfbild:not\(#_\)[^}]*width: calc\(50vw - 252px\)/);
assert.match(css, /#einfuehrung\.kampfbild:not\(#_\) \{ top: calc\(62px/);
console.log("ok: Tipp quer neben dem Kampfbild");
